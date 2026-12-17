(() => {
 const authors=Array.isArray(window.MODELATLAS_AUTHORS)?window.MODELATLAS_AUTHORS:[];
 const catalog=Array.isArray(window.MODELATLAS_CATALOG)?window.MODELATLAS_CATALOG:[];
 const root=document.getElementById("authorProfile");
 const id=new URLSearchParams(location.search).get("id");
 const author=authors.find(a=>a.id===id);
 const lang=(navigator.language||"").toLowerCase().startsWith("zh")?"zh":"en";
 const t=(en,zh)=>lang==="zh"?zh:en;
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 if(!author){root.innerHTML='<a class="detail-back" href="index.html">← Back to atlas / 返回图鉴</a><div class="detail-empty">Creator not found. / 未找到作者。</div>';return;}
 const name=lang==="zh"&&author.nameZh?author.nameZh:author.name;
 const bio=lang==="zh"&&author.bioZh?author.bioZh:author.bio||"";
 const links=[["Website",author.website],["GitHub",author.github],["Contact",author.contact],["Profile",author.profileUrl]].filter(x=>x[1]&&x[1].startsWith("https://"));
 const items=catalog.filter(x=>x.authorId===author.id);
 root.innerHTML='<a class="detail-back" href="index.html">← '+t("Back to atlas","返回图鉴")+'</a><section class="author-profile"><p class="creator-eyebrow">'+t("CREATOR PROFILE","创作者主页")+'</p><h1>'+esc(name)+'</h1><p>'+esc(bio)+'</p><div class="creator-links">'+links.map(x=>'<a href="'+esc(x[1])+'" target="_blank" rel="noopener noreferrer">'+esc(x[0])+' ↗</a>').join("")+'</div></section><section><h2>'+t("Published contributions","已发布的贡献")+' · '+items.length+'</h2><div class="author-list">'+(items.length?items.map(item=>'<article><div class="meta">'+esc(item.type)+' / '+esc(item.category)+'</div><h3>'+esc(lang==="zh"&&item.titleZh?item.titleZh:item.title)+'</h3><p>'+esc(lang==="zh"&&item.summaryZh?item.summaryZh:item.summary)+'</p><a href="item.html?id='+encodeURIComponent(item.id)+'">'+t("Open entry ↗","查看条目 ↗")+'</a></article>').join(""):'<div class="detail-empty">'+t("No published entries yet.","暂时还没有发布条目。")+'</div>')+'</div></section>';
})();