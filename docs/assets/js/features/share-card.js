// Edition 4 "Archival Share Poster" — local Canvas 1000x1320 print-grade poster with scannable QR code.
// Zero dependencies, zero network uploads; mirrors ModelAtlas Edition 4 paper & vermillion aesthetic.
import { h, icon, copyText } from '../core/dom.js';
import { t, L, labelOf } from '../core/i18n.js';
import { workUrl } from '../core/base.js';
import { encodeQR } from '../core/qrcode.js';
import { toast } from './toast.js';
import { recordTaste } from './taste.js';

const CARD_W = 1000;
const CARD_H = 1320;
const PAD = 64;
const PLATES = [
  ['#1f2a24', '#3e5c48'], ['#2b211c', '#6b4a36'], ['#241f2e', '#4c3f63'],
  ['#2a2320', '#8a5a3b'], ['#1d2733', '#37546e'], ['#30201f', '#7a3b33'],
  ['#232a26', '#556b5e'], ['#2b2620', '#7c6a4c'], ['#1e2436', '#3e4e7a'],
  ['#33201c', '#7c4a33']
];

function hashCode(str) {
  let hval = 0;
  for (let i = 0; i < String(str || '').length; i++) hval = (hval * 31 + String(str).charCodeAt(i)) >>> 0;
  return hval;
}

const WIDE = /[\u1100-\u11ff\u2e80-\u303f\u3040-\u9fff\uac00-\ud7af\uff00-\uffef]/;
function splitTokens(text) {
  const out = [];
  let buf = '';
  const flush = () => { if (buf) { out.push(buf); buf = ''; } };
  for (const ch of Array.from(String(text || ''))) {
    if (ch === '\n') { flush(); out.push('\n'); continue; }
    if (ch === ' ' || ch === '\t') { flush(); out.push(' '); continue; }
    if (WIDE.test(ch)) { flush(); out.push(ch); continue; }
    buf += ch;
  }
  flush();
  return out;
}

function wrapLines(ctx, text, maxW, maxLines) {
  const toks = splitTokens(text);
  const lines = [];
  let line = '';
  let truncated = false;
  const fits = s => ctx.measureText(s).width <= maxW;
  const push = () => { lines.push(line.replace(/\s+$/, '')); line = ''; };

  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i];
    if (tk === '\n') {
      push();
      if (lines.length >= maxLines) { truncated = i < toks.length - 1; break; }
      continue;
    }
    if (!line && tk === ' ') continue;
    if (fits(line + tk)) { line += tk; continue; }
    if (line) {
      push();
      if (lines.length >= maxLines) { truncated = true; break; }
    }
    if (tk === ' ') continue;
    if (fits(tk)) { line = tk; continue; }
    for (const ch of Array.from(tk)) {
      if (!fits(line + ch)) {
        push();
        if (lines.length >= maxLines) { truncated = true; break; }
      }
      line += ch;
    }
    if (truncated) break;
  }
  if (!truncated && line) lines.push(line.replace(/\s+$/, ''));
  const out = lines.slice(0, maxLines);
  if (truncated && out.length) {
    let last = out[out.length - 1];
    while (last && !fits(last + '…')) last = last.slice(0, -1);
    out[out.length - 1] = last.replace(/\s+$/, '') + '…';
  }
  return out;
}

function drawQR(ctx, text, x, y, boxSize, fg = '#141310', bg = '#fbf8f1') {
  const qr = encodeQR(text);
  const n = qr.size;
  const quiet = 2;
  const cell = Math.floor(boxSize / (n + quiet * 2));
  const total = cell * (n + quiet * 2);
  const ox = x + Math.floor((boxSize - total) / 2);
  const oy = y + Math.floor((boxSize - total) / 2);

  ctx.fillStyle = bg;
  ctx.fillRect(x, y, boxSize, boxSize);
  ctx.strokeStyle = '#b9af9b';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, boxSize - 2, boxSize - 2);

  ctx.fillStyle = fg;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.modules[r][c]) ctx.fillRect(ox + (c + quiet) * cell, oy + (r + quiet) * cell, cell, cell);
    }
  }
}

function drawBrandMark(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 32;
  ctx.scale(s, s);
  ctx.fillStyle = '#141310';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(0, 0, 32, 32, 6);
  else ctx.rect(0, 0, 32, 32);
  ctx.fill();
  ctx.strokeStyle = '#f3efe5';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(7, 22); ctx.lineTo(13, 8); ctx.lineTo(16.2, 14.6); ctx.lineTo(19, 9); ctx.lineTo(25, 22);
  ctx.stroke();
  ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.moveTo(11, 22); ctx.lineTo(21, 22); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#b8321c';
  ctx.beginPath(); ctx.arc(25.6, 6.4, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function loadCoverImage(src) {
  return new Promise(resolve => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 2200);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = src;
  });
}

