/* ============================================================
   mainline.js | Career OS — 新手主线 / 成长主线
   数据全部从现有 localStorage / Store 计算，不新建第二套任务系统。
   键前缀由 js/storage-scope.js 统一处理，天然兼容 cosdemo::。
   ============================================================ */
(function () {
  'use strict';

  var STEPS = [
    {
      id: 1, icon: '01', title: '选定目标（测评可选）',
      why: '先把目标定下来。你可以在测评推荐里选，也可以直接去岗位库或自己写；测评只是帮你理解方向，不是前置门槛。',
      gain: '至少选定 1 个目标岗位；如果做了测评，还会得到 RIASEC 代码。',
      cta: '去选目标', href: 'index.html?tab=explore&pickGoal=1',
      secondaryCta: '先做职业测评', secondaryHref: 'assessment.html'
    },
    {
      id: 2, icon: '02', title: '设定当前阶段目标',
      why: '把一个大目标拆成几个能推进的阶段。可以自己在职业图景拆，也可以让 AI 目标工作台给建议。',
      gain: '首页的今日任务有了真实来源。',
      cta: '去职业图景拆阶段', href: 'career-vision.html',
      secondaryCta: '让 AI 目标工作台帮我拆', secondaryHref: 'ai-chat.html?wb=goal'
    },
    {
      id: 3, icon: '03', title: '设定今日任务',
      why: '不用一次看完整条路线。自己加一条，或者让 AI 按阶段目标排今天。',
      gain: '今天有明确要做的几件事，知道先做哪一格。',
      cta: '去首页设今日任务', href: 'index.html'
    },
    {
      id: 4, icon: '04', title: '用一次准备工具，看到时间轴变化',
      why: '简历、作品集、证书、技能都是你能力的证据，不只是文件。上传后会自动进入成长时间轴。',
      gain: '时间轴出现一条真实记录，后面的 AI 分析也有材料。',
      cta: '去准备页上传', href: 'index.html?tab=prepare',
      secondaryCta: '打开成长时间轴', secondaryHref: 'growth-timeline.html'
    },
    {
      id: 5, icon: '05', title: '用一次 AI「帮我理方向」',
      why: 'AI 会读你已有的资料，不让你重复填写。先判断当前最该聚焦的问题，再给可选路径。',
      gain: '得到 3 条路径，以及每条路径的下一步动作。',
      cta: '去 AI 职业顾问', href: 'ai-chat.html?quick=clarify'
    },
    {
      id: 6, icon: '06', title: '用一次「职业真相核查」',
      why: '把一句职业说法拆成成立范围、正反论据和条件判断，不被单一帖子带跑。',
      gain: '得到一份带证据边界的核查报告。',
      cta: '去职业真相核查', href: 'ai-chat.html?wb=myth'
    },
    {
      id: 7, icon: '07', title: '用一次「岗位竞争力」，补一条能力',
      why: 'AI 会读你的目标、证据和成长记录，给出准备度和补强路径；看到缺口就去补一条。',
      gain: '知道下一步补什么，并在技能库留下一条已掌握能力。',
      cta: '去岗位竞争力', href: 'ai-chat.html?wb=competitiveness',
      secondaryCta: '去补一条能力', secondaryHref: 'index.html?tab=explore&gap=1'
    }
  ];

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }

  function asArray(v) { return Array.isArray(v) ? v : []; }
  function num(v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; }

  function getStoreValue(key, fallback) {
    try {
      if (typeof Store !== 'undefined' && Store && typeof Store.get === 'function') {
        var v = Store.get(key);
        return v == null ? fallback : v;
      }
    } catch (e) {}
    var root = readJSON('career_os_store', {});
    return (root && root[key] != null) ? root[key] : fallback;
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function getAssessment() {
    var a = getStoreValue('assessment', null);
    return (a && typeof a === 'object') ? a : null;
  }

  function getCareerGoals() {
    return asArray(getStoreValue('careerGoal', []));
  }

  function getDailyTasks() {
    return asArray(getStoreValue('dailyTasks', []));
  }

  function getEvidence() {
    var resume = asArray(readJSON('cos_resume_data', []));
    var cert = asArray(readJSON('cos_cert_data', []));
    var portfolio = asArray(readJSON('cos_portfolio_data', []));
    var skills = asArray(readJSON('cos_skills', []));
    return {
      resume: resume.length,
      cert: cert.length,
      portfolio: portfolio.length,
      skills: skills.length,
      mastered: skills.filter(function (s) { return !!(s && s.mastered); }).length,
      total: resume.length + cert.length + portfolio.length + skills.length
    };
  }

  function getGoalBreakdown() {
    var goals = asArray(readJSON('cos_goals_data', []));
    var withMilestones = goals.filter(function (g) {
      return g && asArray(g.milestones).length > 0;
    });
    var currentStage = '';
    var currentMilestone = null;
    var primaryGoal = null;
    var nextSubtask = '';
    for (var i = 0; i < withMilestones.length && !currentStage; i++) {
      var ms = asArray(withMilestones[i].milestones);
      for (var j = 0; j < ms.length; j++) {
        if (ms[j] && !ms[j].done) {
          currentStage = ms[j].name || ms[j].title || '';
          currentMilestone = ms[j];
          primaryGoal = withMilestones[i];
          var subs = asArray(ms[j].subtasks);
          for (var k = 0; k < subs.length; k++) {
            if (subs[k] && !subs[k].done) {
              nextSubtask = subs[k].name || subs[k].title || '';
              break;
            }
          }
          break;
        }
      }
    }
    if (!primaryGoal && withMilestones.length) {
      primaryGoal = withMilestones[0];
      var firstMs = asArray(primaryGoal.milestones)[0];
      if (firstMs) {
        currentMilestone = firstMs;
        currentStage = firstMs.name || firstMs.title || '';
        var firstSubs = asArray(firstMs.subtasks);
        for (var s = 0; s < firstSubs.length; s++) {
          if (firstSubs[s] && !firstSubs[s].done) {
            nextSubtask = firstSubs[s].name || firstSubs[s].title || '';
            break;
          }
        }
      }
    }

    var stageDone = 0;
    var stageTotal = 0;
    var subtaskDone = 0;
    var subtaskTotal = 0;
    if (primaryGoal) {
      var pms = asArray(primaryGoal.milestones);
      stageTotal = pms.length;
      pms.forEach(function (m) {
        if (m && m.done) stageDone++;
        asArray(m && m.subtasks).forEach(function (sub) {
          subtaskTotal++;
          if (sub && sub.done) subtaskDone++;
        });
      });
    }
    var stagePct = stageTotal ? Math.round(stageDone / stageTotal * 100) : 0;
    var nextAction = nextSubtask || (currentStage ? ('完成「' + currentStage + '」阶段') : '');

    return {
      goals: withMilestones,
      primaryGoal: primaryGoal,
      currentStage: currentStage,
      currentMilestone: currentMilestone,
      stageDone: stageDone,
      stageTotal: stageTotal,
      stagePct: stagePct,
      subtaskDone: subtaskDone,
      subtaskTotal: subtaskTotal,
      nextSubtask: nextSubtask,
      nextAction: nextAction
    };
  }

  function getFlags() {
    return {
      aiDirection: num(readJSON('cos_mainline_ai_direction', 0)) === 1,
      tasksConfirmed: num(readJSON('cos_mainline_tasks_confirmed', 0)) === 1,
      timelineSeen: num(readJSON('cos_mainline_timeline_seen', 0)) === 1,
      gapCompleted: num(readJSON('cos_mainline_gap_completed', 0)) === 1,
      completedAt: num(readJSON('cos_mainline_completed_at', 0)) === 1
    };
  }

  function compute() {
    var goals = getCareerGoals();
    var daily = getDailyTasks();
    var plan = readJSON('cos_daily_plan', null);
    var breakdown = getGoalBreakdown();
    var evidence = getEvidence();
    var growth = asArray(readJSON('cos_growth_events', []));
    var cwHistory = asArray(readJSON('cos_competitiveness_history', []));
    var sessions = asArray(readJSON('cos_interview_sessions', []));
    var mythReports = asArray(readJSON('cos_myth_reports', []));
    var flags = getFlags();

    var prepTypes = ['resume', 'portfolio', 'cert', 'skill'];
    var growthPrep = growth.some(function (e) {
      return e && prepTypes.indexOf(e.type) !== -1;
    });

    var planToday = !!(plan && String(plan.date || '') === todayKey());
    var todayDone = daily.filter(function (t) { return t && t.done; }).length;
    var todayOpen = daily.filter(function (t) { return t && !t.done; }).slice(0, 3).map(function (t) {
      return { name: t.name || '今日任务', time: t.time || t.slot || '今天', tag: t.tag || '' };
    });
    var growthSorted = growth.slice().sort(function (a, b) {
      return num(b && (b.date || b.createdAt)) - num(a && (a.date || a.createdAt));
    });
    var latestEvents = growthSorted.slice(0, 3).map(function (e) {
      return { type: e.type || 'note', title: e.title || '', summary: e.summary || '', date: e.date || e.createdAt || 0 };
    });
    var cw0 = cwHistory[0] || null;
    var latestCw = cw0 ? {
      role: cw0.role || '', company: cw0.company || '', readiness: num(cw0.readiness),
      verdict: cw0.verdict || '', createdAt: cw0.createdAt || 0
    } : null;

    var doneMap = {
      1: goals.length > 0,
      2: breakdown.goals.length > 0,
      3: daily.length > 0,
      4: evidence.total > 0 && flags.timelineSeen && growthPrep,
      5: flags.aiDirection,
      6: mythReports.length > 0,
      7: cwHistory.length > 0 && evidence.mastered > 0
    };
    if (flags.completedAt) {
      for (var c = 1; c <= STEPS.length; c++) doneMap[c] = true;
    }

    var steps = STEPS.map(function (s) {
      return {
        id: s.id, icon: s.icon, title: s.title, why: s.why, gain: s.gain,
        cta: s.cta, href: s.href, done: !!doneMap[s.id],
        secondaryCta: s.secondaryCta || '', secondaryHref: s.secondaryHref || ''
      };
    });

    var doneCount = steps.filter(function (s) { return s.done; }).length;
    if (doneCount === steps.length && !flags.completedAt) {
      setFlag('cos_mainline_completed_at');
    }
    var current = null;
    for (var k = 0; k < steps.length; k++) {
      if (!steps[k].done) { current = steps[k]; break; }
    }

    var goalName = '';
    if (goals.length) {
      goalName = goals[0].name || goals[0].title || goals[0].job || '';
    }

    return {
      steps: steps,
      doneCount: doneCount,
      total: steps.length,
      allDone: doneCount === steps.length,
      current: current,
      goalName: goalName,
      goalCount: goals.length,
      currentStage: breakdown.currentStage,
      currentMilestone: breakdown.currentMilestone,
      stageDone: breakdown.stageDone,
      stageTotal: breakdown.stageTotal,
      stagePct: breakdown.stagePct,
      subtaskDone: breakdown.subtaskDone,
      subtaskTotal: breakdown.subtaskTotal,
      nextSubtask: breakdown.nextSubtask,
      nextAction: breakdown.nextAction,
      todayDone: todayDone,
      todayTotal: daily.length,
      todayOpen: todayOpen,
      evidence: evidence,
      evidenceCount: evidence.total,
      growthCount: growth.length,
      latestEvents: latestEvents,
      latestCw: latestCw,
      cwHistoryCount: cwHistory.length,
      interviewSessionCount: sessions.length,
      mythReportCount: mythReports.length,
      planToday: planToday
    };
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function pct(n, total) {
    if (!total) return 0;
    return Math.max(0, Math.min(100, Math.round(n / total * 100)));
  }

  function renderHomeCard() {
    var el = document.getElementById('mainline-card');
    if (!el) return;
    var d = compute();
    var label, badge, main, icon, cls;

    if (d.allDone) {
      label = '成长主线';
      icon = '长';
      badge = d.total + '/' + d.total;
      cls = 'ml-mini is-growth';
      main = d.nextAction ? ('下一步：' + d.nextAction) : (d.goalName ? ('目标：' + d.goalName) : '先选一个目标岗位');
    } else {
      label = '新手主线';
      icon = '新';
      badge = d.doneCount + '/' + d.total;
      cls = 'ml-mini';
      main = d.current ? ('下一步：' + d.current.title) : '主线已完成';
    }

    var barPct = d.allDone ? 100 : pct(d.doneCount, d.total);

    el.innerHTML =
      '<div class="' + cls + '" data-tour="guide" onclick="location.href=\'guide.html\'" role="button" aria-label="打开' + label + '，已完成 ' + barPct + '%">' +
        '<span class="ml-mini-icon">' + icon + '</span>' +
        '<span class="ml-mini-label">' + label + '</span>' +
        '<span class="ml-mini-badge">' + badge + '</span>' +
        '<span class="ml-mini-main">' + esc(main) + '</span>' +
        '<span class="ml-mini-arrow">›</span>' +
        '<div class="ml-mini-track"><i style="width:' + barPct + '%"></i></div>' +
      '</div>';
  }

  function renderProfileEntry() {
    var d = compute();
    var textEl = document.getElementById('mainline-menu-text');
    var extraEl = document.getElementById('mainline-menu-extra');
    if (textEl) textEl.textContent = d.allDone ? '成长主线' : '新手主线';
    if (extraEl) extraEl.textContent = d.allDone ? '新手任务已完成' : (d.doneCount + '/' + d.total);
  }

  function renderAll() {
    renderHomeCard();
    renderProfileEntry();
  }

  function setFlag(key) {
    try { localStorage.setItem(key, '1'); } catch (e) {}
  }

  function goStep(id) {
    var step = null;
    for (var i = 0; i < STEPS.length; i++) {
      if (STEPS[i].id === id) { step = STEPS[i]; break; }
    }
    if (!step) return;
    window.location.href = step.href;
  }

  function goSecondary(id) {
    var step = null;
    for (var i = 0; i < STEPS.length; i++) {
      if (STEPS[i].id === id) { step = STEPS[i]; break; }
    }
    if (!step || !step.secondaryHref) return;
    if (id === 4) setFlag('cos_mainline_timeline_seen');
    window.location.href = step.secondaryHref;
  }

  function skipStep(id) {
    var cards = document.querySelectorAll('[data-step-card]');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].getAttribute('data-step-card') === String(id)) {
        var next = cards[i + 1];
        if (next) next.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }
  }

  function scrollCurrent() {
    var el = document.querySelector('.step-card.is-current') || document.querySelector('.step-card:not(.is-done)') || document.querySelector('.guide-final');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function clearFlags() {
    try {
      localStorage.removeItem('cos_mainline_tasks_confirmed');
      localStorage.removeItem('cos_mainline_timeline_seen');
      localStorage.removeItem('cos_mainline_ai_direction');
      localStorage.removeItem('cos_mainline_gap_completed');
      localStorage.removeItem('cos_mainline_completed_at');
    } catch (e) {}
  }

  window.COSMainline = {
    steps: STEPS,
    data: compute,
    renderAll: renderAll,
    renderHomeCard: renderHomeCard,
    renderProfileEntry: renderProfileEntry,
    goStep: goStep,
    goSecondary: goSecondary,
    skipStep: skipStep,
    scrollCurrent: scrollCurrent,
    clearFlags: clearFlags
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderAll);
  } else {
    renderAll();
  }
  window.addEventListener('pageshow', renderAll);
})();
