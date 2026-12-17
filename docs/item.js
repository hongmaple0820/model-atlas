(() => {
  const catalog = Array.isArray(window.MODELATLAS_CATALOG) ? window.MODELATLAS_CATALOG : [];
  const authors = Array.isArray(window.MODELATLAS_AUTHORS) ? window.MODELATLAS_AUTHORS : [];
  const root = document.getElementById("itemDetail");
  const lang = (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
  const params = new URLSearchParams(location.search);
  const item = catalog.find(entry => entry.id === params.get("id"));
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const t = (en, zh) => lang === "zh" ? zh : en;
  if (!item) {
    root.innerHTML = '<a class="detail-back" href="index.html">← Back to atlas / 返回图鉴</a><div class="detail-empty">Entry not found. / 未找到该条目。</div>';
    return;
  }
  const title = lang === "zh" && item.titleZh ? item.titleZh : item.title;
  const summary = lang === "zh" && item.summaryZh ? item.summaryZh : item.summary;
  const tags = (item.tags || []).map(tag => '<span>' + esc(tag) + '</span>').join("");
  const vars = (item.variables || []).map(v => '<div class="detail-field"><label for="detail-' + esc(v.name) + '">' + esc(v.label) + '</label><input id="detail-' + esc(v.name) + '" data-var="' + esc(v.name) + '" placeholder="' + esc(v.placeholder || "") + '" ' + (v.required ? "required" : "") + '></div>').join("");
  const prompt = item.prompt ? '<section class="detail-panel"><h2>' + t("Prompt builder", "提示词构建器") + '</h2><p>' + t("Fill in the variables to adapt this prompt to your task.", "填写变量，将这条提示词调整为适合你任务的版本。") + '</p>' + vars + '<label class="field-label" for="detailOutput">' + t("Prompt preview", "提示词预览") + '</label><textarea id="detailOutput" class="detail-prompt" rows="12" aria-label="Prompt preview"></textarea><div class="detail-actions"><button class="button primary" id="copyDetail" type="button">' + t("Copy customized prompt", "复制定制提示词") + '</button></div></section>' : "";
  const author = authors.find(profile => profile.id === item.authorId);
  const relationNames = { derivedFrom: t("Derived from", "衍生自"), inspiredBy: t("Inspired by", "灵感来源"), basedOn: t("Based on", "基于"), integrates: t("Integrates", "整合了"), supersedes: t("Supersedes", "取代版本"), related: t("Related to", "相关内容") };
  const relationPanel = (item.relations || []).length ? '<section class="detail-panel provenance-panel"><h2>' + t("Related work & provenance", "关联作品与来源关系") + '</h2><ul>' + item.relations.map(relation => { const target = catalog.find(entry => entry.id === relation.targetId); return target ? '<li><span class="relation-type">' + esc(relationNames[relation.type] || relation.type) + '</span><a href="item.html?id=' + encodeURIComponent(target.id) + '">' + esc(lang === "zh" && target.titleZh ? target.titleZh : target.title) + '</a>' + (relation.note ? '<p>' + esc(relation.note) + '</p>' : '') + '</li>' : ''; }).join("") + '</ul></section>' : '';
  const history = Array.isArray(item.changelog) ? [...item.changelog].sort((a,b) => b.date.localeCompare(a.date)) : [];
  const versionPanel = '<section class="detail-panel version-panel"><div class="version-heading"><h2>' + t("Version history", "版本记录") + '</h2><span>v' + esc(item.version || "—") + '</span></div><p>' + t("Last updated", "最近更新") + ': ' + esc(item.updatedAt || "—") + '</p><ol>' + history.map(release => '<li><div><strong>v' + esc(release.version) + '</strong><time>' + esc(release.date) + '</time></div><p>' + esc(release.note) + '</p></li>').join("") + '</ol></section>';

  const attribution = item.attribution || {};
  const contributorCards = (item.contributors || []).map(person => '<li><strong>' + esc(person.name) + '</strong>' + (person.role ? ' — ' + esc(person.role) : '') + (person.url ? ' · <a href="' + esc(person.url) + '" target="_blank" rel="noopener noreferrer">' + t("Profile","个人主页") + ' ↗</a>' : '') + '</li>').join("");
  const authorPanel = author ? '<section class="detail-panel creator-panel"><p class="creator-eyebrow">' + t("CREATOR & ATTRIBUTION","创作者与署名") + '</p><h2><a href="author.html?id=' + encodeURIComponent(author.id) + '">' + esc(lang==="zh" && author.nameZh ? author.nameZh : author.name) + '</a></h2><p>' + esc(lang==="zh" && author.bioZh ? author.bioZh : author.bio || "") + '</p><div class="creator-links">' + (author.website ? '<a href="' + esc(author.website) + '" target="_blank" rel="noopener noreferrer">Website ↗</a>' : '') + (author.github ? '<a href="' + esc(author.github) + '" target="_blank" rel="noopener noreferrer">GitHub ↗</a>' : '') + (author.contact ? '<a href="' + esc(author.contact) + '" target="_blank" rel="noopener noreferrer">' + t("Contact","联系作者") + ' ↗</a>' : '') + '</div>' + (contributorCards ? '<h3>' + t("Contributors","共同贡献者") + '</h3><ul>' + contributorCards + '</ul>' : '') + '<div class="attribution-facts"><span><b>' + t("Work type","内容关系") + '</b>' + esc(attribution.workType || "—") + '</span><span><b>' + t("Submitted by","提交者") + '</b>' + esc(attribution.submittedBy || "—") + '</span><span><b>' + t("License","内容许可") + '</b>' + esc(attribution.license || "—") + '</span>' + (attribution.upstreamSource ? '<span><b>' + t("Upstream source","上游来源") + '</b><a href="' + esc(attribution.upstreamSource) + '" target="_blank" rel="noopener noreferrer">' + t("Open source","查看来源") + ' ↗</a></span>' : '') + '</div><p class="creator-note">' + t("Public contact links are optional and shared only with the creator’s consent.","公开联系方式为选填，仅在作者同意公开时展示。") + '</p></section>' : '<section class="detail-panel"><h2>' + t("Attribution pending","署名信息待补充") + '</h2><p>' + t("Creator and source details are being reviewed.","创作者与来源信息正在核实。") + '</p></section>';
  const evidence = item.status === "verified" ? t("This entry is marked verified. Review its test date, model settings, and reproduction notes before relying on the result.", "该条目标记为已验证。使用前请查看测试日期、模型参数和复现说明。") : item.status === "illustrative" ? t("Illustrative content: this is a reusable starting point, not a claim of a verified model output.", "示意内容：这是可复用的起点，不代表已经实测验证的模型输出。") : t("This entry is still being reviewed or awaiting reproducibility evidence.", "该条目仍在审核中，或尚待补充可复现证据。");
  root.innerHTML = '<a class="detail-back" href="index.html#' + (item.type === "prompt" ? "prompts" : "demos") + '">← ' + t("Back to atlas", "返回图鉴") + '</a><p class="kicker">' + esc(item.type) + ' / ' + esc(item.category) + '</p><h1>' + esc(title) + '</h1><p class="detail-summary">' + esc(summary) + '</p><div class="detail-meta">' + tags + '<span>' + esc(item.status) + '</span></div><div class="detail-notice">' + evidence + '</div>' + prompt + versionPanel + relationPanel + authorPanel + '<section class="detail-panel"><h2>' + t("Source & provenance", "来源与可追溯信息") + '</h2><p>' + t("Open the canonical repository entry for full metadata, attribution, and updates.", "请打开仓库中的规范条目，查看完整元数据、署名与更新记录。") + '</p><a class="text-link" href="' + esc(item.source || "https://github.com/hongmaple0820/model-atlas") + '" target="_blank" rel="noreferrer">' + t("Open source entry ↗", "打开源文件 ↗") + '</a></section>';
  if (item.prompt) {
    const output = document.getElementById("detailOutput");
    const update = () => {
      let text = item.prompt;
      (item.variables || []).forEach(v => {
        const field = document.getElementById("detail-" + v.name);
        const value = field && field.value.trim() ? field.value.trim() : v.placeholder || "";
        text = text.split("{{" + v.name + "}}").join(value);
      });
      output.value = text;
    };
    root.querySelectorAll("[data-var]").forEach(field => field.addEventListener("input", update));
    update();
    document.getElementById("copyDetail").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(output.value); document.getElementById("copyDetail").textContent = t("Copied", "已复制"); }
      catch { output.focus(); output.select(); document.getElementById("copyDetail").textContent = t("Select and copy", "请手动复制"); }
    });
  }
})();
