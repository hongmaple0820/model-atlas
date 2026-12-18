(function () {
  try {
    var raw = localStorage.getItem('modelatlas.v2.theme');
    var setting = 'system';
    if (raw) { try { var parsed = JSON.parse(raw); if (parsed === 'light' || parsed === 'dark' || parsed === 'system') setting = parsed; } catch (e) {} }
    var resolved = setting === 'system' ? (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : setting;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themeSetting = setting;
  } catch (e) { document.documentElement.dataset.theme = 'dark'; }
})();
