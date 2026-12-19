import { h, icon } from '../core/dom.js';
import { t, tx } from '../core/i18n.js';
import { url } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, waitForData } from '../data/catalog.js';
import { workStats } from '../data/catalog-core.js';
import { sectionHead } from '../components/cards.js';
import { revealAll } from '../core/motion.js';

function zoomDialog() {
  const img = h('img', { alt: '' });
  const cap = h('p', { class: 'lightbox-cap' });
  const dlg = h('dialog', { class: 'lightbox' },
    h('button', { class: 'icon-btn lightbox-close', type: 'button', 'aria-label': t('close'), onclick: () => dlg.close() }, icon('x', 20)),
    h('figure', null, img, cap)
  );
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.body.appendChild(dlg);
  return (src, label) => { img.src = src; img.alt = label; cap.textContent = label; dlg.showModal(); };
}

async function main() {
  mountShell({ page: 'about' });
  await waitForData();
  const catalog = getCatalog();
  const stats = workStats(catalog.works);
  const main = document.getElementById('main');
  const openZoom = zoomDialog();

  const hero = h('section', { class: 'page-hero container' },
    h('h1', { class: 'page-title' }, t('aboutTitle')),
    h('p', { class: 'page-lede' }, t('aboutLede'))
  );

  const whatCard = h('article', { class: 'panel about-card about-wide', 'data-reveal': '' },
    h('h2', { class: 'panel-title' }, tx('ModelAtlas 是什么', 'What ModelAtlas Is')),
    h('p', { class: 'panel-copy' }, tx(
      `ModelAtlas（模型图鉴 / AI 作品盒子）是一个纯静态、零追踪、零 API Key 的 AI 作品发现与提示词复用平台。当前已收录 ${stats.works} 件作品（含 ${stats.playable} 个站内离线可玩交互实验室、${stats.originalPrompts} 条逐字保留的原版提示词与 ${stats.creators} 位创作者），并提供标准化 agentskills.io 技能包供任意 AI Agent 免费调用。`,
      `ModelAtlas is a zero-dependency, zero-tracking static AI work box curating ${stats.works} works (${stats.playable} offline hosted interactive labs, ${stats.originalPrompts} verbatim original prompts, ${stats.creators} creators) plus a standard agentskills.io skill pack for AI Agents.`
    )),
    h('ul', { class: 'about-bullets' },
      h('li', null, h('strong', {}, '01'), tx('作品与原版提示词合一：看效果的同时直接一键复制逐字提示词与出处引用', 'Unified Works + Prompts: copy verbatim prompts and citations right from cards and detail pages')),
      h('li', null, h('strong', {}, '02'), tx('模型对照与真图封面：按模型横向对照代表作，拒绝虚构跑分与假热度', 'Real Covers & Model Showdown: compare real works by model with zero fabricated benchmarks')),
      h('li', null, h('strong', {}, '03'), tx('本地隐私优先：收藏、浏览记录与「猜你想看」全部在浏览器 localStorage 完成', 'Local-First Privacy: favorites, history and recommendations stay strictly on your device')),
      h('li', null, h('strong', {}, '04'), tx('人机双通：提供 CORS 全开静态 JSON API、HTML 镜像与一键复制 Agent 接入提示词', 'Human & Agent Ready: CORS-open static JSON APIs, HTML mirrors and one-click Agent prompts'))
    )
  );

  const submitCard = h('article', { class: 'panel about-card about-wide', 'data-reveal': '' },
    h('h2', { class: 'panel-title' }, tx('免费提交你的 AI 作品与原版提示词', 'Submit Your AI Work (Always Free)')),
    h('p', { class: 'panel-copy' }, tx(
      '本站长期免费收录高质量 AI 作品、开源 Demo、视频案例与原版提示词，不要求独家授权或分成，完整保留原作者署名、主页链接与内容许可。',
      'Submissions and curation are permanently free with no exclusivity. Original creator attribution, links and licenses are always preserved.'
    )),
    h('ol', { class: 'about-steps' },
      h('li', null, h('span', {}, '01'), tx('准备好作品公开链接（网站 / 视频 / GitHub 仓库）、使用的模型与可选的逐字原版提示词', 'Prepare public URL (site / video / repo), model names and optional verbatim original prompt')),
      h('li', null, h('span', {}, '02'), tx('打开站内「投稿向导」即时校验生成 GitHub Issue，或直接发邮件至 2496155694@qq.com', 'Use the on-site Submission Wizard to generate a validated GitHub Issue, or email 2496155694@qq.com')),
      h('li', null, h('span', {}, '03'), tx('核实公开可访问与署名后 1–2 天内上线；若你是作者且不希望被收录，发邮件告知即移除', 'Published within 1–2 days after verifying accessibility and attribution; removal requests honored promptly'))
    ),
    h('div', { class: 'panel-actions' },
      h('a', { class: 'btn btn-primary', href: url('submit.html') }, icon('plus', 15), tx('打开投稿向导', 'Open Submission Wizard')),
      h('a', { class: 'btn btn-ghost', href: 'mailto:2496155694@qq.com?subject=ModelAtlas%20Work%20Submission' }, icon('mail', 15), tx('邮件投稿', 'Email Submission')),
      h('a', { class: 'btn btn-ghost', href: url('ecosystem.html') }, icon('compass', 15), tx('浏览鸿枫生态矩阵', 'Explore Ecosystem'))
    )
  );

  const contacts = [
    ['官网 / SCALE OS', 'scale-os.hongmaple.top ↗', 'https://scale-os.hongmaple.top/'],
    ['授权与投稿邮箱', '2496155694@qq.com ↗', 'mailto:2496155694@qq.com'],
    ['微信', 'mapleCx330', null],
    ['QQ', '2496155694', null],
    ['QQ 技术交流群', '628043364（仅限技术交流）', null],
    ['GitHub', 'hongmaple0820 ↗', 'https://github.com/hongmaple0820'],
    ['Gitee', 'hongmaple ↗', 'https://gitee.com/hongmaple'],
    ['X (Twitter)', '@hongmaple0820 ↗', 'https://x.com/hongmaple0820'],
    ['Bilibili', 'space.bilibili.com/435181713 ↗', 'https://space.bilibili.com/435181713'],
    ['飞书知识库', '深度文档与教程 Wiki ↗', 'https://my.feishu.cn/wiki/CtlXw9ZXQiDWf6kg8oVcBocfnWb']
  ];

  const wechatSrc = url('assets/social/wechat-mp.png');
  const contactCard = h('article', { class: 'panel about-card', 'data-reveal': '' },
    h('h2', { class: 'panel-title' }, tx('作者与联系', 'Author & Contact')),
    h('p', { class: 'panel-copy' }, tx('整理与开发：鸿枫 (hongmaple) — 认知工程与 AI 建造者，SCALE OS、Memloom 与 AI GAME VAULT 作者。', 'Curated & built by hongmaple — creator of SCALE OS, Memloom & AI GAME VAULT.')),
    h('dl', { class: 'fact-list about-contacts' }, contacts.map(([k, v, href]) =>
      h('div', null,
        h('dt', {}, k),
        h('dd', null, href ? h('a', { href, target: href.startsWith('http') ? '_blank' : null, rel: href.startsWith('http') ? 'noopener noreferrer' : null }, v) : v)
      )
    )),
    h('div', { class: 'wechat-block' },
      h('button', { class: 'qr-thumb', type: 'button', onclick: () => openZoom(wechatSrc, '微信公众号「鸿枫技术栈」二维码') },
        h('img', { src: wechatSrc, alt: '微信公众号「鸿枫技术栈」二维码', width: '96', height: '96', loading: 'lazy' }),
        h('span', {}, tx('点击放大', 'Zoom'))
      ),
      h('div', null,
        h('strong', {}, tx('微信公众号 · 鸿枫技术栈', 'WeChat Official · 鸿枫技术栈')),
        h('p', { class: 'panel-copy' }, tx('扫码关注，获取更多开源项目、AI 工作流与 Agent 实战更新。', 'Scan to follow open-source releases, AI workflows and Agent engineering notes.'))
      )
    )
  );

  const supportItems = [
    { src: url('assets/social/support-wechat.png'), title: tx('微信赞赏', 'WeChat Tip'), note: tx('扫码请作者喝杯咖啡', 'Buy the author a coffee') },
    { src: url('assets/social/support-alipay.png'), title: tx('支付宝赞赏', 'Alipay Tip'), note: tx('扫码任意金额支持', 'Support with any amount') },
    { src: url('assets/social/support-zsxq.jpg'), title: tx('知识星球 · 枫琳agent社群', 'Knowledge Planet Community'), note: tx('夏韵鸿峰 · 进阶交流与源码', 'Deep dives & community') }
  ];

  const supportCard = h('article', { class: 'panel about-card', 'data-reveal': '' },
    h('h2', { class: 'panel-title' }, tx('支持项目与加入社群', 'Support & Community')),
    h('p', { class: 'panel-copy' }, tx('如果 ModelAtlas 帮你找到了灵感、好用的提示词或开源 Demo，欢迎请作者喝杯咖啡，或加入社群一起折腾 AI。点击任意图片可放大扫码。', 'If ModelAtlas helped you discover inspiring AI works or reusable prompts, feel free to support or join the community. Click any QR to zoom.')),
    h('div', { class: 'support-grid' }, supportItems.map(item =>
      h('button', { class: 'support-item', type: 'button', onclick: () => openZoom(item.src, item.title + ' — ' + item.note) },
        h('img', { src: item.src, alt: item.title, loading: 'lazy', decoding: 'async' }),
        h('strong', {}, item.title),
        h('small', {}, item.note)
      )
    )),
    h('p', { class: 'footnote' }, tx('打赏完全自愿，不影响作品收录与推荐排序——收录始终免费、证据优先。', 'Voluntary support never influences curation or ranking — listing is always free.'))
  );

  const legalItems = [
    [tx('一、站点性质', '1. Nature of the Site'), tx('本站为非商业性的开源 AI 作品导航与索引服务。除明确标注为站内静态实验室的 MIT 自研交互示例外，本站不托管、不运营第三方作品与视频，也不对外部站点的可用性或安全性承担责任。', 'ModelAtlas is a non-commercial static index of AI works. Except for our own MIT-licensed offline hosted labs, third-party sites and videos are hosted by their respective owners.')],
    [tx('二、知识产权与撤下通道', '2. Intellectual Property & Removal'), tx('清单中各作品的名称、封面、提示词与代码版权均归原作者或权利人所有。若你是权利人且不希望作品被收录或展示缩略图，请致信 2496155694@qq.com，我们将在核实后第一时间移除。', 'All rights to third-party works, covers and prompts belong to their respective creators. Rightsholders may email 2496155694@qq.com for prompt removal.')],
    [tx('三、证据分级与数据时效', '3. Evidence & Dated Snapshots'), tx('本站区分「已验证 / 社区来源 / 示例内容 / 待核验」四级状态；热度数字（播放/点赞）仅为标注抓取日期时的公开快照，不代表实时数据，亦不构成模型评测排名。', 'Statuses distinguish verified, community-reported, illustrative and needs-review entries. View/like counts are dated public snapshots, never live metrics or benchmarks.')],
    [tx('四、第三方链接与生成内容风险', '4. Third-Party Links & AI Output Risk'), tx('点击外部链接将离开本站前往第三方页面，请自行核验来源与许可协议。AI 生成内容可能存在事实偏差或风格波动，使用原版或改写提示词前请自行评估合规风险。', 'External links leave ModelAtlas; verify upstream licenses and safety before running external code or AI outputs.')],
    [tx('五、零 Cookie 与本地隐私', '5. Privacy & Local Storage'), tx('本站不设账号、不发广告 Cookie、不上传个人提示词。你的收藏、最近浏览、主题与本地品味推荐仅存于当前浏览器 localStorage，随时可在「我的盒子」一键清空。', 'No accounts, no tracking cookies, no prompt uploads. Favorites, history and local taste profiles live strictly in your browser localStorage.')],
    [tx('六、商业授权与合作', '6. Licensing & Contact'), tx('如需商业合作、生态集成或技术交流，请通过官网 scale-os.hongmaple.top、邮箱 2496155694@qq.com 或微信 mapleCx330 联系作者。', 'For collaboration or commercial inquiries, contact scale-os.hongmaple.top, 2496155694@qq.com or WeChat mapleCx330.')]
  ];

  const disclaimerSec = h('section', { class: 'home-section container', id: 'disclaimer' },
    sectionHead({ title: tx('免责声明与版权说明', 'Disclaimer & Copyright Policy'), copy: tx('最后更新：2026-12-19 · 鸿枫 (hongmaple)', 'Last updated: 2026-12-19 · hongmaple') }),
    h('div', { class: 'legal-grid' }, legalItems.map(([title, body]) =>
      h('article', { class: 'panel legal-card', 'data-reveal': '' }, h('h3', {}, title), h('p', { class: 'panel-copy' }, body))
    ))
  );

  main.replaceChildren(
    hero,
    h('section', { class: 'home-section container about-grid' }, whatCard, submitCard, contactCard, supportCard),
    disclaimerSec
  );
  revealAll(main);
}

main().catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')))); });
