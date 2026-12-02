(function(){
  var KEY = 'cos_home_tour_v2';
  /* 注册/游客填完资料（或跳过资料）后置 1：进首页必须先把 5 步走完，期间不能点别的 */
  var FIRST_KEY = 'cos_first_run_tour';
  var steps = [
    {
      sel: '[data-tour="goal"]',
      title: '先做职业测评，再选目标',
      text: '点这里开始测评。做完在结果页勾选目标岗位；推荐里没有你的目标，就点「我的目标不在里面」，去岗位库自己选。'
    },
    {
      sel: '[data-tour="goals"]',
      title: '目标不是一次定死的',
      text: '首页「当前目标」会显示你选中的岗位。想拆阶段或换方向，可以去职业图景页；也可以到 AI 目标工作台，让 AI 推荐并帮你拆。'
    },
    {
      sel: '[data-tour="tasks"]',
      title: '今天只做今天的事',
      text: '「今日任务安排」可以自己创建，也可以切到「AI 建议」让 AI 按目标和阶段排今天。不用一次看完整条路线。'
    },
    {
      sel: '[data-tour="prepare"]',
      title: '成长记录从这里进',
      text: '「准备」页放简历、作品集、证书和技能。上传后会自动进入成长时间轴，后面的 AI 分析也读这些材料。'
    },
    {
      sel: '[data-tour="ai"]',
      title: '顶部 AI 是总控台',
      text: '它会读你的测评、目标、简历、作品集和时间轴，帮你整理方向。完整 7 步主线在首页细条里，随时可以回看。'
    }
  ];

  var idx = 0;
  var active = false;
  var layer = null;
  var spot = null;
  var bubble = null;
  var obs = null;
  var hlEl = null;
  var followEl = null;
  var timer = null;
  var token = 0;
  var forced = false;      /* 首次进入：必须走完 5 步，隐藏「跳过」、忽略 Esc */

  function $(id){ return document.getElementById(id); }
  function query(sel){ try{ return document.querySelector(sel); }catch(e){ return null; } }
  function isSeen(){ try{ return localStorage.getItem(KEY) === '1'; }catch(e){ return false; } }
  function markSeen(){ try{ localStorage.setItem(KEY, '1'); }catch(e){} }
  function needFirstRun(){ try{ return localStorage.getItem(FIRST_KEY) === '1'; }catch(e){ return false; } }
  function clearFirstRun(){ try{ localStorage.removeItem(FIRST_KEY); }catch(e){} }
  function scrollTop(){ return window.pageYOffset || document.documentElement.scrollTop || 0; }
  function scrollLeft(){ return window.pageXOffset || document.documentElement.scrollLeft || 0; }
  function docHeight(){
    return Math.max(document.documentElement.scrollHeight || 0, document.body ? document.body.scrollHeight : 0, window.innerHeight);
  }

  /* 电脑端会把页面整体装进 #cos-scroll 这个滚动容器（手机屏居中），
     可视高度 / 内容高度都必须以它为准，否则滚动上限会被算成 0、永远不滚。 */
  function scrollerEl(){ return document.getElementById('cos-scroll'); }
  function viewHeight(){
    var sc = scrollerEl();
    var h = sc ? sc.clientHeight : 0;
    return h || window.innerHeight;
  }
  function contentHeight(){
    var sc = scrollerEl();
    if(sc) return Math.max(sc.scrollHeight || 0, sc.clientHeight || 0);
    return docHeight();
  }

  function renderDots(){
    var host = $('tourDots');
    if(!host) return;
    host.innerHTML = steps.map(function(s, i){
      return '<i class="' + (i === idx ? 'on' : '') + '"></i>';
    }).join('');
  }

  function isFixedish(el){
    var sc = scrollerEl();
    var p = el;
    while(p && p !== document.body && p !== document.documentElement && p !== sc){
      if(window.getComputedStyle(p).position === 'fixed') return true;
      p = p.parentElement;
    }
    return false;
  }

  function isVisible(el){
    if(!el) return false;
    var r = el.getBoundingClientRect();
    if(r.width <= 0 || r.height <= 0) return false;
    var s = window.getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity || '1') > 0;
  }

  function barHeight(){
    var bar = document.querySelector('.tab-bar');
    if(!bar || !isVisible(bar)) return 0;
    return bar.getBoundingClientRect().height;
  }

  /* 目标是不是顶部导航里的按钮（AI 总控台那一步） */
  function inTopNav(el){
    var nav = document.querySelector('.top-nav');
    return !!(nav && el && nav.contains(el));
  }

  /* 高亮：元素本体加一圈白描边（框永远跟元素走），遮罩由一层绝对定位的
     洞（spot）画出来。洞用的是「文档坐标 = 元素视口坐标 + 当前滚动量」，
     和页面内容同一个坐标系，所以滚动、地址栏伸缩都不会让洞和元素错位。 */
  function clearHighlight(){
    if(hlEl) hlEl.classList.remove('tour-hl');
    hlEl = null;
    if(spot){ spot.classList.remove('on'); spot.style.width = '0px'; spot.style.height = '0px'; }
  }

  function highlight(el){
    clearHighlight();
    el.classList.add('tour-hl');
    hlEl = el;
  }

  /* 亮洞：以「遮罩层自身」的矩形为原点换算，手机上是整页坐标，
     电脑端页面被装进居中的手机屏（#cos-scroll）时也不会整体偏移。
     遮罩用洞的 9999px 外阴影画，只有量到有效矩形才加 .on 打开（量不到就不压暗）。 */
  function positionHole(target){
    if(!target || !spot) return;
    if(!layer) layer = $('tourLayer');
    var r = target.getBoundingClientRect();
    var pad = 4;
    if(!layer || !r.width || !r.height){ spot.classList.remove('on'); return; }
    var lr = layer.getBoundingClientRect();
    spot.style.left = Math.round(r.left - lr.left - pad) + 'px';
    spot.style.top = Math.round(r.top - lr.top - pad) + 'px';
    spot.style.width = Math.round(r.width + pad * 2) + 'px';
    spot.style.height = Math.round(r.height + pad * 2) + 'px';
    spot.classList.add('on');
  }

  /* 气泡放上方还是下方：很高的模块、或者目标偏下，就放上方，把下方留给要指的模块 */
  function decideTopBubble(target){
    if(!target) return false;
    var vh = viewHeight();
    var r = target.getBoundingClientRect();
    if(r.height > vh * 0.45) return true;
    if(isFixedish(target) && r.top > vh * 0.5) return true;
    return (r.top + r.height / 2) > vh * 0.5;
  }

  function placeBubble(target, topBubble){
    if(!bubble) return;
    bubble.classList.toggle('at-top', !!topBubble);
  }

  /* 滚动：把目标放进「气泡之外的可视带」，能整块放下就居中，放不下就顶部对齐 */
  function alignTarget(target, topBubble){
    if(!target) return;
    /* 顶栏按钮：先把页面拉回顶部，让顶栏回到它自然的位置再框 */
    if(inTopNav(target)){
      if(scrollTop() > 2){ try{ window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); }catch(e){ window.scrollTo(0, 0); } }
      return;
    }
    if(isFixedish(target)) return;                   /* 底栏 / 顶部条是固定的，不用滚 */
    var vh = viewHeight();
    var cur = scrollTop();
    var r = target.getBoundingClientRect();
    var absTop = r.top + cur;
    var h = r.height;
    var pad = 14;
    var topLimit = pad;
    var bottomLimit = vh - barHeight() - pad;

    if(topBubble && bubble && bubble.classList.contains('at-top')){
      var bb = bubble.getBoundingClientRect().bottom;
      if(bb > 0) topLimit = Math.round(bb) + 12;
    }
    if(bottomLimit - topLimit < 120){ topLimit = pad; }   /* 可视带被挤没了就退回顶部对齐 */

    var y;
    if(h <= bottomLimit - topLimit){
      y = absTop - (topLimit + Math.round((bottomLimit - topLimit - h) / 2));
    }else{
      y = absTop - topLimit;
    }
    var max = Math.max(0, contentHeight() - vh);
    y = Math.max(0, Math.min(max, Math.round(y)));
    if(Math.abs(y - cur) > 2){
      try{ window.scrollTo({ top: y, left: 0, behavior: 'auto' }); }
      catch(e){ window.scrollTo(0, y); }
    }
  }

  function sync(){
    if(!active || !followEl) return;
    if(!layer) layer = $('tourLayer');
    if(layer) layer.style.height = contentHeight() + 'px';
    placeBubble(followEl, decideTopBubble(followEl));
    positionHole(followEl);
  }

  function show(){
    if(!active) return;
    var step = steps[idx];
    if(!step){ finish(); return; }
    var target = query(step.sel);
    if(!isVisible(target)){
      idx++;
      if(idx >= steps.length){ finish(); return; }
      show();
      return;
    }
    $('tourTitle').textContent = step.title;
    $('tourText').textContent = step.text;
    $('tourNext').textContent = idx === steps.length - 1 ? '知道了' : '下一步';
    renderDots();

    highlight(target);
    followEl = target;
    layer.style.height = contentHeight() + 'px';

    var topBubble = decideTopBubble(target);
    placeBubble(target, topBubble);
    alignTarget(target, topBubble);
    /* 滚动之后目标位置变了，重新量一次；高亮描边跟着元素，不用管 */
    placeBubble(target, decideTopBubble(target));
    positionHole(target);

    /* 图片/字体撑开高度会让矩形变一点：短时间内多刷几次兜底 */
    var mine = ++token;
    if(timer){ clearInterval(timer); timer = null; }
    var n = 0;
    timer = setInterval(function(){
      if(!active || mine !== token || n++ > 8){ clearInterval(timer); timer = null; return; }
      sync();
    }, 140);
    followTarget(target);
  }

  function followTarget(target){
    window.removeEventListener('scroll', onFollow, true);
    window.removeEventListener('resize', onFollow);
    window.addEventListener('scroll', onFollow, true);
    window.addEventListener('resize', onFollow);
  }

  function onFollow(){
    if(!active || !followEl) return;
    placeBubble(followEl, decideTopBubble(followEl));
    positionHole(followEl);
  }

  function stopFollow(){
    window.removeEventListener('scroll', onFollow, true);
    window.removeEventListener('resize', onFollow);
    followEl = null;
  }

  function start(force, isForced){
    if(active) return;
    if(isForced) forced = true;
    /* 首页开场动画还在播时先不开导览，等动画结束再开 */
    if(document.documentElement.classList.contains('cos-splash-on')){
      document.addEventListener('cos:splashend', function h(){
        document.removeEventListener('cos:splashend', h);
        setTimeout(function(){ start(force, isForced); }, 1100);
      });
      return;
    }
    var home = $('page-home');
    if(!home || !home.classList.contains('active')) return;
    if(!force && !forced && isSeen()) return;
    active = true;
    idx = 0;
    if(!layer) layer = $('tourLayer');
    if(!spot) spot = $('tourSpot');
    if(!bubble) bubble = $('tourBubble');
    if(!layer) return;
    var skip = $('tourSkip');
    if(skip) skip.style.display = forced ? 'none' : '';
    document.body.classList.add('tour-open');
    layer.classList.add('show');
    layer.setAttribute('aria-hidden', 'false');
    layer.style.height = contentHeight() + 'px';
    show();
  }

  function next(){
    if(!active) return;
    if(idx >= steps.length - 1){ finish(); return; }
    idx++;
    show();
  }

  function finish(){
    active = false;
    markSeen();
    if(forced){ forced = false; clearFirstRun(); }
    var skip = $('tourSkip');
    if(skip) skip.style.display = '';
    token++;
    if(timer){ clearInterval(timer); timer = null; }
    stopFollow();
    clearHighlight();
    document.body.classList.remove('tour-open');
    if(layer){
      layer.classList.remove('show');
      layer.setAttribute('aria-hidden', 'true');
      layer.style.height = '';
    }
    if(bubble) bubble.classList.remove('at-top');
  }

  function autoStart(){
    if(isSeen()) return;
    var params = new URLSearchParams(window.location.search || '');
    if(params.get('tour') === '1') return;
    if(params.get('demo') === '1') return;
    if(params.get('pickGoal') === '1' || params.get('gap') === '1') return;
    var home = $('page-home');
    if(!home) return;
    if(home.classList.contains('active')){
      setTimeout(function(){ start(false); }, 900);
      return;
    }
    if(!obs && window.MutationObserver){
      obs = new MutationObserver(function(){
        if(home.classList.contains('active')){
          obs.disconnect();
          obs = null;
          setTimeout(function(){ start(false); }, 900);
        }
      });
      obs.observe(home, { attributes: true, attributeFilter: ['class'] });
    }
  }

  window.COSHomeTour = {
    start: function(){ start(true); },
    next: next,
    finish: finish,
    /* 布局变化（图片加载完、内容渲染完）后手动刷新一次 */
    refresh: function(){ sync(); }
  };

  document.addEventListener('keydown', function(e){
    if(!active) return;
    if(e.key === 'Escape'){ if(!forced) finish(); }
    if(e.key === 'Enter'){ next(); }
  });

  window.addEventListener('load', function(){
    var params = new URLSearchParams(window.location.search || '');
    if(params.get('tour') === '1'){
      try{ switchTab(0); }catch(e){}
      setTimeout(function(){ start(true); }, 500);
    }else if(needFirstRun()){
      /* 刚注册 / 游客刚走完（或跳过）资料填写：固定落在首页，把 5 步走完才放开点击 */
      try{ switchTab(0); }catch(e){}
      setTimeout(function(){ start(true, true); }, 600);
    }else{
      setTimeout(autoStart, 700);
    }
  });
})();
