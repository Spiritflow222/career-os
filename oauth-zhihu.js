/* ============================================================
   oauth-zhihu.js | 知乎 OAuth 2.0 登录（授权码 + PKCE）
   ------------------------------------------------------------
   设计原则：
   1. 只在服务端持有 Client Secret；前端永远拿不到。
   2. 未配置时全部接口返回 503，登录页继续显示「待配置」，
      邮箱登录 / 游客 / 演示账号完全不受影响。
   3. 不引入数据库：OAuth 只做「身份识别」，回调后把知乎身份
      交给前端，由前端建立本地账号 user:zh_xxx，数据仍存浏览器。
   4. 端点全部来自环境变量，知乎开放平台给什么填什么，不用改代码。

   需要的环境变量（.env）：
     ZHIHU_OAUTH_CLIENT_ID        App ID
     ZHIHU_OAUTH_CLIENT_SECRET    OAuth App Key（绝不外泄）
     ZHIHU_OAUTH_AUTHORIZE_URL    授权页地址
     ZHIHU_OAUTH_TOKEN_URL        token 交换地址
     ZHIHU_OAUTH_USERINFO_URL     用户信息地址
     ZHIHU_OAUTH_REDIRECT_URI     回调地址（必须与后台登记完全一致）
     ZHIHU_OAUTH_SCOPE            可选，空格分隔
     OAUTH_SESSION_SECRET         可选，签名密钥；缺省用 Client Secret 派生
   ============================================================ */

'use strict';

const crypto = require('crypto');
const https = require('https');
const http = require('http');

const COOKIE_STATE = 'cos_zh_state';
const COOKIE_USER = 'cos_zh_user';
const STATE_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 3600 * 1000;

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(str) {
  str = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return Buffer.from(str, 'base64');
}

