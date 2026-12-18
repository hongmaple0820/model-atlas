const PREFIX = 'modelatlas.v2.';

function safeParse(raw, fallback) {
  if (raw == null) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

function read(storage, key, fallback) {
  try { return safeParse(storage.getItem(PREFIX + key), fallback); } catch { return fallback; }
}
function write(storage, key, value) {
  try { if (value === undefined) storage.removeItem(PREFIX + key); else storage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
}

function local() { try { return globalThis.localStorage || null; } catch { return null; } }
function session() { try { return globalThis.sessionStorage || null; } catch { return null; } }

export const store = {
  get(key, fallback = null) { const s = local(); return s ? read(s, key, fallback) : fallback; },
  set(key, value) { const s = local(); return s ? write(s, key, value) : false; },
  remove(key) { const s = local(); if (s) try { s.removeItem(PREFIX + key); } catch { /* ignore */ } },
  sessionGet(key, fallback = null) { const s = session(); return s ? read(s, key, fallback) : fallback; },
  sessionSet(key, value) { const s = session(); return s ? write(s, key, value) : false; },
  sessionRemove(key) { const s = session(); if (s) try { s.removeItem(PREFIX + key); } catch { /* ignore */ } },
  PREFIX
};
