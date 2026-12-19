import { h, icon } from '../core/dom.js';
import { t, L, tx } from '../core/i18n.js';
import { url, workUrl } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, getModels, waitForData } from '../data/catalog.js';
import { sectionHead, workCard } from '../components/cards.js';
import { openQuickPeek } from '../features/quick-peek.js';
import { revealAll } from '../core/motion.js';

const DOMAINS = [
  { id: 'video', labelZh: '视频生成对照', labelEn: 'Video Models', cats: ['video'], models: ['Veo', 'Sora', 'Kling', 'Runway', 'Pika'] },
  { id: 'image', labelZh: '图像与设计对照', labelEn: 'Image & Design', cats: ['image', 'design'], models: ['Midjourney', 'FLUX', 'Stable Diffusion', 'Nano Banana', 'Adobe Firefly'] },
  { id: 'code', labelZh: '代码与 Agent 对照', labelEn: 'Code & Agents', cats: ['code', 'automation'], models: ['Claude', 'DeepSeek', 'Cursor', 'v0', 'n8n'] },
  { id: 'multi', labelZh: '音频 / 3D / 多模态', labelEn: 'Audio / 3D / Multi', cats: ['audio', '3d', 'multimodal', 'research'], models: ['Suno', 'ElevenLabs', 'Gemini', 'Dense / MoE'] }
];

function domainShowdownSection(works) {
  let activeId = 'video';
  const gridHost = h('div', { class: 'work-grid showdown-grid' });
  const tabBtns = [];

  function renderDomain(id) {
    activeId = id;
    tabBtns.forEach(b => b.classList.toggle('is-active', b.dataset.domain === id));
    const dom = DOMAINS.find(d => d.id === id) || DOMAINS[0];
    // Pick up to 6 diverse works from different models in this domain
    const pool = works.filter(w =>
      dom.cats.includes(w.category) ||
      (w.models || []).some(m => dom.models.some(dm => m.toLowerCase().includes(dm.toLowerCase())))
    );
    const chosen = [];
    const usedModel = new Set();
    // First pass: prefer works with real covers & distinct models
    const sorted = pool.slice().sort((a, b) =>
      Number(!!(b.demo && b.demo.coverImage)) - Number(!!(a.demo && a.demo.coverImage)) ||
      Number(!!b.editorialPick) - Number(!!a.editorialPick)
    );
    for (const w of sorted) {
      const m = (w.models && w.models[0]) || w.authorId;
      if (!usedModel.has(m)) {
        chosen.push(w);
        usedModel.add(m);
        if (chosen.length >= 6) break;
      }
    }
    for (const w of sorted) {
      if (chosen.length >= 6) break;
      if (!chosen.includes(w)) chosen.push(w);
    }
    gridHost.replaceChildren(...chosen.map(w => workCard(w, { compact: true })));
    revealAll(gridHost);
  }

  const tabs = h('div', { class: 'skill-tabs showdown-tabs', role: 'tablist' }, DOMAINS.map(d => {
    const b = h('button', { class: 'skill-tab' + (d.id === activeId ? ' is-active' : ''), type: 'button', 'data-domain': d.id }, tx(d.labelZh, d.labelEn));
    b.addEventListener('click', () => renderDomain(d.id));
    tabBtns.push(b);
    return b;
  }));

  renderDomain(activeId);
  return h('section', { class: 'home-section container' },
    sectionHead({
      title: tx('同题材多模型横向对照', 'Cross-Model Domain Showdown'),
      copy: tx('同一个创作领域，看看不同模型实际做出来的代表作品——直接点开预览或进入原站对比效果。', 'Compare real works built by competing models within the same creative domain — peek or open directly.')
    }),
    tabs,
    gridHost
  );
}

