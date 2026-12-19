export const WORK_TYPES = ['work'];

export const MODES = {
  'hosted-static': { zh: '站内可玩', en: 'Playable here', icon: 'play' },
  'external-site': { zh: '外部网站', en: 'External site', icon: 'arrow-up-right' },
  'video': { zh: '视频演示', en: 'Video', icon: 'video' },
  'image-gallery': { zh: '图片画廊', en: 'Gallery', icon: 'image' },
  'interactive-embed': { zh: '可嵌互动', en: 'Interactive embed', icon: 'layers' }
};

export const PLATFORMS = {
  custom: { zh: '独立站', en: 'Indie site' },
  bilibili: { zh: 'B站', en: 'Bilibili' },
  douyin: { zh: '抖音', en: 'Douyin' },
  x: { zh: 'X', en: 'X' },
  youtube: { zh: 'YouTube', en: 'YouTube' },
  vimeo: { zh: 'Vimeo', en: 'Vimeo' },
  github: { zh: 'GitHub', en: 'GitHub' },
  other: { zh: '其它平台', en: 'Other' }
};

export const PLATFORM_DOMAINS = {
  bilibili: ['bilibili.com', 'b23.tv'],
  douyin: ['douyin.com', 'iesdouyin.com'],
  x: ['x.com', 'twitter.com'],
  youtube: ['youtube.com', 'youtu.be', 'm.youtube.com'],
  vimeo: ['vimeo.com'],
  github: ['github.com']
};

export const CATEGORIES = {
  image: { zh: '图像', en: 'Image' },
  video: { zh: '视频', en: 'Video' },
  audio: { zh: '音频', en: 'Audio' },
  text: { zh: '文本', en: 'Text' },
  code: { zh: '代码', en: 'Code' },
  design: { zh: '设计', en: 'Design' },
  '3d': { zh: '3D', en: '3D' },
  automation: { zh: '自动化', en: 'Automation' },
  research: { zh: '研究', en: 'Research' },
  multimodal: { zh: '多模态', en: 'Multimodal' }
};

export const STATUSES = {
  verified: { zh: '已验证', en: 'Verified', tone: 'ok' },
  'community-reported': { zh: '社区来源', en: 'Community reported', tone: 'info' },
  illustrative: { zh: '示例内容', en: 'Illustrative', tone: 'warn' },
  'needs-review': { zh: '待核验', en: 'Needs review', tone: 'muted' }
};

export const STATUS_KEYS = Object.keys(STATUSES);
export const MODE_KEYS = Object.keys(MODES);
export const PLATFORM_KEYS = Object.keys(PLATFORMS);
export const CATEGORY_KEYS = Object.keys(CATEGORIES);

export const SORTS = {
  editorial: { zh: '编辑精选', en: 'Editor’s picks' },
  recommended: { zh: '本地口味推荐', en: 'For you (local)' },
  popular: { zh: '热度快照', en: 'Popularity (dated)' },
  updated: { zh: '最近更新', en: 'Recently updated' },
  title: { zh: '按标题', en: 'Title A–Z' }
};

export const SITE = {
  name: 'ModelAtlas',
  repo: 'https://github.com/hongmaple0820/model-atlas',
  pages: 'https://atlas.hongmaple.top/',
  issues: 'https://github.com/hongmaple0820/model-atlas/issues/new/choose',
  issueTemplate: 'submit-showcase.yml'
};

export const HOSTED_DEMO_SEPARATE_ORIGIN_NOTE = 'demos are isolated by sandbox attribute, not origin';
