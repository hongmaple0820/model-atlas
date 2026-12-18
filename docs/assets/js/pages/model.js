import { h, icon, copyText } from '../core/dom.js';
import { t, tx, getLang, langPick } from '../core/i18n.js';
import { url } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getModels, getProviders, getCatalog } from '../data/catalog.js';
import { toast } from '../features/toast.js';

const ACCESS = { 'proprietary-api': ['闭源 API', 'Proprietary API'], 'open-weights': ['开放权重', 'Open weights'], 'open-api': ['开放 API', 'Open API'], local: ['本地部署', 'Local'] };
const LIFECYCLE = { active: ['在列', 'Active'], preview: ['预览', 'Preview'], deprecated: ['已弃用', 'Deprecated'], retired: ['已退役', 'Retired'], unknown: ['未知', 'Unknown'] };
const SOURCE = { 'vendor-claim': ['厂商声明', 'Vendor claim'], 'community-reported': ['社区来源', 'Community reported'], 'independently-tested': ['独立测试', 'Independently tested'] };
const MODALITY = { text: ['文本', 'Text'], image: ['图像', 'Image'], audio: ['音频', 'Audio'], video: ['视频', 'Video'], document: ['文档', 'Document'], spatial: ['空间', 'Spatial'] };

function main() {
  mountShell({ page: 'models' });
  const id = new URLSearchParams(location.search).get('id') || '';
  const models = getModels(); const providers = getProviders();
  const m = models.find(x => x.id === id);
  const main = document.getElementById('main');
  if (!m) { main.replaceChildren(h('section', { class: 'page-hero container' }, h('p', { class: 'eyebrow' }, 'MODEL NOT FOUND'), h('h1', { class: 'page-title' }, tx('找不到这条模型记录', 'Model not found')), h('a', { class: 'btn btn-primary', href: url('model-database.html') }, t('backToModels')))); return; }
  const p = providers.find(x => x.id === m.providerId);
  document.title = m.name + ' — ModelAtlas';
  const copyId = h('button', { class: 'chip', type: 'button' }, icon('copy', 12), t('modelCopyId'));
  copyId.addEventListener('click', async () => { const ok = await copyText(m.modelId); toast(ok ? t('copied') : t('copyFailed')); });
  const spec = (label, value) => h('div', { class: 'panel' }, h('small', { class: 'eyebrow' }, label), h('p', { style: 'margin-top:8px;font-weight:650;word-break:break-word' }, value));
  const specs = h('div', { class: 'work-grid' },
    spec(tx('上下文窗口', 'Context window'), m.contextWindow ? Number(m.contextWindow).toLocaleString() + ' tokens' : '—'),
    spec(tx('最大输出', 'Max output'), m.maxOutput ? Number(m.maxOutput).toLocaleString() + ' tokens' : '—'),
    spec(tx('输入模态', 'Input modalities'), (m.inputModalities || []).map(x => langPick(MODALITY[x] || [x, x])).join(' · ')),
    spec(tx('输出模态', 'Output modalities'), (m.outputModalities || []).map(x => langPick(MODALITY[x] || [x, x])).join(' · ')),
    spec(t('modelAccess'), langPick(ACCESS[m.accessType] || [m.accessType, m.accessType])),
    spec(t('modelLifecycle'), langPick(LIFECYCLE[m.lifecycle] || [m.lifecycle, m.lifecycle])),
    spec(tx('价格 / 百万 tokens', 'Price / 1M tokens'), m.pricing ? '$' + m.pricing.inputPerMillionUsd + ' / $' + m.pricing.outputPerMillionUsd + (m.pricing.note ? ' (' + m.pricing.note + ')' : '') : '—'),
    spec(tx('权重', 'Weights'), m.weights || '—')
  );
  const links = h('div', { class: 'panel' }, h('h2', { class: 'panel-title' }, tx('官方来源', 'Official sources')), h('p', { class: 'panel-copy' }, m.license || ''), h('div', { class: 'link-grid' },
    h('a', { class: 'link-card', href: m.officialUrl, target: '_blank', rel: 'noopener noreferrer' }, h('span', { class: 'link-card-icon' }, icon('link', 17)), h('span', { class: 'link-card-body' }, h('strong', {}, tx('官方页面', 'Official page')), h('small', {}, m.officialUrl)), icon('arrow-up-right', 14)),
    h('a', { class: 'link-card', href: m.specsSourceUrl, target: '_blank', rel: 'noopener noreferrer' }, h('span', { class: 'link-card-icon' }, icon('book', 17)), h('span', { class: 'link-card-body' }, h('strong', {}, tx('规格来源', 'Specs source')), h('small', {}, m.specsSourceUrl)), icon('arrow-up-right', 14))
  ));
  const rels = (m.relations || []).length ? h('div', { class: 'panel' }, h('h2', { class: 'panel-title' }, tx('关联', 'Relations')), h('ul', { class: 'version-list' }, (m.relations || []).map(r => { const target = r.targetType === 'model' ? models.find(x => x.id === r.targetId) : getCatalog().works.find(x => x.id === r.targetId); return h('li', null, h('strong', {}, target ? (target.name || target.titleZh || target.title) : r.targetId), h('p', {}, [r.type, r.note].filter(Boolean).join(' · '))); }))) : null;
  main.replaceChildren(
    h('section', { class: 'page-hero container' }, h('a', { class: 'text-link', href: url('model-database.html') }, icon('arrow-left', 15), t('backToModels')), h('div', { class: 'work-hero-badges', style: 'margin-top:18px' }, h('span', { class: 'chip' }, p ? p.name : m.providerId), h('span', { class: 'chip chip-mode' }, langPick(SOURCE[m.sourceType] || [m.sourceType, m.sourceType])), h('span', { class: 'chip' }, t('modelReviewed') + ' ' + m.reviewedAt)), h('h1', { class: 'page-title' }, m.name), h('div', { class: 'model-id-line' }, h('code', {}, m.modelId), copyId), h('p', { class: 'page-lede' }, getLang() === 'zh' ? (m.summaryZh || m.summary) : m.summary)),
    h('div', { class: 'container home-section' }, h('div', { class: 'panel', style: 'margin-bottom:18px' }, h('div', { class: 'work-signals' }, (m.capabilities || []).map(c => h('span', { class: 'tag' }, c))), h('p', { class: 'panel-copy', style: 'margin-top:12px' }, (getLang() === 'zh' ? m.summary : m.summaryZh) || '')), specs, links, rels)
  );
}

main();
