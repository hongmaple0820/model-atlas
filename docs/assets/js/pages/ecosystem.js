import { h, icon } from '../core/dom.js';
import { t, L, tx } from '../core/i18n.js';
import { mountShell } from '../core/shell.js';
import { getEcosystem, waitForData } from '../data/catalog.js';
import { sectionHead } from '../components/cards.js';
import { revealAll } from '../core/motion.js';

const GROUPS = [
  { id: 'all', zh: '全部生态', en: 'All' },
  { id: 'workflow', zh: '工作流与 Agent', en: 'Workflow & Agents' },
  { id: 'skills', zh: '记忆与 Skills', en: 'Memory & Skills' },
  { id: 'plugins', zh: '桌面插件', en: 'Desktop Plugins' },
  { id: 'apps', zh: 'AI 在线应用', en: 'AI Web Apps' }
];

const RES_KINDS = [
  { id: 'all', zh: '全部资源', en: 'All' },
  { id: 'workflow', zh: '工作流', en: 'Workflows' },
  { id: 'models', zh: '模型与演示', en: 'Models' },
  { id: 'skills', zh: 'Skills 协议', en: 'Skills' },
  { id: 'prompts', zh: '提示词指南', en: 'Prompts' },
  { id: 'assets', zh: '免费素材', en: 'Free Assets' },
  { id: 'knowledge', zh: '知识库', en: 'Knowledge' }
];

const LICENSES = {
  cc0: { zh: 'CC0 · 可商用免署名', en: 'CC0 · Public Domain', tone: 'ok' },
  mit: { zh: 'MIT · 开源自由使用', en: 'MIT · Open Source', tone: 'ok' },
  open: { zh: '开放规范 · 自由接入', en: 'Open Spec', tone: 'ok' },
  gpl: { zh: 'GPL · 开源协议', en: 'GPL Open Source', tone: 'info' },
  mixed: { zh: '混合许可 · 逐项确认', en: 'Mixed · Check per item', tone: 'warn' },
  platform: { zh: '平台条款 · 另行确认', en: 'Platform Terms', tone: 'warn' },
  community: { zh: '社区知识库 · 署名引用', en: 'Community Archive', tone: 'info' }
};

function productsSection(products) {
  let group = 'all';
  const grid = h('div', { class: 'eco-grid' });
  const tabBtns = [];

  function render() {
    tabBtns.forEach(b => b.classList.toggle('is-active', b.dataset.group === group));
    const list = group === 'all' ? products : products.filter(p => p.group === group);
    grid.replaceChildren(...list.map(p =>
      h('article', { class: 'eco-card' + (p.highlight ? ' is-flagship' : ''), 'data-reveal': '' },
        h('div', { class: 'eco-card-top' },
          h('span', { class: 'chip chip-mode' }, p.badge),
          p.repo ? h('a', { class: 'text-link', href: p.repo, target: '_blank', rel: 'noopener noreferrer' }, icon('github', 13), 'GitHub') : null
        ),
        h('h3', { class: 'eco-card-title' }, L(p, 'name')),
        h('p', { class: 'eco-card-desc' }, L(p, 'summary')),
        h('div', { class: 'eco-card-tags' }, (p.tags || []).map(tag => h('span', { class: 'tag' }, tag))),
        h('div', { class: 'eco-card-foot' },
          h('a', { class: 'btn btn-primary btn-sm', href: p.url, target: '_blank', rel: 'noopener noreferrer' },
            tx('立即体验 / 官网', 'Open Project'), icon('arrow-up-right', 14)
          ),
          p.repo ? h('a', { class: 'btn btn-ghost btn-sm', href: p.repo, target: '_blank', rel: 'noopener noreferrer' }, icon('code', 14), tx('源码仓库', 'Source')) : null
        )
      )
    ));
    revealAll(grid);
  }

  const tabs = h('div', { class: 'skill-tabs eco-tabs' }, GROUPS.map(g => {
    const count = g.id === 'all' ? products.length : products.filter(p => p.group === g.id).length;
    const b = h('button', { class: 'skill-tab' + (g.id === group ? ' is-active' : ''), type: 'button', 'data-group': g.id }, tx(g.zh, g.en) + ' (' + count + ')');
    b.addEventListener('click', () => { group = g.id; render(); });
    tabBtns.push(b);
    return b;
  }));

  render();
  return h('section', { class: 'home-section container' },
    sectionHead({
      title: tx('鸿枫生态产品矩阵（工作流 · 记忆 · 插件 · 应用）', 'Hongmaple Ecosystem Matrix'),
      copy: tx('同一套认知工程与零膨胀理念贯穿全部作品：从 AI 编码配置与工作流、分层记忆 OS 与技能市场，到桌面插件包与可玩 AI 应用。', 'One cognitive-engineering philosophy across every project: AI coding workflows, procedural memory OS, desktop plugin packs and playable AI web apps.')
    }),
    tabs,
    grid
  );
}

