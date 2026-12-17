(() => {
  const models=Array.isArray(window.MODELATLAS_MODELS)?window.MODELATLAS_MODELS:[];
  const providers=Array.isArray(window.MODELATLAS_PROVIDERS)?window.MODELATLAS_PROVIDERS:[];
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const providerById=new Map(providers.map(p=>[p.id,p]));
  const labels={text:"文本",image:"图像",audio:"音频",video:"视频",vision:"视觉理解","tool-use":"工具调用",multilingual:"多语言","agentic-work":"Agent 工作", "advanced-reasoning":"高级推理","low-latency":"低延迟"};
  const providerFilter=$("providerFilter");
  const selected=new Set();
  const compareHost=document.createElement("section"); compareHost.className="model-compare-tray"; compareHost.id="modelCompareTray"; $("modelGrid").after(compareHost);
  providers.forEach(p=>{const o=document.createElement("option");o.value=p.id;o.textContent=p.name;providerFilter.append(o);});
  function render(){
    const q=$("modelSearch").value.trim().toLowerCase(),provider=providerFilter.value,modality=$("modalityFilter").value,access=$("accessFilter").value,capability=$("capabilityFilter").value;
    const filtered=models.filter(m=>{
      const hay=[m.name,m.modelId,m.family,m.summary,m.summaryZh,...m.capabilities].join(" ").toLowerCase();
      return (!q||hay.includes(q))&&(provider==="all"||m.providerId===provider)&&(modality==="all"||m.inputModalities.includes(modality)||m.outputModalities.includes(modality))&&(access==="all"||m.accessType===access)&&(capability==="all"||m.capabilities.includes(capability));
    });
    $("modelCount").textContent=String(filtered.length).padStart(2,"0");
    $("providerCount").textContent=String(new Set(filtered.map(m=>m.providerId)).size).padStart(2,"0");
    $("modelGrid").innerHTML=filtered.length?filtered.map(m=>{
      const p=providerById.get(m.providerId);
      const inputs=m.inputModalities.map(x=>labels[x]||x).join(" · "),outputs=m.outputModalities.map(x=>labels[x]||x).join(" · ");
      return `<article class="model-record"><div class="model-record-top"><span>${esc(p?.name||m.providerId)}</span><span class="model-evidence">${m.sourceType==="vendor-claim"?"厂商声明":"来源待核验"}</span></div><h3><a class="model-name-link" href="model.html?id=${encodeURIComponent(m.id)}">${esc(m.name)}</a></h3><p class="model-id-line"><code>${esc(m.modelId)}</code><button type="button" data-copy="${esc(m.modelId)}" aria-label="复制模型 ID">复制 ID</button></p><p class="model-summary">${esc(m.summaryZh||m.summary)}</p><div class="model-facts"><div><small>输入</small><b>${esc(inputs)}</b></div><div><small>输出</small><b>${esc(outputs)}</b></div><div><small>访问方式</small><b>${m.accessType==="proprietary-api"?"闭源 API":esc(m.accessType)}</b></div><div><small>生命周期</small><b>${m.lifecycle==="active"?"当前列示":esc(m.lifecycle)}</b></div></div><div class="model-tags">${m.capabilities.map(x=>`<span>${esc(labels[x]||x)}</span>`).join("")}</div><div class="model-record-footer"><span>复核于 ${esc(m.reviewedAt)}</span><a href="${esc(m.officialUrl)}" target="_blank" rel="noopener noreferrer">官方来源 ↗</a></div><label class="compare-check"><input type="checkbox" data-compare="${esc(m.id)}" ${selected.has(m.id)?"checked":""}> 加入对比</label></article>`;
    }).join(""):'<div class="model-empty">没有匹配的模型记录。可调整筛选条件，或提交官方来源供收录。</div>';
    renderCompare();
  }
  ["modelSearch","providerFilter","modalityFilter","accessFilter","capabilityFilter"].forEach(id=>$(id).addEventListener(id==="modelSearch"?"input":"change",render));
  $("modelGrid").addEventListener("change",e=>{const c=e.target.closest("[data-compare]");if(!c)return;if(c.checked){if(selected.size>=4){c.checked=false;return;}selected.add(c.dataset.compare);}else selected.delete(c.dataset.compare);renderCompare();});
  $("modelGrid").addEventListener("click",async e=>{const b=e.target.closest("[data-copy]");if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent="已复制";}catch{b.textContent="复制失败";}});
  function renderCompare(){const chosen=models.filter(m=>selected.has(m.id));compareHost.innerHTML=chosen.length?`<div class="compare-head"><div><span class="section-index">COMPARE / 模型对比</span><h2>已选择 ${chosen.length} / 4 个模型</h2></div><button type="button" id="clearCompare">清空</button></div><div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>比较项</th>${chosen.map(m=>`<th>${esc(m.name)}</th>`).join("")}</tr></thead><tbody>${[["API ID",m=>m.modelId],["厂商",m=>providerById.get(m.providerId)?.name||m.providerId],["上下文",m=>m.contextWindow?m.contextWindow.toLocaleString()+" tokens":"未提供"],["最大输出",m=>m.maxOutput?m.maxOutput.toLocaleString()+" tokens":"未提供"],["输入",m=>m.inputModalities.join(", ")],["输出",m=>m.outputModalities.join(", ")],["访问方式",m=>m.accessType],["输入价格",m=>m.pricing?"$"+m.pricing.inputPerMillionUsd:"未提供"],["输出价格",m=>m.pricing?"$"+m.pricing.outputPerMillionUsd:"未提供"],["证据",m=>m.sourceType],["复核日期",m=>m.reviewedAt]].map(row=>`<tr><th>${row[0]}</th>${chosen.map(m=>`<td>${esc(row[1](m))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:"";const clear=document.getElementById("clearCompare");if(clear)clear.addEventListener("click",()=>{selected.clear();render();});}
  const params=new URLSearchParams(location.search);
  if(params.has("q")) $("modelSearch").value=params.get("q");
  if(params.has("modality")) $("modalityFilter").value=params.get("modality");
  if(params.has("provider")) providerFilter.value=params.get("provider");
  if(params.has("capability")) $("capabilityFilter").value=params.get("capability");
  render();
})();
