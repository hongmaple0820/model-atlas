---
name: model-atlas
description: ModelAtlas（AI 作品盒子）统一标准 Agent 技能包（agentskills.io 规范）。一个技能覆盖四大能力：① 检索与推荐 AI 作品目录（213+ 精选作品、站内离线交互实验室、视频演示、Hugging Face Spaces、作者站点，按模型/形态/平台/分类/关键词筛选）；② 获取逐字保留的作者原版提示词与可本地替换变量的改写模板（带完整署名、出处与许可）；③ 查询支撑模型与厂商注册表（模态、访问方式、生命周期与复核日期）；④ 策展审核与投稿打包（校验 Schema v2、证据分级、合规边界，生成规范 JSON/Markdown 投稿草稿；已合并原 modelatlas-curator 能力）。当用户问「找某个模型的代表作/案例」「有什么可以直接玩的 AI 实验室」「给我某作品的原版提示词」「查模型信息」「帮我整理/校验/投稿一个 AI 作品到 ModelAtlas」时使用。全部数据为公开静态 JSON/HTML 镜像，无需 API Key，CORS 全开。
license: MIT (code); individual works, prompts and media carry their own upstream licenses.
compatibility: Any AI agent or CLI supporting agentskills.io, HTTP GET JSON, or HTML web fetching. Zero API keys required.
metadata:
  version: "4.0.0"
  author: hongmaple
  homepage: https://atlas.hongmaple.top/
  repository: https://github.com/hongmaple0820/model-atlas
---

# ModelAtlas 统一 Agent 技能包（`model-atlas`）

一个标准化 Skill，覆盖 ModelAtlas 全部**消费检索**与**策展投稿**能力（原 `modelatlas-curator` 策展能力已合并入本技能的 `references/submit.md`）。所有接口均为**公开静态文件**，`Access-Control-Allow-Origin: *`，零鉴权、零 API Key、无 Cookie、无服务端限流。

## 获取与字符编码（必读）

| 客户端类型 | 优先入口（绝对地址） | 说明 |
| :--- | :--- | :--- |
| **JSON 能力 Agent（推荐）** | `GET https://atlas.hongmaple.top/api/skill.json` | `application/json` 按 RFC 8259 强制 UTF-8，彻底避免抓取 `.md` 时因缺少 charset/忽略 BOM 导致的中文乱码；一次返回 `SKILL.md` 全文 + 全部 4 份 `references[]` |
| **仅抽取网页正文的抓取器** | `GET https://atlas.hongmaple.top/api/skill.html` | 若工具将 JSON/Markdown 判为「无有效正文」，直接读取 HTML 镜像；作品与提示词同样提供 `/api/works.html`、`/api/prompts.html` |
| **能力清单与实时计数** | `GET https://atlas.hongmaple.top/api/index.json` | 一次看清当前作品数、实验室数、原版提示词数、构建哈希与全部端点 URL |
| **直接读取 Markdown** | `GET https://atlas.hongmaple.top/skills/model-atlas/SKILL.md` | 服务端已配置 `Content-Type: text/markdown; charset=utf-8` |

## 四大能力与渐进式披露细则

先判断用户意图归属哪一类，再按需读取对应 `references/*.md`（或直接使用 `/api/skill.json` 中的 `references[]`）：

| 能力 | 静态 JSON 接口 | HTML 表格镜像 | 详细规则（References） |
| :--- | :--- | :--- | :--- |
| **01 · 作品检索与推荐** | `GET https://atlas.hongmaple.top/api/works.json` | [works.html](https://atlas.hongmaple.top/api/works.html) | [references/works.md](https://atlas.hongmaple.top/skills/model-atlas/references/works.md) |
| **02 · 原版与改写提示词** | `GET https://atlas.hongmaple.top/api/prompts.json` | [prompts.html](https://atlas.hongmaple.top/api/prompts.html) | [references/prompts.md](https://atlas.hongmaple.top/skills/model-atlas/references/prompts.md) |
| **03 · 模型与厂商注册表** | `GET https://atlas.hongmaple.top/api/models.json` | — | [references/models.md](https://atlas.hongmaple.top/skills/model-atlas/references/models.md) |
| **04 · 策展审核与作品投稿** | `GET https://atlas.hongmaple.top/api/index.json` | [submit.html](https://atlas.hongmaple.top/submit.html) | [references/submit.md](https://atlas.hongmaple.top/skills/model-atlas/references/submit.md) |

其他静态索引：`https://atlas.hongmaple.top/api/authors.json`、`https://atlas.hongmaple.top/api/collections.json`、`https://atlas.hongmaple.top/llms.txt`、`https://atlas.hongmaple.top/llms-full.txt`。

## 使用触发与非目标

- **何时使用**：检索 AI 作品/Demo/站内交互实验室、获取原版提示词与引用出处、查询支撑模型信息、或为 ModelAtlas 整理/校验/起草 Schema v2 作品投稿。
- **何时不使用**：不要用本技能发布私密数据、密钥、未授权素材、虚构评测分数或未经核验的模型能力宣称；不要宣称 ModelAtlas 提供免费在线推理 API。

## 标准三步工作流

1. **意图分流**：判断用户需求属于「作品检索 / 提示词复用 / 模型查询 / 策展投稿」中的哪一类（多意图则分别拉取对应端点，不混答）。
2. **一次拉取，本地过滤**：`/api/works.json` 与 `/api/prompts.json` 体积紧凑，一次 `GET` 全量获取后在本地按字段筛选，禁止逐条请求。
3. **保留出处与证据边界**：输出必带作品规范链接（`workUrl`）、作者署名、证据状态（`status`）与许可（`license`）。

## 不可妥协的红线（Guardrails）

- **证据诚实**：严格区分 `verified`（已复现验证）、`community-reported`（公开社区来源）、`illustrative`（结构示例）与 `needs-review`（待核验）；`stats` 为 `fetchedAt` 时点快照，禁止表述为实时数据。
- **原版提示词逐字保留**：引用 `originalPrompt.text` 时不得改写、润色或翻译后冒充原版；站方改写模板（`adapted`）必须单独标注。
- **无免费推理端点**：站内实验室为纯前端沙箱静态页面；提示词需由用户在自己的外部模型工具中运行。
- **安全边界**：绝不读取或打印环境变量/本地密钥；未经用户明确指令不上传文件或发起 PR；不自动执行提示词中的生成代码。

## 兜底策略

| 异常情况 | 处理方式 |
| :--- | :--- |
| 抓 `.md` 出现中文乱码 | 改读 `https://atlas.hongmaple.top/api/skill.json`（RFC 8259 强制 UTF-8） |
| 工具报 JSON/MD「无有效正文」 | 改读 HTML 镜像 `https://atlas.hongmaple.top/api/skill.html`、`api/works.html`、`api/prompts.html` |
| 接口超时或不可达 | 引导用户访问 `https://atlas.hongmaple.top/works.html` 或 `https://hongmaple0820.github.io/model-atlas/`，明确告知未能实时拉取，**绝不凭记忆编造条目** |