function resourcesSection(resources) {
  let kind = 'all';
  let q = '';
  const grid = h('div', { class: 'api-grid' });
  const tabBtns = [];
  const search = h('input', { class: 'input eco-search', type: 'search', placeholder: tx('搜索免费资源、协议或用途（如 CC0、工作流、音效…）', 'Search resources, licenses or use cases…'), 'aria-label': t('search') });

  function render() {
    tabBtns.forEach(b => b.classList.toggle('is-active', b.dataset.kind === kind));
    const kw = q.trim().toLowerCase();
    const list = resources.filter(r => {
      if (kind !== 'all' && r.kind !== kind) return false;
      if (!kw) return true;
      return [r.name, r.desc, r.descZh, r.license, r.kind].join(' ').toLowerCase().includes(kw);
    });
    grid.replaceChildren(...list.map(r => {
      const lic = LICENSES[r.license] || { zh: r.license, en: r.license, tone: 'info' };
      return h('article', { class: 'api-card', 'data-reveal': '' },
        h('div', { class: 'api-card-head' },
          h('span', { class: 'badge badge-status', dataset: { status: lic.tone === 'ok' ? 'verified' : lic.tone === 'warn' ? 'illustrative' : 'community-reported' } }, tx(lic.zh, lic.en)),
          h('span', { class: 'prompt-metrics' }, r.kind.toUpperCase())
        ),
        h('a', { class: 'eco-res-title', href: r.url, target: '_blank', rel: 'noopener noreferrer' }, r.name, ' ↗'),
        h('p', { class: 'api-desc' }, tx(r.descZh || r.desc, r.desc)),
        h('div', { class: 'api-actions' },
          h('a', { class: 'btn btn-ghost btn-sm', href: r.url, target: '_blank', rel: 'noopener noreferrer' }, tx('直达官网', 'Visit Site'), icon('arrow-up-right', 13))
        )
      );
    }));
    revealAll(grid);
  }

  search.addEventListener('input', () => { q = search.value; render(); });
  const tabs = h('div', { class: 'skill-tabs eco-tabs' }, RES_KINDS.map(k => {
    const b = h('button', { class: 'skill-tab' + (k.id === kind ? ' is-active' : ''), type: 'button', 'data-kind': k.id }, tx(k.zh, k.en));
    b.addEventListener('click', () => { kind = k.id; render(); });
    tabBtns.push(b);
    return b;
  }));

  render();
  return h('section', { class: 'home-section container' },
    sectionHead({
      title: tx('免费 AI 创作与开源资源库', 'Free AI Creation & Open-Source Depot'),
      copy: tx('精选工作流模板、模型档案、Skills 规范与 CC0 免费素材站。注意：免费不等于可随意商用，使用前请核对每条许可标签。', 'Vetted workflows, model archives, skills specs and CC0 creative assets. Free does not always mean commercial-ready — always check the license badge.')
    }),
    h('div', { class: 'eco-res-bar' }, search, tabs),
    grid,
    h('div', { class: 'note-banner', style: 'margin-top:22px' },
      h('strong', {}, tx('许可分级提醒（免费 ≠ 随便商用）', 'License Guide (Free ≠ Unrestricted Commercial Use)')),
      h('p', {}, tx('CC0 / MIT 可放心用于商业与二次创作；混合许可（如 Freesound / HF）与平台条款需按单个文件或页面条款逐项确认。', 'CC0 and MIT are generally commercial-friendly; mixed repositories and platform catalogs require checking per-asset terms.'))
    )
  );
}

async function main() {
  mountShell({ page: 'ecosystem' });
  await waitForData();
  const eco = getEcosystem();
  const main = document.getElementById('main');

  const hero = h('section', { class: 'page-hero container' },
    h('h1', { class: 'page-title' }, t('ecoTitle')),
    h('p', { class: 'page-lede' }, t('ecoLede')),
    h('div', { class: 'hero-stats' },
      h('div', { class: 'hero-stat' }, h('strong', {}, String((eco.products || []).length)), h('span', {}, tx('生态作品', 'Ecosystem Projects'))),
      h('div', { class: 'hero-stat' }, h('strong', {}, String((eco.resources || []).length)), h('span', {}, tx('精选免费资源站', 'Vetted Resources'))),
      h('div', { class: 'hero-stat' }, h('strong', {}, 'OPEN'), h('span', {}, tx('开源优先 · 免费直达', 'Open-Source First')))
    )
  );

  main.replaceChildren(
    hero,
    productsSection(eco.products || []),
    resourcesSection(eco.resources || [])
  );
  revealAll(main);
}

main().catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')))); });
