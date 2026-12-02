/* ============================================================
   reminders.js | Career OS — 任务提醒（本地原型）
   产品没有服务端定时推送，因此采用：
   1) 页面打开时检查是否已到提醒时间；
   2) 当天只提醒一次；
   3) 有系统通知权限时发系统通知，否则在页面内显示提醒条。
   由 server.js 统一注入到所有 HTML 页面。
   ============================================================ */
(function () {
  'use strict';

  var SETTINGS_KEY = 'cos_notify_settings';
  var LAST_KEY = 'cos_notify_last';
  var DEFAULT_TIME = '20:00';

  function readSettings() {
    /* 默认关闭：只有用户在设置页主动打开「任务提醒」才会提醒 */
    var out = { task: false, time: DEFAULT_TIME };
    try {
      var raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return out;
      var v = JSON.parse(raw);
      out.task = !!(v && v.task === true);
      var t = v && String(v.time || '');
      if (/^\d{2}:\d{2}$/.test(t)) out.time = t;
    } catch (e) {}
    return out;
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function timeKey(d) {
    d = d || new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function todayStart() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function readStore() {
    try {
      var raw = localStorage.getItem('career_os_store');
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function openTasks() {
    var store = readStore();
    var tasks = Array.isArray(store.dailyTasks) ? store.dailyTasks : [];
    return tasks.filter(function (t) { return t && !t.done; });
  }

  function dueGoals() {
    var goals = [];
    try {
      var raw = localStorage.getItem('cos_goals_data');
      goals = raw ? JSON.parse(raw) : [];
    } catch (e) { goals = []; }
    if (!Array.isArray(goals)) return [];
    var today = dateKey();
    return goals.filter(function (g) {
      if (!g || g.done) return false;
      var end = String(g.end || g.due || g.deadline || '').slice(0, 10);
      return /^\d{4}-\d{2}-\d{2}$/.test(end) && end <= today;
    });
  }

  function taskName(t) {
    return String((t && (t.name || t.title)) || '今日任务');
  }

  function buildMessage() {
    var tasks = openTasks();
    var goals = dueGoals();
    var title = 'Career OS · 今天该推进一下了';
    var parts = [];

    if (tasks.length) {
      title = '今天还有 ' + tasks.length + ' 个任务没完成';
      parts.push(tasks.slice(0, 3).map(function (t) { return '「' + taskName(t) + '」'; }).join('、'));
      if (tasks.length > 3) parts[0] += ' 等';
    }
    if (goals.length) {
      var names = goals.slice(0, 2).map(function (g) {
        return '「' + String(g.title || g.name || '阶段目标').replace(/^🎯\s*/, '') + '」';
      }).join('、');
      parts.push('阶段目标已到截止时间：' + names);
    }
    if (!parts.length) {
      parts.push('今天还没有安排任务。去首页定 3 件能推进目标的小事。');
    }
    return { title: title, body: parts.join('；') };
  }

  function canUseSystemNotify() {
    try {
      return !!window.isSecureContext && 'Notification' in window;
    } catch (e) { return false; }
  }

  function permission() {
    try {
      if (!canUseSystemNotify()) return 'unsupported';
      return Notification.permission;
    } catch (e) { return 'unsupported'; }
  }

  function ensurePermission() {
    return new Promise(function (resolve) {
      if (!canUseSystemNotify()) { resolve('unsupported'); return; }
      if (Notification.permission === 'granted' || Notification.permission === 'denied') {
        resolve(Notification.permission);
        return;
      }
      try {
        Notification.requestPermission().then(function (p) { resolve(p); }, function () { resolve('denied'); });
      } catch (e) { resolve('denied'); }
    });
  }

  function systemNotify(title, body) {
    if (permission() !== 'granted') return false;
    try {
      var n = new Notification(title, { body: body, tag: 'career-os-task-reminder', renotify: true });
      setTimeout(function () { try { n.close(); } catch (e) {} }, 10000);
      return true;
    } catch (e) { return false; }
  }

  function removeBanner() {
    var old = document.getElementById('cos-reminder-banner');
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function showBanner(title, body) {
    removeBanner();
    if (!document.body) return;
    var box = document.createElement('div');
    box.id = 'cos-reminder-banner';
    box.setAttribute('role', 'alert');
    box.style.cssText = [
      'position:fixed', 'left:14px', 'right:14px', 'top:14px', 'z-index:3000',
      'background:#fff', 'border:1px solid #CCFBF1', 'border-left:4px solid #0F766E',
      'border-radius:14px', 'box-shadow:0 10px 30px rgba(15,23,42,.18)',
      'padding:13px 13px 12px', 'font-family:inherit', 'max-width:420px',
      'margin:0 auto', 'animation:cosReminderIn .25s ease both'
    ].join(';');

    var style = document.createElement('style');
    style.textContent = '@keyframes cosReminderIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}';
    box.appendChild(style);

    var t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:calc(14px * var(--cos-fs,1));font-weight:800;color:#0F172A;line-height:1.45;padding-right:26px';
    box.appendChild(t);

    var b = document.createElement('div');
    b.textContent = body;
    b.style.cssText = 'font-size:calc(12px * var(--cos-fs,1));color:#475569;line-height:1.6;margin-top:5px';
    box.appendChild(b);

    var row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:10px';
    var go = document.createElement('button');
    go.type = 'button';
    go.textContent = '去首页看看';
    go.style.cssText = 'border:none;background:#0F766E;color:#fff;border-radius:9px;padding:8px 12px;font-family:inherit;font-size:calc(12px * var(--cos-fs,1));font-weight:700;cursor:pointer';
    go.onclick = function () { window.location.href = 'index.html'; };
    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '稍后';
    close.style.cssText = 'border:none;background:#F1F5F9;color:#64748B;border-radius:9px;padding:8px 12px;font-family:inherit;font-size:calc(12px * var(--cos-fs,1));font-weight:600;cursor:pointer';
    close.onclick = removeBanner;
    row.appendChild(go);
    row.appendChild(close);
    box.appendChild(row);

    document.body.appendChild(box);
    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 12000);
  }

  function fire(force) {
    var s = readSettings();
    if (!s.task && !force) return false;

    var nowTime = timeKey();
    if (!force && nowTime < s.time) return false;

    var stamp = dateKey() + '@' + s.time;
    var last = '';
    try { last = localStorage.getItem(LAST_KEY) || ''; } catch (e) {}
    if (!force && last === stamp) return false;
    try { localStorage.setItem(LAST_KEY, stamp); } catch (e) {}

    var msg = buildMessage();
    if (!systemNotify(msg.title, msg.body)) showBanner(msg.title, msg.body);
    return true;
  }

  function test() {
    return ensurePermission().then(function (p) {
      var msg = buildMessage();
      if (p !== 'granted' || !systemNotify(msg.title, msg.body)) showBanner(msg.title, msg.body);
      return p;
    });
  }

  function status() {
    var p = permission();
    if (p === 'unsupported') return '当前环境不支持系统通知，到点用页面内提醒';
    if (p === 'granted') return '系统通知已授权 · 页面打开时到点提醒';
    if (p === 'denied') return '系统通知未授权，到点用页面内提醒';
    return '开启后会申请系统通知权限，未授权则用页面内提醒';
  }

  window.COSReminders = {
    settings: readSettings,
    ensurePermission: ensurePermission,
    test: test,
    status: status,
    fire: function () { return fire(false); }
  };

  /* 页面打开后先查一次，之后每分钟查一次；回到前台时再查一次 */
  setTimeout(function () { fire(false); }, 2500);
  setInterval(function () { fire(false); }, 60000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) fire(false);
  });
})();
