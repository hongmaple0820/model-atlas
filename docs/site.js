(() => {
  const catalog = Array.isArray(window.MODELATLAS_CATALOG) ? window.MODELATLAS_CATALOG : [];
  const authors = Array.isArray(window.MODELATLAS_AUTHORS) ? window.MODELATLAS_AUTHORS : [];
  const $ = (id) => document.getElementById(id);
  let language = "en";
  let activeFilter = "all";
  const copy = {
    en: {navDemos:"Demos",navPrompts:"Prompts",navWorkflows:"Workflows",navSkills:"Agent Skills",navContribute:"Contribute",eyebrow:"THE OPEN AI FIELD GUIDE",heroTitle:"Explore models.<br><em>Discover possibilities.</em>",heroCopy:"A practical atlas of real AI demos, reusable prompts, workflows, and agent-ready skills.",explorePrompts:"Explore prompts",demosTitle:"Model demos",demosCopy:"See what models can do — and how each result was made.",promptsTitle:"Prompts to build on",promptsCopy:"Copy, customize variables, and take a strong starting point to your model.",workflowsTitle:"From one prompt to a repeatable workflow.",workflowsCopy:"Document the steps, hand-offs, checks, and constraints that make useful AI work repeatable.",skillsTitle:"Skills that travel with you",skillsCopy:"Portable instructions for Claude Code, Codex, Gemini CLI, Cursor, and compatible agents.",skillDesc:"Curate and validate demos, prompts, workflows, and contributions.",contributeTitle:"Good discoveries deserve to be shared.",contributeCopy:"Contribute a tested demo, a useful prompt, or a workflow someone else can reproduce.",contributeButton:"Read contribution guide ↗",remixNote:"Remix prepares a prompt locally. Generation happens in your chosen model; no API key is required by this site."},
    zh: {navDemos:"模型案例",navPrompts:"提示词",navWorkflows:"工作流",navSkills:"Agent 技能",navContribute:"参与共建",eyebrow:"开放的 AI 实践图鉴",heroTitle:"探索模型。<br><em>发现无限可能。</em>",heroCopy:"汇集真实 AI 案例、可复用提示词、工作流与 Agent 技能的实践知识库。",explorePrompts:"探索提示词",demosTitle:"模型案例",demosCopy:"看看模型能做什么，也看看每个结果是如何实现的。",promptsTitle:"值得复用的提示词",promptsCopy:"复制提示词、填写变量，把优质起点带到你常用的模型中。",workflowsTitle:"从一条提示词，到可复用的工作流。",workflowsCopy:"记录步骤、交接、检查与约束，让有效的 AI 实践能够稳定复现。",skillsTitle:"可随身迁移的 Skills",skillsCopy:"面向 Claude Code、Codex、Gemini CLI、Cursor 等兼容 Agent 的可移植指令。",skillDesc:"整理、校验模型案例、提示词、工作流与社区贡献。",contributeTitle:"好的发现，值得分享。",contributeCopy:"贡献一个实测案例、一条实用提示词，或一套别人也能复现的工作流。",contributeButton:"查看贡献指南 ↗",remixNote:"同款改写会在本地准备提示词。实际生成由你选择的模型完成，本网站不要求 API Key。"}
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const localize = (item, key) => language === "zh" && item[key+"Zh"] ? item[key+"Zh"] : item[key];
  function renderCards(type, target) {
    const q = ($("searchInput")?.value || "").toLowerCase().trim();
    const items = catalog.filter(item => item.type === type && (activeFilter === "all" || type !== "demo" || item.category === activeFilter) && [item.title,item.titleZh,item.summary,item.summaryZh,...(item.tags||[])].join(" ").toLowerCase().includes(q));
    $(target).innerHTML = items.length ? items.map(item => { const author=authors.find(a=>a.id===item.authorId); return `<article class="item-card"><div class="meta">${esc(item.category)} / ${esc(item.status)}</div><h3>${esc(localize(item,"title"))}</h3><p>${esc(localize(item,"summary"))}</p>${author?`<a class="card-author" href="author.html?id=${encodeURIComponent(author.id)}">${language==="zh"?"作者":"By"} · ${esc(localize(author,"name"))}</a>`:""}<div class="tags">${(item.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div><div class="card-actions"><a class="small-action" href="item.html?id=${encodeURIComponent(item.id)}">${language==="zh"?"查看详情 ↗":"View details ↗"}</a>${type==="prompt" ? `<button class="small-action" data-remix="${esc(item.id)}">${language==="zh"?"改写提示词 ↗":"Remix ↗"}</button>` : ""}<a class="small-action" href="${esc(item.source)}" target="_blank" rel="noreferrer">${language==="zh"?"查看源文件 ↗":"Source ↗"}</a></div></article>`; }).join("") : '<div class="empty">No matching entries yet. Try another search or contribute one.</div>';
    const count = type === "demo" ? $("demoCount") : $("promptCount");
    if (count) count.textContent = String(items.length).padStart(2,"0");
  }
  function render() { renderCards("demo","demoGrid"); renderCards("prompt","promptGrid"); }
  function setLanguage(next) {
    language = next; document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
    document.querySelectorAll("[data-i18n]").forEach(el => { const value=copy[language][el.dataset.i18n]; if(value) el.innerHTML=value; });
    $("langToggle").textContent = next === "zh" ? "EN" : "中文"; render();
  }
  function openRemix(id) {
    const item = catalog.find(x => x.id === id); if (!item) return;
    $("remixTitle").textContent = localize(item,"title");
    $("variableFields").innerHTML = (item.variables||[]).map(v => `<div class="field"><label for="var-${esc(v.name)}">${esc(v.label)}</label><input id="var-${esc(v.name)}" data-var="${esc(v.name)}" placeholder="${esc(v.placeholder||"")}" ${v.required?"required":""}></div>`).join("");
    const update = () => { let text=item.prompt; (item.variables||[]).forEach(v => { const val=$("var-"+v.name)?.value || v.placeholder || ""; text=text.split("{{"+v.name+"}}").join(val); }); $("promptOutput").value=text; };
    $("variableFields").querySelectorAll("input").forEach(el=>el.addEventListener("input",update)); update();
    $("openRawPrompt").onclick = () => window.open(item.source,"_blank","noopener");
    $("copyPrompt").onclick = async () => { try { await navigator.clipboard.writeText($("promptOutput").value); $("copyPrompt").textContent = language==="zh"?"已复制":"Copied"; } catch { $("promptOutput").focus(); $("promptOutput").select(); $("copyPrompt").textContent=language==="zh"?"请手动复制":"Select and copy"; } };
    $("remixDialog").showModal();
  }
  $("langToggle").addEventListener("click",()=>setLanguage(language==="en"?"zh":"en"));
  $("searchInput").addEventListener("input",render);
  $("typeFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();});
  document.addEventListener("click",e=>{const b=e.target.closest("[data-remix]");if(b)openRemix(b.dataset.remix);});
  setLanguage("en");
})(); 
