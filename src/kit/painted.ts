// Ported & extended from cartoon-shorts-kit (kit/builder.ts, kit/painted_wood.ts, kit/rope.ts, kit/materials.ts)
// Clean painted-drawing surfaces: bold flat-ish colors, crisp dark seams, painted light edges, soft brush grain, zero photo dirt.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type T3 = [number, number, number];
export type P3 = T3 | THREE.Vector3;

export const roundedBox = (w: number, h: number, d: number, r = 0.025) =>
  new RoundedBoxGeometry(w, h, d, 2, Math.min(r, Math.min(w, h, d) * 0.25));

const rnd = (s: number) => () => {
  s = (s * 16807) % 2147483647;
  return (s - 1) / 2147483646;
};
const hex = (c: THREE.Color) => `#${c.getHexString()}`;

export type WoodOpts = {
  base: string;
  width?: number;
  len?: number;
  metres?: number;
  grain?: number;
  variation?: number;
  seam?: string;
  seamWidth?: number;
  edge?: number;
  nails?: boolean;
  knots?: number;
  vertical?: boolean;
  box?: boolean;
  rough?: number;
  relief?: number;
  seed?: number;
  px?: number;
};

const woodCache = new Map<
  string,
  { col: THREE.CanvasTexture; bump: THREE.CanvasTexture; rough: THREE.CanvasTexture; metres: number }
>();

