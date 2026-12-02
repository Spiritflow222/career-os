/* ============================================================
   ui-prefs.js | Career OS — 跨页面 UI 偏好同步
   字体大小改完后，已打开的其他页面无需刷新即可生效。
   由 server.js 统一注入到所有 HTML 页面。
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'cos_fontsize';
  var SIZES = [0.92, 1, 1.12];
  var CHANNEL = 'cos-ui-prefs';
  var bc = null;

  function normalize(v) {
    v = parseInt(v, 10);
    if (isNaN(v) || v < 0 || v > 2) v = 1;
    return v;
  }

  function read() {
    try {
      return normalize(localStorage.getItem(KEY));
    } catch (e) { return 1; }
  }

  function apply(v) {
    v = normalize(v);
    try {
      document.documentElement.style.setProperty('--cos-fs', String(SIZES[v]));
    } catch (e) {}
  }

  function broadcast(v) {
    if (!bc) return;
    try { bc.postMessage({ type: 'fontsize', value: v }); } catch (e) {}
  }

  function setFontSize(v) {
    v = normalize(v);
    apply(v);
    try { localStorage.setItem(KEY, String(v)); } catch (e) {}
    broadcast(v);
  }

  try {
    if (typeof BroadcastChannel !== 'undefined') bc = new BroadcastChannel(CHANNEL);
  } catch (e) { bc = null; }

  if (bc) {
    bc.onmessage = function (ev) {
      if (ev && ev.data && ev.data.type === 'fontsize') apply(ev.data.value);
    };
  }

  window.COSPrefs = {
    getFontSize: read,
    setFontSize: setFontSize,
    apply: function () { apply(read()); }
  };

  /* 首次加载立即套用，先于页面内联脚本执行 */
  apply(read());

  /* 其他标签页 / 窗口修改字体时，当前页面立即跟随 */
  window.addEventListener('storage', function (e) {
    if (!e || !e.key) return;
    if (String(e.key).indexOf(KEY) === -1) return;
    apply(read());
  });

  /* 从设置页返回（包括 bfcache 恢复）时，再读一次最新值 */
  window.addEventListener('pageshow', function () { apply(read()); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) apply(read());
  });
})();
