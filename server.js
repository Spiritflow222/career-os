/**
 * ============================================================
 *  Career OS 本地服务器（零依赖版）
 *  ------------------------------------------------------------
 *  作用有三件：
 *    1. 当普通网页服务器（替代 serve.ps1）
 *    2. 提供 /api/zhihu/experiences 接口，把岗位名转发给知乎搜索
 *    3. 同一个岗位名缓存 30 分钟，省额度
 *
 *  密钥只从 .env 读，永远不会出现在浏览器里。
 *
 *  用法：在项目根目录执行  node server.js
 *  然后浏览器打开 http://localhost:8080/index.html
 * ============================================================
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const ROOT = __dirname;

/* ────── 读取 .env（不用装任何依赖） ────── */
function loadEnv() {
  const file = path.join(ROOT, '.env');
  const env = {};
  if (fs.existsSync(file)) {
    fs.readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .forEach(function (line) {
        const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
        if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
      });
  }
  /* 云平台（AiWorks / CloudBase / 云主机）用环境变量注入密钥时，优先用环境变量 */
  ['ZHIHU_ACCESS_SECRET', 'ZHIPU_API_KEY', 'ZHIPU_OCR_MODEL', 'PORT', 'PDF_DAILY_LIMIT', 'ACCESS_USER', 'ACCESS_PASSCODE', 'DEMO_JUDGE_TOKEN',
    'ZHIHU_OAUTH_CLIENT_ID', 'ZHIHU_OAUTH_CLIENT_SECRET', 'ZHIHU_OAUTH_AUTHORIZE_URL', 'ZHIHU_OAUTH_TOKEN_URL',
    'ZHIHU_OAUTH_USERINFO_URL', 'ZHIHU_OAUTH_REDIRECT_URI', 'ZHIHU_OAUTH_SCOPE', 'OAUTH_SESSION_SECRET'].forEach(function (k) {
    if (process.env[k]) env[k] = String(process.env[k]).trim();
  });
  return env;
}

const ENV = loadEnv();
const ACCESS_SECRET = ENV.ZHIHU_ACCESS_SECRET || '';
/* 知乎 OAuth 登录（授权码 + PKCE）：未配置时接口返回 503，不影响邮箱/游客/演示 */
const { createZhihuOAuth } = require('./oauth-zhihu');
const ZHIHU_OAUTH = createZhihuOAuth(ENV);
/* P0-2 访问门：非本机请求必须通过 HTTP Basic 认证；本机回环地址保留开发直连 */
const ACCESS_GATE_USER = ENV.ACCESS_USER || 'career';
const ACCESS_GATE_PASS = ENV.ACCESS_PASSCODE || '';
/* P0-3 竞赛演示专属口令：评委链接形如 index.html?judge=<口令>，公网仅此口令可进演示 */
const DEMO_JUDGE_TOKEN = String(ENV.DEMO_JUDGE_TOKEN || '').trim();
/* P2-4 CORS 白名单：默认只允许线上地址、本机开发地址和 file://（Origin: null） */
const ALLOWED_ORIGINS = (ENV.ALLOWED_ORIGINS || 'https://career-os.site,https://www.career-os.site,https://career-os.site:8443,http://127.0.0.1:8080,http://localhost:8080,http://127.0.0.1:9000,http://localhost:9000,null')
  .split(',').map(function (s) { return s.trim(); }).filter(Boolean);
/* 读图：智谱 GLM 视觉模型（免费），key 只放服务端 .env */
const ZHIPU_KEY = ENV.ZHIPU_API_KEY || '';
/* 模型按顺序尝试：新版忙（429）就退到老版，两个都是免费的视觉模型 */
const ZHIPU_MODELS = (ENV.ZHIPU_OCR_MODEL || 'glm-4.6v-flash,glm-4v-flash')
  .split(',').map(function (s) { return s.trim(); }).filter(Boolean);
const ZHIPU_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
const PREFERRED_PORT = parseInt(ENV.PORT || '9000', 10) || 9000;

/* ────── 缓存（内存，30 分钟） ────── */
const CACHE = new Map();
const CACHE_MS = 30 * 60 * 1000;

/* ────── 工具函数 ────── */
function setCorsOrigin(headers, req) {
  const origin = req && req.headers && req.headers.origin;
  if (origin && ALLOWED_ORIGINS.indexOf(origin) > -1) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Vary'] = 'Origin';
  }
}
function sendJson(res, code, obj) {
  const body = Buffer.from(JSON.stringify(obj), 'utf8');
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600'
  };
  setCorsOrigin(headers, res._req);
  res.writeHead(code, headers);
  res.end(body);
}

function httpsGetJson(urlStr, headers) {
  return new Promise(function (resolve, reject) {
    const req = https.get(urlStr, { headers: headers, timeout: 10000 }, function (r) {
      let raw = '';
      r.setEncoding('utf8');
      r.on('data', function (c) { raw += c; });
      r.on('end', function () {
        try { resolve(JSON.parse(raw)); }
        catch (e) { reject(new Error('返回内容不是合法 JSON')); }
      });
    });
    req.on('timeout', function () { req.destroy(new Error('请求超时')); });
    req.on('error', reject);
  });
}

