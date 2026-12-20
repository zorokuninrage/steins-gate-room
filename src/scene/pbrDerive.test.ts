import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROUGH_PROFILES,
  NORMAL_STRENGTHS,
  deriveRoughnessPixels,
  deriveNormalPixels,
  bumpScaleToNormalScale,
  type RoughProfile,
} from './pbrDerive';

test('deriveRoughnessPixels maps black and white endpoints to exact profile bounds', () => {
  // 2 pixels: pure black (0,0,0) and pure white (255,255,255)
  const src = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]);

  for (const profile of Object.keys(ROUGH_PROFILES) as RoughProfile[]) {
    const { min, max, invert } = ROUGH_PROFILES[profile];
    const out = deriveRoughnessPixels(src, profile);
    assert.equal(out.length, 8);

    const expectedBlack = Math.round((invert ? max : min) * 255);
    const expectedWhite = Math.round((invert ? min : max) * 255);

    assert.equal(out[0], expectedBlack, `${profile} black R`);
    assert.equal(out[1], expectedBlack, `${profile} black G`);
    assert.equal(out[2], expectedBlack, `${profile} black B`);
    assert.equal(out[3], 255, `${profile} black A`);

    assert.equal(out[4], expectedWhite, `${profile} white R`);
    assert.equal(out[5], expectedWhite, `${profile} white G`);
    assert.equal(out[6], expectedWhite, `${profile} white B`);
    assert.equal(out[7], 255, `${profile} white A`);
  }
});

test('deriveRoughnessPixels differentiates glossy wet asphalt & glass from matte masonry', () => {
  // Dark wet puddle pixel (lum ~0.08) vs light dry aggregate pixel (lum ~0.86)
  const src = new Uint8ClampedArray([20, 20, 20, 255, 220, 220, 220, 255]);
  const asphalt = deriveRoughnessPixels(src, 'asphalt');
  assert.ok(asphalt[0] < asphalt[4], 'darker asphalt puddles should have lower roughness than dry aggregate');
  assert.ok(asphalt[0] / 255 < 0.25, 'wet puddle roughness should stay glossy (< 0.25)');
  assert.ok(asphalt[4] / 255 > 0.72, 'dry asphalt aggregate should stay matte (> 0.72)');

  const facade = deriveRoughnessPixels(src, 'facade');
  assert.ok(facade[0] / 255 < 0.22, 'dark facade glass should be glossy (< 0.22)');
  assert.ok(facade[4] / 255 > 0.75, 'light facade concrete should be matte (> 0.75)');
});

test('deriveNormalPixels produces exact neutral (128, 128, 255, 255) for a flat heightfield', () => {
  const w = 4;
  const h = 4;
  const flat = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < flat.length; i += 4) {
    flat[i] = 140;
    flat[i + 1] = 140;
    flat[i + 2] = 140;
    flat[i + 3] = 255;
  }

  const out = deriveNormalPixels(flat, w, h, NORMAL_STRENGTHS.wood);
  for (let i = 0; i < out.length; i += 4) {
    assert.equal(out[i], 128);
    assert.equal(out[i + 1], 128);
    assert.equal(out[i + 2], 255);
    assert.equal(out[i + 3], 255);
  }
});

test('deriveNormalPixels computes unit-length Sobel tangent normals with seamless wrapping', () => {
  // 4x4 ramp bright on the right half (x = 2, 3), dark on the left half (x = 0, 1)
  const w = 4;
  const h = 4;
  const src = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const v = x >= 2 ? 255 : 0;
      src[o] = v;
      src[o + 1] = v;
      src[o + 2] = v;
      src[o + 3] = 255;
    }
  }

  const out = deriveNormalPixels(src, w, h, 1.5);

  // At x = 1 (left of rising step to x = 2), gx > 0 -> nx = -gx < 0 -> R < 128
  const leftEdge = (1 * w + 1) * 4;
  assert.ok(out[leftEdge] < 100, `expected negative X normal at rising edge, got R=${out[leftEdge]}`);
  assert.equal(out[leftEdge + 1], 128, 'purely vertical step should have neutral Y normal');
  assert.ok(out[leftEdge + 2] > 128, 'normal Z must remain positive');

  // At x = 3 (right of falling wrap-around step to x = 0), gx < 0 -> nx = -gx > 0 -> R > 128
  const wrapEdge = (1 * w + 3) * 4;
  assert.ok(out[wrapEdge] > 155, `expected positive X normal across wrap edge, got R=${out[wrapEdge]}`);

  // All encoded normals should be close to unit length and free of NaN
  for (let i = 0; i < out.length; i += 4) {
    const nx = (out[i] / 255) * 2 - 1;
    const ny = (out[i + 1] / 255) * 2 - 1;
    const nz = (out[i + 2] / 255) * 2 - 1;
    const len = Math.hypot(nx, ny, nz);
    assert.ok(Number.isFinite(len) && Math.abs(len - 1) < 0.03, `normal must be unit-length, got ${len}`);
  }
});

test('bumpScaleToNormalScale maps legacy bumpScale values into calibrated bounds', () => {
  assert.equal(bumpScaleToNormalScale(0.005), 0.35);
  assert.ok(Math.abs(bumpScaleToNormalScale(0.025) - 0.6) < 1e-9);
  assert.equal(bumpScaleToNormalScale(0.1), 1.4);
});
