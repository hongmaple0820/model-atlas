import { h, icon, copyText } from '../core/dom.js';
import { t, tx } from '../core/i18n.js';
import { BASE, url } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, getModels, waitForData } from '../data/catalog.js';
import { workStats } from '../data/catalog-core.js';
import { sectionHead } from '../components/cards.js';
import { toast } from '../features/toast.js';
import { revealAll } from '../core/motion.js';

function endpointCard(ep, previewEl) {
  const fullUrl = new URL(ep.path, BASE).href;
  const copyUrlBtn = h('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, icon('copy', 13), t('apiCopyUrl'));
  copyUrlBtn.addEventListener('click', async () => { const ok = await copyText(fullUrl); toast(ok ? t('copied') : t('copyFailed')); });

  const copyCurlBtn = h('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, icon('terminal', 13), t('apiCopyCurl'));
  copyCurlBtn.addEventListener('click', async () => { const ok = await copyText(`curl -s "${fullUrl}"`); toast(ok ? t('copied') : t('copyFailed')); });

  const previewBtn = ep.previewable ? h('button', { class: 'btn btn-primary btn-sm', type: 'button' }, icon('eye', 13), t('apiPreview')) : null;
  if (previewBtn) {
    previewBtn.addEventListener('click', async () => {
      previewEl.textContent = t('apiLoading') + ' ' + fullUrl;
      previewEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      try {
        const res = await fetch(fullUrl);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const text = await res.text();
        previewEl.textContent = text.length > 6000 ? text.slice(0, 6000) + '\n\n/* … truncated preview (' + text.length + ' chars total) */' : text;
      } catch (err) {
        previewEl.textContent = '// ' + tx('本地源码预览模式下尚未生成 dist/api/，运行 npm run build 或 npm run dev 后即可实时拉取静态 JSON。', 'In direct docs/ preview mode, run `npm run build` or `npm run dev` to serve generated /api/*.json endpoints.') + '\n// Error: ' + String(err);
      }
    });
  }

  return h('article', { class: 'api-card', 'data-reveal': '' },
    h('div', { class: 'api-card-head' },
      h('span', { class: 'api-method' }, ep.method || 'GET'),
      h('span', { class: 'prompt-metrics' }, ep.format)
    ),
    h('a', { class: 'api-path', href: fullUrl, target: '_blank', rel: 'noopener noreferrer' }, '/' + ep.path),
    h('p', { class: 'api-desc' }, ep.desc),
    h('div', { class: 'api-actions' }, previewBtn, copyUrlBtn, copyCurlBtn)
  );
}

async function main() {
  mountShell({ page: 'agents' });
  await waitForData();
  const catalog = getCatalog();
  const models = getModels();
  const stats = workStats(catalog.works);
  const main = document.getElementById('main');

  const endpoints = [
    { path: 'api/index.json', format: 'JSON · UTF-8', previewable: true, desc: tx('能力清单、实时条目计数、构建哈希与全部端点索引。Agent 接入第一跳。', 'Capability manifest, live counts, build hash and full endpoint directory. First stop for any agent.') },
    { path: 'api/works.json', format: 'JSON · ' + stats.works + ' works', previewable: true, desc: tx('全量作品结构化目录，含双语标题/简介、形态、模型、作者、日期快照热度、试玩直链与规范 URL。', 'Full structured works catalog with bilingual metadata, modes, models, authors, dated stats and canonical URLs.') },
    { path: 'api/prompts.json', format: 'JSON · ' + stats.originalPrompts + ' verbatim', previewable: true, desc: tx('原版逐字提示词与站方改写模板严格分离导出，附带变量定义、出处与许可。', 'Verbatim original prompts and editorial adaptable templates strictly separated, with variables, provenance and license.') },
    { path: 'api/skill.json', format: 'JSON · agentskills.io', previewable: true, desc: tx('RFC 8259 UTF-8 保险通道：一次返回 SKILL.md 全文与 4 份渐进式披露 references，杜绝中文 GBK 乱码。', 'RFC 8259 UTF-8 safe bundle containing SKILL.md plus all 4 progressive-disclosure references in one request.') },
    { path: 'api/models.json', format: 'JSON · ' + models.length + ' models', previewable: true, desc: tx('支撑模型与厂商注册表，含模态、访问类型、生命周期与复核日期。', 'Supporting model and provider registry with modalities, access types, lifecycle and review dates.') },
    { path: 'api/collections.json', format: 'JSON · ' + catalog.collections.length + ' sets', previewable: true, desc: tx('编辑策展合集与站内交互实验室专题索引。', 'Curated editorial collections and interactive hosted labs index.') },
    { path: 'api/works.html', format: 'HTML Mirror', previewable: false, desc: tx('供只抽取网页正文的抓取器使用：将全量作品目录渲染为干净的语义化 HTML 表格。', 'Semantic HTML table mirror of all works for web fetchers that ignore JSON/Markdown.') },
    { path: 'api/skill.html', format: 'HTML Mirror', previewable: false, desc: tx('Skill 规则与 4 份细则的纯 HTML 正文镜像，确保任何联网工具都能完整读到接入规范。', 'Plain HTML mirror of SKILL.md and all references for HTML-only web extractors.') },
    { path: 'llms.txt', format: 'TEXT · llms.txt', previewable: true, desc: tx('遵循 llms.txt 规范的精简导航索引，另提供全量上下文版 /llms-full.txt。', 'Concise llms.txt directory pointing to static JSON APIs, HTML mirrors and /llms-full.txt.') }
  ];

  const previewEl = h('pre', { class: 'api-preview', tabindex: '0' },
    tx('// 点击上方任意端点的「实时预览」，或直接复制 curl 命令测试。\n// 所有 /api/*.json 端点均配置 Access-Control-Allow-Origin: * 且免鉴权。', '// Click "Live preview" on any endpoint above, or copy a curl command.\n// All /api/*.json endpoints ship with Access-Control-Allow-Origin: * and require zero auth.')
  );

  const hero = h('section', { class: 'page-hero container' },
    h('h1', { class: 'page-title' }, t('agentsTitle')),
    h('p', { class: 'page-lede' }, t('agentsLede')),
    h('div', { class: 'hero-quick' },
      h('a', { class: 'pill pill-action', href: url('api/index.json'), target: '_blank', rel: 'noopener noreferrer' }, icon('cpu', 13), 'GET /api/index.json'),
      h('a', { class: 'pill', href: url('api/skill.json'), target: '_blank', rel: 'noopener noreferrer' }, icon('book', 13), 'GET /api/skill.json'),
      h('a', { class: 'pill', href: url('llms.txt'), target: '_blank', rel: 'noopener noreferrer' }, icon('code', 13), 'llms.txt')
    )
  );

  const gridSec = h('section', { class: 'home-section container' },
    sectionHead({ title: tx('开放静态端点清单', 'Open Static Endpoints'), copy: tx('所有静态文件在构建期与站点同步生成，零后端、零 API Key、永不漂移。', 'Generated atomically from the single catalog source during build — zero backend, zero API keys, zero drift.') }),
    h('div', { class: 'api-grid' }, endpoints.map(ep => endpointCard(ep, previewEl)))
  );

  const previewSec = h('section', { class: 'home-section container' },
    sectionHead({ title: tx('实时响应预览', 'Live Response Inspector'), copy: tx('在浏览器内直接检查任意静态端点的真实返回结构。', 'Inspect the exact payload of any static endpoint directly in your browser.') }),
    previewEl
  );

  main.replaceChildren(hero, gridSec, previewSec);
  revealAll(main);
}

main().catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')))); });
