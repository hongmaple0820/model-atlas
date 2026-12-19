const P = {
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],
  'arrow-left': ['M19 12H5', 'M11 18l-6-6 6-6'],
  'arrow-up': ['M12 19V5', 'M5 12l7-7 7 7'],
  'arrow-down': ['M12 5v14', 'M5 12l7 7 7-7'],
  'arrow-up-right': ['M7 17L17 7', 'M8 7h9v9'],
  play: ['M7 4.5v15l13-7.5-13-7.5z'],
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'],
  heart: ['M12 20.3l-1.2-1.1C5.5 14.5 2 11.4 2 7.6A4.6 4.6 0 0 1 6.6 3c1.9 0 3.7.9 5.4 2.6 1.7-1.7 3.5-2.6 5.4-2.6A4.6 4.6 0 0 1 22 7.6c0 3.8-3.5 6.9-8.8 11.6L12 20.3z'],
  'heart-fill': ['M12 20.3l-1.2-1.1C5.5 14.5 2 11.4 2 7.6A4.6 4.6 0 0 1 6.6 3c1.9 0 3.7.9 5.4 2.6 1.7-1.7 3.5-2.6 5.4-2.6A4.6 4.6 0 0 1 22 7.6c0 3.8-3.5 6.9-8.8 11.6L12 20.3z', {fill:true}],
  copy: ['M9 9h10v11H9z', 'M5 15V4h10v3'],
  check: ['M4 12.5l5 5L20 6.5'],
  sun: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 2v2', 'M12 20v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M2 12h2', 'M20 12h2', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'],
  moon: ['M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z'],
  globe: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M3 12h18', 'M12 3c3 3.2 4.2 6.6 4.2 9s-1.2 5.8-4.2 9c-3-3.2-4.2-6.6-4.2-9S9 6.2 12 3z'],
  grid: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
  sparkles: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z', 'M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z'],
  shuffle: ['M3 7h4c4 0 5 10 9 10h5', 'M18 4l3 3-3 3', 'M3 17h4c1.4 0 2.4-1 3.3-2.4', 'M15 7h6', 'M18 4l3 3-3 3'],
  filter: ['M4 5h16l-6 7v6l-4 2v-8L4 5z'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  'chevron-down': ['M6 9l6 6 6-6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  code: ['M8 8l-4 4 4 4', 'M16 8l4 4-4 4', 'M13.5 5l-3 14'],
  link: ['M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2', 'M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2'],
  terminal: ['M5 7l4 4-4 4', 'M12 17h7'],
  image: ['M4 5h16v14H4z', 'M4 16l4.5-4.5 3.5 3.5 3-3L20 17', 'M15.5 8.5h.01'],
  video: ['M3 6h12v12H3z', 'M15 10l6-3v10l-6-3'],
  layers: ['M12 3l9 5-9 5-9-5 9-5z', 'M3 12l9 5 9-5', 'M3 16l9 5 9-5'],
  book: ['M4 5h7a3 3 0 0 1 3 3v11H7a3 3 0 0 0-3 3V5z', 'M20 5h-6a3 3 0 0 0-3 3v11h6a3 3 0 0 1 3 3V5z'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21c0-4 3.6-6 8-6s8 2 8 6'],
  users: ['M9 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', 'M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5', 'M17 8a3 3 0 1 0 0 6', 'M18 14.6c2.6.5 4 2.3 4 5.4'],
  star: ['M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z'],
  share: ['M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7', 'M12 15V3', 'M8 7l4-4 4 4'],
  download: ['M12 3v12', 'M7 11l5 5 5-5', 'M4 20h16'],
  send: ['M21 3L10 14', 'M21 3l-7 18-4-7-7-4 18-7z'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v6', 'M12 7.5h.01'],
  alert: ['M12 3l10 18H2L12 3z', 'M12 9v5', 'M12 17.5h.01'],
  loader: ['M12 3v4', 'M12 17v4', 'M3 12h4', 'M17 12h4', 'M5.6 5.6l2.8 2.8', 'M15.6 15.6l2.8 2.8', 'M5.6 18.4l2.8-2.8', 'M15.6 8.4l2.8-2.8'],
  maximize: ['M4 9V4h5', 'M20 9V4h-5', 'M4 15v5h5', 'M20 15v5h-5'],
  minimize: ['M9 4v5H4', 'M15 4v5h5', 'M9 20v-5H4', 'M15 20v-5h5'],
  github: ['M9 19c-4 1.5-4-2.5-6-3m12 6v-3.8a3.2 3.2 0 0 0-.9-2.5c3-.3 6.2-1.5 6.2-6.8a5.3 5.3 0 0 0-1.4-3.7 4.9 4.9 0 0 0-.1-3.7s-1.2-.4-3.9 1.5a13.4 13.4 0 0 0-7 0C7.2 2 6 2.4 6 2.4a4.9 4.9 0 0 0-.1 3.7A5.3 5.3 0 0 0 4.5 9.8c0 5.3 3.2 6.5 6.2 6.8a3.2 3.2 0 0 0-.9 2.5V22'],
  quote: ['M7 7h5v5a5 5 0 0 1-5 5', 'M14 7h5v5a5 5 0 0 1-5 5'],
  eye: ['M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  minus: ['M5 12h14'],
  plus: ['M12 5v14', 'M5 12h14'],
  list: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'],
  poster: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M8 8h8', 'M8 12h5', 'M14 15h3v3h-3z'],
  cpu: ['M9 9h6v6H9z', 'M4 9h2', 'M4 15h2', 'M18 9h2', 'M18 15h2', 'M9 4v2', 'M15 4v2', 'M9 18v2', 'M15 18v2', 'M6 6h12v12H6z'],
  zap: ['M13 2L4 14h7l-1 8 9-12h-7l1-8z'],
  bell: ['M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9', 'M13.73 21a2 2 0 0 1-3.46 0'],
  mail: ['M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M22 7l-10 6L2 7'],
  compass: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z'],
  shield: ['M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z']
};

const NS = 'http://www.w3.org/2000/svg';

export function icon(name, size = 18, cls = '') {
  const def = P[name] || P.info;
  const paths = def.filter(item => typeof item === 'string');
  const opts = def.find(item => typeof item === 'object') || {};
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', opts.fill ? 'currentColor' : 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  if (cls) svg.setAttribute('class', 'icon ' + cls); else svg.setAttribute('class', 'icon');
  for (const d of paths) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

export function brandMark(size = 28) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('width', String(size)); svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'brand-mark');
  const rect = document.createElementNS(NS, 'rect'); rect.setAttribute('class', 'bm-bg'); rect.setAttribute('width', '32'); rect.setAttribute('height', '32'); rect.setAttribute('rx', '6'); svg.appendChild(rect);
  const stroke = (d, opacity) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'bm-stroke'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke-width', '2.2'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); if (opacity) p.setAttribute('stroke-opacity', opacity); svg.appendChild(p); };
  stroke('M7 22L13 8l3.2 6.6L19 9l6 13');
  stroke('M11 22h10', '0.5');
  const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('class', 'bm-dot'); dot.setAttribute('cx', '25.6'); dot.setAttribute('cy', '6.4'); dot.setAttribute('r', '2.1'); svg.appendChild(dot);
  return svg;
}
