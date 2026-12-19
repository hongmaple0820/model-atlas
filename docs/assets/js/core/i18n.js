import { store } from './store.js';
import { STATUSES, MODES, PLATFORMS, CATEGORIES } from './constants.js';

const zh = {
  brand: 'ModelAtlas', tagline: 'AI 作品盒子',
  skipToContent: '跳到主内容', primaryNav: '主导航', mobileNav: '快捷导航',
  discover: '发现', works: '作品库', prompts: '提示词', creators: '作者', models: '模型对照', ecosystem: '生态资源', about: '关于我们', news: '公告中心', box: '我的盒子', submit: '投稿', search: '搜索',
  theme: '切换主题', themeLight: '亮色画廊', themeDark: '暗色放映厅', themeSystem: '跟随系统', language: '切换语言', menu: '菜单',
  close: '关闭', back: '返回', copy: '复制', copied: '已复制', copyFailed: '复制失败，请手动选择文本。',
  viewAll: '查看全部', viewDetail: '查看作品', open: '打开', openNewTab: '在新标签页打开',
  share: '分享', shared: '链接已复制', favorite: '收藏', unfavorite: '取消收藏', favorited: '已收藏',
  reset: '重置', clear: '清除', apply: '应用', loading: '正在载入…', loadMore: '加载更多',
  errorTitle: '出了点问题', errorBody: '页面没能完整加载，请重试。', retry: '重试',
  home: '首页', footerLine: '发现 AI 作品 · 直接体验 · 带走原版提示词与来源。',
  footerRights: 'ModelAtlas · 证据优先，不编造数据。', footerExplore: '探索', footerAbout: '关于',
  github: 'GitHub', submitCta: '提交作品', localOnly: '收藏与浏览记录只保存在此设备，不会同步到云端。',
  heroKicker: 'AI 作品盒子 / DISCOVER · PLAY · REUSE',
  heroTitle1: '发现 AI 作品，', heroTitle2: '直接玩，带走原版提示词。',
  heroLede: '站内可玩的静态 Demo、作者部署的网站、B站 / 抖音 / X / YouTube 的演示案例，以及作者、源码与原版提示词 —— 都在一个盒子里。',
  searchPlaceholder: '搜索作品、提示词、作者、平台…（⌘K）', searchButton: '搜索', searchOpen: '打开搜索',
  quickLabel: '快速开始', quickPlayable: '站内可玩', quickVideos: '视频演示', quickPrompts: '原版提示词', quickSources: '有源码', quickRandom: '手气不错',
  statsWorks: '收录作品', statsPlayable: '站内可玩', statsPrompts: '原版提示词', statsCreators: '创作者',
  editorialEyebrow: '编辑精选', editorialTitle: '先从这里开始逛', editorialCopy: '由编辑人工挑选，不按播放量或虚构热度排序。',
  latestEyebrow: '最近更新', latestTitle: '新收录的作品',
  playableEyebrow: '站内可玩', playableTitle: '点开就能体验', playableCopy: 'HTML / CSS / JS 静态 Demo，在隔离沙箱中打开，不注入主站 DOM。',
  videosEyebrow: '视频与案例', videosTitle: '看看别人怎么做', videosCopy: '视频平台演示点击后再加载播放器，首屏不发起第三方请求。',
  promptsEyebrow: '原版提示词', promptsTitle: '拿走作者的原始方法', promptsCopy: '逐字保留作者原文与出处；改写版会单独标注，不冒充原版。',
  creatorsEyebrow: '创作者', creatorsTitle: '顺着作者继续逛',
  submitEyebrow: '投稿', submitTitle: '把你的发现带进盒子', submitCopy: '提交可玩的 Demo、外部演示、原版提示词、作者主页、官网与源码。我们保留原始出处与署名。',
  worksTitle: '作品库', worksLede: '按交付形态、平台、分类与内容线索筛选。所有计数都来自真实收录数据。',
  promptsTitle: '提示词库', promptsLede: '这里只展示带有原版提示词或站方提示词的作品。原版与改编严格分开。',
  filterMode: '形态', filterPlatform: '平台', filterCategory: '分类', filterModel: '模型', filterPrompt: '提示词', filterSource: '源码', filterSort: '排序', filterAll: '全部',
  hasOriginalPrompt: '有原版提示词', hasAnyPrompt: '有提示词', hasSource: '有源码链接',
  resultsCount: '{n} 件作品', activeFilters: '当前筛选', clearFilters: '清除筛选',
  emptyTitle: '没有匹配的作品', emptyBody: '换个关键词或重置筛选；如果你知道值得收录的作品，欢迎提交。', emptyAction: '提交作品',
  boxTitle: '我的盒子', boxLede: '收藏和最近体验过的作品都在这里。数据只存在这台设备上。',
  boxFavorites: '我的收藏', boxFavoritesEmpty: '还没有收藏。在作品卡或详情页点一下爱心试试。', boxRecent: '最近看过', boxRecentEmpty: '你还没有浏览过作品。',
  boxShare: '分享收藏单', boxShareCopy: '这个链接会把你的收藏清单带给别人（只含作品 ID，不含本地记录）。', boxShareDone: '收藏单链接已复制',
  boxExport: '导出 JSON', boxExportDone: '已复制收藏数据', boxClear: '清空我的盒子', boxClearDone: '已清空', boxGoWorks: '去逛作品库',
  itemBadgeWork: '作品', backToWorks: '返回作品库',
  experienceTitle: '体验这个作品', startExperience: '立即体验', playHosted: '进入放映厅', openExternal: '打开外部网站', viewVideo: '观看演示视频', viewGallery: '查看图片画廊', viewEmbed: '载入互动内容',
  experienceHostedNote: '站内静态 Demo，在隔离沙箱中运行。', experienceExternalNote: '该作品由作者独立部署，将在新标签页打开原站。', experienceVideoNote: '视频演示来自原发布平台，点击后才会载入播放器。', experienceGalleryNote: '图片来自作者公开的演示素材。',
  noExperience: '暂未提供可用的体验地址。作品仍可被检索，体验入口待补充。',
  galleryTitle: '演示图集', galleryOpen: '放大查看',
  originalPromptEyebrow: '作者原版提示词', originalPromptTitle: '原版提示词', originalPromptNote: '逐字保留原文、换行与措辞。复制引用会附带出处与署名。',
  copyOriginal: '复制原版提示词', copyCitation: '复制来源引用', promptUnavailable: '本作品暂未收录作者原版提示词，本页不会代写或补全。', promptLanguage: '原文语言', promptAttribution: '来源方式', citationCopied: '出处引用已复制',
  derivativeEyebrow: '站方 / 改编提示词', derivativeTitle: '可改写的提示词', derivativeNote: '以下内容与作者原版提示词分开标注，属于站方整理或改编版本。',
  variablesTitle: '填写变量', variablesCopy: '在本地替换占位符，生成你的版本；不会上传任何内容。', copyDerivative: '复制改写结果',
  linksTitle: '项目与作者链接', linksCopy: '直达原始来源，不经过二次搬运。',
  creatorTitle: '创作者', creatorEyebrow: 'CREATOR', creatorWebsite: '作者官网', creatorProfile: '作者主页', contributors: '共同贡献者',
  attributionTitle: '署名与来源', workType: '内容关系', submittedBy: '提交者', license: '内容许可', upstreamSource: '上游来源',
  workTypeOriginal: '原创', workTypeAdapted: '改编', workTypeCurated: '策展收录',
  evidenceTitle: '证据与核验', evidenceCopy: '状态说明：已核验 = 有可独立复现的细节；社区来源 = 来自公开来源但未独立复现；示例内容 = 仅用于展示结构；待核验 = 需要复核。',
  versionHistory: '版本记录', lastUpdated: '最近更新', modelContext: '相关模型与工具', relatedTitle: '相关作品',
  shareWork: '分享作品', linkCopied: '作品链接已复制', sourceMissing: '暂无公开来源',
  notFoundTitle: '这个作品不在盒子里', notFoundBody: '链接可能已更新，或作品尚未收录。你可以搜索、回到首页，或者随手逛逛。', goHome: '回到首页', goRandom: '随机逛逛',
  allWorks: '全部作品',
  theaterTitle: '放映厅', backToWork: '返回作品', fullscreen: '全屏', exitFullscreen: '退出全屏', loadingDemo: '正在载入作品…', loadingDemoHint: '首次打开可能需要几秒。', slowDemo: '载入比预期慢，你可以继续等待，或在新标签页打开。', loadFailed: '作品载入失败', openInNewTab: '在新标签页打开', openOriginal: '打开原始页面',
  videoFacadeNote: '点击后才会从视频平台载入播放器，避免首屏追踪与额外流量。', clickToPlay: '点击播放', platformNoEmbed: '该平台暂不支持免脚本嵌入播放，请前往原站观看。', externalLaunchTitle: '即将前往原站', externalLaunchBody: '这个作品由作者或平台独立托管。点击按钮在新标签页打开原始体验。',
  playerNotEmbeddable: '未提供可嵌入的互动地址', sandboxNote: '沙箱运行 · 不共享本页数据',
  creatorsTitle: '创作者目录', creatorsLede: '按作者浏览作品。只展示公开署名信息；联系方式仅在作者同意时出现。', creatorsEmpty: '暂无创作者资料。', worksBy: '{n} 件作品', worksByAuthor: '作者作品',
  authorNotFound: '未找到这位创作者', authorNotFoundBody: '作者资料可能已移动。可以先看看全部创作者或作品库。',
  submitTitle: '投稿向导', submitLede: '填写作品信息，即时校验后生成可粘贴到 GitHub Issue 的 Markdown 与条目草稿。本页不会上传或发布任何内容。',
  submitSectionBasics: '01 / 基本信息', submitSectionExperience: '02 / 体验方式', submitSectionAttribution: '03 / 作者与来源', submitSectionPrompt: '04 / 提示词（可选）',
  fieldId: '作品 ID（kebab-case）', fieldTitle: '标题（英文）', fieldTitleZh: '标题（中文）', fieldSummary: '简介（英文）', fieldSummaryZh: '简介（中文）',
  fieldCategory: '分类', fieldTags: '标签（逗号分隔）', fieldMode: '体验形态', fieldPlatform: '平台', fieldDemoUrl: '体验地址（https）', fieldHostedPath: '站内路径（hosted-static 必填，如 demos/lab/foo/）',
  fieldAuthorName: '作者名称', fieldAuthorId: '作者 ID（kebab-case）', fieldSource: '作品来源 URL（https）', fieldLicense: '内容许可', fieldOriginalPost: '原始发布 URL', fieldSourceCode: '源码 URL', fieldCreatorWebsite: '作者官网 URL',
  fieldOriginalPrompt: '原版提示词原文（逐字）', fieldPromptLanguage: '提示词语言（如 zh / en）', fieldPromptAttribution: '提示词来源方式',
  attrCreatorSupplied: '作者提供', attrSourceQuoted: '公开原帖逐字摘录', attrCommunity: '社区提交',
  generateEntry: '生成条目草稿', validationTitle: '校验结果', validationOk: '字段校验通过，可以复制草稿。', validationFailed: '还有字段需要修正：',
  outputTitle: '生成结果', copySnippet: '复制条目草稿', copyMarkdown: '复制 Markdown', snippetCopied: '已复制条目草稿', markdownCopied: '已复制 Markdown',
  openIssue: '打开 GitHub 投稿表单 ↗', issueHint: '打开表单后粘贴 Markdown，再提交审核。收录前不会出现在站点上。',
  requiredMissing: '必填项', invalidId: 'ID 只能使用小写字母、数字与连字符', invalidUrl: '必须以 https:// 开头', platformMismatch: '平台与链接域名不一致', hostedRequired: 'hosted-static 需要站内路径',
  modelsTitle: '模型索引', modelsLede: '作品背后的制作工具。模型索引是作品的支撑资料，不是首页主角。',
  modelProvider: '厂商', modelSearchPlaceholder: '搜索模型名称、API ID、能力…', modelAllProviders: '所有厂商', modelAllModalities: '所有模态', modelAllAccess: '所有访问方式', modelAllCapabilities: '所有能力', modelInput: '输入', modelOutput: '输出', modelAccess: '访问方式', modelLifecycle: '生命周期', modelReviewed: '复核于', modelOfficial: '官方来源', modelCompare: '加入对比', modelCompareTitle: '模型对比', modelCompareHint: '最多选择 4 个模型', modelRemove: '移除', modelNoResults: '没有匹配的模型记录。可以调整筛选条件。', modelCopyId: '复制模型 ID', modelDetail: '模型详情', backToModels: '返回模型索引', modelSourceType: '来源类型', modelContextLink: '查看模型索引',
  statusVerifiedNote: '已验证',
  bootLoading: '正在打开作品盒子',
  toastFavAdded: '已加入我的盒子', toastFavRemoved: '已从我的盒子移除',
  surpriseTitle: '手气不错', surpriseDesc: '随机打开一件收录作品。',
  footerModelsNote: '模型索引仅作为作品的制作背景与复现参考。',
  githubLink: '在 GitHub 上查看', submitRulesTitle: '投稿前请确认', submitRules: '① 来源公开可访问；② 原版提示词逐字摘录并标注出处；③ 不提交私密数据、密钥或未授权素材；④ 站内 Demo 必须是纯静态文件。',
  creatorsWorks: '作品', authorsCount: '{n} 位创作者',
  toTop: '回到顶部', toBottom: '直达底部', railPrev: '上一屏', railNext: '下一屏',
  modelsRailEyebrow: '按模型找作品', modelsRailTitle: '你正在用哪个模型？', modelsRailCopy: '从模型出发，直接看它被用来做过什么。',
  statsTitle: '热度数据', statsNote: '数字来自公开接口的抓取时点，并非实时数据。', statsViews: '播放', statsLikes: '点赞', statsComments: '评论', statsDanmaku: '弹幕', statsSource: '数据来源', statsFetchedAt: '抓取日期',
  agents: 'Agent 技能', agentsTitle: 'Agent 接入与标准 Skill', agentsLede: '遵循 agentskills.io 规范的单一技能包（model-atlas）：一键复制接入提示词发给任意对话 Agent，或用一条 CLI 命令安装到本地 IDE。零 API Key、CORS 全开。',
  skillCopyPrompt: '复制 Agent 接入提示词', skillPromptCopied: '接入提示词已复制 — 直接粘贴发给你的 AI Agent', skillCopyCli: '复制 CLI 安装命令', skillCopySample: '复制示例问法',
  quickPeek: '快速预览', quickPeekHint: '不离开当前位置，直接查看提示词、体验与来源',
  sharePoster: '典藏分享卡', posterTitle: '生成典藏分享卡', posterSubtitle: 'Edition 4 印刷级画报 · 附带可扫二维码 · 本地 Canvas 渲染不上传',
  posterDownloadPng: '下载 PNG', posterDownloadWebp: '下载 WebP', posterCopyImg: '复制图片', posterCopyLink: '复制直链',
  posterCopiedImg: '海报图片已复制到剪贴板', posterScanHint: '扫码直达 ModelAtlas 作品页',
  forYouTitle: '猜你想看', forYouCopy: '基于本机浏览与收藏偏好实时计算，零云端追踪。',
  viewGrid: '画廊视图', viewList: '目录索引',
  dispatchBadge: 'EDITION 4', dispatchText: '升级 BM25F+CJK 毫秒检索、典藏二维码分享卡、快速预览抽屉与免费 Agent 静态 API。', dispatchLink: '查看 Agent API ↗',
  promptStats: '{chars} 字符 · 约 {tokens} Tokens · {lines} 行',
  launchInTitle: '复制并前往外部工具运行', launchInNote: '点击会将提示词复制到剪贴板并打开对应工具官网（本站不提供免费推理接口，也不需要 API Key）。',
  launchCopied: '已复制提示词，正在打开 {tool}…',
  cmdActions: '快捷命令', cmdRecent: '最近搜索', cmdToggleTheme: '切换明暗主题', cmdToggleLang: '切换中/英文', cmdRandomWork: '随机打开一件作品', cmdOpenAgents: '打开 Agent API 接入中心',
  kbdHint: '快捷键：J/K 切换卡片 · Space 快速预览 · ⌘K 搜索 · Home/End 顶底直达',
  apiCopyUrl: '复制地址', apiCopyCurl: '复制 curl', apiPreview: '实时预览', apiLoading: '正在加载 JSON…',
  copyPromptQuick: '复制提示词',
  noticeAll: '全部公告', noticeClose: '收起公告条',
  ecoTitle: '鸿枫生态与 AI 资源库', ecoLede: '工作流、记忆系统、桌面插件、同系 AI 应用，以及精选免费开源创作资源站——一站直达。',
  aboutTitle: '关于我们与免责声明', aboutLede: '关于 ModelAtlas、免费投稿指南、作者鸿枫全渠道联系、赞赏社群与版权声明。',
  newsTitle: '公告中心', newsLede: '版本更新、收录上新、生态动态与投稿引导。常驻公告置顶显示。',
  modelsShowdownTitle: '模型对照实验室', modelsShowdownLede: '按模型直接看真实代表作，并在同一创作领域里横向对照各路模型的表现；底部附带支撑模型参数索引与 WaytoAGI 模型档案。'
};

