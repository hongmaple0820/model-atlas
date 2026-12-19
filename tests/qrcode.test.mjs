import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeQR } from '../docs/assets/js/core/qrcode.js';

test('encodeQR produces valid ISO/IEC 18004 square matrix with finder patterns', () => {
  const qr = encodeQR('https://atlas.hongmaple.top/work/prompt-anatomy-studio/');
  assert.ok(qr.version >= 1 && qr.version <= 10, 'version in range 1..10');
  assert.equal(qr.size, qr.version * 4 + 17);
  assert.equal(qr.modules.length, qr.size);
  assert.equal(qr.modules[0].length, qr.size);

  // Top-left 7x7 finder pattern outer border & center 3x3 must be dark
  for (let i = 0; i < 7; i++) {
    assert.equal(qr.modules[0][i], true);
    assert.equal(qr.modules[6][i], true);
    assert.equal(qr.modules[i][0], true);
    assert.equal(qr.modules[i][6], true);
  }
  assert.equal(qr.modules[3][3], true);
  // Top-right & bottom-left centers
  assert.equal(qr.modules[3][qr.size - 4], true);
  assert.equal(qr.modules[qr.size - 4][3], true);
});

test('encodeQR is deterministic and scales version with longer payloads', () => {
  const shortQr = encodeQR('https://a.co/');
  const longQr = encodeQR('https://atlas.hongmaple.top/work/very-long-slug-identifier-for-testing-version-scaling-1234567890/');
  assert.ok(longQr.version > shortQr.version);
  assert.deepEqual(encodeQR('hello'), encodeQR('hello'));
});
