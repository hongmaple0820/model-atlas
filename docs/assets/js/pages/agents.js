import { h, icon, copyText } from '../core/dom.js';
import { t, L, tx } from '../core/i18n.js';
import { BASE, url, workUrl } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, getModels, waitForData } from '../data/catalog.js';
import { workStats } from '../data/catalog-core.js';
import { searchWorks } from '../data/search.js';
import { sectionHead, workCard } from '../components/cards.js';
import { toast } from '../features/toast.js';
import { revealAll } from '../core/motion.js';

function abs(rel) {
  return new URL(rel, BASE).href;
}

function buildInstallPrompt(stats, modelsCount) {
  const skillJson = abs('api/skill.json');
  const skillHtml = abs('api/skill.html');
  const skillMd = abs('skills/model-atlas/SKILL.md');
  const indexJson = abs('api/index.json');
  const worksJson = abs('api/works.json');
  const worksHtml = abs('api/works.html');
  const promptsJson = abs('api/prompts.json');
  const modelsJson = abs('api/models.json');
  return tx(
`把 ModelAtlas（AI 作品盒子）按 agentskills.io 规范装成一个技能并直接用起来（纯静态公开接口，无需 API Key，CORS 全开）：
1) 优先读取规则包：${skillJson} —— application/json 按 RFC 8259 强制 UTF-8（不会乱码），一次返回 SKILL.md 全文与全部 4 份 references 细则；原始 Markdown 在 ${skillMd}。
2) 如果你的联网工具只抽网页正文、把 json/md 判成「无有效正文」，改读 HTML 镜像：${skillHtml}（规则）与 ${worksHtml}（作品表格）。
3) 能力与静态端点（一次 GET 全量拉取后本地筛选）：
   - 能力清单：${indexJson}
   - 作品检索（${stats.works} 件作品 / ${stats.playable} 个站内离线实验室）：${worksJson}
   - 提示词复用（${stats.originalPrompts} 条逐字原版提示词 + 改写模板）：${promptsJson}
   - 支撑模型注册表（${modelsCount} 个模型）：${modelsJson}
4) 策展审核与投稿：按 references/submit.md 先用 works.json 查重，再生成符合 Schema v2 的 JSON/Markdown 投稿草稿（已合并原 modelatlas-curator 能力）。
5) 必须遵守的红线：保留作者署名、证据状态（verified/community-reported/illustrative/needs-review）与许可；原版提示词逐字引用不得改写；stats 是抓取时点快照而非实时数据；不声称本站提供免费在线推理接口。`,
`Install ModelAtlas (AI Work Box) as a standard agentskills.io skill and use it right away (public static files, zero API key, CORS *):
1) Preferred rules bundle: ${skillJson} — RFC 8259 application/json guarantees UTF-8 and returns SKILL.md plus all 4 progressive-disclosure references in one request (raw Markdown: ${skillMd}).
2) If your web tool only extracts HTML body text and rejects json/md as empty, read the HTML mirrors instead: ${skillHtml} (rules) and ${worksHtml} (catalog table).
3) Capabilities & static endpoints (fetch once, filter locally):
   - Capability manifest: ${indexJson}
   - Works catalog (${stats.works} works / ${stats.playable} hosted interactive labs): ${worksJson}
   - Verbatim & adapted prompts (${stats.originalPrompts} verbatim original prompts): ${promptsJson}
   - Supporting model registry (${modelsCount} models): ${modelsJson}
4) Curation & submission: follow references/submit.md (deduplicate against works.json first, validate Schema v2, produce a JSON/Markdown submission draft — consolidates legacy modelatlas-curator).
5) Guardrails: always preserve creator attribution, evidence status and license; quote originalPrompt verbatim without rewriting; treat stats as dated snapshots; never claim ModelAtlas hosts a free inference API.`
  );
}

function buildCliInstallSnippet() {
  const skillMd = abs('skills/model-atlas/SKILL.md');
  const refsBase = abs('skills/model-atlas/references/');
  return [
    '# 1) Standard skills CLI (Claude Code / Codex / Cursor / Antigravity)',
    'npx skills add hongmaple0820/model-atlas --skill model-atlas',
    '',
    '# 2) Zero-Node direct download into your agent host skills folder (e.g. .agents/skills/model-atlas/)',
    'mkdir -p .agents/skills/model-atlas/references',
    `curl -fsSL "${skillMd}" -o .agents/skills/model-atlas/SKILL.md`,
    `for f in works prompts models submit; do curl -fsSL "${refsBase}$f.md" -o ".agents/skills/model-atlas/references/$f.md"; done`
  ].join('\n');
}