const en = {
  brand: 'ModelAtlas', tagline: 'AI work box',
  skipToContent: 'Skip to main content', primaryNav: 'Primary navigation', mobileNav: 'Quick navigation',
  discover: 'Discover', works: 'Works', prompts: 'Prompts', creators: 'Creators', models: 'Models', ecosystem: 'Ecosystem', about: 'About', news: 'Bulletin', box: 'My box', submit: 'Submit', search: 'Search',
  theme: 'Toggle theme', themeLight: 'Light gallery', themeDark: 'Dark theater', themeSystem: 'System', language: 'Switch language', menu: 'Menu',
  close: 'Close', back: 'Back', copy: 'Copy', copied: 'Copied', copyFailed: 'Copy failed — select the text manually.',
  viewAll: 'View all', viewDetail: 'View work', open: 'Open', openNewTab: 'Open in new tab',
  share: 'Share', shared: 'Link copied', favorite: 'Save', unfavorite: 'Remove from box', favorited: 'Saved',
  reset: 'Reset', clear: 'Clear', apply: 'Apply', loading: 'Loading…', loadMore: 'Load more',
  errorTitle: 'Something went wrong', errorBody: 'This page could not finish loading. Please retry.', retry: 'Retry',
  home: 'Home', footerLine: 'Discover AI works · Play them here · Take the original prompt and sources with you.',
  footerRights: 'ModelAtlas · Evidence first. No fabricated data.', footerExplore: 'Explore', footerAbout: 'About',
  github: 'GitHub', submitCta: 'Submit a work', localOnly: 'Favorites and history stay on this device. Nothing syncs to a server.',
  heroKicker: 'THE AI WORK BOX / DISCOVER · PLAY · REUSE',
  heroTitle1: 'Discover AI works.', heroTitle2: 'Play them. Take the original prompt.',
  heroLede: 'Playable static demos hosted here, creator-deployed sites, video showcases from Bilibili / Douyin / X / YouTube, plus creators, source code and verbatim original prompts — all in one box.',
  searchPlaceholder: 'Search works, prompts, creators, platforms… (⌘K)', searchButton: 'Search', searchOpen: 'Open search',
  quickLabel: 'Quick start', quickPlayable: 'Playable here', quickVideos: 'Video demos', quickPrompts: 'Original prompts', quickSources: 'Has source code', quickRandom: 'Surprise me',
  statsWorks: 'works', statsPlayable: 'playable here', statsPrompts: 'original prompts', statsCreators: 'creators',
  editorialEyebrow: 'EDITOR’S PICKS', editorialTitle: 'Start here', editorialCopy: 'Hand-picked by editors. Not sorted by plays or invented popularity.',
  latestEyebrow: 'LATEST', latestTitle: 'Newly added',
  playableEyebrow: 'PLAYABLE HERE', playableTitle: 'Open and experience', playableCopy: 'Static HTML / CSS / JS demos opened in an isolated sandbox — never injected into this page DOM.',
  videosEyebrow: 'VIDEO & SHOWCASES', videosTitle: 'See how it was made', videosCopy: 'Video players load only after a click, so the first paint makes no third-party requests.',
  promptsEyebrow: 'ORIGINAL PROMPTS', promptsTitle: 'Take the creator’s original method', promptsCopy: 'Creator wording and wording provenance are preserved verbatim. Adaptations are labelled separately.',
  creatorsEyebrow: 'CREATORS', creatorsTitle: 'Follow the makers',
  submitEyebrow: 'SUBMIT', submitTitle: 'Bring your discovery into the box', submitCopy: 'Submit playable demos, external showcases, original prompts, creator profiles, sites and source code. Attribution stays intact.',
  worksTitle: 'Works', worksLede: 'Filter by delivery mode, platform, category and content signals. Every count is computed from real catalog data.',
  promptsTitle: 'Prompts', promptsLede: 'Only works that carry an original or editorial prompt. Original and adapted prompts are strictly separated.',
  filterMode: 'Mode', filterPlatform: 'Platform', filterCategory: 'Category', filterModel: 'Model', filterPrompt: 'Prompt', filterSource: 'Source', filterSort: 'Sort', filterAll: 'All',
  hasOriginalPrompt: 'Original prompt', hasAnyPrompt: 'Any prompt', hasSource: 'Source link',
  resultsCount: '{n} works', activeFilters: 'Active filters', clearFilters: 'Clear filters',
  emptyTitle: 'No matching works', emptyBody: 'Try another query or reset the filters. If you know a work that belongs here, submit it.', emptyAction: 'Submit a work',
  boxTitle: 'My box', boxLede: 'Saved works and recently visited works live here. Data stays on this device only.',
  boxFavorites: 'Saved', boxFavoritesEmpty: 'No favorites yet. Tap the heart on a card or detail page.', boxRecent: 'Recently viewed', boxRecentEmpty: 'You have not viewed any work yet.',
  boxShare: 'Share this list', boxShareCopy: 'This link carries your saved work IDs to others. Local history stays private.', boxShareDone: 'List link copied',
  boxExport: 'Export JSON', boxExportDone: 'Saved data copied', boxClear: 'Clear my box', boxClearDone: 'Cleared', boxGoWorks: 'Browse works',
  itemBadgeWork: 'Work', backToWorks: 'Back to works',
  experienceTitle: 'Experience this work', startExperience: 'Start experience', playHosted: 'Open theater', openExternal: 'Open external site', viewVideo: 'Watch showcase', viewGallery: 'View gallery', viewEmbed: 'Load interactive embed',
  experienceHostedNote: 'Static demo hosted here, running in an isolated sandbox.', experienceExternalNote: 'Independently deployed by its creator. Opens in a new tab on the original site.', experienceVideoNote: 'Showcase from the original platform. The player loads only after a click.', experienceGalleryNote: 'Images published by the creator for this showcase.',
  noExperience: 'No live experience URL has been supplied yet. The work remains discoverable while its experience link is being reviewed.',
  galleryTitle: 'Gallery', galleryOpen: 'Enlarge',
  originalPromptEyebrow: 'ORIGINAL CREATOR PROMPT', originalPromptTitle: 'Original prompt', originalPromptNote: 'Wording, line breaks and language are preserved verbatim. The citation copy includes source and attribution.',
  copyOriginal: 'Copy original prompt', copyCitation: 'Copy citation', promptUnavailable: 'No original creator prompt has been recorded for this work yet. This page will not invent one.', promptLanguage: 'Language', promptAttribution: 'Attribution', citationCopied: 'Citation copied',
  derivativeEyebrow: 'EDITORIAL / ADAPTED PROMPT', derivativeTitle: 'Adaptable prompt', derivativeNote: 'Clearly separated from the creator’s original prompt. Editorial or adapted version by ModelAtlas.',
  variablesTitle: 'Fill the variables', variablesCopy: 'Replace placeholders locally to build your version. Nothing is uploaded.', copyDerivative: 'Copy adapted prompt',
  linksTitle: 'Project & creator links', linksCopy: 'Go straight to the original source.',
  creatorTitle: 'Creator', creatorEyebrow: 'CREATOR', creatorWebsite: 'Creator site', creatorProfile: 'Creator profile', contributors: 'Contributors',
  attributionTitle: 'Attribution', workType: 'Work type', submittedBy: 'Submitted by', license: 'Content license', upstreamSource: 'Upstream source',
  workTypeOriginal: 'Original', workTypeAdapted: 'Adapted', workTypeCurated: 'Curated',
  evidenceTitle: 'Evidence & verification', evidenceCopy: 'Status key: Verified = reproducible details; Community reported = public source, not independently reproduced; Illustrative = format example only; Needs review = awaiting check.',
  versionHistory: 'Version history', lastUpdated: 'Last updated', modelContext: 'Related models & tools', relatedTitle: 'Related works',
  shareWork: 'Share work', linkCopied: 'Work link copied', sourceMissing: 'No public source yet',
  notFoundTitle: 'This work is not in the box', notFoundBody: 'The link may have changed or the work is not catalogued yet. Search, go home, or try a random pick.', goHome: 'Go home', goRandom: 'Surprise me',
  allWorks: 'All works',
  theaterTitle: 'Theater', backToWork: 'Back to work', fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen', loadingDemo: 'Loading this work…', loadingDemoHint: 'First open may take a few seconds.', slowDemo: 'This is taking longer than expected. Keep waiting, or open it in a new tab.', loadFailed: 'The work failed to load', openInNewTab: 'Open in new tab', openOriginal: 'Open original page',
  videoFacadeNote: 'The player loads from the video platform only after you click — no tracking or extra transfer on first paint.', clickToPlay: 'Click to play', platformNoEmbed: 'This platform has no script-free embed player. Watch it on the original site.', externalLaunchTitle: 'Leaving for the original site', externalLaunchBody: 'This work is hosted independently by its creator or platform. The button opens it in a new tab.',
  playerNotEmbeddable: 'No embeddable interactive URL supplied', sandboxNote: 'Sandboxed · no access to this page’s data',
  creatorsTitle: 'Creators', creatorsLede: 'Browse works by maker. Only public attribution appears; contact links require consent.', creatorsEmpty: 'No creator profiles yet.', worksBy: '{n} works', worksByAuthor: 'Works by this creator',
  authorNotFound: 'Creator not found', authorNotFoundBody: 'The profile may have moved. Browse all creators or the works library instead.',
  submitTitle: 'Submit a work', submitLede: 'Fill in the work details, validate locally, and get Markdown plus a catalog entry draft to paste into a GitHub issue. This page uploads or publishes nothing.',
  submitSectionBasics: '01 / Basics', submitSectionExperience: '02 / Experience', submitSectionAttribution: '03 / Creator & sources', submitSectionPrompt: '04 / Prompt (optional)',
  fieldId: 'Work ID (kebab-case)', fieldTitle: 'Title (English)', fieldTitleZh: 'Title (Chinese, optional)', fieldSummary: 'Summary (English)', fieldSummaryZh: 'Summary (Chinese, optional)',
  fieldCategory: 'Category', fieldTags: 'Tags (comma separated)', fieldMode: 'Mode', fieldPlatform: 'Platform', fieldDemoUrl: 'Experience URL (https)', fieldHostedPath: 'Hosted path (required for hosted-static, e.g. demos/lab/foo/)',
  fieldAuthorName: 'Creator name', fieldAuthorId: 'Creator ID (kebab-case)', fieldSource: 'Work source URL (https)', fieldLicense: 'Content license', fieldOriginalPost: 'Original post URL', fieldSourceCode: 'Source code URL', fieldCreatorWebsite: 'Creator website URL',
  fieldOriginalPrompt: 'Original prompt (verbatim)', fieldPromptLanguage: 'Prompt language (e.g. zh / en)', fieldPromptAttribution: 'Prompt attribution',
  attrCreatorSupplied: 'Creator supplied', attrSourceQuoted: 'Quoted verbatim from public post', attrCommunity: 'Community submitted',
  generateEntry: 'Generate entry draft', validationTitle: 'Validation', validationOk: 'Fields validated — copy the draft below.', validationFailed: 'Please fix these fields:',
  outputTitle: 'Output', copySnippet: 'Copy catalog draft', copyMarkdown: 'Copy Markdown', snippetCopied: 'Catalog draft copied', markdownCopied: 'Markdown copied',
  openIssue: 'Open GitHub submission form ↗', issueHint: 'Paste the Markdown in the form and submit for review. Nothing appears on the site before review.',
  requiredMissing: 'Required', invalidId: 'ID must use lowercase letters, digits and hyphens only', invalidUrl: 'Must start with https://', platformMismatch: 'Platform does not match the link domain', hostedRequired: 'hosted-static needs a hosted path',
  modelsTitle: 'Model index', modelsLede: 'The tools behind the works. The model index supports works; it is not the hero of the site.',
  modelProvider: 'Provider', modelSearchPlaceholder: 'Search model name, API ID, capabilities…', modelAllProviders: 'All providers', modelAllModalities: 'All modalities', modelAllAccess: 'All access types', modelAllCapabilities: 'All capabilities', modelInput: 'Input', modelOutput: 'Output', modelAccess: 'Access', modelLifecycle: 'Lifecycle', modelReviewed: 'Reviewed', modelOfficial: 'Official source', modelCompare: 'Add to compare', modelCompareTitle: 'Compare models', modelCompareHint: 'Up to 4 models', modelRemove: 'Remove', modelNoResults: 'No matching model records. Try different filters.', modelCopyId: 'Copy model ID', modelDetail: 'Model detail', backToModels: 'Back to model index', modelSourceType: 'Source type', modelContextLink: 'Open model index',
  statusVerifiedNote: 'Verified',
  bootLoading: 'Opening the work box',
  toastFavAdded: 'Added to My box', toastFavRemoved: 'Removed from My box',
  surpriseTitle: 'Surprise me', surpriseDesc: 'Open a random catalogued work.',
  footerModelsNote: 'The model index exists only as production context and reproducibility support for works.',
  githubLink: 'View on GitHub', submitRulesTitle: 'Before submitting', submitRules: '① Sources must be public; ② quote original prompts verbatim with attribution; ③ no private data, keys or unlicensed assets; ④ hosted demos must be static files only.',
  creatorsWorks: 'works', authorsCount: '{n} creators',
  toTop: 'Back to top', toBottom: 'Jump to bottom', railPrev: 'Previous', railNext: 'Next',
  modelsRailEyebrow: 'BY MODEL', modelsRailTitle: 'Which model do you use?', modelsRailCopy: 'Start from a model and see what people build with it.',
  statsTitle: 'Popularity (dated source)', statsNote: 'Counts are a snapshot from public APIs at fetch time, not live data.', statsViews: 'Views', statsLikes: 'Likes', statsComments: 'Comments', statsDanmaku: 'Danmaku', statsSource: 'Source', statsFetchedAt: 'Fetched',
  agents: 'Agent Skill', agentsTitle: 'Agent Skills & Integration', agentsLede: 'One canonical agentskills.io skill pack (model-atlas): copy a ready-to-paste prompt for any chat Agent or install via one CLI command. Zero API keys, CORS *.',
  skillCopyPrompt: 'Copy Agent install prompt', skillPromptCopied: 'Install prompt copied — paste it straight into your AI Agent', skillCopyCli: 'Copy CLI install command', skillCopySample: 'Copy sample prompt',
  quickPeek: 'Quick peek', quickPeekHint: 'Inspect prompt, preview and links without leaving your scroll position',
  sharePoster: 'Share poster', posterTitle: 'Archival Share Poster', posterSubtitle: 'Edition 4 print-grade card · scannable QR code · rendered locally on Canvas',
  posterDownloadPng: 'Download PNG', posterDownloadWebp: 'Download WebP', posterCopyImg: 'Copy image', posterCopyLink: 'Copy link',
  posterCopiedImg: 'Poster image copied to clipboard', posterScanHint: 'Scan to open on ModelAtlas',
  forYouTitle: 'Picked for your taste', forYouCopy: 'Ranked locally from your on-device visits and saves. Zero tracking.',
  viewGrid: 'Gallery grid', viewList: 'Index ledger',
  dispatchBadge: 'EDITION 4', dispatchText: 'Now with BM25F+CJK instant search, archival QR share posters, quick-peek drawer & open Agent Static API.', dispatchLink: 'Explore Agent API ↗',
  promptStats: '{chars} chars · ~{tokens} tokens · {lines} lines',
  launchInTitle: 'Copy & open in external tool', launchInNote: 'Copies the prompt locally and opens the tool’s official site (no free inference endpoint or API key required).',
  launchCopied: 'Prompt copied — opening {tool}…',
  cmdActions: 'Commands', cmdRecent: 'Recent searches', cmdToggleTheme: 'Toggle light / dark theme', cmdToggleLang: 'Switch language (ZH / EN)', cmdRandomWork: 'Open a random work', cmdOpenAgents: 'Open Agent API Hub',
  kbdHint: 'Keys: J/K step cards · Space quick peek · ⌘K search · Home/End top & bottom',
  apiCopyUrl: 'Copy URL', apiCopyCurl: 'Copy curl', apiPreview: 'Live preview', apiLoading: 'Loading JSON…',
  copyPromptQuick: 'Copy prompt',
  noticeAll: 'All notices', noticeClose: 'Dismiss notice',
  ecoTitle: 'Hongmaple Ecosystem & AI Resources', ecoLede: 'Workflows, cognitive memory OS, desktop plugins, sister AI apps, and vetted free creator resources in one place.',
  aboutTitle: 'About & Disclaimer', aboutLede: 'About ModelAtlas, free submission guide, author contacts, community support and copyright disclaimer.',
  newsTitle: 'Bulletin & Updates', newsLede: 'Release updates, new additions, ecosystem news and submission guidance. Pinned notices stay on top.',
  modelsShowdownTitle: 'Model Showdown', modelsShowdownLede: 'Browse real works grouped by model and compare competing models side-by-side by domain, backed by the dated model specs index and WaytoAGI Archive.'
};

