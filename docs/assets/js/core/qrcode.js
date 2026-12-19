// Zero-dependency ISO/IEC 18004 Byte-Mode QR Code encoder (Versions 1-10, ECC Level L).
// Produces a square boolean matrix (true = dark module) suitable for Canvas or SVG rendering.

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(deg) {
  let poly = [1];
  for (let i = 0; i < deg; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, ecLen) {
  const gen = rsGenerator(ecLen);
  const res = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ res[0];
    for (let j = 0; j < ecLen - 1; j++) res[j] = res[j + 1] ^ gfMul(gen[j + 1], factor);
    res[ecLen - 1] = gfMul(gen[ecLen], factor);
  }
  return res;
}

// [version]: [totalDataBytes, ecBytesPerBlock, group1Blocks, group1Data, group2Blocks, group2Data, alignmentCenters]
const VERSION_TABLE = [
  null,
  [19, 7, 1, 19, 0, 0, []],
  [34, 10, 1, 34, 0, 0, [6, 18]],
  [55, 15, 1, 55, 0, 0, [6, 22]],
  [80, 20, 1, 80, 0, 0, [6, 26]],
  [108, 26, 1, 108, 0, 0, [6, 30]],
  [136, 18, 2, 68, 0, 0, [6, 34]],
  [156, 20, 2, 78, 0, 0, [6, 22, 38]],
  [194, 24, 2, 97, 0, 0, [6, 24, 42]],
  [232, 30, 2, 116, 0, 0, [6, 26, 46]],
  [274, 18, 2, 68, 2, 69, [6, 28, 50]]
];

// Precomputed 15-bit format info strings for ECC Level L (01) and masks 0..7
const FORMAT_L = [0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976];
// Precomputed 18-bit version info for versions 7..10
const VERSION_INFO = { 7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3 };

function chooseVersion(byteLen) {
  for (let v = 1; v < VERSION_TABLE.length; v++) {
    const countBits = v < 10 ? 8 : 16;
    const capacity = VERSION_TABLE[v][0] * 8;
    if (4 + countBits + byteLen * 8 <= capacity) return v;
  }
  return VERSION_TABLE.length - 1;
}

function encodeDataCodewords(bytes, version) {
  const [totalData, ecLen, g1n, g1d, g2n, g2d] = VERSION_TABLE[version];
  const countBits = version < 10 ? 8 : 16;
  const maxBytes = Math.min(bytes.length, Math.floor((totalData * 8 - 4 - countBits) / 8));
  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };

  pushBits(0b0100, 4); // Byte mode
  pushBits(maxBytes, countBits);
  for (let i = 0; i < maxBytes; i++) pushBits(bytes[i], 8);
  const capBits = totalData * 8;
  pushBits(0, Math.min(4, capBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(totalData);
  for (let i = 0; i < bits.length / 8; i++) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
    data[i] = b;
  }
  let padIdx = bits.length / 8;
  for (let toggle = 0; padIdx < totalData; padIdx++, toggle ^= 1) data[padIdx] = toggle ? 0x11 : 0xec;

  const blocks = [];
  const ecs = [];
  let offset = 0;
  for (let i = 0; i < g1n; i++) { const blk = data.subarray(offset, offset + g1d); blocks.push(blk); ecs.push(rsRemainder(blk, ecLen)); offset += g1d; }
  for (let i = 0; i < g2n; i++) { const blk = data.subarray(offset, offset + g2d); blocks.push(blk); ecs.push(rsRemainder(blk, ecLen)); offset += g2d; }

  const out = [];
  const maxBlockLen = Math.max(g1d, g2d);
  for (let i = 0; i < maxBlockLen; i++) for (const blk of blocks) if (i < blk.length) out.push(blk[i]);
  for (let i = 0; i < ecLen; i++) for (const ec of ecs) out.push(ec[i]);
  return out;
}

function buildFunctionMatrix(version) {
  const size = version * 4 + 17;
  const grid = Array.from({ length: size }, () => new Int8Array(size)); // -1 light, 1 dark, 0 empty
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
  const set = (r, c, dark) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    grid[r][c] = dark ? 1 : -1;
    isFunc[r][c] = 1;
  };

  const finder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        set(r, c, dist !== 2 && dist !== 4);
      }
    }
  };
  finder(0, 0);
  finder(0, size - 7);
  finder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }

  const centers = VERSION_TABLE[version][6];
  for (const r of centers) {
    for (const c of centers) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  // Reserve format info + dark module
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) { set(8, i, false); set(i, 8, false); }
  }
  for (let i = size - 8; i < size; i++) { set(8, i, false); set(i, 8, false); }
  set(size - 8, 8, true);

  if (VERSION_INFO[version]) {
    const bits = VERSION_INFO[version];
    for (let i = 0; i < 18; i++) {
      const bit = ((bits >>> i) & 1) === 1;
      const a = Math.floor(i / 3), b = size - 11 + (i % 3);
      set(a, b, bit);
      set(b, a, bit);
    }
  }
  return { size, grid, isFunc };
}

function writeFormat(grid, size, mask) {
  const bits = FORMAT_L[mask];
  const bit = i => (((bits >>> i) & 1) ? 1 : -1);
  for (let i = 0; i <= 5; i++) grid[8][i] = bit(14 - i);
  grid[8][7] = bit(8);
  grid[8][8] = bit(7);
  grid[7][8] = bit(6);
  for (let i = 9; i <= 14; i++) grid[14 - i][8] = bit(14 - i);
  for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = bit(i);
  for (let i = 0; i < 7; i++) grid[size - 7 + i][8] = bit(14 - i);
}

const MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
];

function penalty(grid, size) {
  let score = 0;
  for (let r = 0; r < size; r++) {
    let runR = 1, runC = 1;
    for (let c = 1; c < size; c++) {
      if (grid[r][c] === grid[r][c - 1]) { runR++; if (runR === 5) score += 3; else if (runR > 5) score++; } else runR = 1;
      if (grid[c][r] === grid[c - 1][r]) { runC++; if (runC === 5) score += 3; else if (runC > 5) score++; } else runC = 1;
    }
  }
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = grid[r][c];
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
    }
  }
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (grid[r][c] === 1) dark++;
  const pct = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

export function encodeQR(text) {
  const bytes = new TextEncoder().encode(String(text || ''));
  const version = chooseVersion(bytes.length);
  const codewords = encodeDataCodewords(bytes, version);
  const { size, grid: baseGrid, isFunc } = buildFunctionMatrix(version);

  // Place data bits in zigzag column pairs
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = (((size - 1 - right) >> 1) & 1) === 0;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let colOff = 0; colOff < 2; colOff++) {
        const c = right - colOff;
        if (isFunc[r][c]) continue;
        const dark = bitIdx < totalBits ? ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1 : false;
        bitIdx++;
        baseGrid[r][c] = dark ? 1 : -1;
      }
    }
  }

  let bestMask = 0, bestScore = Infinity, bestGrid = null;
  for (let m = 0; m < 8; m++) {
    const candidate = baseGrid.map(row => Int8Array.from(row));
    const fn = MASKS[m];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && fn(r, c)) candidate[r][c] = -candidate[r][c];
      }
    }
    writeFormat(candidate, size, m);
    const sc = penalty(candidate, size);
    if (sc < bestScore) { bestScore = sc; bestMask = m; bestGrid = candidate; }
  }

  return {
    version,
    size,
    mask: bestMask,
    modules: bestGrid.map(row => Array.from(row, v => v === 1))
  };
}
