/* ============================================================
   storage-scope.js | Career OS — 数据作用域
   目标：普通浏览不动现有数据；竞赛演示使用独立命名空间，绝不污染真实数据。
   用法：所有页面在 <head> 最先加载本脚本，先于页面内联 Store 执行。
   ============================================================ */
(function () {
    var nativeLocal = window.localStorage;
    var nativeSession = window.sessionStorage;
    var proto = Object.getPrototypeOf(nativeLocal);
    var orig = {
        getItem: proto.getItem,
        setItem: proto.setItem,
        removeItem: proto.removeItem,
        clear: proto.clear,
        key: proto.key,
        length: Object.getOwnPropertyDescriptor(proto, 'length')
    };

    var DEMO_FLAG = 'cos_demo_session';
    var DEMO_PREFIX = 'cosdemo::';
    var SESSION_KEY = 'cos_session_v1';
    var ACCOUNTS_KEY = 'cos_accounts_v1';
    var GLOBAL_KEYS = [SESSION_KEY, ACCOUNTS_KEY];

    function hasDemoParam() {
        try {
            var q = new URLSearchParams(window.location.search || '');
            var judge = (q.get('judge') || '').trim();
            return q.get('demo') === '1' || q.get('mode') === 'demo' || judge !== '';
        } catch (e) {
            return /(?:\?|&)(?:demo=1|mode=demo|judge=[^&]+)(?:&|$)/.test(window.location.search || '');
        }
    }

    var demoRequested = hasDemoParam();
    var demoFlag = false;
    try { demoFlag = nativeSession.getItem(DEMO_FLAG) === '1'; } catch (e) {}

    if (demoRequested) {
        try { nativeSession.setItem(DEMO_FLAG, '1'); } catch (e) {}
        demoFlag = true;
    }

    /* 本地账号会话：account 模式按 user:<id>:: 隔离；guest / 未登录沿用普通数据 */
    var accountSession = null;
    try {
        var sessionRaw = nativeLocal.getItem(SESSION_KEY);
        accountSession = sessionRaw ? JSON.parse(sessionRaw) : null;
    } catch (e) { accountSession = null; }

    var accountPrefix = '';
    var accountMode = false;
    if (!demoFlag && accountSession && accountSession.mode === 'account' && accountSession.userId) {
        accountPrefix = 'user:' + String(accountSession.userId) + '::';
        accountMode = true;
    }

    var runtime = {
        mode: demoFlag ? 'demo' : (accountMode ? 'account' : 'guest'),
        scope: demoFlag ? 'demo' : (accountMode ? 'account' : 'local'),
        prefix: demoFlag ? DEMO_PREFIX : accountPrefix,
        demo: demoFlag,
        demoPrefix: DEMO_PREFIX,
        account: accountMode,
        userId: accountMode ? String(accountSession.userId) : '',
        accountPrefix: accountPrefix
    };
    window.COS_RUNTIME = runtime;

    function isLocal(store) {
        return store === nativeLocal;
    }

    function isGlobalKey(key) {
        return GLOBAL_KEYS.indexOf(String(key)) >= 0;
    }

    function isUserScopedKey(key) {
        return String(key).indexOf('user:') === 0;
    }

    function isDemoScopedKey(key) {
        return String(key).indexOf(DEMO_PREFIX) === 0;
    }

    function guestDataKeys() {
        var out = [];
        for (var i = 0; i < orig.length.get.call(nativeLocal); i++) {
            var k = orig.key.call(nativeLocal, i);
            if (k && !isGlobalKey(k) && !isUserScopedKey(k) && !isDemoScopedKey(k)) out.push(k);
        }
        return out;
    }

    function mapKey(key) {
        key = String(key == null ? '' : key);
        if (isGlobalKey(key)) return key;
        if (!runtime.prefix) return key;
        if (key.indexOf(runtime.prefix) === 0) return key;
        return runtime.prefix + key;
    }

    function scopedKeys() {
        var out = [];
        if (!runtime.prefix) return out;
        for (var i = 0; i < orig.length.get.call(nativeLocal); i++) {
            var k = orig.key.call(nativeLocal, i);
            if (k && k.indexOf(runtime.prefix) === 0) out.push(k);
        }
        return out;
    }

    function visibleKeys() {
        if (runtime.prefix) {
            return scopedKeys().map(function (k) { return k.slice(runtime.prefix.length); });
        }
        var out = [];
        for (var i = 0; i < orig.length.get.call(nativeLocal); i++) {
            var k = orig.key.call(nativeLocal, i);
            if (k && !isGlobalKey(k) && !isUserScopedKey(k) && !isDemoScopedKey(k)) out.push(k);
        }
        return out;
    }

    /* ── 只拦截 localStorage；sessionStorage 保持原生，避免影响演示标记 ── */
    proto.getItem = function (key) {
        if (isLocal(this)) return orig.getItem.call(this, mapKey(key));
        return orig.getItem.call(this, key);
    };
    proto.setItem = function (key, value) {
        if (isLocal(this)) return orig.setItem.call(this, mapKey(key), value);
        return orig.setItem.call(this, key, value);
    };
    proto.removeItem = function (key) {
        if (isLocal(this)) return orig.removeItem.call(this, mapKey(key));
        return orig.removeItem.call(this, key);
    };
    proto.clear = function () {
        if (isLocal(this)) {
            if (runtime.prefix) {
                scopedKeys().forEach(function (k) { orig.removeItem.call(nativeLocal, k); });
            } else {
                guestDataKeys().forEach(function (k) { orig.removeItem.call(nativeLocal, k); });
            }
            return;
        }
        return orig.clear.call(this);
    };
    proto.key = function (index) {
        if (isLocal(this)) return visibleKeys()[index] || null;
        return orig.key.call(this, index);
    };

    try {
        if (orig.length && orig.length.get) {
            Object.defineProperty(proto, 'length', {
                configurable: true,
                enumerable: orig.length.enumerable,
                get: function () {
                    if (isLocal(this)) {
                        if (runtime.prefix) return scopedKeys().length;
                        return visibleKeys().length;
                    }
                    return orig.length.get.call(this);
                }
            });
        }
    } catch (e) {
        /* 极少数浏览器不允许重定义 length；getItem/setItem 仍正常工作 */
        console.warn('[COSStorage] length 作用域接管失败', e);
    }

    /* 给后续账号体系留统一入口：user:{id} 只需传 prefix */
    window.COSStorage = {
        runtime: runtime,
        mapKey: mapKey,
        getItem: function (k) { return localStorage.getItem(k); },
        setItem: function (k, v) { localStorage.setItem(k, v); },
        removeItem: function (k) { localStorage.removeItem(k); },
        getJSON: function (k, d) {
            try {
                var raw = localStorage.getItem(k);
                return raw === null ? d : JSON.parse(raw);
            } catch (e) { return d; }
        },
        setJSON: function (k, v) {
            try { localStorage.setItem(k, JSON.stringify(v)); return true; }
            catch (e) { return false; }
        },
        clearScope: function () { localStorage.clear(); },
        clearDataScope: function () { localStorage.clear(); },
        exportKeys: function () {
            if (runtime.prefix) return scopedKeys();
            return guestDataKeys();
        },
        getSession: function () {
            try {
                var raw = orig.getItem.call(nativeLocal, SESSION_KEY);
                return raw ? JSON.parse(raw) : null;
            } catch (e) { return null; }
        },
        setSession: function (session) {
            try { orig.setItem.call(nativeLocal, SESSION_KEY, JSON.stringify(session)); return true; }
            catch (e) { return false; }
        },
        clearSession: function () {
            try { orig.removeItem.call(nativeLocal, SESSION_KEY); } catch (e) {}
        },
        getAccounts: function () {
            try {
                var raw = orig.getItem.call(nativeLocal, ACCOUNTS_KEY);
                var list = raw ? JSON.parse(raw) : [];
                return Array.isArray(list) ? list : [];
            } catch (e) { return []; }
        },
        setAccounts: function (list) {
            try { orig.setItem.call(nativeLocal, ACCOUNTS_KEY, JSON.stringify(list || [])); return true; }
            catch (e) { return false; }
        },
        globalGetItem: function (key) {
            try { return orig.getItem.call(nativeLocal, String(key)); } catch (e) { return null; }
        },
        globalSetItem: function (key, value) {
            try { orig.setItem.call(nativeLocal, String(key), String(value)); return true; }
            catch (e) { return false; }
        },
        globalRemoveItem: function (key) {
            try { orig.removeItem.call(nativeLocal, String(key)); } catch (e) {}
        },
        globalGetJSON: function (key, fallback) {
            try {
                var raw = orig.getItem.call(nativeLocal, String(key));
                return raw === null ? fallback : JSON.parse(raw);
            } catch (e) { return fallback; }
        },
        globalSetJSON: function (key, value) {
            try { orig.setItem.call(nativeLocal, String(key), JSON.stringify(value)); return true; }
            catch (e) { return false; }
        },
        keyPrefixForUser: function (userId) { return 'user:' + String(userId) + '::'; },
        removeUserScope: function (userId) {
            var p = 'user:' + String(userId) + '::';
            for (var i = orig.length.get.call(nativeLocal) - 1; i >= 0; i--) {
                var k = orig.key.call(nativeLocal, i);
                if (k && k.indexOf(p) === 0) orig.removeItem.call(nativeLocal, k);
            }
        },
        setScope: function (scope, prefix) {
            runtime.scope = scope || runtime.scope;
            runtime.prefix = prefix == null ? runtime.prefix : String(prefix);
            runtime.mode = scope || runtime.mode;
        }
    };
})();
