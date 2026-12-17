(() => {
  const providers = Array.isArray(window.MODELATLAS_PROVIDERS) ? window.MODELATLAS_PROVIDERS : [];
  const root = document.getElementById("providerGrid");
  const search = document.getElementById("providerSearch");
  const lang = (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const render = () => {
    const q = search.value.trim().toLowerCase();
    const items = providers.filter(p => [p.name,p.category,p.notes,p.notesZh].join(" ").toLowerCase().includes(q));
    document.getElementById("providerCount").textContent = String(items.length).padStart(2,"0");
    root.innerHTML = items.length ? items.map(p => '<article class="provider-card"><div class="provider-card-top"><span class="provider-category">'+esc(p.category.replaceAll("-"," "))+'</span><span class="provider-id">'+esc(p.id)+'</span></div><h3>'+esc(p.name)+'</h3><p>'+esc(lang==="zh"&&p.notesZh?p.notesZh:p.notes)+'</p><div class="provider-links"><a href="'+esc(p.modelDirectory)+'" target="_blank" rel="noopener noreferrer">Official model directory ↗</a><a href="'+esc(p.documentation)+'" target="_blank" rel="noopener noreferrer">Documentation ↗</a><a href="'+esc(p.website)+'" target="_blank" rel="noopener noreferrer">Website ↗</a></div></article>').join("") : '<div class="empty">No providers match this search. / 没有找到匹配的厂商。</div>';
  };
  search.addEventListener("input",render);
  render();
})();