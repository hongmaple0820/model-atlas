// Zero-dependency binary PNG icon generator (Node built-in zlib only).
// Renders the ModelAtlas Edition 4 brand mark (ink tile, warm-paper chevron-M, vermillion dot)
// at crisp 192x192 and 512x512 resolutions for PWA installation.
import { deflateSync } from 'node:zlib';

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const tag = Buffer.from(type, 'ascii');
  const body = Buffer.concat([tag, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax, aby = by - ay;
  const apx = px - ax, apy = py - ay;
  const denom = abx * abx + aby * aby || 1;
  const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / denom));
  const dx = px - (ax + abx * t);
  const dy = py - (ay + aby * t);
  return Math.hypot(dx, dy);
}

export function generateBrandPng(size = 192) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const segs = [
    [7, 22, 13, 8],
    [13, 8, 16.2, 14.6],
    [16.2, 14.6, 19, 9],
    [19, 9, 25, 22]
  ];
  const baseSeg = [11, 22, 21, 22];

  const bg = [20, 19, 16];       // #141310 ink
  const fg = [243, 239, 229];    // #f3efe5 warm paper
  const dot = [184, 50, 28];     // #b8321c vermillion

  for (let y = 0; y < size; y++) {
    const rowOff = y * (size * 4 + 1);
    raw[rowOff] = 0; // filter: None
    const gy = ((y + 0.5) / size) * 32;
    for (let x = 0; x < size; x++) {
      const gx = ((x + 0.5) / size) * 32;
      let r = bg[0], g = bg[1], b = bg[2], a = 255;

      // Rounded corner alpha mask (r = 5.5 in 32x32 viewBox)
      const rad = 5.5;
      const cx = gx < rad ? rad : gx > 32 - rad ? 32 - rad : gx;
      const cy = gy < rad ? rad : gy > 32 - rad ? 32 - rad : gy;
      if (Math.hypot(gx - cx, gy - cy) > rad) {
        a = 0;
      } else {
        // Vermillion accent dot at (25.6, 6.4) r=2.1
        const dDot = Math.hypot(gx - 25.6, gy - 6.4);
        if (dDot <= 2.15) {
          r = dot[0]; g = dot[1]; b = dot[2];
        } else {
          // Chevron-M strokes (radius 1.15)
          let minD = 99;
          for (const [ax, ay, bx, by] of segs) {
            const d = distToSegment(gx, gy, ax, ay, bx, by);
            if (d < minD) minD = d;
          }
          if (minD <= 1.15) {
            r = fg[0]; g = fg[1]; b = fg[2];
          } else {
            const dBase = distToSegment(gx, gy, baseSeg[0], baseSeg[1], baseSeg[2], baseSeg[3]);
            if (dBase <= 1.05) {
              // 55% opacity cream underline blended over ink
              r = Math.round(bg[0] * 0.45 + fg[0] * 0.55);
              g = Math.round(bg[1] * 0.45 + fg[1] * 0.55);
              b = Math.round(bg[2] * 0.45 + fg[2] * 0.55);
            }
          }
        }
      }
      const p = rowOff + 1 + x * 4;
      raw[p] = r; raw[p + 1] = g; raw[p + 2] = b; raw[p + 3] = a;
    }
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}
