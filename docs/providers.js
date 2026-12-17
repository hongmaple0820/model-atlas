(() => {
  const providers=Array.isArray(window.MODELATLAS_PROVIDERS)?window.MODELATLAS_PROVIDERS:[];
  const root=document.getElementById("providerGrid");
  const search=document.getElementById("providerSearch");
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const render=()=>{
    const q=search.value.trim().toLowerCase();
    const items=providers.filter(p=>[p.name,p.category,p.notes,p.notesZh,p.id].join(" ").toLowerCase().includes(q));
    document.getElementById("providerCount").textContent=String(items.length).padStart(2,"0");
    root.innerHTML=items.length?items.map(p=>`<article class="provider-card platform-provider-card"><div class="provider-card-top"><span class="provider-category">${esc(p.category.replaceAll("-"," "))}</span><span class="provider-id">SOURCE REVIEW · ${esc(p.reviewedAt||"DATE N/A")}</span></div><h3>${esc(p.name)}</h3><p>${esc(p.notesZh||p.notes)}</p><div class="provider-links"><a href="${esc(p.modelDirectory)}" target="_blank" rel="noopener noreferrer">官方模型目录 ↗</a><a href="${esc(p.documentation)}" target="_blank" rel="noopener noreferrer">开发文档 ↗</a><a href="${esc(p.website)}" target="_blank" rel="noopener noreferrer">官方网站 ↗</a></div></article>`).join(""):'<div class="empty">没有找到匹配的厂商。请尝试其他关键词。</div>';
  };
  search.addEventListener("input",render);
  render();
})();
