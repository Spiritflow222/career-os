/* ============================================================
   auth-gate.js | Career OS — 登录门禁
   规则：没有会话（账号或游客）就先去 login.html；演示模式（?demo=1）不拦。
   由 server.js 统一注入到每个 HTML 的 <head>，不依赖 storage-scope.js 的加载顺序。
   ============================================================ */
(function () {
    var SESSION_KEY = 'cos_session_v1';
    var DEMO_FLAG = 'cos_demo_session';
    /* 说明页 / 合规页免登录可读：隐私政策、关于、帮助与客服（备案审核与外部查看都需要匿名访问） */
    var OPEN_PAGES = { 'login.html': 1, 'privacy.html': 1, 'about.html': 1, 'help.html': 1, 'oauth-callback.html': 1 };

    function pageFile() {
        var p = location.pathname || '';
        return p.substring(p.lastIndexOf('/') + 1).toLowerCase();
    }

    function hasSession() {
        try {
            var raw = localStorage.getItem(SESSION_KEY);
            if (!raw) return false;
            var s = JSON.parse(raw);
            if (!s || typeof s !== 'object') return false;
            if (s.mode === 'account') return !!s.userId;
            return s.mode === 'guest';
        } catch (e) { return false; }
    }

    function demoOn() {
        try { if (sessionStorage.getItem(DEMO_FLAG) === '1') return true; } catch (e) {}
        try {
            var q = new URLSearchParams(location.search || '');
            if (q.get('demo') === '1' || q.get('mode') === 'demo') return true;
            if ((q.get('judge') || '').trim() !== '') return true;
            return false;
        } catch (e) {
            return /(?:[?&])(?:demo=1|mode=demo|judge=[^&]+)(?:&|$)/.test(location.search || '');
        }
    }

    if (OPEN_PAGES[pageFile()] || hasSession() || demoOn()) return;

    /* 先把页面藏起来，避免跳转前一闪 */
    try {
        var st = document.createElement('style');
        st.textContent = 'html{visibility:hidden!important}';
        var head = document.head || document.documentElement;
        if (head) head.appendChild(st);
    } catch (e) {}

    try { location.replace('login.html'); } catch (e) { location.href = 'login.html'; }
})();
