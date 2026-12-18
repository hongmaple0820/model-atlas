let host = null;

function ensureHost() {
  if (host && document.body.contains(host)) return host;
  host = document.createElement('div');
  host.className = 'toast-host';
  host.setAttribute('role', 'status');
  host.setAttribute('aria-live', 'polite');
  document.body.appendChild(host);
  return host;
}

export function toast(message, options = {}) {
  const el = document.createElement('div');
  el.className = 'toast' + (options.tone ? ' toast-' + options.tone : '');
  el.textContent = message;
  ensureHost().appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  const ttl = options.duration || 2400;
  setTimeout(() => { el.classList.remove('is-in'); setTimeout(() => el.remove(), 260); }, ttl);
  return el;
}
