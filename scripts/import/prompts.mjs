const RAW = 'https://raw.githubusercontent.com/f/awesome-chatgpt-prompts/main/prompts.csv';
const REPO = 'https://github.com/f/awesome-chatgpt-prompts';
const today = () => new Date().toISOString().slice(0, 10);
const slug = s => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

function parseCsv(text) {
  const rows = [];
  let row = []; let field = ''; let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (ch === '\r') { /* skip */ }
      else field += ch;
    }
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function categoryFor(act) {
  const a = act.toLowerCase();
  if (/developer|programmer|code|engineer|sql|terminal|regex|stack|web|frontend|backend|linux|machine learning|ai|cyber/.test(a)) return 'code';
  if (/design|logo|ui|ux|interior|architect/.test(a)) return 'design';
  if (/research|academic|scientist|data|statistic|math/.test(a)) return 'research';
  if (/translator|writer|poet|journalist|copywriter|editor|proofread|essay/.test(a)) return 'text';
  return 'text';
}

export async function collect({ target = 24 } = {}) {
  const res = await fetch(RAW, { signal: AbortSignal.timeout(60000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; ModelAtlasImport/1.0)' } });
  if (!res.ok) throw new Error('prompts csv ' + res.status);
  const text = await res.text();
  const rows = parseCsv(text);
  const header = rows[0].map(h => h.trim().toLowerCase());
  const col = name => header.indexOf(name);
  const iAct = col('act'); const iPrompt = col('prompt'); const iContrib = col('contributor');
  if (iAct < 0 || iPrompt < 0) throw new Error('prompts csv: unexpected columns');
  const works = [];
  const authors = [];
  const authorIds = new Set(['f']);
  const seenActs = new Set();
  for (const row of rows.slice(1)) {
    if (works.length >= target) break;
    const act = (row[iAct] || '').trim();
    const prompt = (row[iPrompt] || '').trim();
    const contributor = iContrib >= 0 ? (row[iContrib] || '').trim() : '';
    if (!act || !prompt || prompt.length < 150 || prompt.length > 2500) continue;
    const key = slug(act);
    if (!key || seenActs.has(key)) continue;
    seenActs.add(key);
    const authorId = contributor && /^[a-zA-Z0-9 _.-]+$/.test(contributor) ? 'awesome-' + slug(contributor) : 'f';
    if (contributor && !authorIds.has(authorId)) {
      authorIds.add(authorId);
      authors.push({
        id: authorId,
        name: contributor,
        nameZh: contributor,
        bio: 'awesome-chatgpt-prompts contributor (CC0 collection).',
        bioZh: 'awesome-chatgpt-prompts 合集贡献者（CC0）。',
        website: REPO
      });
    }
    works.push({
      id: 'awesome-' + key,
      type: 'work',
      category: categoryFor(act),
      status: 'community-reported',
      title: 'Act as ' + act + ' — original prompt',
      titleZh: '扮演 ' + act + ' — 原版提示词',
      summary: 'A verbatim CC0 prompt from the awesome-chatgpt-prompts collection: act as ' + act + '.',
      summaryZh: '来自 CC0 合集 awesome-chatgpt-prompts 的原版提示词：扮演 ' + act + '。',
      tags: ['prompt', 'original-prompt', 'cc0', categoryFor(act)],
      authorId,
      attribution: { workType: 'curated', submittedBy: 'ModelAtlas import', license: 'CC0 1.0', upstreamSource: REPO },
      version: '1.0.0', updatedAt: today(),
      changelog: [{ version: '1.0.0', date: today(), note: 'Imported from the CC0 awesome-chatgpt-prompts collection.' }],
      relations: [],
      editorialPick: false,
      source: REPO,
      links: { sourceCode: REPO, originalPost: REPO },
      originalPrompt: { text: prompt, language: 'en', attribution: 'source-quoted', sourceUrl: REPO },
      evidence: 'Community reported: quoted verbatim from the public CC0 awesome-chatgpt-prompts collection.'
    });
  }
  return { works, authors, meta: { source: 'awesome-chatgpt-prompts', scanned: rows.length - 1, works: works.length } };
}