function createZhihuOAuth(env) {
  const CLIENT_ID = String(env.ZHIHU_OAUTH_CLIENT_ID || '').trim();
  const CLIENT_SECRET = String(env.ZHIHU_OAUTH_CLIENT_SECRET || '').trim();
  const AUTHORIZE_URL = String(env.ZHIHU_OAUTH_AUTHORIZE_URL || '').trim();
  const TOKEN_URL = String(env.ZHIHU_OAUTH_TOKEN_URL || '').trim();
  const USERINFO_URL = String(env.ZHIHU_OAUTH_USERINFO_URL || '').trim();
  const REDIRECT_URI = String(env.ZHIHU_OAUTH_REDIRECT_URI || '').trim();
  const SCOPE = String(env.ZHIHU_OAUTH_SCOPE || '').trim();
  const SIGN_KEY = String(env.OAUTH_SESSION_SECRET || CLIENT_SECRET || env.ZHIHU_ACCESS_SECRET || '').trim();

  const configured = !!(CLIENT_ID && CLIENT_SECRET && AUTHORIZE_URL && TOKEN_URL && REDIRECT_URI);

  function sign(payload) {
    const body = b64url(JSON.stringify(payload));
    const mac = b64url(crypto.createHmac('sha256', SIGN_KEY).update(body).digest());
    return body + '.' + mac;
  }
  function unsign(token) {
    if (!token || !SIGN_KEY) return null;
    const idx = token.lastIndexOf('.');
    if (idx <= 0) return null;
    const body = token.slice(0, idx);
    const mac = token.slice(idx + 1);
    const expect = b64url(crypto.createHmac('sha256', SIGN_KEY).update(body).digest());
    const a = Buffer.from(mac);
    const b = Buffer.from(expect);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
      const data = JSON.parse(fromB64url(body).toString('utf8'));
      if (!data || !data.exp || Date.now() > data.exp) return null;
      return data;
    } catch (e) { return null; }
  }

  function parseCookies(req) {
    const out = {};
    const raw = req.headers.cookie || '';
    raw.split(';').forEach(function (part) {
      const i = part.indexOf('=');
      if (i < 0) return;
      out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
    });
    return out;
  }
  function cookie(name, value, maxAgeSec, req) {
    const secure = isHttps(req) ? '; Secure' : '';
    return name + '=' + encodeURIComponent(value) + '; Path=/; HttpOnly; SameSite=Lax' + secure + '; Max-Age=' + maxAgeSec;
  }
  function isHttps(req) {
    if (req.socket && req.socket.encrypted) return true;
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    return proto === 'https';
  }

  function requestJson(method, target, headers, body) {
    return new Promise(function (resolve, reject) {
      let url;
      try { url = new URL(target); } catch (e) { return reject(new Error('BAD_URL: ' + target)); }
      const lib = url.protocol === 'http:' ? http : https;
      const payload = body ? Buffer.from(body) : null;
      const opts = {
        method: method,
        hostname: url.hostname,
        port: url.port || (url.protocol === 'http:' ? 80 : 443),
        path: url.pathname + url.search,
        headers: Object.assign({ Accept: 'application/json' }, headers || {})
      };
      if (payload) opts.headers['Content-Length'] = payload.length;
      const r = lib.request(opts, function (res) {
        let buf = '';
        res.setEncoding('utf8');
        res.on('data', function (c) { buf += c; });
        res.on('end', function () {
          let json = null;
          try { json = JSON.parse(buf); } catch (e) {}
          resolve({ status: res.statusCode, json: json, text: buf });
        });
      });
      r.on('error', reject);
      r.setTimeout(15000, function () { r.destroy(new Error('TIMEOUT')); });
      if (payload) r.write(payload);
      r.end();
    });
  }

  function pick(obj, names) {
    for (let i = 0; i < names.length; i++) {
      const k = names[i];
      if (obj && obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
    }
    const bags = [obj && obj.data, obj && obj.user, obj && obj.result, obj && obj.data && obj.data.user];
    for (let j = 0; j < bags.length; j++) {
      const bag = bags[j];
      if (!bag || typeof bag !== 'object') continue;
      for (let i = 0; i < names.length; i++) {
        const k = names[i];
        if (bag[k] !== undefined && bag[k] !== null && bag[k] !== '') return bag[k];
      }
    }
    return '';
  }

  function statusPayload() {
    return {
      ok: true,
      configured: configured,
      provider: 'zhihu',
      redirect_uri: REDIRECT_URI || null,
      missing: [
        ['ZHIHU_OAUTH_CLIENT_ID', CLIENT_ID],
        ['ZHIHU_OAUTH_CLIENT_SECRET', CLIENT_SECRET],
        ['ZHIHU_OAUTH_AUTHORIZE_URL', AUTHORIZE_URL],
        ['ZHIHU_OAUTH_TOKEN_URL', TOKEN_URL],
        ['ZHIHU_OAUTH_REDIRECT_URI', REDIRECT_URI]
      ].filter(function (p) { return !p[1]; }).map(function (p) { return p[0]; })
    };
  }

  function handleStatus(req, res, sendJson) {
    sendJson(res, 200, statusPayload());
  }

  function handleStart(req, res, urlObj) {
    if (!configured) {
      return sendJson(res, 503, { ok: false, error: 'OAUTH_NOT_CONFIGURED', message: '知乎 OAuth 还没配置', missing: statusPayload().missing });
    }
    const state = b64url(crypto.randomBytes(16));
    const verifier = b64url(crypto.randomBytes(32));
    const challenge = b64url(crypto.createHash('sha256').update(verifier).digest());
    const next = String(urlObj.searchParams.get('next') || '').slice(0, 200);

    const payload = sign({ s: state, v: verifier, n: next, exp: Date.now() + STATE_TTL_MS });
    const auth = new URL(AUTHORIZE_URL);
    auth.searchParams.set('response_type', 'code');
    auth.searchParams.set('client_id', CLIENT_ID);
    auth.searchParams.set('redirect_uri', REDIRECT_URI);
    auth.searchParams.set('state', state);
    auth.searchParams.set('code_challenge', challenge);
    auth.searchParams.set('code_challenge_method', 'S256');
    if (SCOPE) auth.searchParams.set('scope', SCOPE);

    res.writeHead(302, {
      Location: auth.toString(),
      'Set-Cookie': cookie(COOKIE_STATE, payload, 600, req),
      'Cache-Control': 'no-store'
    });
    res.end();
  }

  async function handleCallback(req, res, sendJson) {
    if (!configured) {
      return sendJson(res, 503, { ok: false, error: 'OAUTH_NOT_CONFIGURED' });
    }
    const urlObj = new URL(req.url, 'http://localhost');
    const code = String(urlObj.searchParams.get('code') || '');
    const state = String(urlObj.searchParams.get('state') || '');
    const err = String(urlObj.searchParams.get('error') || '');
    const cookies = parseCookies(req);
    const savedRaw = cookies[COOKIE_STATE];
    const saved = unsign(savedRaw);
    const fail = function (reason, detail) {
      const to = '/oauth-callback.html?status=fail&reason=' + encodeURIComponent(reason) + (detail ? '&detail=' + encodeURIComponent(String(detail).slice(0, 160)) : '');
      res.writeHead(302, { Location: to, 'Set-Cookie': cookie(COOKIE_STATE, '', 0, req), 'Cache-Control': 'no-store' });
      res.end();
    };

    if (err) return fail('denied', err);
    if (!code) return fail('no_code');
    if (!saved || !state || saved.s !== state) return fail('bad_state');

    try {
      const form = new URLSearchParams();
      form.set('grant_type', 'authorization_code');
      form.set('code', code);
      form.set('redirect_uri', REDIRECT_URI);
      form.set('client_id', CLIENT_ID);
      form.set('code_verifier', saved.v);
      form.set('client_secret', CLIENT_SECRET);
      let tok = await requestJson('POST', TOKEN_URL, { 'Content-Type': 'application/x-www-form-urlencoded' }, form.toString());

      /* 有些平台要求 Basic 认证而不是表单里的 client_secret，失败即换一种再来一次 */
      if (tok.status >= 400 || !tok.json || !(tok.json.access_token || tok.json.data && tok.json.data.access_token)) {
        const basic = Buffer.from(CLIENT_ID + ':' + CLIENT_SECRET).toString('base64');
        const form2 = new URLSearchParams();
        form2.set('grant_type', 'authorization_code');
        form2.set('code', code);
        form2.set('redirect_uri', REDIRECT_URI);
        form2.set('client_id', CLIENT_ID);
        form2.set('code_verifier', saved.v);
        const retry = await requestJson('POST', TOKEN_URL, {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: 'Basic ' + basic
        }, form2.toString());
        if (retry.json && (retry.json.access_token || retry.json.data && retry.json.data.access_token)) tok = retry;
      }

      const accessToken = String(pick(tok.json || {}, ['access_token']) || '');
      if (!accessToken) return fail('token_failed', (tok.text || '').slice(0, 120));

      let profile = { id: '', name: '', avatar: '' };
      if (USERINFO_URL) {
        const ui = await requestJson('GET', USERINFO_URL, { Authorization: 'Bearer ' + accessToken });
        const j = ui.json || {};
        profile.id = String(pick(j, ['id', 'user_id', 'uid', 'openid', 'unionid', 'userid']) || '');
        profile.name = String(pick(j, ['name', 'nickname', 'nick_name', 'screen_name', 'user_name', 'username']) || '');
        profile.avatar = String(pick(j, ['avatar_url', 'avatar', 'headimgurl', 'profile_image_url', 'avatarUrl']) || '');
        if (!profile.id) profile.id = 'anon_' + b64url(crypto.createHash('sha1').update(accessToken).digest()).slice(0, 12);
      } else {
        profile.id = 'anon_' + b64url(crypto.createHash('sha1').update(accessToken).digest()).slice(0, 12);
      }

      const session = sign({
        id: profile.id,
        name: profile.name || '知乎用户',
        avatar: profile.avatar || '',
        provider: 'zhihu',
        exp: Date.now() + SESSION_TTL_MS
      });

      res.writeHead(302, {
        Location: '/oauth-callback.html?status=ok',
        'Set-Cookie': [
          cookie(COOKIE_STATE, '', 0, req),
          cookie(COOKIE_USER, session, Math.floor(SESSION_TTL_MS / 1000), req)
        ],
        'Cache-Control': 'no-store'
      });
      res.end();
    } catch (e) {
      return fail('exception', e && e.message);
    }
  }

  function handleMe(req, res, sendJson) {
    const cookies = parseCookies(req);
    const data = unsign(cookies[COOKIE_USER]);
    if (!data) return sendJson(res, 200, { ok: false, logged_in: false });
    sendJson(res, 200, {
      ok: true,
      logged_in: true,
      provider: 'zhihu',
      id: data.id,
      name: data.name,
      avatar: data.avatar,
      account_id: 'zh_' + String(data.id).replace(/[^A-Za-z0-9_-]/g, '')
    });
  }

  function handleLogout(req, res, sendJson) {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': cookie(COOKIE_USER, '', 0, req),
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ ok: true }));
  }

  return {
    configured: configured,
    status: statusPayload,
    handleStatus: handleStatus,
    handleStart: handleStart,
    handleCallback: handleCallback,
    handleMe: handleMe,
    handleLogout: handleLogout
  };
}

module.exports = { createZhihuOAuth: createZhihuOAuth };