const DICTS = { zh, en };
export const LANGS = ['zh', 'en'];

export function getLang() {
  const stored = store.get('lang');
  if (stored === 'zh' || stored === 'en') return stored;
  const nav = (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en').toLowerCase();
  return nav.startsWith('zh') ? 'zh' : 'en';
}

export function t(key, vars) {
  const lang = getLang();
  let value = DICTS[lang][key];
  if (value === undefined) value = DICTS.en[key];
  if (value === undefined) return key;
  if (vars) value = value.replace(/\{(\w+)\}/g, (_, name) => (vars[name] !== undefined ? String(vars[name]) : ''));
  return value;
}

export function L(obj, key = 'title', lang = getLang()) {
  if (!obj) return '';
  if (lang === 'zh') {
    const zhKey = key + 'Zh';
    if (obj[zhKey]) return obj[zhKey];
    if (obj['nameZh'] && key === 'name') return obj['nameZh'];
    if (key === 'name' && obj.nameZh) return obj.nameZh;
  }
  return obj[key] ?? obj[key + 'Zh'] ?? '';
}

export function labelOf(groupName, key) {
  const group = { MODES, PLATFORMS, CATEGORIES, STATUSES, status: STATUSES, mode: MODES, platform: PLATFORMS, category: CATEGORIES }[groupName];
  const lang = getLang();
  return (group && group[key] && group[key][lang]) || key;
}

export function relLang(lang) { return lang === 'zh' ? '中文' : lang === 'en' ? 'English' : lang; }

export function applyStatic(root = document) {
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
}

export function switchLang() {
  const next = getLang() === 'zh' ? 'en' : 'zh';
  store.set('lang', next);
  try { sessionStorage.setItem('modelatlas.scrollY', String(window.scrollY)); } catch { /* ignore */ }
  location.reload();
}

export function restoreScroll() {
  try {
    const y = Number(sessionStorage.getItem('modelatlas.scrollY') || '');
    if (Number.isFinite(y) && y > 0) { sessionStorage.removeItem('modelatlas.scrollY'); requestAnimationFrame(() => window.scrollTo(0, y)); }
  } catch { /* ignore */ }
}

export function tx(zh, en) { return getLang() === 'zh' ? zh : en; }
export function langPick(pair) { return getLang() === 'zh' ? pair[0] : pair[1]; }

export const dictionaries = DICTS;
export { DICTS };
