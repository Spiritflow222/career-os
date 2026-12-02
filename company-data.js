/* Career OS · 公司库 v5
 * 数据口径：
 * 1. 只收录已核实的公司基础信息、官网与招聘入口。
 * 2. jobs 里的每一项都必须带 sourceUrl 和 verifiedAt；没有核实到的岗位不编造。
 * 3. 公司氛围只展示有来源的官方文化表述；员工讨论放「知乎热议」动态区，不写主观结论。
 */
window.CareerCompanyData = {
  updatedAt: '2026-11-23',
  industries: [
    { id: 'internet', name: '互联网与科技', subs: ['社交内容', '内容与短视频', '电商', '本地生活', '物流', '企业服务', 'SaaS', '网络安全', '云计算', '供应链科技'] },
    { id: 'hardware', name: '智能制造与硬件', subs: ['通信设备', '智能硬件', '消费电子', '智能影像', 'AR / VR', '智能穿戴', '机器人'] },
    { id: 'finance', name: '金融', subs: ['银行', '数字银行', '金融科技', '保险', '证券'] },
    { id: 'medical', name: '医疗与生命科技', subs: ['医疗器械', '医疗科技', '健康科技'] },
    { id: 'retail', name: '消费与零售', subs: ['潮玩', '零售运营', '综合消费'] },
    { id: 'services', name: '专业服务', subs: ['咨询', '审计', '税务'] },
    { id: 'automotive', name: '汽车与新能源', subs: ['新能源汽车', '智能汽车', '智能座舱'] },
    { id: 'semiconductor', name: '半导体与芯片', subs: ['芯片设计', '传感器', '人机交互'] },
    { id: 'gaming', name: '游戏与互动娱乐', subs: ['手游发行', '游戏研发', '游戏运营'] },
    { id: 'biotech', name: '生物科技', subs: ['基因检测', '生命科学', '精准医疗'] },
    { id: 'energy', name: '能源与公用事业', subs: ['核电', '新能源', '综合能源', '储能'] },
    { id: 'transport', name: '交通与基础设施', subs: ['轨道交通', '港口物流', '城市服务'] }
  ],
  companies: [
    {
      id: 'tencent',
      name: '腾讯',
      en: 'Tencent',
      logoText: '腾',
      color: '#1A73E8',
      industry: 'internet',
      subindustry: '社交内容 / 游戏 / 内容',
      companyType: '民营科技',
      hq: '深圳',
      cities: ['深圳', '北京', '上海', '广州'],
      size: '10000人以上',
      tags: ['社交', '游戏', '内容', '设计岗', '产品岗'],
      why: '深圳总部，设计、产品和内容岗位都比较多；适合想看大厂产品与设计体系的人。',
      intro: '1998 年创立于深圳，业务覆盖社交平台、数字内容、游戏、金融科技、云与产业互联网。微信、QQ、腾讯视频、游戏业务是理解其产品与设计方法的主要入口。',
      officialSite: 'https://www.tencent.com/zh-cn/',
      careersSite: 'https://careers.tencent.com/',
      campusSite: 'https://join.qq.com/',
      careersLabel: '腾讯招聘',
      campusLabel: '腾讯校招',
      culture: {
        title: '官方文化表述',
        text: '腾讯招聘官网写道：“自由包容的文化氛围让你自由发展，你的声音会被认真聆听。”并提到弹性工作、腾讯学院和内部转岗机制。',
        sourceLabel: '腾讯招聘官网',
        sourceUrl: 'https://hr.tencent.com/m/home.html?id=12'
      },
      jobs: [
        {
          title: '《金铲铲之战》-视觉设计师-品牌宣发方向',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '腾讯招聘官网 · 设计类岗位列表',
          sourceUrl: 'https://hr.tencent.com/m/en-us/search.html?query=ot_40002001',
          note: '官网列表显示更新于 2026-11-18；点开后以官网最新状态为准。'
        },
        {
          title: '代号：Craft-交互设计师',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '腾讯招聘官网 · 设计类岗位列表',
          sourceUrl: 'https://hr.tencent.com/m/en-us/search.html?query=ot_40002001',
          note: '官网列表显示更新于 2026-11-18；点开后以官网最新状态为准。'
        }
      ]
    },
    {
      id: 'bytedance',
      name: '字节跳动',
      en: 'ByteDance',
      logoText: '字',
      color: '#111827',
      industry: 'internet',
      subindustry: '内容与短视频 / 企业服务',
      companyType: '民营科技',
      hq: '北京',
      cities: ['深圳', '北京', '上海', '杭州'],
      size: '10000人以上',
      tags: ['抖音', 'TikTok', '飞书', 'AI 产品', '设计实习'],
      why: '内容与 AI 产品线多，深圳有设计、产品和用研实习；适合想积累 AI 产品与内容平台经验的人。',
      intro: '2012 年创立，旗下包括抖音、今日头条、飞书、TikTok 等产品。业务覆盖内容分发、短视频、企业协作、电商和商业化。',
      officialSite: 'https://www.bytedance.com/zh/',
      careersSite: 'https://jobs.bytedance.com/',
      campusSite: 'https://jobs.bytedance.com/campus',
      careersLabel: '字节跳动招聘',
      campusLabel: '字节跳动校园招聘',
      culture: {
        title: '官方招聘口径',
        text: 'ByteIntern 是面向 2027 届毕业生的实习项目，官网岗位说明写有“为符合岗位要求的同学提供转正机会”。',
        sourceLabel: '字节跳动招聘官网',
        sourceUrl: 'https://jobs.bytedance.com/campus'
      },
      jobs: [
        {
          title: 'AI创新设计实习生-AI创新业务',
          kind: '岗位',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: '字节跳动招聘官网 · 职位详情',
          sourceUrl: 'https://jobs.bytedance.com/campus/position/detail/7626283275377543429',
          note: 'ByteIntern，面向 2027 届；负责 AIOS 交互创新与 Figma 方案。'
        },
        {
          title: '用户产品实习生-今日头条',
          kind: '岗位',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: '字节跳动招聘官网 · 职位详情',
          sourceUrl: 'https://jobs.bytedance.com/campus/position/detail/7594401397208025397',
          note: 'ByteIntern，面向 2027 届；负责今日头条产品功能设计与迭代。'
        }
      ]
    },
    {
      id: 'huawei',
      name: '华为',
      en: 'Huawei',
      logoText: '华',
      color: '#C7000B',
      industry: 'hardware',
      subindustry: '通信设备 / 终端 / 云',
      companyType: '民营科技',
      hq: '深圳',
      cities: ['深圳', '东莞', '上海', '北京', '南京', '西安'],
      size: '10000人以上',
      tags: ['通信', '终端', '鸿蒙', '云计算', '校招大户'],
      why: '深圳总部，校招规模大，研发、AI、终端和云计算方向都有岗位；适合想看硬件与平台型业务的人。',
      intro: '1987 年创立于深圳，业务覆盖 ICT 基础设施、终端、云、数字能源、智能汽车解决方案和芯片器件。招聘官网是简历注册和岗位投递的唯一官方入口。',
      officialSite: 'https://www.huawei.com/cn/',
      careersSite: 'https://career.huawei.com/cn',
      campusSite: 'https://career.huawei.com/cn/campus-recruitment',
      careersLabel: '华为招聘',
      campusLabel: '华为校园招聘',
      culture: {
        title: '官方招聘口径',
        text: '华为招聘官网强调“每份工作都有价值与意义”，并把校招、实习生、社会招聘分入口展示；官网同时提示警惕“内推实习”等虚假信息。',
        sourceLabel: '华为招聘官网',
        sourceUrl: 'https://career.huawei.com/cn?eventId=10003'
      },
      jobs: [
        {
          title: 'AI应用工程师',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-08-17',
          sourceLabel: '华为招聘官网 · 校招职位列表',
          sourceUrl: 'https://career.huawei.com/cn/campus-recruitment-job-list?jobId=95453',
          note: '页面标注更新于 2026-08-17，工作地点包含深圳；属于 2027 届校招职位列表，投递前请确认届别。'
        },
        {
          title: '软件开发工程师',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-08-17',
          sourceLabel: '华为招聘官网 · 校招职位列表',
          sourceUrl: 'https://career.huawei.com/cn/campus-recruitment-job-list?jobId=95453',
          note: '页面标注更新于 2026-08-17，工作地点包含深圳；属于 2027 届校招职位列表，投递前请确认届别。'
        }
      ]
    },
    {
      id: 'dji',
      name: '大疆创新',
      en: 'DJI',
      logoText: '疆',
      color: '#111827',
      industry: 'hardware',
      subindustry: '智能硬件 / 无人机 / 影像',
      companyType: '民营科技',
      hq: '深圳',
      cities: ['深圳', '上海', '北京'],
      size: '1000-10000人',
      tags: ['无人机', '影像', '智能硬件', '设计团队', 'RoboMaster'],
      why: '深圳硬件与影像公司，设计团队和 RoboMaster 通道都值得关注；适合想做硬件产品、影像体验的人。',
      intro: '2006 年成立于深圳，产品覆盖消费级与行业级无人机、影像设备、手持云台和智能硬件。招聘官网设有校招、实习、社招和 RoboMaster 专属通道。',
      officialSite: 'https://www.dji.com/cn',
      careersSite: 'https://careers.dji.com/zh-CN/',
      campusSite: 'https://careers.dji.com/zh-CN/campus',
      careersLabel: 'DJI 大疆招聘',
      campusLabel: 'DJI 校园招聘',
      culture: {
        title: '官方文化表述',
        text: '大疆招聘官网写有“人在大疆，一起成为更好的我们”，并把研发、营销、供应链、设计、RoboMaster 等团队分入口展示。',
        sourceLabel: 'DJI 大疆招聘官网',
        sourceUrl: 'https://careers.dji.com/zh-CN/'
      },
      jobs: [
        {
          title: '2027「拓疆者」校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: 'DJI 大疆招聘官网 · 校园招聘',
          sourceUrl: 'https://careers.dji.com/zh-CN/campus/recruitment',
          note: '官网写明 2026-06-25 开启，招满即止；具体职位以官网职位列表为准。'
        },
        {
          title: '实习生招聘（全年开放）',
          kind: '项目',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: 'DJI 大疆招聘官网 · 校园招聘',
          sourceUrl: 'https://careers.dji.com/zh-CN/campus',
          note: '官网写明面向全体高校在校学生，全年开放；具体职位以官网职位列表为准。'
        }
      ]
    },
    {
      id: 'cmb',
      name: '招商银行',
      en: 'China Merchants Bank',
      logoText: '招',
      color: '#C8102E',
      industry: 'finance',
      subindustry: '银行 / 零售金融',
      companyType: '股份制银行',
      hq: '深圳',
      cities: ['深圳', '上海', '北京', '广州'],
      size: '10000人以上',
      tags: ['银行', '零售金融', '金融科技', '总行', '深圳分行'],
      why: '深圳起家的股份制银行，总行和深圳分行都在深圳；适合想看金融产品、零售金融和金融科技的人。',
      intro: '1987 年成立于深圳，是中国第一家完全由企业法人持股的股份制商业银行。业务覆盖零售金融、公司金融、投行与金融市场，App 与数字化经营是重要产品线。',
      officialSite: 'https://www.cmbchina.com/',
      careersSite: 'https://career.cmbchina.com/',
      campusSite: 'https://career.cmbchina.com/',
      careersLabel: '招商银行招聘',
      campusLabel: '招商银行校园招聘',
      culture: {
        title: '官方招聘口径',
        text: '招商银行招聘官网以“因您而变”为品牌理念，并把校园招聘、社会招聘、实习生等入口集中展示；这里只转述官网原文。',
        sourceLabel: '招商银行招聘官网',
        sourceUrl: 'https://career.cmbchina.com/'
      },
      jobs: [
        {
          title: 'AI产品经理赛道 · 第十季数字金融训练营',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '招商银行招聘官网 · 线上竞赛入口',
          sourceUrl: 'https://career.cmbchina.com/fintech/competitionZone',
          note: '面向 2027 届及以后，聚焦数字金融产品创新；属于训练营/竞赛项目，不是正式岗位。'
        }
      ]
    },
    {
      id: 'pingan-tech',
      name: '平安科技',
      en: 'Ping An Technology',
      logoText: '平',
      color: '#E60012',
      industry: 'finance',
      subindustry: '金融科技 / 保险科技',
      companyType: '民营金融科技',
      hq: '深圳',
      cities: ['深圳', '上海', '成都'],
      size: '10000人以上',
      tags: ['金融科技', 'AI 产品', '用户体验部', '产品经理', '算法'],
      why: '平安集团的科技子公司，深圳有用户体验部和 AI 产品团队；适合想做金融场景产品与 AI 落地的人。',
      intro: '平安科技是中国平安旗下的科技子公司，为集团及金融业务提供技术、数据与 AI 产品能力。招聘覆盖社会招聘和校园招聘，岗位以深圳为主。',
      officialSite: 'https://www.pingan.com/',
      careersSite: 'https://wetalent.pingan.com/',
      campusSite: 'https://campus.pingan.com/tech',
      careersLabel: '中国平安招聘',
      campusLabel: '平安科技校招',
      culture: {
        title: '官方招聘口径',
        text: '平安科技校招官网按“科技类”展示产品经理、算法、开发和数据分析岗位，并标出工作城市与面试城市。',
        sourceLabel: '平安科技校园招聘官网',
        sourceUrl: 'https://wetalent.pingan.com/29a5ed35e1da38f88c24ea09b4f1ea2a/campus/home'
      },
      jobs: [
        {
          title: '资深产品经理（用户活跃方向）',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '中国平安招聘官网 · 社会招聘',
          sourceUrl: 'https://wetalent.pingan.com/d974de8133903c8c9a3e7ab0e3536479/search?t=1545233394551?T=1559665072213',
          note: '列表标注 2 天前更新，部门为平安科技-用户体验部；社招岗位通常有经验要求。'
        },
        {
          title: '产品经理（AI方向）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '平安科技校园招聘官网',
          sourceUrl: 'https://wetalent.pingan.com/29a5ed35e1da38f88c24ea09b4f1ea2a/campus/home',
          note: '校招官网展示，部门为平安科技-AI企业管理平台部；具体届别与流程以官网为准。'
        }
      ]
    },
    {
      id: 'popmart',
      name: '泡泡玛特',
      en: 'POP MART',
      logoText: '泡',
      color: '#F04E98',
      industry: 'retail',
      subindustry: '潮玩 / 零售运营',
      companyType: '民营消费',
      hq: '北京',
      cities: ['北京', '上海', '深圳', '杭州'],
      size: '1000-10000人',
      tags: ['潮玩', 'IP', '零售', '3D 设计', '品牌'],
      why: '潮玩与 IP 零售公司，设计、品牌、零售运营岗位都有；适合想做消费品牌、IP 和线下零售的人。',
      intro: '2010 年成立于北京，围绕艺术家挖掘、IP 孵化、消费者触达和潮玩文化推广构建业务。旗下有 MOLLY、SKULLPANDA、DIMOO 等 IP，并通过门店、机器人商店和电商触达消费者。',
      officialSite: 'https://www.popmart.com/',
      careersSite: 'https://popmart.zhiye.com/',
      campusSite: 'https://popmart.zhiye.com/campus',
      careersLabel: '泡泡玛特招聘',
      campusLabel: '泡泡玛特校园招聘',
      culture: {
        title: '官方文化表述',
        text: '招聘官网写有“尊重时间、尊重经营”“内心富有”“客户至上、诚信正直”等用人理念，并列出 POP START 新员工培训和专业/领导力培训。',
        sourceLabel: '泡泡玛特招聘官网',
        sourceUrl: 'https://popmart.zhiye.com/'
      },
      jobs: [
        {
          title: '3D设计师（泡泡旗下共鸣工作室）',
          kind: '岗位',
          city: '杭州',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '泡泡玛特招聘官网 · 校园招聘',
          sourceUrl: 'https://popmart.zhiye.com/campus/jobs',
          note: '官网标注 2026-11-05 发布；岗位在杭州，不在深圳。'
        },
        {
          title: '零售运营',
          kind: '岗位',
          city: '上海',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '泡泡玛特招聘官网 · 校园招聘',
          sourceUrl: 'https://popmart.zhiye.com/campus/jobs',
          note: '官网标注 2026-10-29 发布；岗位在上海，不在深圳。'
        }
      ]
    },
    {
      id: 'huolala',
      name: '货拉拉',
      en: 'Lalamove / Huolala',
      logoText: '货',
      color: '#FF7A00',
      industry: 'internet',
      subindustry: '本地生活 / 物流',
      companyType: '民营科技',
      hq: '深圳',
      cities: ['深圳', '北京', '上海', '广州'],
      size: '10000人以上',
      tags: ['同城货运', '物流', '本地生活', 'GMT 管培', '产品运营'],
      why: '深圳起家的互联网货运平台，产品、运营和管培项目都有；适合想看本地生活与物流业务的人。',
      intro: '2013 年创立，成长于粤港澳大湾区，业务覆盖同城/跨城货运、企业版物流、搬家、零担、跑腿、汽车租售及车后市场。',
      officialSite: 'https://www.huolala.cn/',
      careersSite: 'https://join.huolala.cn/',
      campusSite: 'https://join.huolala.cn/',
      careersLabel: '货拉拉招聘',
      campusLabel: '货拉拉校园招聘',
      culture: {
        title: '官方文化表述',
        text: '货拉拉招聘官网写有“有成长、有舞台、有未来”，并提到公司发展快、挑战多，把解决问题当作成长机会。',
        sourceLabel: '货拉拉招聘官网',
        sourceUrl: 'https://huolala.co/us/join'
      },
      jobs: [
        {
          title: '2027 全球拓展管培生 GMT 秋招',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '货拉拉招聘门户首页',
          sourceUrl: 'https://join.huolala.cn/',
          note: '官网首页展示“2027 全球拓展管培生 GMT 秋招正式启动”；具体岗位与地点以门户为准。'
        },
        {
          title: '车贴运营专员（沈阳）',
          kind: '岗位',
          city: '沈阳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '货拉拉招聘门户 · 社会招聘',
          sourceUrl: 'https://join.huolala.cn/jobs',
          note: '官网标注 2026-11-12 发布；岗位在沈阳，不在深圳。'
        }
      ]
    },
    {
      id: 'shopee',
      name: 'Shopee 虾皮',
      en: 'Shopee',
      logoText: '虾',
      color: '#EE4D2D',
      industry: 'internet',
      subindustry: '电商 / 跨境电商',
      companyType: '外企',
      hq: '新加坡',
      cities: ['深圳', '北京', '上海'],
      size: '1000-10000人',
      tags: ['跨境电商', 'UI/UX', '产品经理', '设计实习', '深圳'],
      why: '深圳有跨境团队和设计实习，岗位信息更新快；适合想看跨境电商与增长设计的人。',
      intro: 'Shopee 是 Sea 集团旗下的电商平台，覆盖东南亚和拉美市场。深圳团队负责跨境业务、研发、产品和设计等职能。',
      officialSite: 'https://shopee.cn/',
      careersSite: 'https://shopee.cn/join-us',
      campusSite: 'https://app.mokahr.com/su/nykvgs',
      careersLabel: 'Shopee 招聘',
      campusLabel: 'Shopee 校园招聘',
      culture: {
        title: '官方培养与福利',
        text: 'Shopee 招聘页写有新生训练营、专属导师制、Shopee Academy，以及 15 天年假、14 天全薪病假等福利。',
        sourceLabel: 'Shopee 加入我们',
        sourceUrl: 'https://shopee.cn/join-us'
      },
      jobs: [
        {
          title: '【实习】AI项目-UI/UX设计师-SZ',
          kind: '岗位',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: 'Shopee 校园招聘 · Moka',
          sourceUrl: 'https://app.mokahr.com/m/campus-recruitment/shopee/140513#/jobs',
          note: '页面标注 2026-11-20 发布；要求 Figma，每周线下到岗至少 4 天，实习 3–6 个月。'
        },
        {
          title: '产品经理（2027 校园招聘）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: 'Shopee 校园招聘 · Moka',
          sourceUrl: 'https://app.mokahr.com/su/nykvgs',
          note: '2027 校招产品类开放投递，工作地点含深圳；具体岗位以校招官网为准。'
        }
      ]
    },
    {
      id: 'deloitte',
      name: '德勤中国',
      en: 'Deloitte China',
      logoText: '德',
      color: '#86BC25',
      industry: 'services',
      subindustry: '咨询 / 审计 / 税务',
      companyType: '外企专业服务',
      hq: '上海（中国区）',
      cities: ['深圳', '上海', '北京', '广州'],
      size: '10000人以上',
      tags: ['咨询', '审计', '税务', '专业服务', '深圳 office'],
      why: '专业服务公司，咨询、审计、税务三条线都招人；适合想看咨询项目、企业服务和跨行业经验的人。',
      intro: '德勤是全球专业服务机构，德勤中国在深圳设有办公室，业务覆盖审计及鉴证、税务、咨询和全球交付中心。',
      officialSite: 'https://www.deloitte.com/cn/zh.html',
      careersSite: 'https://www.deloitte.com/cn/zh/cn-careers/students.html',
      campusSite: 'https://www.deloitte.com/cn/zh/cn-careers/students.html',
      careersLabel: '德勤中国 · 职业',
      campusLabel: '德勤中国 · 校园招聘',
      culture: {
        title: '官方文化表述',
        text: '德勤中国校园招聘页写有“德益于你，勤路可期”，全球 graduate program 页面提到 Development、Caring、Inclusion、Happiness 的文化与环境。',
        sourceLabel: 'Deloitte China 校园招聘',
        sourceUrl: 'https://www.deloitte.com/cn/zh/cn-careers/students.html'
      },
      jobs: [
        {
          title: '2027 毕业生招聘（审计 / 税务 / 咨询）',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: 'Deloitte China · 校园招聘',
          sourceUrl: 'https://www.deloitte.com/cn/zh/cn-careers/students.html',
          note: '官网写有“2027 毕业生招聘火热开启”；具体岗位与网申状态以官网为准。'
        },
        {
          title: '冬季寒假实习招聘',
          kind: '项目',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: 'Deloitte China · 校园招聘',
          sourceUrl: 'https://www.deloitte.com/cn/zh/cn-careers/students.html',
          note: '官网写有“冬季寒假实习招聘现已启动”；具体岗位以官网为准。'
        }
      ]
    },
    {
      id: 'insta360',
      name: '影石 Insta360',
      en: 'Insta360',
      logoText: '影',
      color: '#111827',
      industry: 'hardware',
      subindustry: '智能影像 / 消费电子',
      companyType: '上市科技',
      hq: '深圳',
      cities: ['深圳', '香港', '洛杉矶', '东京', '柏林'],
      size: '未标注',
      tags: ['智能影像', '全景相机', '产品经理', '设计', '全球化', '出海'],
      why: '深圳总部，做全景相机、运动相机和 AI 影像硬件；适合想看硬件产品定义、影像体验和全球化品牌的人。',
      intro: '2015 年成立于深圳，专注智能影像设备，产品包括全景相机、运动相机、手机稳定器和 AI 麦克风等；2025 年 6 月登陆上海证券交易所科创板。官网称产品远销 200 多个国家和地区。',
      officialSite: 'https://www.insta360.com/',
      careersSite: 'https://www.insta360.com/cn/jobs',
      campusSite: 'https://insta360.zhiye.com/Campus',
      careersLabel: '影石招聘',
      campusLabel: '影石校园招聘',
      culture: {
        title: '官方使命与团队表述',
        text: '官网写使命是“帮助人们更好地记录和分享生活”，品牌主张是“Think bold”；招聘页描述团队“年轻、开放、国际化”，并列出项目制、培训课程和 20 多个社团。',
        sourceLabel: '影石 Insta360 官网 · 招聘页',
        sourceUrl: 'https://www.insta360.com/cn/jobs'
      },
      jobs: [
        {
          title: '2027 校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '影石 Insta360 · 校园招聘入口',
          sourceUrl: 'https://insta360.zhiye.com/Campus',
          note: '官方招聘页列出校招入口；具体岗位与开放状态以校招页为准。'
        },
        {
          title: '平台产品经理',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '影石 Insta360 · 社会招聘',
          sourceUrl: 'https://insta360.zhiye.com/Social',
          note: '官方招聘页列出社招入口；公开职位列表可见产品经理方向，具体岗位以官网为准。'
        }
      ]
    },
    {
      id: 'rayneo',
      name: '雷鸟创新 RayNeo',
      en: 'RayNeo',
      logoText: '雷',
      color: '#111827',
      industry: 'hardware',
      subindustry: 'AR / VR / 智能穿戴',
      companyType: '民营 AR 硬件',
      hq: '深圳',
      cities: ['深圳', '无锡'],
      size: '未标注',
      tags: ['AR 眼镜', '智能穿戴', 'UX 设计', 'AI 产品', '多模态交互'],
      why: '深圳南山，专注消费级 AR 眼镜；招聘页有用户体验设计、AI 产品和多模态交互岗位，和 PM/UX 方向很贴。',
      intro: '2021 年成立，前身为 TCL 通讯创新实验室，专注消费级 AR 眼镜。官网称公司在光学、显示、算法和整机上均有自研能力，办公地址位于深圳南山区 TCL 国际 E 城。',
      officialSite: 'https://rayneo.cn/',
      careersSite: 'https://leiniao-ibg.jobs.feishu.cn/index/m/position/',
      campusSite: 'https://leiniao-ibg.jobs.feishu.cn/index/m/position/',
      careersLabel: '雷鸟创新招聘',
      campusLabel: '雷鸟创新招聘',
      culture: {
        title: '官方定位',
        text: '官网写“雷鸟创新致力于打造全球顶级消费级AR生态，为用户提供高品质AR产品及服务”，并称核心团队在 AR、手机和智能电视领域有多年经验。',
        sourceLabel: '雷鸟创新 · 公司简介',
        sourceUrl: 'https://rayneo.cn/about.html'
      },
      jobs: [
        {
          title: '用户体验设计实习生',
          kind: '岗位',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: '雷鸟创新 · 招聘页',
          sourceUrl: 'https://leiniao-ibg.jobs.feishu.cn/index/m/position/7672218349724862746/detail',
          note: '负责智能眼镜配套产品的交互与 UI 设计，要求 Figma；实习周期不少于 3 个月。'
        },
        {
          title: 'AI 产品实习生',
          kind: '岗位',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: '雷鸟创新 · 招聘页',
          sourceUrl: 'https://leiniao-ibg.jobs.feishu.cn/index/m/position/detail/7665279213682968873',
          note: '负责智能眼镜 AI 功能的需求洞察、原型和 PRD，要求熟悉 Figma/Axure 等工具。'
        },
        {
          title: '多模态交互工程师/设计师',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '雷鸟创新 · 招聘页',
          sourceUrl: 'https://leiniao-ibg.jobs.feishu.cn/index/m/position/',
          note: '招聘列表显示该岗位在深圳、全职；具体职责以官网详情为准。'
        }
      ]
    },
    {
      id: 'kingdee',
      name: '金蝶',
      en: 'Kingdee',
      logoText: '金',
      color: '#1F5EFF',
      industry: 'internet',
      subindustry: '企业服务 / SaaS',
      companyType: '港股上市企业服务',
      hq: '深圳',
      cities: ['深圳', '北京', '上海', '香港'],
      size: '未标注',
      tags: ['企业软件', 'SaaS', 'AI 产品', '产品体验设计', 'B 端'],
      why: '深圳总部，企业软件与 AI 产品；2027 校招有 AI 产品体验设计、AI 产品经理，适合想看 B 端产品与设计的人。',
      intro: '1993 年创立于深圳，港股上市（0268.HK），做企业管理云 SaaS 与 AI 平台。官网称已为超过 740 万家企业、政府与组织提供产品和服务。',
      officialSite: 'https://www.kingdee.com/',
      careersSite: 'https://www.kingdee.com/job',
      campusSite: 'https://campus.kingdee.com/campus-recruitment/kingdeehr/166565?locale=zh-CN',
      careersLabel: '金蝶招聘',
      campusLabel: '金蝶校园招聘',
      culture: {
        title: '官方使命与价值观',
        text: '官网写使命“予力企业，成就不凡”，核心价值观“致良知、走正道、行王道”，愿景是成为“最值得托付的企业管理 AI 平台”。',
        sourceLabel: '金蝶投资者关系 · 公司简介',
        sourceUrl: 'https://investor.kingdee.com/understand/profile/'
      },
      jobs: [
        {
          title: 'AI 产品体验设计（2027 校招）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '金蝶 · 2027 校园招聘',
          sourceUrl: 'https://campus.kingdee.com/campus-recruitment/kingdeehr/166565?locale=zh-CN',
          note: '校招页可见 AI 产品体验设计方向；具体岗位名称与开放状态以官网为准。'
        },
        {
          title: 'AI 产品经理（2027 校招）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '金蝶 · 2027 校园招聘',
          sourceUrl: 'https://campus.kingdee.com/campus-recruitment/kingdeehr/166565?locale=zh-CN',
          note: '校招页可见 AI 产品经理方向；具体岗位名称与开放状态以官网为准。'
        },
        {
          title: '产品经理管培生（2027 校招）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '金蝶 · 2027 校园招聘',
          sourceUrl: 'https://campus.kingdee.com/campus-recruitment/kingdeehr/166565?locale=zh-CN',
          note: '校招页可见产品经理管培生方向；具体岗位名称与开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'webank',
      name: '微众银行',
      en: 'WeBank',
      logoText: '微',
      color: '#0B5FFF',
      industry: 'finance',
      subindustry: '数字银行 / 金融科技',
      companyType: '数字银行 / 民营银行',
      hq: '深圳',
      cities: ['深圳'],
      size: '未标注',
      tags: ['数字银行', '金融科技', '产品经理', '用户体验', '深圳'],
      why: '深圳总部，腾讯发起设立的民营银行；适合想看金融科技产品、风控与用户体验的人。',
      intro: '2014 年正式开业，是以科技为核心发展引擎的数字银行，总部位于深圳。官网称其专注为小微企业和普罗大众提供差异化金融服务，代表产品包括微粒贷、微业贷等。',
      officialSite: 'https://www.webank.com/',
      careersSite: 'https://campus.webank.com/',
      campusSite: 'https://campus.webank.com/',
      careersLabel: '微众银行校园招聘',
      campusLabel: '微众银行校园招聘',
      culture: {
        title: '官方使命与愿景',
        text: '官网写使命“让金融普惠大众”，愿景“融入生活，持续创新，领先全球的数字银行”；并称坚持用科技驱动业务发展。',
        sourceLabel: '微众银行官网',
        sourceUrl: 'https://www.webank.com/'
      },
      jobs: [
        {
          title: '2027 校园招聘（含 AI 金融培训生）',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '微众银行 · 校园招聘',
          sourceUrl: 'https://campus.webank.com/',
          note: '校招页可见 2027 校招与 AI 金融培训生方向；页面显示“岗位更新中”，具体岗位以官网为准。'
        }
      ]
    },
    {
      id: 'mindray',
      name: '迈瑞医疗',
      en: 'Mindray',
      logoText: '迈',
      color: '#D71920',
      industry: 'medical',
      subindustry: '医疗器械 / 医疗科技',
      companyType: '上市医疗科技',
      hq: '深圳',
      cities: ['深圳', '武汉', '南京', '北京', '西安', '成都'],
      size: '15000人以上',
      tags: ['医疗器械', '生命信息与支持', '体外诊断', '医学影像', '产品经理'],
      why: '深圳总部，医疗器械与解决方案供应商；适合想看硬件、软件和临床场景结合的产品与设计的人。',
      intro: '1991 年创立于深圳，为全球市场提供医疗器械产品。主营业务覆盖生命信息与支持、体外诊断、医学影像三大领域，产品与解决方案应用于全球 190 多个国家和地区。',
      officialSite: 'https://www.mindray.com/cn/',
      careersSite: 'https://career.mindray.com/',
      campusSite: 'https://career.mindray.com/campus',
      careersLabel: '迈瑞招聘',
      campusLabel: '迈瑞校园招聘',
      culture: {
        title: '官方使命与价值观',
        text: '官网写使命“普及高端科技，让更多人分享优质生命关怀”，核心价值观“客户导向、以人为本、严谨务实、积极进取”；招聘页称重视人才发展与高绩效回报。',
        sourceLabel: '迈瑞医疗 · 关于我们',
        sourceUrl: 'https://www.mindray.com/en/about-us#mr--about_us--culture'
      },
      jobs: [
        {
          title: '2027 届全球校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '迈瑞医疗 · 校园招聘',
          sourceUrl: 'https://career.mindray.com/campus',
          note: '校招页显示 2027 届全球校招，深圳有宣讲与职位推介；具体岗位以官网为准。'
        },
        {
          title: '日常实习生招聘',
          kind: '项目',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: '迈瑞医疗 · 校园招聘',
          sourceUrl: 'https://career.mindray.com/campus',
          note: '校招页可见日常实习生入口；具体岗位与开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'transsion',
      name: '传音控股',
      en: 'Transsion',
      logoText: '传',
      color: '#0B2A5B',
      industry: 'hardware',
      subindustry: '消费电子 / 移动终端',
      companyType: '上市消费电子',
      hq: '深圳',
      cities: ['深圳', '上海', '重庆', '香港'],
      size: '未标注',
      tags: ['新兴市场', '手机', 'TECNO', '产品经理', '设计', '出海'],
      why: '深圳总部，旗下 TECNO、itel、Infinix 主攻新兴市场；适合想看海外市场、产品定义和跨文化设计的人。',
      intro: '2006 年成立，总部位于深圳，旗下拥有 TECNO、itel、Infinix 等手机品牌，以及 oraimo、Syinix、Carlcare 等配件、家电和售后品牌；主要面向非洲、南亚、东南亚、中东和拉美等新兴市场。',
      officialSite: 'https://transsion.com/zh-CN/',
      careersSite: 'https://transsion.zhiye.com/',
      campusSite: 'https://transsion.zhiye.com/Campus',
      careersLabel: '传音控股招聘',
      campusLabel: '传音控股校园招聘',
      culture: {
        title: '官方企业文化',
        text: '官网写企业理念“共创 · 共享 Together we can”，使命“让尽可能多的人尽早享受科技和创新带来的美好生活”，核心价值观包括用户、尊重、开放、创新、共享。',
        sourceLabel: '传音控股 · 企业文化',
        sourceUrl: 'https://www.transsion.com/about?code=about.about.culture&lang=zh'
      },
      jobs: [
        {
          title: '2027 届“雏鹰计划”全球校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '传音控股 · 校园招聘',
          sourceUrl: 'https://transsion.zhiye.com/Campus',
          note: '校招页显示产品类 15 个、设计类 5 个、运营类 6 个职位；工作地点含深圳。'
        },
        {
          title: '产品类校招岗位（15 个）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '传音控股 · 校园招聘',
          sourceUrl: 'https://transsion.zhiye.com/Campus',
          note: '校招页显示产品类 15 个职位；具体岗位名称以官网为准。'
        }
      ]
    },
    {
      id: 'sangfor',
      name: '深信服',
      en: 'Sangfor',
      logoText: '信',
      color: '#0B5FFF',
      industry: 'internet',
      subindustry: '网络安全 / 云计算',
      companyType: '上市网络安全',
      hq: '深圳',
      cities: ['深圳', '北京', '长沙', '成都', '南京'],
      size: '7000人以上',
      tags: ['网络安全', '云计算', 'AI 基础设施', 'B 端产品', '售前产品经理'],
      why: '深圳总部，做企业级网络安全、云计算和 AI 基础设施；适合想看 B 端产品、售前产品和安全/云业务的人。',
      intro: '2000 年成立于深圳，专注企业级网络安全、云计算、IT 基础设施与物联网。官网称员工超过 7000 名，业务覆盖全球 70 多个国家和地区，已服务超过 10 万家企业级用户。',
      officialSite: 'https://www.sangfor.com.cn/',
      careersSite: 'https://hr.sangfor.com/',
      campusSite: 'https://hr.sangfor.com/campucompon/schoolRecruitment',
      careersLabel: '深信服招聘',
      campusLabel: '深信服校园招聘',
      culture: {
        title: '官方使命与核心价值观',
        text: '官网写使命“让每个用户的数智化更简单、更安全”，愿景“成为全球领先的中国高科技企业”，核心价值观为客户导向、敢为人先、奋斗进取、简单有爱。',
        sourceLabel: '深信服 · 企业文化',
        sourceUrl: 'https://www.sangfor.com.cn/about-us/corporate-culture'
      },
      jobs: [
        {
          title: '2027 校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '深信服 · 校园招聘',
          sourceUrl: 'https://hr.sangfor.com/campucompon/schoolRecruitment',
          note: '校招页可见 2027 校招入口；具体岗位与开放状态以官网为准。'
        },
        {
          title: '售前产品经理（2027 校招）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '深信服 · 校园招聘',
          sourceUrl: 'https://hr.sangfor.com/campucompon/schoolRecruitment',
          note: '校招页可见售前产品经理方向；具体岗位名称与开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'ubtech',
      name: '优必选',
      en: 'UBTECH',
      logoText: '优',
      color: '#1A9B8F',
      industry: 'hardware',
      subindustry: '机器人 / 人工智能',
      companyType: '港股上市机器人',
      hq: '深圳',
      cities: ['深圳', '杭州', '上海', '北京'],
      size: '未标注',
      tags: ['人形机器人', '具身智能', '硬件产品', '交互设计', '人工智能'],
      why: '深圳南山，人形机器人与智能服务机器人公司；适合想看机器人硬件、具身智能和产品交互的人。',
      intro: '2012 年 3 月成立于深圳，布局人形机器人全栈技术，覆盖工业制造、商用服务和家庭陪伴等场景。2023 年 12 月 29 日在香港交易所主板上市（9880.HK），总部位于深圳南山区。',
      officialSite: 'https://www.ubtrobot.com/cn/',
      careersSite: 'https://ubtrobot.zhiye.com/',
      campusSite: 'https://ubtrobot.zhiye.com/Campus',
      careersLabel: '优必选招聘',
      campusLabel: '优必选校园招聘',
      culture: {
        title: '官方使命与价值观',
        text: '官网写使命“让智能机器人走进千家万户，让人类的生活方式变得更加便捷化、智能化、人性化”，愿景是打造“硬件+软件+服务+运营”的智能服务运营生态圈，价值观为卓越创新、积极坚韧、合作共赢、简单直接。',
        sourceLabel: '优必选 · 公司简介',
        sourceUrl: 'https://www.ubtrobot.com/cn/about/company-profile'
      },
      jobs: [
        {
          title: '2027 校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '优必选 · 校园招聘',
          sourceUrl: 'https://ubtrobot.zhiye.com/Campus',
          note: '校招页显示 2027 校招共 70 个职位；工作地点含深圳总部。'
        },
        {
          title: '产品类校招岗位',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '优必选 · 校园招聘',
          sourceUrl: 'https://ubtrobot.zhiye.com/Campus',
          note: '校招页职位含产品类、算法类、开发类、硬件类、结构类和综合类；具体岗位名称以官网为准。'
        }
      ]
    },
    {
      id: 'honor',
      name: '荣耀 HONOR',
      en: 'HONOR',
      logoText: '荣',
      color: '#0A0A0A',
      industry: 'hardware',
      subindustry: '消费电子 / 智能终端',
      companyType: '智能终端厂商',
      hq: '深圳',
      cities: ['深圳', '北京', '南京', '上海', '西安'],
      size: '14000人以上',
      tags: ['AI 手机', '智能终端', '产品与设计', 'AI 生态', '深圳'],
      why: '深圳总部，全球 AI 终端生态公司；适合想看手机、穿戴和 AI 生态产品定义与体验设计的人。',
      intro: '总部位于深圳的全球 AI 终端生态公司，产品覆盖 AI 手机、PC、平板、穿戴设备等。官网称员工 14000+，研发人员占比 70%+，并提出从 AI 手机走向 AI 生态的 ALPHA PLAN。',
      officialSite: 'https://www.honor.com/cn/',
      careersSite: 'https://www.honor.com/cn/career/',
      campusSite: 'https://career.honor.com/SU60eea919bef57c1023f6fe78/pb/school.html',
      careersLabel: '荣耀招聘',
      campusLabel: '荣耀校园招聘',
      culture: {
        title: '官方定位与愿景',
        text: '官网把荣耀定义为“全球领先的 AI 设备生态公司”，愿景是“以人为本，用科技最大化人的潜能”；ALPHA PLAN 规划了从 AI 手机、AI 生态到 AGI 时代的三步路线。',
        sourceLabel: '荣耀 · About HONOR',
        sourceUrl: 'https://www.honor.com/global/brand/'
      },
      jobs: [
        {
          title: '2027 全球校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '荣耀 · 校园招聘',
          sourceUrl: 'https://career.honor.com/SU60eea919bef57c1023f6fe78/pb/school.html',
          note: '校招页显示 2027 全球校招，含研发、营销、产品与设计、供应链等 8 大职位类别；工作地点含深圳。'
        },
        {
          title: '产品与设计类校招岗位',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '荣耀 · 校园招聘',
          sourceUrl: 'https://career.honor.com/SU60eea919bef57c1023f6fe78/pb/school.html',
          note: '校招页 8 大职位类别中含“产品与设计”；具体岗位名称与开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'sf',
      name: '顺丰',
      en: 'SF Express',
      logoText: '顺',
      color: '#D71920',
      industry: 'internet',
      subindustry: '物流 / 供应链科技',
      companyType: '上市物流科技',
      hq: '深圳',
      cities: ['深圳', '北京', '上海', '广州', '杭州'],
      size: '未标注',
      tags: ['综合物流', '供应链', '产品经理', '管培生', '深圳'],
      why: '深圳总部，综合物流与供应链服务商；适合想看物流科技、供应链产品和大型管培项目的人。',
      intro: '1993 年创立于广东顺德，2002 年总部设在深圳，是中国及亚洲最大、全球第四大综合物流服务提供商之一；在深圳和香港两地上市（002352.SZ / 6936.HK）。',
      officialSite: 'https://www.sf-express.com/cn/sc/',
      careersSite: 'https://campus.sf-express.com/',
      campusSite: 'https://campus.sf-express.com/',
      careersLabel: '顺丰校园招聘',
      campusLabel: '顺丰校园招聘',
      culture: {
        title: '官方愿景与价值观',
        text: '官网写愿景“成为备受尊重全球领先的数智物流解决方案服务商”，核心价值观为“以客为先、以诚为道、以爱为本”，顺丰精神包括专业专注、自我批判和敢为人先。',
        sourceLabel: '顺丰 · 关于顺丰',
        sourceUrl: 'https://www.sf-express.com/chn/sc/about'
      },
      jobs: [
        {
          title: '2027 校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '顺丰 · 校园招聘',
          sourceUrl: 'https://campus.sf-express.com/',
          note: '校招页显示 155 条职位；工作地点含深圳，线下行程含本地高校。'
        },
        {
          title: '产品经理（顺丰同城科技）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '顺丰 · 校园招聘',
          sourceUrl: 'https://campus.sf-express.com/',
          note: '校招职位列表可见；具体岗位与开放状态以官网为准。'
        },
        {
          title: '集团管培生',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '顺丰 · 校园招聘',
          sourceUrl: 'https://campus.sf-express.com/',
          note: '校招职位列表可见集团管培生，入职地点深圳；具体岗位与开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'sap',
      name: 'SAP 思爱普',
      en: 'SAP',
      logoText: 'S',
      color: '#0A6ED1',
      industry: 'internet',
      subindustry: '企业服务 / SaaS / 商业 AI',
      companyType: '外企企业软件',
      hq: '德国沃尔多夫',
      cities: ['深圳', '上海', '北京', '广州'],
      size: '100000人以上',
      tags: ['企业软件', 'ERP', '商业 AI', '外企', '深圳岗位'],
      why: '全球企业软件巨头，深圳有岗位；适合想看 B 端产品、咨询顾问和企业数字化转型的人。',
      intro: '1972 年成立于德国，全球领先的企业应用软件公司，产品覆盖 ERP、数据库、分析、支出管理和体验管理；官方招聘页称服务 40 万+ 客户、拥有 2 亿云用户。',
      officialSite: 'https://www.sap.com/china/index.html',
      careersSite: 'https://jobs.sap.com/',
      campusSite: 'https://sap.51job.com/',
      careersLabel: 'SAP 全球招聘',
      campusLabel: 'SAP 中国校招 / 实习',
      culture: {
        title: '官方行为原则',
        text: 'SAP 把“How We Run”五条行为原则写进招聘页：Build bridges, not silos；Stay curious；Embrace differences；Tell it like it is；Keep the promise。官方同时强调包容文化、健康福祉和灵活办公。',
        sourceLabel: 'SAP 招聘官网 · 职位页',
        sourceUrl: 'https://jobs.sap.com/job/Barcelona-Digital-Architecture-Advisor-08019/1384649333/'
      },
      jobs: [
        {
          title: 'Partner Management Senior Specialist - AI Expertise',
          kind: '岗位',
          city: '深圳（也可选上海/北京/广州）',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: 'SAP Jobs · 深圳岗位',
          sourceUrl: 'https://jobs.sap.com/en/jobs/744000162080769/partner-management-senior-specialist-ai-expertise/',
          note: '职位页 Location 含 Shenzhen；页面显示发布于 3 days ago（约 2026-11-18），具体开放状态以官网为准。'
        },
        {
          title: 'SAP 中国校园招聘 / 实习生招聘',
          kind: '项目',
          city: '全国（含深圳）',
          jobType: '校招 / 实习',
          verifiedAt: '2026-11-21',
          sourceLabel: 'SAP 中国校招 / 实习专题',
          sourceUrl: 'https://sap.51job.com/',
          note: 'SAP 中国校招/实习专题页覆盖多个城市与职能；深圳当届校招名额需在官网筛选确认。'
        }
      ]
    },
    {
      id: 'accenture',
      name: '埃森哲',
      en: 'Accenture',
      logoText: '埃',
      color: '#A100FF',
      industry: 'services',
      subindustry: '咨询 / 技术服务 / 体验设计',
      companyType: '外企专业服务',
      hq: '爱尔兰都柏林',
      cities: ['深圳', '北京', '上海', '广州'],
      size: '全球 70 万人以上',
      tags: ['管理咨询', '体验设计', '技术服务', '外企', '深圳办公室'],
      why: '全球咨询与技术服务公司，深圳有办公室；适合想看咨询、体验设计和企业数字化转型项目的人。',
      intro: '全球专业服务公司，业务覆盖战略咨询、技术服务、智能运营、数字化与体验设计；官方数据称全球 78.6 万名员工、服务 120 多个国家的 9000+ 客户，大中华区办公室含深圳。',
      officialSite: 'https://www.accenture.cn/cn-zh/',
      careersSite: 'https://www.accenture.cn/cn-zh/careers',
      campusSite: 'https://www.accenture.cn/cn-zh/careers',
      careersLabel: '埃森哲中国招聘',
      campusLabel: '埃森哲校园招聘',
      culture: {
        title: '官方核心价值观',
        text: '埃森哲把六条核心价值观写进商业道德规范：Client Value Creation、One Global Network、Respect for the Individual、Best People、Integrity、Stewardship；官方称这些价值观塑造文化并指导日常决策。',
        sourceLabel: '埃森哲 · 商业道德与治理',
        sourceUrl: 'https://www.accenture.com/gb-en/about/company/integrated-reporting-sustainability-ethics-governance'
      },
      jobs: [
        {
          title: '埃森哲校园招聘 / 实习生招聘',
          kind: '项目',
          city: '全国（含深圳）',
          jobType: '校招 / 实习',
          verifiedAt: '2026-11-21',
          sourceLabel: '埃森哲中国招聘',
          sourceUrl: 'https://www.accenture.cn/cn-zh/careers',
          note: '招聘主页含校园招聘与实习入口；本次未核实到深圳当前具体在招岗位，不硬写岗位名称。'
        }
      ]
    },
    {
      id: 'siemens',
      name: '西门子',
      en: 'Siemens',
      logoText: '西',
      color: '#009999',
      industry: 'hardware',
      subindustry: '工业自动化 / 数字化工业 / 电气化',
      companyType: '外企工业科技',
      hq: '德国慕尼黑',
      cities: ['深圳', '北京', '上海', '广州'],
      size: '全球 30 万人以上',
      tags: ['工业自动化', '数字化工业', '管理培训生', '外企', '深圳'],
      why: '工业自动化与数字化巨头，深圳有岗位和校招管培机会；适合想看工业 AI、硬件与 B 端解决方案的人。',
      intro: '全球工业科技公司，业务聚焦工业、基础设施、交通和医疗；官方称以“为每个人创造改变日常的技术”为目标，西门子中国招聘站有深圳岗位，2027 SGP 管培工作地含深圳。',
      officialSite: 'https://www.siemens.com/cn/zh/company/about/siemens-in-china.html',
      careersSite: 'https://jobs.siemens.com.cn/',
      campusSite: 'https://www.siemens.com/zh-cn/company/jobs/campus-recruiting/',
      careersLabel: '西门子中国招聘',
      campusLabel: '西门子校园招聘',
      culture: {
        title: '官方价值观',
        text: '西门子官方价值观为“勇担责任、追求卓越、矢志创新”；中国官网写“以客户影响、成长型思维、有目的的技术、赋能人才”为战略重点，并用“Transform the everyday”概括目标。',
        sourceLabel: '西门子中国 · 我们的价值观',
        sourceUrl: 'https://www.siemens.com/cn/zh/company/about/our-values.html'
      },
      jobs: [
        {
          title: '2027 秋季校园招聘 · SGP 管理培训生',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '西门子 · 校园招聘',
          sourceUrl: 'https://www.siemens.com/zh-cn/company/jobs/campus-recruiting/',
          note: '校招页显示 SGP 管理培训生工作地含深圳；具体岗位与开放状态以官网为准。'
        },
        {
          title: '销售与伙伴成功经理 工业AI 华南',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '西门子中国招聘 · 职位列表',
          sourceUrl: 'https://jobs.siemens.com.cn/siemens/position/index',
          note: '官网职位列表显示工作城市广东省-深圳，发布于 2026-11-17；具体开放状态以官网为准。'
        },
        {
          title: '数字化工业 技术支持工程师 深圳/广州',
          kind: '岗位',
          city: '深圳 / 广州',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '西门子中国招聘 · 职位列表',
          sourceUrl: 'https://jobs.siemens.com.cn/siemens/position/index',
          note: '官网职位列表显示工作城市含广东省-深圳，发布于 2026-11-17；具体开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'philips',
      name: '飞利浦',
      en: 'Philips',
      logoText: '飞',
      color: '#0B5ED7',
      industry: 'medical',
      subindustry: '健康科技 / 医学影像 / 患者监护',
      companyType: '外企健康科技',
      hq: '荷兰阿姆斯特丹',
      cities: ['深圳', '上海', '苏州'],
      size: '全球 6 万人以上',
      tags: ['健康科技', '医学影像', '研发岗', '外企', '深圳'],
      why: '全球健康科技公司，深圳有研发岗位；适合想看医疗科技、影像设备和软硬件结合产品的人。',
      intro: '荷兰健康科技公司，业务覆盖诊断影像、超声、图像引导治疗、患者监护、健康信息和个人健康；官方称全球约 6.73 万名员工、业务覆盖 100 多个国家。',
      officialSite: 'https://www.philips.com.cn/',
      careersSite: 'https://www.careers.philips.com/global/en/philips-jobs-in-china',
      campusSite: 'https://www.careers.philips.com/global/en/philips-jobs-in-china',
      careersLabel: '飞利浦中国招聘',
      campusLabel: '飞利浦校园招聘',
      culture: {
        title: '官方使命与愿景',
        text: '飞利浦官方把使命写成“通过有意义的创新改善人们的健康与福祉”，愿景是“为更多人提供更好的护理”，并提出到 2030 年每年改善 25 亿人的生活；官方新闻稿提到透明、协作、以影响和患者安全为导向的文化。',
        sourceLabel: '飞利浦 · 关于我们',
        sourceUrl: 'https://www.usa.philips.com/a-w/about'
      },
      jobs: [
        {
          title: 'Advanced Mechanical Engineer',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '飞利浦中国招聘 · 深圳研发岗位',
          sourceUrl: 'https://www.careers.philips.com/global/en/philips-jobs-in-china',
          note: '飞利浦中国招聘页显示深圳有研发岗位；具体岗位名称与开放状态以官网为准。'
        },
        {
          title: 'Senior Platform Architect',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '飞利浦招聘 · 深圳岗位',
          sourceUrl: 'https://www.careers.philips.com/global/en/job/575064/Senior-Platform-Architect',
          note: '职位页 Location 含 Shenzhen；具体团队与开放状态以官网为准。'
        },
        {
          title: 'Senior Function Development Engineer - Fluid Dynamics',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-21',
          sourceLabel: '飞利浦招聘 · 深圳研发岗位',
          sourceUrl: 'https://www.careers.philips.com/global/en/job/590243/Senior-Function-Development-Engineer-Fluid-Dynamics',
          note: '职位页 Location 含 Shenzhen；页面显示 Posted Date 2026-10-23，具体开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'byd',
      name: '比亚迪',
      en: 'BYD',
      logoText: '比',
      color: '#E60012',
      industry: 'automotive',
      subindustry: '新能源汽车 / 智能汽车 / 智能座舱',
      companyType: '上市新能源车企',
      hq: '深圳',
      cities: ['深圳', '西安', '长沙', '合肥'],
      size: '100000人以上',
      tags: ['新能源汽车', '智能座舱', '产品设计', '工业设计', '校招'],
      why: '深圳总部，新能源汽车与智能座舱岗位多；适合想看汽车 HMI、产品设计和大型制造企业校招的人。',
      intro: '1994 年创立于深圳，业务横跨汽车、电子、新能源和轨道交通；官方 2027 校招简章称全球研发人员超 12 万、累计专利申请 7.1 万+，新能源汽车覆盖 100 多个国家和地区。',
      officialSite: 'https://www.byd.com/cn',
      careersSite: 'https://job.byd.com/',
      campusSite: 'https://job.byd.com/',
      careersLabel: '比亚迪招聘',
      campusLabel: '比亚迪校园招聘',
      culture: {
        title: '官方校招表述',
        text: '比亚迪官方校招简章强调“持续以技术创新引领发展”，并称业务横跨汽车、电子、新能源和轨道交通四大产业；校招岗位方向含汽车造型设计、视觉/工业设计、产品设计、智能座舱与 AI Agent 等。',
        sourceLabel: '比亚迪 · 2027 校招简章',
        sourceUrl: 'https://job.byd.com/portal/mobile/schoolIntern'
      },
      jobs: [
        {
          title: '2027 届秋季校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '比亚迪招聘官网 · 校园招聘',
          sourceUrl: 'https://job.byd.com/',
          note: '比亚迪招聘官网设“校园招聘”入口；2027 届简章已在多所高校就业网发布，工作地点含深圳。'
        },
        {
          title: '产品设计 / 视觉 / 工业设计方向',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '南开大学就业指导中心 · 比亚迪 2027 校招简章',
          sourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/117011.html',
          note: '2027 届校招简章在汽车工程研究院岗位方向中列出产品设计、视觉/工业设计；具体岗位与开放状态以官网为准。'
        },
        {
          title: '智能座舱 / 智能语音 / AI Agent 方向',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '南开大学就业指导中心 · 比亚迪 2027 校招简章',
          sourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/117011.html',
          note: '2027 届校招简章列出智能语音、NLP、AI Agent、多模态/端到端大模型等方向；具体岗位以官网为准。'
        }
      ]
    },
    {
      id: 'goodix',
      name: '汇顶科技',
      en: 'Goodix',
      logoText: '汇',
      color: '#0B4DA2',
      industry: 'semiconductor',
      subindustry: '芯片设计 / 传感器 / 人机交互',
      companyType: '上市芯片设计',
      hq: '深圳',
      cities: ['深圳', '上海', '成都', '武汉'],
      size: '1300人以上',
      tags: ['芯片设计', '指纹识别', '触控', '算法', '校招'],
      why: '深圳总部，芯片设计与算法岗位集中；适合想看半导体、人机交互和硬科技校招的人。',
      intro: '深圳本土 IC 设计与解决方案公司（603160.SH），以屏下光学指纹、触控、音频功放、eSE/NFC 等产品著称；官方 2027 校招资料称全球 1300+ 员工、硕士及以上占比超 50%。',
      officialSite: 'https://www.goodix.com/zh/',
      careersSite: 'https://www.goodix.com/zh/about_goodix/careers',
      campusSite: 'https://goodix.zhiye.com/Campus',
      careersLabel: '汇顶科技招聘',
      campusLabel: '汇顶科技校园招聘',
      culture: {
        title: '官方校招与人才发展',
        text: '汇顶官方校招页写“创新：致力于成为世界一流创新科技公司”，并介绍深圳总部大楼、实验室、食堂和职级体系；官方称员工既可以向上晋升，也可以横向发展。',
        sourceLabel: '汇顶科技 · 校园招聘',
        sourceUrl: 'https://www.goodix.com/zh/about_goodix/careers/campus'
      },
      jobs: [
        {
          title: '2027 届校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '汇顶科技 · 校园招聘',
          sourceUrl: 'https://goodix.zhiye.com/Campus',
          note: '校招面向 2027/1/1–2027/12/31 毕业学生，招聘城市含深圳、上海、成都、武汉。'
        },
        {
          title: '图像算法工程师（博士）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '汇顶科技 · 校招职位',
          sourceUrl: 'https://www.goodix.com/zh/about_goodix/careers/campus/jobs',
          note: '校招职位页显示深圳图像算法工程师（博士），具体开放状态以官网为准。'
        },
        {
          title: '客户经理',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '汇顶科技 · 校招职位',
          sourceUrl: 'https://www.goodix.com/zh/about_goodix/careers/campus/jobs',
          note: '校招职位页显示深圳客户经理岗位，具体开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'idreamsky',
      name: '创梦天地',
      en: 'iDreamSky',
      logoText: '创',
      color: '#FF6B00',
      industry: 'gaming',
      subindustry: '手游发行 / 游戏研发 / 游戏运营',
      companyType: '港股上市游戏公司',
      hq: '深圳',
      cities: ['深圳', '上海'],
      size: '未标注',
      tags: ['游戏发行', '卡拉彼丘', '游戏策划', '原画', '实习'],
      why: '深圳南山，游戏研发、发行和美术岗位多；适合想看游戏策划、原画、技术美术和游戏运营的人。',
      intro: '深圳市创梦天地科技有限公司，2014 年在港交所上市（1119.HK），业务覆盖手游发行、研发与运营；官方招聘站当前在招岗位含《卡拉彼丘》角色原画、技术美术、场景地编、玩法策划等。',
      officialSite: 'https://www.idreamsky.com/',
      careersSite: 'https://idreamsky.jobs.feishu.cn/index',
      campusSite: 'https://idreamsky.jobs.feishu.cn/campus',
      careersLabel: '创梦天地招聘',
      campusLabel: '创梦天地校园招聘',
      culture: {
        title: '官方“加入我们”',
        text: '创梦天地官网写“来了就是创梦人，和优秀的人做有创意的事”，并介绍校招生“逗逗成长计划”、导师带教、Open Day 和文体协会。',
        sourceLabel: '创梦天地 · 加入我们',
        sourceUrl: 'https://www.idreamsky.com/join-a-dream'
      },
      jobs: [
        {
          title: '校园招聘 / 实习生招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招 / 实习',
          verifiedAt: '2026-11-21',
          sourceLabel: '创梦天地 · 校园招聘',
          sourceUrl: 'https://idreamsky.jobs.feishu.cn/campus',
          note: '校招页含网申/内推、笔试、面试、Offer 流程；非应届在校生可投短期实习。'
        },
        {
          title: '角色原画实习生（卡拉彼丘）',
          kind: '岗位',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: '创梦天地招聘 · 职位列表',
          sourceUrl: 'https://idreamsky.jobs.feishu.cn/index/m',
          note: '招聘站当前列表显示深圳实习岗位；具体开放状态以官网为准。'
        },
        {
          title: '技术美术实习生（卡拉彼丘）',
          kind: '岗位',
          city: '深圳',
          jobType: '实习',
          verifiedAt: '2026-11-21',
          sourceLabel: '创梦天地招聘 · 职位列表',
          sourceUrl: 'https://idreamsky.jobs.feishu.cn/index/m',
          note: '招聘站当前列表显示深圳实习岗位；具体开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'bgi',
      name: '华大基因',
      en: 'BGI Genomics',
      logoText: '华',
      color: '#0072BC',
      industry: 'biotech',
      subindustry: '基因检测 / 生命科学 / 精准医疗',
      companyType: '上市生物科技',
      hq: '深圳',
      cities: ['深圳', '北京', '上海', '西安', '青岛', '武汉', '杭州'],
      size: '未标注',
      tags: ['基因测序', '生命科学', '生物信息', 'AI 算法', '校招'],
      why: '深圳盐田，基因测序与生命科学龙头；适合想看生物信息、AI 算法、产品经理和医学研发的人。',
      intro: '1999 年成立，总部位于深圳盐田，业务覆盖基因组学、医学健康、资源保存、司法服务等；旗下华大基因在深圳证券交易所上市（300676.SZ），官方称业务遍布 100 多个国家和地区。',
      officialSite: 'https://www.genomics.cn/',
      careersSite: 'https://genomics.zhiye.com/jobs',
      campusSite: 'https://genomics.zhiye.com/jobs',
      careersLabel: '华大招聘门户',
      campusLabel: '华大校园招聘',
      culture: {
        title: '官方使命与“三好文化”',
        text: '华大官方文章写使命“基因科技造福人类”、愿景“健康美丽，做生命时代的引领者”，并以“身体好、学习好、工作好”的“三好文化”描述员工健康管理；官网提到办公区运动场所、健身器材和九九健康节。',
        sourceLabel: '华大集团 · 官方文章',
        sourceUrl: 'https://www.genomics.cn/news/info_itemid_6899.html'
      },
      jobs: [
        {
          title: '2027 全球校园招聘',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '华大招聘门户 · 校园招聘',
          sourceUrl: 'https://genomics.zhiye.com/jobs',
          note: '招聘门户显示多个 2027 届校园招聘岗位，工作地点含深圳；具体岗位以官网为准。'
        },
        {
          title: '华大电商-电商管培生（2027届）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '华大招聘门户 · 校园招聘',
          sourceUrl: 'https://genomics.zhiye.com/jobs',
          note: '官网职位列表显示广东省-深圳市，发布于 2026-09-07；具体开放状态以官网为准。'
        },
        {
          title: '华大万物-生物科技与农业科技管培生（2027届）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-21',
          sourceLabel: '华大招聘门户 · 校园招聘',
          sourceUrl: 'https://genomics.zhiye.com/jobs',
          note: '官网职位列表显示广东省-深圳市，发布于 2026-09-04；具体开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'crc',
      name: '华润集团',
      en: 'China Resources',
      logoText: '润',
      color: '#B48A4A',
      industry: 'retail',
      subindustry: '综合消费 / 城市建设 / 大健康',
      companyType: '央企',
      hq: '香港',
      cities: ['深圳', '香港', '全国'],
      size: '10000人以上',
      tags: ['央企', '华润置地', '华润万家', '大健康', '管培生'],
      why: '央企里少见的消费、地产、医药、能源多业务集团；深圳有华润置地、华润万家等业务，适合想看集团管培生和跨业务轮岗的人。',
      intro: '华润集团前身是 1938 年在香港成立的“联和行”，现为国务院国资委监管的国有重点骨干企业，业务涵盖大消费、综合能源、城市建设运营、大健康、产业金融、科技及新兴六大领域。',
      officialSite: 'https://www.crc.com.hk/',
      careersSite: 'https://careers.crc.com.cn/',
      campusSite: 'https://runjob.crc.com.cn/',
      careersLabel: '华润招聘官网',
      campusLabel: '华润 2027 校招',
      culture: {
        title: '官方业务与校招口径',
        text: '华润集团官网介绍其业务覆盖大消费、综合能源、城市建设运营、大健康、产业金融、科技及新兴六大领域；2027 届校招公告称提供包括管理培训生在内的 1000 余个岗位。',
        sourceLabel: '华润集团官网 / 华润招聘官网',
        sourceUrl: 'https://www.crc.com.hk/'
      },
      jobs: [
        {
          title: '2027 届校园招聘（管理培训生等 1000+ 岗位）',
          kind: '项目',
          city: '深圳 / 全国',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '华润招聘官网 · 2027 校园招聘',
          sourceUrl: 'https://runjob.crc.com.cn/',
          note: '岗位覆盖管理培训生、市场营销、工程管理、产品运营、科技研发、生物医药、投资、人力等；具体岗位与截止时间以官网为准。'
        },
        {
          title: '华润置地 / 华润万家 / 华润医药商业等业务单元校招',
          kind: '项目',
          city: '深圳 / 全国',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '华润招聘官网 · 集团校招',
          sourceUrl: 'https://careers.crc.com.cn/',
          note: '集团按业务单元分别发布岗位，深圳有置地、万家、医药等业务；以官网当期列表为准。'
        }
      ]
    },
    {
      id: 'cmhk',
      name: '招商局集团',
      en: 'China Merchants Group',
      logoText: '招',
      color: '#123C78',
      industry: 'finance',
      subindustry: '综合金融 / 港口物流 / 地产园区',
      companyType: '央企',
      hq: '香港',
      cities: ['深圳', '香港', '全国'],
      size: '10000人以上',
      tags: ['央企', '招商蛇口', '港口物流', '综合金融', '管培生'],
      why: '总部在香港、在深圳布局很深的百年央企；金融、港口、园区、地产多条线都招人，适合想看大型集团如何做产业协同的人。',
      intro: '招商局集团创立于 1872 年，是中央直接管理的国有重要骨干企业，主要业务集中于交通物流、综合金融、地产园区、科创产业四大板块，业务覆盖多个国家和地区。',
      officialSite: 'https://www.cmhk.com/',
      careersSite: 'https://cmhk.zhiye.com/',
      campusSite: 'https://cmhk.zhiye.com/',
      careersLabel: '招商局集团招聘官网',
      campusLabel: '2027 校园招聘',
      culture: {
        title: '官方业务与校招口径',
        text: '招商局集团官网介绍其聚焦交通物流、综合金融、地产园区、科创产业四大板块；2027 届校招覆盖集团 25 家企业、13 大类岗位。',
        sourceLabel: '招商局集团招聘官网',
        sourceUrl: 'https://cmhk.zhiye.com/'
      },
      jobs: [
        {
          title: '2027 届校园招聘（25 家企业、13 大类岗位）',
          kind: '项目',
          city: '深圳 / 全国',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '招商局集团招聘官网 · 2027 校招',
          sourceUrl: 'https://cmhk.zhiye.com/',
          note: '岗位类别含经济管理、交通运输、船舶工程、生产运营、工程技术、人工智能、信息科学、建筑设计、物业、医学生物、安全工程、法律等；以官网为准。'
        },
        {
          title: '招商蛇口 / 招商港口 / 招商金融等深圳业务单元岗位',
          kind: '项目',
          city: '深圳',
          jobType: '校招 / 社招',
          verifiedAt: '2026-11-23',
          sourceLabel: '招商局集团招聘官网',
          sourceUrl: 'https://cmhk.zhiye.com/',
          note: '集团按业务单元发布岗位，深圳有地产园区、港口、金融等布局；具体开放岗位以官网搜索为准。'
        }
      ]
    },
    {
      id: 'cgn',
      name: '中广核',
      en: 'CGN',
      logoText: '核',
      color: '#0E7C86',
      industry: 'energy',
      subindustry: '核电 / 新能源 / 综合能源',
      companyType: '央企',
      hq: '深圳',
      cities: ['深圳', '全国'],
      size: '10000人以上',
      tags: ['央企', '核电', '新能源', '工程师', '校招'],
      why: '总部在深圳的清洁能源央企，核工程、能源动力、电气、机械、计算机等专业都有对应岗位；适合想进能源央企做工程技术的人。',
      intro: '中国广核集团是中央企业，总部位于深圳，业务覆盖核电、新能源、核燃料、核技术应用等领域，校园招聘规模较大。',
      officialSite: 'https://www.cgnpc.com.cn/',
      careersSite: 'https://cgn.hotjob.cn/',
      campusSite: 'https://cgn.hotjob.cn/',
      careersLabel: '中广核招聘官网',
      campusLabel: '中广核校园招聘',
      culture: {
        title: '官方招聘口径',
        text: '中广核校园招聘官网介绍其招聘专业覆盖核工程、能源动力、电气、机械、自动化、计算机、材料、土木、电子信息、环境、安全、管理、经济、法学等方向。',
        sourceLabel: '中广核校园招聘官网',
        sourceUrl: 'https://cgn.hotjob.cn/'
      },
      jobs: [
        {
          title: '2027 届秋季校园招聘（核电 / 新能源 / 工程等）',
          kind: '项目',
          city: '深圳 / 全国',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '中广核校园招聘官网 · 2027 校招',
          sourceUrl: 'https://cgn.hotjob.cn/',
          note: '2027 届秋招需求约 3000 人，工作地点含深圳；具体专业与岗位以官网为准。'
        },
        {
          title: '中广核研究院 / 中广核新能源等深圳岗位',
          kind: '项目',
          city: '深圳',
          jobType: '校招 / 社招',
          verifiedAt: '2026-11-23',
          sourceLabel: '中广核招聘官网',
          sourceUrl: 'https://cgn.hotjob.cn/',
          note: '集团按成员公司发布岗位，深圳有研究院、新能源等机构；以官网当期列表为准。'
        }
      ]
    },
    {
      id: 'szmc',
      name: '深圳地铁',
      en: 'Shenzhen Metro',
      logoText: '铁',
      color: '#00843D',
      industry: 'transport',
      subindustry: '轨道交通 / 站城开发 / 城市服务',
      companyType: '市属国企',
      hq: '深圳',
      cities: ['深圳'],
      size: '10000人以上',
      tags: ['国企', '轨道交通', '运营', '车辆设备', '校招'],
      why: '深圳市国资委直管的大型国企，运营、车辆、设备、工程、站城开发都有岗位；适合想留在深圳、看重稳定培养体系的人。',
      intro: '深圳市地铁集团成立于 1998 年，是深圳市国资委直管的国有独资大型企业，负责轨道交通建设运营，并以“轨道+物业”模式参与城市开发。',
      officialSite: 'https://www.szmc.net/',
      careersSite: 'https://www.szmc.net/rl',
      campusSite: 'https://www.szmc.net/rl',
      careersLabel: '深圳地铁人力资源',
      campusLabel: '深圳地铁校园招聘',
      culture: {
        title: '官方业务口径',
        text: '深圳地铁官网介绍集团以“轨道+物业”模式推进站城一体化，业务覆盖轨道交通、写字楼、商业、酒店、广告传媒等；招聘公告提到五险二金、员工食堂、员工宿舍或公租房等保障。',
        sourceLabel: '深圳地铁官网 · 招聘公告',
        sourceUrl: 'https://www.szmc.net/'
      },
      jobs: [
        {
          title: '2026-2027 校园招聘（运营 / 车辆 / 设备等 15 类岗位）',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '深圳地铁 · 运营集团校园招聘公告',
          sourceUrl: 'https://www.szmc.net/home/xinwenzhongxin/gongsigonggao/202611/106293.html',
          note: '公告发布于 2026-11-02，报名截止 2026-12-30；岗位含设备维保、车辆检修等，以官网为准。'
        },
        {
          title: '社会招聘：AI 开发 / UE 引擎 / 客运 / 检维修',
          kind: '项目',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-23',
          sourceLabel: '深圳地铁人力资源 · 社会招聘',
          sourceUrl: 'https://www.szmc.net/rl',
          note: '官网人力资源板块设社会招聘与校园招聘入口；具体岗位以当期列表为准。'
        }
      ]
    },
    {
      id: 'guosen',
      name: '国信证券',
      en: 'Guosen Securities',
      logoText: '信',
      color: '#C8102E',
      industry: 'finance',
      subindustry: '证券 / 投资银行 / 金融科技',
      companyType: '国有控股券商',
      hq: '深圳',
      cities: ['深圳', '北京', '上海', '全国'],
      size: '10000人以上',
      tags: ['国企', '券商', '投行', '研究', '金融科技'],
      why: '总部在深圳的大型综合券商，投行、研究、金融科技、运营都有校招；适合想进券商但不想只盯银行的人。',
      intro: '国信证券前身是 1994 年成立的深圳国投证券，总部设在深圳，业务覆盖投资银行、研究、自营、资产管理、财富管理与金融科技。',
      officialSite: 'https://www.guosen.com.cn/',
      careersSite: 'https://guosen.zhiye.com/',
      campusSite: 'https://guosen.zhiye.com/campus/jobs',
      careersLabel: '国信证券招聘官网',
      campusLabel: '2027 校园招聘',
      culture: {
        title: '官方校招口径',
        text: '国信证券 2027 届校招公告介绍公司总部在深圳，招聘含投行业务、研究、交易、金融科技、运营支持及分支机构岗位。',
        sourceLabel: '国信证券招聘官网',
        sourceUrl: 'https://guosen.zhiye.com/campus/jobs'
      },
      jobs: [
        {
          title: '2027 届校园招聘（投行 / 研究 / 金融科技 / 运营）',
          kind: '项目',
          city: '深圳 / 北京 / 上海',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '国信证券招聘官网 · 2027 校招',
          sourceUrl: 'https://guosen.zhiye.com/campus/jobs',
          note: '岗位含投行业务岗、助理分析师、交易员、审核客服等；具体开放状态以官网为准。'
        },
        {
          title: '金融科技类：AI 算法 / Java / C++ / 产品经理',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '国信证券招聘官网 · 校园招聘',
          sourceUrl: 'https://guosen.zhiye.com/Campus',
          note: '校招公告列出金融科技类岗位，具体职级与要求以官网职位详情为准。'
        }
      ]
    },
    {
      id: 'microsoft',
      name: '微软',
      en: 'Microsoft',
      logoText: 'M',
      color: '#0078D4',
      industry: 'internet',
      subindustry: '云计算 / 企业软件 / 智能硬件',
      companyType: '外企',
      hq: '美国',
      cities: ['深圳', '北京', '上海', '苏州'],
      size: '10000人以上',
      tags: ['外企', '云计算', 'AI', 'Xbox', '校招/实习'],
      why: '深圳有微软办公室，云计算、AI、Xbox 硬件等团队都有岗位；适合想看外企工程与产品协作方式的人。',
      intro: '微软大中华区在北京、香港、上海、深圳、苏州、台北、无锡设有办公地点，业务覆盖云服务、生产力工具、AI、游戏与硬件。',
      officialSite: 'https://www.microsoft.com/zh-cn/',
      careersSite: 'https://careers.microsoft.com/v2/global/en/locations/shenzhen.html',
      campusSite: 'https://careers.microsoft.com/v2/global/en/students',
      careersLabel: 'Microsoft 深圳招聘',
      campusLabel: 'Microsoft 学生项目',
      culture: {
        title: '官方文化表述',
        text: 'Microsoft Careers 写 mission 是“empower every person and every organization on the planet to achieve more”，并强调 growth mindset、包容文化与工作生活平衡。',
        sourceLabel: 'Microsoft Careers',
        sourceUrl: 'https://careers.microsoft.com/'
      },
      jobs: [
        {
          title: 'Senior Mechanical Engineer — Xbox',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-23',
          sourceLabel: 'Microsoft Careers · Shenzhen',
          sourceUrl: 'https://careers.microsoft.com/v2/global/en/locations/shenzhen.html',
          note: '官网深圳列表显示该岗位更新于近期，要求每周 3 天到办公室；以官网为准。'
        },
        {
          title: 'Solution Engineer - Cloud & AI',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-23',
          sourceLabel: 'Microsoft Careers · China',
          sourceUrl: 'https://apply.careers.microsoft.com/careers?hl=en&location=China',
          note: '官网中国区列表显示该岗位可选深圳；具体团队与要求以官网为准。'
        }
      ]
    },
    {
      id: 'amazon',
      name: '亚马逊',
      en: 'Amazon',
      logoText: 'A',
      color: '#FF9900',
      industry: 'internet',
      subindustry: '电商 / 云计算 / 智能硬件',
      companyType: '外企',
      hq: '美国',
      cities: ['深圳', '北京', '上海', '广州'],
      size: '10000人以上',
      tags: ['外企', '跨境电商', 'AWS', '智能硬件', '校招'],
      why: '深圳有亚马逊卖家服务、智能硬件与供应链团队；适合想看跨境电商、全球业务协作和硬件供应链的人。',
      intro: '亚马逊业务覆盖全球电商、AWS 云服务、智能硬件与物流。深圳办公室主要面向中国卖家服务、设备与供应链等业务。',
      officialSite: 'https://www.amazon.cn/',
      careersSite: 'https://www.amazon.jobs/content/en/locations/china/shenzhen',
      campusSite: 'https://amazon.jobs/content/zh/career-programs/university/jobs-for-grads',
      careersLabel: 'Amazon.jobs 深圳',
      campusLabel: 'Amazon 毕业生项目',
      culture: {
        title: '官方领导力原则',
        text: 'Amazon.jobs 官方介绍其用“Leadership Principles”描述决策与协作方式，包括 Customer Obsession、Ownership、Invent and Simplify 等。',
        sourceLabel: 'Amazon.jobs',
        sourceUrl: 'https://www.amazon.jobs/zh/'
      },
      jobs: [
        {
          title: 'Solutions Architect, Early Career [2026-2027]',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: 'Amazon.jobs · Jobs for Grads',
          sourceUrl: 'https://amazon.jobs/content/zh/career-programs/university/jobs-for-grads?country%5B%5D=CN',
          note: '面向 2026 年 9 月至 2027 年 6 月毕业的应届生，深圳为可选工作地点；以官网为准。'
        },
        {
          title: 'Senior Seller Consultant, CN2MENA',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-23',
          sourceLabel: 'Amazon.jobs · Shenzhen',
          sourceUrl: 'https://jobs.amazon.co.uk/content/en/locations/china/shenzhen',
          note: '官网深圳列表显示该岗位更新于 2026-11-16；具体开放状态以官网为准。'
        }
      ]
    },
    {
      id: 'ey',
      name: '安永',
      en: 'EY',
      logoText: 'EY',
      color: '#FFE600',
      industry: 'services',
      subindustry: '审计 / 税务 / 咨询',
      companyType: '外企专业服务',
      hq: '全球',
      cities: ['深圳', '广州', '北京', '上海'],
      size: '10000人以上',
      tags: ['外企', '四大', '审计', '咨询', '校招'],
      why: '深圳有安永办公室，审计、税务、咨询、战略与交易咨询都招应届生；适合想进四大做专业服务的人。',
      intro: '安永是全球专业服务机构之一，在大中华区设有多地办事处，服务审计、税务、咨询、战略与交易咨询等业务。',
      officialSite: 'https://www.ey.com/zh_cn/',
      careersSite: 'https://careers.ey.com/job/?locale=zh_CN',
      campusSite: 'https://careers.ey.com.cn/campus-recruitment/ey/166374?locale=zh-CN%2F',
      careersLabel: 'EY 招聘',
      campusLabel: '安永校园招聘',
      culture: {
        title: '官方校招口径',
        text: '安永中国大陆学生项目页介绍毕业生招聘不限专业，欢迎有分析能力、团队协作与中英文沟通能力的应届生，并提供系统培训与职业导师。',
        sourceLabel: 'EY 中国大陆学生工作机会',
        sourceUrl: 'https://www.ey.com/zh_cn/careers/student-programs-in-chinese-mainland'
      },
      jobs: [
        {
          title: '2026-2027 安永秋季应届毕业生校园招聘项目',
          kind: '项目',
          city: '深圳 / 全国',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '安永校园招聘官网',
          sourceUrl: 'https://careers.ey.com.cn/campus-recruitment/ey/166374?locale=zh-CN%2F',
          note: '覆盖全部业务线，本科及以上、不限专业；秋招网申通常为 8-10 月，以官网当期公告为准。'
        },
        {
          title: '毕业生招聘项目（审计 / 税务 / 咨询 / 战略与交易咨询）',
          kind: '项目',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: 'EY 中国大陆学生工作机会',
          sourceUrl: 'https://www.ey.com/zh_cn/careers/student-programs-in-chinese-mainland',
          note: '官网列出审计、税务、咨询和战略与交易咨询等方向；深圳办公室有岗位，以官网为准。'
        }
      ]
    },
    {
      id: 'pwc',
      name: '普华永道',
      en: 'PwC',
      logoText: 'PwC',
      color: '#D04A02',
      industry: 'services',
      subindustry: '审计 / 税务 / 咨询',
      companyType: '外企专业服务',
      hq: '全球',
      cities: ['深圳', '广州', '北京', '上海'],
      size: '10000人以上',
      tags: ['外企', '四大', '审计', '咨询', 'LEAP'],
      why: '深圳有普华永道办公室，毕业生计划与 LEAP 项目都面向在校生；适合想进四大、又希望早一点接触职场的人。',
      intro: '普华永道中国提供审计、税务、咨询等专业服务，在深圳设有办公室，并针对毕业生和低年级学生设有不同校园项目。',
      officialSite: 'https://www.pwccn.com/',
      careersSite: 'https://www.pwccn.com/zh/careers.html',
      campusSite: 'https://www.pwccn.com/zh/careers/students.html',
      careersLabel: '普华永道招聘',
      campusLabel: '普华永道校园招聘',
      culture: {
        title: '官方校招口径',
        text: '普华永道中国校园招聘页介绍毕业生计划欢迎 2025、2026、2027 届本科及以上毕业生，专业不限，并提供系统培训和职业导师。',
        sourceLabel: '普华永道中国 · 校园招聘',
        sourceUrl: 'https://www.pwccn.com/zh/careers/students.html'
      },
      jobs: [
        {
          title: '毕业生计划（审计 / 税务 / 咨询）',
          kind: '项目',
          city: '深圳 / 全国',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '普华永道中国 · 校园招聘',
          sourceUrl: 'https://www.pwccn.com/zh/careers/students.html',
          note: '欢迎 2025、2026、2027 届本科及以上毕业生，专业不限；深圳办公室有岗位，以官网为准。'
        },
        {
          title: 'LEAP 校园项目（大一大二 / 研一）',
          kind: '项目',
          city: '深圳 / 全国',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '普华永道中国 · 校园招聘',
          sourceUrl: 'https://www.pwccn.com/zh/careers/students.html',
          note: '面向本科一年级或二年级、硕士一年级学生，流程含在线申请、线上课题与 LEAP Day；以官网为准。'
        }
      ]
    },
    {
      id: 'anker',
      name: '安克创新',
      en: 'Anker Innovations',
      logoText: '安',
      color: '#00A8E8',
      industry: 'hardware',
      subindustry: '消费电子 / 智能硬件 / 储能',
      companyType: '上市出海科技',
      hq: '深圳',
      cities: ['深圳', '长沙', '西安'],
      size: '10000人以上',
      tags: ['出海', '消费电子', '亚马逊', '硬件产品', '校招'],
      why: '深圳出海的代表公司之一，产品、研发、品牌、供应链都招人；适合想做全球市场消费电子的人。',
      intro: '安克创新是深圳消费电子企业，产品覆盖充电、储能、智能家居与音频等品类，业务面向全球市场。',
      officialSite: 'https://www.anker.com/',
      careersSite: 'https://career.anker.com.cn/',
      campusSite: 'https://career.anker.com.cn/universities/recruitment',
      careersLabel: '安克招聘官网',
      campusLabel: '安克全球校招',
      culture: {
        title: '官方校招口径',
        text: '安克创新校招官网介绍校招覆盖算法、硬件研发、软件开发、产品、销售运营、品牌营销、设计、供应链与职能类岗位，并设置校园招聘、海外招聘、航海计划和实习招聘。',
        sourceLabel: '安克创新校园招聘',
        sourceUrl: 'https://career.anker.com.cn/universities/recruitment'
      },
      jobs: [
        {
          title: '软件变革管理与运营 PMO-深圳（2027 校招）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '安克创新校园招聘 · 2027 全球校招',
          sourceUrl: 'https://career.anker.com.cn/universities/recruitment/new/?channel=campus',
          note: '岗位面向 2027 届，工作地点深圳；具体职责与开放状态以官网为准。'
        },
        {
          title: '投资专员-深圳（2027 校招）',
          kind: '岗位',
          city: '深圳',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '安克创新校园招聘 · 财经费控方向',
          sourceUrl: 'https://career.anker.com.cn/universities/recruitment/jobPosts/?direction=finance_investment',
          note: '官网职位列表显示投资专员-深圳为正式校园招聘岗位；以官网为准。'
        }
      ]
    },
    {
      id: 'ecoflow',
      name: '正浩 EcoFlow',
      en: 'EcoFlow',
      logoText: '正',
      color: '#1F8A70',
      industry: 'energy',
      subindustry: '便携储能 / 新能源',
      companyType: '出海科技',
      hq: '深圳',
      cities: ['深圳', '苏州', '西安'],
      size: '1000-5000人',
      tags: ['出海', '储能', '新能源', '硬件研发', '校招'],
      why: '深圳出海储能公司，研发、产品、营销、供应链都在扩张；适合想看新能源硬件与全球市场结合的人。',
      intro: '正浩 EcoFlow 创立于 2017 年，总部位于深圳，专注便携储能与清洁能源产品，在海外多地设有办公室。',
      officialSite: 'https://cn.ecoflow.com/',
      careersSite: 'https://jobs.ecoflow.com/602892',
      campusSite: 'https://campus.ecoflow.com/',
      careersLabel: 'EcoFlow 招聘官网',
      campusLabel: 'EcoFlow 校园招聘',
      culture: {
        title: '官方校招口径',
        text: 'EcoFlow 校招页介绍其招聘研发、产品、营销服、供应链、采购、专业职能与设计等岗位，工作地点含深圳、苏州、西安，并提供导师带教与应届生培养计划。',
        sourceLabel: 'EcoFlow 校园招聘',
        sourceUrl: 'https://jobs.ecoflow.com/602892'
      },
      jobs: [
        {
          title: '2027 届秋季校园招聘（研发 / 产品 / 营销 / 供应链 / 设计）',
          kind: '项目',
          city: '深圳 / 苏州 / 西安',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: 'EcoFlow 校园招聘官网',
          sourceUrl: 'https://jobs.ecoflow.com/602892',
          note: '面向 2027 届海内外本硕博毕业生，岗位类别以官网为准。'
        },
        {
          title: '海外内容运营（英西双语）',
          kind: '岗位',
          city: '深圳',
          jobType: '社招 / 实习',
          verifiedAt: '2026-11-23',
          sourceLabel: 'EcoFlow 招聘官网 · 职位列表',
          sourceUrl: 'https://jobs.ecoflow.com/602892/m/position/',
          note: '官网职位列表出现该岗位，具体开放状态与语言要求以官网为准。'
        }
      ]
    },
    {
      id: 'shokz',
      name: '韶音科技',
      en: 'Shokz',
      logoText: '韶',
      color: '#111827',
      industry: 'hardware',
      subindustry: '智能穿戴 / 声学',
      companyType: '出海科技',
      hq: '深圳',
      cities: ['深圳', '香港'],
      size: '1000-5000人',
      tags: ['出海', '骨传导耳机', '智能穿戴', '用户研究', '设计'],
      why: '深圳出海消费电子公司，做骨传导耳机与听力健康产品；用户研究、UX/UI、产品、硬件研发都有岗位。',
      intro: '韶音科技总部位于深圳，以骨传导耳机 Shokz 为代表产品，业务覆盖消费电子、听力健康与全球市场。',
      officialSite: 'https://www.shokz.com.cn/',
      careersSite: 'https://hr.shokz.com.cn/',
      campusSite: 'https://campus.shokz.com.cn/campus-recruitment/aftershokzhr/36940/',
      careersLabel: '韶音招聘官网',
      campusLabel: '韶音校园招聘',
      culture: {
        title: '官方招聘口径',
        text: '韶音校招官网介绍其校招含研究类、产品、设计、供应链等方向，并设置深圳与香港岗位；官网同时提供实习与社招入口。',
        sourceLabel: '韶音科技校园招聘',
        sourceUrl: 'https://campus.shokz.com.cn/campus-recruitment/aftershokzhr/36940/'
      },
      jobs: [
        {
          title: '2027 届秋季校园招聘（研究 / 产品 / 设计 / 供应链）',
          kind: '项目',
          city: '深圳 / 香港',
          jobType: '校招',
          verifiedAt: '2026-11-23',
          sourceLabel: '韶音科技校园招聘官网',
          sourceUrl: 'https://campus.shokz.com.cn/campus-recruitment/aftershokzhr/36940/',
          note: '官网列研究类、产品、设计、供应链等方向，深圳与香港均有岗位；以官网为准。'
        },
        {
          title: 'UX/UI 设计师-2026',
          kind: '岗位',
          city: '深圳',
          jobType: '社招',
          verifiedAt: '2026-11-23',
          sourceLabel: '韶音科技招聘官网 · 职位列表',
          sourceUrl: 'https://hr.shokz.com.cn/m/social-recruitment/aftershokzhr/40779/#/jobs',
          note: '官网职位列表显示该岗位，发布于 2026-03-26；具体开放状态以官网为准。'
        }
      ]
    }
  ]
};
