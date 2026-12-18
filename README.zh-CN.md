# <img src="assets/brand/model-atlas-mark.svg" width="36" alt="ModelAtlas logo" align="center"> ModelAtlas / 模型图鉴

[English](README.md) · [简体中文](README.zh-CN.md)

> **发现 AI 作品 · 直接体验 · 带走原版提示词**
> Discover AI Works. Play them here. Take the original prompt.

ModelAtlas 是一个 **AI 作品盒子**。每条记录都是一件 **作品（work）**，可以同时携带：站内托管的静态 Demo、作者独立部署的网站、视频平台演示（B站 / 抖音 / X / YouTube / Vimeo）、图片画廊、逐字保留的作者原版提示词、明确标注的站方改编提示词、创作者署名、项目链接与源码。模型与工作流是作品的支撑背景，而不是首页主角。

## 盒子里有什么

- **发现首页**：搜索优先、编辑精选、人工合集、真实计数（不造假）。
- **作品库**：按形态 / 平台 / 分类 / 提示词 / 源码分面筛选，状态写入 URL，可分享、可后退，⌘K 命令面板。
- **作品详情**：体验主按钮、放映厅、图集灯箱、原版提示词（逐字 + 复制 + 出处引用）、改编提示词（明确分区 + 本地变量替换）、创作者/署名/证据/版本面板、相关作品。
- **放映厅**：站内静态 Demo 在沙箱 iframe 中运行，带加载/慢载/兜底状态；视频平台为点击后再载入的 facade（仅 YouTube nocookie / B站 / Vimeo）；其它一律新标签打开原站。
- **我的盒子**：本地收藏、最近浏览、可分享收藏单链接（`box.html?ids=`）、JSON 导出、二次确认清空；只存在本机，不上传。
- **提示词库 / 作者目录 / 投稿向导**：`prompts.html`、`creators.html`、`submit.html`（本地校验，生成条目草稿与 Markdown，跳转 GitHub Issue；页面本身不发布任何内容）。
- **模型索引**：带复核日期与官方来源的支撑资料，导航降级为二级。
- **设计系统**：亮色画廊 / 暗色放映厅双主题，纯系统字体；首页首次访问的开机动画（可跳过、≤900ms、减少动效时禁用）；骨架屏、进入动效、移动端底栏、详情页吸底操作条。
- **静态生成**：零依赖 Node 构建，生成每件作品的静态壳页（OG/JSON-LD/canonical）、sitemap、robots、JSON Feed + RSS、llms.txt、manifest 与带版本号的 Service Worker。

## 快速开始

```bash
# 无需 npm install（零依赖，Node 22+）
node scripts/serve.mjs docs        # 预览源码站，http://127.0.0.1:4173/
npm run check                      # 校验 + 单元测试 + 构建 + dist 链接检查
npm run dev                        # 构建并预览 dist（:4174），改动 docs 自动重建
npm run build                      # 生成部署产物 dist/
```

直接打开 `http://127.0.0.1:4173/` 查看源码站（作品链接为 `item.html?id=`）；或 `npm run dev` 查看生成站（`work/<id>/` 漂亮链接、PWA、feed）。

## 仓库结构

```text
docs/                     源站（开发时可直接服务）
  index.html works.html prompts.html creators.html box.html
  item.html play.html author.html submit.html 404.html
  model-database.html model.html models.html  支撑用的模型索引
  assets/css/             tokens.css + atlas.css 设计系统
  assets/js/core|data|features|components|pages   原生 ES 模块
  data/catalog.js         唯一事实源：作品 + 作者
  data/collections.js     人工精选合集（作品 ID）
  data/models.js | providers.js   支撑模型登记表
  demos/<category>/<slug>/  站内托管静态 Demo
scripts/                  validate / build / check-dist / serve / dev / new-work
tests/                    node:test 单元测试
catalog/ skills/          既有内容目录与可迁移 Agent Skills
dist/                     生成的部署产物（已 git 忽略）
```

## 原则

1. **作品优先**：每个界面决策都从 发现 → 体验 → 复用 出发。
2. **证据优先**：已验证 / 社区来源 / 示例内容 / 待核验 严格区分；不编造输出、计数或人气。
3. **原版提示词逐字保留**：保留原文与语言；改编版单独标注，绝不冒充原版。
4. **署名不可转移**：创作者、提交者、上游来源、核验者保持独立；联系方式须经同意。
5. **静态优先、默认安全**：无后端、无 API Key；站内 Demo 沙箱运行；不强行 iframe 外部网站；只接受 https 链接。
6. **尊重分享**：遵守许可与素材版权；绝不提交密钥或隐私数据。

贡献规则见 [AGENT.md](AGENT.md)，作品数据规范见 [docs/SHOWCASE_SCHEMA.md](docs/SHOWCASE_SCHEMA.md)，设计系统与架构契约见 [docs/DESIGN.md](docs/DESIGN.md) 与 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)，发布方式见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## 许可

仓库许可与第三方素材条款见 [LICENSE](LICENSE)。单件作品、提示词与媒体可能有各自条款，复用前请查看条目元数据。

---

由 [hongmaple](https://github.com/hongmaple0820) 用好奇心构建。如果 ModelAtlas 对你有帮助，欢迎 ⭐ 仓库并贡献一件可复现的作品。