function modelMatrixSection(works) {
  const byModel = new Map();
  for (const w of works) {
    for (const m of w.models || []) {
      const name = String(m).trim();
      if (!name) continue;
      if (!byModel.has(name)) byModel.set(name, []);
      byModel.get(name).push(w);
    }
  }
  const entries = Array.from(byModel.entries())
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

  const cards = entries.map(([model, list]) => {
    const sorted = list.slice().sort((a, b) =>
      Number(!!(b.demo && b.demo.coverImage)) - Number(!!(a.demo && a.demo.coverImage)) ||
      Number(!!b.editorialPick) - Number(!!a.editorialPick)
    );
    const items = sorted.slice(0, 7).map(w => {
      const row = h('button', { class: 'model-work-row', type: 'button', title: L(w, 'title') },
        h('span', { class: 'model-work-dot' }),
        h('span', { class: 'model-work-name' }, L(w, 'title')),
        w.hasAnyPrompt ? h('span', { class: 'model-work-tag' }, 'PROMPT') : null,
        icon('chevron-right', 13)
      );
      row.addEventListener('click', () => openQuickPeek(w));
      return row;
    });
    return h('article', { class: 'model-wall-card', 'data-reveal': '' },
      h('div', { class: 'model-wall-head' },
        h('h3', {}, model),
        h('span', { class: 'model-wall-count' }, tx(list.length + ' 件作品', list.length + ' works'))
      ),
      h('div', { class: 'model-wall-list' }, items),
      h('a', { class: 'model-wall-all', href: url('works.html?model=' + encodeURIComponent(model)) },
        tx('在作品库查看全部 ' + list.length + ' 件 →', 'Filter all ' + list.length + ' in Works →')
      )
    );
  });

  return h('section', { class: 'home-section container' },
    sectionHead({
      title: tx('按模型作品墙（' + entries.length + ' 个模型与工具）', 'Works by Model (' + entries.length + ' Models & Tools)'),
      copy: tx('点击任意条目直接右侧快速预览，或一键跳作品库查看该模型的全部收录。', 'Click any work for Quick-Peek, or jump straight into the Works Library filtered by that model.')
    }),
    h('div', { class: 'model-wall-grid' }, cards)
  );
}

function waytoAgiPartnerSection(modelsCount) {
  return h('section', { class: 'home-section container' },
    h('article', { class: 'partner-card', 'data-reveal': '' },
      h('div', { class: 'partner-main' },
        h('div', { class: 'partner-top' },
          h('span', { class: 'chip chip-mode' }, 'EXTERNAL ARCHIVE · 友情链接'),
          h('span', { class: 'prompt-metrics' }, 'WaytoAGI')
        ),
        h('h2', {}, tx('WaytoAGI 模型档案', 'WaytoAGI Model Archive')),
        h('p', {}, tx(
          '想系统了解各路 AI 模型的能力边界、官方手册、提示词写法与实测口碑？WaytoAGI 按「一个模型一份档案」整理了 130+ 份档案、覆盖 22 个模型家族，可与本站的真实作品对照配合查阅。',
          'Looking for structured model dossiers, official manuals and prompt guides? WaytoAGI curates 130+ model profiles across 22 families — a great companion to ModelAtlas’s real-work showcase.'
        )),
        h('div', { class: 'partner-tags' },
          h('span', { class: 'tag' }, tx('图片模型 · 40', 'Image · 40')),
          h('span', { class: 'tag' }, tx('视频模型 · 42', 'Video · 42')),
          h('span', { class: 'tag' }, tx('音乐与语音 · 37', 'Audio & Music · 37')),
          h('span', { class: 'tag' }, tx('3D 模型 · 7', '3D · 7')),
          h('span', { class: 'tag' }, tx('语言模型 · 4', 'LLMs · 4'))
        )
      ),
      h('div', { class: 'partner-aside' },
        h('a', { class: 'btn btn-primary btn-lg', href: 'https://www.waytoagi.com/p/model-archive/', target: '_blank', rel: 'noopener noreferrer' },
          tx('前往模型档案', 'Open Archive'), icon('arrow-up-right', 16)
        ),
        h('a', { class: 'text-link', href: url('model-database.html') },
          tx('查看本站 ' + modelsCount + ' 条参数注册表 →', 'View ' + modelsCount + ' dated model specs →')
        )
      )
    )
  );
}

async function main() {
  mountShell({ page: 'models' });
  await waitForData();
  const catalog = getCatalog();
  const models = getModels();
  const main = document.getElementById('main');

  const modelSet = new Set();
  for (const w of catalog.works) for (const m of w.models || []) modelSet.add(m);

  const hero = h('section', { class: 'page-hero container' },
    h('h1', { class: 'page-title' }, t('modelsShowdownTitle')),
    h('p', { class: 'page-lede' }, t('modelsShowdownLede')),
    h('div', { class: 'hero-stats' },
      h('div', { class: 'hero-stat' }, h('strong', {}, String(modelSet.size)), h('span', {}, tx('覆盖模型与工具', 'Models & Tools'))),
      h('div', { class: 'hero-stat' }, h('strong', {}, String(catalog.works.length)), h('span', {}, tx('可对照作品', 'Works Indexed'))),
      h('div', { class: 'hero-stat' }, h('strong', {}, String(DOMAINS.length)), h('span', {}, tx('横向对照赛道', 'Showdown Domains')))
    )
  );

  main.replaceChildren(
    hero,
    domainShowdownSection(catalog.works),
    modelMatrixSection(catalog.works),
    waytoAgiPartnerSection(models.length)
  );
  revealAll(main);
}

main().catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')))); });
