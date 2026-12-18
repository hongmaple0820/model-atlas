import { h, icon, copyText } from '../core/dom.js';
import { t, tx, getLang, langPick } from '../core/i18n.js';
import { url } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getModels, getProviders } from '../data/catalog.js';
import { toast } from '../features/toast.js';

const MODALITY = { text: ['文本', 'Text'], image: ['图像', 'Image'], audio: ['音频', 'Audio'], video: ['视频', 'Video'], document: ['文档', 'Document'], spatial: ['空间', 'Spatial'] };
const ACCESS = { 'proprietary-api': ['闭源 API', 'Proprietary API'], 'open-weights': ['开放权重', 'Open weights'], 'open-api': ['开放 API', 'Open API'], local: ['本地部署', 'Local'] };
const LIFECYCLE = { active: ['在列', 'Active'], preview: ['预览', 'Preview'], deprecated: ['已弃用', 'Deprecated'], retired: ['已退役', 'Retired'], unknown: ['未知', 'Unknown'] };
const CAP = { vision: ['视觉理解', 'Vision'], 'tool-use': ['工具调用', 'Tool use'], multilingual: ['多语言', 'Multilingual'], 'agentic-work': ['Agent 工作', 'Agentic work'], 'advanced-reasoning': ['高级推理', 'Advanced reasoning'], 'low-latency': ['低延迟', 'Low latency'] };
const SOURCE = { 'vendor-claim': ['厂商声明', 'Vendor claim'], 'community-reported': ['社区来源', 'Community reported'], 'independently-tested': ['独立测试', 'Independently tested'] };