function httpsPostJson(urlStr, headers, payload, timeoutMs) {
  return new Promise(function (resolve, reject) {
    const data = Buffer.from(JSON.stringify(payload), 'utf8');
    const u = new URL(urlStr);
    const req = https.request({
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: 'POST',
      headers: Object.assign({
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }, headers || {}),
      timeout: timeoutMs || 60000
    }, function (r) {
      let raw = '';
      r.setEncoding('utf8');
      r.on('data', function (c) { raw += c; });
      r.on('end', function () {
        try { resolve(JSON.parse(raw)); }
        catch (e) { reject(new Error('返回内容不是合法 JSON：' + raw.slice(0, 200))); }
      });
    });
    req.on('timeout', function () { req.destroy(new Error('请求超时')); });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

/* ────── 调知乎搜索 ────── */async function searchZhihu(query, count) {
  if (!ACCESS_SECRET) throw new Error('NO_SECRET');
  const qs = new URLSearchParams();
  qs.set('Query', query);
  qs.set('Count', String(count));
  const url = 'https://developer.zhihu.com/api/v1/content/zhihu_search?' + qs.toString();

  const json = await httpsGetJson(url, {
    'Authorization': 'Bearer ' + ACCESS_SECRET,
    'X-Request-Timestamp': String(Math.floor(Date.now() / 1000)),
    'Content-Type': 'application/json'
  });

  if (json.Code !== 0) {
    const err = new Error('UPSTREAM_' + json.Code);
    err.detail = json.Message;
    throw err;
  }
  return (json.Data && json.Data.Items) || [];
}

/* ────── 调知乎全网搜索（同一 Access Secret，覆盖招聘网站/官网等外部网页） ────── */
async function searchZhihuGlobal(query, count, filter, searchDB) {
  if (!ACCESS_SECRET) throw new Error('NO_SECRET');
  const qs = new URLSearchParams();
  qs.set('Query', query);
  qs.set('Count', String(Math.max(1, Math.min(20, parseInt(count, 10) || 10))));
  if (filter) qs.set('Filter', filter);
  qs.set('SearchDB', searchDB || 'all');
  const url = 'https://developer.zhihu.com/api/v1/content/global_search?' + qs.toString();

  const json = await httpsGetJson(url, {
    'Authorization': 'Bearer ' + ACCESS_SECRET,
    'X-Request-Timestamp': String(Math.floor(Date.now() / 1000)),
    'Content-Type': 'application/json'
  });

  if (json.Code !== 0) {
    const err = new Error('UPSTREAM_' + json.Code);
    err.detail = json.Message;
    throw err;
  }
  return (json.Data && json.Data.Items) || [];
}

/* ────── 高质量筛选：打分 + 去重 + 高赞优先 ────── */
function qualityScore(it) {
  const v = it.VoteUpCount || 0;
  const a = parseInt(it.AuthorityLevel || '0', 10) || 0;
  const r = it.RankingScore || 0;
  const c = Math.min(it.CommentCount || 0, 50);
  return v + a * 10 + r * 8 + c * 0.4;
}

/* 保留原文分段：只压缩空格，保留换行，供详情页按自然段排版 */
function normalizeText(s) {
  return (s || '')
    .replace(/\r/g, '')
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/* 过度消极过滤：只挡「纯情绪宣泄 / 一面倒劝退」，不挡有理有据的负面 */
const NEG_WORDS = ['劝退', '后悔', '别来', '别去', '赶紧跑', '垃圾', '太坑', '裁员', '内卷', '996',
  '没前途', '绝望', '痛苦', '压榨', '画饼', '背锅', '崩溃', '恶心', '烂透', '避雷', '血泪',
  '焦虑', '内耗', 'pua', 'PUA', '摆烂', '躺平', '窒息', '离谱', '破防', '心累', '憋屈',
  '降薪', '失业', '裸辞', '加班', '熬夜', '大小周', '画大饼', '没意思', '没意义', '不想干',
  '被否定', '否定', '迷茫', '无奈', '榨干', '跑路', '逃离', '踩坑', '坑爹', '服了', '服气'];
const POS_WORDS = ['成长', '收获', '喜欢', '价值', '机会', '学习', '锻炼', '成就', '开心', '满意',
  '值得', '推荐', '进步', '热爱', '希望', '方法', '建议', '提升', '支持', '帮助',
  '解决', '认可', '确定', '乐观', '顺利', 'offer', 'OFFER'];

function sentimentOf(text) {
  let neg = 0, pos = 0;
  for (const w of NEG_WORDS) {
    let i = text.indexOf(w);
    while (i !== -1) { neg++; i = text.indexOf(w, i + w.length); }
  }
  for (const w of POS_WORDS) {
    let i = text.indexOf(w);
    while (i !== -1) { pos++; i = text.indexOf(w, i + w.length); }
  }
  return { neg: neg, pos: pos };
}

/* 判为「过度消极」：又丧又几乎没有任何建设性内容 */
const EMO_WORDS = ['累', '烦', '惨', '崩', '哭', '卷', '难', '废', '慌', '愁', '坑', '熬', '骂', '吵', '撕'];

function negativityOf(text) {
  const s = sentimentOf(text);
  let emo = 0;
  for (const w of EMO_WORDS) {
    let i = text.indexOf(w);
    while (i !== -1) { emo++; i = text.indexOf(w, i + 1); }
  }
  return { neg: s.neg, pos: s.pos, emo: emo, vent: s.neg * 2 + emo };
}

function tooNegative(text) {
  const n = negativityOf(text);
  return (n.vent >= 9 && n.pos <= 1) || (n.neg >= 3 && n.pos === 0);
}

/* 有点丧：不隐藏，只在排序上往后放一放，避免整屏都是丧气话 */
function negativityPenalty(text) {
  const n = negativityOf(text);
  if (n.vent >= 6 && n.pos <= 3) return 12;
  if (n.vent >= 4 && n.pos === 0) return 6;
  return 0;
}

/* 从一批搜索结果里挑出 limit 条：先要高质量，不够再兜底
   skipNegative = true 时，纯情绪宣泄的回答不进主列表。
   sort = recommend / newest / oldest / votes / comments；时间排序也会先过质量门槛，
   避免“最新”变成“最新但很水”。 */
function pickTop(raw, limit, skipNegative, sort) {
  const skipNeg = skipNegative !== false;
  const mode = sort || 'recommend';
  let hidden = 0;
  const pool = raw
    .filter(function (it) { return it && it.Url && (it.ContentText || '').length >= 40; })
    .map(function (it) {
      const text = normalizeText(it.ContentText);
      const full = (it.Title || '') + '\n' + text;
      return {
        it: it,
        full: full,
        score: qualityScore(it),
        penalty: negativityPenalty(full),
        votes: it.VoteUpCount || 0,
        comments: it.CommentCount || 0,
        createdAt: Number(it.CreateTime || it.EditTime || 0) || 0,
        text: text
      };
    });

  /* 高质量门槛：正文要有信息量，并且有人赞或有人讨论。
     不把“作者权威分”单独当质量依据——同一批结果里它经常一样高，
     否则等于没筛。低互动但有长正文的内容放兜底池，排在主列表后面。 */
  function isHighQuality(row) {
    return row.text.length >= 100 && (row.votes >= 5 || row.comments >= 2);
  }

  function cmp(a, b) {
    if (mode === 'newest') return (b.createdAt - a.createdAt) || (b.score - a.score);
    if (mode === 'oldest') return (a.createdAt - b.createdAt) || (b.score - a.score);
    if (mode === 'votes') return (b.votes - a.votes) || (b.score - a.score);
    if (mode === 'comments') return (b.comments - a.comments) || (b.score - a.score);
    return (b.score - b.penalty) - (a.score - a.penalty);
  }

  const high = [];
  const rest = [];
  pool.forEach(function (row) {
    if (skipNeg && tooNegative(row.full)) { hidden++; return; }
    if (isHighQuality(row)) high.push(row);
    else rest.push(row);
  });

  const picked = [];
  const byAuthor = {};
  const byTitle = {};
  function tryPush(row) {
    const author = (row.it.AuthorName || '').trim();
    const title = row.it.Title || '';
    // 没有作者名的（匿名）不参与作者去重，否则会被当成同一个人只剩一条
    if (author && byAuthor[author]) return false;
    if ((byTitle[title] || 0) >= 2) return false;
    if (author) byAuthor[author] = 1;
    byTitle[title] = (byTitle[title] || 0) + 1;
    picked.push(row);
    return true;
  }

  const ordered = high.slice().sort(cmp);
  const fallback = rest.slice().sort(cmp);
  for (const row of ordered.concat(fallback)) {
    if (picked.length >= limit) break;
    tryPush(row);
  }

  /* hidden 是本次被过滤掉的纯情绪宣泄条数；只用于服务端排查，不向前端展示。 */
  return { items: picked, hidden: hidden };
}

/* ────── 岗位热门讨论：可解释的排序 ──────
   规则（用户看得懂，也能自己去知乎核对）：
   1) 先看是不是真在聊这个岗位：标题出现岗位全名 3 分、正文出现全名 2 分；
      只有「非通用词」的前/后两字命中，才给 1.5 分（正文命中 0.5，不进主列表）
   2) 同一档里按赞数从高到低，同赞看评论数
   3) 纯情绪宣泄的不删掉，只往后排 40 票等权
   4) 同一个人只留一条，同一标题最多两条
   5) 不拿「相关度 0」的内容硬凑条数：宁少勿滥，匿名也不进列表 */
const GENERIC_JOB_PARTS = ['经理', '专员', '设计师', '分析师', '工程师', '顾问', '助理',
  '主管', '总监', '运营', '开发', '产品', '设计', '数据', '研究', '销售', '市场',
  '人力', '财务', '行政', '实习', '岗位'];

function jobRelTokens(job) {
  const name = String(job || '').trim();
  const partial = [];
  if (name.length >= 4) {
    const pre = name.slice(0, 2);
    const suf = name.slice(-2);
    if (GENERIC_JOB_PARTS.indexOf(pre) === -1) partial.push(pre);
    if (GENERIC_JOB_PARTS.indexOf(suf) === -1) partial.push(suf);
  }
  return { full: name, partial: partial.filter(function (t, i, arr) { return arr.indexOf(t) === i; }) };
}

function hotRelevance(it, tokens) {
  const title = String(it.Title || '');
  const body = String(it.ContentText || '');
  if (tokens.full) {
    if (title.indexOf(tokens.full) !== -1) return 3;
    if (body.indexOf(tokens.full) !== -1) return 2;
  }
  for (let i = 0; i < tokens.partial.length; i++) {
    const p = tokens.partial[i];
    if (title.indexOf(p) !== -1) return 1.5;
    if (body.indexOf(p) !== -1) return 0.5;
  }
  return 0;
}

function pickHot(raw, limit, job) {
  const tokens = jobRelTokens(job);
  const pool = [];
  raw.forEach(function (it) {
    if (!it || !it.Url) return;
    const text = normalizeText(it.ContentText);
    if (text.length < 60) return;
    const full = (it.Title || '') + '\n' + text;
    const votes = it.VoteUpCount || 0;
    pool.push({
      it: it,
      text: text,
      rel: hotRelevance(it, tokens),
      votes: votes,
      comments: it.CommentCount || 0,
      weight: votes - (tooNegative(full) ? 40 : 0)
    });
  });

  pool.sort(function (a, b) {
    if (b.rel !== a.rel) return b.rel - a.rel;
    if (b.weight !== a.weight) return b.weight - a.weight;
    if (b.comments !== a.comments) return b.comments - a.comments;
    return b.text.length - a.text.length;
  });

  const picked = [];
  const byAuthor = {};
  const byTitle = {};
  function tryPush(row) {
    const author = (row.it.AuthorName || '').trim();
    const title = row.it.Title || '';
    if (!author) return false;                 /* 「做过这行的人」不拿匿名充数 */
    if (row.rel < 1) return false;             /* 不相关的不硬凑 */
    if (byAuthor[author]) return false;
    if ((byTitle[title] || 0) >= 2) return false;
    byAuthor[author] = 1;
    byTitle[title] = (byTitle[title] || 0) + 1;
    picked.push(row);
    return true;
  }

  for (const row of pool) {
    if (picked.length >= limit) break;
    tryPush(row);
  }
  return picked;
}

/* ────── 接口：岗位相关的知乎真实经验 ────── */
async function handleExperiences(res, urlObj) {
  if (!ACCESS_SECRET) {
    return sendJson(res, 500, {
      ok: false,
      error: 'NO_SECRET',
      message: '服务端没有配置密钥，请检查 .env 里的 ZHIHU_ACCESS_SECRET'
    });
  }

  const job = (urlObj.searchParams.get('job') || '').trim();
  const limit = Math.min(Math.max(parseInt(urlObj.searchParams.get('limit') || '3', 10) || 3, 1), 5);

  if (!job) {
    return sendJson(res, 400, { ok: false, error: 'BAD_REQUEST', message: '缺少 job 参数' });
  }

  /* 知乎单次最多返回 10 条，所以用三种不同问法各取 10 条，合并成一个 30 条左右的候选池 */
  const queries = [job + ' 真实工作 体验', job + ' 工作 感受 怎么样', job + ' 上班 日常'];
  const cacheKey = 'hot|' + job + '|' + limit;
  const hit = CACHE.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_MS) {
    return sendJson(res, 200, { ok: true, cached: true, items: hit.items, candidates: hit.candidates, rule: hit.rule });
  }

  try {
    const errors = [];
    const batches = await runLimited(queries.map(function (q) {
      return function () {
        return searchZhihuQueued(q, 10).then(function (v) {
          return { ok: true, list: v || [] };
        }).catch(function (e) {
          return { ok: false, error: e };
        });
      };
    }), 2);

    const seen = new Set();
    const raw = [];
    batches.forEach(function (b) {
      if (!b) { errors.push(new Error('EMPTY_BATCH')); return; }
      if (!b.ok) { errors.push(b.error || new Error('SEARCH_FAILED')); return; }
      (b.list || []).forEach(function (it) {
        if (!it || !it.Url) return;
        if (seen.has(it.Url)) return;
        seen.add(it.Url);
        raw.push(it);
      });
    });

    /* 三个搜索全部失败时，不要说成「这个岗位没内容」——把真实错误抛出去 */
    if (!raw.length && errors.length) throw errors[0];

    const picked = pickHot(raw, limit, job);

    /* 标出「为什么是它」：赞最多 / 讨论最多，各只标一条 */
    let topVoteIdx = -1;
    let topCmtIdx = -1;
    picked.forEach(function (row, i) {
      if (topVoteIdx === -1 || row.votes > picked[topVoteIdx].votes) topVoteIdx = i;
      if (topCmtIdx === -1 || row.comments > picked[topCmtIdx].comments) topCmtIdx = i;
    });

    const items = picked.map(function (row, i) {
      const it = row.it;
      const why = (i === topVoteIdx && row.votes >= 10) ? '赞最多'
        : (i === topCmtIdx && row.comments >= 5 ? '讨论最多' : '');
      return {
        author: it.AuthorName || '匿名用户',
        avatar: it.AuthorAvatar || '',
        votes: row.votes,
        comments: row.comments,
        badge: (it.AuthorBadgeText || '').trim(),
        why: why,
        text: row.text,
        title: (it.Title || '').replace(/\s*-\s*知乎\s*$/, ''),
        url: it.Url || ''
      };
    });

    const rule = '从 ' + raw.length + ' 条里挑出 ' + items.length + ' 条：标题出现岗位全名的优先，其次正文提到；同一档按赞数排。'
      + (items.length < limit ? '相关讨论不足，没有用无关内容凑数。' : '');
    CACHE.set(cacheKey, { at: Date.now(), items: items, candidates: raw.length, rule: rule });
    return sendJson(res, 200, { ok: true, cached: false, items: items, candidates: raw.length, rule: rule });
  } catch (e) {
    const message = e.message === 'NO_SECRET'
      ? '服务端没有配置密钥'
      : (e.message.indexOf('UPSTREAM_') === 0 ? '知乎返回错误：' + (e.detail || e.message) : (e.message || '请求失败'));
    return sendJson(res, 502, { ok: false, error: 'UPSTREAM_ERROR', message: message });
  }
}

/* ────── 接口：社区知乎观点流（只读） ────── */
async function handleCommunity(res, urlObj) {
  if (!ACCESS_SECRET) {
    return sendJson(res, 500, {
      ok: false, error: 'NO_SECRET', message: '服务端没有配置密钥，请检查 .env 里的 ZHIHU_ACCESS_SECRET'
    });
  }

  const q = (urlObj.searchParams.get('q') || '').trim();
  const limit = Math.min(Math.max(parseInt(urlObj.searchParams.get('limit') || '6', 10) || 6, 1), 8);
  const isSearch = urlObj.searchParams.get('search') === '1';
  const rawSort = (urlObj.searchParams.get('sort') || 'recommend').trim();
  const sort = ['newest', 'oldest', 'votes', 'comments'].indexOf(rawSort) > -1 ? rawSort : 'recommend';

  if (!q) {
    return sendJson(res, 400, { ok: false, error: 'BAD_REQUEST', message: '缺少 q 参数' });
  }

  const cacheKey = 'community|' + (isSearch ? 's|' : 't|') + q + '|' + limit + '|' + sort;
  const hit = CACHE.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_MS) {
    return sendJson(res, 200, { ok: true, cached: true, items: hit.items, sort: sort });
  }

  try {
    /* 多拉一些候选，时间排序和低赞但高质量的内容才有得选。 */
    const raw = await searchZhihuQueued(q, 20);
    const top = pickTop(raw, limit, true, sort);
    const picked = top.items;
    const items = picked.map(function (row) {
      const it = row.it;
      // 知乎搜索接口的 ContentText 本身就是「内容摘要」（实测约 600–1100 字），不是回答全文。
      // 这里不再二次截断：详情页展示接口给到的全部节选，并在前端明确标注「节选」。
      const text = row.text;
      const cm = (it.CommentInfoList || [])
        .map(function (c) {
          if (typeof c === 'string') return { content: c.trim(), author: '', avatar: '', badge: '' };
          c = c || {};
          return {
            content: String(c.Content || c.content || '').trim(),
            author: String(c.AuthorName || c.NickName || c.Author || c.author || '').trim(),
            avatar: String(c.AuthorAvatar || c.Avatar || c.avatar || '').trim(),
            badge: String(c.AuthorBadgeText || c.badge || '').trim()
          };
        })
        .filter(function (c) { return c.content; })
        .slice(0, 5);
      return {
        author: it.AuthorName || '知乎用户',
        avatar: it.AuthorAvatar || '',
        votes: row.votes,
        comments: it.CommentCount || 0,
        createTime: Number(it.CreateTime || 0) || 0,
        editTime: Number(it.EditTime || 0) || 0,
        badge: (it.AuthorBadgeText || '').trim(),
        text: text,
        title: (it.Title || '').replace(/\s*-\s*知乎\s*$/, ''),
        url: it.Url || '',
        contentType: it.ContentType || '',
        cm: cm
      };
    });

    CACHE.set(cacheKey, { at: Date.now(), items: items });
    return sendJson(res, 200, { ok: true, cached: false, items: items, sort: sort });
  } catch (e) {
    const message = e.message === 'NO_SECRET'
      ? '服务端没有配置密钥'
      : (e.message.indexOf('UPSTREAM_') === 0 ? '知乎返回错误：' + (e.detail || e.message) : (e.message || '请求失败'));
    return sendJson(res, 502, { ok: false, error: 'UPSTREAM_ERROR', message: message });
  }
}

/* ────────────────────────────────────────────────────────────
 *  观点对照（AI × 知识与探索 的核心差异化）
 *  ------------------------------------------------------------
 *  三步走：
 *    1) 让模型给出这个岗位上「知乎里真实会吵起来」的 3 个问题；
 *    2) 针对每个问题**分别去搜**，拿到的回答才是在回答同一个问题；
 *    3) 逐条判断每条回答站哪边，并且必须摘一句原文；程序逐字核对原文，
 *       对不上就丢。两边都有人，才成为一条「分歧」。
 *
 *  为什么不用「一次搜索 + 让模型自己找分歧」：
 *  实测那样两边常常在回答不同的问题，看着对立，其实是各说各的。
 * ──────────────────────────────────────────────────────────── */

const CONTRAST_MODEL = 'glm-4-flash';
const CONTRAST_HITS = new Map();
const CONTRAST_TTL_MS = 30 * 60 * 1000;
const CONTRAST_ANSWERS_PER_Q = 4;     /* 每个问题最多取 4 条回答来判立场 */
const CONTRAST_BODY_LIMIT = 300;      /* 每条回答喂给模型的最大字数 */

const CONTRAST_HITS_BY_IP = new Map();
const CONTRAST_WINDOW_MS = 60 * 1000;
const CONTRAST_MAX_PER_MIN = 8;       /* 一次对照要打多次搜索 + 模型；缓存命中不计数 */

function contrastRateLimited(ip) {
  const now = Date.now();
  const arr = (CONTRAST_HITS_BY_IP.get(ip) || []).filter(function (t) { return now - t < CONTRAST_WINDOW_MS; });
  if (arr.length >= CONTRAST_MAX_PER_MIN) { CONTRAST_HITS_BY_IP.set(ip, arr); return true; }
  arr.push(now);
  CONTRAST_HITS_BY_IP.set(ip, arr);
  return false;
}

/* 调模型并强制拿回 JSON */
async function zhipuJson(model, system, user, maxTokens, temperature) {
  const json = await httpsPostJson(ZHIPU_URL, { 'Authorization': 'Bearer ' + ZHIPU_KEY }, {
    model: model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ],
    temperature: temperature == null ? 0.3 : temperature,
    max_tokens: maxTokens || 800,
    response_format: { type: 'json_object' }
  }, 45000);

  if (json && json.error) throw new Error('ZHIPU_' + model + '_' + (json.error.code || '') + ' ' + (json.error.message || ''));
  const ch = json && json.choices && json.choices[0];
  let t = ch && ch.message && ch.message.content;
  if (Array.isArray(t)) t = t.map(function (p) { return typeof p === 'string' ? p : (p && p.text) || ''; }).join('');
  t = String(t || '').replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();
  if (!t) throw new Error('EMPTY');
  let parsed = null;
  try { parsed = JSON.parse(t); } catch (e) {
    const s = t.indexOf('{'); const e2 = t.lastIndexOf('}');
    if (s > -1 && e2 > s) { try { parsed = JSON.parse(t.slice(s, e2 + 1)); } catch (e3) { parsed = null; } }
  }
  if (!parsed) throw new Error('NOT_JSON');
  return parsed;
}

/* 原文校验：把标点空白去掉再比对，避免模型只改了标点就被误判为编造 */
function stripForMatch(s) {
  return String(s || '')
    .replace(/\s+/g, '')
    .replace(/[，。、；：！？""''《》〈〉（）()【】\[\]…—\-·,.;:!?"'`~|\\\/＊*#>]/g, '');
}

function verifyQuote(quote, text) {
  const q = String(quote || '').trim();
  if (q.length < 5 || q.length > 40) return false;
  if (q.indexOf('…') !== -1 || q.indexOf('...') !== -1) return false;
  const qs = stripForMatch(q);
  if (qs.length < 4 || qs.length > 30) return false;
  return stripForMatch(text).indexOf(qs) !== -1;
}

/* 模型抄不准原文时，改由程序从原文里切一句最贴合「要点」的话
   —— 这样引文一定是原文里真有的，不会出现编造 */
function extractQuote(text, point) {
  const grams = [];
  const p = stripForMatch(point);
  for (let i = 0; i + 2 <= p.length; i++) grams.push(p.slice(i, i + 2));
  if (!grams.length) return '';
  const sentences = String(text || '').split(/[。！？\n]/);
  let best = '';
  let bestScore = 0;
  sentences.forEach(function (s) {
    const title = s.trim();
    const flat = stripForMatch(title);
    if (flat.length < 6 || flat.length > 46) return;
    let hit = 0;
    grams.forEach(function (g) { if (flat.indexOf(g) !== -1) hit++; });
    if (hit > bestScore) { bestScore = hit; best = title; }
  });
  if (!best || bestScore < 2) return '';
  return best.slice(0, 40);
}

function sourceOf(row, i) {
  return {
    index: i,
    author: row.it.AuthorName || '匿名用户',
    avatar: row.it.AuthorAvatar || '',
    votes: row.votes,
    url: row.it.Url || ''
  };
}

/* ── 第 1 步：这个岗位上，知乎真实会吵起来的问题是什么 ── */
async function proposeContrastQuestions(job) {
  const prompt = [
    '你在帮一个正在选方向的大学生了解「' + job + '」这个职业。',
    '请给出 2 个在知乎上**真实有人在争论、而且答案明显分裂**的具体问题，用来去知乎搜索。',
    '',
    '要求：',
    '1. 每个问题必须**具体到「' + job + '」这个岗位**：光看问题就知道在说这个职业，不能是任何职业都适用的通用问句；',
    '2. 不超过 18 字，像人话，是二选一式（能用 是/不是、要/不要 回答）；',
    '3. 争议要落在真实决策上：入行门槛、要不要考证、实习怎么选、第一份工作去哪儿、上升通道、会不会被新工具替代、加班与薪资的取舍；',
    '4. 不要「发展前景如何」「薪资多少」这类没有对立面的问题，也不要照抄上面这几句，自己重新组织成这个岗位的说法。',
    '',
    '只输出 JSON：{"questions":["问题1","问题2"]}'
  ].join('\n');

  const parsed = await zhipuJson(CONTRAST_MODEL, '你只输出严格 JSON，不加代码块、不加解释。', prompt, 200, 0.6);
  const list = Array.isArray(parsed.questions) ? parsed.questions : [];
  return list
    .map(function (q) { return String(q || '').replace(/[？?。]/g, '').trim().slice(0, 26); })
    .filter(function (q) { return q.length >= 6; })
    .filter(function (q, i, arr) { return arr.indexOf(q) === i; })
    .slice(0, 2);
}

/* ── 第 2 步：针对这一个问题去搜，拿回来的才是在回答同一个问题的人 ── */
async function collectQuestionAnswers(job, question) {
  let raw = [];
  /* 岗位名一并拼进搜索词：防止问题本身太通用，搜回来一堆别的行业 */
  try { raw = await searchZhihuQueued(job + ' ' + question, 6); } catch (e) { raw = []; }
  /* 上游偶尔返回空或太少：用问题本身补一次，不再连续重试多次，避免一个对照拖到一分钟 */
  if (raw.length < 3) {
    try {
      const more = await searchZhihuQueued(question, 6);
      raw = raw.concat(more || []);
    } catch (e2) { /* 补不到就用现有的 */ }
  }

  const seenUrl = new Set();
  const rows = [];
  raw.forEach(function (it) {
    if (!it || !it.Url) return;
    if (seenUrl.has(it.Url)) return;
    seenUrl.add(it.Url);
    const text = normalizeText(it.ContentText);
    if (text.length < 80) return;                 /* 太短的片段撑不起一个立场 */
    if (tooNegative(text) && text.length < 300) return;  /* 纯情绪宣泄且没论据的，不拿来当立场 */
    rows.push({
      it: it,
      text: text,
      votes: it.VoteUpCount || 0,
      score: qualityScore(it) + Math.min(text.length, 900) * 0.05
    });
  });

  rows.sort(function (a, b) { return b.score - a.score; });

  /* 每人只取 1 条：同一个问题需要不同的声音，不是同一个人的长文 */
  const picked = [];
  const byAuthor = {};
  for (const row of rows) {
    if (picked.length >= CONTRAST_ANSWERS_PER_Q) break;
    const author = (row.it.AuthorName || '').trim();
    if (author && byAuthor[author]) continue;
    if (author) byAuthor[author] = 1;
    picked.push(row);
  }
  return picked;
}

/* ── 第 3 步：逐条判断立场，每条必须带原文 ── */
async function judgeQuestionStance(question, rows) {
  const blocks = rows.map(function (row, i) {
    const it = row.it;
    let body = row.text;
    if (body.length > CONTRAST_BODY_LIMIT) body = body.slice(0, CONTRAST_BODY_LIMIT) + '…';
    return '[' + i + '] 作者：' + (it.AuthorName || '匿名') + '｜' + row.votes + ' 赞\n' + body;
  }).join('\n\n');

  const prompt = [
    '问题：「' + question + '」',
    '',
    '下面是知乎上针对这个问题的 ' + rows.length + ' 条回答，编号 0 - ' + (rows.length - 1) + '。请先定好这个问题的两端，再逐条归边。',
    '',
    '【先定两端】',
    '如果问题是「要不要 / 需不需要 / 是不是 / 有没有必要」这类：a 端 = 要 / 需要 / 是 / 有必要，b 端 = 不要 / 不需要 / 不是 / 没必要。',
    '如果问题是「A 还是 B」这类：a 端 = A，b 端 = B。',
    '把这两端各写成一句话，放进 label_a 和 label_b。**之后每条回答按这两端归边**：靠 a 端写 a，靠 b 端写 b。两端是对称的，不存在哪一端更"正面"。',
    '',
    '【回答】',
    blocks,
    '',
    '【输出】只输出严格 JSON：',
    '{"label_a":"a 端的一句话立场，不超过14字","label_b":"b 端的一句话立场，不超过14字","why":"两边前提差在哪，不超过36字","verdicts":[{"src":0,"stance":"a","point":"他这句话的要点，不超过22字","quote":"从该条正文原样摘6-18字"}]}',
    '',
    '规则：',
    '1. 每条回答都要给一条 verdict。**必须判断偏向哪一端**：只要这条回答在聊这个职业、并且对这个问题有自己的看法，就必须选 a 或 b。只有整条都在讲别的职业、或者完全没回应这个问题时，才写 neutral。不要因为「他说得比较温和」就写 neutral。',
    '2. quote 必须从对应那条回答的正文里**原样连续摘录**，一个字都不能改、不能拼接；抄不准时程序会自己从原文里切一句，但请尽量抄准。',
    '3. label_a / label_b 要写成一个真的能站得住的立场，不要写「因人而异」「看个人」。',
    '4. point 要写**这个人具体说了什么**（带他自己的条件或理由），几条之间不许写成同一句话；意思重复的，只留最有说服力的一条。',
    '5. label_a 必须能概括所有被归到 a 的 point，label_b 同理。写完回头检查一遍：如果发现 a 里混进了明显靠 b 端的回答，说明归边错了，请改正。',
    '6. 两端都要尽量有人；如果确实一条对立都找不出来，label 留空即可。'
  ].join('\n');

  const parsed = await zhipuJson(CONTRAST_MODEL, '你只输出严格 JSON，不加代码块、不加解释。所有结论必须有原文依据。', prompt, 500, 0.25);

  const support = [];
  const against = [];
  let dropped = 0;

  (Array.isArray(parsed.verdicts) ? parsed.verdicts : []).forEach(function (v) {
    const i = parseInt(v && v.src, 10);
    if (!isFinite(i) || i < 0 || i >= rows.length) { dropped++; return; }
    const stance = String((v && v.stance) || '').toLowerCase();
    const isA = (stance === 'a' || stance === 'support');
    const isB = (stance === 'b' || stance === 'against');
    if (!isA && !isB) return;
    const row = rows[i];
    const point = String(v.point || '').trim().slice(0, 44);
    if (point.length < 4) { dropped++; return; }

    /* 先认模型抄的原文；抄不准（改了字、拼了句）就由程序从原文里切一句补上 */
    let quote = String(v.quote || '').trim();
    if (!verifyQuote(quote, row.text)) {
      quote = extractQuote(row.text, point);
      if (!quote) { dropped++; return; }
    }

    const claim = { point: point, quote: quote.slice(0, 32), source: sourceOf(row, i) };
    const bucket = isA ? support : against;
    /* 同一条回答重复归类、同一句原文被用两次、或两条要点写成同一句话，都只留一次 */
    if (bucket.some(function (c) { return c.source.index === i || c.quote === claim.quote || c.point === claim.point; })) return;
    bucket.push(claim);
  });

  /* 按赞数排序，让「有人认可的说法」排在前面 */
  const byVotes = function (a, b) { return b.source.votes - a.source.votes; };
  support.sort(byVotes);
  against.sort(byVotes);

  if (!support.length || !against.length) {
    /* 只有一边有人：这不是分歧，是共识。留住它，别让页面空着。 */
    const side = support.length ? support : against;
    if (side.length >= 3) {
      return {
        kind: 'consensus',
        consensus: {
          question: question,
          stance: String((support.length ? (parsed.label_a || parsed.support_label) : (parsed.label_b || parsed.against_label)) || '').slice(0, 20),
          claims: side.slice(0, 2),
          total: side.length
        }
      };
    }
    return null;
  }
  /* 两边不能是同一个人，否则还是把一条回答拆成两半在对打 */
  if (support.some(function (s) { return against.some(function (a) { return a.source.index === s.source.index; }); })) return null;

  return {
    kind: 'conflict',
    conflict: {
      question: question,
      why: String(parsed.why || '').slice(0, 60),
      left: { stance: String(parsed.label_a || parsed.support_label || '这一端').slice(0, 20), claims: support.slice(0, 3) },
      right: { stance: String(parsed.label_b || parsed.against_label || '那一端').slice(0, 20), claims: against.slice(0, 3) },
      total: support.length + against.length
    }
  };
}

/* ── 第 4 步：把这些对立观点压成 2-3 条能直接用的结论 ── */
function bigramsOf(s) {
  const flat = stripForMatch(s);
  const out = [];
  for (let i = 0; i + 2 <= flat.length; i++) out.push(flat.slice(i, i + 2));
  return out;
}

/* 结论必须能挂在上面的材料上：至少和材料有 2 个二字片段重合，否则视为凭空编造 */
function groundedIn(text, corpus) {
  const grams = bigramsOf(text);
  let hit = 0;
  grams.forEach(function (g) { if (corpus.indexOf(g) !== -1) hit++; });
  return hit >= 2;
}

/* 两条结论说的其实是同一件事时只留一条 */
function sameConclusion(a, b) {
  const ga = bigramsOf(a);
  const gb = bigramsOf(b);
  if (!ga.length || !gb.length) return false;
  let shared = 0;
  ga.forEach(function (g) { if (gb.indexOf(g) !== -1) shared++; });
  return shared / Math.min(ga.length, gb.length) > 0.6;
}

async function buildConclusions(job, conflicts, consensus) {
  if (!conflicts.length && !consensus.length) return [];

  const lines = [];
  conflicts.forEach(function (c, i) {
    lines.push('分歧' + (i + 1) + '：' + c.question);
    c.left.claims.forEach(function (x) { lines.push('  一方（' + c.left.stance + '）：' + x.point); });
    c.right.claims.forEach(function (x) { lines.push('  另一方（' + c.right.stance + '）：' + x.point); });
  });
  consensus.forEach(function (c, i) {
    lines.push('共识' + (i + 1) + '：' + c.question + ' → 大家倾向「' + c.stance + '」');
  });

  const prompt = [
    '下面是知乎上关于「' + job + '」这个职业的真实讨论，已经按立场分好了。',
    '请你写 2 到 3 条结论，帮一个正在选方向的大学生看懂「这件事到底该怎么判断」。',
    '',
    '要求：',
    '1. 每条不超过 40 字，是一句能直接拿去用的判断，不要写「因人而异」「看个人情况」这种废话；',
    '2. 只能使用下面列出的立场，**不许引入没列出的话题**：比如下面没提「实习」，就不要写实习；没提「考证」，就不要写考证；',
    '3. 有分歧的，要说清「什么情况下左边成立、什么情况下右边成立」，用「如果…就…」这种句式；',
    '4. 两三条之间必须是**不同的角度**（有人问的是门槛、有人问的是方向、有人问的是替代风险），不许两条说同一件事；意思接近的，只留更具体的那条；',
    '5. 不要复述两边的立场（比如「有人说能替代有人说不能」），要给出读者能拿去用的判断。',
    '',
    lines.join('\n'),
    '',
    '只输出 JSON：{"conclusions":[{"text":"结论","type":"分歧"}]}  （type 只能是 分歧 / 共识 / 提醒）'
  ].join('\n');

  const parsed = await zhipuJson(CONTRAST_MODEL, '你只输出严格 JSON，不加代码块、不加解释。所有结论必须有上文依据。', prompt, 400, 0.4);
  const list = Array.isArray(parsed.conclusions) ? parsed.conclusions : [];
  const corpus = lines.join('\n');
  const kept = [];
  list.forEach(function (c) {
    const text = String((c && c.text) || '').trim().slice(0, 60);
    if (text.length < 6) return;
    if (!groundedIn(text, corpus)) return;                                  /* 凭空多出的话题，丢掉 */
    if (kept.some(function (k) { return sameConclusion(text, k.text); })) return;  /* 换句话说的同一件事，只留一条 */
    kept.push({ text: text, type: String((c && c.type) || '分歧').slice(0, 6) });
  });
  return kept.slice(0, 3);
}

/* 搜索排队器：知乎搜索全局最多 2 个同时在飞，多了上游会直接返回空
   （不是按任务限流，是按「正在飞的搜索请求」限流，所以多个问题并行也不会超） */
let SEARCH_ACTIVE = 0;
const SEARCH_QUEUE = [];
const SEARCH_MAX = 2;

function searchDrain() {
  while (SEARCH_ACTIVE < SEARCH_MAX && SEARCH_QUEUE.length) {
    const fn = SEARCH_QUEUE.shift();
    fn();
  }
}

function searchZhihuQueued(query, count) {
  return new Promise(function (resolve, reject) {
    const run = function () {
      SEARCH_ACTIVE++;
      searchZhihu(query, count).then(function (v) {
        SEARCH_ACTIVE--;
        searchDrain();
        resolve(v);
      }).catch(function (e) {
        SEARCH_ACTIVE--;
        searchDrain();
        reject(e);
      });
    };
    if (SEARCH_ACTIVE < SEARCH_MAX) run();
    else SEARCH_QUEUE.push(run);
  });
}

/* 全网搜索和知乎搜索共用上游并发限制，避免同时打满 */
function searchGlobalQueued(query, count, filter, searchDB) {
  return new Promise(function (resolve, reject) {
    const run = function () {
      SEARCH_ACTIVE++;
      searchZhihuGlobal(query, count, filter, searchDB).then(function (v) {
        SEARCH_ACTIVE--;
        searchDrain();
        resolve(v);
      }).catch(function (e) {
        SEARCH_ACTIVE--;
        searchDrain();
        reject(e);
      });
    };
    if (SEARCH_ACTIVE < SEARCH_MAX) run();
    else SEARCH_QUEUE.push(run);
  });
}

/* 小并发池：知乎搜索并发太高会返回空，控制在 2 路 */
async function runLimited(tasks, limit) {
  const results = new Array(tasks.length).fill(null);
  let next = 0;
  async function worker() {
    while (next < tasks.length) {
      const i = next++;
      try { results[i] = await tasks[i](); } catch (e) { results[i] = null; }
    }
  }
  const n = Math.max(1, Math.min(limit, tasks.length));
  await Promise.all(new Array(n).fill(0).map(worker));
  return results;
}

async function buildContrast(job) {
  const questions = await proposeContrastQuestions(job);
  if (!questions.length) throw new Error('NO_QUESTION');

  const tasks = questions.map(function (q) {
    return function () {
      return collectQuestionAnswers(job, q).then(function (rows) {
        if (rows.length < 3) return null;
        return judgeQuestionStance(q, rows).then(function (r) {
          return r ? { judge: r, rows: rows } : null;
        }).catch(function () { return null; });
      }).catch(function () { return null; });
    };
  });

  const settled = await runLimited(tasks, 2);

  const conflicts = [];
  const consensus = [];
  const sources = [];
  let used = 0;

  settled.forEach(function (x) {
    if (!x || !x.judge) return;
    const label = x.judge.kind === 'conflict' ? x.judge.conflict.question : x.judge.consensus.question;
    used += x.rows.length;
    x.rows.forEach(function (row) {
      sources.push({
        index: sources.length,
        question: label,
        author: row.it.AuthorName || '匿名用户',
        votes: row.votes,
        title: (row.it.Title || '').replace(/\s*-\s*知乎\s*$/, ''),
        url: row.it.Url || ''
      });
    });
    if (x.judge.kind === 'conflict') conflicts.push(x.judge.conflict);
    else consensus.push(x.judge.consensus);
  });

  const conclusions = await buildConclusions(job, conflicts, consensus).catch(function () { return []; });

  return {
    job: job,
    questions: questions,
    conflicts: conflicts,
    consensus: consensus,
    conclusions: conclusions,
    sources: sources,
    sample: used,
    note: conflicts.length
      ? '基于 ' + used + ' 条知乎回答自动归类，每句话都能回原文核对；分歧只代表这批回答，不代表全部'
      : '这几个问题在知乎的回答里基本是同一个方向，没有形成对立',
    model: CONTRAST_MODEL,
    source: 'ai'
  };
}

/* GET /api/zhihu/contrast?job=岗位名 */
async function handleContrast(req, res, urlObj) {
  if (!ACCESS_SECRET) {
    return sendJson(res, 500, { ok: false, error: 'NO_SECRET', message: '服务端没有配置知乎密钥' });
  }
  if (!ZHIPU_KEY) {
    return sendJson(res, 503, { ok: false, error: 'NO_AI_KEY', message: '服务端没有配置智谱密钥，无法做观点对照' });
  }

  const job = (urlObj.searchParams.get('job') || '').trim().slice(0, 30);
  if (!job) return sendJson(res, 400, { ok: false, error: 'BAD_REQUEST', message: '缺少 job 参数' });

  /* 先查缓存：同一岗位重复打开不应该被限流拦住，也不该重复烧模型额度 */
  const key = 'contrast|' + job;
  const hit = CONTRAST_HITS.get(key);
  if (hit && Date.now() - hit.at < CONTRAST_TTL_MS) {
    return sendJson(res, 200, Object.assign({ ok: true, cached: true }, hit.data));
  }

  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString();
  if (contrastRateLimited(ip)) {
    return sendJson(res, 429, { ok: false, error: 'RATE_LIMIT', message: '对照请求太频繁，歇一分钟再试' });
  }

  try {
    const data = await buildContrast(job);
    if (!data.conflicts.length && !data.consensus.length) {
      return sendJson(res, 200, Object.assign({ ok: false, error: 'NO_CONFLICT', message: data.note }, data));
    }
    CONTRAST_HITS.set(key, { at: Date.now(), data: data });
    return sendJson(res, 200, Object.assign({ ok: true, cached: false }, data));
  } catch (e) {
    const msg = e.message === 'NO_QUESTION'
      ? '没能生成可搜索的争议问题，换个更常见的岗位名试试'
      : ('观点对照暂时不可用（' + (e.message || '未知原因') + '）');
    return sendJson(res, 502, { ok: false, error: 'CONTRAST_FAILED', message: msg });
  }
}

/* ────── 接口：首页目标 · 知乎高赞经验（AI 提炼） ──────
   和岗位详情不同，这里搜的是「目标」而不是岗位：
   比如目标是「掌握 SQL」，就去找「SQL 怎么学 / 路线 / 避坑」的高赞回答，
   再让模型把 3 条回答压成 2-3 条今天能执行的经验，原文链接保留可核对。 */
const GOAL_TIPS_MODEL = 'glm-4-flash';

function goalKeywords(goal) {
  let s = String(goal || '').replace(/^[^\u4e00-\u9fa5a-zA-Z0-9+#]+/g, '').trim();
  s = s.replace(/^(掌握|学会|学好|完成|拿到|通过|准备|提升|考取|做|写|坚持|开始|养成)/, '').trim();
  const chunks = (s.match(/[A-Za-z][A-Za-z0-9+#.]*|\d+|[\u4e00-\u9fa5]{2,}/g) || [])
    .filter(function (t) { return t.length >= 2; });
  return { full: s || String(goal || '').trim(), chunks: chunks };
}

function pickGoalTips(raw, limit, goal) {
  const kw = goalKeywords(goal);
  const pool = [];
  raw.forEach(function (it) {
    if (!it || !it.Url) return;
    const text = normalizeText(it.ContentText);
    if (text.length < 80) return;
    const title = String(it.Title || '');
    const full = title + '\n' + text;
    let rel = 0;
    if (kw.full && title.indexOf(kw.full) !== -1) rel += 30;
    else if (kw.full && text.indexOf(kw.full) !== -1) rel += 15;
    kw.chunks.forEach(function (c) {
      if (title.indexOf(c) !== -1) rel += 8;
      else if (text.indexOf(c) !== -1) rel += 3;
    });
    pool.push({
      it: it,
      text: text,
      title: title.replace(/\s*-\s*知乎\s*$/, ''),
      votes: it.VoteUpCount || 0,
      comments: it.CommentCount || 0,
      score: rel + Math.min(it.VoteUpCount || 0, 2000) * 0.2 + Math.min(it.CommentCount || 0, 50) * 0.3
    });
  });

  pool.sort(function (a, b) { return b.score - a.score; });

  const picked = [];
  const byAuthor = {};
  const byTitle = {};
  for (const row of pool) {
    if (picked.length >= limit) break;
    const author = (row.it.AuthorName || '').trim();
    if (author && byAuthor[author]) continue;
    if ((byTitle[row.title] || 0) >= 1) continue;   /* 目标卡只要不同回答 */
    if (author) byAuthor[author] = 1;
    byTitle[row.title] = 1;
    picked.push(row);
  }
  return picked;
}

function firstSentence(text) {
  const parts = String(text || '').split(/[。！？\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].length >= 8) return parts[i].slice(0, 60);
  }
  return String(text || '').slice(0, 60);
}

async function summarizeGoalTips(goal, stage, rows) {
  const fallback = {
    mode: 'rule',
    bullets: [],
    points: rows.map(function (row) { return firstSentence(row.text); }),
    note: 'AI 提炼暂时不可用，先给你原文里最直接的一句；点原文可以自己核对。'
  };
  if (!ZHIPU_KEY || !rows.length) return fallback;

  const blocks = rows.map(function (row, i) {
    let body = row.text;
    if (body.length > 650) body = body.slice(0, 650) + '…';
    return '[' + i + '] ' + row.title + '｜' + row.votes + ' 赞\n' + body;
  }).join('\n\n');

  const prompt = [
    '你在帮一个大学生把知乎上的高赞回答，提炼成「今天就能动手」的经验。',
    '他的目标：' + goal + (stage ? '（当前阶段：' + stage + '）' : ''),
    '',
    '下面是 3 条高赞回答：',
    blocks,
    '',
    '要求：',
    '1. 写 2-3 条经验，每条不超过 50 字，必须具体（做什么、先做什么、注意什么），不要写「要坚持」「要努力」这种空话；',
    '2. 每条经验都必须能在上面的回答里找到依据，不许引入回答里没提到的方法、书籍、课程、网站；',
    '3. 再给每条回答写一句 20 字以内的要点，放 items 里，src 对应上面的编号；',
    '4. 如果回答之间互相矛盾，不要强行统一，写成「如果…就…」。',
    '',
    '只输出 JSON：{"bullets":["经验1","经验2"],"items":[{"src":0,"point":"这条回答的要点"}]}'
  ].join('\n');

  try {
    const parsed = await zhipuJson(GOAL_TIPS_MODEL, '你只输出严格 JSON，不加代码块、不加解释。所有经验必须有上文依据。', prompt, 500, 0.35);
    const bullets = (Array.isArray(parsed.bullets) ? parsed.bullets : [])
      .map(function (s) { return String(s || '').trim().slice(0, 60); })
      .filter(function (s) { return s.length >= 6; })
      .slice(0, 3);
    const points = rows.map(function (row, i) {
      const hit = (Array.isArray(parsed.items) ? parsed.items : []).filter(function (x) {
        return parseInt(x && x.src, 10) === i;
      })[0];
      const p = hit ? String(hit.point || '').trim().slice(0, 40) : '';
      return p || firstSentence(row.text);
    });
    if (!bullets.length) return { mode: 'rule', bullets: [], points: points, note: fallback.note };
    return {
      mode: 'ai',
      bullets: bullets,
      points: points,
      note: 'AI 只做提炼，不替知乎回答下结论；每条都能点原文核对。'
    };
  } catch (e) {
    return fallback;
  }
}

/* GET /api/zhihu/goal-tips?goal=目标名&stage=阶段名 */
async function handleGoalTips(res, urlObj) {
  if (!ACCESS_SECRET) {
    return sendJson(res, 500, { ok: false, error: 'NO_SECRET', message: '服务端没有配置知乎密钥' });
  }
  const goal = (urlObj.searchParams.get('goal') || '').trim().slice(0, 60);
  const stage = (urlObj.searchParams.get('stage') || '').trim().slice(0, 40);
  if (!goal) return sendJson(res, 400, { ok: false, error: 'BAD_REQUEST', message: '缺少 goal 参数' });

  const cacheKey = 'goaltips|' + goal + '|' + stage;
  const hit = CACHE.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_MS) {
    return sendJson(res, 200, Object.assign({ ok: true, cached: true }, hit.data));
  }

  try {
    const base = goal + (stage ? ' ' + stage : '');
    const queries = [base + ' 怎么入门 学习路线', base + ' 经验 避坑 建议', goal + ' 高赞 经验'];
    const errors = [];
    const batches = await runLimited(queries.map(function (q) {
      return function () {
        return searchZhihuQueued(q, 10).then(function (v) {
          return { ok: true, list: v || [] };
        }).catch(function (e) {
          return { ok: false, error: e };
        });
      };
    }), 2);

    const seen = new Set();
    const raw = [];
    batches.forEach(function (b) {
      if (!b) { errors.push(new Error('EMPTY_BATCH')); return; }
      if (!b.ok) { errors.push(b.error || new Error('SEARCH_FAILED')); return; }
      (b.list || []).forEach(function (it) {
        if (!it || !it.Url || seen.has(it.Url)) return;
        seen.add(it.Url);
        raw.push(it);
      });
    });
    if (!raw.length && errors.length) throw errors[0];

    const rows = pickGoalTips(raw, 3, goal);
    const sum = await summarizeGoalTips(goal, stage, rows);
    const items = rows.map(function (row, i) {
      return {
        author: row.it.AuthorName || '知乎用户',
        avatar: row.it.AuthorAvatar || '',
        votes: row.votes,
        comments: row.comments,
        title: row.title,
        url: row.it.Url || '',
        point: sum.points[i] || '',
        // text 用于卡片预览；fullText 是接口返回的全部节选（不是回答全文），不再二次截断
        text: row.text.length > 180 ? row.text.slice(0, 180) + '…' : row.text,
        fullText: row.text
      };
    });

    const data = {
      goal: goal,
      stage: stage,
      bullets: sum.bullets,
      items: items,
      mode: sum.mode,
      model: sum.mode === 'ai' ? GOAL_TIPS_MODEL : '',
      note: sum.note,
      sample: raw.length
    };
    CACHE.set(cacheKey, { at: Date.now(), data: data });
    return sendJson(res, 200, Object.assign({ ok: true, cached: false }, data));
  } catch (e) {
    const message = e.message === 'NO_SECRET'
      ? '服务端没有配置密钥'
      : (e.message.indexOf('UPSTREAM_') === 0 ? '知乎返回错误：' + (e.detail || e.message) : (e.message || '请求失败'));
    return sendJson(res, 502, { ok: false, error: 'UPSTREAM_ERROR', message: message });
  }
}

/* ────── AI 直答代理 + 每日额度计数 ────── */
const AI_ENDPOINT = 'https://developer.zhihu.com/v1/chat/completions';
const AI_DAILY_LIMIT = parseInt(ENV.AI_DAILY_LIMIT || '100', 10) || 100;
const GLM_CHAT_MODELS = (ENV.ZHIPU_CHAT_MODEL || 'glm-4-flash')
  .split(',').map(function (s) { return s.trim(); }).filter(Boolean);
const GLM_CHAT_MAX_TOKENS = parseInt(ENV.ZHIPU_CHAT_MAX_TOKENS || '1800', 10) || 1800;
/* 每日额度计数：只放内存，不落盘（云端文件系统只读；重启后从零计） */
let USAGE_STATE = { date: null, used: 0 };
/* 每个 IP 每分钟最多请求次数，防止误触连续烧额度 */
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 6;
const RATE_HITS = new Map();

function todayKey() {
  const d = new Date();
  const p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function readUsage() {
  if (USAGE_STATE.date !== todayKey()) USAGE_STATE = { date: todayKey(), used: 0 };
  return USAGE_STATE;
}

function bumpUsage() {
  const u = readUsage();
  u.used = (u.used || 0) + 1;
  return u;
}

function rateLimited(ip) {
  const now = Date.now();
  const arr = (RATE_HITS.get(ip) || []).filter(function (t) { return now - t < RATE_WINDOW_MS; });
  if (arr.length >= RATE_MAX) { RATE_HITS.set(ip, arr); return true; }
  arr.push(now);
  RATE_HITS.set(ip, arr);
  return false;
}

function readBody(req) {
  return new Promise(function (resolve, reject) {
    let buf = '';
    req.on('data', function (c) {
      buf += c;
      if (buf.length > 200000) { reject(new Error('TOO_LARGE')); req.destroy(); }
    });
    req.on('end', function () { resolve(buf); });
    req.on('error', reject);
  });
}

function corsHeaders(extra, req) {
  const h = {
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    'Access-Control-Expose-Headers': 'X-AI-Source, X-AI-Model',
    'Cache-Control': 'no-store'
  };
  setCorsOrigin(h, req);
  if (extra) for (const k in extra) h[k] = extra[k];
  return h;
}

/* POST /api/ai/chat → 优先知乎直答；额度用完/知乎不可用时切 GLM 免费模型；GLM 也失败则由前端落系统回答 */
function writeAiSseHeaders(res, source, model) {
  if (res.headersSent) return;
  res.writeHead(200, corsHeaders({
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
    'X-AI-Source': source,
    'X-AI-Model': model || ''
  }, res._req));
}
function writeAiSseError(res, message) {
  if (res.writableEnded || res.destroyed) return;
  try { res.write('data: ' + JSON.stringify({ error: { message: message || 'AI 连接中断' } }) + '\n\n'); } catch (e) {}
  try { res.end(); } catch (e) {}
}
function streamGlmChat(res, messages, model) {
  return new Promise(function (resolve, reject) {
    var started = false;
    var payload = Buffer.from(JSON.stringify({
      model: model,
      messages: messages,
      stream: true,
      temperature: 0.7,
      max_tokens: GLM_CHAT_MAX_TOKENS
    }), 'utf8');
    var upstream = https.request({
      hostname: 'open.bigmodel.cn',
      path: '/api/paas/v4/chat/completions',
      method: 'POST',
      timeout: 120000,
      headers: {
        'Authorization': 'Bearer ' + ZHIPU_KEY,
        'Content-Type': 'application/json',
        'Content-Length': payload.length,
        'Accept': 'text/event-stream'
      }
    }, function (r) {
      if (r.statusCode !== 200) {
        var raw = '';
        r.setEncoding('utf8');
        r.on('data', function (c) { raw += c; });
        r.on('end', function () {
          var msg = 'GLM 返回 ' + r.statusCode;
          try {
            var j = JSON.parse(raw);
            if (j && j.error) msg = j.error.message || msg;
          } catch (e) {}
          var err = new Error(msg);
          err.statusCode = r.statusCode;
          reject(err);
        });
        return;
      }
      started = true;
      writeAiSseHeaders(res, 'glm', model);
      r.setEncoding('utf8');
      r.on('data', function (chunk) {
        if (!res.writableEnded && !res.destroyed) res.write(chunk);
      });
      r.on('end', function () {
        if (!res.writableEnded && !res.destroyed) res.end();
        resolve();
      });
      r.on('error', function (e) {
        var err = new Error(e && e.message || 'GLM 连接中断');
        err.sent = true;
        writeAiSseError(res, err.message);
        reject(err);
      });
    });
    upstream.on('timeout', function () { upstream.destroy(new Error('请求 GLM 超时')); });
    upstream.on('error', function (e) {
      if (!started) {
        reject(e);
      } else {
        var err = new Error(e && e.message || 'GLM 连接中断');
        err.sent = true;
        writeAiSseError(res, err.message);
        reject(err);
      }
    });
    upstream.write(payload);
    upstream.end();
  });
}
async function fallbackToGlm(res, messages, reason) {
  if (!ZHIPU_KEY || !GLM_CHAT_MODELS.length) {
    return sendJson(res, 503, {
      ok: false,
      error: 'GLM_UNAVAILABLE',
      message: '知乎额度用完或暂时不可用，GLM 免费模型未配置',
      reason: reason || ''
    });
  }
  var lastErr = null;
  for (var i = 0; i < GLM_CHAT_MODELS.length; i++) {
    try {
      await streamGlmChat(res, messages, GLM_CHAT_MODELS[i]);
      return;
    } catch (e) {
      lastErr = e;
      if (e && e.sent) return; /* 已经开始输出，不能再换模型 */
    }
  }
  if (!res.headersSent) {
    sendJson(res, 502, {
      ok: false,
      error: 'GLM_UNAVAILABLE',
      message: '知乎额度用完或暂时不可用，GLM 免费模型也没连上：' + ((lastErr && lastErr.message) || '未知错误'),
      reason: reason || ''
    });
  }
}
async function handleAiChat(req, res) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString();
  if (rateLimited(ip)) {
    return sendJson(res, 429, { ok: false, error: 'RATE_LIMIT', message: '说话太快了，歇一分钟再问' });
  }

  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch (e) { return sendJson(res, 400, { ok: false, error: 'BAD_JSON', message: '请求内容不是合法 JSON' }); }

  const messages = Array.isArray(body && body.messages) ? body.messages.slice(-20) : null;
  if (!messages || !messages.length) {
    return sendJson(res, 400, { ok: false, error: 'BAD_REQUEST', message: '缺少 messages' });
  }
  for (const m of messages) {
    if (!m || typeof m.content !== 'string' || !m.content.trim()) {
      return sendJson(res, 400, { ok: false, error: 'BAD_REQUEST', message: '消息内容为空' });
    }
    if (m.content.length > 20000) {
      return sendJson(res, 400, { ok: false, error: 'TOO_LONG', message: '单条消息太长，请精简后再问' });
    }
    m.role = (m.role === 'assistant' || m.role === 'system') ? m.role : 'user';
  }

  const usage = readUsage();
  if (!ACCESS_SECRET) {
    return fallbackToGlm(res, messages, 'no-zhihu-key');
  }
  if (usage.used >= AI_DAILY_LIMIT) {
    return fallbackToGlm(res, messages, 'daily-limit');
  }

  /* 知乎直答：思考模型；前端需要展示可折叠的思考过程 */
  const model = 'zhida-thinking-1p5';
  const payload = Buffer.from(JSON.stringify({ model: model, messages: messages, stream: true }), 'utf8');
  let zhihuStarted = false;

  const upstream = https.request({
    hostname: 'developer.zhihu.com',
    path: '/v1/chat/completions',
    method: 'POST',
    timeout: 120000,
    headers: {
      'Authorization': 'Bearer ' + ACCESS_SECRET,
      'X-Request-Timestamp': String(Math.floor(Date.now() / 1000)),
      'Content-Type': 'application/json',
      'Content-Length': payload.length,
      'Accept': 'text/event-stream'
    }
  }, function (r) {
    if (r.statusCode !== 200) {
      let raw = '';
      r.setEncoding('utf8');
      r.on('data', function (c) { raw += c; });
      r.on('end', function () {
        let msg = '知乎返回 ' + r.statusCode;
        try { const j = JSON.parse(raw); if (j && j.error) msg = j.error.message || msg; } catch (e) {}
        if (!zhihuStarted && !res.headersSent) {
          fallbackToGlm(res, messages, 'zhihu-status-' + r.statusCode + ' ' + msg);
        } else {
          writeAiSseError(res, msg);
        }
      });
      return;
    }

    zhihuStarted = true;
    writeAiSseHeaders(res, 'zhihu', model);

    r.setEncoding('utf8');
    r.on('data', function (chunk) {
      if (!res.writableEnded && !res.destroyed) res.write(chunk);
    });
    r.on('end', function () {
      bumpUsage();
      if (!res.writableEnded && !res.destroyed) res.end();
    });
    r.on('error', function () {
      writeAiSseError(res, '上游连接中断');
    });
  });

  upstream.on('timeout', function () { upstream.destroy(new Error('请求知乎超时')); });
  upstream.on('error', function (e) {
    var msg = e.message || '连接知乎失败';
    if (!zhihuStarted && !res.headersSent) {
      fallbackToGlm(res, messages, 'zhihu-error ' + msg);
    } else {
      writeAiSseError(res, msg);
    }
  });

  upstream.write(payload);
  upstream.end();
}

/* GET /api/ai/usage → 今天用了几次 */
function handleAiUsage(res) {
  const u = readUsage();
  sendJson(res, 200, { ok: true, used: u.used, limit: AI_DAILY_LIMIT, date: u.date });
}

/* ────── 附件解析：图片 OCR + 文件取文字 ────── */
const childProcess = require('child_process');
const os = require('os');
const OCR_SCRIPT = path.join(ROOT, 'ocr.ps1');
const PS51 = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';

/* 大一点的请求体（附件是 base64，比 200KB 大得多） */
function readBodyBig(req, maxBytes) {
  return new Promise(function (resolve, reject) {
    let buf = '';
    let size = 0;
    req.setEncoding('utf8');
    req.on('data', function (c) {
      size += Buffer.byteLength(c);
      if (size > maxBytes) { reject(new Error('TOO_LARGE')); req.destroy(); return; }
      buf += c;
    });
    req.on('end', function () { resolve(buf); });
    req.on('error', reject);
  });
}

function parseDataUrl(dataUrl) {
  const m = /^data:[^;]*;base64,(.*)$/i.exec(dataUrl || '');
  return m ? Buffer.from(m[1], 'base64') : null;
}

/* ────── 读图：智谱视觉模型（云端，免费） ────── */
const OCR_PROMPT = '把这张图片里的所有文字原样抄出来，保留换行和分段，不要总结、不要解释、不要加任何前缀或后缀。如果图里没有任何文字，只回复 NO_TEXT。';

async function ocrByZhipu(dataUrl) {
  if (!ZHIPU_KEY) throw new Error('NO_ZHIPU_KEY');
  let lastErr = null;
  for (let i = 0; i < ZHIPU_MODELS.length; i++) {
    const model = ZHIPU_MODELS[i];
    try {
      const json = await httpsPostJson(ZHIPU_URL, { 'Authorization': 'Bearer ' + ZHIPU_KEY }, {
        model: model,
        messages: [{
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: dataUrl } },
            { type: 'text', text: OCR_PROMPT }
          ]
        }],
        temperature: 0.1
      }, 60000);

      if (json && json.error) throw new Error('ZHIPU_' + model + '_' + (json.error.code || '') + ' ' + (json.error.message || ''));

      const ch = json && json.choices && json.choices[0];
      let t = ch && ch.message && ch.message.content;
      if (Array.isArray(t)) {
        t = t.map(function (p) { return typeof p === 'string' ? p : (p && p.text) || ''; }).join('\n');
      }
      t = String(t || '').replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();
      if (t === 'NO_TEXT') return '';
      if (!t) throw new Error('ZHIPU_' + model + '_EMPTY');
      return t;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('ZHIPU_ALL_FAILED');
}

/* POST /api/ocr { image: dataUrl } → { text, engine } */
function handleOcr(req, res) {
  readBodyBig(req, 10 * 1024 * 1024).then(function (raw) {
    let body;
    try { body = JSON.parse(raw); } catch (e) {
      return sendJson(res, 400, { ok: false, error: 'BAD_JSON', message: '请求格式不对' });
    }
    const buf = parseDataUrl(body.image);
    if (!buf) return sendJson(res, 400, { ok: false, error: 'NO_IMAGE', message: '没有拿到图片数据' });
    if (buf.length > 6 * 1024 * 1024) {
      return sendJson(res, 413, { ok: false, error: 'TOO_LARGE', message: '图片超过 6MB，先压缩一下' });
    }

    const dataUrl = body.image;

    /* 本机 OCR 兜底已移除：云端文件系统只读，读图统一走智谱 */
    function localOcr(reason) {
      sendJson(res, 502, {
        ok: false, error: 'OCR_FAILED',
        message: '读图失败：' + (reason || '云端未返回内容') + '，稍后再试或直接粘贴文字'
      });
    }

    if (!ZHIPU_KEY) return localOcr('没有配置 ZHIPU_API_KEY');

    ocrByZhipu(dataUrl).then(function (text) {
      if (!text || !String(text).trim()) throw new Error('图里没认出文字');
      sendJson(res, 200, { ok: true, text: text, chars: text.length, engine: 'zhipu' });
    }).catch(function (e) {
      localOcr(e.message);
    });
  }).catch(function (e) {
    const code = e.message === 'TOO_LARGE' ? 413 : 400;
    sendJson(res, code, { ok: false, error: 'BAD_REQUEST', message: '图片读取失败或太大' });
  });
}

/* POST /api/parse-file { name, data: dataUrl } → { text } */
function handleParseFile(req, res) {
  readBodyBig(req, 20 * 1024 * 1024).then(async function (raw) {
    let body;
    try { body = JSON.parse(raw); } catch (e) {
      return sendJson(res, 400, { ok: false, error: 'BAD_JSON', message: '请求格式不对' });
    }
    const buf = parseDataUrl(body.data);
    if (!buf) return sendJson(res, 400, { ok: false, error: 'NO_FILE', message: '没有拿到文件数据' });
    if (buf.length > 15 * 1024 * 1024) {
      return sendJson(res, 413, { ok: false, error: 'TOO_LARGE', message: '文件超过 15MB，换个小的试试' });
    }
    const name = String(body.name || '');
    const ext = (name.split('.').pop() || '').toLowerCase();
    let text = '';
    try {
      if (ext === 'pdf') {
        const pdfParse = require('pdf-parse');
        const r = await pdfParse(buf);
        text = r.text || '';
      } else if (ext === 'docx') {
        const mammoth = require('mammoth');
        const r = await mammoth.extractRawText({ buffer: buf });
        text = r.value || '';
      } else if (ext === 'txt' || ext === 'md' || ext === 'markdown') {
        text = buf.toString('utf8');
      } else if (ext === 'doc') {
        return sendJson(res, 400, {
          ok: false, error: 'UNSUPPORTED',
          message: '旧版 .doc 读不了，请用 Word 另存为 .docx 或 PDF 再上传'
        });
      } else {
        return sendJson(res, 400, {
          ok: false, error: 'UNSUPPORTED',
          message: '这个格式（.' + ext + '）暂时读不了，支持 PDF / Word(.docx) / TXT / MD'
        });
      }
    } catch (e) {
      return sendJson(res, 502, {
        ok: false, error: 'PARSE_FAILED',
        message: '这个文件解析失败：' + (e.message || '格式可能损坏')
      });
    }

    text = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (!text) {
      return sendJson(res, 200, { ok: true, text: '', chars: 0, message: '没提取到文字（可能是纯图片扫描件，试试上传图片让人工智能读图）' });
    }
    if (text.length > 20000) text = text.slice(0, 20000) + '\n…（已截断）';
    sendJson(res, 200, { ok: true, text: text, chars: text.length });
  }).catch(function (e) {
    const code = e.message === 'TOO_LARGE' ? 413 : 400;
    sendJson(res, code, { ok: false, error: 'BAD_REQUEST', message: '文件读取失败或太大' });
  });
}

/* ────── 知乎官方 PDF 深度解析（手动兜底，普通用户每日 10 次） ──────
   调用链：上传文件 → 创建任务 → 轮询 → 下载 result.url。
   只有用户在前端明确点「用知乎深度解析」才会进来，不自动消耗额度。
   同一份 PDF 按 sha256 缓存 6 小时；本地记录成功次数，失败/查询不计数。 */
const PDF_PARSE_HOST = 'developer.zhihu.com';
const PDF_PARSE_LIMIT = Math.max(1, parseInt(ENV.PDF_DAILY_LIMIT || '10', 10) || 10);
const PDF_QUOTA_FILE = path.join(ROOT, 'data', 'pdf-quota.json');
const PDF_CACHE = new Map();
const PDF_CACHE_MS = 6 * 60 * 60 * 1000;
const PDF_CACHE_MAX = 20;
let PDF_QUOTA = { date: '', used: 0 };
let PDF_RESERVED = 0;

function loadPdfQuota() {
  try {
    const j = JSON.parse(fs.readFileSync(PDF_QUOTA_FILE, 'utf8'));
    if (j && j.date) PDF_QUOTA = { date: String(j.date), used: parseInt(j.used, 10) || 0 };
  } catch (e) {}
}
function savePdfQuota() {
  try {
    if (!fs.existsSync(path.dirname(PDF_QUOTA_FILE))) fs.mkdirSync(path.dirname(PDF_QUOTA_FILE), { recursive: true });
    fs.writeFileSync(PDF_QUOTA_FILE, JSON.stringify(PDF_QUOTA), 'utf8');
  } catch (e) {}
}
function pdfQuotaSnapshot() {
  const d = todayKey();
  if (PDF_QUOTA.date !== d) {
    PDF_QUOTA = { date: d, used: 0 };
    savePdfQuota();
  }
  const used = PDF_QUOTA.used;
  return {
    limit: PDF_PARSE_LIMIT,
    used: used,
    reserved: PDF_RESERVED,
    remaining: Math.max(0, PDF_PARSE_LIMIT - used - PDF_RESERVED),
    date: d
  };
}
function reservePdfQuota() {
  const q = pdfQuotaSnapshot();
  if (q.remaining <= 0) {
    const err = new Error('QUOTA_EXCEEDED');
    err.detail = '今天的知乎深度解析次数已用完（' + PDF_PARSE_LIMIT + ' 次/天）';
    throw err;
  }
  PDF_RESERVED++;
}
function settlePdfQuota(success) {
  PDF_RESERVED = Math.max(0, PDF_RESERVED - 1);
  if (success) {
    const q = pdfQuotaSnapshot();
    PDF_QUOTA.used = q.used + 1;
    savePdfQuota();
  }
}
loadPdfQuota();

function zhihuAuthHeaders(extra) {
  return Object.assign({
    'Authorization': 'Bearer ' + ACCESS_SECRET,
    'X-Request-Timestamp': String(Math.floor(Date.now() / 1000))
  }, extra || {});
}

function httpsRequestJson(method, urlStr, headers, payload, timeoutMs) {
  return new Promise(function (resolve, reject) {
    const u = new URL(urlStr);
    const data = payload ? Buffer.from(JSON.stringify(payload), 'utf8') : null;
    const req = https.request({
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: method,
      headers: Object.assign(data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {}, headers || {}),
      timeout: timeoutMs || 60000
    }, function (r) {
      let raw = '';
      r.setEncoding('utf8');
      r.on('data', function (c) { raw += c; });
      r.on('end', function () {
        try { resolve({ status: r.statusCode, json: JSON.parse(raw), raw: raw }); }
        catch (e) { reject(new Error('知乎返回的不是 JSON（HTTP ' + r.statusCode + '）：' + raw.slice(0, 180))); }
      });
    });
    req.on('timeout', function () { req.destroy(new Error('知乎接口超时')); });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function uploadPdfToZhihu(buf, filename) {
  return new Promise(function (resolve, reject) {
    if (!ACCESS_SECRET) return reject(new Error('NO_SECRET'));
    const boundary = '----CareerOS' + Date.now().toString(16);
    const safeName = String(filename || 'resume.pdf').replace(/["\r\n]/g, '_').slice(0, 120) || 'resume.pdf';
    const head = Buffer.from(
      '--' + boundary + '\r\n' +
      'Content-Disposition: form-data; name="file"; filename="' + safeName + '"\r\n' +
      'Content-Type: application/pdf\r\n\r\n', 'utf8');
    const tail = Buffer.from('\r\n--' + boundary + '--\r\n', 'utf8');
    const body = Buffer.concat([head, buf, tail]);
    const req = https.request({
      hostname: PDF_PARSE_HOST,
      path: '/resources/v1/files',
      method: 'POST',
      headers: zhihuAuthHeaders({
        'Content-Type': 'multipart/form-data; boundary=' + boundary,
        'Content-Length': body.length
      }),
      timeout: 120000
    }, function (r) {
      let raw = '';
      r.setEncoding('utf8');
      r.on('data', function (c) { raw += c; });
      r.on('end', function () {
        try { resolve({ status: r.statusCode, json: JSON.parse(raw), raw: raw }); }
        catch (e) { reject(new Error('上传接口返回异常（HTTP ' + r.statusCode + '）：' + raw.slice(0, 180))); }
      });
    });
    req.on('timeout', function () { req.destroy(new Error('PDF 上传超时')); });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function pickField(obj, keys) {
  if (!obj) return null;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const parts = k.split('.');
    let v = obj;
    for (let j = 0; j < parts.length && v != null; j++) v = v[parts[j]];
    if (v != null && v !== '') return v;
  }
  return null;
}

function zhihuUpstreamError(json, fallback) {
  const code = Number(pickField(json, ['Code', 'code', 'error.code', 'Data.code']) || 0);
  const msg = String(pickField(json, ['Message', 'message', 'error.message', 'Data.message']) || fallback || '知乎接口返回失败');
  if (code === 30001) return new Error('请求太频繁，等一分钟再试');
  if (code === 30002 || code === 10002) return new Error('今天的知乎解析额度已用完（' + PDF_PARSE_LIMIT + ' 次/天）');
  if (code === 40003) return new Error('知乎端当前解析任务过多，稍后再试');
  const err = new Error(msg);
  err.detail = code ? ('错误码 ' + code) : '';
  return err;
}

function blocksToPlainText(result) {
  const root = (result && result.Data) || result || {};
  const pages = root.pages || root.Pages || root.page_list || [];
  const out = [];
  pages.forEach(function (p, idx) {
    const blocks = (p && (p.blocks || p.Blocks || p.content_blocks)) || [];
    const parts = [];
    blocks.forEach(function (b) {
      if (!b) return;
      const type = String(b.type || b.Type || '').toLowerCase();
      if (type === 'figure' || type === 'image') {
        const cap = b.title || b.caption || b.text || b.alt || '';
        if (cap && typeof cap === 'string') parts.push('[图片] ' + cap);
        return;
      }
      let t = b.text || b.content || b.markdown || b.latex || '';
      if (Array.isArray(t)) t = t.join(' ');
      if (typeof t !== 'string') return;
      t = t.trim();
      if (!t) return;
      if (type === 'title' || type === 'heading') t = '# ' + t;
      else if (type === 'formula') t = '[公式] ' + t;
      parts.push(t);
    });
    const pageNo = p.page_no || p.page || p.page_num || (idx + 1);
    if (parts.length) out.push('【第' + pageNo + '页】\n' + parts.join('\n'));
  });
  if (!out.length) {
    const direct = root.text || root.markdown || root.content || '';
    if (typeof direct === 'string' && direct.trim()) out.push(direct.trim());
  }
  const summary = String(root.summary || result.summary || '').trim();
  let text = out.join('\n\n');
  if (summary && text.indexOf(summary) < 0) text = '【摘要】' + summary + '\n\n' + text;
  return text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

async function deepParsePdf(buf, filename) {
  if (!ACCESS_SECRET) throw new Error('NO_SECRET');
  const key = crypto.createHash('sha256').update(buf).digest('hex');
  const hit = PDF_CACHE.get(key);
  if (hit && hit.expires > Date.now()) return { cached: true, text: hit.text, pages: hit.pages, summary: hit.summary, fileKey: key };

  reservePdfQuota();
  let settled = false;
  try {
    const up = await uploadPdfToZhihu(buf, filename);
    if (up.status !== 200) throw zhihuUpstreamError(up.json, '上传失败（HTTP ' + up.status + '）');
    if (Number(pickField(up.json, ['Code', 'code']) || 0) !== 0) throw zhihuUpstreamError(up.json, '上传失败');
    const fileId = pickField(up.json, ['file_id', 'fileId', 'id', 'Data.file_id', 'Data.fileId', 'Data.id']);
    if (!fileId) throw new Error('上传成功但没拿到 file_id：' + up.raw.slice(0, 160));

    const create = await httpsRequestJson('POST', 'https://' + PDF_PARSE_HOST + '/api/v1/pdf-parse/tasks', zhihuAuthHeaders(), { file_id: String(fileId) }, 60000);
    if (create.status !== 200) throw zhihuUpstreamError(create.json, '创建解析任务失败（HTTP ' + create.status + '）');
    if (Number(pickField(create.json, ['Code', 'code']) || 0) !== 0) throw zhihuUpstreamError(create.json, '创建解析任务失败');
    const taskId = pickField(create.json, ['task_id', 'taskId', 'id', 'Data.task_id', 'Data.taskId', 'Data.id']);
    if (!taskId) throw new Error('任务创建成功但没拿到 task_id：' + create.raw.slice(0, 160));

    let result = null;
    for (let i = 0; i < 50; i++) {
      await new Promise(function (r) { setTimeout(r, i < 5 ? 1200 : 2000); });
      const q = await httpsRequestJson('GET', 'https://' + PDF_PARSE_HOST + '/api/v1/pdf-parse/tasks/' + encodeURIComponent(String(taskId)), zhihuAuthHeaders(), null, 30000);
      const root = (q.json && q.json.Data) || q.json || {};
      const status = String(root.task_status || root.status || root.TaskStatus || '').toLowerCase();
      if (status === 'succeeded' || status === 'success' || status === 'completed') { result = root.result || root.Result || root; break; }
      if (status === 'failed' || status === 'error') {
        throw new Error(String(root.message || root.fail_reason || root.error || '知乎解析失败'));
      }
      if (q.status !== 200) throw zhihuUpstreamError(q.json, '查询解析任务失败（HTTP ' + q.status + '）');
    }
    if (!result) throw new Error('解析超时，稍后再试');
    const resultUrl = typeof result === 'string' ? result : pickField(result, ['url', 'result.url', 'download_url']);
    let payload = result;
    if (resultUrl && /^https?:\/\//.test(resultUrl)) {
      const isZhihu = /(^|\.)zhihu\.com$/i.test(new URL(resultUrl).hostname);
      const down = await httpsRequestJson('GET', resultUrl, isZhihu ? zhihuAuthHeaders() : {}, null, 60000);
      if (down.status !== 200) throw new Error('解析结果下载失败（HTTP ' + down.status + '）');
      payload = down.json;
    }
    const text = blocksToPlainText(payload);
    const root = (payload && payload.Data) || payload || {};
    const pages = Array.isArray(root.pages) ? root.pages.length : 0;
    const summary = String(root.summary || '').trim().slice(0, 800);
    if (!text) throw new Error('知乎解析完成，但没有提取到文字（可能是纯扫描图片页）');
    const finalText = text.length > 20000 ? text.slice(0, 20000) + '\n…（已截断）' : text;
    PDF_CACHE.set(key, { expires: Date.now() + PDF_CACHE_MS, text: finalText, pages: pages, summary: summary });
    while (PDF_CACHE.size > PDF_CACHE_MAX) PDF_CACHE.delete(PDF_CACHE.keys().next().value);
    settled = true;
    settlePdfQuota(true);
    return { cached: false, text: finalText, pages: pages, summary: summary, fileKey: key };
  } catch (e) {
    if (!settled) settlePdfQuota(false);
    throw e;
  }
}

function handlePdfDeepParse(req, res) {
  readBodyBig(req, 35 * 1024 * 1024).then(async function (raw) {
    let body;
    try { body = JSON.parse(raw); } catch (e) {
      return sendJson(res, 400, { ok: false, error: 'BAD_JSON', message: '请求格式不对' });
    }
    const buf = parseDataUrl(body.data);
    if (!buf) return sendJson(res, 400, { ok: false, error: 'NO_FILE', message: '没有拿到文件数据' });
    if (buf.length > 15 * 1024 * 1024) return sendJson(res, 413, { ok: false, error: 'TOO_LARGE', message: 'PDF 超过 15MB，换个小的试试' });
    if (buf.slice(0, 5).toString('ascii') !== '%PDF-') return sendJson(res, 400, { ok: false, error: 'NOT_PDF', message: '这个文件不是有效的 PDF' });
    if (!ACCESS_SECRET) return sendJson(res, 500, { ok: false, error: 'NO_SECRET', message: '服务端没有配置知乎密钥' });

    try {
      const r = await deepParsePdf(buf, String(body.name || 'document.pdf'));
      sendJson(res, 200, {
        ok: true, cached: r.cached, text: r.text, chars: r.text.length,
        pages: r.pages, summary: r.summary, fileKey: r.fileKey,
        quota: pdfQuotaSnapshot()
      });
    } catch (e) {
      const msg = e.message === 'NO_SECRET' ? '服务端没有配置知乎密钥' : (e.message || '深度解析失败');
      const code = (e.message === 'QUOTA_EXCEEDED' || msg.indexOf('额度') > -1) ? 429 : 502;
      sendJson(res, code, {
        ok: false,
        error: e.message === 'QUOTA_EXCEEDED' ? 'QUOTA_EXCEEDED' : 'DEEP_PARSE_FAILED',
        message: msg,
        detail: e.detail || '',
        quota: pdfQuotaSnapshot()
      });
    }
  }).catch(function (e) {
    const code = e.message === 'TOO_LARGE' ? 413 : 400;
    sendJson(res, code, { ok: false, error: 'BAD_REQUEST', message: 'PDF 读取失败或太大' });
  });
}

/* ────── 帮助与客服：留言 ──────
   留言真的写到服务器上（data/feedback.jsonl），不是假装提交。
   作者用 feedback-admin.html + 口令查看。 */
const FEEDBACK_DIR = path.join(ROOT, 'data');
const FEEDBACK_FILE = path.join(FEEDBACK_DIR, 'feedback.jsonl');
const FEEDBACK_KEY = ENV.FEEDBACK_KEY || '';
const FB_TYPES = ['bug', 'idea', 'demo', 'other'];
const FB_TYPE_NAMES = { bug: '问题反馈', idea: '功能建议', demo: '演示构想相关', other: '其他' };
const FB_MAX_LEN = 1000;
const FB_LOG_MAX = 800;          /* 最多留 800 条，超出后把最旧的丢掉 */
const FB_HITS = new Map();       /* ip -> [时间戳]，每 IP 每小时最多 5 条 */
const FB_MAX_PER_HOUR = 5;

function fbRateLimited(ip) {
  const now = Date.now();
  const arr = (FB_HITS.get(ip) || []).filter(function (t) { return now - t < 3600 * 1000; });
  if (arr.length >= FB_MAX_PER_HOUR) { FB_HITS.set(ip, arr); return true; }
  arr.push(now);
  FB_HITS.set(ip, arr);
  return false;
}

function readFeedbackLines() {
  try {
    if (!fs.existsSync(FEEDBACK_FILE)) return [];
    return fs.readFileSync(FEEDBACK_FILE, 'utf8')
      .split(/\r?\n/)
      .filter(Boolean)
      .map(function (l) { try { return JSON.parse(l); } catch (e) { return null; } })
      .filter(Boolean);
  } catch (e) { return []; }
}

function writeFeedbackLines(rows) {
  try {
    if (!fs.existsSync(FEEDBACK_DIR)) fs.mkdirSync(FEEDBACK_DIR, { recursive: true });
    fs.writeFileSync(FEEDBACK_FILE, rows.map(function (r) { return JSON.stringify(r); }).join('\n') + '\n', 'utf8');
    return true;
  } catch (e) { return false; }
}

/* POST /api/feedback { type, content, contact } → { ok, id } */
function handleFeedbackPost(req, res) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString();
  if (fbRateLimited(ip)) {
    return sendJson(res, 429, { ok: false, error: 'RATE_LIMIT', message: '留言太频繁了，一小时最多 5 条，过会儿再来' });
  }

  readBodyBig(req, 64 * 1024).then(function (raw) {
    let body;
    try { body = JSON.parse(raw); } catch (e) {
      return sendJson(res, 400, { ok: false, error: 'BAD_JSON', message: '提交内容格式不对' });
    }

    const type = FB_TYPES.indexOf(body.type) > -1 ? body.type : 'other';
    const content = String(body.content || '').trim().slice(0, FB_MAX_LEN);
    const contact = String(body.contact || '').trim().slice(0, 80);
    if (content.length < 5) {
      return sendJson(res, 400, { ok: false, error: 'TOO_SHORT', message: '再多写几个字吧，方便我们看出问题在哪' });
    }

    const row = {
      id: 'fb' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      at: new Date().toISOString(),
      type: type,
      typeName: FB_TYPE_NAMES[type],
      content: content,
      contact: contact,
      page: String(body.page || '').slice(0, 80),
      ua: String(req.headers['user-agent'] || '').slice(0, 160),
      version: String(body.version || '').slice(0, 20),
      done: false
    };

    const rows = readFeedbackLines();
    rows.push(row);
    const kept = rows.length > FB_LOG_MAX ? rows.slice(rows.length - FB_LOG_MAX) : rows;
    if (!writeFeedbackLines(kept)) {
      return sendJson(res, 500, { ok: false, error: 'WRITE_FAILED', message: '服务器写不进去（可能是只读文件系统），请改用页面上方的邮箱联系' });
    }
    return sendJson(res, 200, { ok: true, id: row.id, message: '已提交，作者会在后台看到' });
  }).catch(function () {
    sendJson(res, 400, { ok: false, error: 'BAD_REQUEST', message: '提交失败，内容可能太大' });
  });
}

/* GET /api/feedback/list?key=... → 作者查看（口令在 .env 的 FEEDBACK_KEY） */
function handleFeedbackList(res, urlObj) {
  if (!FEEDBACK_KEY) {
    return sendJson(res, 503, { ok: false, error: 'NO_KEY', message: '服务端没有配置 FEEDBACK_KEY，暂时不能查看留言' });
  }
  if ((urlObj.searchParams.get('key') || '') !== FEEDBACK_KEY) {
    return sendJson(res, 401, { ok: false, error: 'BAD_KEY', message: '口令不对' });
  }
  const rows = readFeedbackLines()
    .map(function (r, i) { return Object.assign({ no: i + 1 }, r); })
    .reverse();
  sendJson(res, 200, { ok: true, total: rows.length, items: rows });
}

/* ────── 静态文件 ────── */
const MIME = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
  svg: 'image/svg+xml', ico: 'image/x-icon', txt: 'text/plain; charset=utf-8',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf'
};

/* ────── AI 职业分析：测评结果 → 结构化 JSON（智谱免费模型，非流式） ────── */
/* glm-4.5-flash 会走长思考、常答不满且耗时 35s+，不适合做首选；46-flash 无权限 */
const AI_ANALYZE_MODELS = ['glm-4-flash', 'glm-4-flash-250414'];
const ANALYZE_TTL_MS = 30 * 60 * 1000;
const ANALYZE_DAILY_LIMIT = parseInt(ENV.AI_ANALYZE_LIMIT || '200', 10) || 200;
const ANALYZE_RATE_LIMIT = parseInt(ENV.AI_ANALYZE_RATE_LIMIT || '8', 10) || 8;
const ANALYZE_HITS = new Map();          /* 结果缓存：同一份测评 + 同一份资料不重复烧额度 */
let ANALYZE_USAGE = { date: null, used: 0 };

function analyzeUsage() {
  if (ANALYZE_USAGE.date !== todayKey()) ANALYZE_USAGE = { date: todayKey(), used: 0 };
  return ANALYZE_USAGE;
}

function analyzeRateLimited(ip) {
  const now = Date.now();
  const arr = (ANALYZE_HITS.get('ip:' + ip) || []).filter(function (t) { return now - t < RATE_WINDOW_MS; });
  if (arr.length >= ANALYZE_RATE_LIMIT) { ANALYZE_HITS.set('ip:' + ip, arr); return true; }
  arr.push(now);
  ANALYZE_HITS.set('ip:' + ip, arr);
  return false;
}

const DIM_LABEL = { R: '实际型', I: '研究型', A: '艺术型', S: '社会型', E: '企业型', C: '传统型' };

function analyzeCacheKey(parts) {
  let s = JSON.stringify(parts);
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) % 2147483647; }
  return 'k' + h + '_' + s.length;
}

function buildAnalyzePrompt(body) {
  const st = body.strength || {};
  const dims = ['R', 'I', 'A', 'S', 'E', 'C'].map(function (d) {
    return d + '(' + DIM_LABEL[d] + ')=' + (st[d] == null ? '-' : st[d]);
  }).join('，');
  const p = body.profile || {};
  const profileLine = [
    '学校：' + (p.school || '未填'),
    '专业：' + (p.major || '未填'),
    '年级：' + (p.grade || '未填'),
    '是否打算考研：' + (p.gradSchool || '未填'),
    '实习/项目经历：' + (p.internship || '未填'),
    '期望行业：' + ((p.industries && p.industries.length) ? p.industries.join('、') : '未填')
  ].join('；');
  const pool = (body.pool || []).slice(0, 8).join('、');
  const target = String(body.target || '').trim().slice(0, 30);
  const raw = body.scores || {};
  const dimsRaw = ['R', 'I', 'A', 'S', 'E', 'C'].map(function (d) {
    return d + '=' + (raw[d] == null ? '-' : raw[d]);
  }).join('，');
  const itemsText = (Array.isArray(body.items) ? body.items : []).slice(0, 24).map(function (it) {
    return '[' + (it.d || '') + (it.rev ? '·反向' : '') + '] ' + String(it.text || '').slice(0, 40) + ' → ' + (it.score == null ? '-' : it.score);
  }).join('\n');

  return [
    '你是一名职业规划顾问，服务对象是中国大陆的在校大学生。请基于下面这份霍兰德职业兴趣测评结果和本人资料，写一份个性化的职业分析。',
    '',
    '【测评结果（算法计算，不要改写这些数字）】',
    'RIASEC 类型代码：' + (body.code || '-'),
    '六维倾向强度（0-100）：' + dims,
    '最高与最低维度分差（区分度）：' + (body.diff == null ? '-' : body.diff) + '（越大说明兴趣越集中）',
    '作答一致性：' + (body.consistent === false ? '存在正反向题矛盾，结果仅供参考' : '一致性正常'),
    '',
    '【六维原始分】' + dimsRaw,
    '',
    '【逐题作答明细（<- 反向题已折算；分值 1=很不符合 … 5=非常符合）】' + (itemsText || '（未提供）'),
    '',
    '【本人资料】' + profileLine,
    '',
    '【算法初筛出的候选岗位（仅供参考，你可以增删调整）】' + (pool || '无'),
    '',
    target ? '【用户已选定的目标岗位】' + target + '。这不是候选，是用户已经选定、要看到完整详情的岗位，请务必围绕它分析。' : '',
    target ? '' : '',
    '【输出要求】只输出一个 JSON 对象，不要 markdown、不要代码块、不要任何解释性文字。字段如下：',
    '{"summary":"120-180字，必须结合上面给出的专业、年级、考研意向、实习经历，并至少点名 1 个作答明细里的具体题项（可引用题面片段+你给的分）来说明你的兴趣结构' + (target ? '；摘要里必须点名「' + target + '」，说明它和测评结果、专业背景的匹配关系' : '') + '；不要逐题复述、不要编造资料里没有的经历",',
    '"careers":[{"name":"岗位名（中文，具体到可投递的职位，不要写‘工程师’这种太泛的词）","match":整数1-99,"reasons":["结合其RIASEC强度、具体题项与个人资料的匹配理由，2-3条，每条不超过40字"],"skills":["3-4个该岗位当前最该补的技能"],"growth":"一条从入门到进阶的成长路径，用 → 连接","risk":"1条进入这个岗位的现实门槛或风险，25字内"}],',
    '"nextSteps":["3条未来3个月可执行的具体动作，每条不超过30字"],',
    '"matchNote":"一句话说明match数值是AI的估计依据（例如基于六维强度与实践经历的加权判断）"}',
    '',
    '要求：careers 恰好 3 个，按适合度从高到低排序；' + (target
      ? '第 1 个必须是「' + target + '」，它的 match、reasons、skills、growth、risk 五类字段都要写满，不能留空；另外 2 个可以是你认为更合适的岗位。'
      : '3 个岗位不要都来自同一个 RIASEC 维度，若代码含多个维度要覆盖；') + 'match 用 60-95 之间的整数，三个岗位要有明显差距（例如 88/79/71），不要写 1、不要都写 90 以上；全部中文；不要出现“作为AI”“根据你的测评”这类自述。'
  ].join('\n');
}

function normalizeAnalyzeResult(data, model, target) {
  if (!data || typeof data !== 'object') throw new Error('AI 返回结构不对');
  const summary = String(data.summary || '').trim();
  if (!summary) throw new Error('AI 没有给出摘要');
  const wanted = String(target || '').trim();
  let careers = Array.isArray(data.careers) ? data.careers.slice(0, 3).map(function (c) {
    if (!c || !c.name) return null;
    let m = parseInt(c.match, 10);
    if (!isFinite(m)) m = 70;
    m = Math.max(1, Math.min(99, m));
    return {
      name: String(c.name).slice(0, 30),
      match: m,
      reasons: (Array.isArray(c.reasons) ? c.reasons : []).slice(0, 3).map(function (r) { return String(r).slice(0, 60); }).filter(Boolean),
      skills: (Array.isArray(c.skills) ? c.skills : []).slice(0, 4).map(function (s) { return String(s).slice(0, 20); }).filter(Boolean),
      growth: String(c.growth || '').slice(0, 90),
      risk: String(c.risk || '').slice(0, 40)
    };
  }).filter(Boolean) : [];
  if (!careers.length) throw new Error('AI 没有给出岗位');
  if (wanted) {
    const norm = function (s) { return String(s || '').replace(/[（(].*$/, '').replace(/[\s·\-—]/g, '').trim(); };
    const exact = careers.find(function (c) { return norm(c.name) === norm(wanted); });
    if (exact) {
      careers = [exact].concat(careers.filter(function (c) { return c !== exact; }));
    } else {
      /* 模型偶尔会把目标岗位写成更窄/更泛的相近名称；定向分析时以用户目标名为准 */
      careers[0] = Object.assign({}, careers[0], { name: wanted.slice(0, 30) });
    }
  }
  const nextSteps = (Array.isArray(data.nextSteps) ? data.nextSteps : []).slice(0, 3)
    .map(function (s) { return String(s).slice(0, 40); }).filter(Boolean);
  return {
    summary: summary.slice(0, 400),
    careers: careers,
    nextSteps: nextSteps,
    matchNote: String(data.matchNote || '由 AI 基于六维强度与个人资料综合估计').slice(0, 80),
    model: model,
    source: 'ai'
  };
}

async function callAnalyzeModel(model, prompt, target) {
  const json = await httpsPostJson(ZHIPU_URL, { 'Authorization': 'Bearer ' + ZHIPU_KEY }, {
    model: model,
    messages: [
      { role: 'system', content: '你只输出严格的 JSON，不加代码块、不加解释。' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.5,
    max_tokens: 1200,
    response_format: { type: 'json_object' }
  }, 45000);

  if (json && json.error) throw new Error('ZHIPU_' + model + '_' + (json.error.code || '') + ' ' + (json.error.message || ''));
  const ch = json && json.choices && json.choices[0];
  let t = ch && ch.message && ch.message.content;
  if (Array.isArray(t)) t = t.map(function (p) { return typeof p === 'string' ? p : (p && p.text) || ''; }).join('');
  t = String(t || '').replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();
  if (!t) throw new Error('EMPTY');
  let parsed;
  try { parsed = JSON.parse(t); } catch (e) {
    const s = t.indexOf('{'); const e2 = t.lastIndexOf('}');
    if (s > -1 && e2 > s) { try { parsed = JSON.parse(t.slice(s, e2 + 1)); } catch (e3) { parsed = null; } }
  }
  if (!parsed) throw new Error('NOT_JSON');
  return normalizeAnalyzeResult(parsed, model, target);
}

/* POST /api/ai/analyze { code, strength, diff, consistent, profile, pool } → { ok, source:'ai', data } */
async function handleAiAnalyze(req, res) {
  if (!ZHIPU_KEY) {
    return sendJson(res, 503, { ok: false, error: 'NO_AI_KEY', message: '服务端没有配置智谱密钥，先用规则分析' });
  }
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString();

  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch (e) { return sendJson(res, 400, { ok: false, error: 'BAD_JSON', message: '请求内容不是合法 JSON' }); }

  if (!body || typeof body.code !== 'string' || !/^[RIASEC]{2,3}$/.test(body.code)) {
    return sendJson(res, 400, { ok: false, error: 'BAD_CODE', message: '缺少有效的 RIASEC 类型代码' });
  }
  if (!body.strength || typeof body.strength !== 'object') {
    return sendJson(res, 400, { ok: false, error: 'NO_STRENGTH', message: '缺少六维强度数据' });
  }

  const key = analyzeCacheKey({ c: body.code, s: body.strength, d: body.diff, p: body.profile, t: String(body.target || '') });
  const hit = ANALYZE_HITS.get(key);
  if (hit && Date.now() - hit.at < ANALYZE_TTL_MS) {
    return sendJson(res, 200, { ok: true, cached: true, data: hit.data });
  }

  if (analyzeRateLimited(ip)) {
    return sendJson(res, 429, { ok: false, error: 'RATE_LIMIT', message: '分析请求太频繁，歇一分钟再试' });
  }
  const u = analyzeUsage();
  if (u.used >= ANALYZE_DAILY_LIMIT) {
    return sendJson(res, 429, { ok: false, error: 'DAILY_LIMIT', message: '今天的 AI 分析额度用完了，先用规则分析', usage: { used: u.used, limit: ANALYZE_DAILY_LIMIT } });
  }

  const prompt = buildAnalyzePrompt(body);
  let lastErr = null;
  for (let i = 0; i < AI_ANALYZE_MODELS.length; i++) {
    try {
      const data = await callAnalyzeModel(AI_ANALYZE_MODELS[i], prompt, body.target);
      ANALYZE_HITS.set(key, { at: Date.now(), data: data });
      bumpUsage();
      analyzeUsage().used += 1;
      return sendJson(res, 200, { ok: true, cached: false, data: data });
    } catch (e) {
      lastErr = e;
    }
  }
  return sendJson(res, 502, {
    ok: false, error: 'AI_FAILED',
    message: 'AI 分析暂时不可用（' + (lastErr ? lastErr.message : '未知原因') + '），可先用规则分析'
  });
}

/* ────── 目标拆解：按单个职业目标生成可执行动作（考证/项目/书/实习） ────── */
const GOAL_PLAN_MODELS = ['glm-4-flash', 'glm-4-flash-250414'];

function buildGoalPlanPrompt(body) {
  const st = body.strength || {};
  const dims = ['R', 'I', 'A', 'S', 'E', 'C'].map(function (d) {
    return d + '(' + DIM_LABEL[d] + ')=' + (st[d] == null ? '-' : st[d]);
  }).join('，');
  const p = body.profile || {};
  const profileLine = [
    '学校：' + (p.school || '未填'),
    '专业：' + (p.major || '未填'),
    '年级：' + (p.grade || '未填'),
    '是否打算考研：' + (p.gradSchool || '未填'),
    '实习/项目经历：' + (p.internship || '未填')
  ].join('；');
  const existing = (Array.isArray(body.existingGoals) ? body.existingGoals : []).slice(0, 8).join('、');
  const feedback = String(body.feedback || '').trim().slice(0, 240);

  return [
    '你是一名务实的大学生职业规划教练。学生已经选定了目标岗位，现在要把它拆成「未来 3-6 个月能真正动手做」的具体动作，而不是空泛的成长建议。',
    '',
    '【目标岗位】' + (body.goal || '未填'),
    '【本人资料】' + profileLine,
    '【测评结果】RIASEC 代码 ' + (body.code || '-') + '；六维强度（0-100）：' + dims,
    '【已经拆过的目标（不要重复）】' + (existing || '无'),
    '【学生自己补充的情况】' + (String(body.note || '').slice(0, 200) || '无'),
    feedback ? '【学生对上一次拆解不满意，本次重新拆解的要求（必须优先满足）】' + feedback + '。上一版已不满足要求，新一版的 3 个动作里至少有 2 个必须直接体现这个要求，不能只换措辞重复上一版；并且要写出具体岗位名、工具、平台或作品名，禁止用 XX、某某、某行业这类占位符。' : '',
    '',
    '【输出要求】只输出一个 JSON 对象，不要 markdown、不要代码块、不要解释文字。字段如下：',
    '{"items":[{"name":"一个具体动作，必须能直接执行（例如：报考并拿到 XX 证书 / 做完一个 XX 主题可上线的项目 / 精读《XX》并输出读书笔记 / 申请到 XX 类实习）","type":"证书|项目|阅读|实习|作品|比赛 之一","why":"为什么这个岗位现在最该做这件事，结合上面专业年级与测评强度写，35字内","months":"建议周期，如 2-3 个月","milestones":[{"name":"这一阶段要交付什么（如「选题与用户调研」「产出可演示 Demo」「上线并复盘数据」），不要写「第一阶段」","tasks":["一条能打勾的具体动作，含数量或交付物"]}]}]}',
    '',
    '要求：items 恰好 3 个，三个的动作类型不要全相同；每个 items 的 milestones 恰好 3 个，每个 milestones 的 tasks 恰好 2 条；里程碑名称必须写清该阶段交付物，禁止「第一阶段/第二阶段」这种编号；任务必须具体到能验收（写清数量/书名/证书名/交付物/时间，例如「读完《启示录》前 6 章并写 1 篇 800 字笔记」），禁止出现“系统学习”“深入了解”“提升能力”“学习基础知识”这类空话；禁止用 XX、某某、某行业这类占位符，必须结合岗位写出具体行业、工具、平台或作品名；全部中文，不要自述“作为AI”。'
  ].join('\n');
}

function normalizeGoalPlanResult(data, model) {
  if (!data || typeof data !== 'object') throw new Error('AI 返回结构不对');
  const items = Array.isArray(data.items) ? data.items.slice(0, 3).map(function (it) {
    if (!it || !it.name) return null;
    const milestones = (Array.isArray(it.milestones) ? it.milestones : []).slice(0, 3).map(function (m) {
      if (!m || !m.name) return null;
      return {
        name: String(m.name).slice(0, 20),
        tasks: (Array.isArray(m.tasks) ? m.tasks : []).slice(0, 3)
          .map(function (t) { return String(t).slice(0, 60); }).filter(Boolean)
      };
    }).filter(function (m) { return m && m.tasks.length; });
    if (!milestones.length) return null;
    return {
      name: String(it.name).slice(0, 40),
      type: String(it.type || '').slice(0, 8),
      why: String(it.why || '').slice(0, 60),
      months: String(it.months || '').slice(0, 12),
      milestones: milestones
    };
  }).filter(Boolean) : [];
  if (!items.length) throw new Error('AI 没有给出可执行动作');
  return { items: items, model: model, source: 'ai' };
}

async function callGoalPlanModel(model, prompt) {
  const json = await httpsPostJson(ZHIPU_URL, { 'Authorization': 'Bearer ' + ZHIPU_KEY }, {
    model: model,
    messages: [
      { role: 'system', content: '你只输出严格的 JSON，不加代码块、不加解释。' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.4,
    max_tokens: 1100,
    response_format: { type: 'json_object' }
  }, 45000);

  if (json && json.error) throw new Error('ZHIPU_' + model + '_' + (json.error.code || '') + ' ' + (json.error.message || ''));
  const ch = json && json.choices && json.choices[0];
  let t = ch && ch.message && ch.message.content;
  if (Array.isArray(t)) t = t.map(function (p) { return typeof p === 'string' ? p : (p && p.text) || ''; }).join('');
  t = String(t || '').replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();
  if (!t) throw new Error('EMPTY');
  const parsed = parseAiJson(t);
  if (!parsed) throw new Error('NOT_JSON');
  return normalizeGoalPlanResult(parsed, model);
}

/* POST /api/ai/goal-plan { goal, code, strength, profile, existingGoals, note } → { ok, data } */
async function handleAiGoalPlan(req, res) {
  if (!ZHIPU_KEY) {
    return sendJson(res, 503, { ok: false, error: 'NO_AI_KEY', message: '服务端没有配置智谱密钥，暂时无法拆解' });
  }
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString();
  if (analyzeRateLimited(ip)) {
    return sendJson(res, 429, { ok: false, error: 'RATE_LIMIT', message: '拆解请求太频繁，歇一分钟再试' });
  }
  const u = analyzeUsage();
  if (u.used >= ANALYZE_DAILY_LIMIT) {
    return sendJson(res, 429, { ok: false, error: 'DAILY_LIMIT', message: '今天的 AI 额度用完了，明天再拆', usage: { used: u.used, limit: ANALYZE_DAILY_LIMIT } });
  }

  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch (e) { return sendJson(res, 400, { ok: false, error: 'BAD_JSON', message: '请求内容不是合法 JSON' }); }
  const goal = String(body && body.goal || '').trim();
  if (!goal) return sendJson(res, 400, { ok: false, error: 'NO_GOAL', message: '缺少要拆解的目标岗位' });

  const key = analyzeCacheKey({ g: goal, c: body.code, s: body.strength, n: body.note, f: body.feedback });
  const hit = ANALYZE_HITS.get(key);
  if (hit && Date.now() - hit.at < ANALYZE_TTL_MS) {
    return sendJson(res, 200, { ok: true, cached: true, data: hit.data });
  }

  const prompt = buildGoalPlanPrompt(body);
  let lastErr = null;
  for (let i = 0; i < GOAL_PLAN_MODELS.length; i++) {
    try {
      const data = await callGoalPlanModel(GOAL_PLAN_MODELS[i], prompt);
      ANALYZE_HITS.set(key, { at: Date.now(), data: data });
      analyzeUsage().used += 1;
      return sendJson(res, 200, { ok: true, cached: false, data: data });
    } catch (e) { lastErr = e; }
  }
  return sendJson(res, 502, {
    ok: false, error: 'AI_FAILED',
    message: 'AI 拆解暂时不可用（' + (lastErr ? lastErr.message : '未知原因') + '）'
  });
}

/* ────── 今日任务：AI 只从目标未完成子任务里挑 + 排，不凭空造任务 ────── */
const DAILY_SLOTS = ['上午', '下午', '晚上'];

function buildDailyPlanPrompt(body) {
  const cap = Math.max(30, Math.min(480, parseInt(body.minutes, 10) || 120));
  const cands = Array.isArray(body.candidates) ? body.candidates.slice(0, 24) : [];
  const candText = cands.map(function (c) {
    return '[' + c.id + '] 目标「' + c.goal + '」/ 阶段「' + c.stage + '」/ 任务：' + c.name;
  }).join('\n');
  const myText = (Array.isArray(body.myTasks) ? body.myTasks : []).slice(0, 8).map(function (t) {
    return (t.time ? t.time + ' ' : '') + String(t.name || '').slice(0, 30);
  }).join('；') || '无';
  const doneText = (Array.isArray(body.recentDone) ? body.recentDone : []).slice(0, 8).join('、') || '无';
  const p = body.profile || {};

  return [
    '你是大学生的时间管理教练。请从学生「已有目标的未完成子任务」里，挑出今天最该做的 2-3 个，并排好顺序和时段。你不是来发明新任务的。',
    '',
    '【今天可投入】' + cap + ' 分钟',
    '【我自己的安排（不要重复、不要撞时段）】' + myText,
    '【最近已完成（避免重复推荐）】' + doneText,
    '【本人情况】学校：' + (p.school || '未填') + '；专业：' + (p.major || '未填') + '；年级：' + (p.grade || '未填'),
    '',
    '【可选任务（只能从这里面选，id 必须原样照抄）】',
    candText || '（无）',
    '',
    '【输出要求】只输出一个 JSON 对象，不要 markdown、不要代码块、不要解释：',
    '{"summary":"一句话说明今天的安排思路，30字内","items":[{"id":"原样照抄上面的方括号 id","minutes":预计分钟数(整数,15-120),"slot":"上午|下午|晚上","why":"为什么今天做它，25字内"}]}',
    '',
    '要求：items 在 2-3 个之间（候选任务少于 2 条时，有多少排多少，不要凑数）；id 必须来自上面清单，禁止编造；总分钟数不超过 ' + cap + '；同一目标最多 2 个；按优先级从高到低排序；为什么必须具体（例如“这阶段只剩它，做完就能进入下一阶段”），禁止空话；全部中文。'
  ].join('\n');
}

function normalizeDailyPlanResult(data, body) {
  const cands = Array.isArray(body.candidates) ? body.candidates : [];
  const map = {};
  cands.forEach(function (c) { map[c.id] = c; });
  const cap = Math.max(30, Math.min(480, parseInt(body.minutes, 10) || 120));
  const raw = Array.isArray(data && data.items) ? data.items : [];
  const seen = {};
  const items = [];
  let used = 0;
  let filled = false;
  for (let i = 0; i < raw.length && items.length < 3; i++) {
    const it = raw[i] || {};
    const id = String(it.id || '').trim();
    let c = map[id];
    /* 模型偶尔把 id 写坏：去掉空格/引号后再匹配，仍不行就按任务名兜底 */
    if (!c) {
      const norm = id.replace(/[\s'"“”]/g, '');
      for (const k in map) {
        if (k.replace(/[\s'"“”]/g, '') === norm) { c = map[k]; break; }
      }
    }
    if (!c && it.name) {
      for (const k in map) {
        if (map[k].name === String(it.name).trim()) { c = map[k]; break; }
      }
    }
    if (!c || seen[c.id]) continue;
    let m = parseInt(it.minutes, 10);
    if (!isFinite(m)) m = 40;
    m = Math.max(15, Math.min(120, m));
    if (used + m > cap) m = cap - used;
    if (m < 15) continue;
    seen[c.id] = 1;
    used += m;
    items.push({
      id: c.id,
      goalId: c.goalId,
      mi: c.mi,
      ti: c.ti,
      name: c.name,
      stage: c.stage,
      goal: c.goal,
      minutes: m,
      slot: DAILY_SLOTS.indexOf(it.slot) > -1 ? it.slot : (items.length === 0 ? '上午' : items.length === 1 ? '下午' : '晚上'),
      why: String(it.why || '').slice(0, 50)
    });
  }
  if (items.length < 2 && cands.length >= 2) {
    /* 模型只挑了 1 条：从剩下的候选里按目标顺序补位，避免整次排任务直接失败 */
    for (let i = 0; i < cands.length && items.length < 2; i++) {
      const c = cands[i];
      if (!c || seen[c.id]) continue;
      let m = Math.min(40, cap - used);
      if (m < 15) break;
      seen[c.id] = 1;
      used += m;
      filled = true;
      items.push({
        id: c.id,
        goalId: c.goalId,
        mi: c.mi,
        ti: c.ti,
        name: c.name,
        stage: c.stage,
        goal: c.goal,
        minutes: m,
        slot: items.length === 0 ? '上午' : items.length === 1 ? '下午' : '晚上',
        why: '按目标阶段顺序补位'
      });
    }
  }
  if (!items.length) throw new Error('AI 没有给出足够可排的任务');
  return {
    summary: (String((data && data.summary) || '按你的目标进度排了今天最该做的几件事').slice(0, 60) +
      (filled ? '（部分任务按目标顺序补位）' : '')).slice(0, 80),
    items: items,
    minutes: used,
    model: body._model || '',
    source: 'ai'
  };
}

async function callDailyPlanModel(model, prompt) {
  const json = await httpsPostJson(ZHIPU_URL, { 'Authorization': 'Bearer ' + ZHIPU_KEY }, {
    model: model,
    messages: [
      { role: 'system', content: '你只输出严格的 JSON，不加代码块、不加解释。' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.3,
    max_tokens: 700,
    response_format: { type: 'json_object' }
  }, 40000);
  if (json && json.error) throw new Error('ZHIPU_' + model + '_' + (json.error.code || '') + ' ' + (json.error.message || ''));
  const ch = json && json.choices && json.choices[0];
  let t = ch && ch.message && ch.message.content;
  if (Array.isArray(t)) t = t.map(function (p) { return typeof p === 'string' ? p : (p && p.text) || ''; }).join('');
  t = String(t || '').replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();
  if (!t) throw new Error('EMPTY');
  const parsed = parseAiJson(t);
  if (!parsed) throw new Error('NOT_JSON');
  return parsed;
}

/* POST /api/ai/daily-plan { minutes, myTasks, recentDone, profile, candidates:[{id,goalId,mi,ti,goal,stage,name}] } */
async function handleAiDailyPlan(req, res) {
  if (!ZHIPU_KEY) return sendJson(res, 503, { ok: false, error: 'NO_AI_KEY', message: '服务端没有配置智谱密钥' });
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString();
  if (analyzeRateLimited(ip)) return sendJson(res, 429, { ok: false, error: 'RATE_LIMIT', message: '排任务太频繁，歇一分钟再试' });
  const u = analyzeUsage();
  if (u.used >= ANALYZE_DAILY_LIMIT) return sendJson(res, 429, { ok: false, error: 'DAILY_LIMIT', message: '今天的 AI 额度用完了，先用规则顺延', usage: { used: u.used, limit: ANALYZE_DAILY_LIMIT } });

  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch (e) { return sendJson(res, 400, { ok: false, error: 'BAD_JSON', message: '请求内容不是合法 JSON' }); }
  if (!Array.isArray(body && body.candidates) || !body.candidates.length) {
    return sendJson(res, 400, { ok: false, error: 'NO_CANDIDATES', message: '没有可排的未完成子任务' });
  }
  const candIds = body.candidates.map(function (c) { return c && c.id; }).filter(Boolean).sort();
  const key = analyzeCacheKey({ dp: candIds.join(','), m: body.minutes, my: body.myTasks, d: body.recentDone });
  const hit = ANALYZE_HITS.get(key);
  if (hit && Date.now() - hit.at < ANALYZE_TTL_MS) return sendJson(res, 200, { ok: true, cached: true, data: hit.data });

  const prompt = buildDailyPlanPrompt(body);
  let lastErr = null;
  for (let i = 0; i < GOAL_PLAN_MODELS.length; i++) {
    try {
      const parsed = await callDailyPlanModel(GOAL_PLAN_MODELS[i], prompt);
      body._model = GOAL_PLAN_MODELS[i];
      const data = normalizeDailyPlanResult(parsed, body);
      ANALYZE_HITS.set(key, { at: Date.now(), data: data });
      analyzeUsage().used += 1;
      return sendJson(res, 200, { ok: true, cached: false, data: data });
    } catch (e) { lastErr = e; }
  }
  return sendJson(res, 502, { ok: false, error: 'AI_FAILED', message: 'AI 排任务暂时不可用（' + (lastErr ? lastErr.message : '未知原因') + '）' });
}

/* ────── 流式版本：把模型实时吐出的内容转成 SSE，前端能看见「正在写」 ────── */
function httpsPostStream(urlStr, headers, payload, timeoutMs, onDelta) {
  return new Promise(function (resolve, reject) {
    const data = Buffer.from(JSON.stringify(payload), 'utf8');
    const u = new URL(urlStr);
    const req = https.request({
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': data.length }, headers || {}),
      timeout: timeoutMs || 45000
    }, function (r) {
      if (r.statusCode >= 400) {
        let e = '';
        r.setEncoding('utf8');
        r.on('data', function (c) { e += c; });
        r.on('end', function () { reject(new Error('HTTP_' + r.statusCode + ' ' + e.slice(0, 160))); });
        return;
      }
      let full = '', buf = '';
      r.setEncoding('utf8');
      r.on('data', function (chunk) {
        buf += chunk;
        const lines = buf.split('\n');
        buf = lines.pop();
        lines.forEach(function (line) {
          const t = line.trim();
          if (!t || t.indexOf('data:') !== 0) return;
          const pay = t.slice(5).trim();
          if (pay === '[DONE]') return;
          try {
            const j = JSON.parse(pay);
            const d = j.choices && j.choices[0] && j.choices[0].delta;
            const c = d && d.content;
            if (typeof c === 'string' && c) {
              full += c;
              try { onDelta(c, full); } catch (e2) {}
            }
            if (j.error) reject(new Error('ZHIPU ' + (j.error.message || '')));
          } catch (e3) { /* 半行/心跳包忽略 */ }
        });
      });
      r.on('end', function () { resolve(full); });
      r.on('error', reject);
    });
    req.on('timeout', function () { req.destroy(new Error('请求超时')); });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function parseAiJson(t) {
  let parsed;
  try { parsed = JSON.parse(t); } catch (e) {
    const s = t.indexOf('{'), e2 = t.lastIndexOf('}');
    if (s > -1 && e2 > s) { try { parsed = JSON.parse(t.slice(s, e2 + 1)); } catch (e3) { parsed = null; } }
  }
  return parsed;
}

/* POST /api/ai/analyze/stream —— SSE：delta 文本流 + 最终 done 结果 */
async function handleAiAnalyzeStream(req, res) {
  function sse(obj) {
    try { res.write('data: ' + JSON.stringify(obj) + '\n\n'); } catch (e) {}
  }
  if (!ZHIPU_KEY) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    sse({ type: 'error', error: 'NO_AI_KEY', message: '服务端没有配置智谱密钥，先用规则分析' });
    return res.end();
  }
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString();
  if (analyzeRateLimited(ip)) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store' });
    sse({ type: 'error', error: 'RATE_LIMIT', message: '分析请求太频繁，歇一分钟再试' });
    return res.end();
  }
  const u = analyzeUsage();
  if (u.used >= ANALYZE_DAILY_LIMIT) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store' });
    sse({ type: 'error', error: 'DAILY_LIMIT', message: '今天的 AI 分析额度用完了，先用规则分析' });
    return res.end();
  }

  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch (e) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8' });
    sse({ type: 'error', error: 'BAD_JSON', message: '请求内容不是合法 JSON' });
    return res.end();
  }
  if (!body || typeof body.code !== 'string' || !/^[RIASEC]{2,3}$/.test(body.code) || !body.strength) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8' });
    sse({ type: 'error', error: 'BAD_INPUT', message: '缺少有效的测评结果' });
    return res.end();
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Accel-Buffering': 'no',
    Connection: 'keep-alive'
  });
  sse({ type: 'start' });

  const key = analyzeCacheKey({ c: body.code, s: body.strength, d: body.diff, p: body.profile, t: String(body.target || '') });
  const hit = ANALYZE_HITS.get(key);
  if (hit && Date.now() - hit.at < ANALYZE_TTL_MS) {
    sse({ type: 'delta', text: '（命中 30 分钟内缓存，直接给出上次结果）' });
    sse({ type: 'done', cached: true, data: hit.data });
    return res.end();
  }

  const prompt = buildAnalyzePrompt(body);
  let lastErr = null;
  for (let i = 0; i < AI_ANALYZE_MODELS.length; i++) {
    const model = AI_ANALYZE_MODELS[i];
    try {
      const raw = await httpsPostStream(ZHIPU_URL, { 'Authorization': 'Bearer ' + ZHIPU_KEY }, {
        model: model,
        messages: [
          { role: 'system', content: '你只输出严格的 JSON，不加代码块、不加解释。' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 1200,
        response_format: { type: 'json_object' },
        stream: true
      }, 45000, function (delta) {
        sse({ type: 'delta', text: delta });
      });

      const t = String(raw || '').replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();
      if (!t) throw new Error('EMPTY');
      const parsed = parseAiJson(t);
      if (!parsed) throw new Error('NOT_JSON');
      const data = normalizeAnalyzeResult(parsed, model);
      ANALYZE_HITS.set(key, { at: Date.now(), data: data });
      bumpUsage();
      analyzeUsage().used += 1;
      sse({ type: 'done', cached: false, data: data });
      return res.end();
    } catch (e) {
      lastErr = e;
      sse({ type: 'retry', message: '换一个模型重试…' });
    }
  }
  sse({ type: 'error', error: 'AI_FAILED', message: 'AI 分析暂时不可用（' + (lastErr ? lastErr.message : '未知') + '）' });
  res.end();
}

/* 静态资源白名单：只暴露产品页面与前端资源，不暴露 .env、server.js、data、备份、文档等 */
const PUBLIC_ROOT_JS = new Set(['company-data.js', 'growth-events.js', 'marked.min.js']);
function isPublicStaticPath(relPath) {
  const clean = String(relPath || '').replace(/\\/g, '/');
  const parts = clean.split('/').filter(Boolean);
  if (!parts.length) return false;
  if (parts.some(function (p) { return p === '.' || p === '..' || p.indexOf('\0') !== -1; })) return false;

  const first = parts[0];
  if (first === 'js' || first === 'css') return parts.length >= 2;
  /* 桌面端外壳用的品牌图等静态图片：assets 目录只放行图片格式 */
  if (first === 'assets') return parts.length === 2 && /\.(png|jpe?g|webp|svg|ico)$/i.test(parts[1]);
  if (parts.length !== 1) return false;

  const file = parts[0];
  if (file === 'server.js') return false;
  /* PWA 清单：允许浏览器读取，用于“添加到主屏” */
  if (file === 'manifest.json' || file === 'manifest.webmanifest') return true;
  if (/^[A-Za-z0-9._-]+\.html$/.test(file)) return true;
  return PUBLIC_ROOT_JS.has(file) || file === 'favicon.ico';
}

function serveStatic(res, pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname); }
  catch (e) { res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('400 Bad Request'); return; }
  if (rel === '/' || rel === '') rel = '/index.html';
  if (!isPublicStaticPath(rel)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('404 Not Found'); return;
  }
  const file = path.join(ROOT, rel.replace(/^\/+/, '').replace(/\//g, path.sep));

  // 防目录穿越
  if (!file.startsWith(ROOT)) {
    res.writeHead(403); res.end('403'); return;
  }

  fs.readFile(file, function (err, data) {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('404 Not Found'); return; }
    const ext = path.extname(file).slice(1).toLowerCase();
    let payload = data;
    /* 所有 HTML 页统一先加载数据作用域：普通模式不改变现有数据，竞赛演示使用独立前缀。
       这样新页面不用逐个手写 script 标签，也不会因为漏页面导致演示数据污染真实数据。 */
    if (ext === 'html') {
      const html = data.toString('utf8');
      let next = html;
      let inject = '';
      if (!html.includes('js/storage-scope.js')) {
        inject += '\n<script src="js/storage-scope.js"></script>\n<script src="js/demo-mode.js"></script>';
      }
      if (!html.includes('js/auth-gate.js')) {
        inject += '\n<script src="js/auth-gate.js"></script>';
      }
      if (!html.includes('js/ui-prefs.js')) {
        inject += '\n<script src="js/ui-prefs.js"></script>';
      }
      if (!html.includes('js/reminders.js')) {
        inject += '\n<script src="js/reminders.js"></script>';
      }
      if (inject) {
        next = html.replace(/<head([^>]*)>/i, function (m) { return m + inject; });
        if (next === html) next = html.replace(/<body([^>]*)>/i, function (m) { return m + inject; });
        if (next !== html) payload = Buffer.from(next, 'utf8');
      }
    }
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': payload.length
    };
    /* HTML 一律 no-cache：改完页面刷新就能看到，不会被浏览器留住旧版本 */
    if (ext === 'html') headers['Cache-Control'] = 'no-cache, must-revalidate';
    res.writeHead(200, headers);
    res.end(payload);
  });
}

/* ═══════════════════════════════════════════════════════════
   岗位竞争力 v1
   1) /api/web/search：知乎全网搜索统一出口
   2) /api/ai/competitiveness：公开 JD 检索 + 1-5 级报告 + 知乎帖子
   ═══════════════════════════════════════════════════════════ */

const WEB_SEARCH_RATE_LIMIT = parseInt(ENV.AI_WEB_RATE_LIMIT || '12', 10) || 12;
const WEB_RATE_HITS = new Map();
const COMP_RATE_LIMIT = parseInt(ENV.AI_COMP_RATE_LIMIT || '6', 10) || 6;
const COMP_RATE_HITS = new Map();
const COMP_TTL_MS = 30 * 60 * 1000;

function simpleRateLimited(map, ip, limit, windowMs) {
  const now = Date.now();
  const arr = (map.get(ip) || []).filter(function (t) { return now - t < (windowMs || 60000); });
  arr.push(now);
  map.set(ip, arr);
  return arr.length > limit;
}

function siteHost(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
}

function normalizeGlobalItem(it) {
  if (!it || !it.Url) return null;
  let publishedAt = '';
  if (it.EditTime) {
    try { publishedAt = new Date(Number(it.EditTime) * 1000).toISOString(); } catch (e) {}
  }
  return {
    title: String(it.Title || '').replace(/\s*-\s*知乎\s*$/, '').slice(0, 180),
    url: String(it.Url || ''),
    content: String(it.ContentText || '').replace(/\u0000/g, '').slice(0, 5000),
    publishedAt: publishedAt,
    host: siteHost(it.Url),
    source: '知乎全网搜索',
    votes: Number(it.VoteUpCount || 0),
    comments: Number(it.CommentCount || 0),
    ranking: Number(it.RankingScore || 0)
  };
}

function handleWebSearch(req, res, urlObj) {
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 GET' });
  if (!ACCESS_SECRET) return sendJson(res, 503, { ok: false, error: 'NO_SECRET', message: '服务端没有配置知乎密钥' });

  const q = (urlObj.searchParams.get('q') || urlObj.searchParams.get('query') || '').trim();
  const count = Math.max(1, Math.min(20, parseInt(urlObj.searchParams.get('count') || '10', 10) || 10));
  if (!q) return sendJson(res, 400, { ok: false, error: 'BAD_REQUEST', message: '缺少 q 参数' });

  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString();
  if (simpleRateLimited(WEB_RATE_HITS, ip, WEB_SEARCH_RATE_LIMIT)) {
    return sendJson(res, 429, { ok: false, error: 'RATE_LIMIT', message: '搜索太频繁，歇一分钟再试' });
  }

  const cacheKey = 'websearch|' + q + '|' + count;
  const hit = CACHE.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_MS) {
    return sendJson(res, 200, { ok: true, cached: true, items: hit.items, source: 'zhihu-global' });
  }

  searchGlobalQueued(q, count).then(function (raw) {
    const items = (raw || []).map(normalizeGlobalItem).filter(Boolean);
    CACHE.set(cacheKey, { at: Date.now(), items: items });
    sendJson(res, 200, { ok: true, cached: false, items: items, source: 'zhihu-global' });
  }).catch(function (e) {
    const message = e.message === 'NO_SECRET'
      ? '服务端没有配置知乎密钥'
      : (e.message.indexOf('UPSTREAM_') === 0 ? '知乎返回错误：' + (e.detail || e.message) : (e.message || '搜索失败'));
    sendJson(res, 502, { ok: false, error: 'UPSTREAM_ERROR', message: message });
  });
}

const JOB_HOST_RE = /(zhipin|shixiseng|deizao|nowcoder|lagou|liepin|linkedin|zhaopin|51job|kanzhun|maimai|jobs\.|careers\.|campus|recruit|job\.)/i;
const JOB_BAD_RE = /(hxrpx|sohu|csdn|zhihu\.com|mp\.weixin|baijiahao|toutiao|xiaohongshu)/i;
const JOB_TEXT_RE = /(职位描述|岗位职责|任职要求|任职资格|招聘|实习|校招|社招|JD)/i;
const JOB_JD_SECTION_RE = /(职位描述|岗位职责|工作职责|任职要求|岗位要求|职位要求|任职资格|你会做什么|你需要具备|岗位职责和要求)/i;
const JOB_NAV_RE = /(导航|职位一键投递|招聘网站|求职网站|网址大全|招聘信息汇总)/i;
const JOB_ROUNDUP_RE = /(招人|大礼包|岗位上新|一大波|合集|汇总|岗位推荐|招聘汇总|招聘信息|内推|求职礼包|招聘季|岗位精选)/i;

function jobCoreRole(role) {
  return String(role || '')
    .replace(/设计师|工程师|顾问|策划|运营|经理|助理|实习生|专员|主管|总监|专家/g, '')
    .replace(/[（）()·\-—/]/g, '')
    .trim() || String(role || '').trim();
}

/* 岗位词表：用于确认一条公开 JD 是否真的对应本次选择的岗位。
   只靠“公司名命中”会把同公司的另一个岗位放进来，造成串台。 */
const JOB_ROLE_TERMS = [
  { key: '产品经理', words: ['产品经理', '产品策划', 'product manager', 'pm'] },
  { key: '产品运营', words: ['产品运营'] },
  { key: '产品设计', words: ['产品设计'] },
  { key: '交互体验', words: ['ux', 'ue', '用户体验', '交互设计', '体验设计', '交互设计师'] },
  { key: '视觉界面', words: ['ui', '视觉设计', '界面设计', 'ui设计', '视觉设计师'] },
  { key: '内容', words: ['内容运营', '内容创作', '内容编辑', '内容策划', '新媒体', 'content'] },
  { key: '文案', words: ['文案', 'copywriter', 'copywriting'] },
  { key: '运营', words: ['用户运营', '活动运营', '电商运营', '运营'] },
  { key: '数据', words: ['数据分析', '数据产品', '数据运营', 'data analyst'] },
  { key: '人力资源', words: ['人力资源', 'hr', '招聘', 'hrbp'] },
  { key: '财务', words: ['财务', '会计', 'finance', 'accounting'] },
  { key: '销售', words: ['销售', 'sales', '商务拓展', 'bd'] },
  { key: '客服', words: ['客服', 'customer service'] },
  { key: '前端', words: ['前端', 'frontend', 'web 开发'] },
  { key: '后端', words: ['后端', '服务端', 'backend'] },
  { key: '算法', words: ['算法', '机器学习', 'ai 工程师', 'algorithm'] },
  { key: '测试', words: ['测试开发', '测试工程师', 'qa'] },
  { key: '项目管理', words: ['项目经理', '项目管理', 'project manager'] },
  { key: '游戏策划', words: ['游戏策划', '关卡策划', '剧情策划'] }
];

function jobRoleSignature(role) {
  const s = ' ' + String(role || '').toLowerCase().replace(/[（）()]/g, ' ') + ' ';
  const keys = [];
  JOB_ROLE_TERMS.forEach(function (def) {
    if (def.words.some(function (w) { return s.indexOf(w) >= 0; })) keys.push(def.key);
  });
  /* 没命中词表时退回核心词，至少保证不是“只要公司对就收”。 */
  if (!keys.length) {
    const core = jobCoreRole(role).toLowerCase();
    if (core.length >= 2) return { keys: [], words: [core] };
  }
  const set = new Set();
  JOB_ROLE_TERMS.forEach(function (def) {
    if (keys.indexOf(def.key) >= 0) def.words.forEach(function (w) { set.add(w); });
  });
  return { keys: keys, words: Array.from(set) };
}

function jobRoleTitleConflict(title, signature) {
  const s = String(title || '').toLowerCase();
  let conflict = '';
  JOB_ROLE_TERMS.forEach(function (def) {
    if (signature.keys.indexOf(def.key) >= 0) return;
    if (def.words.some(function (w) { return s.indexOf(w) >= 0; })) {
      if (!conflict) conflict = def.key;
    }
  });
  return conflict;
}

function jobRoleScore(it, signature) {
  const title = String(it && it.title || '').toLowerCase();
  const content = String(it && it.content || '').toLowerCase();
  let titleHit = 0;
  let contentHit = 0;
  signature.words.forEach(function (w) {
    if (title.indexOf(w) >= 0) titleHit++;
    else if (content.indexOf(w) >= 0) contentHit++;
  });
  return titleHit * 20 + contentHit * 4;
}

function looksLikeJd(it, role, company) {
  if (!it || !it.url) return false;
  const host = siteHost(it.url);
  const title = String(it.title || '');
  const content = String(it.content || '');
  if (!JOB_HOST_RE.test(host)) return false;
  if (JOB_NAV_RE.test(title) || JOB_ROUNDUP_RE.test(title)) return false;
  if (content.length < 240) return false;
  if (!JOB_JD_SECTION_RE.test(title + '\n' + content)) return false;
  if (JOB_BAD_RE.test(host) && !JOB_TEXT_RE.test(title + content)) return false;
  const signature = jobRoleSignature(role);
  if (jobRoleTitleConflict(title, signature)) return false;
  const roleScore = jobRoleScore(it, signature);
  const hasJobWords = JOB_TEXT_RE.test(title + ' ' + content.slice(0, 1200));
  /* 岗位必须命中；公司名只作为加分，不能单独放行。 */
  return hasJobWords && roleScore > 0;
}

function jdScore(it, role, company) {
  const host = siteHost(it.url);
  const title = String(it.title || '');
  const content = String(it.content || '');
  const signature = jobRoleSignature(role);
  let score = 0;
  if (JOB_HOST_RE.test(host)) score += 30;
  score += Math.min(45, jobRoleScore(it, signature));
  if (company && title.indexOf(company) >= 0) score += 14;
  if (company && content.indexOf(company) >= 0) score += 8;
  if (JOB_TEXT_RE.test(title + ' ' + content.slice(0, 1500))) score += 12;
  if (JOB_JD_SECTION_RE.test(title + '\n' + content)) score += 10;
  if (content.length > 500) score += 10;
  if (it.publishedAt) {
    const age = Date.now() - new Date(it.publishedAt).getTime();
    if (age >= 0 && age < 180 * 86400000) score += 8;
    else if (age >= 180 * 86400000) score -= 6;
  }
  if (JOB_BAD_RE.test(host)) score -= 40;
  return score;
}

function jdIsExpired(text) {
  const s = String(text || '');
  if (/职位已下线|停止招聘|招聘已结束|已关闭|已过期/.test(s)) return true;
  const full = s.match(/(?:截止(?:日期|时间)?|截至|报名截止|申请截止|有效期至|有效至|结束(?:时间|日期)?|至)\s*[:：]?\s*(\d{4})[-/年.](\d{1,2})[-/月.](\d{1,2})/);
  if (full) {
    const end = new Date(Number(full[1]), Number(full[2]) - 1, Number(full[3]), 23, 59, 59).getTime();
    return end < Date.now();
  }
  const short = s.match(/(?:截止(?:日期|时间)?|截至|报名截止|申请截止|有效期至|有效至|结束(?:时间|日期)?)\s*[:：]?\s*(\d{1,2})月(\d{1,2})日/);
  if (short) {
    const now = new Date();
    let end = new Date(now.getFullYear(), Number(short[1]) - 1, Number(short[2]), 23, 59, 59).getTime();
    if (end < now.getTime() - 1000 * 60 * 60 * 24 * 180) end = new Date(now.getFullYear() + 1, Number(short[1]) - 1, Number(short[2]), 23, 59, 59).getTime();
    return end < now.getTime();
  }
  return false;
}

async function findPublicJd(body) {
  const query = [body.company, body.role, body.city, body.jobType, '招聘 JD'].filter(Boolean).join(' ');
  const raw = await searchGlobalQueued(query, 20);
  const items = (raw || []).map(normalizeGlobalItem).filter(Boolean)
    .filter(function (it) { return looksLikeJd(it, body.role, body.company); })
    .sort(function (a, b) { return jdScore(b, body.role, body.company) - jdScore(a, body.role, body.company); });

  if (!items.length) {
    return {
      mode: 'simulated',
      text: '',
      item: null,
      query: query,
      role: body.role,
      warning: '公开搜索里没有找到与「' + body.role + '」明确匹配的 JD，已改为模拟要求，不代表公司官方招聘要求。'
    };
  }
  const activeItems = items.filter(function (it) { return !jdIsExpired(it.content + '\n' + it.title); });
  if (!activeItems.length) {
    return {
      mode: 'simulated',
      text: '',
      item: items[0],
      query: query,
      role: body.role,
      expired: true,
      warning: '找到的公开 JD 已过截止日期，已改为模拟 JD，不代表公司官方招聘要求。'
    };
  }
  const item = activeItems[0];
  return {
    mode: 'web',
    text: item.content,
    item: item,
    query: query,
    role: body.role,
    expired: jdIsExpired(item.content + '\n' + item.title)
  };
}

function stripHtmlText(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function isSafePublicUrl(raw) {
  try {
    const u = new URL(String(raw || ''));
    if (!/^https?:$/.test(u.protocol)) return false;
    if (u.username || u.password) return false;
    const h = u.hostname.toLowerCase();
    if (h === 'localhost' || h === '0.0.0.0' || h === '::1' || h.endsWith('.local')) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return false;
    if (/^(fc|fd|fe80)/.test(h)) return false;
    return true;
  } catch (e) { return false; }
}

async function fetchJdUrl(raw) {
  if (!isSafePublicUrl(raw)) throw new Error('UNSAFE_URL');
  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, 10000);
  try {
    const r = await fetch(String(raw), {
      signal: ctl.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CareerOS/1.0)', 'Accept': 'text/html,text/plain' }
    });
    if (!r.ok) throw new Error('HTTP_' + r.status);
    const type = String(r.headers.get('content-type') || '');
    if (!/text\/html|text\/plain|application\/xhtml/i.test(type)) throw new Error('NOT_TEXT');
    let text = await r.text();
    if (text.length > 800000) text = text.slice(0, 800000);
    const clean = stripHtmlText(text).slice(0, 6500);
    if (clean.length < 80) throw new Error('EMPTY');
    return clean;
  } finally {
    clearTimeout(timer);
  }
}

function buildCompetitivenessPrompt(body, profile, jdMeta) {
  const modeLine = jdMeta.mode === 'simulated'
    ? '本次没有找到可用的真实 JD，以下要求由你按岗位常规要求模拟；必须在 summary 第一句明确写“模拟 JD，不代表公司官方招聘要求”。'
    : (jdMeta.mode === 'user'
      ? 'JD 来自用户自己粘贴的内容，按用户提供处理。'
      : 'JD 来自公开网页搜索，来源见字段；不要把公开搜索结果说成公司官方文件。');
  const jdText = jdMeta.text ? jdMeta.text.slice(0, 6000) : '（没有真实 JD，请按岗位常规要求模拟）';
  return [
    '你是求职竞争力分析顾问。只输出严格 JSON，不加代码块、不加解释。',
    '',
    '【候选人资料】',
    profile.slice(0, 6500) || '（暂无已读取资料）',
    '',
    '【目标岗位】',
    '岗位：' + body.role,
    '公司：' + body.company,
    '城市：' + body.city,
    '求职类型：' + body.jobType,
    '',
    '【JD 来源说明】',
    modeLine,
    jdMeta.sourceTitle ? ('JD 标题：' + jdMeta.sourceTitle) : '',
    jdMeta.sourceUrl ? ('JD 链接：' + jdMeta.sourceUrl) : '',
    '',
    '【JD 正文】',
    jdText,
    '',
    '【分析规则】',
    '1. 竞争力 = 候选人已有证据与 JD 要求的匹配度，不是录取概率；不要写“Offer 概率”“录取率”。',
    '2. 只能使用候选人资料里真实出现过的经历、项目、技能和成果；资料没有的，写“资料中未体现”，绝不能编造。',
    '3. 区分硬性门槛（学历/专业/年限/地点/必须技能）和加分项；硬门槛不满足要单独指出。',
    '4. 每个维度都要给出 evidence（引用资料原文或说明缺失），不能只给分数。',
    '5. 建议必须具体到可验收的交付物，不要写“提升沟通能力”这种空话。',
    '6. 如果 JD 是模拟的，summary 和 verdict 都要让用户一眼看出，不要把模拟要求当成官方要求。',
    '7. 只能围绕【目标岗位】分析；如果 JD 标题或正文明显属于另一个岗位，不要把它当成目标岗位的 JD，要在 summary 里明确指出“JD 与目标岗位不匹配”。',
    '',
    '【输出 JSON】',
    '{',
    '  "verdict":"现在可投|边缘可投|暂不建议投",',
    '  "readiness":1到5的整数,',
    '  "summary":"100-140字，说明最关键的匹配点和最大风险",',
    '  "jdSummary":["4-6条 JD 核心要求，每条不超过30字"],',
    '  "dimensions":[',
    '    {"name":"硬性门槛","score":1到5,"status":"strong|partial|gap","evidence":"资料原文或资料中未体现，40字内","gap":"差距说明，40字内"},',
    '    {"name":"核心能力证据","score":1到5,"status":"strong|partial|gap","evidence":"40字内","gap":"40字内"},',
    '    {"name":"经历相关度","score":1到5,"status":"strong|partial|gap","evidence":"40字内","gap":"40字内"},',
    '    {"name":"成果量化","score":1到5,"status":"strong|partial|gap","evidence":"40字内","gap":"40字内"},',
    '    {"name":"公司/行业理解","score":1到5,"status":"strong|partial|gap","evidence":"40字内","gap":"40字内"}',
    '  ],',
    '  "gaps":[',
    '    {"title":"最该补的能力，20字内","severity":"high|medium|low","why":"为什么卡这里，40字内","action":"具体动作，40字内","deliverable":"可验收产出，30字内"}',
    '  ],',
    '  "plan":[',
    '    {"period":"30天","items":["2条具体动作，每条25字内"]},',
    '    {"period":"60天","items":["2条具体动作，每条25字内"]},',
    '    {"period":"90天","items":["2条具体动作，每条25字内"]}',
    '  ],',
    '  "resumeAdvice":["2条简历修改建议，每条40字内"],',
    '  "portfolioAdvice":["2条作品集修改建议，每条40字内"],',
    '  "interviewRisks":["3个最可能被追问的风险问题，每条40字内"]',
    '}',
    '',
    'dimensions 必须恰好 5 项，顺序固定；gaps 必须 3 项，按严重程度排序；全部中文。'
  ].filter(Boolean).join('\n');
}

function aiJsonContent(json) {
  const ch = json && json.choices && json.choices[0];
  let t = ch && ch.message && ch.message.content;
  if (Array.isArray(t)) t = t.map(function (p) { return typeof p === 'string' ? p : (p && p.text) || ''; }).join('');
  t = String(t || '').replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();
  if (!t) throw new Error('EMPTY');
  try { return JSON.parse(t); } catch (e) {
    const s = t.indexOf('{'); const e2 = t.lastIndexOf('}');
    if (s > -1 && e2 > s) { try { return JSON.parse(t.slice(s, e2 + 1)); } catch (e3) {} }
  }
  throw new Error('NOT_JSON');
}

function normalizeCompetitivenessReport(data) {
  if (!data || typeof data !== 'object') throw new Error('AI 返回结构不对');
  const readiness = Math.max(1, Math.min(5, parseInt(data.readiness, 10) || 3));
  let verdict = String(data.verdict || '').trim();
  if (!/现在可投|边缘可投|暂不建议投/.test(verdict)) {
    verdict = readiness >= 4 ? '现在可投' : (readiness >= 3 ? '边缘可投' : '暂不建议投');
  }
  const dims = (Array.isArray(data.dimensions) ? data.dimensions : []).slice(0, 5).map(function (d) {
    const score = Math.max(1, Math.min(5, parseInt(d && d.score, 10) || 1));
    const status = ['strong', 'partial', 'gap'].indexOf(d && d.status) > -1 ? d.status : (score >= 4 ? 'strong' : (score >= 3 ? 'partial' : 'gap'));
    return {
      name: String((d && d.name) || '维度').slice(0, 20),
      score: score,
      status: status,
      evidence: String((d && d.evidence) || '资料中未体现').slice(0, 180),
      gap: String((d && d.gap) || '暂无').slice(0, 120)
    };
  });
  if (dims.length < 3) throw new Error('AI 没有给出足够的维度');
  const gaps = (Array.isArray(data.gaps) ? data.gaps : []).slice(0, 3).map(function (g) {
    return {
      title: String((g && g.title) || '待补能力').slice(0, 30),
      severity: ['high', 'medium', 'low'].indexOf(g && g.severity) > -1 ? g.severity : 'medium',
      why: String((g && g.why) || '').slice(0, 120),
      action: String((g && g.action) || '').slice(0, 120),
      deliverable: String((g && g.deliverable) || '').slice(0, 90)
    };
  });
  while (gaps.length < 3) gaps.push({ title: '补充更多相关经历', severity: 'medium', why: '当前资料不足以支撑判断', action: '补 1 个与 JD 直接相关的项目或实践', deliverable: '可展示的项目页面' });

  let plan = [];
  if (Array.isArray(data.plan)) {
    plan = data.plan.slice(0, 3).map(function (p) {
      return {
        period: String((p && p.period) || '').slice(0, 10),
        items: (Array.isArray(p && p.items) ? p.items : []).slice(0, 3).map(function (x) { return String(x).slice(0, 80); }).filter(Boolean)
      };
    }).filter(function (p) { return p.items.length; });
  } else if (data.plan && typeof data.plan === 'object') {
    ['30天', '60天', '90天'].forEach(function (k) {
      const v = data.plan[k] || data.plan[k.replace('天', '')] || [];
      plan.push({ period: k, items: (Array.isArray(v) ? v : [v]).slice(0, 3).map(function (x) { return String(x).slice(0, 80); }).filter(Boolean) });
    });
  }
  if (!plan.length) plan = [{ period: '30天', items: ['按最高优先级缺口补 1 个可验收产出'] }];

  const list = function (v, n, len) {
    return (Array.isArray(v) ? v : []).slice(0, n).map(function (x) { return String(x).slice(0, len); }).filter(Boolean);
  };
  let jdSummary = list(data.jdSummary, 6, 50);
  if (jdSummary.length < 3) {
    const rawSummary = (Array.isArray(data.jdSummary) ? data.jdSummary.join('；') : String(data.jdSummary || ''));
    const split = rawSummary.split(/[；;。]/).map(function (x) { return String(x).trim(); }).filter(function (x) { return x.length >= 4; });
    if (split.length > jdSummary.length) jdSummary = split.slice(0, 6).map(function (x) { return x.slice(0, 50); });
  }
  return {
    verdict: verdict.slice(0, 20),
    readiness: readiness,
    summary: String(data.summary || '').slice(0, 400),
    jdSummary: jdSummary,
    dimensions: dims,
    gaps: gaps,
    plan: plan,
    resumeAdvice: list(data.resumeAdvice, 4, 100),
    portfolioAdvice: list(data.portfolioAdvice, 4, 100),
    interviewRisks: list(data.interviewRisks, 4, 100)
  };
}

async function callCompetitivenessModel(prompt) {
  let lastErr = null;
  const compact = prompt + '\n\n【重试要求】上一次输出没有通过 JSON 校验。现在请压缩到最简并只输出完整 JSON：summary 60字内；jdSummary 3 条；五个维度的 evidence 和 gap 各 20字内；gaps 的 why/action/deliverable 各 20字内；plan 每档 1 条；三类建议各 2 条。不要省略任何必填字段，不要在 JSON 前后加文字。';
  for (let i = 0; i < AI_ANALYZE_MODELS.length + 1; i++) {
    const model = AI_ANALYZE_MODELS[i % AI_ANALYZE_MODELS.length];
    const retry = i >= AI_ANALYZE_MODELS.length;
    try {
      const json = await httpsPostJson(ZHIPU_URL, { 'Authorization': 'Bearer ' + ZHIPU_KEY }, {
        model: model,
        messages: [
          { role: 'system', content: '你只输出严格的 JSON，不加代码块、不加解释。' },
          { role: 'user', content: retry ? compact : prompt }
        ],
        temperature: retry ? 0.2 : 0.4,
        max_tokens: retry ? 2600 : 3600,
        response_format: { type: 'json_object' }
      }, 65000);
      if (json && json.error) throw new Error('ZHIPU_' + model + '_' + (json.error.code || '') + ' ' + (json.error.message || ''));
      return { report: normalizeCompetitivenessReport(aiJsonContent(json)), model: model };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('AI_FAILED');
}

function zhihuPostScore(it, company, role, gaps) {
  const title = String(it.Title || '');
  const content = String(it.ContentText || '');
  const text = title + ' ' + content;
  let score = Math.min(qualityScore(it), 500) / 10;
  const core = jobCoreRole(role);
  if (company && text.indexOf(company) >= 0) score += 18;
  if (core && text.indexOf(core) >= 0) score += 14;
  if (/面经|面试|笔试|offer|秋招|实习|求职|复盘|经验/i.test(text)) score += 10;
  (gaps || []).forEach(function (g) {
    const key = jobCoreRole(g.title);
    if (key && text.indexOf(key) >= 0) score += 7;
  });
  if (content.length < 40) score -= 12;
  return score;
}

async function searchCompetitivenessPosts(company, role, gaps) {
  if (!ACCESS_SECRET) return { items: [], note: '服务端没有配置知乎密钥，暂时不能加载帖子。' };
  const gapTitle = gaps && gaps[0] ? gaps[0].title : '';
  const queries = [
    company + ' ' + role + ' 面经',
    role + ' ' + (gapTitle || '能力提升') + ' 怎么补',
    company + ' ' + role + ' 工作体验'
  ].filter(function (q) { return q.trim(); });

  const batches = await runLimited(queries.map(function (q) {
    return function () {
      return searchZhihuQueued(q, 8).then(function (v) { return { ok: true, list: v || [] }; }).catch(function (e) { return { ok: false, error: e }; });
    };
  }), 2);

  const seen = new Set();
  const raw = [];
  batches.forEach(function (b) {
    if (!b || !b.ok) return;
    (b.list || []).forEach(function (it) {
      if (!it || !it.Url || seen.has(it.Url)) return;
      if (!/zhihu\.com/i.test(it.Url)) return;
      seen.add(it.Url);
      raw.push(it);
    });
  });

  if (!raw.length) return { items: [], note: '没有找到足够相关的知乎讨论，不展示无关内容凑数。' };

  const picked = raw
    .filter(function (it) {
      const text = String(it.Title || '') + '\n' + String(it.ContentText || '');
      if (String(it.ContentText || '').length < 80) return false;
      const core = jobCoreRole(role);
      const hasCompany = !!company && text.indexOf(company) >= 0;
      const hasRole = !!core && text.indexOf(core) >= 0;
      const hasGap = (gaps || []).some(function (g) {
        const key = String((g && g.title) || '').replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '').slice(0, 6);
        return key && text.indexOf(key) >= 0;
      });
      const jobIntent = /(面经|面试|笔试|offer|秋招|春招|实习|求职|招聘|岗位|简历|作品集|能力提升)/i.test(text);
      return jobIntent && (hasCompany || (hasRole && /(面经|面试|求职|offer|秋招|春招|实习)/i.test(text)) || hasGap);
    })
    .map(function (it) { return { it: it, score: zhihuPostScore(it, company, role, gaps) }; })
    .filter(function (x) { return x.score > 0; })
    .sort(function (a, b) { return b.score - a.score; })
    .slice(0, 8)
    .map(function (x) {
      const it = x.it;
      let publishedAt = '';
      if (it.EditTime) { try { publishedAt = new Date(Number(it.EditTime) * 1000).toISOString(); } catch (e) {} }
      return {
        title: String(it.Title || '').replace(/\s*-\s*知乎\s*$/, '').slice(0, 120),
        author: it.AuthorName || '知乎用户',
        publishedAt: publishedAt,
        excerpt: String(it.ContentText || '').replace(/\s+/g, ' ').slice(0, 160),
        // 知乎接口只返回内容摘要；详情页展示接口给到的全部节选，不再二次截断
        content: normalizeText(it.ContentText),
        votes: Number(it.VoteUpCount || 0),
        comments: Number(it.CommentCount || 0),
        url: it.Url
      };
    });

  if (!picked.length) return { items: [], note: '没有找到足够相关的知乎讨论，不展示无关内容凑数。' };
  return { items: picked, note: picked.length < 5 ? '相关讨论不多，只展示找到的高相关帖子。' : '' };
}

async function handleCompetitiveness(req, res) {
  if (!ZHIPU_KEY) return sendJson(res, 503, { ok: false, error: 'NO_AI_KEY', message: '服务端没有配置智谱密钥' });

  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch (e) { return sendJson(res, 400, { ok: false, error: 'BAD_JSON', message: '请求内容不是合法 JSON' }); }

  const role = String(body && body.role || '').trim().slice(0, 80);
  const company = String(body && body.company || '').trim().slice(0, 70);
  const city = String(body && body.city || '').trim().slice(0, 40);
  const jobType = String(body && body.jobType || '').trim().slice(0, 20);
  if (!role || !company || !city || !jobType) {
    return sendJson(res, 400, { ok: false, error: 'BAD_REQUEST', message: '岗位、公司、城市、求职类型都必须填写' });
  }
  if (['实习', '秋招', '春招', '社招'].indexOf(jobType) < 0) {
    return sendJson(res, 400, { ok: false, error: 'BAD_JOB_TYPE', message: '求职类型不合法' });
  }

  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString();
  if (simpleRateLimited(COMP_RATE_HITS, ip, COMP_RATE_LIMIT)) {
    return sendJson(res, 429, { ok: false, error: 'RATE_LIMIT', message: '竞争力分析请求太频繁，歇一分钟再试' });
  }

  const jdRaw = String(body.jdText || '').trim();
  const jdUrl = String(body.jdUrl || '').trim();
  const jdRole = String(body.jdRole || '').trim().slice(0, 80);
  if (jdRaw.length >= 20 && jdRole && jdRole !== role) {
    return sendJson(res, 400, {
      ok: false,
      error: 'JD_ROLE_MISMATCH',
      message: '这段 JD 属于「' + jdRole + '」，与当前目标岗位「' + role + '」不一致；请重新粘贴 JD 或切回对应岗位。'
    });
  }
  const profile = String(body.profile || '').trim();
  if (!profile) return sendJson(res, 400, { ok: false, error: 'NO_PROFILE', message: '还没有读到简历/作品集/技能资料，先去准备页补充后再分析' });

  let jdMeta;
  let jdWarning = '';
  if (jdRaw.length >= 20) {
    jdMeta = { mode: 'user', text: jdRaw.slice(0, 6500), item: null, sourceTitle: '用户粘贴的 JD', sourceUrl: '', expired: jdIsExpired(jdRaw), warning: '' };
  } else {
    if (jdUrl) {
      try {
        const fetched = await fetchJdUrl(jdUrl);
        jdMeta = { mode: 'user', text: fetched, item: null, sourceTitle: '用户提供的 JD 链接', sourceUrl: jdUrl, expired: jdIsExpired(fetched), warning: '' };
      } catch (e) {
        jdWarning = '你给的 JD 链接没有读到（可能需要登录或反爬），已改为公开搜索。';
      }
    }
    if (!jdMeta) {
      let found = null;
      try { found = await findPublicJd(body); } catch (e) { jdWarning = (jdWarning ? jdWarning + ' ' : '') + '公开 JD 搜索暂时失败，已使用模拟 JD。'; }
      if (found && found.mode === 'web' && found.text) {
        jdMeta = {
          mode: 'web',
          text: found.text,
          item: found.item,
          sourceTitle: found.item.title,
          sourceUrl: found.item.url,
          publishedAt: found.item.publishedAt,
          expired: !!found.expired,
          warning: found.expired ? '这条公开 JD 已过截止日期或显示已下线，只能作为历史参考。' : ''
        };
      } else {
        jdMeta = { mode: 'simulated', text: '', item: null, sourceTitle: '', sourceUrl: '', expired: false, warning: (found && found.warning) || '未找到公开 JD，以下为模拟要求，不代表公司官方招聘要求。' };
      }
    }
  }

  const prompt = buildCompetitivenessPrompt({ role: role, company: company, city: city, jobType: jobType }, profile, jdMeta);
  let ai;
  try { ai = await callCompetitivenessModel(prompt); }
  catch (e) {
    const msg = e.message === 'NOT_JSON' ? 'AI 返回的格式不对，请重试' : (e.message || 'AI 分析失败');
    return sendJson(res, 502, { ok: false, error: 'AI_FAILED', message: msg });
  }

  const report = ai.report;
  if (jdMeta.mode === 'simulated' && report.summary && !/模拟/.test(report.summary)) {
    report.summary = '模拟 JD，不代表公司官方招聘要求。' + report.summary;
  }

  let posts = { items: [], note: '' };
  try { posts = await searchCompetitivenessPosts(company, role, report.gaps); }
  catch (e) { posts = { items: [], note: '知乎帖子暂时没有加载出来，报告不受影响。' }; }

  const data = {
    role: role,
    company: company,
    city: city,
    jobType: jobType,
    jd: {
      mode: jdMeta.mode,
      label: jdMeta.mode === 'simulated' ? '模拟 JD' : (jdMeta.mode === 'user' ? '用户提供' : '公开 JD'),
      sourceTitle: jdMeta.sourceTitle || '',
      sourceUrl: jdMeta.sourceUrl || '',
      publishedAt: jdMeta.publishedAt || '',
      expired: !!jdMeta.expired,
      warning: jdWarning || jdMeta.warning || '',
      text: jdMeta.text ? jdMeta.text.slice(0, 2500) : ''
    },
    report: report,
    posts: posts.items,
    postsNote: posts.note || '',
    model: ai.model,
    retrievedAt: new Date().toISOString()
  };

  const key = 'comp|' + crypto.createHash('sha1').update(role + '|' + company + '|' + city + '|' + jobType + '|' + (jdMeta.text || '') + '|' + profile).digest('hex');
  CACHE.set(key, { at: Date.now(), data: data });
  sendJson(res, 200, { ok: true, data: data });
}

/* ────── 访问门（P0-2） ────── */
function isLoopbackRequest(req) {
  const isLoop = function (ip) { return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1'; };
  const socketIp = String(req.socket && req.socket.remoteAddress || '');
  /* 经过 Nginx 反代时，socket 一定是本机；此时必须看 Nginx 写入的真实客户端 IP，
     否则公网请求会被误判为本机访问（demo 入口、登录门都会失效） */
  if (isLoop(socketIp)) {
    const realIp = String(req.headers['x-real-ip'] || '').trim();
    if (realIp) return isLoop(realIp);
    const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (xff) return isLoop(xff);
  }
  return isLoop(socketIp);
}

function timingSafeTextEqual(a, b) {
  const left = Buffer.from(String(a || ''), 'utf8');
  const right = Buffer.from(String(b || ''), 'utf8');
  if (!left.length || left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function isAccessAuthorized(req) {
  const header = String(req.headers.authorization || '');
  if (!/^Basic\s+/i.test(header)) return false;
  let decoded = '';
  try { decoded = Buffer.from(header.replace(/^Basic\s+/i, '').trim(), 'base64').toString('utf8'); }
  catch (e) { return false; }
  const colon = decoded.indexOf(':');
  if (colon < 0) return false;
  const user = decoded.slice(0, colon);
  const pass = decoded.slice(colon + 1);
  return timingSafeTextEqual(user, ACCESS_GATE_USER) && timingSafeTextEqual(pass, ACCESS_GATE_PASS);
}

function denyAccess(res) {
  res.writeHead(401, {
    'WWW-Authenticate': 'Basic realm="Career OS Admin", charset="UTF-8"',
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end('Authentication required');
}

/* 只保护作者后台和留言查看接口；普通页面直接公网可访 */
const PROTECTED_PATHS = new Set([
  '/feedback-admin.html',
  '/api/feedback/list'
]);

function isProtectedPath(pathname) {
  return PROTECTED_PATHS.has(pathname);
}

/* P0-3 演示入口：demo=1 / mode=demo 只允许本机；judge=<口令> 允许公网（口令匹配时） */
function isDemoRequest(urlObj) {
  const mode = String(urlObj.searchParams.get('mode') || '').toLowerCase();
  if (urlObj.searchParams.get('demo') === '1' || mode === 'demo') return true;
  const judge = String(urlObj.searchParams.get('judge') || '').trim();
  if (!judge) return false;
  if (judge === '1') return true;
  return true; /* 任何 judge=xxx 都视为演示请求，公网必须口令正确才放行 */
}

function isDemoJudgeAllowed(urlObj) {
  const judge = String(urlObj.searchParams.get('judge') || '').trim();
  if (!judge || judge === '1') return false;
  if (!DEMO_JUDGE_TOKEN) return false;
  return timingSafeTextEqual(judge, DEMO_JUDGE_TOKEN);
}

function denyDemo(res) {
  res.writeHead(403, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end('<!doctype html><meta charset="utf-8"><title>需要演示口令</title>'
    + '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Noto Sans SC\',sans-serif;max-width:520px;margin:12vh auto;padding:0 24px;color:#0F172A;line-height:1.75">'
    + '<div style="font-size:calc(13px * var(--cos-fs,1));letter-spacing:.12em;color:#0F766E;font-weight:700">CAREER OS</div>'
    + '<h1 style="font-size:calc(22px * var(--cos-fs,1));margin:10px 0 6px">这是竞赛演示入口</h1>'
    + '<p style="color:#475569;font-size:calc(14px * var(--cos-fs,1))">演示模式需要作者提供的专属链接，普通访问请回到首页。</p>'
    + '<p style="margin-top:22px"><a href="/index.html" style="display:inline-block;padding:9px 16px;border-radius:999px;background:#0F766E;color:#fff;text-decoration:none;font-size:calc(14px * var(--cos-fs,1))">返回首页</a></p>'
    + '</div>');
}

/* ────── 服务器主体 ────── */
const server = http.createServer(function (req, res) {
  res._req = req;
  const urlObj = new URL(req.url, 'http://localhost');

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(undefined, req));
    res.end();
    return;
  }

  if (urlObj.pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, secret_configured: !!ACCESS_SECRET, cache_entries: CACHE.size, zhihu_oauth: ZHIHU_OAUTH.configured });
  }

  /* 知乎 OAuth 登录：状态 / 跳转 / 回调 / 当前身份 / 退出（未配置时各自返回 503 或未登录） */
  if (urlObj.pathname === '/api/oauth/zhihu/status') {
    return ZHIHU_OAUTH.handleStatus(req, res, sendJson);
  }
  if (urlObj.pathname === '/api/oauth/zhihu/start') {
    return ZHIHU_OAUTH.handleStart(req, res, urlObj);
  }
  if (urlObj.pathname === '/api/oauth/zhihu/callback') {
    return ZHIHU_OAUTH.handleCallback(req, res, sendJson);
  }
  if (urlObj.pathname === '/api/oauth/zhihu/me') {
    return ZHIHU_OAUTH.handleMe(req, res, sendJson);
  }
  if (urlObj.pathname === '/api/oauth/zhihu/logout') {
    return ZHIHU_OAUTH.handleLogout(req, res, sendJson);
  }

  /* 只保护作者后台；普通页面直接公网可访 */
  if (!isLoopbackRequest(req) && isProtectedPath(urlObj.pathname)) {
    if (!ACCESS_GATE_PASS) {
      return sendJson(res, 503, { ok: false, error: 'ACCESS_GATE_NOT_CONFIGURED', message: '服务端未配置 ACCESS_PASSCODE，已拒绝后台访问' });
    }
    if (!isAccessAuthorized(req)) {
      return denyAccess(res);
    }
  }

  /* 演示入口已公开：demo=1 / mode=demo / judge=xxx 任何人可进，数据走 cosdemo:: 独立命名空间 */

  if (urlObj.pathname === '/api/zhihu/experiences') {
    handleExperiences(res, urlObj);
    return;
  }

  if (urlObj.pathname === '/api/zhihu/community') {
    handleCommunity(res, urlObj);
    return;
  }

  if (urlObj.pathname === '/api/zhihu/contrast') {
    handleContrast(req, res, urlObj);
    return;
  }

  if (urlObj.pathname === '/api/zhihu/goal-tips') {
    handleGoalTips(res, urlObj);
    return;
  }

  if (urlObj.pathname === '/api/web/search') {
    handleWebSearch(req, res, urlObj);
    return;
  }

  if (urlObj.pathname === '/api/ai/competitiveness') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handleCompetitiveness(req, res);
    return;
  }

  if (urlObj.pathname === '/api/ai/chat') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handleAiChat(req, res);
    return;
  }

  if (urlObj.pathname === '/api/ai/usage') {
    handleAiUsage(res);
    return;
  }

  if (urlObj.pathname === '/api/ai/analyze') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handleAiAnalyze(req, res);
    return;
  }

  if (urlObj.pathname === '/api/ai/analyze/stream') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handleAiAnalyzeStream(req, res);
    return;
  }

  if (urlObj.pathname === '/api/ai/goal-plan') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handleAiGoalPlan(req, res);
    return;
  }

  if (urlObj.pathname === '/api/ai/daily-plan') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handleAiDailyPlan(req, res);
    return;
  }

  if (urlObj.pathname === '/api/ocr') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handleOcr(req, res);
    return;
  }

  if (urlObj.pathname === '/api/pdf-deep-parse') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handlePdfDeepParse(req, res);
    return;
  }

  if (urlObj.pathname === '/api/pdf-deep-quota') {
    return sendJson(res, 200, { ok: true, quota: pdfQuotaSnapshot() });
  }

  if (urlObj.pathname === '/api/parse-file') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handleParseFile(req, res);
    return;
  }

  if (urlObj.pathname === '/api/feedback') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: '只接受 POST' });
    handleFeedbackPost(req, res);
    return;
  }

  if (urlObj.pathname === '/api/feedback/list') {
    handleFeedbackList(res, urlObj);
    return;
  }

  serveStatic(res, urlObj.pathname);
});

function listen(port, tries) {
  server.once('error', function (err) {
    if (err.code === 'EADDRINUSE' && tries > 0) {
      console.log('端口 ' + port + ' 被占用，换 ' + (port + 1) + ' 试试');
      listen(port + 1, tries - 1);
    } else {
      console.error('启动失败：' + err.message);
    }
  });
  server.listen(port, '0.0.0.0', function () {
    console.log('');
    console.log('Career OS 已启动');
    console.log('   浏览器打开： http://localhost:' + port + '/index.html');
    console.log('   接口自检：   http://localhost:' + port + '/api/health');
    console.log('   密钥状态：   ' + (ACCESS_SECRET ? '已配置' : '未配置（接口会返回提示）'));
    console.log('   按 Ctrl+C 停止');
    console.log('');
  });
}

listen(PREFERRED_PORT, 5);
