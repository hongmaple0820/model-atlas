export const BASE = new URL('../../../', import.meta.url).href;
export function url(path) { return new URL(path, BASE).href; }
export function isBuiltSite() { return !!document.querySelector('meta[name="atlas-build"]'); }
export function workUrl(id) {
  return isBuiltSite() ? new URL('work/' + encodeURIComponent(id) + '/', BASE).href : new URL('item.html?id=' + encodeURIComponent(id), BASE).href;
}
export function legacyWorkUrl(id) { return new URL('item.html?id=' + encodeURIComponent(id), BASE).href; }
