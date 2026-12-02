/* Career OS · 成长事件中心
 * 所有页面共用。只记录“有意义的变化”，不做全量点击埋点。
 * 数据键：cos_growth_events
 */
(function(){
    var KEY = 'cos_growth_events';
    var MAX = 240;

    var TYPE_META = {
        assessment: { label: '职业测评', color: '#4F46E5', bg: '#EEF2FF' },
        goal:       { label: '职业目标', color: '#0F766E', bg: '#F0FDFA' },
        resume:     { label: '简历',     color: '#0284C7', bg: '#E0F2FE' },
        portfolio:  { label: '作品集',   color: '#7C3AED', bg: '#EDE9FE' },
        skill:      { label: '技能',     color: '#B45309', bg: '#FEF3C7' },
        cert:       { label: '证书',     color: '#E11D48', bg: '#FFE4E6' },
        experience: { label: '经历',     color: '#059669', bg: '#D1FAE5' },
        job:        { label: '求职',     color: '#0284C7', bg: '#E0F2FE' },
        task:       { label: '今日任务', color: '#0F766E', bg: '#F0FDFA' },
        myth:       { label: '职业核查', color: '#6D28D9', bg: '#F5F3FF' },
        note:       { label: '手动记录', color: '#64748B', bg: '#F1F5F9' }
    };

    function safeParse(raw){
        try { var v = JSON.parse(raw || '[]'); return Array.isArray(v) ? v : []; } catch(e){ return []; }
    }
    function read(){
        try { return safeParse(localStorage.getItem(KEY)); } catch(e){ return []; }
    }
    function write(list){
        try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch(e){}
    }
    function uid(){
        return 'ev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    }
    function toTime(v){
        if(!v) return Date.now();
        if(typeof v === 'number') return isNaN(v) ? Date.now() : v;
        var t = new Date(v).getTime();
        return isNaN(t) ? Date.now() : t;
    }
    function cleanText(v, max){
        return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 240);
    }
    function typeLabel(t){
        return (TYPE_META[t] && TYPE_META[t].label) || '记录';
    }
    function typeMeta(t){
        return TYPE_META[t] || TYPE_META.note;
    }

    function add(ev){
        if(!ev || !cleanText(ev.title)) return null;
        var list = read();
        var autoKey = ev.autoKey ? String(ev.autoKey) : '';
        if(autoKey){
            var hit = list.find(function(x){ return x && x.autoKey === autoKey; });
            if(hit) return hit;
        }
        var item = {
            id: uid(),
            type: TYPE_META[ev.type] ? ev.type : 'note',
            title: cleanText(ev.title, 80),
            summary: cleanText(ev.summary, 200),
            date: toTime(ev.date),
            source: ev.source === 'manual' ? 'manual' : 'auto',
            autoKey: autoKey,
            milestone: !!ev.milestone,
            evidence: ev.evidence && typeof ev.evidence === 'object' ? ev.evidence : null,
            createdAt: Date.now()
        };
        list.unshift(item);
        write(list);
        try { window.dispatchEvent(new CustomEvent('careeros:growth', { detail: item })); } catch(e){}
        return item;
    }

    function list(){
        return read().slice().sort(function(a,b){ return (b.date || 0) - (a.date || 0); });
    }

    function update(id, patch){
        var list = read();
        var item = list.find(function(x){ return x && x.id === id; });
        if(!item) return null;
        if(patch.title != null) item.title = cleanText(patch.title, 80);
        if(patch.summary != null) item.summary = cleanText(patch.summary, 200);
        if(patch.type && TYPE_META[patch.type]) item.type = patch.type;
        if(patch.date != null) item.date = toTime(patch.date);
        if(patch.milestone != null) item.milestone = !!patch.milestone;
        item.updatedAt = Date.now();
        write(list);
        try { window.dispatchEvent(new CustomEvent('careeros:growth', { detail: item })); } catch(e){}
        return item;
    }

    function remove(id){
        var list = read();
        var next = list.filter(function(x){ return x && x.id !== id; });
        write(next);
        try { window.dispatchEvent(new CustomEvent('careeros:growth')); } catch(e){}
        return next;
    }

    function fmtDate(ts){
        var d = new Date(ts || 0);
        var p = function(n){ return n < 10 ? '0' + n : '' + n; };
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    }

    function summary(days){
        var n = Math.max(1, parseInt(days, 10) || 30);
        var since = Date.now() - n * 86400000;
        var all = list();
        var recent = all.filter(function(e){ return (e.date || 0) >= since; });
        var byType = {};
        recent.forEach(function(e){ byType[e.type] = (byType[e.type] || 0) + 1; });
        var parts = [];
        Object.keys(byType).forEach(function(t){
            parts.push(typeLabel(t) + ' ' + byType[t] + ' 条');
        });
        var recentLines = all.slice(0, 8).map(function(e){
            return '- [' + fmtDate(e.date) + '] ' + typeLabel(e.type) + '：' + e.title + (e.summary ? '（' + e.summary + '）' : '');
        });
        var text = '最近 ' + n + ' 天共记录 ' + recent.length + ' 条成长事件' + (parts.length ? '：' + parts.join('，') : '') + '。';
        if(recentLines.length){
            text += '\n最近的成长记录：\n' + recentLines.join('\n');
        }
        return { total: all.length, recentCount: recent.length, byType: byType, recent: recent, text: text };
    }

    function detectTypes(q){
        var s = String(q || '');
        var types = [];
        if(/简历/.test(s)) types.push('resume');
        if(/作品集|项目|作品/.test(s)) types.push('portfolio');
        if(/技能|学习|课程/.test(s)) types.push('skill');
        if(/证书|资格|认证/.test(s)) types.push('cert');
        if(/经历|实习|工作|实践/.test(s)) types.push('experience', 'job');
        if(/测评|性格|兴趣|职业方向|匹配/.test(s)) types.push('assessment', 'goal');
        if(/目标|规划|计划|阶段/.test(s)) types.push('goal', 'assessment');
        return types.filter(function(t, i, arr){ return arr.indexOf(t) === i; });
    }

    function contextForQuestion(q, days){
        var base = summary(days || 30);
        var types = detectTypes(q);
        if(!types.length) return base.text;
        var details = list().filter(function(e){ return types.indexOf(e.type) !== -1; }).slice(0, 8);
        if(!details.length) return base.text;
        return base.text + '\n与当前问题相关的成长记录：\n' + details.map(function(e){
            return '- [' + fmtDate(e.date) + '] ' + typeLabel(e.type) + '：' + e.title + (e.summary ? '（' + e.summary + '）' : '');
        }).join('\n');
    }

    function backfill(){
        try{
            if(localStorage.getItem('cos_growth_backfilled_v1')==='1') return 0;
            var count=0;
            function arr(key){
                try{ var v=JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(v)?v:[]; }catch(e){ return []; }
            }
            function addBackfill(ev){
                var before=list().length;
                add(ev);
                if(list().length>before) count++;
            }
            arr('cos_resume_data').forEach(function(r){
                if(!r||!r.id) return;
                addBackfill({type:'resume',title:'上传简历：'+(r.name||'简历'),summary:'从准备页补录的历史版本',date:r.time||r.createdAt||Date.now(),source:'auto',autoKey:'build-file:'+r.id,evidence:{page:'index.html',refId:r.id,name:r.name}});
            });
            arr('cos_cert_data').forEach(function(r){
                if(!r||!r.id) return;
                addBackfill({type:'cert',title:'新增证书：'+(r.name||'证书'),summary:'从准备页补录的历史证书',date:r.time||r.createdAt||Date.now(),source:'auto',autoKey:'build-file:'+r.id,evidence:{page:'index.html',refId:r.id,name:r.name}});
            });
            arr('cos_portfolio_data').forEach(function(p){
                if(!p||!p.id) return;
                addBackfill({type:'portfolio',title:'创建作品集项目：'+(p.name||'未命名项目'),summary:p.desc||'从准备页补录的历史项目',date:p.created||Date.now(),source:'auto',autoKey:'portfolio-project:'+p.id,evidence:{page:'index.html',refId:p.id,name:p.name}});
                (p.works||[]).forEach(function(w){
                    if(!w||!w.id) return;
                    addBackfill({type:'portfolio',title:'作品集新增作品：'+(w.name||'作品'),summary:'项目「'+(p.name||'未命名')+'」中的一件作品',date:w.time||Date.now(),source:'auto',autoKey:'portfolio-work:'+p.id+':'+w.id,evidence:{page:'index.html',refId:w.id,name:w.name}});
                });
            });
            arr('cos_skills').forEach(function(s){
                if(!s||!s.id||s.id==='sk-1001') return;
                addBackfill({type:'skill',title:'开始学习：'+(s.name||'技能'),summary:(s.category?('分类：'+s.category+'；'):'')+'从技能清单补录',date:s.createdAt||Date.now(),source:'auto',autoKey:'skill-add:'+s.id,evidence:{page:'skill-learning.html',refId:s.id,name:s.name}});
                if(s.mastered){
                    addBackfill({type:'skill',title:'掌握技能：'+(s.name||'技能'),summary:(s.category?('分类：'+s.category+'；'):'')+'已标记为掌握',date:s.masteredAt||s.createdAt||Date.now(),source:'auto',autoKey:'skill-mastered:'+s.id,evidence:{page:'skill-learning.html',refId:s.id,name:s.name},milestone:true});
                }
            });
            arr('cos_experiences').forEach(function(e){
                if(!e||!e.id||e.id==='exp-1002') return;
                addBackfill({type:'experience',title:'新增经历：'+(e.title||'经历'),summary:(e.org||'')+(e.period?(' · '+e.period):'')+(e.desc?('：'+e.desc):''),date:e.createdAt||Date.now(),source:'auto',autoKey:'experience-add:'+e.id,evidence:{page:'work-experience.html',refId:e.id,name:e.title}});
            });
            localStorage.setItem('cos_growth_backfilled_v1','1');
            return count;
        }catch(e){ return 0; }
    }

    window.CareerGrowth = {
        KEY: KEY,
        add: add,
        list: list,
        update: update,
        remove: remove,
        summary: summary,
        contextForQuestion: contextForQuestion,
        typeLabel: typeLabel,
        typeMeta: typeMeta,
        fmtDate: fmtDate,
        backfill: backfill
    };

    try { backfill(); } catch(e) {}
})();
