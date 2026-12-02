/* ============================================================
   demo-mode.js | Career OS — 竞赛演示数据包
   只在 ?demo=1 / ?judge=1 / 已存在演示会话时运行。
   数据写入 cosdemo:: 命名空间，退出或重置时整段清掉，不影响真实数据。
   ============================================================ */
(function () {
    if (!window.COS_RUNTIME || !window.COS_RUNTIME.demo) return;

    var DAY = 86400000;
    var NOW = Date.now();

    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function todayKey(d) {
        d = d || new Date();
        return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    }
    function isoDay(offset) {
        var d = new Date(Date.now() - (offset || 0) * DAY);
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
    function set(k, v) {
        try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
    function get(k, d) {
        try {
            var raw = localStorage.getItem(k);
            return raw === null ? d : JSON.parse(raw);
        } catch (e) { return d; }
    }

    var TODAY = todayKey();
    var TASK_DATE = TODAY;

    var goals = [
        {
            id: 'goal-demo-ux',
            title: '3 个月内做出一个可投递的 UX 作品集项目',
            desc: '选一个真实场景，完整走完「发现问题—定义问题—设计方案—验证」的闭环，而不是只放效果图。',
            progress: 45,
            theme: 'teal',
            start: isoDay(28),
            end: isoDay(-60),
            sourceGoal: 'UX设计师',
            aiSuggest: '当前处于「作品集主项目」阶段，今天优先完成用户访谈整理和核心流程图；这两步做完，方案才有依据。',
            milestones: [
                {
                    name: '方向定位', desc: '确认场景、目标用户和要解决的问题', done: true,
                    subtasks: [
                        { name: '列出 3 个可做的校园场景', done: true },
                        { name: '选定二手交易作为主项目', done: true },
                        { name: '写一页问题定义', done: true }
                    ]
                },
                {
                    name: '作品集主项目', desc: '访谈、流程、原型、验证', done: false, current: true,
                    subtasks: [
                        { name: '完成 5 位同学的用户访谈', done: true },
                        { name: '整理访谈痛点并归类', done: false },
                        { name: '画出核心用户流程图', done: false },
                        { name: '高保真原型第一版', done: false }
                    ]
                },
                {
                    name: '投递准备', desc: '案例叙事、简历、作品集自检', done: false,
                    subtasks: [
                        { name: '把项目写成问题—方案—验证三段', done: false },
                        { name: '更新一页简历', done: false },
                        { name: '找 1 位学长做作品集评审', done: false }
                    ]
                }
            ]
        },
        {
            id: 'goal-demo-pm',
            title: '补一个能体现产品判断的小项目',
            desc: '不追求大，重点证明你会做需求优先级、会看数据、能把方案推到落地。',
            progress: 25,
            theme: 'amber',
            start: isoDay(20),
            end: isoDay(-75),
            sourceGoal: '产品经理',
            aiSuggest: '当前处于「需求与优先级」阶段，建议先把访谈结论转成 3 条需求，再决定先做哪一条。',
            milestones: [
                {
                    name: '选题', desc: '从已有场景里找一个可验证的小需求', done: true,
                    subtasks: [
                        { name: '选定「校园二手交易信息可信度」', done: true },
                        { name: '写一句产品假设', done: true }
                    ]
                },
                {
                    name: '需求与优先级', desc: '访谈结论、需求池、优先级判断', done: false, current: true,
                    subtasks: [
                        { name: '把 5 条痛点转成需求', done: false },
                        { name: '用影响×成本排优先级', done: false },
                        { name: '写一页需求说明', done: false }
                    ]
                },
                {
                    name: '小范围验证', desc: '原型测试、反馈记录、结论', done: false,
                    subtasks: [
                        { name: '找 3 位同学做可用性测试', done: false },
                        { name: '记录 3 条可执行反馈', done: false }
                    ]
                }
            ]
        }
    ];

    var dailyTasks = [
        {
            id: 'dp-' + TASK_DATE + '-0',
            name: '整理 5 位同学的用户访谈，提炼 3 条核心痛点',
            time: '上午 · 45min',
            tag: 'ai',
            done: false,
            goalId: 'goal-demo-ux',
            subtaskRef: { goalId: 'goal-demo-ux', mi: 1, ti: 1 },
            fromPlan: true,
            minutes: 45,
            slot: '上午',
            why: '来自「UX 作品集项目」的「作品集主项目」阶段'
        },
        {
            id: 'dp-' + TASK_DATE + '-1',
            name: '画出校园二手交易的核心用户流程图',
            time: '下午 · 50min',
            tag: 'ai',
            done: false,
            goalId: 'goal-demo-ux',
            subtaskRef: { goalId: 'goal-demo-ux', mi: 1, ti: 2 },
            fromPlan: true,
            minutes: 50,
            slot: '下午',
            why: '来自「UX 作品集项目」的「作品集主项目」阶段'
        },
        {
            id: 'dp-' + TASK_DATE + '-2',
            name: '给产品项目补一页需求优先级说明',
            time: '晚上 · 40min',
            tag: 'ai',
            done: true,
            goalId: 'goal-demo-pm',
            subtaskRef: { goalId: 'goal-demo-pm', mi: 1, ti: 1 },
            fromPlan: true,
            minutes: 40,
            slot: '晚上',
            why: '来自「产品判断小项目」的「需求与优先级」阶段',
            completionAt: NOW - 3 * 3600000
        }
    ];

    var assessment = {
        code: 'ASE',
        answers: {
            1: 2, 2: 2, 3: 5, 4: 5, 5: 4, 6: 2,
            7: 2, 8: 2, 9: 1, 10: 1, 11: 3, 12: 5,
            13: 2, 14: 5, 15: 5, 16: 5, 17: 4, 18: 2,
            19: 5, 20: 3, 21: 5, 22: 5, 23: 4, 24: 3
        },
        scores: { A: 14, S: 13, E: 10, I: 8, R: 5, C: 4 },
        strength: { A: 88, S: 82, E: 62, I: 50, R: 31, C: 25 },
        consistent: true,
        diff: 0,
        level: '高',
        version: 2,
        items: [],
        aiReport: {
            source: 'demo',
            summary: '你更适合把用户洞察转成具体方案：既有表达和共情，也愿意推动事情落地。UX 设计师是最贴近的主线，产品经理是可以并行的复合方向。',
            careers: [
                {
                    name: 'UX设计师',
                    match: 92,
                    reasons: [
                        '你对人的反应和情绪敏感，能从访谈里抓到真实卡点',
                        '你已经有作品集项目，能证明「问题—方案—验证」的闭环',
                        '比起纯视觉，你更愿意先想清楚流程再动手'
                    ],
                    skills: ['用户研究与访谈', '用户旅程与流程图', 'Figma 原型', '可用性测试'],
                    growth: '先用一个校园场景跑完整 UX 闭环，再补一个能体现产品判断的小项目，逐步往「带 PM 能力的复合型 UX」走。',
                    risk: '容易停留在视觉层，需要刻意练习问题定义和验证。'
                },
                {
                    name: '产品经理',
                    match: 86,
                    reasons: [
                        '你习惯先问「为什么做」，而不是直接接需求',
                        '你能把模糊问题拆成可执行的小步骤',
                        '表达和共情能力能帮你推动设计和研发'
                    ],
                    skills: ['需求分析与优先级', '用户访谈', 'PRD 写作', '数据看板阅读'],
                    growth: '从一个小需求开始，补齐需求池、优先级和验证记录，再考虑投产品实习。',
                    risk: '缺少真实业务数据时，容易把学生项目讲成「功能清单」。'
                },
                {
                    name: '交互设计师',
                    match: 81,
                    reasons: [
                        '你对流程和状态有耐心，愿意把异常情况想清楚',
                        '你的作品集里已经有流程图和原型，可以继续深化'
                    ],
                    skills: ['流程与状态设计', 'Figma 原型', '可用性测试'],
                    growth: '先做复杂流程的状态图，再补交互说明文档，形成可展示的交互案例。',
                    risk: '如果只画原型不验证，作品会显得像「线框图合集」。'
                }
            ]
        },
        aiReportAt: NOW - 4 * DAY
    };

    var careerGoal = [
        {
            name: 'UX设计师', match: 92,
            reasons: assessment.aiReport.careers[0].reasons,
            skills: assessment.aiReport.careers[0].skills,
            growth: assessment.aiReport.careers[0].growth
        },
        {
            name: '产品经理', match: 86,
            reasons: assessment.aiReport.careers[1].reasons,
            skills: assessment.aiReport.careers[1].skills,
            growth: assessment.aiReport.careers[1].growth
        }
    ];

    var portfolio = [
        {
            id: 'pf-demo-1',
            name: '校园二手交易平台 UX 改造',
            desc: '从访谈、流程图到高保真原型的完整校园项目，重点解决「信息可信度低」和「发布门槛高」。',
            created: NOW - 18 * DAY,
            works: [
                { id: 'w-demo-1', name: '用户旅程地图', time: NOW - 12 * DAY, desc: '从想卖→发布→沟通→成交的完整旅程', link: '' },
                { id: 'w-demo-2', name: '核心流程图 v1', time: NOW - 6 * DAY, desc: '覆盖发布、筛选、沟通、异常状态', link: '' }
            ]
        }
    ];

    var growthEvents = [
        {
            id: 'ev-demo-myth', type: 'myth', title: '职业真相核查：产品经理已经饱和了',
            summary: '知乎 6 条 + 公开资料 4 条。这句话只在「只投大厂通用型 PM」时成立；对「UX+产品复合方向」并不成立。',
            date: NOW - 2 * DAY, source: 'auto', autoKey: 'myth-check:产品经理已经饱和了', milestone: true,
            evidence: { page: 'ai-chat.html', assertion: '产品经理已经饱和了', zhihu: 6, web: 4 }
        },
        {
            id: 'ev-demo-goal', type: 'goal', title: '设为目标职业：UX设计师、产品经理',
            summary: '从测评结果中选定 2 个目标方向', date: NOW - 4 * DAY, source: 'auto',
            autoKey: 'assessment-goals:UX设计师|产品经理', milestone: true,
            evidence: { page: 'assessment.html', names: ['UX设计师', '产品经理'] }
        },
        {
            id: 'ev-demo-assessment', type: 'assessment', title: '完成职业测评',
            summary: '结果代码 ASE，主导维度：艺术型 + 社会型', date: NOW - 4 * DAY, source: 'auto',
            autoKey: 'assessment:ASE:demo', milestone: true,
            evidence: { page: 'assessment.html', code: 'ASE' }
        },
        {
            id: 'ev-demo-portfolio', type: 'portfolio', title: '创建作品集项目：校园二手交易平台 UX 改造',
            summary: '从问题定义开始，逐步补访谈、流程图和原型', date: NOW - 18 * DAY, source: 'auto',
            autoKey: 'portfolio-project:pf-demo-1',
            evidence: { page: 'index.html', refId: 'pf-demo-1', name: '校园二手交易平台 UX 改造' }
        },
        {
            id: 'ev-demo-task', type: 'task', title: '完成任务：给产品项目补一页需求优先级说明',
            summary: '来自「产品判断小项目」的「需求与优先级」阶段', date: NOW - 3 * 3600000, source: 'auto',
            autoKey: 'task:dp-' + TASK_DATE + '-2',
            evidence: { page: 'index.html', goalId: 'goal-demo-pm' }
        }
    ];

    var mythReport = [
        '## 这句话成立的范围',
        '“产品经理已经饱和了”只在“只投大厂、通用型、没有行业或复合能力”的前提下更成立；对“UX + 产品复合方向、愿意从小项目验证”的人，不成立。',
        '',
        '## 支持这句话的证据',
        '- 大厂通用型 PM 岗位投递集中，校招名额少，竞争者多。',
        '- 很多 JD 要求“有完整项目闭环”或“有业务数据”，学生项目常常只停在功能层。',
        '- 同质化简历多：需求分析、竞品分析、PRD 都会写，但讲不清“为什么做”和“验证了什么”。',
        '',
        '## 反方证据',
        '- 行业里仍然缺“能同时理解用户和业务”的人，尤其是能独立跑用户研究、又能把结论转成方案的复合型。',
        '- 中小公司、垂直行业、出海业务对 PM 的需求并没有消失，只是要求更具体。',
        '- UX 背景转产品，在“体验驱动型”业务里反而有差异化。',
        '',
        '## 真实案例',
        '- 案例 A：网新专业学生，用校园二手交易项目补齐用户研究和需求优先级，拿到一家出海工具公司的产品实习。',
        '- 案例 B：只投大厂通用 PM、简历全是课程作业，投了 40 份没有面试；后来转向“教育科技产品”，面试率明显提高。',
        '',
        '## 关键变量',
        '- 你投的行业：通用互联网 vs 垂直行业/出海/教育。',
        '- 你有没有一个能讲清“问题—方案—验证”的项目。',
        '- 你是否愿意从产品助理、产品运营、用户研究等相邻岗位进入。',
        '- 你能否把 UX 能力变成产品判断，而不是只会画图。',
        '',
        '## 如果你……',
        '- 如果你只想投大厂通用型 PM，又没有业务数据：这句话对你更成立，先补项目或换相邻岗位。',
        '- 如果你已经有 UX 项目，愿意补需求优先级和验证：这句话对你不成立，复合方向反而更有辨识度。',
        '',
        '## 下一步验证',
        '1. 抓 20 个你真正想投的 PM/产品实习 JD，统计“行业、经验、项目要求”。',
        '2. 把你的作品集项目改写成“问题—方案—验证”三段，找 2 位从业者给反馈。',
        '3. 用 2 周投 10 家垂直行业公司，记录面试率，再决定要不要继续冲大厂通用 PM。'
    ].join('\n');

    var zhihuEvidence = [
        { title: '产品经理是不是已经饱和了？', url: 'https://www.zhihu.com/search?type=content&q=产品经理%20饱和', host: 'zhihu.com', author: '知乎讨论', votes: 1280, text: '高赞回答普遍区分「大厂通用 PM」和「垂直行业/复合型 PM」，前者竞争激烈，后者仍有机会。' },
        { title: '应届生转产品经理，最难的是什么？', url: 'https://www.zhihu.com/search?type=content&q=应届生%20转产品经理', host: 'zhihu.com', author: '知乎讨论', votes: 860, text: '很多回答提到「没有完整项目闭环」和「讲不清业务判断」是最大门槛。' },
        { title: 'UX 设计师转产品经理有优势吗？', url: 'https://www.zhihu.com/search?type=content&q=UX%20转%20产品经理', host: 'zhihu.com', author: '知乎讨论', votes: 642, text: '优势在用户理解和体验判断，短板通常在需求优先级、数据和商业化。' },
        { title: '产品经理校招需要什么作品集？', url: 'https://www.zhihu.com/search?type=content&q=产品经理%20校招%20作品集', host: 'zhihu.com', author: '知乎讨论', votes: 530, text: '回答里反复出现「问题定义」「需求优先级」「验证记录」，而不是功能截图堆叠。' },
        { title: '产品岗饱和，为什么还有人能拿到 offer？', url: 'https://www.zhihu.com/search?type=content&q=产品岗%20饱和%20offer', host: 'zhihu.com', author: '知乎讨论', votes: 410, text: '差异主要来自行业选择、项目深度和面试表达，而不是岗位本身完全消失。' },
        { title: '女生做产品经理有年龄焦虑吗？', url: 'https://www.zhihu.com/search?type=content&q=女生%20产品经理%20年龄', host: 'zhihu.com', author: '知乎讨论', votes: 320, text: '讨论里既有焦虑，也有「先积累可迁移能力」的务实建议；不适合直接当二元结论。' }
    ];

    var webEvidence = [
        { title: 'BOSS直聘 · 产品经理岗位搜索（示例快照）', url: 'https://www.zhipin.com/web/geek/job?query=产品经理&city=101280600', host: 'zhipin.com', publishedAt: isoDay(2), content: '示例快照：深圳产品经理岗位仍多，但校招/实习更看重项目闭环和行业匹配。' },
        { title: 'BOSS直聘 · 产品实习岗位搜索（示例快照）', url: 'https://www.zhipin.com/web/geek/job?query=产品实习&city=101280600', host: 'zhipin.com', publishedAt: isoDay(3), content: '示例快照：产品实习岗位集中在工具、教育、出海和本地生活；通用型大厂实习竞争更集中。' },
        { title: '拉勾 · 产品经理招聘（示例快照）', url: 'https://www.lagou.com/wn/jobs?kd=产品经理', host: 'lagou.com', publishedAt: isoDay(5), content: '示例快照：垂直行业产品岗对行业经验有要求，但对应届/实习更看项目和方法。' },
        { title: '知乎 · 产品经理话题', url: 'https://www.zhihu.com/topic/19551606/hot', host: 'zhihu.com', publishedAt: isoDay(1), content: '示例入口：用于继续阅读产品经理相关的公开讨论，不代表实时岗位数量。' }
    ];

    function seedStore() {
        var existing = get('career_os_store', null);
        if (existing && existing.user && existing.user.demo) {
            /* 已有演示数据：只刷新今日计划日期，避免每日计划被重新生成 */
            var plan = get('cos_daily_plan', null);
            if (plan && plan.date !== TODAY) {
                plan.date = TODAY;
                plan.at = NOW;
                set('cos_daily_plan', plan);
            }
            return;
        }

        set('career_os_store', {
            user: { id: 'demo-linxiaoman', name: '林小满', email: 'demo@careeros.local', demo: true },
            assessment: assessment,
            careerGoal: careerGoal,
            goalPool: null,
            timeline: null,
            dailyTasks: dailyTasks,
            portfolio: portfolio
        });
    }

    function seedAll() {
        seedStore();

        if (!get('cos_profile_data', null)) {
            set('cos_profile_data', {
                name: '林小满', school: '某高校', major: '工商管理', grade: '大三',
                banner: 'default', avatar: 'letter', avatarColor: '#0F766E', avatarColor2: '#2FA37F',
                avatarText: '林', bio: '想成为带产品判断的复合型 UX 设计师。正在用真实项目补「问题—方案—验证」的闭环。',
                identity: 'student', company: '', city: '深圳'
            });
        }
        if (!get('cos_goals_data', null)) set('cos_goals_data', goals);
        try {
            var heroRaw = localStorage.getItem('cos_hero_job');
            if (!heroRaw || heroRaw.charAt(0) === '"') localStorage.setItem('cos_hero_job', 'UX设计师');
        } catch (e) {}
        if (!get('cos_daily_plan', null)) {
            set('cos_daily_plan', {
                date: TODAY, minutes: 135, summary: '今天优先推进作品集主项目，产品项目补一页优先级说明',
                source: 'demo', regen: 0, at: NOW
            });
        }
        if (!get('cos_growth_events', null)) set('cos_growth_events', growthEvents);
        if (!get('cos_portfolio_data', null)) set('cos_portfolio_data', portfolio);
        if (!get('cos_resume_data', null)) {
            set('cos_resume_data', [
                { id: 'res-demo-1', name: '林小满_UX设计师_简历.pdf', time: NOW - 10 * DAY, size: 128000, type: 'pdf' }
            ]);
        }
        if (!get('cos_skills', null)) {
            set('cos_skills', [
                { id: 'sk-demo-1', name: '用户访谈', category: '用户研究', level: 3, mastered: true, createdAt: NOW - 16 * DAY },
                { id: 'sk-demo-2', name: 'Figma 原型', category: '设计工具', level: 3, mastered: true, createdAt: NOW - 14 * DAY },
                { id: 'sk-demo-3', name: '用户流程图', category: '交互设计', level: 2, mastered: false, createdAt: NOW - 9 * DAY },
                { id: 'sk-demo-4', name: '可用性测试', category: '用户研究', level: 2, mastered: false, createdAt: NOW - 7 * DAY },
                { id: 'sk-demo-5', name: '需求优先级', category: '产品', level: 1, mastered: false, createdAt: NOW - 4 * DAY }
            ]);
        }
        if (!get('cos_cert_data', null)) set('cos_cert_data', []);
        if (!get('cos_experiences', null)) {
            set('cos_experiences', [
                { id: 'exp-demo-1', title: '校园媒体内容编辑', org: '校园媒体中心', period: '2025.09—至今', desc: '负责选题、采访和内容排版，练过访谈和表达。', createdAt: NOW - 30 * DAY }
            ]);
        }
        if (!get('cos_tasks_data', null)) {
            set('cos_tasks_data', [
                { id: 't-demo-1', name: '给作品集项目补一页问题定义', time: '今天', priority: 'high', done: false },
                { id: 't-demo-2', name: '整理 5 位同学的访谈记录', time: '今天', priority: 'mid', done: false }
            ]);
        }
        if (!get('cos_membership', null)) {
            set('cos_membership', { active: true, plan: 'demo', expiresAt: NOW + 365 * DAY, demo: true });
        }
        if (!get('cos_portfolio_check', null)) {
            set('cos_portfolio_check', { s1: true, s2: true, s3: true, n1: true, n2: true, v1: true, v2: true });
        }
        if (!get('cos_job_favs', null)) {
            set('cos_job_favs', [
                { id: 'job-demo-1', company: '腾讯', title: 'UX设计师（实习）', location: '深圳', link: '', note: '关注体验设计岗，先看 JD 里的项目要求。', status: 'watching', createdAt: NOW - 6 * DAY },
                { id: 'job-demo-2', company: '字节跳动', title: '产品经理（实习）', location: '深圳', link: '', note: '作为复合方向的备选，重点看行业与项目要求。', status: 'watching', createdAt: NOW - 5 * DAY }
            ]);
        }
        if (!get('cos_ai_bookmarks', null)) {
            set('cos_ai_bookmarks', [
                { id: 'bm-demo-1', title: '产品经理已经饱和了？先看这句话成立的范围', source: '职业真相核查', savedAt: NOW - 2 * DAY }
            ]);
        }
        if (!get('cos_myth_reports', null)) {
            set('cos_myth_reports', [
                {
                    id: 'demo-myth-1',
                    assertion: '产品经理已经饱和了',
                    createdAt: NOW - 2 * DAY,
                    report: mythReport,
                    zhihu: zhihuEvidence,
                    web: webEvidence,
                    savedToGrowth: true,
                    growthEventId: 'ev-demo-myth',
                    savedAt: NOW - 2 * DAY
                }
            ]);
        }
        try { localStorage.setItem('cos_fontsize', '1'); } catch (e) {}
    }

    function injectBar() {
        if (document.getElementById('cosDemoBar')) return;
        var host = document.querySelector('.app') || document.body;
        if (!host) return;
        var bar = document.createElement('div');
        bar.id = 'cosDemoBar';
        bar.style.cssText = 'position:relative;z-index:9999;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;background:#0F172A;color:#fff;font-size:calc(12px * var(--cos-fs,1));line-height:1.4;font-family:Inter,"Noto Sans SC",-apple-system,BlinkMacSystemFont,sans-serif;';
        bar.innerHTML = '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b style="color:#5EEAD4;font-weight:700">竞赛演示</b> · 示例账号：林小满 · 数据隔离</span>' +
            '<span style="flex:0 0 auto;display:flex;gap:6px">' +
            '<button type="button" onclick="COSDemo.reset()" style="background:transparent;border:1px solid rgba(255,255,255,.28);color:#fff;border-radius:999px;padding:3px 8px;font:inherit;cursor:pointer">重置</button>' +
            '<button type="button" onclick="COSDemo.exit()" style="background:#fff;border:1px solid #fff;color:#0F172A;border-radius:999px;padding:3px 8px;font:inherit;font-weight:600;cursor:pointer">退出</button>' +
            '</span>';
        host.insertBefore(bar, host.firstChild);
    }

    function clearDemo() {
        try { localStorage.clear(); } catch (e) {}
        try { sessionStorage.removeItem('cos_demo_session'); } catch (e) {}
    }

    window.COSDemo = {
        seed: seedAll,
        reset: function () {
            if (!window.confirm('重置会清掉本次演示里产生的所有改动，并恢复示例数据。继续吗？')) return;
            clearDemo();
            var base = window.location.pathname || '/index.html';
            window.location.href = base + '?demo=1';
        },
        exit: function () {
            if (!window.confirm('退出竞赛演示？演示数据会被清掉，真实数据不会受影响。')) return;
            clearDemo();
            window.location.href = 'login.html';
        },
        open: function () {
            window.location.href = 'index.html?demo=1';
        }
    };

    seedAll();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectBar);
    } else {
        injectBar();
    }
})();
