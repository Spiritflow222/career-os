/* ============================================================
   oauth-config.js | Career OS — OAuth 接入配置位
   说明：这里只放前端可见的公开参数，绝不能放 Client Secret。
   知乎 OAuth 的 App ID / 回调地址确定后，把 enabled 改为 true 并填好字段。
   ============================================================ */
window.COS_OAUTH = window.COS_OAUTH || {
    zhihu: {
        enabled: false,
        clientId: '',
        redirectUri: '',
        authUrl: '',
        scope: '',
        stateKey: 'cos_oauth_state'
    }
};

window.COSOAuth = (function () {
    function config(provider) {
        return (window.COS_OAUTH && window.COS_OAUTH[provider || 'zhihu']) || null;
    }
    function isConfigured(provider) {
        var c = config(provider);
        return !!(c && c.enabled && c.clientId && c.redirectUri && c.authUrl);
    }
    function buildAuthUrl(provider) {
        var c = config(provider);
        if (!isConfigured(provider)) return '';
        var state = '';
        try {
            var a = new Uint8Array(16);
            crypto.getRandomValues(a);
            state = Array.prototype.map.call(a, function (n) { return ('0' + n.toString(16)).slice(-2); }).join('');
            sessionStorage.setItem(c.stateKey, state);
        } catch (e) {
            state = String(Date.now()) + Math.random().toString(16).slice(2, 10);
        }
        var url = c.authUrl;
        var joiner = url.indexOf('?') === -1 ? '?' : '&';
        return url + joiner + [
            'response_type=code',
            'client_id=' + encodeURIComponent(c.clientId),
            'redirect_uri=' + encodeURIComponent(c.redirectUri),
            'scope=' + encodeURIComponent(c.scope || ''),
            'state=' + encodeURIComponent(state)
        ].join('&');
    }
    function start(provider) {
        var url = buildAuthUrl(provider);
        if (!url) return false;
        window.location.href = url;
        return true;
    }
    return {
        config: config,
        isConfigured: isConfigured,
        buildAuthUrl: buildAuthUrl,
        start: start
    };
})();