function main() {
  mountShell({ page: 'models' });
  const models = getModels(); const providers = getProviders();
  const providerMap = new Map(providers.map(p => [p.id, p]));
  const main = document.getElementById('main');
  const state = { q: '', provider: 'all', modality: 'all', access: 'all', capability: 'all' };
  const selected = new Map();

  const search = h('input', { class: 'input', type: 'search', placeholder: t('modelSearchPlaceholder'), 'aria-label': t('modelSearchPlaceholder') });
  const providerSel = h('select', { class: 'select', 'aria-label': t('modelAllProviders') }, h('option', { value: 'all' }, t('modelAllProviders')), providers.map(p => h('option', { value: p.id }, p.name)));
  const modalitySel = h('select', { class: 'select', 'aria-label': t('modelAllModalities') }, h('option', { value: 'all' }, t('modelAllModalities')), Object.keys(MODALITY).map(k => h('option', { value: k }, langPick(MODALITY[k]))));
  const accessSel = h('select', { class: 'select', 'aria-label': t('modelAllAccess') }, h('option', { value: 'all' }, t('modelAllAccess')), Object.keys(ACCESS).map(k => h('option', { value: k }, langPick(ACCESS[k]))));
  const capSel = h('select', { class: 'select', 'aria-label': t('modelAllCapabilities') }, h('option', { value: 'all' }, t('modelAllCapabilities')), Object.keys(CAP).map(k => h('option', { value: k }, langPick(CAP[k]))));
  const grid = h('div', { class: 'work-grid' });
  const compareHost = h('div');
  const countEl = h('p', { class: 'results-count', 'aria-live': 'polite' });

  const controls = h('div', { class: 'model-controls' }, search, providerSel, modalitySel, accessSel, capSel);
  const hero = h('section', { class: 'page-hero container' },
    h('p', { class: 'eyebrow' }, 'MODEL INDEX / SUPPORTING'),
    h('h1', { class: 'page-title' }, t('modelsTitle')),
    h('p', { class: 'page-lede' }, t('modelsLede')),
    h('div', { class: 'hero-stats' },
      h('div', { class: 'hero-stat' }, h('strong', {}, String(models.length)), h('span', {}, tx('模型记录', 'Model records'))),
      h('div', { class: 'hero-stat' }, h('strong', {}, String(providers.length)), h('span', {}, tx('覆盖厂商', 'Providers'))),
      h('div', { class: 'hero-stat' }, h('strong', {}, 'DATED'), h('span', {}, tx('带复核日期', 'Dated sources')))
    )
  );

  function modelCard(m) {
    const p = providerMap.get(m.providerId);
    const idBtn = h('button', { class: 'chip', type: 'button' }, icon('copy', 12), t('modelCopyId'));
    idBtn.addEventListener('click', async () => { const ok = await copyText(m.modelId); toast(ok ? t('copied') : t('copyFailed')); });
    const checkbox = h('input', { type: 'checkbox' });
    checkbox.checked = selected.has(m.id);
    checkbox.addEventListener('change', () => { if (checkbox.checked) { if (selected.size >= 4) { checkbox.checked = false; toast(t('modelCompareHint')); return; } selected.set(m.id, m); } else selected.delete(m.id); renderCompare(); });
    return h('article', { class: 'panel model-card', 'data-reveal': '' },
      h('div', { class: 'work-card-meta' }, h('span', { class: 'chip' }, p ? p.name : m.providerId), h('span', { class: 'chip chip-mode' }, langPick(SOURCE[m.sourceType] || [m.sourceType, m.sourceType]))),
      h('h2', { class: 'model-card-name' }, h('a', { href: url('model.html?id=' + encodeURIComponent(m.id)) }, m.name)),
      h('div', { class: 'model-id-line' }, h('code', {}, m.modelId), idBtn),
      h('p', { class: 'panel-copy' }, getLang() === 'zh' ? (m.summaryZh || m.summary) : m.summary),
      h('div', { class: 'model-facts' },
        h('div', null, h('small', {}, t('modelInput')), h('b', {}, (m.inputModalities || []).map(x => langPick(MODALITY[x] || [x, x])).join(' · '))),
        h('div', null, h('small', {}, t('modelOutput')), h('b', {}, (m.outputModalities || []).map(x => langPick(MODALITY[x] || [x, x])).join(' · '))),
        h('div', null, h('small', {}, t('modelAccess')), h('b', {}, langPick(ACCESS[m.accessType] || [m.accessType, m.accessType]))),
        h('div', null, h('small', {}, t('modelLifecycle')), h('b', {}, langPick(LIFECYCLE[m.lifecycle] || [m.lifecycle, m.lifecycle])))
      ),
      h('div', { class: 'work-signals' }, (m.capabilities || []).map(c => h('span', { class: 'tag' }, langPick(CAP[c] || [c, c])))),
      h('div', { class: 'work-card-foot' }, h('span', { class: 'muted', style: 'font-size:11px' }, t('modelReviewed') + ' ' + m.reviewedAt), h('a', { class: 'text-link', href: m.officialUrl, target: '_blank', rel: 'noopener noreferrer' }, t('modelOfficial'), icon('arrow-up-right', 12))),
      h('label', { class: 'compare-check' }, checkbox, ' ', t('modelCompare'))
    );
  }

  function render() {
    const q = state.q.trim().toLowerCase();
    const filtered = models.filter(m => {
      const hay = [m.name, m.modelId, m.family, m.summary, m.summaryZh, ...(m.capabilities || [])].join(' ').toLowerCase();
      return (!q || hay.includes(q)) && (state.provider === 'all' || m.providerId === state.provider) && (state.modality === 'all' || [...(m.inputModalities || []), ...(m.outputModalities || [])].includes(state.modality)) && (state.access === 'all' || m.accessType === state.access) && (state.capability === 'all' || (m.capabilities || []).includes(state.capability));
    });
    countEl.textContent = tx(filtered.length + ' 条模型记录', filtered.length + ' model records');
    grid.replaceChildren(...(filtered.length ? filtered.map(modelCard) : [h('div', { class: 'empty-state' }, h('h3', {}, t('modelNoResults')))]));
    if (window.IntersectionObserver) import('../core/motion.js').then(m => m.revealAll(grid));
  }

  function renderCompare() {
    if (!selected.size) { compareHost.replaceChildren(); return; }
    const list = Array.from(selected.values());
    const rows = [
      [t('modelProvider'), m => (providerMap.get(m.providerId) || {}).name || m.providerId],
      ['Model ID', m => m.modelId],
      [tx('上下文', 'Context'), m => m.contextWindow ? Number(m.contextWindow).toLocaleString() : '—'],
      [tx('最大输出', 'Max output'), m => m.maxOutput ? Number(m.maxOutput).toLocaleString() : '—'],
      [tx('价格 / 百万 tokens（输入 / 输出）', 'Price / 1M tokens (in / out)'), m => m.pricing ? '$' + m.pricing.inputPerMillionUsd + ' / $' + m.pricing.outputPerMillionUsd : '—'],
      [t('modelAccess'), m => langPick(ACCESS[m.accessType] || [m.accessType, m.accessType])],
      [tx('许可', 'License'), m => m.license],
      [t('modelReviewed'), m => m.reviewedAt]
    ];
    const headerCells = list.map(m => {
      const rm = h('button', { class: 'text-link', type: 'button' }, t('modelRemove'));
      rm.addEventListener('click', () => { selected.delete(m.id); render(); renderCompare(); });
      return h('th', null, h('strong', {}, m.name), h('div', null, rm));
    });
    const thead = h('thead', null, h('tr', null, h('th', {}, ''), headerCells));
    const bodyRows = rows.map(([label, get]) => h('tr', null, h('th', { scope: 'row' }, label), list.map(m => h('td', {}, String(get(m) ?? '—')))));
    const table = h('table', { class: 'compare-table' }, thead, h('tbody', null, bodyRows));
    compareHost.replaceChildren(h('section', { class: 'panel', style: 'margin-top:20px' }, h('div', { class: 'compare-head' }, h('div', null, h('h2', { class: 'panel-title' }, t('modelCompareTitle')), h('p', { class: 'panel-copy' }, t('modelCompareHint')))), h('div', { class: 'compare-table-wrap' }, table)));
  }

  search.addEventListener('input', () => { state.q = search.value; render(); });
  providerSel.addEventListener('change', () => { state.provider = providerSel.value; render(); });
  modalitySel.addEventListener('change', () => { state.modality = modalitySel.value; render(); });
  accessSel.addEventListener('change', () => { state.access = accessSel.value; render(); });
  capSel.addEventListener('change', () => { state.capability = capSel.value; render(); });

  main.replaceChildren(hero, h('div', { class: 'container home-section' }, controls, countEl, grid, compareHost, h('div', { class: 'note-banner', style: 'margin-top:24px' }, h('strong', {}, tx('数据边界', 'Data boundaries')), h('p', {}, tx('模型索引是作品发现的辅助资料。厂商声明不是独立测试，未核实字段不推测补齐。', 'The model index supports work discovery. Vendor claims are not independent tests; unverified fields are left unknown.')))));
  render();
}

main();
