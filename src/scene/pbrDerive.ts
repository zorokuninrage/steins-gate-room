// Pure, DOM-free PBR texture derivation helpers (512px grayscale roughnessMap + Sobel tangent-space normalMap).
// Decoupled from Canvas/Three.js so pixel-level normal and roughness math can be unit-tested directly with node:test.

export type RoughProfile =
  | 'wood'
  | 'plaster'
  | 'metal'
  | 'fabric'
  | 'tile'
  | 'stone'
  | 'asphalt'
  | 'brick'
  | 'facade'
  | 'kawara';

export interface RoughProfileRange {
  min: number;
  max: number;
  invert: boolean;
}

/**
 * Calibrated physical roughness [min, max] profiles designed for base scalar `roughness = 1.0`
 * (no double multiplication). When `invert` is true, darker grooves/seams are rougher and
 * lighter smooth surfaces are lower roughness; when false, darker wet/glass regions are glossier.
 */
export const ROUGH_PROFILES: Record<RoughProfile, RoughProfileRange> = {
  wood: { min: 0.34, max: 0.86, invert: true },
  plaster: { min: 0.84, max: 0.99, invert: true },
  metal: { min: 0.22, max: 0.58, invert: true },
  fabric: { min: 0.86, max: 0.99, invert: false },
  tile: { min: 0.30, max: 0.86, invert: true },
  stone: { min: 0.76, max: 0.98, invert: true },
  asphalt: { min: 0.16, max: 0.88, invert: false }, // dark wet rain puddles glossy, dry aggregate matte
  brick: { min: 0.74, max: 0.98, invert: true },
  facade: { min: 0.12, max: 0.88, invert: false }, // dark glass panes mirror-smooth, concrete masonry matte
  kawara: { min: 0.24, max: 0.74, invert: true }, // glazed ceramic roof tiles catch warm sun sheen
};

/** Sobel gradient strength per material surface class for tangent-space normal generation */
export const NORMAL_STRENGTHS: Record<RoughProfile, number> = {
  wood: 1.7,
  plaster: 1.15,
  metal: 1.1,
  fabric: 1.85,
  tile: 1.95,
  stone: 2.65,
  asphalt: 2.25,
  brick: 2.85,
  facade: 2.0,
  kawara: 2.75,
};

/**
 * Derive a grayscale roughness RGBA buffer from source albedo RGBA pixels.
 * Output RGB channels carry identical linear roughness bytes in [round(min*255), round(max*255)].
 */
export function deriveRoughnessPixels(
  srcRgba: Uint8ClampedArray,
  profile: RoughProfile
): Uint8ClampedArray {
  const { min, max, invert } = ROUGH_PROFILES[profile];
  const out = new Uint8ClampedArray(srcRgba.length);
  const span = max - min;

  for (let i = 0; i < srcRgba.length; i += 4) {
    const lum = (srcRgba[i] * 0.299 + srcRgba[i + 1] * 0.587 + srcRgba[i + 2] * 0.114) / 255;
    const t = invert ? 1 - lum : lum;
    const val = Math.max(0, Math.min(255, Math.round((min + t * span) * 255)));
    out[i] = val;
    out[i + 1] = val;
    out[i + 2] = val;
    out[i + 3] = 255;
  }
  return out;
}

/**
 * Derive a seamless-wrapping tangent-space normal map RGBA buffer using a 3x3 Sobel X/Y gradient filter.
 * Follows Three.js / OpenGL tangent-space convention with Canvas2D top-down Y (flipY = true on GPU upload):
 * - Flat surface yields (128, 128, 255, 255) -> (0, 0, +1).
 * - Coordinates wrap modulo width/height so repeated architectural surfaces stay completely seamless.
 */
export function deriveNormalPixels(
  srcRgba: Uint8ClampedArray,
  width: number,
  height: number,
  strength: number
): Uint8ClampedArray {
  const count = width * height;
  const lum = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    lum[i] = (srcRgba[o] * 0.299 + srcRgba[o + 1] * 0.587 + srcRgba[o + 2] * 0.114) / 255;
  }

  const out = new Uint8ClampedArray(count * 4);
  for (let y = 0; y < height; y++) {
    const ym = (y - 1 + height) % height;
    const yp = (y + 1) % height;
    const rowM = ym * width;
    const row0 = y * width;
    const rowP = yp * width;

    for (let x = 0; x < width; x++) {
      const xm = (x - 1 + width) % width;
      const xp = (x + 1) % width;

      const tl = lum[rowM + xm];
      const t = lum[rowM + x];
      const tr = lum[rowM + xp];
      const l = lum[row0 + xm];
      const r = lum[row0 + xp];
      const bl = lum[rowP + xm];
      const b = lum[rowP + x];
      const br = lum[rowP + xp];

      // 3x3 Sobel horizontal & vertical height gradients
      const gx = -tl - 2 * l - bl + tr + 2 * r + br;
      const gy = -tl - 2 * t - tr + bl + 2 * b + br;

      // Tangent-space normal: nx = -dH/du, ny = +dH/dy_canvas (since GPU v = 1 - y/H -> -dH/dv = +dH/dy)
      const nx = -gx * strength;
      const ny = gy * strength;
      const nz = 1.0;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);

      const o = (row0 + x) * 4;
      out[o] = Math.max(0, Math.min(255, Math.round((nx * invLen * 0.5 + 0.5) * 255)));
      out[o + 1] = Math.max(0, Math.min(255, Math.round((ny * invLen * 0.5 + 0.5) * 255)));
      out[o + 2] = Math.max(0, Math.min(255, Math.round((nz * invLen * 0.5 + 0.5) * 255)));
      out[o + 3] = 255;
    }
  }
  return out;
}

/** Map legacy bumpScale tuning parameter (~0.018..0.062) to calibrated tangent-space normalScale */
export function bumpScaleToNormalScale(bumpScale: number): number {
  return Math.max(0.35, Math.min(1.4, bumpScale * 24));
}