function mainSkillSection(stats, modelsCount) {
  const promptText = buildInstallPrompt(stats, modelsCount);
  const cliText = buildCliInstallSnippet();

  const copyPromptBtn = h('button', { class: 'btn btn-primary btn-lg', type: 'button' }, icon('copy', 16), t('skillCopyPrompt'));
  copyPromptBtn.addEventListener('click', async () => {
    const ok = await copyText(promptText);
    toast(ok ? t('skillPromptCopied') : t('copyFailed'));
  });

  const copyCliBtn = h('button', { class: 'btn btn-ghost btn-lg', type: 'button' }, icon('terminal', 16), t('skillCopyCli'));
  copyCliBtn.addEventListener('click', async () => {
    const ok = await copyText('npx skills add hongmaple0820/model-atlas --skill model-atlas');
    toast(ok ? t('copied') : t('copyFailed'));
  });

  const codeBox = h('pre', { class: 'skill-code-box', tabindex: '0' }, promptText);
  const tabBtns = [];
  const tabs = [
    {
      id: 'prompt',
      label: tx('对话 Agent 接入提示词（推荐）', 'Chat Agent Install Prompt (Recommended)'),
      content: promptText,
      copyLabel: t('skillCopyPrompt'),
      copyToast: t('skillPromptCopied')
    },
    {
      id: 'cli',
      label: tx('CLI / IDE 技能安装命令', 'CLI / IDE Skill Install'),
      content: cliText,
      copyLabel: t('skillCopyCli'),
      copyToast: t('copied')
    },
    {
      id: 'fetch',
      label: tx('单行 curl / fetch 验通', 'One-Line curl / fetch'),
      content: `curl -s "${abs('api/skill.json')}"\n\n# JS / TypeScript\nconst skill = await fetch("${abs('api/skill.json')}").then(r => r.json());\nconst { works } = await fetch("${abs('api/works.json')}").then(r => r.json());`,
      copyLabel: t('apiCopyCurl'),
      copyToast: t('copied')
    }
  ];

  let activeTab = tabs[0];
  const inlineCopyBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button' }, icon('copy', 14), activeTab.copyLabel);
  inlineCopyBtn.addEventListener('click', async () => {
    const ok = await copyText(activeTab.content);
    toast(ok ? activeTab.copyToast : t('copyFailed'));
  });

  const tabBar = h('div', { class: 'skill-tabs', role: 'tablist' }, tabs.map((tb, idx) => {
    const b = h('button', {
      class: 'skill-tab' + (idx === 0 ? ' is-active' : ''),
      type: 'button',
      role: 'tab',
      'aria-selected': idx === 0 ? 'true' : 'false'
    }, tb.label);
    b.addEventListener('click', () => {
      activeTab = tb;
      codeBox.textContent = tb.content;
      inlineCopyBtn.replaceChildren(icon('copy', 14), tb.copyLabel);
      tabBtns.forEach((el, i) => {
        el.classList.toggle('is-active', i === idx);
        el.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      });
    });
    tabBtns.push(b);
    return b;
  }));

  const directLinks = [
    ['api/skill.json', 'api/skill.json (UTF-8) ↗'],
    ['api/skill.html', tx('api/skill.html (HTML 镜像) ↗', 'api/skill.html (HTML Mirror) ↗')],
    ['skills/model-atlas/SKILL.md', 'SKILL.md ↗'],
    ['api/index.json', 'api/index.json ↗'],
    ['llms.txt', 'llms.txt ↗'],
    ['llms-full.txt', 'llms-full.txt ↗']
  ].map(([p, lbl]) => h('a', { class: 'skill-link-chip', href: abs(p), target: '_blank', rel: 'noopener noreferrer' }, lbl));

  return h('section', { class: 'home-section container' },
    h('article', { class: 'skill-main-card', 'data-reveal': '' },
      h('div', { class: 'skill-main-head' },
        h('div', { class: 'skill-badges' },
          h('code', { class: 'skill-id' }, 'model-atlas'),
          h('span', { class: 'chip chip-mode' }, 'AGENTSKILLS.IO · V4.0.0'),
          h('span', { class: 'chip chip-plain' }, tx('单一统一入口 · 4 大能力', '1 UNIFIED SKILL · 4 CAPABILITIES')),
          h('span', { class: 'chip chip-plain' }, 'ZERO API KEY · CORS *')
        ),
        h('div', { class: 'skill-main-cta' }, copyPromptBtn, copyCliBtn)
      ),
      h('h2', { class: 'skill-main-title' }, tx('一个标准化 Skill，直接接入任意 AI Agent', 'One Standardized Skill for Any AI Agent')),
      h('p', { class: 'skill-main-desc' }, tx(
        '已将原站内策展技能（modelatlas-curator）完整合并至 model-atlas 的 references/submit.md，消除双技能歧义。直接把下方接入提示词发给 ChatGPT、Claude、Gemini、Cursor、Codex 或 WorkBuddy，即可让 Agent 按标准协议调用本站全部能力。',
        'Consolidates legacy modelatlas-curator into references/submit.md so there is zero dual-skill ambiguity. Paste the prompt below into ChatGPT, Claude, Gemini, Cursor, Codex or WorkBuddy to connect immediately.'
      )),
      h('p', { class: 'skill-encoding-tip' },
        icon('info', 14),
        tx(
          '防乱码提示：机器读取优先走 api/skill.json（RFC 8259 强制 UTF-8，一次拿全 SKILL.md 与 4 份 references）；若抓取工具只认网页正文、把 JSON/MD 判空，改读 HTML 镜像 api/skill.html。',
          'Encoding & extractor note: prefer api/skill.json (RFC 8259 UTF-8, bundles SKILL.md + all 4 references); if your fetcher only parses HTML body text, use api/skill.html.'
        )
      ),
      h('div', { class: 'skill-tabs-row' }, tabBar, inlineCopyBtn),
      codeBox,
      h('div', { class: 'skill-links-row' }, directLinks)
    )
  );
}