export async function renderPosterCanvas(work, { scale = 1 } = {}) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(CARD_W * scale);
  cv.height = Math.round(CARD_H * scale);
  const ctx = cv.getContext('2d');
  ctx.scale(scale, scale);

  const hash = hashCode(work.id);
  const plate = PLATES[hash % PLATES.length];
  const indexNo = String((hash % 900) + 100);
  const title = L(work, 'title');
  const summary = L(work, 'summary');
  const authorName = work.author ? L(work.author, 'name') : (work.attribution && work.attribution.submittedBy) || 'ModelAtlas';
  const modeLabel = (work.demo && labelOf('MODES', work.demo.mode)) || 'WORK';
  const catLabel = labelOf('CATEGORIES', work.category) || work.category || '';
  const shareUrl = workUrl(work.id);

  // 1. Archival warm paper background + faint ruled grid
  ctx.fillStyle = '#f3efe5';
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.strokeStyle = 'rgba(20, 18, 12, 0.045)';
  ctx.lineWidth = 1;
  for (let y = 32; y < CARD_H; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CARD_W, y); ctx.stroke();
  }

  // Outer editorial hairline frame
  ctx.strokeStyle = '#141310';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, CARD_W - 56, CARD_H - 56);

  // 2. Masthead strip
  drawBrandMark(ctx, PAD, 56, 40);
  ctx.fillStyle = '#141310';
  ctx.font = '700 28px "Playfair Display", Georgia, "Noto Serif SC", serif';
  ctx.fillText('ModelAtlas', PAD + 54, 82);
  ctx.fillStyle = '#6e675a';
  ctx.font = '600 14px "JetBrains Mono", ui-monospace, monospace';
  const issueText = `ARCHIVE PLATE · NO. ${indexNo} · ${(work.updatedAt || '2026').slice(0, 10)}`;
  const iw = ctx.measureText(issueText).width;
  ctx.fillText(issueText, CARD_W - PAD - iw, 80);

  ctx.strokeStyle = '#141310';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(PAD, 114); ctx.lineTo(CARD_W - PAD, 114); ctx.stroke();

  // 3. Cover plate (real image if CORS-safe, else duotone archival plate)
  const plateX = PAD, plateY = 140, plateW = CARD_W - PAD * 2, plateH = 430;
  const coverSrc = work.demo && work.demo.coverImage;
  const img = coverSrc ? await loadCoverImage(coverSrc) : null;

  ctx.save();
  ctx.beginPath(); ctx.rect(plateX, plateY, plateW, plateH); ctx.clip();
  if (img && img.naturalWidth > 0) {
    const s = Math.max(plateW / img.naturalWidth, plateH / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.drawImage(img, plateX + (plateW - dw) / 2, plateY + (plateH - dh) / 2, dw, dh);
    const scrim = ctx.createLinearGradient(0, plateY, 0, plateY + plateH);
    scrim.addColorStop(0, 'rgba(14,12,10,0.45)');
    scrim.addColorStop(0.5, 'rgba(14,12,10,0.08)');
    scrim.addColorStop(1, 'rgba(14,12,10,0.52)');
    ctx.fillStyle = scrim;
    ctx.fillRect(plateX, plateY, plateW, plateH);
  } else {
    const grad = ctx.createLinearGradient(plateX, plateY, plateX + plateW, plateY + plateH);
    grad.addColorStop(0, plate[0]);
    grad.addColorStop(1, plate[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(plateX, plateY, plateW, plateH);

    // Fine architectural grid
    ctx.strokeStyle = 'rgba(244, 239, 228, 0.11)';
    ctx.lineWidth = 1;
    for (let gx = plateX + 44; gx < plateX + plateW; gx += 44) {
      ctx.beginPath(); ctx.moveTo(gx, plateY); ctx.lineTo(gx, plateY + plateH); ctx.stroke();
    }
    for (let gy = plateY + 44; gy < plateY + plateH; gy += 44) {
      ctx.beginPath(); ctx.moveTo(plateX, gy); ctx.lineTo(plateX + plateW, gy); ctx.stroke();
    }
    // Concentric compass arcs (architectural motif)
    ctx.strokeStyle = 'rgba(244, 239, 228, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(plateX + plateW - 150, plateY + plateH / 2, 130, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(plateX + plateW - 150, plateY + plateH / 2, 82, 0, Math.PI * 2); ctx.stroke();

    // Giant italic initial
    ctx.fillStyle = 'rgba(244, 239, 228, 0.92)';
    ctx.font = 'italic 700 230px "Playfair Display", Georgia, serif';
    const glyph = Array.from(title.trim())[0] || 'A';
    ctx.fillText(glyph, plateX + 38, plateY + plateH - 46);
  }

  // Plate corner badges
  ctx.fillStyle = 'rgba(14, 12, 10, 0.65)';
  ctx.fillRect(plateX + 20, plateY + 20, 176, 36);
  ctx.strokeStyle = 'rgba(244, 239, 228, 0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(plateX + 20, plateY + 20, 176, 36);
  ctx.fillStyle = '#f4efe4';
  ctx.font = '600 14px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(modeLabel.toUpperCase().slice(0, 18), plateX + 34, plateY + 43);

  ctx.fillStyle = 'rgba(244, 239, 228, 0.78)';
  ctx.font = '600 14px "JetBrains Mono", ui-monospace, monospace';
  const catRight = `${catLabel.toUpperCase()} · NO.${indexNo}`;
  ctx.fillText(catRight, plateX + plateW - ctx.measureText(catRight).width - 24, plateY + plateH - 22);
  ctx.restore();

  // 4. Metadata pills row (models + status + stats)
  let cy = plateY + plateH + 40;
  const pills = [
    ...(work.models || []).slice(0, 2).map(m => ({ text: m, bg: '#b8321c', fg: '#fff7ee' })),
    { text: labelOf('STATUSES', work.status || 'community-reported'), bg: '#ece6d8', fg: '#141310' }
  ];
  if (work.hasOriginalPrompt) pills.push({ text: 'ORIGINAL PROMPT', bg: '#141310', fg: '#f3efe5' });
  if (work.stats && typeof work.stats.views === 'number') {
    const v = work.stats.views >= 10000 ? (work.stats.views / 10000).toFixed(1) + 'w views' : work.stats.views.toLocaleString() + ' views';
    pills.push({ text: v, bg: '#ece6d8', fg: '#6e675a' });
  }
  ctx.font = '600 13px "JetBrains Mono", ui-monospace, monospace';
  let px = PAD;
  for (const p of pills) {
    const txt = p.text.toUpperCase();
    const tw = ctx.measureText(txt).width + 24;
    if (px + tw > CARD_W - PAD) break;
    ctx.fillStyle = p.bg;
    ctx.fillRect(px, cy - 22, tw, 30);
    ctx.fillStyle = p.fg;
    ctx.fillText(txt, px + 12, cy - 2);
    px += tw + 10;
  }

  // 5. Editorial serif title
  cy += 58;
  ctx.fillStyle = '#141310';
  ctx.font = '700 46px "Playfair Display", "Noto Serif SC", Georgia, serif';
  const titleLines = wrapLines(ctx, title, CARD_W - PAD * 2, 2);
  for (const line of titleLines) {
    ctx.fillText(line, PAD, cy);
    cy += 58;
  }

  // 6. Summary body
  cy += 8;
  ctx.fillStyle = '#3b3830';
  ctx.font = '400 22px "Inter", "PingFang SC", "Microsoft YaHei", sans-serif';
  const sumLines = wrapLines(ctx, summary, CARD_W - PAD * 2, 3);
  for (const line of sumLines) {
    ctx.fillText(line, PAD, cy);
    cy += 34;
  }

  // 7. Optional verbatim prompt manuscript excerpt box
  const promptText = (work.originalPrompt && work.originalPrompt.text) || work.prompt || '';
  if (promptText && cy < 965) {
    const boxY = cy + 16;
    const boxH = Math.min(130, 1020 - boxY);
    if (boxH >= 76) {
      ctx.fillStyle = '#ece6d8';
      ctx.fillRect(PAD, boxY, CARD_W - PAD * 2, boxH);
      ctx.fillStyle = '#b8321c';
      ctx.fillRect(PAD, boxY, 5, boxH);
      ctx.fillStyle = '#6e675a';
      ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(work.hasOriginalPrompt ? 'VERBATIM ORIGINAL PROMPT' : 'ADAPTABLE PROMPT', PAD + 20, boxY + 26);
      ctx.fillStyle = '#141310';
      ctx.font = '400 17px "JetBrains Mono", ui-monospace, monospace';
      const pLines = wrapLines(ctx, promptText.replace(/\s+/g, ' '), CARD_W - PAD * 2 - 40, boxH > 105 ? 2 : 1);
      let py = boxY + 56;
      for (const pl of pLines) { ctx.fillText(pl, PAD + 20, py); py += 26; }
    }
  }

  // 8. Footer ledger with QR Code
  const footY = 1058;
  ctx.strokeStyle = '#141310';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(PAD, footY); ctx.lineTo(CARD_W - PAD, footY); ctx.stroke();

  const qrSize = 186;
  const qrX = CARD_W - PAD - qrSize;
  const qrY = footY + 24;
  drawQR(ctx, shareUrl, qrX, qrY, qrSize);

  ctx.fillStyle = '#6e675a';
  ctx.font = '600 13px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('CREATOR / ATTRIBUTION', PAD, footY + 46);
  ctx.fillStyle = '#141310';
  ctx.font = '700 26px "Playfair Display", "Noto Serif SC", Georgia, serif';
  ctx.fillText(wrapLines(ctx, authorName, CARD_W - PAD * 2 - qrSize - 32, 1)[0] || authorName, PAD, footY + 84);

  const license = (work.attribution && work.attribution.license) || 'See upstream terms';
  ctx.fillStyle = '#6e675a';
  ctx.font = '500 14px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('LICENSE: ' + wrapLines(ctx, license, 540, 1)[0], PAD, footY + 118);

  ctx.fillStyle = '#b8321c';
  ctx.font = '600 15px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(t('posterScanHint'), PAD, footY + 166);
  ctx.fillStyle = '#6e675a';
  ctx.font = '400 13px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(shareUrl.replace(/^https?:\/\//, '').slice(0, 56), PAD, footY + 194);

  return cv;
}

let posterDialog = null;
let stageHost = null;
let currentWork = null;
let currentCanvas = null;

function ensureDialog() {
  if (posterDialog) return posterDialog;
  stageHost = h('div', { class: 'poster-stage' });
  const download = (fmt) => {
    if (!currentCanvas || !currentWork) return;
    const mime = fmt === 'webp' ? 'image/webp' : 'image/png';
    const dataUrl = currentCanvas.toDataURL(mime, 0.92);
    const a = h('a', { href: dataUrl, download: `modelatlas-${currentWork.id}.${fmt}` });
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(fmt.toUpperCase() + ' ✓');
  };
  const copyImg = async () => {
    if (!currentCanvas) return;
    try {
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        const blob = await new Promise(res => currentCanvas.toBlob(res, 'image/png'));
        if (blob) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          toast(t('posterCopiedImg'));
          return;
        }
      }
    } catch { /* fallback below */ }
    download('png');
  };
  const copyLink = async () => {
    if (!currentWork) return;
    const ok = await copyText(workUrl(currentWork.id));
    toast(ok ? t('linkCopied') : t('copyFailed'));
  };

  posterDialog = h('dialog', { class: 'poster-modal', 'aria-label': t('posterTitle') },
    h('div', { class: 'poster-box' },
      h('div', { class: 'poster-head' },
        h('div', null,
          h('h2', {}, t('posterTitle')),
          h('p', {}, t('posterSubtitle'))
        ),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('close'), onclick: () => posterDialog.close() }, icon('x', 20))
      ),
      stageHost,
      h('div', { class: 'poster-actions' },
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => download('png') }, icon('download', 15), t('posterDownloadPng')),
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => download('webp') }, icon('download', 15), t('posterDownloadWebp')),
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: copyImg }, icon('copy', 15), t('posterCopyImg')),
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: copyLink }, icon('link', 15), t('posterCopyLink'))
      )
    )
  );
  posterDialog.addEventListener('click', e => { if (e.target === posterDialog) posterDialog.close(); });
  document.body.appendChild(posterDialog);
  return posterDialog;
}

export async function openSharePoster(work) {
  if (!work) return;
  recordTaste(work, 'share');
  const dlg = ensureDialog();
  currentWork = work;
  stageHost.replaceChildren(h('div', { class: 'poster-loading' }, icon('loader', 24), h('span', {}, t('loading'))));
  if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
  try {
    currentCanvas = await renderPosterCanvas(work, { scale: 1 });
    currentCanvas.className = 'poster-canvas';
    currentCanvas.setAttribute('aria-label', L(work, 'title'));
    stageHost.replaceChildren(currentCanvas);
  } catch (err) {
    console.error(err);
    stageHost.replaceChildren(h('p', { class: 'muted' }, t('errorBody')));
  }
}