export const woodTex = (o: WoodOpts) => {
  const key = JSON.stringify({ ...o, box: 0, rough: 0, relief: 0 });
  const hit = woodCache.get(key);
  if (hit) return hit;

  const W = o.px ?? 512;
  const M0 = o.metres ?? 2;
  const n = Math.max(1, Math.round(M0 / (o.width ?? 0.2)));
  const a = W / n;
  const ppm = W / M0;
  const R = rnd(((o.seed ?? 7) * 7919) % 2147483646 || 1);

  const c = document.createElement('canvas');
  c.width = c.height = W;
  const g = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = b.height = W;
  const gb = b.getContext('2d')!;
  gb.fillStyle = '#dcdcdc';
  gb.fillRect(0, 0, W, W);

  const rc = document.createElement('canvas');
  rc.width = rc.height = W;
  const gr = rc.getContext('2d')!;
  gr.fillStyle = '#b6b6b6';
  gr.fillRect(0, 0, W, W);

  const base = new THREE.Color(o.base);
  const sea = o.seam ? new THREE.Color(o.seam) : base.clone().multiplyScalar(0.28);
  const var_ = o.variation ?? 0.07;
  const jA = Math.max(2, (o.seamWidth ?? 0.012) * ppm);
  const edge = o.edge ?? 0.18;
  const grain = o.grain ?? 1;
  const hsl = { h: 0, s: 0, l: 0 };
  base.getHSL(hsl);

  const plankLen = (o.len ?? 2.4) * ppm;
  const span = (x0: number, x1: number, fn: (u0: number, u1: number) => void) => {
    fn(x0, x1);
    fn(x0 - W, x1 - W);
    fn(x0 + W, x1 + W);
  };

  for (let i = 0; i < n; i++) {
    const y0 = i * a;
    const cuts: number[] = [];
    const m = plankLen > 0 ? Math.max(1, Math.round(W / plankLen)) : 0;
    const off = R() * (W / Math.max(1, m));
    if (m) {
      for (let j = 0; j < m; j++) cuts.push(off + (j + (R() - 0.5) * 0.3) * (W / m));
      cuts.push(cuts[0] + W);
    } else {
      cuts.push(0, W);
    }

    for (let k = 0; k < cuts.length - 1; k++) {
      const x0 = cuts[k];
      const x1 = cuts[k + 1];
      const cl = base.clone().setHSL(
        hsl.h + (R() - 0.5) * 0.015,
        hsl.s * (0.92 + 0.12 * R()),
        Math.min(0.92, hsl.l * (1 + (R() - 0.5) * 2 * var_))
      );
      const plankH = Math.round(212 + (R() - 0.5) * 26);
      const plankR = Math.round(154 + R() * 34); // 0.60..0.74 worn center satin
      span(x0, x1, (u0, u1) => {
        const grad = g.createLinearGradient(u0, 0, u1, 0);
        grad.addColorStop(0, hex(cl.clone().multiplyScalar(0.97)));
        grad.addColorStop(0.5, hex(cl));
        grad.addColorStop(1, hex(cl.clone().multiplyScalar(1.02)));
        g.fillStyle = grad;
        g.fillRect(u0, y0, u1 - u0, a);

        g.fillStyle = `rgba(255,240,215,${edge})`;
        g.fillRect(u0, y0 + jA * 0.5, u1 - u0, Math.max(1.5, a * 0.07));
        g.fillStyle = `rgba(60,30,10,${edge * 0.45})`;
        g.fillRect(u0, y0 + a - jA * 0.5 - Math.max(1.5, a * 0.06), u1 - u0, Math.max(1.5, a * 0.06));

        // Subtle plank-to-plank height & gentle edge bevel in bump map
        gb.fillStyle = `rgb(${plankH},${plankH},${plankH})`;
        gb.fillRect(u0, y0, u1 - u0, a);
        gb.fillStyle = 'rgba(255,255,255,0.16)';
        gb.fillRect(u0, y0 + jA * 0.6, u1 - u0, Math.max(1.5, a * 0.06));
        gb.fillStyle = 'rgba(85,85,85,0.22)';
        gb.fillRect(u0, y0 + a - jA * 0.6 - Math.max(1.5, a * 0.05), u1 - u0, Math.max(1.5, a * 0.05));

        // Worn smoother plank centers, slightly rougher edges near seams
        const rGrad = gr.createLinearGradient(0, y0, 0, y0 + a);
        const edgeR = Math.min(238, plankR + 36);
        rGrad.addColorStop(0, `rgb(${edgeR},${edgeR},${edgeR})`);
        rGrad.addColorStop(0.18, `rgb(${plankR},${plankR},${plankR})`);
        rGrad.addColorStop(0.5, `rgb(${Math.max(138, plankR - 10)},${Math.max(138, plankR - 10)},${Math.max(138, plankR - 10)})`);
        rGrad.addColorStop(0.82, `rgb(${plankR},${plankR},${plankR})`);
        rGrad.addColorStop(1, `rgb(${edgeR},${edgeR},${edgeR})`);
        gr.fillStyle = rGrad;
        gr.fillRect(u0, y0, u1 - u0, a);
      });

      const nv = Math.round(grain * (2 + R() * 2.2));
      for (let v = 0; v < nv; v++) {
        const yv = y0 + a * (0.18 + 0.64 * R());
        const amp = a * (0.04 + 0.08 * R());
        const phase = R() * 6.28;
        const lam = (0.4 + 0.6 * R()) * W;
        const s0 = x0 + (x1 - x0) * R() * 0.4;
        const s1 = x1 - (x1 - x0) * R() * 0.3;
        const al = 0.24 + 0.18 * R();
        const lw = Math.max(1.2, W / 380) * (0.8 + 0.5 * R());
        const bAlpha = 0.18 + 0.18 * R();
        const rAlpha = 0.2 + 0.16 * R();
        span(s0, s1, (u0, u1) => {
          const strokeGrain = (ctx: CanvasRenderingContext2D, style: string, width: number) => {
            ctx.strokeStyle = style;
            ctx.lineWidth = width;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (let x = u0; x <= u1; x += 10) {
              const y = yv + amp * Math.sin(((x - u0) / lam) * 6.28 + phase);
              if (x === u0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          };
          strokeGrain(
            g,
            `rgba(${Math.round(sea.r * 230)},${Math.round(sea.g * 230)},${Math.round(sea.b * 230)},${al})`,
            lw
          );
          // Recessed wood-grain pore groove in bump & slightly rougher matte fiber in roughnessMap
          strokeGrain(gb, `rgba(96,96,96,${bAlpha})`, lw * 1.15);
          strokeGrain(gr, `rgba(222,222,222,${rAlpha})`, lw * 1.3);
        });
      }

      if (m) {
        span(x0, x1, (u0) => {
          g.fillStyle = hex(sea);
          g.fillRect(u0 - jA * 0.5, y0, jA, a);
          gb.fillStyle = '#000';
          gb.fillRect(u0 - jA * 0.5, y0, jA, a);
          gr.fillStyle = '#f8f8f8';
          gr.fillRect(u0 - jA * 0.65, y0, jA * 1.3, a);
          g.fillStyle = `rgba(255,240,215,${edge * 0.8})`;
          g.fillRect(u0 + jA * 0.5, y0, Math.max(1.5, jA * 0.6), a);
          if (o.nails !== false) {
            for (const f of [0.28, 0.72]) {
              for (const dx of [-1, 1]) {
                const cx = u0 + dx * Math.max(jA * 2.2, a * 0.14);
                const cy = y0 + a * f;
                const r = Math.max(1.5, a * 0.035);
                g.fillStyle = hex(sea.clone().multiplyScalar(0.8));
                g.beginPath();
                g.arc(cx, cy, r, 0, 6.29);
                g.fill();
                gb.fillStyle = '#363636';
                gb.beginPath();
                gb.arc(cx, cy, r * 1.1, 0, 6.29);
                gb.fill();
                gr.fillStyle = '#eaeaea';
                gr.beginPath();
                gr.arc(cx, cy, r * 1.2, 0, 6.29);
                gr.fill();
              }
            }
          }
        });
      }
    }

    g.fillStyle = hex(sea);
    g.fillRect(0, y0 - jA * 0.5, W, jA);
    if (i === 0) g.fillRect(0, W - jA * 0.5, W, jA);
    gb.fillStyle = '#000';
    gb.fillRect(0, y0 - jA * 0.5, W, jA);
    if (i === 0) gb.fillRect(0, W - jA * 0.5, W, jA);
    gr.fillStyle = '#f8f8f8';
    gr.fillRect(0, y0 - jA * 0.65, W, jA * 1.3);
    if (i === 0) gr.fillRect(0, W - jA * 0.65, W, jA * 1.3);
  }

  for (let k = 0; k < (o.knots ?? Math.round(n * 0.25)); k++) {
    const i = Math.floor(R() * n);
    const cx = R() * W;
    const cy = i * a + a * (0.3 + 0.4 * R());
    const rx = a * (0.25 + 0.18 * R());
    const ry = a * (0.12 + 0.06 * R());
    for (const dx of [0, -W, W]) {
      g.fillStyle = hex(sea.clone().lerp(base, 0.35));
      g.beginPath();
      g.ellipse(cx + dx, cy, ry * 0.45, ry * 0.35, 0, 0, 6.29);
      g.fill();

      // Knot depression in bump + dry matte knot core & dense resin ring in roughness
      gb.fillStyle = '#626262';
      gb.beginPath();
      gb.ellipse(cx + dx, cy, ry * 0.48, ry * 0.38, 0, 0, 6.29);
      gb.fill();

      gr.fillStyle = 'rgba(130,130,130,0.52)';
      gr.beginPath();
      gr.ellipse(cx + dx, cy, rx * 0.92, ry * 0.92, 0, 0, 6.29);
      gr.fill();
      gr.fillStyle = '#e8e8e8';
      gr.beginPath();
      gr.ellipse(cx + dx, cy, ry * 0.46, ry * 0.36, 0, 0, 6.29);
      gr.fill();

      for (let r = 1; r <= 2; r++) {
        g.strokeStyle = `rgba(${Math.round(sea.r * 230)},${Math.round(sea.g * 230)},${Math.round(sea.b * 230)},${0.28 - r * 0.06})`;
        g.lineWidth = Math.max(1.2, W / 550);
        g.beginPath();
        g.ellipse(cx + dx, cy, rx * r * 0.7, ry * r * 0.7, 0, 0, 6.29);
        g.stroke();

        gb.strokeStyle = `rgba(92,92,92,${0.34 - r * 0.08})`;
        gb.lineWidth = Math.max(1.4, W / 460);
        gb.beginPath();
        gb.ellipse(cx + dx, cy, rx * r * 0.7, ry * r * 0.7, 0, 0, 6.29);
        gb.stroke();
      }
    }
  }

  const mk = (cv: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };
  const col = mk(c, true);
  const bump = mk(b, false);
  const rough = mk(rc, false);
  if (o.vertical) {
    for (const t of [col, bump, rough]) {
      t.center.set(0.5, 0.5);
      t.rotation = Math.PI / 2;
      t.matrixAutoUpdate = true;
    }
  }
  const r = { col, bump, rough, metres: M0 };
  woodCache.set(key, r);
  return r;
};

const microRoughCache = new Map<'paint' | 'metal', THREE.CanvasTexture>();

const getMicroGrainRoughTex = (kind: 'paint' | 'metal'): THREE.CanvasTexture => {
  const hit = microRoughCache.get(kind);
  if (hit) return hit;

  const S = 256;
  const R = rnd(kind === 'metal' ? 9187 : 4729);
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;

  if (kind === 'paint') {
    // Organic satin micro-stipple & faint hand-rubbed tonal breakup (0.80..1.00, mean ~0.91)
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 90; i++) {
      const x = R() * S;
      const y = R() * S;
      const rad = 10 + R() * 28;
      const v = R() < 0.52 ? 210 + Math.round(R() * 18) : 238 + Math.round(R() * 17);
      for (const dx of [0, -S, S]) {
        for (const dy of [0, -S, S]) {
          const grad = ctx.createRadialGradient(x + dx, y + dy, 1, x + dx, y + dy, rad);
          grad.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
          grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
          ctx.fillStyle = grad;
          ctx.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2);
        }
      }
    }
    const img = ctx.getImageData(0, 0, S, S);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const jitter = Math.round((R() - 0.5) * 20);
      const val = Math.max(202, Math.min(255, d[i] + jitter));
      d[i] = val;
      d[i + 1] = val;
      d[i + 2] = val;
      d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  } else {
    // Directional brushed metal micro-striations & faint patina flecks (0.73..1.00, mean ~0.88)
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      const band = Math.round(212 + (R() - 0.5) * 34);
      ctx.fillStyle = `rgba(${band},${band},${band},0.55)`;
      ctx.fillRect(0, y, S, 1);
    }
    for (let i = 0; i < 160; i++) {
      const x = R() * S;
      const y = R() * S;
      const len = 18 + R() * 68;
      const v = R() < 0.5 ? 188 + Math.round(R() * 20) : 236 + Math.round(R() * 19);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(x, y, len, 1);
      if (x + len > S) ctx.fillRect(x - S, y, len, 1);
    }
    for (let i = 0; i < 45; i++) {
      const x = R() * S;
      const y = R() * S;
      const rad = 6 + R() * 18;
      const v = 232 + Math.round(R() * 22);
      for (const dx of [0, -S, S]) {
        for (const dy of [0, -S, S]) {
          const grad = ctx.createRadialGradient(x + dx, y + dy, 1, x + dx, y + dy, rad);
          grad.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
          grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
          ctx.fillStyle = grad;
          ctx.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2);
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.NoColorSpace;
  microRoughCache.set(kind, tex);
  return tex;
};

export const paintedWood = (o: WoodOpts) => {
  const T = woodTex(o);
  const roughScalar = o.rough !== undefined ? Math.min(1.0, Math.max(0.35, o.rough / 0.68)) : 1.0;
  const m = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: T.col,
    bumpMap: T.bump,
    bumpScale: o.relief ?? 0.018,
    roughnessMap: T.rough,
    roughness: roughScalar,
    metalness: 0.02,
  });
  const box = o.box !== false;
  const U = { uScale: { value: 1 / T.metres } };
  if (box) {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader =
        'uniform float uScale;\n' +
        sh.vertexShader.replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
          { vec3 an = abs(normal); vec2 q = an.x > an.y && an.x > an.z ? position.zy : (an.y > an.z ? position.xz : position.xy);
            q *= uScale;
            vMapUv = (mapTransform * vec3(q, 1.0)).xy;
            vBumpMapUv = (bumpMapTransform * vec3(q, 1.0)).xy;
            vRoughnessMapUv = (roughnessMapTransform * vec3(q, 1.0)).xy; }`
        );
    };
    m.customProgramCacheKey = () => 'painted_wood_box_v2';
  }
  return m;
};

export const paintedMetal = (color = '#6b7686', o: { rough?: number; metal?: number } = {}) =>
  new THREE.MeshStandardMaterial({
    color,
    roughnessMap: getMicroGrainRoughTex('metal'),
    roughness: Math.min(1.0, (o.rough ?? 0.36) / 0.88),
    metalness: o.metal ?? 0.55,
  });

export const flatPaint = (color: string, rough = 0.72, metal = 0.02) =>
  new THREE.MeshStandardMaterial({
    color,
    roughnessMap: getMicroGrainRoughTex('paint'),
    roughness: Math.min(1.0, rough / 0.91),
    metalness: metal,
  });

/** Painted plaster / interior aged wall with subtle warm/cool brushstroke mottling and baseboard trim */
export const paintedPlaster = (o: { base: string; metres?: number; seed?: number; rough?: number }) => {
  const W = 512;
  const R = rnd(((o.seed ?? 11) * 7919) % 2147483646 || 1);
  const base = new THREE.Color(o.base);
  const dark = base.clone().multiplyScalar(0.86);
  const lite = base.clone().lerp(new THREE.Color('#fff5e6'), 0.22);

  const c = document.createElement('canvas');
  c.width = c.height = W;
  const g = c.getContext('2d')!;
  g.fillStyle = hex(base);
  g.fillRect(0, 0, W, W);

  // Soft broad painted strokes
  for (let i = 0; i < 42; i++) {
    const x = R() * W;
    const y = R() * W;
    const rad = W * (0.06 + 0.14 * R());
    const col = R() < 0.5 ? dark : lite;
    for (const dx of [0, -W, W]) {
      for (const dy of [0, -W, W]) {
        const gr = g.createRadialGradient(x + dx, y + dy, 2, x + dx, y + dy, rad);
        gr.addColorStop(0, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.16)`);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, W, W);
      }
    }
  }
  // Subtle panel seams
  g.strokeStyle = `rgba(${Math.round(dark.r * 210)},${Math.round(dark.g * 210)},${Math.round(dark.b * 210)},0.22)`;
  g.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const x = (i * W) / 4;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, W);
    g.stroke();
  }

  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: o.rough ?? 0.88, metalness: 0.0 });
  const U = { uScale: { value: 1 / (o.metres ?? 3.2) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader =
      'uniform float uScale;\n' +
      sh.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        { vec3 an = abs(normal); vec2 q = an.x > an.y && an.x > an.z ? position.zy : (an.y > an.z ? position.xz : position.xy); vMapUv = q * uScale; }`
      );
  };
  m.customProgramCacheKey = () => 'painted_plaster';
  return m;
};

/** Painted Showa-era concrete / tiled building facade (Akihabara Radio Kaikan & overpass) */
export const paintedTileFacade = (o: { base: string; gridX?: number; gridY?: number; windowColor?: string; litColor?: string; seed?: number }) => {
  const W = 512;
  const H = 512;
  const R = rnd(((o.seed ?? 23) * 7919) % 2147483646 || 1);
  const base = new THREE.Color(o.base);
  const seam = base.clone().multiplyScalar(0.55);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = hex(base);
  g.fillRect(0, 0, W, H);

  const cols = o.gridX ?? 6;
  const rows = o.gridY ?? 6;
  const cw = W / cols;
  const ch = H / rows;

  // Tile variation
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const k = 0.92 + 0.14 * R();
      const tc = base.clone().multiplyScalar(k);
      g.fillStyle = hex(tc);
      g.fillRect(col * cw, r * ch, cw, ch);
      g.strokeStyle = hex(seam);
      g.lineWidth = 3;
      g.strokeRect(col * cw + 1, r * ch + 1, cw - 2, ch - 2);

      // Recessed window pane
      if (o.windowColor) {
        const padX = cw * 0.16;
        const padY = ch * 0.22;
        const isLit = o.litColor && R() > 0.62;
        g.fillStyle = isLit ? o.litColor! : o.windowColor;
        g.fillRect(col * cw + padX, r * ch + padY, cw - padX * 2, ch - padY * 2);
        // Painted diagonal sky reflection
        g.fillStyle = isLit ? 'rgba(255,245,210,0.28)' : 'rgba(205,232,255,0.22)';
        g.beginPath();
        g.moveTo(col * cw + padX, r * ch + padY);
        g.lineTo(col * cw + cw * 0.65, r * ch + padY);
        g.lineTo(col * cw + padX, r * ch + ch * 0.72);
        g.closePath();
        g.fill();
        // Window mullion
        g.strokeStyle = '#2c2530';
        g.lineWidth = 3;
        g.strokeRect(col * cw + padX, r * ch + padY, cw - padX * 2, ch - padY * 2);
        g.beginPath();
        g.moveTo(col * cw + cw * 0.5, r * ch + padY);
        g.lineTo(col * cw + cw * 0.5, r * ch + ch - padY);
        g.stroke();
      }
    }
  }

  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: 0.72, metalness: 0.08 });
};

/** Painted Japanese asphalt & crosswalk / paving texture */
export const paintedAsphalt = (seed = 31) => {
  const W = 512;
  const R = rnd(seed * 7919);
  const c = document.createElement('canvas');
  c.width = c.height = W;
  const g = c.getContext('2d')!;
  g.fillStyle = '#474c59';
  g.fillRect(0, 0, W, W);

  // Broad warm-slate painted patches
  for (let i = 0; i < 65; i++) {
    const x = R() * W;
    const y = R() * W;
    const r = 18 + R() * 52;
    g.fillStyle = R() > 0.5 ? 'rgba(92,98,112,0.14)' : 'rgba(42,46,56,0.18)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  // Subtle cracks
  g.strokeStyle = 'rgba(30,32,42,0.45)';
  g.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    let x = R() * W;
    let y = R() * W;
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (R() - 0.5) * 60;
      y += 25 + R() * 35;
      g.lineTo(x, y);
    }
    g.stroke();
  }

  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: 0.88, metalness: 0.04 });
};

/** Builder from cartoon-shorts-kit: merges rounded boxes/cylinders/spheres into 1 draw call per material */
export class Builder {
  private batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private T = new THREE.Object3D();
  private base = new THREE.Matrix4();

  put(g: THREE.BufferGeometry, m: THREE.Material, p: T3 = [0, 0, 0], r: T3 = [0, 0, 0], s: number | T3 = 1) {
    const T = this.T;
    T.position.set(...p);
    T.rotation.set(...r);
    if (typeof s === 'number') T.scale.setScalar(s);
    else T.scale.set(...s);
    T.updateMatrix();

    const q = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(q.attributes)) {
      if (k !== 'position' && k !== 'normal' && k !== 'uv') q.deleteAttribute(k);
    }
    if (!q.attributes.normal) q.computeVertexNormals();
    if (!q.attributes.uv) {
      q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2));
    }
    q.clearGroups();
    q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(this.base, T.matrix));

    const l = this.batches.get(m);
    if (l) l.push(q);
    else this.batches.set(m, [q]);
    return this;
  }

  at(p: T3, r: T3, s: number | T3, fn: () => void) {
    const T = this.T;
    const prev = this.base.clone();
    T.position.set(...p);
    T.rotation.set(...r);
    if (typeof s === 'number') T.scale.setScalar(s);
    else T.scale.set(...s);
    T.updateMatrix();
    this.base = prev.clone().multiply(T.matrix);
    fn();
    this.base = prev;
    return this;
  }

  box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = 0.015, rot: T3 = [0, 0, 0]) {
    const maxDim = Math.max(w, h, d);
    const minDim = Math.max(1e-4, Math.min(w, h, d));
    const useRounded = r > 0 && maxDim / minDim <= 28;
    return this.put(useRounded ? roundedBox(w, h, d, r) : new THREE.BoxGeometry(w, h, d), m, [x, y, z], rot);
  }

  cyl(r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, rot: T3 = [0, 0, 0], n = 16, r2?: number) {
    return this.put(new THREE.CylinderGeometry(r2 ?? r, r, h, n), m, [x, y, z], rot);
  }

  ball(r: number, m: THREE.Material, x = 0, y = 0, z = 0, s: T3 = [1, 1, 1]) {
    return this.put(new THREE.SphereGeometry(r, 14, 10), m, [x, y, z], [0, 0, 0], s);
  }

  done(shadow = true) {
    const g = new THREE.Group();
    this.batches.forEach((gs, m) => {
      const merged = mergeGeometries(gs, false);
      if (!merged) return;
      const me = new THREE.Mesh(merged, m);
      me.castShadow = shadow;
      me.receiveShadow = true;
      g.add(me);
    });
    this.batches.clear();
    return g;
  }
}

const v3 = (p: P3) => (p instanceof THREE.Vector3 ? p.clone() : new THREE.Vector3(...p));

export const catenary = (a: P3, b: P3, sag = 0.08, n = 14) => {
  const A = v3(a);
  const B = v3(b);
  const out: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(A.clone().lerp(B, t).add(new THREE.Vector3(0, -4 * sag * t * (1 - t), 0)));
  }
  return out;
};

export const ropeTime = { value: 0 };

export const ropeMat = (color = '#2b2d38', o: { pitch?: number; contrast?: number; rough?: number; sway?: number } = {}) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.65, metalness: 0.15 });
  const U = {
    uPitch: { value: o.pitch ?? 0.04 },
    uCon: { value: o.contrast ?? 0.28 },
    uSway: { value: o.sway ?? 0 },
    uTC: ropeTime,
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader =
      'varying vec2 vUvC; attribute float aS; uniform float uSway, uTC;\n' +
      sh.vertexShader
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n vUvC = uv;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n transformed += vec3(sin(uTC * 1.4 + position.y * 0.4 + position.x * 0.25), 0.2 * sin(uTC * 0.95 + position.z), cos(uTC * 1.1 + position.x * 0.3)) * uSway * aS;'
        );
    sh.fragmentShader =
      'varying vec2 vUvC; uniform float uPitch, uCon;\n' +
      sh.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        { float h = fract(vUvC.x / uPitch + vUvC.y * 2.0); float cord = smoothstep(0.0, 0.2, h) * smoothstep(1.0, 0.7, h);
          diffuseColor.rgb *= mix(1.0 - uCon, 1.0, cord); }`
      );
  };
  m.customProgramCacheKey = () => 'rope_cable';
  return m;
};

