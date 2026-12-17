# Contributing to ModelAtlas / 贡献指南

[简体中文](#简体中文) · [English](#english)

## 简体中文

欢迎贡献模型案例、提示词、工作流、Agent Skills、修复和网站改进。

### 贡献原则
- 分享可复现经验，不夸大效果，不伪造测试。
- 标注模型、版本、参数、日期、输入、输出来源和限制。
- 确认你有权分享所提交的文本、图片、数据和结果。
- 不提交 API Key、账号信息、私人对话或未经授权的素材。
- 新内容优先使用仓库模板，并通过内容校验。

### 内容入口
- 模型案例：`catalog/demos/<category>/<slug>/`
- 提示词：`catalog/prompts/<category>/<slug>/`
- 工作流：`catalog/workflows/<category>/<slug>/`
- Agent Skill：`skills/<skill-name>/SKILL.md`

### 作者署名与内容来源
- 原作者与提交者必须分开记录；共同作者、整理者、验证者和上游来源按实际角色标注。
- 作者主页、GitHub、公开联系入口均为选填；仅在本人明确同意公开时展示，禁止推断或公开私人邮箱、电话及账号信息。
- 明确标注原创、改编或整理，并填写内容许可证；改编内容同时保留原作者署名。

### 提交流程
1. Fork 仓库并创建分支。
2. 复制对应模板，填写完整元数据。
3. 将预览图放入该条目的 `assets/`，注明来源和授权。
4. 本地检查链接、文件名、元数据与内容。
5. 提交 PR，说明验证环境、复现步骤和已知限制。

### 证据状态
- `verified`：维护者或贡献者按文档步骤实际运行并记录环境。
- `community-reported`：来自社区反馈，尚未由维护者独立复核。
- `illustrative`：示意内容，不代表真实模型运行结果。
- `needs-review`：信息不完整或等待复核。

### 命名规范
使用小写 kebab-case；目录名应短、稳定、可读。不要用模型临时版本号作为唯一目录标识。

## English

Contributions of reproducible demos, prompts, workflows, agent skills, fixes, and website improvements are welcome.

### Principles
- Share reproducible work; do not exaggerate or fabricate results.
- Record model/provider/version, settings, date, inputs, output provenance, and limitations.
- Only submit content and assets you have the right to share.
- Never commit API keys, account data, private conversations, or unauthorized assets.
- Use the templates and pass the content checks.

### Locations
- Demos: `catalog/demos/<category>/<slug>/`
- Prompts: `catalog/prompts/<category>/<slug>/`
- Workflows: `catalog/workflows/<category>/<slug>/`
- Agent skills: `skills/<skill-name>/SKILL.md`

### Creator attribution
Credit original creators separately from submitters. Identify co-authors, curators, verifiers, and upstream sources by role. Public profile/contact links are optional and require explicit consent. Never infer or expose private contact details. Declare original/adapted/curated status and the content license.

### Pull request checklist
Describe what is added, how it was tested, exact reproduction steps, asset attribution/license, and known limitations. Use lowercase kebab-case names and keep metadata complete.
