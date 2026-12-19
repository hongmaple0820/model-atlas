// Site Bulletin & Release Announcements (drives top rotating notice bar & /news.html)
window.MODELATLAS_NEWS = [
  {
    id: 'edition-5-launch',
    type: 'pinned',
    date: '2026-12-19',
    title: {
      zh: 'Edition 5 上线：真图封面、作品/提示词合一、模型对照墙、鸿枫生态与关于我们',
      en: 'Edition 5 Live: Real Covers, Unified Works+Prompts, Model Showdown, Ecosystem & About'
    },
    body: {
      zh: '全面对标 AI GAME VAULT 升级产品闭环：① 取消割裂的独立提示词页，提示词筛选与「一键复制提示词」直接融入作品库卡片；② 重写「模型对照」页，按模型直接逛代表作并横向对照；③ 批量补齐站内实验室、B站、YouTube、HF Spaces 与官网实景封面；④ 新增「生态与资源」「关于我们与免责声明」及公告中心。',
      en: 'Full product loop upgrade: unified prompts directly into the Works Library with one-click copy on cards, rebuilt Models into a visual per-model showcase & category showdown, fetched real local cover images across labs/videos/Spaces, and launched Ecosystem & Resources, About/Disclaimer, and this Bulletin.'
    },
    cta: { href: 'works.html', label: { zh: '逛新版作品库', en: 'Explore Works' } }
  },
  {
    id: 'unified-agent-skill',
    type: 'update',
    date: '2026-12-19',
    title: {
      zh: '标准 Agent 技能升级：单一 model-atlas 技能包 + 一键复制接入提示词',
      en: 'Standardized Agent Skill: Single model-atlas Pack + One-Click Install Prompt'
    },
    body: {
      zh: '已合并旧版 modelatlas-curator 至 model-atlas 的 references/submit.md 消除双技能歧义。打开「Agent 技能」页即可一键复制双语接入提示词发给任意对话 Agent，或用 npx skills add 一行安装，零 API Key、CORS 全开。',
      en: 'Consolidated legacy modelatlas-curator into references/submit.md. Visit Agent Skill to copy a ready-to-paste bilingual install prompt for any chat Agent or install via npx skills add — zero API keys, CORS *.'
    },
    cta: { href: 'agents.html', label: { zh: '打开 Agent 接入页', en: 'Open Agent Skill Hub' } }
  },
  {
    id: 'interactive-labs-wave',
    type: 'new',
    date: '2026-12-19',
    title: {
      zh: '新增 3 个站内离线可玩交互实验室（提示词解剖台 / 流场版画 / MoE 显存预算）',
      en: '3 New Offline Hosted Interactive Labs (Prompt Studio / Flow Field / MoE VRAM)'
    },
    body: {
      zh: '全部纯静态、零外链、沙箱隔离运行：提示词六段式结构拆解与 Token 实时估算、60fps 噪声流场版画 PNG 导出、以及稠密/稀疏 MoE 模型 4K–2M 上下文显存与单卡可运行性估算器。',
      en: 'Zero external scripts, running in an isolated sandbox: 6-block Prompt Anatomy Studio, 60fps Flow Field Atelier with PNG export, and Dense/Sparse MoE VRAM & Context Budget Visualizer.'
    },
    cta: { href: 'works.html?mode=hosted-static', label: { zh: '立即进放映厅体验', en: 'Play Hosted Labs' } }
  },
  {
    id: 'ecosystem-matrix',
    type: 'new',
    date: '2026-12-19',
    title: {
      zh: '鸿枫生态矩阵与免费创作资源库上线：SCALE OS / Memloom / AI Game Vault 一站直达',
      en: 'Hongmaple Ecosystem & Free Creator Depot Live: SCALE OS, Memloom & AI Game Vault'
    },
    body: {
      zh: '集中收录工作流配置、分层记忆 OS、桌面插件包、同系 AI 在线应用以及 10 个精选免费创作/模型/素材站，每条均明确标注许可类型（CC0 / MIT / 平台条款）。',
      en: 'Browse Hongmaple’s workflow, memory, plugin and AI app ecosystem alongside 10 vetted free creation & model resource sites with clear license badges.'
    },
    cta: { href: 'ecosystem.html', label: { zh: '查看生态与资源', en: 'Browse Ecosystem' } }
  },
  {
    id: 'open-submission',
    type: 'pinned',
    date: '2026-12-18',
    title: {
      zh: '长期免费收录 AI 作品与原版提示词，欢迎投稿或联系作者加入交流群',
      en: 'Free Open Submissions for AI Works & Verbatim Prompts'
    },
    body: {
      zh: '只要作品有公开演示地址、可玩 Demo 或逐字原版提示词，均免费收录并完整保留原作者署名与出处。可通过站内投稿向导、GitHub Issue、邮件或 QQ 群（628043364）提交。',
      en: 'Submit any public AI demo, playable lab, video showcase or verbatim original prompt for free — full creator attribution preserved. Use the on-site wizard, GitHub Issue or email.'
    },
    cta: { href: 'about.html', label: { zh: '查看投稿与联系方式', en: 'Submission & Contact' } }
  }
];