/** Ropes & Cables builder from cartoon-shorts-kit: merges cables, power lines, and coils into ONE mesh */
export class Ropes {
  private geos: THREE.BufferGeometry[] = [];

  line(pts: THREE.Vector3[], r = 0.012, sides = 6) {
    if (pts.length < 2) return this;
    const curve = new THREE.CatmullRomCurve3(pts);
    const L = Math.max(0.1, curve.getLength());
    const seg = Math.max(4, Math.min(80, Math.ceil(L / 0.18) + pts.length));
    const g = new THREE.TubeGeometry(curve, seg, r, sides, false);
    const uv = g.attributes.uv;
    const aS = new Float32Array(uv.count);
    for (let i = 0; i < uv.count; i++) {
      aS[i] = Math.sin(Math.PI * uv.getX(i));
      uv.setX(i, uv.getX(i) * L);
    }
    g.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
    this.geos.push(g);
    return this;
  }

  rope(a: P3, b: P3, o: { sag?: number; r?: number; n?: number } = {}) {
    return this.line(catenary(a, b, o.sag ?? 0.06, o.n ?? 12), o.r ?? 0.012);
  }

  coil(c: P3, R = 0.16, n = 4, r = 0.009) {
    const C = v3(c);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= n * 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const rr = R - (i / (n * 18)) * (R - 2.4 * r) * 0.72;
      pts.push(new THREE.Vector3(C.x + Math.cos(a) * rr, C.y + r + 0.002 * Math.sin(i * 0.7), C.z + Math.sin(a) * rr));
    }
    return this.line(pts, r, 6);
  }

  mesh(mat: THREE.Material, shadow = true) {
    const merged = this.geos.length ? mergeGeometries(this.geos, false) : new THREE.BufferGeometry();
    const m = new THREE.Mesh(merged || new THREE.BufferGeometry(), mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.userData.noInk = true;
    this.geos = [];
    return m;
  }
}
