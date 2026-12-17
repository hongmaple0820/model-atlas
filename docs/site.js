(() => {
  const catalog = Array.isArray(window.MODELATLAS_CATALOG) ? window.MODELATLAS_CATALOG : [];
  const authors = Array.isArray(window.MODELATLAS_AUTHORS) ? window.MODELATLAS_AUTHORS : [];
  const $ = id => document.getElementById(id);
  let language = "zh";
  let activeFilter = "all";
  const copy = {
    zh: {
      navDiscover:"发现",navModels:"模型",navDemos:"案例",navPrompts:"提示词",navWorkflows:"工作流",navAgents:"Agent",submit:"提交内容 ↗",
      eyebrow:"AI SHOWCASE & REUSE PLATFORM",eyebrowSub:"发现 · 验证 · 创造",heroTitle:"发现值得体验的 AI 作品。<br><em>看见灵感，也带走方法。</em>",heroCopy:"直接体验 AI Demo，观看创作案例，查看作者原版提示词、项目官网与源码。",searchButton:"搜索",popularSearches:"热门方向",
      intentTitle:"从作品开始，找到你想创造的东西。",intentCopy:"先看真实作品，再决定使用什么模型和工具。",intentImage:"生成图像与视觉设计",intentImageSub:"模型 · 提示词 · 实例",intentVideo:"制作视频与动态内容",intentVideoSub:"视频模型 · 镜头工作流",intentCode:"编程与 Agent 自动化",intentCodeSub:"模型 · Agent · Skills",intentResearch:"研究、分析与推理",intentResearchSub:"推理模型 · 研究工作流",
      modelTitle:"模型图鉴",allModels:"探索模型与厂商目录 ↗",modelPanelTitle:"不只知道模型名字，<br>还要知道它适合什么。",modelPanelCopy:"按提供方、模态、访问方式和证据状态探索模型。模型详情将标明官方来源与最近复核时间。",exploreDirectory:"进入模型目录",
      demosTitle:"发现 AI 作品与 Demo",demosCopy:"站内运行、外部网站、B站、抖音、X、YouTube 等演示入口，以及作者、原版提示词和源码。",promptsTitle:"原版提示词与 Remix",promptsCopy:"优先保留作者原文与出处；在明确标注的基础上复制、填写变量和二次改编。",
      workflowTitle:"把一次成功，<br><em>变成可复用的流程。</em>",workflowCopy:"从模型选择、提示词、工具调用到质量检查，沉淀真正可执行的 AI 工作流。",browseWorkflows:"浏览工作流",stepInput:"明确目标与约束",stepModel:"选择模型与工具",stepExecute:"执行与迭代",stepVerify:"验证并沉淀结果",
      agentTitle:"让 Agent 也能使用 ModelAtlas",agentCopy:"面向 Claude Code、Codex、Cursor 等工具，逐步开放结构化数据与可调用接口。",mcpTitle:"MCP 服务",mcpCopy:"让 Agent 搜索模型、查询案例、获取提示词与工作流。",planned:"规划中 · 未开放",apiTitle:"开放数据与 API",apiCopy:"稳定的数据结构、来源字段与机器可读导出。",available:"静态目录可浏览",skillTitle:"Agent Skills",skillCopy:"把 ModelAtlas 的策展规范和工作流带入你的 Agent。",viewSkills:"查看 Skills ↗",
      communityTitle:"把你的 AI 作品带到 ModelAtlas。",communityCopy:"提交可体验 Demo、外部演示、原版提示词、作者主页、官网与源码。我们保留原始出处和内容归属。",submitDiscovery:"提交你的发现 ↗",footerLine:"为人和 Agent 构建的 AI 模型发现平台。",remixNote:"提示词改写在本地完成。实际生成由你选择的模型完成，本网站不要求 API Key。"
    },
    en: {
      navDiscover:"Discover",navModels:"Models",navDemos:"Showcases",navPrompts:"Prompts",navWorkflows:"Workflows",navAgents:"Agents",submit:"Submit ↗",
      eyebrow:"AI MODEL DISCOVERY PLATFORM",eyebrowSub:"Discover · Verify · Create",heroTitle:"Discover AI work worth experiencing.<br><em>Find inspiration. Take the method with you.</em>",heroCopy:"Launch interactive demos, watch creator showcases, inspect original prompts, project sites and source code.",searchButton:"Search",popularSearches:"Explore",
      intentTitle:"Start with a work. Find what you want to create.",intentCopy:"Explore real outputs first, then choose the models and tools behind them.",intentImage:"Create images & visual design",intentImageSub:"Models · Prompts · Examples",intentVideo:"Make video & motion content",intentVideoSub:"Video models · Shot workflows",intentCode:"Code & agent automation",intentCodeSub:"Models · Agents · Skills",intentResearch:"Research, analysis & reasoning",intentResearchSub:"Reasoning models · Research flows",
      modelTitle:"Model Atlas",allModels:"Explore models & providers ↗",modelPanelTitle:"Go beyond model names.<br>Find what each one is good at.",modelPanelCopy:"Explore by provider, modality, access and evidence status. Model pages will show official sources and review dates.",exploreDirectory:"Explore model directory",
      demosTitle:"Discover AI works & demos",demosCopy:"Hosted demos, external sites, Bilibili, TikTok, X and YouTube — with creators, original prompts and source links.",promptsTitle:"Original prompts & remix",promptsCopy:"Preserve creator wording and provenance, then copy, parameterize or adapt with clear attribution.",
      workflowTitle:"Turn one success<br><em>into a repeatable workflow.</em>",workflowCopy:"Capture model choices, prompts, tool calls and quality checks as executable AI workflows.",browseWorkflows:"Browse workflows",stepInput:"Define goal & constraints",stepModel:"Choose models & tools",stepExecute:"Execute & iterate",stepVerify:"Verify & document",
      agentTitle:"Bring ModelAtlas to your agents",agentCopy:"Structured data and callable interfaces for Claude Code, Codex, Cursor and more.",mcpTitle:"MCP server",mcpCopy:"Let agents search models, examples, prompts and workflows.",planned:"Planned · Not available yet",apiTitle:"Open data & API",apiCopy:"Stable schemas, provenance fields and machine-readable exports.",available:"Static directory available",skillTitle:"Agent Skills",skillCopy:"Bring ModelAtlas curation rules and workflows into your agent.",viewSkills:"Explore Skills ↗",
      communityTitle:"Bring your AI work to ModelAtlas.",communityCopy:"Submit playable demos, external showcases, original prompts, creator profiles, project sites and source code.",submitDiscovery:"Submit a discovery ↗",footerLine:"An AI discovery platform for people and agents.",remixNote:"Prompt remixing happens locally. Generation runs in your chosen model; this site requires no API key."
    }
  };
  const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const localize = (item,key) => language==="zh" && item[key+"Zh"] ? item[key+"Zh"] : item[key];
  function renderCards(type,target) {
    const q = ($("searchInput")?.value || "").toLowerCase().trim();
    const items = catalog.filter(item => item.type===type && (activeFilter==="all" || type!=="demo" || item.category===activeFilter) &&
      [item.title,item.titleZh,item.summary,item.summaryZh,item.category,...(item.tags||[]),...Object.values(item.links||{}),item.authorId,authors.find(a=>a.id===item.authorId)?.name,authors.find(a=>a.id===item.authorId)?.nameZh].join(" ").toLowerCase().includes(q));
    $(target).innerHTML = items.length ? items.map(item => {
      const author=authors.find(a=>a.id===item.authorId);
      const state = item.status==="verified" ? (language==="zh"?"已验证":"Verified") : item.status==="illustrative" ? (language==="zh"?"示例内容":"Illustrative") : (language==="zh"?"待核验":"Needs review");
      const cover = item.demo?.coverImage && /^https:\/\//i.test(item.demo.coverImage) ? `<img class="showcase-card-cover" src="${esc(item.demo.coverImage)}" alt="" loading="lazy">` : "";\n      const mode = item.demo?.mode ? `<span class="showcase-mode">${esc(item.demo.mode)}</span>` : "";\n      return `<article class="item-card platform-item-card">${cover}<div class="platform-card-meta"><span>${esc(item.category)} ${mode}</span><span class="evidence-state">${esc(state)}</span></div><h3>${esc(localize(item,"title"))}</h3><p>${esc(localize(item,"summary"))}</p>${author?`<span class="card-author">${language==="zh"?"作者":"By"} · ${esc(localize(author,"name"))}</span>`:""}<div class="tags">${(item.tags||[]).slice(0,4).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div><div class="card-actions"><a class="small-action" href="item.html?id=${encodeURIComponent(item.id)}">${language==="zh"?"查看详情 →":"View details →"}</a>${type==="prompt"?`<button class="small-action" data-remix="${esc(item.id)}">${language==="zh"?"改写提示词 ↗":"Remix ↗"}</button>`:""}</div></article>`;
    }).join("") : `<div class="empty platform-empty">${language==="zh"?"暂时没有匹配内容。试试其他关键词，或提交一条高质量发现。":"No matching entries yet. Try another query or submit a useful discovery."}</div>`;
    const count=type==="demo"?$("demoCount"):$("promptCount");
    if(count) count.textContent=String(items.length).padStart(2,"0");
  }
  function render(){renderCards("demo","demoGrid");renderCards("prompt","promptGrid");}
  function setLanguage(next){
    language=next;document.documentElement.lang=next==="zh"?"zh-CN":"en";
    document.querySelectorAll("[data-i18n]").forEach(el=>{const value=copy[language][el.dataset.i18n];if(value)el.innerHTML=value;});
    $("langToggle").textContent=next==="zh"?"EN":"中文";
    if($("searchInput")) $("searchInput").placeholder=next==="zh"?"搜索模型、能力、案例、提示词、工作流…":"Search models, capabilities, examples, prompts, workflows…";
    render();
  }
  function openRemix(id){
    const item=catalog.find(x=>x.id===id);if(!item)return;
    $("remixTitle").textContent=localize(item,"title");
    $("variableFields").innerHTML=(item.variables||[]).map(v=>`<div class="field"><label for="var-${esc(v.name)}">${esc(v.label)}</label><input id="var-${esc(v.name)}" data-var="${esc(v.name)}" placeholder="${esc(v.placeholder||"")}" ${v.required?"required":""}></div>`).join("");
    const update=()=>{let value=item.prompt;(item.variables||[]).forEach(v=>{const val=$("var-"+v.name)?.value||v.placeholder||"";value=value.split("{{"+v.name+"}}").join(val);});$("promptOutput").value=value;};
    $("variableFields").querySelectorAll("input").forEach(el=>el.addEventListener("input",update));update();
    $("openRawPrompt").onclick=()=>window.open(item.source,"_blank","noopener");
    $("copyPrompt").onclick=async()=>{try{await navigator.clipboard.writeText($("promptOutput").value);$("copyPrompt").textContent=language==="zh"?"已复制":"Copied";}catch{$("promptOutput").focus();$("promptOutput").select();$("copyPrompt").textContent=language==="zh"?"请手动复制":"Select and copy";}};
    $("remixDialog").showModal();
  }
  $("langToggle").addEventListener("click",()=>setLanguage(language==="zh"?"en":"zh"));
  $("searchInput").addEventListener("input",render);
  $("globalSearchForm").addEventListener("submit",e=>{e.preventDefault();$("demos").scrollIntoView({behavior:"smooth"});render();});
  document.querySelectorAll("[data-query]").forEach(b=>b.addEventListener("click",()=>{$("searchInput").value=b.dataset.query;render();$("demos").scrollIntoView({behavior:"smooth"});}));
  $("typeFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();});
  document.addEventListener("click",e=>{const b=e.target.closest("[data-remix]");if(b)openRemix(b.dataset.remix);});
  setLanguage("zh");
})();
