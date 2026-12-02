# Career OS · 职业成长操作系统

把知乎上的经验，变成今天能做的一件事。

Career OS 是一个面向大学生与求职者的「职业成长操作系统」：先建立一份可迭代的职业规划图景，再把图景拆成近期目标和每日任务，用知乎经验、岗位数据与 AI 对话把每一步落到行动上。全部页面为原生 HTML/CSS/JS，服务端只有一个 Node.js 文件，无需数据库。

在线体验：https://career-os.site:8443 （演示为独立示例账号，与真实用户数据隔离）

![首页](screenshots/shot-home.png)

## 它解决什么问题

| 现状 | 后果 | Career OS 的做法 |
| --- | --- | --- |
| 职业目标停留在"想做什么" | 无法判断今天该做什么 | 规划图景 → 近期目标 → 每日任务，三层对齐 |
| 经验散落在搜索与收藏里 | 看过就忘，用不上 | 知乎经验按"可执行程度"二次加工，直接生成任务 |
| 简历与经历没有结构 | 投递时从零重写 | 经历、项目、技能沉淀为可复用素材，简历与作品集一键生成 |
| 缺少反馈闭环 | 不知道做得对不对 | 模拟面试、AI 复盘、任务完成度回流到图景 |

## 核心闭环

1. 定位：测评 + 自选目标岗位，生成职业规划图景
2. 对照：岗位库与真实 JD 对照，找能力缺口
3. 加工：把知乎经验转成结构化步骤，落到具体任务
4. 行动：每日任务、主线进度、经历沉淀
5. 复盘：模拟面试与 AI 反馈，回流修正图景

## 主要功能

- 职业规划图景（career-vision）：目标、路径、阶段与验证方式
- 岗位库与岗位详情（job-management / company-detail）：40 家公司、33 个岗位样本
- AI 对话（ai-chat）：结合个人档案的经验加工与追问
- 面试题库与模拟面试（interview-bank）：按岗位出题、整包保存
- 经历与简历（work-experience / pdf-viewer）：PDF 预览与投递材料管理
- 新手主线（guide）：7 步引导，完成判定可追溯
- 社区与经验核查（community-post）：经验卡片 + 职业真相核查
- 桌面容器与移动端适配（desktop-shell / splash）：同一套页面双端形态

![岗位详情](screenshots/shot-job.png)

![职业真相核查](screenshots/shot-myth.png)

## 技术栈

| 层 | 选型 | 说明 |
| --- | --- | --- |
| 前端 | 原生 HTML + CSS + ES5 兼容 JS | 无框架、无构建，单文件页面可直接部署 |
| 服务端 | Node.js 单文件（server.js） | 静态托管 + 少量 API，仅两个解析依赖 |
| 数据 | 浏览器 localStorage | 用户数据不落服务端 |
| AI | 智谱 GLM / 知乎开放平台 | 密钥仅存服务端，前端不接触 |
| PDF | PDF.js（本地内置） | 离线可用，不依赖 CDN |
| 部署 | 云主机 + Nginx 反代 + HTTPS | 亦可跑在任意支持 Node 的平台 |

## 快速开始

```bash
# 1. 克隆（或直接下载本目录）
git clone <your-repo-url> career-os && cd career-os

# 2. 安装依赖（仅简历解析用到的 mammoth / pdf-parse 两个包）
npm install

# 3. 准备环境变量（不含任何真实密钥，需自行填写）
cp .env.example .env

# 4. 启动
node server.js

# 5. 访问 http://localhost:8080
```

Windows 下也可双击 `启动CareerOS.bat`（前台启动并自动打开浏览器）或 `后台启动CareerOS.vbs`（静默启动）。

## 目录结构

```
├─ index.html / *.html        # 各功能页面（一个页面一个文件）
├─ css/                       # 全局样式与页面样式
├─ js/                        # 交互逻辑、桌面壳、演示模式、PDF.js
├─ assets/                    # Logo 与 PWA 图标
├─ company-data.js            # 公司与岗位样本数据
├─ growth-events.js           # 成长事件定义
├─ server.js                  # 服务端：静态托管 + API + 访问门
├─ manifest.json              # PWA 配置
└─ .env.example               # 环境变量模板
```

## 环境变量

全部密钥只存在于服务端 `.env`，前端代码中不含任何密钥；`.env` 已被 `.gitignore` 排除，请勿提交。

| 变量 | 作用 | 必填 |
| --- | --- | --- |
| `PORT` | 监听端口，默认 8080 | 否 |
| `ZHIHU_ACCESS_SECRET` | 知乎开放平台调用凭证 | 接入知乎内容时需要 |
| `ZHIPU_API_KEY` | 模型调用密钥 | 使用 AI 功能时需要 |
| `ZHIPU_OCR_MODEL` | OCR 模型名，默认走文本模型 | 否 |
| `PDF_DAILY_LIMIT` | PDF 生成每日上限 | 否 |
| `ALLOWED_ORIGINS` | 允许的跨域来源 | 否 |

## 数据与合规

- 用户数据（档案、任务、经历、简历文件）默认存于浏览器 localStorage，不上传服务端
- 服务端仅保留匿名访问日志与用户主动提交的留言
- 知乎内容通过官方开放平台接口获取，遵循其授权与展示要求；本项目不再分发知乎正文内容
- 演示账号为虚构人设，与真实用户数据物理隔离

## 已知限制

- 岗位样本为 33 个岗位 / 40 家公司的抽样，非全量数据
- AI 输出依赖模型质量，关键结论需人工复核
- 尚无服务端用户体系，跨设备同步未开放
- 移动端部分页面仍为响应式适配，未做原生 App

## 设计文档

产品说明计划书、原始设计稿、迭代记录与部署手册不随本仓库提供，如需评审材料请通过提交渠道获取。

## License

MIT，见 [LICENSE](LICENSE)。第三方库（PDF.js、marked、qrcode-generator）遵循其各自许可证，见文件头注释。
