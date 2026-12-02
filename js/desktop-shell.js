/*
 * Career OS 桌面端外壳
 * 电脑宽度（≥1024px）：左侧品牌栏 + 中间 430px 手机屏；页面本体原封不动放进手机屏里，
 * 原来按“整个窗口”定位的弹层、悬浮按钮、吸顶栏都会被限制在手机屏内。
 * 手机 / 平板宽度：不做任何事，页面与原来完全一致。
 * 用法：在页面 <head> 里同步加载 <script src="js/desktop-shell.js"></script>
 */
(function () {
  'use strict';

  /* 品牌图（透明底 PNG，横向组合标志 + 字标） */
  var LOGO_SRC = 'assets/logo-career-os.png?v=3';
  /* 二维码生成库：只有电脑宽度才会去加载 */
  var QR_LIB_SRC = 'js/qrcode-generator.js';
  /* 不套壳的页面：留言后台、文档阅读器 */
  var EXCLUDE = ['pdf-viewer.html', 'feedback-admin.html'];

  var doc = document;
  var root = doc.documentElement;
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  /* 只在“横屏 / 宽屏”上套壳：平板竖屏不走外壳（竖屏套壳会因视口高度反复变化而闪动） */
  var mq = window.matchMedia ? window.matchMedia('(min-width: 1080px) and (min-height: 560px) and (min-aspect-ratio: 1/1)') : null;
  var enabled = !!(mq && mq.matches) && EXCLUDE.indexOf(page) === -1;
  root.classList.add('cos-shell-' + (enabled ? 'on' : 'off'));

  var CSS = [
    'html.cos-shell-on{height:100%}',
    'html.cos-shell-on body{height:100%;min-height:0;background:#EDFAF6 !important}',

    /* 三列等分：左栏取 (W-430)/2、手机屏 430 永远居中、右栏取同宽，左右对称 */
    '.cos-shell{position:fixed;inset:0;display:grid;grid-template-columns:minmax(0,1fr) 430px minmax(0,1fr);',
    '  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;color:#0F172A;-webkit-font-smoothing:antialiased;',
    '  background:radial-gradient(900px 620px at 72% -10%,rgba(20,184,166,.20),transparent 62%),radial-gradient(760px 560px at -8% 108%,rgba(245,158,11,.13),transparent 60%),linear-gradient(165deg,#F2FCF9 0%,#E9F8F3 55%,#F3FBF8 100%)}',
    '.cos-shell::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(rgba(15,118,110,.13) 1px,transparent 1.2px);background-size:22px 22px;',
    '  -webkit-mask-image:linear-gradient(90deg,rgba(0,0,0,.6),transparent 40%,transparent 60%,rgba(0,0,0,.6));mask-image:linear-gradient(90deg,rgba(0,0,0,.6),transparent 40%,transparent 60%,rgba(0,0,0,.6))}',

    /* 左侧品牌栏 */
    '.cos-shell-side{grid-column:1;grid-row:1;justify-self:end;align-self:center;position:relative;z-index:2;display:flex;flex-direction:column;gap:24px;width:min(340px,calc(100% - 64px));max-height:100%;margin-right:32px;padding:32px 0;overflow-y:auto;scrollbar-width:none}',
    '.cos-shell-side::-webkit-scrollbar{display:none}',
    '.cos-shell-side *{box-sizing:border-box}',
    '.cos-side-logo{display:block;height:58px;width:auto;max-width:100%;margin:0;object-fit:contain;object-position:left center}',
    '.cos-side-slogan{margin:12px 0 0;font-size:calc(17px * var(--cos-fs,1));line-height:1.5;font-weight:500;color:#334155;letter-spacing:.02em}',
    '.cos-side-rule{height:1px;margin:0;background:linear-gradient(90deg,rgba(15,118,110,.28),rgba(15,118,110,0))}',
    '.cos-side-points{display:flex;flex-direction:column;gap:18px}',
    '.cos-side-point{display:flex;align-items:flex-start;gap:14px}',
    '.cos-side-ico{flex:none;width:40px;height:40px;border-radius:12px;background:rgba(20,184,166,.14);display:flex;align-items:center;justify-content:center}',
    '.cos-side-ico svg{width:20px;height:20px;stroke:#0F766E;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    '.cos-side-point b{display:block;font-size:calc(15.5px * var(--cos-fs,1));line-height:1.4;font-weight:700;color:#0F172A}',
    '.cos-side-point .d{display:block;margin-top:4px;font-size:calc(14px * var(--cos-fs,1));line-height:1.6;font-weight:400;color:#64748B}',

    /* 扫码在手机上打开 */
    '.cos-side-qr{display:flex;align-items:center;gap:14px;background:#fff;border:1px solid rgba(15,118,110,.14);border-radius:18px;padding:12px 16px 12px 12px;box-shadow:0 10px 28px -14px rgba(15,118,110,.28)}',
    '.cos-qr-box{flex:none;width:88px;height:88px;border-radius:10px;overflow:hidden;background:#fff;display:flex;align-items:center;justify-content:center}',
    '.cos-qr-box svg{width:100%;height:100%;display:block}',
    '.cos-qr-box svg path{fill:#0F172A}',
    '.cos-qr-box.empty{border:1px dashed #CBD5E1;color:#94A3B8;font-size:calc(11px * var(--cos-fs,1));line-height:1.4;text-align:center;padding:6px}',
    '.cos-side-qr b{display:block;font-size:calc(15px * var(--cos-fs,1));font-weight:700;color:#0F172A}',
    '.cos-side-qr .d{display:block;margin-top:3px;font-size:calc(13px * var(--cos-fs,1));line-height:1.5;color:#64748B}',

    /* 参赛信息 */
    '.cos-side-meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px}',
    '.cos-side-badge{display:inline-block;background:#0F766E;color:#fff;font-size:calc(12px * var(--cos-fs,1));font-weight:600;letter-spacing:.02em;line-height:1;padding:7px 12px;border-radius:999px}',
    '.cos-side-track{font-size:calc(13px * var(--cos-fs,1));color:#64748B}',
    '.cos-side-note{margin:2px 0 0;font-size:calc(13px * var(--cos-fs,1));line-height:1.6;font-weight:400;color:#94A3B8;letter-spacing:.02em}',

    /* 中间手机屏：分两层。外层 .cos-shell-phone 不滚动，负责把页面里的弹层、底栏“钉”在手机屏内；
       内层 .cos-shell-scroll 才是真正滚动的容器，滚动只滚页面内容。 */
    '.cos-shell-phone{grid-column:2;grid-row:1;position:relative;z-index:1;height:100%;overflow:hidden;background:var(--gray-50,#F8FAFC);transform:translateZ(0);',
    '  box-shadow:0 0 0 1px rgba(15,118,110,.10),0 0 0 6px rgba(255,255,255,.55),0 32px 80px -24px rgba(15,118,110,.35)}',
    '.cos-shell-scroll{position:relative;height:100%;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}',
    '.cos-shell-scroll::-webkit-scrollbar{width:6px}',
    '.cos-shell-scroll::-webkit-scrollbar-thumb{background:rgba(15,118,110,.28);border-radius:99px}',
    '.cos-shell-scroll::-webkit-scrollbar-track{background:transparent}',

    /* 右侧装饰 */
    '.cos-shell-deco{grid-column:3;grid-row:1;position:relative;pointer-events:none}',
    '.cos-shell-deco::before{content:"";position:absolute;left:50%;top:50%;width:min(440px,72%);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:1px solid rgba(15,118,110,.14);box-shadow:inset 0 0 0 60px rgba(255,255,255,.25)}',
    '.cos-shell-deco::after{content:"";position:absolute;left:50%;top:50%;width:min(300px,48%);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:1px dashed rgba(15,118,110,.18)}',
    '.cos-shell-deco i{position:absolute;left:calc(50% + min(220px,36%));top:50%;width:10px;height:10px;border-radius:50%;background:#F59E0B;box-shadow:0 0 0 6px rgba(245,158,11,.18);transform:translate(-50%,-50%)}',

    '@media (max-width:1280px){.cos-shell-side{width:min(320px,calc(100% - 40px));margin-right:20px;gap:18px}.cos-side-point .d{font-size:calc(13px * var(--cos-fs,1))}}',

    /* 平板竖屏（不套壳）：页面容器从 430px 放宽到满屏，和手机一样铺满整屏 */
    '@media (min-width:700px) and (orientation:portrait){html.cos-shell-off{--cos-w:100%}}',

    /* 开场动画收尾（由 js/splash.js 触发）：手机屏从下方升起、品牌栏逐条淡入；侧栏 logo 等飞过来的 logo 落位后再显示 */
    '.cos-side-logo.cs-landing{visibility:hidden}',
    '.cos-reveal .cos-shell-phone{animation:cos-phone-in .78s cubic-bezier(.2,.8,.2,1) both}',
    '.cos-reveal .cos-shell-side>*:not(.cos-side-logo){animation:cos-side-in .6s ease-out both}',
    '.cos-reveal .cos-shell-side>*:nth-child(3){animation-delay:.12s}.cos-reveal .cos-shell-side>*:nth-child(4){animation-delay:.2s}',
    '.cos-reveal .cos-shell-side>*:nth-child(5){animation-delay:.28s}.cos-reveal .cos-shell-side>*:nth-child(6){animation-delay:.36s}.cos-reveal .cos-shell-side>*:nth-child(7){animation-delay:.44s}',
    '@keyframes cos-phone-in{from{opacity:0;transform:translateY(42px) translateZ(0)}to{opacity:1;transform:translateZ(0)}}',
    '@keyframes cos-side-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'
  ].join('\n');

  var SIDE_HTML = ''
    + '<img class="cos-side-logo" src="' + LOGO_SRC + '" alt="Career OS">'
    + '<p class="cos-side-slogan">基于知乎真实从业者经验，定制你的职业成长路径</p>'
    + '<div class="cos-side-rule"></div>'
    + '<div class="cos-side-points">'
    +   '<div class="cos-side-point"><span class="cos-side-ico"><svg viewBox="0 0 24 24"><path d="M4 5.5h16v11H9l-5 4z"/><path d="M9 10h6"/></svg></span>'
    +     '<div><b>知乎真实经验</b><span class="d">AI 回复、岗位、公司、考公、求职判断、社区等都筛选知乎从业者回答，每条来源可点开核对</span></div></div>'
    +   '<div class="cos-side-point"><span class="cos-side-ico"><svg viewBox="0 0 24 24"><path d="M4 19h4v-4H4zM10 19h4V9h-4zM16 19h4V5h-4z"/></svg></span>'
    +     '<div><b>从认知到行动</b><span class="d">测评 → 定目标 → 拆阶段 → 今日任务 → 成长数据上传，一条主线把职业规划落到每天</span></div></div>'
    +   '<div class="cos-side-point"><span class="cos-side-ico"><svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4.5"/></svg></span>'
    +     '<div><b>AI Career管家，自动读懂你</b><span class="d">见识来自知乎，且不用你写提示词：AI 自动读取个人资料和成长记录，随进展实时更新规划</span></div></div>'
    + '</div>'
    + '<div class="cos-side-qr"><div class="cos-qr-box empty" id="cos-qr">正在生成二维码</div>'
    +   '<div><b>在手机上打开</b><span class="d">扫码体验完整移动端<br><span id="cos-qr-host"></span></span></div></div>'
    + '<div class="cos-side-meta"><span class="cos-side-badge">知乎黑客松 S3 · 参赛作品</span><span class="cos-side-track">AI × 知识与探索赛道 · 单人参赛</span></div>'
    + '<p class="cos-side-note">Mobile-first 设计 · 按手机日常使用打造，电脑端为预览模式</p>';

  var style = doc.createElement('style');
  style.id = 'cos-shell-style';
  style.textContent = CSS;
  (doc.head || root).appendChild(style);

  var phone = null;    /* 手机屏外层：固定定位元素的参照物 */
  var scroller = null; /* 手机屏内层：真正滚动的容器 */

  /* 手机屏在窗口里的位置；给需要自己算坐标的页面用（如首页新手导览） */
  function origin() {
    if (!phone) return { left: 0, top: 0, width: window.innerWidth };
    return { left: phone.getBoundingClientRect().left, top: 0, width: phone.clientWidth };
  }

  /* 页面里原来的“整页滚动”写法，改为滚动手机屏内容；手机宽度下不启用 */
  if (enabled) {
    window.cosShellOrigin = origin;
    ['scrollY', 'pageYOffset'].forEach(function (k) {
      Object.defineProperty(window, k, { configurable: true, get: function () { return scroller ? scroller.scrollTop : 0; } });
    });
    window.scrollTo = function (a, b) {
      if (!scroller) return;
      if (a && typeof a === 'object') scroller.scrollTo(a); else scroller.scrollTo(a || 0, b || 0);
    };
    window.scroll = window.scrollTo;
    window.scrollBy = function (a, b) {
      if (!scroller) return;
      if (a && typeof a === 'object') scroller.scrollBy(a); else scroller.scrollBy(a || 0, b || 0);
    };
  }

  /* 跨过断点（比如转屏、拖窄浏览器窗口）时刷新一次，避免两套布局打架；
     加 400ms 防抖，避免视口在临界值反复抖动时连环刷新（那才是“一直闪”） */
  if (mq && mq.addEventListener) {
    var reloadTimer = 0;
    mq.addEventListener('change', function () {
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(function () { location.reload(); }, 400);
    });
  }

  /* 页面用 body 的 overflow 锁滚动（弹窗打开时）→ 同步锁手机屏 */
  function syncLock() {
    if (!scroller || !doc.body) return;
    var o = window.getComputedStyle(doc.body).overflowY;
    scroller.style.overflowY = (o === 'hidden' || o === 'clip') ? 'hidden' : '';
  }

  function loadQr() {
    var host = doc.getElementById('cos-qr');
    var hostLine = doc.getElementById('cos-qr-host');
    if (!host) return;
    var h = location.hostname || '';
    var isLocal = h === 'localhost' || h === '127.0.0.1' || h === '';
    if (hostLine) hostLine.textContent = isLocal ? '（本地预览不生成二维码）' : location.host;
    if (isLocal) { host.className = 'cos-qr-box empty'; host.textContent = '本地预览'; return; }
    var s = doc.createElement('script');
    s.src = QR_LIB_SRC;
    s.onload = function () {
      try {
        var q = window.qrcode(0, 'M');
        q.addData(location.origin + location.pathname);
        q.make();
        host.className = 'cos-qr-box';
        host.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      } catch (e) { host.className = 'cos-qr-box empty'; host.textContent = '二维码生成失败'; }
    };
    s.onerror = function () { host.className = 'cos-qr-box empty'; host.textContent = '二维码加载失败'; };
    (doc.head || root).appendChild(s);
  }

  function build() {
    if (!enabled || phone || !doc.body) return;
    var body = doc.body;

    phone = doc.createElement('div');
    phone.className = 'cos-shell-phone';
    phone.id = 'cos-phone';

    var shell = doc.createElement('div');
    shell.className = 'cos-shell';
    shell.setAttribute('data-cos-shell', '1');

    var side = doc.createElement('aside');
    side.className = 'cos-shell-side';
    side.innerHTML = SIDE_HTML;

    var deco = doc.createElement('div');
    deco.className = 'cos-shell-deco';
    deco.setAttribute('aria-hidden', 'true');
    deco.innerHTML = '<i></i>';

    scroller = doc.createElement('div');
    scroller.className = 'cos-shell-scroll';
    scroller.id = 'cos-scroll';

    /* 把 body 里原有的内容整体搬进滚动层；script / link / style 留在原地 */
    Array.prototype.slice.call(body.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && /^(SCRIPT|LINK|STYLE)$/i.test(n.tagName)) return;
      scroller.appendChild(n);
    });
    phone.appendChild(scroller);

    shell.appendChild(side);
    shell.appendChild(phone);
    shell.appendChild(deco);
    body.appendChild(shell);

    /* 手机屏内容滚动时，通知页面里监听 window 滚动的代码 */
    scroller.addEventListener('scroll', function () { window.dispatchEvent(new Event('scroll')); });

    /* 之后页面再往 body 直接挂的弹层、临时输入框，也放进手机屏（挂在滚动层里，和页面原有内容同级） */
    if (window.MutationObserver) {
      new MutationObserver(function (list) {
        list.forEach(function (m) {
          if (!m.addedNodes) return;
          Array.prototype.forEach.call(m.addedNodes, function (n) {
            if (n === shell || n.nodeType !== 1) return;
            if (/^(SCRIPT|LINK|STYLE)$/i.test(n.tagName) || n.hasAttribute('data-cos-keep')) return;
            if (n.parentNode === body) scroller.appendChild(n);
          });
        });
      }).observe(body, { childList: true });
      new MutationObserver(syncLock).observe(body, { attributes: true, attributeFilter: ['class', 'style'] });
    }
    syncLock();
    loadQr();
  }

  if (enabled) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', build);
    else build();
  }
})();
