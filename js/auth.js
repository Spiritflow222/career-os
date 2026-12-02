/* ============================================================
   auth.js | Career OS — 认证模块
   本地账号原型：会话与账号索引由 storage-scope.js 提供；
   正式版替换为 Supabase Auth / OAuth，不把本地哈希当作生产方案。
   ============================================================ */

var Auth = (function () {
    function session() {
        try { return (window.COSStorage && COSStorage.getSession) ? COSStorage.getSession() : null; }
        catch (e) { return null; }
    }
    return {
        isLoggedIn: function () {
            var s = session();
            if (s && s.mode === 'account') return true;
            return !!(Store && Store.get('user') && !(window.COS_RUNTIME && window.COS_RUNTIME.demo));
        },
        getUser: function () {
            var s = session();
            if (s && s.mode === 'account' && window.COSStorage && COSStorage.getAccounts) {
                var list = COSStorage.getAccounts();
                for (var i = 0; i < list.length; i++) if (list[i].id === s.userId) return list[i];
            }
            return Store ? Store.get('user') : null;
        },
        login: function (userData) {
            if (Store) Store.set('user', userData);
        },
        logout: function () {
            try { if (window.COSStorage && COSStorage.clearSession) COSStorage.clearSession(); } catch (e) {}
            if (Store) Store.set('user', null);
        },
        requireLogin: function () {
            if (!this.isLoggedIn()) {
                if (typeof Router !== 'undefined') Router.toLogin();
                return false;
            }
            return true;
        }
    };
})();
