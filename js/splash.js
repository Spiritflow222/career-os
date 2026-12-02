/*
 * Career OS 开场动画（只在首页入口播放）
 * 剧情：知乎从业者的经验从四面汇聚 → 汇成对话气泡 → 阶梯箭头长出来 → 金点落下 → 字标浮现 → slogan
 * 电脑端：logo 飞到左侧品牌栏的位置，手机屏从下方升起，和页面无缝衔接
 * 手机端：播完 slogan 后整体淡出，露出页面
 * 用法：首页 <head> 里同步加载 <script src="js/splash.js"></script>（放在 desktop-shell.js 之后）
 * 跳过：网址加 ?nosplash=1，或系统开启了“减少动态效果”
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var params = {};
  try { new URLSearchParams(location.search).forEach(function (v, k) { params[k] = v; }); } catch (e) {}

  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  /* 首页与登录页都播：未登录用户会被门禁送到 login.html，入口体验不能断在这 */
  if (page !== 'index.html' && page !== 'login.html' && page !== '') return;
  if (params.nosplash === '1') return;

  /* ?play=1 强制播放：忽略“减少动态效果”和“本会话已播过”两条（演示、录屏用） */
  var forced = params.play === '1';
  if (!forced && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* 同一会话内只播一次：站内跳转、刷新都不重播；
     新标签直接打开、换设备、新会话都会播 */
  if (!forced) {
    try { if (sessionStorage.getItem('cosSplashSeen') === '1') return; } catch (e) {}
  }
  try { sessionStorage.setItem('cosSplashSeen', '1'); } catch (e) {}

  var mq = window.matchMedia ? window.matchMedia('(min-width: 1024px) and (min-height: 520px)') : null;
  var desktop = !!(mq && mq.matches);

  /* 先把页面藏起来，避免大页面边解析边闪一下 */
  root.classList.add('cos-splash-on');

  var FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
  var BG = 'radial-gradient(900px 620px at 72% -10%,rgba(20,184,166,.20),transparent 62%),'
         + 'radial-gradient(760px 560px at -8% 108%,rgba(245,158,11,.13),transparent 60%),'
         + 'linear-gradient(165deg,#F2FCF9 0%,#E9F8F3 55%,#F3FBF8 100%)';

  var CSS = ''
    + 'html.cos-splash-on body{visibility:hidden}'
    + '.cs{position:fixed;inset:0;z-index:2147483000;overflow:hidden;cursor:pointer;font-family:' + FONT + ';color:#0F172A;-webkit-font-smoothing:antialiased;'
    + '  --u:.46px;--mx:1;--zh:#0084FF}'
    + '.cs,.cs *{box-sizing:border-box}'
    + '.cs-bg{position:absolute;inset:0;background:' + BG + ';transition:opacity .6s ease}'
    + '.cs-dots{position:absolute;inset:0;background-image:radial-gradient(rgba(15,118,110,.13) 1px,transparent 1.2px);background-size:22px 22px;'
    + '  -webkit-mask-image:linear-gradient(90deg,rgba(0,0,0,.6),transparent 40%,transparent 60%,rgba(0,0,0,.6));mask-image:linear-gradient(90deg,rgba(0,0,0,.6),transparent 40%,transparent 60%,rgba(0,0,0,.6));'
    + '  opacity:0;transition:opacity .6s ease}'
    + '.cs-stage{position:absolute;left:50%;top:50%;width:calc(1066 * var(--u));height:calc(301 * var(--u));transform:translate(-50%,-50%)}'

    /* logo 合成：与 assets/logo-career-os.png?v=3 同一坐标系（1066×301），保证飞到左侧栏时严丝合缝 */
    + '.cs-logo{position:absolute;inset:0;transform-origin:0 0}'
    + '.cs-mark{position:absolute;left:calc(4 * var(--u));top:calc(-5 * var(--u));width:calc(309 * var(--u));height:calc(309 * var(--u));opacity:0}'
    + '.cs-mark img{position:absolute;inset:0;width:100%;height:100%;display:block}'
    + '.cs-bubble{animation:none}'
    + '.cs-arrow{transform:translateY(28%);opacity:0}'
    + '.cs-dot{transform:translateY(-90%);opacity:0}'
    + '.cs-dot-ring,.cs-ring{position:absolute;border-radius:50%;border:2px solid rgba(20,184,166,.55);opacity:0;pointer-events:none}'
    + '.cs-dot-ring{left:calc((4 + 309 * .862) * var(--u));top:calc((-5 + 309 * .16) * var(--u));width:calc(309 * var(--u) * .22);height:calc(309 * var(--u) * .22);margin:calc(309 * var(--u) * -.11) 0 0 calc(309 * var(--u) * -.11)}'
    + '.cs-ring{left:calc((4 + 309 * .5) * var(--u));top:calc((-5 + 309 * .5) * var(--u));width:calc(309 * var(--u) * .3);height:calc(309 * var(--u) * .3);margin:calc(309 * var(--u) * -.15) 0 0 calc(309 * var(--u) * -.15)}'
    + '.cs-word{position:absolute;left:calc(353 * var(--u));top:calc(92 * var(--u));width:calc(693 * var(--u));height:calc(115 * var(--u));opacity:0}'
    + '.cs-word img{width:100%;height:100%;display:block}'

    /* 路径生长：藏在气泡后面，只在气泡外露出“起点”和“终点” */
    + '.cs-path{position:absolute;left:calc(4 * var(--u));top:calc(-5 * var(--u));width:calc(309 * var(--u));height:calc(309 * var(--u));overflow:visible;opacity:.9;transition:opacity .5s}'
    + '.cs-path path{fill:none;stroke:#2DBBAB;stroke-width:4.5;opacity:.85;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}'

    /* 知乎经验卡片 */
    + '.cs-anchor{position:absolute;left:calc((4 + 309 * .5) * var(--u));top:calc((-5 + 309 * .5) * var(--u));width:0;height:0}'
    + '.cs-card{position:absolute;left:0;top:0;display:flex;align-items:center;gap:10px;padding:10px 16px 10px 10px;background:#fff;border-radius:16px;'
    + '  box-shadow:0 14px 34px -12px rgba(15,23,42,.28),0 0 0 1px rgba(15,118,110,.08);white-space:nowrap;font-size:calc(15px * var(--cos-fs,1));line-height:1.3;color:#334155;font-weight:500;opacity:0;will-change:transform,opacity}'
    + '.cs-card i{flex:none;width:26px;height:26px;border-radius:7px;background:var(--zh);color:#fff;font-style:normal;font-weight:700;font-size:calc(15px * var(--cos-fs,1));display:flex;align-items:center;justify-content:center}'
    + '.cs-card small{display:block;font-size:calc(12px * var(--cos-fs,1));color:#94A3B8;font-weight:400;margin-top:1px}'

    /* slogan */
    + '.cs-slogan{position:absolute;left:50%;top:calc(100% + 30px);transform:translateX(-50%);width:max-content;max-width:92vw;text-align:center;font-size:calc(20px * var(--cos-fs,1));line-height:1.65;font-weight:500;color:#334155;letter-spacing:.04em;white-space:nowrap;transition:opacity .45s}'
    + '.cs-slogan span{display:block;opacity:0}'
    + '.cs-slogan b{font-weight:700;color:#0F766E}'
    + '.cs-slogan b.amber{color:#D97706}'
    + '.cs-hint{position:absolute;left:0;right:0;bottom:22px;text-align:center;font-size:calc(12px * var(--cos-fs,1));color:#94A3B8;letter-spacing:.1em;opacity:0;transition:opacity .3s}'

    /* 手机 */
    + '@media (max-width:1023px),(max-height:519px){.cs{--u:.22px;--mx:2.1}.cs-card{font-size:calc(14px * var(--cos-fs,1));padding:8px 13px 8px 8px;gap:8px;border-radius:14px}.cs-card i{width:24px;height:24px;font-size:calc(14px * var(--cos-fs,1));border-radius:6px}.cs-card small{font-size:calc(12px * var(--cos-fs,1))}'
    + '  .cs-slogan{font-size:calc(17px * var(--cos-fs,1));top:calc(100% + 24px);letter-spacing:.03em}.cs-hint{bottom:28px}}'
    + '@media (max-width:360px){.cs{--u:.18px}.cs-slogan{font-size:calc(15px * var(--cos-fs,1))}.cs-card{font-size:calc(13px * var(--cos-fs,1));padding:7px 11px 7px 7px}.cs-card i{width:22px;height:22px;font-size:calc(13px * var(--cos-fs,1))}.cs-card small{font-size:calc(11px * var(--cos-fs,1))}}'

    /* 开播 */
    + '.cs-go .cs-dots{opacity:1}'
    + '.cs-go .cs-path path{animation:cs-draw 1.1s cubic-bezier(.4,0,.2,1) .2s both}'
    + '.cs-go .cs-card{animation:cs-fly 1.4s cubic-bezier(.2,.7,.3,1) both;animation-delay:var(--t)}'
    + '.cs-go .cs-ring{animation:cs-ring .9s ease-out 1.55s both}'
    + '.cs-go .cs-mark{animation:cs-fade .01s linear 1.5s both}'
    + '.cs-go .cs-bubble{animation:cs-pop .6s cubic-bezier(.34,1.56,.64,1) 1.5s both}'
    + '.cs-go .cs-arrow{animation:cs-rise .5s cubic-bezier(.2,.8,.2,1) 1.9s both}'
    + '.cs-go .cs-dot{animation:cs-drop .55s cubic-bezier(.34,1.56,.64,1) 2.2s both}'
    + '.cs-go .cs-dot-ring{animation:cs-ring2 .7s ease-out 2.55s both}'
    + '.cs-go .cs-word{animation:cs-word .7s cubic-bezier(.2,.8,.2,1) 2.45s both}'
    + '.cs-go .cs-slogan span:nth-child(1){animation:cs-up .55s ease-out 2.95s both}'
    + '.cs-go .cs-slogan span:nth-child(2){animation:cs-up .55s ease-out 3.15s both}'
    + '.cs-go .cs-hint{animation:cs-fade .4s ease-out 3.8s both}'

    /* 收尾 */
    + '.cs-out{pointer-events:none;cursor:default}'
    + '.cs-out .cs-logo{will-change:transform}'
    + '.cs-out .cs-bg,.cs-out .cs-dots,.cs-out .cs-path,.cs-out .cs-slogan,.cs-out .cs-hint,.cs-out .cs-dot-ring,.cs-out .cs-ring{opacity:0 !important}'
    + '.cs.cs-fade{opacity:0;transition:opacity .5s ease}'
    + '.cs-skip *{animation-duration:.01s !important;animation-delay:0s !important}'

    + '@keyframes cs-fade{to{opacity:1}}'
    + '@keyframes cs-draw{to{stroke-dashoffset:0}}'
    + '@keyframes cs-fly{0%{opacity:0;transform:translate(calc(-50% + var(--x) * var(--mx)),calc(-50% + var(--y) * var(--mx))) scale(1)}'
    + '  12%{opacity:1}60%{opacity:1;transform:translate(calc(-50% + var(--x) * var(--mx) * .14),calc(-50% + var(--y) * var(--mx) * .14)) scale(.6)}'
    + '  100%{opacity:0;transform:translate(-50%,-50%) scale(.12)}}'
    + '@keyframes cs-ring{0%{opacity:0;transform:scale(.2)}20%{opacity:.9}100%{opacity:0;transform:scale(3.2)}}'
    + '@keyframes cs-ring2{0%{opacity:0;transform:scale(.2)}25%{opacity:.9}100%{opacity:0;transform:scale(2.6)}}'
    + '@keyframes cs-pop{0%{transform:scale(.2);opacity:0}60%{transform:scale(1.1);opacity:1}80%{transform:scale(.97)}100%{transform:scale(1);opacity:1}}'
    + '@keyframes cs-rise{to{transform:translateY(0);opacity:1}}'
    + '@keyframes cs-drop{0%{transform:translateY(-90%) scale(.6);opacity:0}55%{transform:translateY(6%) scale(1.08);opacity:1}80%{transform:translateY(-3%)}100%{transform:translateY(0);opacity:1}}'
    + '@keyframes cs-word{0%{transform:translateX(-46px);opacity:0}100%{transform:translateX(0);opacity:1}}'
    + '@keyframes cs-up{0%{transform:translateY(10px);opacity:0}100%{transform:translateY(0);opacity:1}}';

  var style = doc.createElement('style');
  style.id = 'cos-splash-style';
  style.textContent = CSS;
  (doc.head || root).appendChild(style);

  var CARDS = [
    { t: '三战上岸，我的备考时间表', s: '公务员 · 2.1k 赞同', x: '-44vw', y: '-30vh', d: '0s' },
    { t: '大厂 UX 实习转正复盘', s: '设计师 · 5.6k 赞同', x: '44vw', y: '-34vh', d: '.12s' },
    { t: '零基础转产品，踩过的坑', s: '产品经理 · 1.8k 赞同', x: '-50vw', y: '12vh', d: '.24s' },
    { t: '简历改了 7 版才约到面试', s: 'HR · 3.4k 赞同', x: '50vw', y: '8vh', d: '.36s' },
    { t: '在职备考省考的真实一天', s: '选调生 · 987 赞同', x: '-32vw', y: '40vh', d: '.48s' },
    { t: '选调生入职半年真实感受', s: '体制内 · 2.7k 赞同', x: '36vw', y: '42vh', d: '.6s' }
  ];

  var el = doc.createElement('div');
  el.className = 'cs';
  el.id = 'cos-splash';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = ''
    + '<div class="cs-bg"></div><div class="cs-dots"></div>'
    + '<div class="cs-stage">'
    +   '<div class="cs-logo">'
    +     '<svg class="cs-path" viewBox="0 0 309 309" aria-hidden="true"><path pathLength="1" d="M22 338 C22 300 34 282 62 262"/><path pathLength="1" d="M234 104 C248 86 256 70 267 50"/></svg>'
    +     '<div class="cs-mark">'
    +       '<img class="cs-bubble" src="assets/logo-mark-bubble.png?v=3" alt="">'
    +       '<img class="cs-arrow" src="assets/logo-mark-arrow.png?v=3" alt="">'
    +       '<img class="cs-dot" src="assets/logo-mark-dot.png?v=3" alt="">'
    +     '</div>'
    +     '<div class="cs-word"><img src="assets/logo-wordmark.png?v=3" alt="Career OS"></div>'
    +     '<div class="cs-ring"></div><div class="cs-dot-ring"></div>'
    +     '<div class="cs-anchor">' + CARDS.map(function (c) {
          return '<div class="cs-card" style="--x:' + c.x + ';--y:' + c.y + ';--t:' + c.d + '"><i>知</i><span>' + c.t + '<small>' + c.s + '</small></span></div>';
        }).join('') + '</div>'
    +   '</div>'
    +   '<p class="cs-slogan"><span>基于知乎<b>真实从业者经验</b></span><span>定制你的<b class="amber">职业成长路径</b></span></p>'
    + '</div>'
    + '<p class="cs-hint">点击任意位置跳过</p>';
  root.appendChild(el);

  var logo = el.querySelector('.cs-logo');
  var slogan2 = el.querySelector('.cs-slogan span:nth-child(2)');
  var finished = false;

  /* 图标和字标都加载好（或最多等 1.5s）再开播，避免播到一半图才出来 */
  var pics = ['logo-mark-bubble.png', 'logo-mark-arrow.png', 'logo-mark-dot.png', 'logo-wordmark.png'].map(function (n) { return 'assets/' + n; });
  var loaded = 0, started = false;
  function go() {
    if (started) return;
    started = true;
    el.classList.add('cs-go');
    /* 兜底：万一 animationend 没触发，4.2s 后也收尾 */
    setTimeout(finish, 5050);
  }
  pics.forEach(function (src) {
    var im = new Image();
    im.onload = im.onerror = function () { if (++loaded === pics.length) setTimeout(go, 60); };
    im.src = src;
  });
  setTimeout(go, 1500);

  el.addEventListener('click', function () { if (!finished) el.classList.add('cs-skip'); });
  slogan2.addEventListener('animationend', function () { setTimeout(finish, 260); });

  function finish() {
    if (finished) return;
    finished = true;
    var target = desktop ? doc.querySelector('.cos-side-logo') : null;
    if (target) {
      /* 电脑端：logo 飞到左侧品牌栏，同时手机屏升起、品牌栏淡入 */
      target.classList.add('cs-landing');
      var shell = doc.querySelector('.cos-shell');
      var from = logo.getBoundingClientRect();
      var to = target.getBoundingClientRect();
      var s = to.height / from.height || 1;
      el.classList.add('cs-out');
      logo.style.transition = 'transform .78s cubic-bezier(.3,.7,.2,1)';
      logo.style.transform = 'translate(' + (to.left - from.left) + 'px,' + (to.top - from.top) + 'px) scale(' + s + ')';
      root.classList.remove('cos-splash-on');
      if (shell) shell.classList.add('cos-reveal');
      document.dispatchEvent(new CustomEvent('cos:splashend'));
      setTimeout(function () {
        target.classList.remove('cs-landing');
        el.remove();
      }, 800);
    } else {
      /* 手机端：整体淡出 */
      el.classList.add('cs-fade');
      root.classList.remove('cos-splash-on');
      document.dispatchEvent(new CustomEvent('cos:splashend'));
      setTimeout(function () { el.remove(); }, 520);
    }
  }

  /* 保险：无论如何 8s 后一定把页面放出来 */
  setTimeout(function () {
    if (!finished) finish();
    if (doc.getElementById('cos-splash')) doc.getElementById('cos-splash').remove();
  }, 8000);
})();
