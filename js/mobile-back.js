/* Career OS · 手机物理返回键适配
   目标：手机系统返回键与页面左上角「返回」走同一套层级。
   - 先关最上层可见浮层（全屏 overlay / sheet / 预览 / 确认弹窗）
   - 再点页面自己的左上角返回按钮
   - 首页内：浮层关完后，非首页 tab 先回首页 tab；首页根不再乱跳
*/
(function () {
    if (window.__cosMobileBackReady) return;
    window.__cosMobileBackReady = true;

    var guardState = { __cosBackGuard: true };
    var suppressPop = false;
    var navLock = false;

    function isVisible(el) {
        if (!el) return false;
        var r = el.getBoundingClientRect();
        var s = window.getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
    }

    function pushGuard() {
        try {
            if (history.state && history.state.__cosBackGuard) return;
            history.pushState(guardState, '', location.href);
        } catch (e) {}
    }

    function layerZ(el) {
        var z = parseInt(window.getComputedStyle(el).zIndex, 10);
        return isFinite(z) ? z : 0;
    }

    function topLayer() {
        var nodes = Array.prototype.slice.call(document.querySelectorAll(
            '.file-preview-overlay.show,.crop-overlay.show,.modal-overlay.show,.overlay-detail.show,.task-sheet.show,.sheet-overlay.show,.overlay-page.show'
        )).filter(isVisible);
        if (!nodes.length) return null;
        var indexed = nodes.map(function (el, i) { return { el: el, i: i, z: layerZ(el) }; });
        indexed.sort(function (a, b) { return a.z - b.z || a.i - b.i; });
        return indexed[indexed.length - 1].el;
    }

    function visibleButton(root, selectors) {
        var list = root.querySelectorAll(selectors);
        for (var i = 0; i < list.length; i++) {
            if (isVisible(list[i])) return list[i];
        }
        return null;
    }

    function closeTopLayer() {
        var top = topLayer();
        if (!top) return false;

        // 1) 先找页面自己写好的返回 / 关闭控件
        var direct = visibleButton(top, '.overlay-back,.gd-back,.wb-back,.fp-close,.sheet-close,.modal-cancel,.task-sheet-close,.tf-btn-cancel,.close');
        if (direct) { direct.click(); return true; }

        // 2) 兼容只有文字按钮或 aria-label 的弹层
        var btns = top.querySelectorAll('button,[role="button"],a');
        for (var i = 0; i < btns.length; i++) {
            var b = btns[i];
            if (!isVisible(b)) continue;
            var txt = (b.textContent || '').replace(/\s+/g, '').trim();
            var aria = (b.getAttribute('aria-label') || '').replace(/\s+/g, '').trim();
            if (/^(取消|关闭|返回|×)$/.test(txt) || /^(关闭|返回|取消)/.test(aria)) {
                b.click();
                return true;
            }
        }

        // 3) 兼容点击遮罩层自身关闭
        var on = top.getAttribute('onclick') || '';
        if (/close/i.test(on)) { top.click(); return true; }
        return false;
    }

    function clickPageBack() {
        var btn = visibleButton(document, '.nav-back,.back-btn');
        if (!btn) btn = visibleButton(document, '[onclick*="handleBack"],[onclick*="goBack"]');
        if (!btn) return false;

        var hrefBefore = location.href;
        suppressPop = true;
        navLock = true;
        try { btn.click(); } catch (e) {}

        setTimeout(function () {
            suppressPop = false;
            navLock = false;
            // 有些返回按钮只是弹确认框，页面没走；这时补回 guard，下一次返回仍能接管
            if (location.href === hrefBefore && document.visibilityState !== 'hidden') pushGuard();
        }, 500);
        return true;
    }

    function runCustomBack() {
        if (typeof window.COS_MOBILE_BACK !== 'function') return false;
        try { return !!window.COS_MOBILE_BACK(); } catch (e) { return false; }
    }

    function isIndexPage() {
        var p = (location.pathname || '').toLowerCase();
        return p === '/' || /\/index\.html$/.test(p);
    }

    function pageFile() {
        var p = location.pathname || '';
        return p.substring(p.lastIndexOf('/') + 1).toLowerCase();
    }

    var PAGE_PARENTS = {
        'about.html': 'settings.html',
        'ai-analysis.html': 'assessment.html?view=result',
        'ai-chat.html': 'index.html',
        'assessment.html': 'index.html?tab=explore',
        'career-vision.html': 'index.html?tab=explore',
        'civil-service.html': 'index.html?tab=explore',
        'community-post.html': 'index.html?tab=community',
        'company-detail.html': 'index.html?tab=explore',
        'courses.html': 'index.html?tab=explore',
        'feedback-admin.html': 'index.html?tab=profile',
        'growth-timeline.html': 'index.html?tab=profile',
        'guide.html': 'index.html',
        'help.html': 'settings.html',
        'interview-bank.html': 'index.html?tab=prepare',
        'job-favorites.html': 'index.html?tab=prepare',
        'job-management.html': 'index.html?tab=prepare',
        'membership.html': 'index.html?tab=profile',
        'mentors.html': 'index.html?tab=prepare',
        'onboarding-profile.html': 'index.html',
        'privacy.html': 'settings.html',
        'settings.html': 'index.html?tab=profile',
        'skill-learning.html': 'index.html?tab=prepare',
        'work-experience.html': 'index.html?tab=prepare'
    };

    function navigateUp() {
        if (navLock) return 'ignore';
        if (runCustomBack()) return 'stay';
        if (closeTopLayer()) return 'stay';

        if (clickPageBack()) return 'leave';

        if (isIndexPage()) {
            var home = document.getElementById('page-home');
            if (home && !home.classList.contains('active') && typeof window.switchTab === 'function') {
                window.switchTab(0);
                return 'stay';
            }
            // 首页根：不再用 history.back() 乱跳，交给系统退出 / 返回上一级浏览器记录
            return 'root';
        }

        var parent = PAGE_PARENTS[pageFile()];
        if (parent) { location.href = parent; return 'leave'; }
        return 'root';
    }

    window.addEventListener('popstate', function () {
        if (suppressPop) { suppressPop = false; return; }
        if (navLock) return;
        var result = navigateUp();
        if (result === 'stay' && document.visibilityState !== 'hidden') pushGuard();
    });

    // 每个页面进入时压一条 guard，让系统返回键先触发 popstate，而不是直接关闭 WebView
    pushGuard();
})();