function capabilitiesSection(stats, modelsCount) {
  const caps = [
    {
      key: '01 · WORKS',
      size: stats.works + ' works / ' + stats.playable + ' labs',
      title: tx('作品检索与站内实验室推荐', 'Works Discovery & Hosted Labs'),
      desc: tx('按模型、形态（站内可玩/视频/外站）、平台或关键词检索，返回规范详情页 workUrl、放映厅 playUrl 与抓取时点热度。', 'Filter curated works and interactive sandbox labs by model, mode, platform or keyword with canonical URLs and dated stats.'),
      api: 'api/works.json',
      mirror: 'api/works.html',
      ref: 'skills/model-atlas/references/works.md',
      samplePrompt: tx(
        `请先读取 ${abs('api/skill.json')} 与 ${abs('api/works.json')}，帮我找出 ModelAtlas 里所有「站内可玩（hosted-static）」的交互实验室以及跟 Midjourney 相关的代表作品，按规范附上作品链接与证据状态。`,
        `Read ${abs('api/skill.json')} and ${abs('api/works.json')}, then list all hosted-static interactive labs plus top Midjourney works on ModelAtlas with canonical links and evidence status.`
      )
    },
    {
      key: '02 · PROMPTS',
      size: stats.originalPrompts + ' verbatim',
      title: tx('原版提示词逐字复用', 'Verbatim & Adapted Prompts'),
      desc: tx('严格区分作者逐字原版提示词（original）与可替换变量的站方模板（adapted），完整附带出处 URL、原作者署名与内容许可。', 'Strictly separates verbatim creator prompts from adaptable templates with variables, provenance URLs, attribution and license.'),
      api: 'api/prompts.json',
      mirror: 'api/prompts.html',
      ref: 'skills/model-atlas/references/prompts.md',
      samplePrompt: tx(
        `请读取 ${abs('api/prompts.json')}，帮我挑选 3 条编程或设计相关的「原版提示词（kind=original）」，逐字原样放在代码块里，并注明作者、许可和 ModelAtlas 链接。`,
        `Fetch ${abs('api/prompts.json')} and return 3 coding or design verbatim original prompts (kind="original") unchanged in code blocks, with creator attribution, license and ModelAtlas URL.`
      )
    },
    {
      key: '03 · MODELS',
      size: modelsCount + ' models',
      title: tx('支撑模型与厂商索引', 'Supporting Model & Provider Registry'),
      desc: tx('查询模型家族、输入输出模态、访问类型（开源权重/闭源 API）、生命周期、官方文档与复核日期，绝不编造跑分。', 'Inspect model families, I/O modalities, open-weight/API access, lifecycle, official docs and review dates without fabricated ranks.'),
      api: 'api/models.json',
      mirror: null,
      ref: 'skills/model-atlas/references/models.md',
      samplePrompt: tx(
        `请读取 ${abs('api/models.json')}，整理 ModelAtlas 目前收录的开源权重（open-weights）模型清单，列出它们的模态、官方来源与复核日期。`,
        `Read ${abs('api/models.json')} and summarize the open-weights models recorded in ModelAtlas with modalities, official URLs and review dates.`
      )
    },
    {
      key: '04 · CURATE & SUBMIT',
      size: 'Schema v2',
      title: tx('策展审核与作品投稿（含原 Curator）', 'Curation, Review & Submission'),
      desc: tx('已整合原 modelatlas-curator 9 步审核流程：自动查重、校验双语字段与 HTTPS 域名、把控证据分级与安全边界，输出可直接提交的投稿草稿。', 'Absorbs legacy modelatlas-curator 9-step review: deduplicates against works.json, checks bilingual fields, evidence & safety boundaries, and drafts Schema v2 submissions.'),
      api: 'api/index.json',
      mirror: 'submit.html',
      ref: 'skills/model-atlas/references/submit.md',
      samplePrompt: tx(
        `请先读取 ${abs('api/skill.json')} 中的 references/submit.md 与 ${abs('api/works.json')}，帮我检查我要投稿的 AI 作品是否重复，并按 Schema v2 输出中英双语条目草稿与缺失证据检查清单。`,
        `Read references/submit.md inside ${abs('api/skill.json')} and check ${abs('api/works.json')} for duplicates, then draft a Schema v2 bilingual entry plus a missing-evidence checklist for my AI work.`
      )
    }
  ];

  return h('section', { class: 'home-section container' },
    sectionHead({
      title: tx('四大渐进式披露能力（Progressive Disclosure）', 'Four Progressive-Disclosure Capabilities'),
      copy: tx('Agent 先读主入口 SKILL.md / api/skill.json 判断意图，再按需加载对应细则，节省上下文 Token。点「复制示例问法」即可直接测试。', 'Agents load SKILL.md / api/skill.json first and fetch only the matching reference on demand. Copy any sample prompt to test immediately.')
    }),
    h('div', { class: 'cap-grid' }, caps.map(c => {
      const sampleBtn = h('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, icon('quote', 13), t('skillCopySample'));
      sampleBtn.addEventListener('click', async () => {
        const ok = await copyText(c.samplePrompt);
        toast(ok ? t('copied') : t('copyFailed'));
      });
      return h('article', { class: 'cap-card', 'data-reveal': '' },
        h('div', { class: 'cap-head' }, h('code', {}, c.key), h('span', { class: 'prompt-metrics' }, c.size)),
        h('h3', { class: 'cap-title' }, c.title),
        h('p', { class: 'cap-desc' }, c.desc),
        h('div', { class: 'cap-foot' },
          h('div', { class: 'cap-links' },
            h('a', { class: 'text-link', href: abs(c.api), target: '_blank', rel: 'noopener noreferrer' }, tx('JSON 接口 ↗', 'JSON ↗')),
            c.mirror ? h('a', { class: 'text-link', href: abs(c.mirror), target: '_blank', rel: 'noopener noreferrer' }, c.mirror.endsWith('.html') && c.mirror.startsWith('api/') ? tx('HTML 镜像 ↗', 'HTML ↗') : tx('投稿向导 ↗', 'Wizard ↗')) : null,
            h('a', { class: 'text-link', href: abs(c.ref), target: '_blank', rel: 'noopener noreferrer' }, tx('细则规则 ↗', 'Rules ↗'))
          ),
          sampleBtn
        )
      );
    }))
  );
}

function playgroundSection(catalog) {
  const input = h('input', {
    class: 'input pg-input',
    type: 'search',
    placeholder: tx('输入关键词试跑 Agent 检索结果，如 Midjourney、MoE、Linux、mode:hosted-static…', 'Type a query to simulate Agent retrieval, e.g. Midjourney, MoE, Linux, mode:hosted-static…'),
    'aria-label': t('search'),
    value: 'mode:hosted-static'
  });
  const jsonOut = h('pre', { class: 'api-preview pg-json', tabindex: '0' });
  const cardsHost = h('div', { class: 'pg-cards-grid' });

  const presets = ['mode:hosted-static', 'Midjourney', 'MoE', 'Linux', 'Veo', 'has:original'];
  const presetBar = h('div', { class: 'pg-presets' }, presets.map(q => {
    const b = h('button', { class: 'palette-op-chip', type: 'button' }, q);
    b.addEventListener('click', () => { input.value = q; run(); });
    return b;
  }));

  function run() {
    const q = input.value.trim();
    if (!q) {
      jsonOut.textContent = JSON.stringify({
        hint: tx('输入关键词运行，此处实时展示 Agent 检索后拿到的结构化 JSON 与作品卡片', 'Enter a keyword to inspect the exact compact JSON and work cards an Agent gets'),
        endpoint: 'GET ' + abs('api/works.json'),
        matched: 0,
        results: []
      }, null, 2);
      cardsHost.replaceChildren();
      return;
    }
    const matched = searchWorks(catalog.works, catalog.authors, q);
    const top = matched.slice(0, 3);
    const payload = {
      skill: 'model-atlas',
      query: q,
      endpoint: 'GET ' + abs('api/works.json') + ' -> BM25F local filter',
      totalMatched: matched.length,
      showing: top.length,
      results: top.map(w => ({
        id: w.id,
        title: L(w, 'title'),
        mode: (w.demo && w.demo.mode) || '',
        category: w.category,
        status: w.status,
        models: w.models || [],
        author: w.author ? L(w.author, 'name') : '',
        hasOriginalPrompt: !!w.hasOriginalPrompt,
        workUrl: workUrl(w.id),
        playUrl: (w.demo && (w.demo.mode === 'hosted-static' || w.demo.mode === 'video')) ? abs('play.html?id=' + encodeURIComponent(w.id)) : null,
        ogImage: abs('work/' + w.id + '/og.svg')
      }))
    };
    jsonOut.textContent = JSON.stringify(payload, null, 2);
    cardsHost.replaceChildren(...top.map(w => workCard(w, { compact: true, query: q })));
    revealAll(cardsHost);
  }

  const copyOutBtn = h('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, icon('copy', 13), tx('复制返回 JSON', 'Copy JSON'));
  copyOutBtn.addEventListener('click', async () => {
    const ok = await copyText(jsonOut.textContent);
    toast(ok ? t('copied') : t('copyFailed'));
  });

  const form = h('form', { class: 'pg-form', role: 'search' },
    input,
    h('button', { class: 'btn btn-primary', type: 'submit' }, icon('zap', 15), tx('运行试跑', 'Run query')),
    copyOutBtn
  );
  form.addEventListener('submit', e => { e.preventDefault(); run(); });
  input.addEventListener('input', () => run());
  run();

  return h('section', { class: 'home-section container' },
    sectionHead({
      title: tx('Agent 检索试跑台（Live Playground）', 'Agent Retrieval Playground'),
      copy: tx('直接预览 Agent 拉取 /api/works.json 并按技能规则检索时拿到的精简 JSON 结构与对应作品卡。', 'Simulate what an Agent receives when querying /api/works.json — inspect both the compact JSON payload and rendered work cards.')
    }),
    h('div', { class: 'pg-box', 'data-reveal': '' },
      form,
      presetBar,
      h('div', { class: 'pg-split' }, jsonOut, cardsHost)
    )
  );
}

function endpointCard(ep, previewEl) {
  const fullUrl = abs(ep.path);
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
        previewEl.textContent = '// ' + tx('本地源码预览模式下尚未生成 dist/api/，运行 npm run sync 或 npm run dev 后即可实时拉取静态 JSON。', 'In direct docs/ preview mode, run `npm run sync` or `npm run dev` to serve generated /api/*.json endpoints.') + '\n// Error: ' + String(err);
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
    { path: 'api/skill.json', format: 'JSON · agentskills.io', previewable: true, desc: tx('RFC 8259 UTF-8 保险通道：一次返回 SKILL.md 全文、4 份 references 与一键接入提示词。', 'RFC 8259 UTF-8 safe bundle returning SKILL.md, all 4 references and install prompts in one request.') },
    { path: 'api/index.json', format: 'JSON · UTF-8', previewable: true, desc: tx('能力清单、实时条目计数、构建哈希与全部端点索引。', 'Capability manifest, live counts, build hash and full endpoint directory.') },
    { path: 'api/works.json', format: 'JSON · ' + stats.works + ' works', previewable: true, desc: tx('全量作品结构化目录，含双语元数据、形态、模型、作者、日期快照热度与规范 URL。', 'Full structured works catalog with bilingual metadata, modes, models, authors, dated stats and canonical URLs.') },
    { path: 'api/prompts.json', format: 'JSON · ' + stats.originalPrompts + ' verbatim', previewable: true, desc: tx('原版逐字提示词与站方改写模板严格分离导出，附带变量定义、出处与许可。', 'Verbatim original prompts and editorial adaptable templates strictly separated, with variables and provenance.') },
    { path: 'api/models.json', format: 'JSON · ' + models.length + ' models', previewable: true, desc: tx('支撑模型与厂商注册表，含模态、访问类型、生命周期与复核日期。', 'Supporting model and provider registry with modalities, access types, lifecycle and review dates.') },
    { path: 'api/collections.json', format: 'JSON · ' + catalog.collections.length + ' sets', previewable: true, desc: tx('编辑策展合集与站内交互实验室专题索引。', 'Curated editorial collections and interactive hosted labs index.') },
    { path: 'api/skill.html', format: 'HTML Mirror', previewable: false, desc: tx('Skill 规则与 4 份细则的纯 HTML 正文镜像，供只抽网页正文的联网工具读取。', 'Plain HTML mirror of SKILL.md and all 4 references for HTML-only web extractors.') },
    { path: 'api/works.html', format: 'HTML Mirror', previewable: false, desc: tx('将全量作品目录渲染为干净的语义化 HTML 表格镜像。', 'Semantic HTML table mirror of all works for HTML-only web extractors.') },
    { path: 'llms.txt', format: 'TEXT · llms.txt', previewable: true, desc: tx('遵循 llms.txt 规范的精简导航索引，另提供全量上下文版 /llms-full.txt。', 'Concise llms.txt directory pointing to static JSON APIs, HTML mirrors and /llms-full.txt.') }
  ];

  const previewEl = h('pre', { class: 'api-preview', tabindex: '0' },
    tx('// 点击上方任意端点的「实时预览」，在线拉取真实构建产物。\n// 所有 /api/*.json 端点均配置 Access-Control-Allow-Origin: * 且免鉴权。', '// Click "Live preview" on any endpoint above to inspect live build output.\n// All /api/*.json endpoints ship with Access-Control-Allow-Origin: * and require zero auth.')
  );

  const hero = h('section', { class: 'page-hero container' },
    h('h1', { class: 'page-title' }, t('agentsTitle')),
    h('p', { class: 'page-lede' }, t('agentsLede'))
  );

  const devEndpointsSec = h('section', { class: 'home-section container' },
    sectionHead({
      title: tx('底层静态端点与实时响应校验（开发者）', 'Underlying Static Endpoints & Live Inspector'),
      copy: tx('所有静态 JSON / HTML 镜像均由 npm run sync 从单一数据源构建，零后端、零漂移。', 'All static JSON & HTML mirrors are generated atomically by `npm run sync` from the single catalog source.')
    }),
    h('div', { class: 'api-grid' }, endpoints.map(ep => endpointCard(ep, previewEl))),
    previewEl
  );

  main.replaceChildren(
    hero,
    mainSkillSection(stats, models.length),
    capabilitiesSection(stats, models.length),
    playgroundSection(catalog),
    devEndpointsSec
  );
  revealAll(main);
}

main().catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')))); });
