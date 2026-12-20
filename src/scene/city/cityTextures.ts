import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function toTex(
  c: HTMLCanvasElement,
  opts: { repeatX?: number; repeatY?: number; srgb?: boolean; aniso?: number } = {},
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  if (opts.repeatX || opts.repeatY) t.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = opts.aniso ?? 8;
  t.needsUpdate = true;
  return t;
}

export interface CityTextureBundle {
  asphalt: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  junkRoad: THREE.CanvasTexture;
  junkRoadRoughness: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  radioKaikanMap: THREE.CanvasTexture;
  radioKaikanEmissive: THREE.CanvasTexture;
  segaMap: THREE.CanvasTexture;
  segaEmissive: THREE.CanvasTexture;
  sofmapMap: THREE.CanvasTexture;
  sofmapEmissive: THREE.CanvasTexture;
  udxMap: THREE.CanvasTexture;
  udxEmissive: THREE.CanvasTexture;
  yodobashiMap: THREE.CanvasTexture;
  yodobashiEmissive: THREE.CanvasTexture;
  redBrickArch: THREE.CanvasTexture;
  redBrickBump: THREE.CanvasTexture;
  braunAwning: THREE.CanvasTexture;
  braunWall: THREE.CanvasTexture;
  mayQueenSign: THREE.CanvasTexture;
  coinLockerMap: THREE.CanvasTexture;
  subwaySign: THREE.CanvasTexture;
  shopfrontMap: THREE.CanvasTexture;
  shopfrontEmissive: THREE.CanvasTexture;
  vendingMap: THREE.CanvasTexture;
  vendingEmissive: THREE.CanvasTexture;
  roadGantrySign: THREE.CanvasTexture;
  officeMaps: THREE.CanvasTexture[];
  officeEmissives: THREE.CanvasTexture[];
  skylineMap: THREE.CanvasTexture;
  skylineEmissive: THREE.CanvasTexture;
  bladeSigns: THREE.CanvasTexture[];
  cloudDeck: THREE.CanvasTexture;
  rkMarquee: THREE.CanvasTexture;
  rkVerticalSign: THREE.CanvasTexture;
  rkTenantBand: THREE.CanvasTexture;
  rkSolarPanel: THREE.CanvasTexture;
  rkFractureDecal: THREE.CanvasTexture;
  rkFenceAlpha: THREE.CanvasTexture;
  streetBanners: THREE.CanvasTexture[];
  rooftopBillboards: THREE.CanvasTexture[];
  jrExitSign: THREE.CanvasTexture;
  donkiSign: THREE.CanvasTexture;
  gamersSign: THREE.CanvasTexture;
  mandarakeSign: THREE.CanvasTexture;
  udxScreen: THREE.CanvasTexture;
}

function buildBladeSign(
  text: string,
  sub: string,
  bg: string,
  fg: string,
  accent: string,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 512);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 512);

  // Subtle internal vertical gradient for lit acrylic lightbox look
  const g = ctx.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.22)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.08)');
  g.addColorStop(0.82, 'rgba(255,255,255,0.08)');
  g.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 512);

  // Outer metal & neon frame
  ctx.strokeStyle = '#181c24';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 508);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.strokeRect(9, 9, 110, 494);

  // Inner header block
  ctx.fillStyle = accent;
  ctx.fillRect(16, 18, 96, 56);
  ctx.fillStyle = bg;
  ctx.font = '900 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sub, 64, 46);

  // Vertical characters with subtle dark drop-shadow for crisp readability
  const chars = [...text];
  const step = Math.min(62, 380 / Math.max(chars.length, 1));
  const startY = 112 + (380 - step * (chars.length - 1)) * 0.5;
  ctx.font = '900 44px sans-serif';
  chars.forEach((ch, idx) => {
    const cy = startY + idx * step;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillText(ch, 66, cy + 2);
    ctx.fillStyle = fg;
    ctx.fillText(ch, 64, cy);
  });

  return toTex(c, { srgb: true });
}

function buildOfficePair(seed: number, baseColor: string, trimColor: string, warmBias: number) {
  const [cMap, ctxM] = makeCanvas(512, 512);
  const [cEm, ctxE] = makeCanvas(512, 512);

  ctxM.fillStyle = baseColor;
  ctxM.fillRect(0, 0, 512, 512);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, 512, 512);

  let rng = seed * 9301 + 49297;
  const rand = () => {
    rng = (rng * 16807) % 2147483647;
    return (rng & 0xffff) / 0xffff;
  };

  // Architectural precast concrete panel joints & vertical rain weathering
  ctxM.strokeStyle = 'rgba(20,24,32,0.22)';
  ctxM.lineWidth = 2;
  for (let x = 0; x <= 512; x += 64) {
    ctxM.beginPath();
    ctxM.moveTo(x, 0);
    ctxM.lineTo(x, 512);
    ctxM.stroke();
  }
  for (let i = 0; i < 42; i++) {
    const wx = Math.floor(rand() * 512);
    const wy = Math.floor(rand() * 440);
    const wh = 22 + Math.floor(rand() * 58);
    ctxM.fillStyle = 'rgba(24,26,32,0.10)';
    ctxM.fillRect(wx, wy, 4 + Math.floor(rand() * 6), wh);
  }

  const floors = 10;
  const fh = 512 / floors;

  for (let f = 0; f < floors; f++) {
    const y = f * fh;
    // Concrete floor slab ledge + shadow drip under ledge
    ctxM.fillStyle = trimColor;
    ctxM.fillRect(0, y, 512, 8);
    ctxM.fillStyle = 'rgba(14,16,22,0.30)';
    ctxM.fillRect(0, y + 8, 512, 4);

    // Occasional exterior AC louver vent strip between floors
    if (f > 0 && f < floors - 1 && (f + seed) % 3 === 0) {
      ctxM.fillStyle = '#383e48';
      ctxM.fillRect(10, y + 2, 22, 5);
      ctxM.fillRect(480, y + 2, 22, 5);
    }

    const cols = 4;
    const cw = 512 / cols;
    for (let col = 0; col < cols; col++) {
      const wx = col * cw + 14;
      const wy = y + 13;
      const ww = cw - 28;
      const wh = fh - 20;

      const lit = f === floors - 1 ? true : rand() > 0.34;
      if (lit) {
        const isWarm = rand() < warmBias;
        const gWin = ctxM.createLinearGradient(wx, wy, wx, wy + wh);
        if (isWarm) {
          gWin.addColorStop(0, '#fff2d0');
          gWin.addColorStop(0.55, '#ffd796');
          gWin.addColorStop(1, '#c99358');
        } else {
          gWin.addColorStop(0, '#e4f5ff');
          gWin.addColorStop(0.55, '#b8e0ff');
          gWin.addColorStop(1, '#6a96ba');
        }
        ctxM.fillStyle = gWin;
        ctxM.fillRect(wx, wy, ww, wh);

        // Emissive glow with subtle interior ceiling-to-desk falloff
        const gEm = ctxE.createLinearGradient(wx, wy, wx, wy + wh);
        gEm.addColorStop(0, isWarm ? '#ffd285' : '#96d8ff');
        gEm.addColorStop(0.7, isWarm ? '#f5a94c' : '#58a8e6');
        gEm.addColorStop(1, isWarm ? '#7d4b1e' : '#244d73');
        ctxE.fillStyle = gEm;
        ctxE.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);

        // Interior blinds or office partition silhouette
        if (rand() > 0.48) {
          const blindH = Math.floor(wh * (0.28 + rand() * 0.25));
          ctxM.fillStyle = 'rgba(30,36,48,0.28)';
          ctxM.fillRect(wx + 2, wy + 2, ww - 4, blindH);
          ctxE.fillStyle = 'rgba(0,0,0,0.42)';
          ctxE.fillRect(wx + 2, wy + 2, ww - 4, blindH);
        }
      } else {
        // Dark reflective glass with subtle twilight sky gradient
        const gDark = ctxM.createLinearGradient(wx, wy, wx, wy + wh);
        gDark.addColorStop(0, '#364b66');
        gDark.addColorStop(0.55, '#223144');
        gDark.addColorStop(1, '#18212e');
        ctxM.fillStyle = gDark;
        ctxM.fillRect(wx, wy, ww, wh);
      }

      // Anodized aluminum window frame + center vertical mullion + lower sill
      ctxM.strokeStyle = '#1b2029';
      ctxM.lineWidth = 3;
      ctxM.strokeRect(wx, wy, ww, wh);
      ctxM.fillStyle = '#252c38';
      ctxM.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);
      ctxM.fillRect(wx - 2, wy + wh, ww + 4, 3);
      ctxE.fillStyle = '#000000';
      ctxE.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);
    }
  }

  // Detailed ground-floor glowing Akihabara retail shopfront band
  const gfY = 512 - fh + 6;
  const gfH = fh - 10;
  ctxM.fillStyle = '#232830';
  ctxM.fillRect(0, gfY - 4, 512, gfH + 8);
  for (let b = 0; b < 3; b++) {
    const bx = 12 + b * 166;
    ctxM.fillStyle = b === 1 ? '#fff4d8' : '#e6f5ff';
    ctxM.fillRect(bx, gfY + 2, 152, gfH - 4);
    ctxE.fillStyle = b === 1 ? '#ffd68c' : '#8ed2ff';
    ctxE.fillRect(bx + 3, gfY + 4, 146, gfH - 8);
    // Horizontal retail shelf silhouette
    ctxM.fillStyle = 'rgba(28,32,42,0.34)';
    ctxM.fillRect(bx + 6, gfY + gfH * 0.58, 140, 4);
    ctxE.fillStyle = 'rgba(0,0,0,0.45)';
    ctxE.fillRect(bx + 6, gfY + gfH * 0.58, 140, 4);
  }

  return {
    map: toTex(cMap, { srgb: true }),
    emissive: toTex(cEm, { srgb: true }),
  };
}

function drawManhole(
  ctx: CanvasRenderingContext2D,
  ctxRough: CanvasRenderingContext2D | null,
  ctxBump: CanvasRenderingContext2D | null,
  cx: number,
  cy: number,
  r: number,
) {
  ctx.fillStyle = '#383d46';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a515c';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#232730';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r * 0.3, cy + Math.sin(ang) * r * 0.3);
    ctx.lineTo(cx + Math.cos(ang) * r * 0.92, cy + Math.sin(ang) * r * 0.92);
    ctx.stroke();
  }
  if (ctxRough) {
    // Cast-iron cover catches slightly more specular sheen
    ctxRough.fillStyle = '#5c5c5c';
    ctxRough.beginPath();
    ctxRough.arc(cx * 0.5, cy * 0.5, r * 0.5, 0, Math.PI * 2);
    ctxRough.fill();
  }
  if (ctxBump) {
    ctxBump.strokeStyle = '#303030';
    ctxBump.lineWidth = 2;
    ctxBump.beginPath();
    ctxBump.arc(cx * 0.5, cy * 0.5, r * 0.5, 0, Math.PI * 2);
    ctxBump.stroke();
  }
}

function drawStormGrate(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#1f232a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#5c6470';
  for (let gy = y + 3; gy < y + h - 2; gy += 6) {
    ctx.fillRect(x + 2, gy, w - 4, 2);
  }
  ctx.strokeStyle = '#404650';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
}

export function createCityTextures(): CityTextureBundle {
  // =========================================================================
  // 1. PHOTOREALISTIC CHUO-DORI ASPHALT (Albedo 1024 + Roughness 512 + Bump 512)
  // =========================================================================
  const [cRoad, ctxRoad] = makeCanvas(1024, 1024);
  const [cRoadR, ctxRoadR] = makeCanvas(512, 512);
  const [cRoadB, ctxRoadB] = makeCanvas(512, 512);

  ctxRoad.fillStyle = '#262a31';
  ctxRoad.fillRect(0, 0, 1024, 1024);
  // Base roughness ~0.72 (184/255)
  ctxRoadR.fillStyle = 'rgb(184,184,184)';
  ctxRoadR.fillRect(0, 0, 512, 512);
  // Base bump mid-grey
  ctxRoadB.fillStyle = 'rgb(128,128,128)';
  ctxRoadB.fillRect(0, 0, 512, 512);

  // Subtle asphalt patching slabs (weathered Tokyo resurfacing rectangles)
  const patches = [
    [54, 120, 180, 260, '#2b3038', 165],
    [540, 460, 210, 320, '#22262d', 192],
    [290, 690, 165, 220, '#2c313a', 158],
    [760, 90, 190, 240, '#23272e', 176],
  ] as const;
  for (const [px, py, pw, ph, col, rVal] of patches) {
    ctxRoad.fillStyle = col;
    ctxRoad.fillRect(px, py, pw, ph);
    ctxRoad.strokeStyle = '#181b21';
    ctxRoad.lineWidth = 3;
    ctxRoad.strokeRect(px, py, pw, ph);
    ctxRoadR.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    ctxRoadR.fillRect(px * 0.5, py * 0.5, pw * 0.5, ph * 0.5);
    ctxRoadB.strokeStyle = '#545454';
    ctxRoadB.lineWidth = 2;
    ctxRoadB.strokeRect(px * 0.5, py * 0.5, pw * 0.5, ph * 0.5);
  }

  // Polished darker rubber tire tracks in all 4 lanes (lower roughness -> subtle twilight reflections!)
  const tireTrackCenters = [110, 190, 340, 420, 604, 684, 834, 914];
  for (const tx of tireTrackCenters) {
    const gTrack = ctxRoad.createLinearGradient(tx - 34, 0, tx + 34, 0);
    gTrack.addColorStop(0, 'rgba(18,20,25,0)');
    gTrack.addColorStop(0.5, 'rgba(16,18,24,0.34)');
    gTrack.addColorStop(1, 'rgba(18,20,25,0)');
    ctxRoad.fillStyle = gTrack;
    ctxRoad.fillRect(tx - 34, 0, 68, 1024);

    // Polished lower roughness along tire ruts (~0.36 -> 92/255)
    const gRough = ctxRoadR.createLinearGradient(tx * 0.5 - 18, 0, tx * 0.5 + 18, 0);
    gRough.addColorStop(0, 'rgba(92,92,92,0)');
    gRough.addColorStop(0.5, 'rgba(84,84,84,0.75)');
    gRough.addColorStop(1, 'rgba(92,92,92,0)');
    ctxRoadR.fillStyle = gRough;
    ctxRoadR.fillRect(tx * 0.5 - 18, 0, 36, 512);
  }

  // Damp twilight sheen patches along gutter & lane depressions (glossy neon reflection!)
  for (let i = 0; i < 14; i++) {
    const cx = 40 + ((i * 193) % 432);
    const cy = 30 + ((i * 137) % 452);
    const rx = 24 + (i % 4) * 14;
    const ry = 42 + (i % 5) * 18;
    const gp = ctxRoadR.createRadialGradient(cx, cy, 4, cx, cy, ry);
    gp.addColorStop(0, 'rgba(42,42,42,0.82)');
    gp.addColorStop(0.6, 'rgba(72,72,72,0.45)');
    gp.addColorStop(1, 'rgba(184,184,184,0)');
    ctxRoadR.fillStyle = gp;
    ctxRoadR.beginPath();
    ctxRoadR.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctxRoadR.fill();
  }

  // Fine mineral aggregate speckle (fast deterministic loop)
  for (let i = 0; i < 9500; i++) {
    const x = (i * 257 + (i % 7) * 13) % 1024;
    const y = (i * 461 + (i % 11) * 19) % 1024;
    const v = 32 + (i % 26);
    ctxRoad.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctxRoad.fillRect(x, y, 2, 2);
    if (i < 4200) {
      const bv = 104 + (i % 48);
      ctxRoadB.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxRoadB.fillRect(x * 0.5, y * 0.5, 2, 2);
    }
  }

  // Subtle bitumen tar-sealed hairline cracks
  ctxRoad.strokeStyle = '#17191f';
  ctxRoad.lineWidth = 2.5;
  ctxRoadB.strokeStyle = '#484848';
  ctxRoadB.lineWidth = 1.5;
  for (let c = 0; c < 6; c++) {
    let cx = 80 + c * 165;
    let cy = (c * 173) % 860;
    ctxRoad.beginPath();
    ctxRoad.moveTo(cx, cy);
    ctxRoadB.beginPath();
    ctxRoadB.moveTo(cx * 0.5, cy * 0.5);
    for (let s = 0; s < 6; s++) {
      cx += ((c + s) % 2 === 0 ? 1 : -1) * (12 + ((c * 7 + s * 13) % 18));
      cy += 24 + ((c * 5 + s * 9) % 20);
      ctxRoad.lineTo(cx, cy);
      ctxRoadB.lineTo(cx * 0.5, cy * 0.5);
    }
    ctxRoad.stroke();
    ctxRoadB.stroke();
  }

  // Gutter shadow & storm-drain grates along both curb edges
  const gLeft = ctxRoad.createLinearGradient(0, 0, 38, 0);
  gLeft.addColorStop(0, 'rgba(12,14,18,0.58)');
  gLeft.addColorStop(1, 'rgba(12,14,18,0)');
  ctxRoad.fillStyle = gLeft;
  ctxRoad.fillRect(0, 0, 38, 1024);
  const gRight = ctxRoad.createLinearGradient(986, 0, 1024, 0);
  gRight.addColorStop(0, 'rgba(12,14,18,0)');
  gRight.addColorStop(1, 'rgba(12,14,18,0.58)');
  ctxRoad.fillStyle = gRight;
  ctxRoad.fillRect(986, 0, 38, 1024);

  for (const gy of [140, 650]) {
    drawStormGrate(ctxRoad, 8, gy, 18, 42);
    drawStormGrate(ctxRoad, 998, gy + 180, 18, 42);
  }
  // Circular Tokyo cast-iron manhole covers
  drawManhole(ctxRoad, ctxRoadR, ctxRoadB, 315, 290, 21);
  drawManhole(ctxRoad, ctxRoadR, ctxRoadB, 720, 770, 21);

  // Centerline double-amber Tokyo arterial stripe (slightly weathered)
  ctxRoad.fillStyle = '#e6a622';
  ctxRoad.fillRect(499, 0, 9, 1024);
  ctxRoad.fillRect(516, 0, 9, 1024);
  // Crisp dashed lane dividers
  ctxRoad.fillStyle = '#dde2ea';
  for (let y = 24; y < 1024; y += 128) {
    ctxRoad.fillRect(256, y, 10, 68);
    ctxRoad.fillRect(758, y, 10, 68);
  }
  // Outer edge white curb lines
  ctxRoad.fillRect(30, 0, 11, 1024);
  ctxRoad.fillRect(983, 0, 11, 1024);

  // Painted white Tokyo directional lane arrows (↑ / ↓)
  const drawLaneArrow = (cx: number, cy: number, up: boolean) => {
    ctxRoad.save();
    ctxRoad.translate(cx, cy);
    if (!up) ctxRoad.rotate(Math.PI);
    ctxRoad.fillStyle = 'rgba(222,226,234,0.82)';
    ctxRoad.fillRect(-7, -22, 14, 72);
    ctxRoad.beginPath();
    ctxRoad.moveTo(0, -54);
    ctxRoad.lineTo(-24, -14);
    ctxRoad.lineTo(24, -14);
    ctxRoad.closePath();
    ctxRoad.fill();
    ctxRoad.restore();
  };
  drawLaneArrow(150, 520, false);
  drawLaneArrow(382, 520, false);
  drawLaneArrow(642, 520, true);
  drawLaneArrow(874, 520, true);

  const asphalt = toTex(cRoad, { repeatX: 1, repeatY: 22 });
  const asphaltRoughness = toTex(cRoadR, { repeatX: 1, repeatY: 22, srgb: false });
  const asphaltBump = toTex(cRoadB, { repeatX: 1, repeatY: 22, srgb: false });

  // =========================================================================
  // 1B. NARROW JUNK STREET / BACKSTREET ASPHALT (512x512 — no 4-lane yellow lines)
  // =========================================================================
  const [cJunk, ctxJunk] = makeCanvas(512, 512);
  const [cJunkR, ctxJunkR] = makeCanvas(256, 256);
  ctxJunk.fillStyle = '#2c3037';
  ctxJunk.fillRect(0, 0, 512, 512);
  ctxJunkR.fillStyle = 'rgb(176,176,176)';
  ctxJunkR.fillRect(0, 0, 256, 256);

  // Resurfaced utility trench patch down the backstreet
  ctxJunk.fillStyle = '#23272e';
  ctxJunk.fillRect(184, 0, 62, 512);
  ctxJunk.strokeStyle = '#17191e';
  ctxJunk.lineWidth = 2;
  ctxJunk.strokeRect(184, -2, 62, 516);

  // Subtle dual wheel tracks & damp sheen
  for (const tx of [145, 365]) {
    const g = ctxJunk.createLinearGradient(tx - 32, 0, tx + 32, 0);
    g.addColorStop(0, 'rgba(14,16,22,0)');
    g.addColorStop(0.5, 'rgba(14,16,22,0.34)');
    g.addColorStop(1, 'rgba(14,16,22,0)');
    ctxJunk.fillStyle = g;
    ctxJunk.fillRect(tx - 32, 0, 64, 512);
    ctxJunkR.fillStyle = 'rgba(92,92,92,0.65)';
    ctxJunkR.fillRect(tx * 0.5 - 14, 0, 28, 256);
  }
  for (let i = 0; i < 4200; i++) {
    const x = (i * 197) % 512;
    const y = (i * 353) % 512;
    const v = 34 + (i % 22);
    ctxJunk.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctxJunk.fillRect(x, y, 2, 2);
  }
  // Authentic Japanese side-street pedestrian shoulder white lines (路側帯) + grates + manhole
  ctxJunk.fillStyle = '#d6dce4';
  ctxJunk.fillRect(42, 0, 8, 512);
  ctxJunk.fillRect(462, 0, 8, 512);
  drawStormGrate(ctxJunk, 10, 110, 22, 48);
  drawStormGrate(ctxJunk, 480, 330, 22, 48);
  drawManhole(ctxJunk, ctxJunkR, null, 258, 240, 20);

  const junkRoad = toTex(cJunk, { repeatX: 1, repeatY: 16 });
  const junkRoadRoughness = toTex(cJunkR, { repeatX: 1, repeatY: 16, srgb: false });

  // =========================================================================
  // 2. TOKYO INTERLOCKING PAVER SIDEWALK + TACTILE BRAILLE STRIP + BUMP
  // =========================================================================
  const [cSw, ctxSw] = makeCanvas(512, 512);
  const [cSwB, ctxSwB] = makeCanvas(512, 512);
  ctxSw.fillStyle = '#8b9099';
  ctxSw.fillRect(0, 0, 512, 512);
  ctxSwB.fillStyle = '#9a9a9a';
  ctxSwB.fillRect(0, 0, 512, 512);

  // Interlocking multi-tone Tokyo pavers
  const tileSize = 32;
  for (let row = 0; row < 16; row++) {
    const stagger = (row % 2) * 16;
    for (let col = -1; col < 17; col++) {
      const tx = col * tileSize + stagger;
      const ty = row * tileSize;
      const tone = ((row * 13 + col * 19) % 5) * 4 - 8;
      ctxSw.fillStyle = `rgb(${136 + tone},${140 + tone},${148 + tone})`;
      ctxSw.fillRect(tx + 1, ty + 1, tileSize - 2, tileSize - 2);
      ctxSwB.fillStyle = `rgb(${150 + tone},${150 + tone},${150 + tone})`;
      ctxSwB.fillRect(tx + 2, ty + 2, tileSize - 4, tileSize - 4);
      ctxSwB.strokeStyle = '#3c3c3c';
      ctxSwB.lineWidth = 2;
      ctxSwB.strokeRect(tx, ty, tileSize, tileSize);
    }
  }
  // Subtle sidewalk grime near outer curb edges
  const gCurbL = ctxSw.createLinearGradient(0, 0, 44, 0);
  gCurbL.addColorStop(0, 'rgba(35,38,44,0.42)');
  gCurbL.addColorStop(1, 'rgba(35,38,44,0)');
  ctxSw.fillStyle = gCurbL;
  ctxSw.fillRect(0, 0, 44, 512);

  // Granite curbstone strip along inner road edge
  ctxSw.fillStyle = '#a9afb8';
  ctxSw.fillRect(0, 0, 20, 512);
  ctxSw.fillStyle = '#626873';
  for (let y = 0; y < 512; y += 64) {
    ctxSw.fillRect(0, y, 20, 3);
  }

  // Iconic raised yellow Japanese tactile braille paving (点字ブロック)
  ctxSw.fillStyle = '#e8be1e';
  ctxSw.fillRect(58, 0, 38, 512);
  ctxSw.strokeStyle = '#b89212';
  ctxSw.lineWidth = 2;
  for (let y = 0; y < 512; y += 32) {
    ctxSw.strokeRect(58, y, 38, 32);
    // 4 raised guide bars per tactile tile
    for (let bx = 64; bx <= 88; bx += 8) {
      ctxSw.fillStyle = '#f8d64e';
      ctxSw.fillRect(bx, y + 4, 4, 24);
      ctxSwB.fillStyle = '#ffffff';
      ctxSwB.fillRect(bx, y + 4, 4, 24);
    }
  }

  const sidewalk = toTex(cSw, { repeatX: 1, repeatY: 36 });
  const sidewalkBump = toTex(cSwB, { repeatX: 1, repeatY: 36, srgb: false });

  // =========================================================================
  // 3. RADIO KAIKAN (2010 8F Iconic Yellow/Blue Facade + Shelf Display Depth)
  // =========================================================================
  const [cRk, ctxRk] = makeCanvas(512, 512);
  const [cRkE, ctxRkE] = makeCanvas(512, 512);
  ctxRk.fillStyle = '#ebc02d';
  ctxRk.fillRect(0, 0, 512, 512);
  ctxRkE.fillStyle = '#000000';
  ctxRkE.fillRect(0, 0, 512, 512);

  // Iconic blue edge corner pilasters with architectural concrete panel grooves
  ctxRk.fillStyle = '#254f8c';
  ctxRk.fillRect(0, 0, 56, 512);
  ctxRk.fillRect(456, 0, 56, 512);
  ctxRk.fillStyle = '#1b3b6b';
  for (let y = 0; y < 512; y += 32) {
    ctxRk.fillRect(0, y, 56, 2);
    ctxRk.fillRect(456, y, 56, 2);
  }

  const rkFloors = 8;
  const rkH = 440 / rkFloors;
  for (let f = 0; f < rkFloors; f++) {
    const y = 62 + f * rkH;
    ctxRk.fillStyle = '#cfa31b';
    ctxRk.fillRect(56, y, 400, 7);
    ctxRk.fillStyle = 'rgba(40,30,10,0.22)';
    ctxRk.fillRect(56, y + 7, 400, 3);
    for (let col = 0; col < 6; col++) {
      const wx = 66 + col * 64;
      const wy = y + 9;
      const ww = 54;
      const wh = rkH - 14;
      const warm = (f + col) % 3 !== 0;
      const gW = ctxRk.createLinearGradient(wx, wy, wx, wy + wh);
      gW.addColorStop(0, warm ? '#fff4d4' : '#e0f4ff');
      gW.addColorStop(0.65, warm ? '#ffd88a' : '#a8dcff');
      gW.addColorStop(1, warm ? '#c48d44' : '#588db8');
      ctxRk.fillStyle = gW;
      ctxRk.fillRect(wx, wy, ww, wh);
      ctxRkE.fillStyle = warm ? '#ffc96a' : '#8fd4ff';
      ctxRkE.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
      // Interior hobby display shelf bar
      ctxRk.fillStyle = 'rgba(40,34,26,0.32)';
      ctxRk.fillRect(wx + 3, wy + wh * 0.62, ww - 6, 4);
      ctxRkE.fillStyle = 'rgba(0,0,0,0.42)';
      ctxRkE.fillRect(wx + 3, wy + wh * 0.62, ww - 6, 4);

      ctxRk.strokeStyle = '#2d415c';
      ctxRk.lineWidth = 2;
      ctxRk.strokeRect(wx, wy, ww, wh);
    }
  }
  ctxRk.fillStyle = '#c82424';
  ctxRk.fillRect(0, 496, 512, 16);
  const radioKaikanMap = toTex(cRk);
  const radioKaikanEmissive = toTex(cRkE);

  // Radio Kaikan Rooftop Marquee Sign (ラジオ会館)
  const [cRkm, ctxRkm] = makeCanvas(512, 160);
  ctxRkm.fillStyle = '#f2c629';
  ctxRkm.fillRect(0, 0, 512, 160);
  ctxRkm.strokeStyle = '#21457a';
  ctxRkm.lineWidth = 10;
  ctxRkm.strokeRect(6, 6, 500, 148);
  ctxRkm.fillStyle = '#d62222';
  ctxRkm.font = '900 72px sans-serif';
  ctxRkm.textAlign = 'center';
  ctxRkm.textBaseline = 'middle';
  ctxRkm.fillText('ラジオ会館', 256, 68);
  ctxRkm.fillStyle = '#183766';
  ctxRkm.font = '800 28px sans-serif';
  ctxRkm.fillText('AKIHABARA RADIO KAIKAN', 256, 126);
  const rkMarquee = toTex(cRkm);

  // 3B. Iconic Full-Height Vertical Teal Facade Signboard (秋葉原ラジオ会館 — Blueprint Fig 1.0!)
  const [cRkv, ctxRkv] = makeCanvas(160, 768);
  const gRkv = ctxRkv.createLinearGradient(0, 0, 160, 0);
  gRkv.addColorStop(0, '#135c66');
  gRkv.addColorStop(0.2, '#1f8794');
  gRkv.addColorStop(0.8, '#1f8794');
  gRkv.addColorStop(1, '#114d56');
  ctxRkv.fillStyle = gRkv;
  ctxRkv.fillRect(0, 0, 160, 768);
  ctxRkv.strokeStyle = '#d4f6fb';
  ctxRkv.lineWidth = 7;
  ctxRkv.strokeRect(8, 8, 144, 752);
  ctxRkv.strokeStyle = '#0e3640';
  ctxRkv.lineWidth = 3;
  ctxRkv.strokeRect(15, 15, 130, 738);

  const rkKanji = ['秋', '葉', '原', 'ラ', 'ジ', 'オ', '会', '館'];
  ctxRkv.textAlign = 'center';
  ctxRkv.textBaseline = 'middle';
  ctxRkv.font = '900 66px sans-serif';
  rkKanji.forEach((ch, idx) => {
    const cy = 68 + idx * 78;
    ctxRkv.fillStyle = 'rgba(8,28,34,0.45)';
    ctxRkv.fillText(ch, 83, cy + 3);
    ctxRkv.fillStyle = '#ffffff';
    ctxRkv.fillText(ch, 80, cy);
  });
  ctxRkv.fillStyle = '#0f3f48';
  ctxRkv.fillRect(18, 682, 124, 62);
  ctxRkv.fillStyle = '#ffe47a';
  ctxRkv.font = '900 22px sans-serif';
  ctxRkv.fillText('RADIO', 80, 703);
  ctxRkv.fillText('KAIKAN', 80, 728);
  const rkVerticalSign = toTex(cRkv);

  // 3C. 2F Tenant Marquee Band (K-BOOKS · VOLKS · HOBBY STATION · CARD KING — Blueprint Fig 1.0!)
  const [cRkt, ctxRkt] = makeCanvas(1024, 128);
  ctxRkt.fillStyle = '#1b2638';
  ctxRkt.fillRect(0, 0, 1024, 128);
  const tenants = [
    { name: 'K-BOOKS', sub: 'COMICS · DOUJIN', bg: '#153466', fg: '#ffffff', accent: '#62b6ff' },
    { name: 'VS VOLKS', sub: 'HOBBY PARADISE', bg: '#b81d28', fg: '#ffffff', accent: '#ffe066' },
    { name: 'HOBBY STATION', sub: 'TRADING CARDS', bg: '#1854a8', fg: '#fff3a8', accent: '#56d2ff' },
    { name: 'CARD KING', sub: 'AKIHABARA 2F', bg: '#9e1c24', fg: '#ffdf4d', accent: '#ffffff' },
  ];
  tenants.forEach((t, idx) => {
    const x = 14 + idx * 250;
    ctxRkt.fillStyle = t.bg;
    ctxRkt.fillRect(x, 14, 236, 100);
    ctxRkt.strokeStyle = t.accent;
    ctxRkt.lineWidth = 4;
    ctxRkt.strokeRect(x + 2, 16, 232, 96);
    ctxRkt.fillStyle = t.fg;
    ctxRkt.textAlign = 'center';
    ctxRkt.textBaseline = 'middle';
    ctxRkt.font = '900 28px sans-serif';
    ctxRkt.fillText(t.name, x + 118, 52);
    ctxRkt.fillStyle = t.accent;
    ctxRkt.font = '700 15px sans-serif';
    ctxRkt.fillText(t.sub, x + 118, 88);
  });
  const rkTenantBand = toTex(cRkt);

  // 3D. FG204 Exposed Photovoltaic Solar Array Panel Texture (Blueprint Fig 1.0!)
  const [cSol, ctxSol] = makeCanvas(256, 256);
  ctxSol.fillStyle = '#14264c';
  ctxSol.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 4; col++) {
      const shade = ((r + col) % 2) * 8;
      ctxSol.fillStyle = `rgb(${18 + shade}, ${42 + shade}, ${88 + shade * 1.4})`;
      ctxSol.fillRect(col * 64 + 4, r * 32 + 3, 56, 26);
    }
  }
  ctxSol.strokeStyle = '#9cb8d8';
  ctxSol.lineWidth = 2;
  for (let x = 0; x <= 256; x += 64) {
    ctxSol.beginPath();
    ctxSol.moveTo(x, 0);
    ctxSol.lineTo(x, 256);
    ctxSol.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctxSol.beginPath();
    ctxSol.moveTo(0, y);
    ctxSol.lineTo(256, y);
    ctxSol.stroke();
  }
  // Fine silver photovoltaic busbars
  ctxSol.strokeStyle = 'rgba(205,225,245,0.45)';
  ctxSol.lineWidth = 1;
  for (let x = 16; x < 256; x += 16) {
    ctxSol.beginPath();
    ctxSol.moveTo(x, 0);
    ctxSol.lineTo(x, 256);
    ctxSol.stroke();
  }
  const rkSolarPanel = toTex(cSol);

  // 3E. Structural Impact Breach & Radial Blast Fracture Decal (transparent PNG-style canvas!)
  const [cFr, ctxFr] = makeCanvas(512, 512);
  ctxFr.clearRect(0, 0, 512, 512);
  const gBlast = ctxFr.createRadialGradient(256, 220, 28, 256, 220, 235);
  gBlast.addColorStop(0, 'rgba(18,16,14,0.92)');
  gBlast.addColorStop(0.32, 'rgba(36,30,26,0.78)');
  gBlast.addColorStop(0.68, 'rgba(42,36,32,0.28)');
  gBlast.addColorStop(1, 'rgba(20,18,16,0)');
  ctxFr.fillStyle = gBlast;
  ctxFr.fillRect(0, 0, 512, 512);

  // Radiating structural concrete fracture lines
  const crackAngles = [-2.6, -2.15, -1.75, -1.3, -0.82, -0.35, 0.12, 0.58, 1.05, 1.48, 1.92, 2.38, 2.85];
  crackAngles.forEach((baseAng, idx) => {
    let x = 256 + Math.cos(baseAng) * 36;
    let y = 220 + Math.sin(baseAng) * 36;
    ctxFr.strokeStyle = '#121010';
    ctxFr.lineWidth = idx % 2 === 0 ? 5 : 3;
    ctxFr.beginPath();
    ctxFr.moveTo(x, y);
    for (let seg = 0; seg < 6; seg++) {
      const a = baseAng + ((seg % 2 === 0 ? 1 : -1) * (0.14 + (idx % 3) * 0.05));
      const step = 28 + ((idx * 7 + seg * 11) % 24);
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
      ctxFr.lineTo(x, y);
    }
    ctxFr.stroke();

    // Crisp lighter fractured concrete edge highlight beside main crack
    ctxFr.strokeStyle = 'rgba(218,205,180,0.45)';
    ctxFr.lineWidth = 1.5;
    ctxFr.stroke();
  });
  const rkFractureDecal = toTex(cFr);

  // =========================================================================
  // 4. SEGA / GiGO CRIMSON TOWER
  // =========================================================================
  const [cSega, ctxSega] = makeCanvas(512, 512);
  const [cSegaE, ctxSegaE] = makeCanvas(512, 512);
  ctxSega.fillStyle = '#cf1e28';
  ctxSega.fillRect(0, 0, 512, 512);
  ctxSegaE.fillStyle = '#240305';
  ctxSegaE.fillRect(0, 0, 512, 512);
  ctxSega.fillStyle = '#9a121a';
  for (let x = 0; x <= 512; x += 64) {
    ctxSega.fillRect(x - 4, 96, 8, 416);
  }
  ctxSega.fillStyle = '#ffffff';
  ctxSega.fillRect(24, 16, 464, 72);
  ctxSega.fillStyle = '#0e5bc4';
  ctxSega.font = '900 58px sans-serif';
  ctxSega.textAlign = 'center';
  ctxSega.textBaseline = 'middle';
  ctxSega.fillText('SEGA', 256, 54);
  ctxSegaE.fillStyle = '#b6ddff';
  ctxSegaE.fillRect(24, 16, 464, 72);
  ctxSegaE.fillStyle = '#1c86ff';
  ctxSegaE.font = '900 58px sans-serif';
  ctxSegaE.textAlign = 'center';
  ctxSegaE.textBaseline = 'middle';
  ctxSegaE.fillText('SEGA', 256, 54);

  const posterCols = ['#ff6a96', '#56d4ff', '#ffd648', '#8eff82'];
  const posterLabels = ['UFO', 'GAME', 'ARCADE', 'PRIZE', 'VF5', 'RHYTHM'];
  for (let r = 0; r < 5; r++) {
    const y = 112 + r * 76;
    for (let col = 0; col < 3; col++) {
      const px = 28 + col * 158;
      const pCol = posterCols[(r + col) % posterCols.length];
      ctxSega.fillStyle = pCol;
      ctxSega.fillRect(px, y, 138, 60);
      ctxSega.strokeStyle = '#24080a';
      ctxSega.lineWidth = 3;
      ctxSega.strokeRect(px, y, 138, 60);
      ctxSega.fillStyle = '#141822';
      ctxSega.font = '900 22px sans-serif';
      ctxSega.fillText(posterLabels[(r * 3 + col) % posterLabels.length], px + 69, y + 32);

      ctxSegaE.fillStyle = pCol;
      ctxSegaE.fillRect(px + 3, y + 3, 132, 54);
    }
  }
  const segaMap = toTex(cSega);
  const segaEmissive = toTex(cSegaE);

  // =========================================================================
  // 5. SOFMAP BLUE TOWER
  // =========================================================================
  const [cSof, ctxSof] = makeCanvas(512, 512);
  const [cSofE, ctxSofE] = makeCanvas(512, 512);
  ctxSof.fillStyle = '#1d5eb8';
  ctxSof.fillRect(0, 0, 512, 512);
  ctxSofE.fillStyle = '#040e24';
  ctxSofE.fillRect(0, 0, 512, 512);
  ctxSof.fillStyle = '#13448a';
  for (let x = 0; x < 512; x += 64) ctxSof.fillRect(x, 0, 3, 512);
  ctxSof.fillStyle = '#ffffff';
  ctxSof.font = '900 64px sans-serif';
  ctxSof.textAlign = 'center';
  ctxSof.fillText('Sofmap', 256, 86);
  ctxSofE.fillStyle = '#9cd2ff';
  ctxSofE.font = '900 64px sans-serif';
  ctxSofE.textAlign = 'center';
  ctxSofE.fillText('Sofmap', 256, 86);
  for (let r = 0; r < 6; r++) {
    const y = 128 + r * 60;
    ctxSof.fillStyle = '#d6e9ff';
    ctxSof.fillRect(32, y, 448, 38);
    ctxSof.strokeStyle = '#10284c';
    ctxSof.lineWidth = 3;
    ctxSof.strokeRect(32, y, 448, 38);
    ctxSofE.fillStyle = r % 2 === 0 ? '#7ec4ff' : '#ffe59c';
    ctxSofE.fillRect(36, y + 4, 440, 30);
  }
  const sofmapMap = toTex(cSof);
  const sofmapEmissive = toTex(cSofE);

  // =========================================================================
  // 6. AKIHABARA UDX GLASS LOUVER CURTAIN WALL
  // =========================================================================
  const [cUdx, ctxUdx] = makeCanvas(512, 512);
  const [cUdxE, ctxUdxE] = makeCanvas(512, 512);
  ctxUdx.fillStyle = '#25394d';
  ctxUdx.fillRect(0, 0, 512, 512);
  ctxUdxE.fillStyle = '#000000';
  ctxUdxE.fillRect(0, 0, 512, 512);
  for (let f = 0; f < 16; f++) {
    const y = f * 32;
    ctxUdx.fillStyle = '#536c84';
    ctxUdx.fillRect(0, y, 512, 6);
    for (let col = 0; col < 16; col++) {
      const lit = (f * 7 + col * 13) % 5 < 3;
      if (lit) {
        ctxUdx.fillStyle = f % 3 === 0 ? '#b7dcfa' : '#e6f2d9';
        ctxUdx.fillRect(col * 32 + 2, y + 8, 28, 20);
        ctxUdxE.fillStyle = f % 3 === 0 ? '#68b6f2' : '#d6e4a8';
        ctxUdxE.fillRect(col * 32 + 4, y + 10, 24, 16);
      } else {
        ctxUdx.fillStyle = '#1b2c3d';
        ctxUdx.fillRect(col * 32 + 2, y + 8, 28, 20);
      }
    }
  }
  const udxMap = toTex(cUdx, { repeatX: 2, repeatY: 2 });
  const udxEmissive = toTex(cUdxE, { repeatX: 2, repeatY: 2 });

  const [cUdxS, ctxUdxS] = makeCanvas(512, 256);
  const grd = ctxUdxS.createLinearGradient(0, 0, 512, 256);
  grd.addColorStop(0, '#10244a');
  grd.addColorStop(0.5, '#1b66a8');
  grd.addColorStop(1, '#20b6d6');
  ctxUdxS.fillStyle = grd;
  ctxUdxS.fillRect(0, 0, 512, 256);
  ctxUdxS.fillStyle = '#ffffff';
  ctxUdxS.font = '900 54px sans-serif';
  ctxUdxS.textAlign = 'center';
  ctxUdxS.fillText('AKIHABARA UDX', 256, 118);
  ctxUdxS.fillStyle = '#ffd86b';
  ctxUdxS.font = '700 26px monospace';
  ctxUdxS.fillText('TOKYO METROPOLITAN IT HUB · 2010', 256, 172);
  const udxScreen = toTex(cUdxS);

  // =========================================================================
  // 7. YODOBASHI AKIBA
  // =========================================================================
  const [cYodo, ctxYodo] = makeCanvas(512, 512);
  const [cYodoE, ctxYodoE] = makeCanvas(512, 512);
  ctxYodo.fillStyle = '#d9dde2';
  ctxYodo.fillRect(0, 0, 512, 512);
  ctxYodoE.fillStyle = '#000000';
  ctxYodoE.fillRect(0, 0, 512, 512);
  ctxYodo.fillStyle = '#14171f';
  ctxYodo.fillRect(0, 0, 512, 92);
  ctxYodo.fillStyle = '#ffffff';
  ctxYodo.font = '900 44px sans-serif';
  ctxYodo.textAlign = 'center';
  ctxYodo.fillText('Yodobashi-Akiba', 256, 58);
  ctxYodoE.fillStyle = '#ffffff';
  ctxYodoE.font = '900 44px sans-serif';
  ctxYodoE.textAlign = 'center';
  ctxYodoE.fillText('Yodobashi-Akiba', 256, 58);
  for (let f = 0; f < 8; f++) {
    const y = 108 + f * 48;
    ctxYodo.fillStyle = '#2d3748';
    ctxYodo.fillRect(20, y, 472, 28);
    ctxYodoE.fillStyle = '#a4c8e8';
    ctxYodoE.fillRect(26, y + 4, 460, 20);
  }
  const yodobashiMap = toTex(cYodo, { repeatX: 2, repeatY: 1 });
  const yodobashiEmissive = toTex(cYodoE, { repeatX: 2, repeatY: 1 });

  // =========================================================================
  // 8. 1912 MANSEIBASHI / mAAch ecute RED BRICK + BUMP
  // =========================================================================
  const [cBr, ctxBr] = makeCanvas(512, 512);
  const [cBrB, ctxBrB] = makeCanvas(256, 256);
  ctxBr.fillStyle = '#5a4d46'; // lime mortar base
  ctxBr.fillRect(0, 0, 512, 512);
  ctxBrB.fillStyle = '#383838';
  ctxBrB.fillRect(0, 0, 256, 256);

  for (let row = 0; row < 32; row++) {
    const y = row * 16;
    const off = (row % 2) * 16;
    for (let col = -1; col < 17; col++) {
      const shade = ((row * 11 + col * 17) % 5) * 8 - 10;
      ctxBr.fillStyle = `rgb(${128 + shade}, ${54 + Math.round(shade * 0.45)}, ${40 + Math.round(shade * 0.35)})`;
      ctxBr.fillRect(col * 32 + off + 2, y + 2, 28, 12);
      ctxBrB.fillStyle = `rgb(${180 + shade},${180 + shade},${180 + shade})`;
      ctxBrB.fillRect((col * 32 + off + 2) * 0.5, (y + 2) * 0.5, 14, 6);
    }
  }
  // Damp patina near base
  const gBrickDamp = ctxBr.createLinearGradient(0, 390, 0, 512);
  gBrickDamp.addColorStop(0, 'rgba(20,16,14,0)');
  gBrickDamp.addColorStop(1, 'rgba(20,16,14,0.45)');
  ctxBr.fillStyle = gBrickDamp;
  ctxBr.fillRect(0, 390, 512, 122);

  const redBrickArch = toTex(cBr, { repeatX: 6, repeatY: 2 });
  const redBrickBump = toTex(cBrB, { repeatX: 6, repeatY: 2, srgb: false });

  // =========================================================================
  // 9. BRAUN BUILDING EXTERIOR & AWNING
  // =========================================================================
  const [cBA, ctxBA] = makeCanvas(512, 128);
  ctxBA.fillStyle = '#1f5e3b';
  ctxBA.fillRect(0, 0, 512, 128);
  ctxBA.strokeStyle = '#133e26';
  ctxBA.lineWidth = 6;
  ctxBA.strokeRect(4, 4, 504, 120);
  ctxBA.fillStyle = '#f2efe6';
  ctxBA.font = '900 36px sans-serif';
  ctxBA.textAlign = 'center';
  ctxBA.fillText('ブラウン管工房 · BRAUN TUBE WORKSHOP', 256, 76);
  const braunAwning = toTex(cBA);

  const [cBW, ctxBW] = makeCanvas(256, 256);
  ctxBW.fillStyle = '#b7ab94';
  ctxBW.fillRect(0, 0, 256, 256);
  ctxBW.fillStyle = '#9e927b';
  for (let y = 0; y < 256; y += 24) ctxBW.fillRect(0, y, 256, 2);
  ctxBW.fillStyle = 'rgba(70,60,48,0.18)';
  ctxBW.fillRect(0, 0, 256, 36);
  const braunWall = toTex(cBW, { repeatX: 2, repeatY: 2 });

  // =========================================================================
  // 10. MAYQUEEN+NYAN2, COIN LOCKERS, SUBWAY SIGN
  // =========================================================================
  const [cMq, ctxMq] = makeCanvas(512, 160);
  ctxMq.fillStyle = '#36192b';
  ctxMq.fillRect(0, 0, 512, 160);
  ctxMq.strokeStyle = '#ff92c2';
  ctxMq.lineWidth = 8;
  ctxMq.strokeRect(8, 8, 496, 144);
  ctxMq.fillStyle = '#ffd1e8';
  ctxMq.font = '900 48px sans-serif';
  ctxMq.textAlign = 'center';
  ctxMq.fillText('MayQueen+Nyan²', 256, 74);
  ctxMq.fillStyle = '#ffdf88';
  ctxMq.font = '700 24px sans-serif';
  ctxMq.fillText('メイクイーン+ニャン² · MAID CAFE', 256, 122);
  const mayQueenSign = toTex(cMq);

  const [cLk, ctxLk] = makeCanvas(512, 256);
  ctxLk.fillStyle = '#3a6a9c';
  ctxLk.fillRect(0, 0, 512, 256);
  for (let col = 0; col < 8; col++) {
    for (let row = 0; row < 4; row++) {
      const x = 8 + col * 62;
      const y = 8 + row * 60;
      ctxLk.fillStyle = col === 5 && row === 2 ? '#c9b478' : '#7ea8cc';
      ctxLk.fillRect(x, y, 56, 54);
      ctxLk.fillStyle = '#1b2836';
      ctxLk.fillRect(x + 42, y + 16, 8, 16);
      ctxLk.fillStyle = '#ffffff';
      ctxLk.font = 'bold 12px monospace';
      ctxLk.fillText(`${col * 4 + row + 1}`, x + 8, y + 18);
    }
  }
  const coinLockerMap = toTex(cLk, { repeatX: 2, repeatY: 1 });

  const [cSub, ctxSub] = makeCanvas(512, 128);
  ctxSub.fillStyle = '#16202e';
  ctxSub.fillRect(0, 0, 512, 128);
  ctxSub.fillStyle = '#a8b6c4';
  ctxSub.beginPath();
  ctxSub.arc(64, 64, 38, 0, Math.PI * 2);
  ctxSub.fill();
  ctxSub.fillStyle = '#121a24';
  ctxSub.font = '900 42px sans-serif';
  ctxSub.textAlign = 'center';
  ctxSub.textBaseline = 'middle';
  ctxSub.fillText('H16', 64, 66);
  ctxSub.fillStyle = '#ffffff';
  ctxSub.textAlign = 'left';
  ctxSub.font = '800 32px sans-serif';
  ctxSub.fillText('東京メトロ 日比谷線 秋葉原駅', 120, 50);
  ctxSub.fillStyle = '#94c5e8';
  ctxSub.font = '700 22px sans-serif';
  ctxSub.fillText('HIBIYA LINE SUBWAY · EXIT 3', 120, 92);
  const subwaySign = toTex(cSub);

  // =========================================================================
  // 11. NEW: FLIGHT-CORRIDOR 1F RETAIL SHOPFRONT (512x256 Map + Emissive)
  // =========================================================================
  const [cShop, ctxShop] = makeCanvas(512, 256);
  const [cShopE, ctxShopE] = makeCanvas(512, 256);
  ctxShop.fillStyle = '#252a33';
  ctxShop.fillRect(0, 0, 512, 256);
  ctxShopE.fillStyle = '#000000';
  ctxShopE.fillRect(0, 0, 512, 256);

  // Top fascia signboard strip
  ctxShop.fillStyle = '#d42c2c';
  ctxShop.fillRect(6, 8, 240, 42);
  ctxShop.fillStyle = '#1b5eb8';
  ctxShop.fillRect(262, 8, 244, 42);
  ctxShopE.fillStyle = '#d44c3c';
  ctxShopE.fillRect(8, 10, 236, 38);
  ctxShopE.fillStyle = '#3c88e0';
  ctxShopE.fillRect(264, 10, 240, 38);

  ctxShop.fillStyle = '#fff5d6';
  ctxShop.font = '900 22px sans-serif';
  ctxShop.textAlign = 'center';
  ctxShop.textBaseline = 'middle';
  ctxShop.fillText('電子パーツ・中古PC', 126, 29);
  ctxShop.fillText('AKIBA HOBBY & GAME', 384, 29);

  // 3 glowing glass display bays + central sliding entrance door
  const bays = [
    { x: 10, w: 152, warm: true, tag: '激安' },
    { x: 174, w: 164, warm: false, tag: 'OPEN' },
    { x: 350, w: 152, warm: true, tag: '買取' },
  ];
  for (const bay of bays) {
    const gBay = ctxShop.createLinearGradient(bay.x, 60, bay.x, 232);
    gBay.addColorStop(0, bay.warm ? '#fff7df' : '#e6f6ff');
    gBay.addColorStop(0.65, bay.warm ? '#ffd796' : '#a8dcff');
    gBay.addColorStop(1, bay.warm ? '#b57b3c' : '#4a7ea8');
    ctxShop.fillStyle = gBay;
    ctxShop.fillRect(bay.x, 60, bay.w, 172);

    ctxShopE.fillStyle = bay.warm ? '#ffd386' : '#8fd0ff';
    ctxShopE.fillRect(bay.x + 3, 63, bay.w - 6, 166);

    // Interior shelves & merchandise blocks
    for (const sy of [118, 166, 206]) {
      ctxShop.fillStyle = 'rgba(32,36,46,0.45)';
      ctxShop.fillRect(bay.x + 6, sy, bay.w - 12, 6);
      ctxShopE.fillStyle = 'rgba(0,0,0,0.48)';
      ctxShopE.fillRect(bay.x + 6, sy, bay.w - 12, 6);
    }
    // Colorful window sale sticker
    ctxShop.fillStyle = bay.warm ? '#e82e38' : '#1c7c48';
    ctxShop.fillRect(bay.x + 12, 74, 56, 28);
    ctxShop.fillStyle = '#ffffff';
    ctxShop.font = '900 16px sans-serif';
    ctxShop.fillText(bay.tag, bay.x + 40, 88);

    // Aluminum storefront kickplate & glass framing
    ctxShop.fillStyle = '#3c434f';
    ctxShop.fillRect(bay.x, 224, bay.w, 24);
    ctxShopE.fillStyle = '#000000';
    ctxShopE.fillRect(bay.x, 224, bay.w, 24);
  }
  const shopfrontMap = toTex(cShop);
  const shopfrontEmissive = toTex(cShopE);

  // =========================================================================
  // 12. NEW: ILLUMINATED JAPANESE VENDING MACHINE (256x256 Map + Emissive)
  // =========================================================================
  const [cVm, ctxVm] = makeCanvas(256, 256);
  const [cVmE, ctxVmE] = makeCanvas(256, 256);
  ctxVm.fillStyle = '#e4e8ee';
  ctxVm.fillRect(0, 0, 256, 256);
  ctxVmE.fillStyle = '#000000';
  ctxVmE.fillRect(0, 0, 256, 256);

  // Iconic crimson top header band (Dr Pepper / Akiba drink machine vibe)
  ctxVm.fillStyle = '#c8202c';
  ctxVm.fillRect(0, 0, 256, 30);
  ctxVm.fillStyle = '#ffffff';
  ctxVm.font = '900 16px sans-serif';
  ctxVm.textAlign = 'center';
  ctxVm.fillText('DRINK · COLD / HOT', 128, 20);

  // Illuminated product showcase window
  ctxVm.fillStyle = '#f5f9ff';
  ctxVm.fillRect(14, 38, 228, 126);
  ctxVmE.fillStyle = '#d4eeff';
  ctxVmE.fillRect(16, 40, 224, 122);

  const canColors = ['#9c1224', '#1d6ec8', '#2a8f46', '#e6a41c', '#202632', '#d94828', '#42a5f5', '#f2e8cf'];
  for (let row = 0; row < 3; row++) {
    const ry = 46 + row * 40;
    // Price / hot-cold bar under cans
    ctxVm.fillStyle = row === 2 ? '#e03a3a' : '#2684d9';
    ctxVm.fillRect(18, ry + 26, 220, 7);
    ctxVmE.fillStyle = row === 2 ? '#ff6454' : '#58b4ff';
    ctxVmE.fillRect(18, ry + 26, 220, 7);
    for (let col = 0; col < 8; col++) {
      const cx = 22 + col * 27;
      ctxVm.fillStyle = canColors[(row * 5 + col) % canColors.length];
      ctxVm.fillRect(cx, ry + 2, 18, 22);
      ctxVmE.fillStyle = canColors[(row * 5 + col) % canColors.length];
      ctxVmE.fillRect(cx + 2, ry + 4, 14, 18);
    }
  }
  // Control panel, coin slot & dark pickup chute
  ctxVm.fillStyle = '#2c333e';
  ctxVm.fillRect(172, 174, 66, 36);
  ctxVmE.fillStyle = '#6cf0a8';
  ctxVmE.fillRect(180, 182, 22, 10); // digital price display
  ctxVm.fillStyle = '#181c24';
  ctxVm.fillRect(18, 188, 142, 48);
  ctxVm.strokeStyle = '#8b94a2';
  ctxVm.lineWidth = 3;
  ctxVm.strokeRect(18, 188, 142, 48);

  const vendingMap = toTex(cVm);
  const vendingEmissive = toTex(cVmE);

  // =========================================================================
  // 13. NEW: BLUE TOKYO ROUTE 17 OVERHEAD HIGHWAY GANTRY SIGN (512x160)
  // =========================================================================
  const [cGan, ctxGan] = makeCanvas(512, 160);
  ctxGan.fillStyle = '#0c52a0';
  ctxGan.fillRect(0, 0, 512, 160);
  ctxGan.strokeStyle = '#ffffff';
  ctxGan.lineWidth = 7;
  ctxGan.strokeRect(8, 8, 496, 144);

  // Route 17 blue-bordered white inverted triangle badge
  ctxGan.fillStyle = '#ffffff';
  ctxGan.fillRect(228, 18, 56, 34);
  ctxGan.fillStyle = '#0c52a0';
  ctxGan.font = '900 24px sans-serif';
  ctxGan.textAlign = 'center';
  ctxGan.textBaseline = 'middle';
  ctxGan.fillText('17', 256, 36);

  ctxGan.fillStyle = '#ffffff';
  ctxGan.font = '900 30px sans-serif';
  ctxGan.fillText('↑ 上野  末広町', 256, 82);
  ctxGan.font = '700 18px sans-serif';
  ctxGan.fillText('Ueno   Suehirocho', 256, 112);

  ctxGan.textAlign = 'left';
  ctxGan.font = '800 22px sans-serif';
  ctxGan.fillText('← 神田明神', 24, 92);
  ctxGan.font = '700 14px sans-serif';
  ctxGan.fillText('Kanda Myojin', 26, 118);

  ctxGan.textAlign = 'right';
  ctxGan.font = '800 22px sans-serif';
  ctxGan.fillText('秋葉原駅 →', 488, 92);
  ctxGan.font = '700 14px sans-serif';
  ctxGan.fillText('Akihabara Sta.', 486, 118);

  const roadGantrySign = toTex(cGan);

  // =========================================================================
  // 14. OFFICE / CITY BLOCK FACADE VARIANTS & SKYLINE
  // =========================================================================
  const variants = [
    buildOfficePair(1, '#7c8490', '#5b636e', 0.65),
    buildOfficePair(2, '#9a8f82', '#736a5e', 0.72),
    buildOfficePair(3, '#4f5d6e', '#384554', 0.45),
    buildOfficePair(4, '#8d7b74', '#695953', 0.58),
  ];
  const skylinePair = buildOfficePair(9, '#2e3848', '#202836', 0.55);

  // =========================================================================
  // 15. VERTICAL NEON BLADE SIGNS (Tsukidashi Kanban)
  // =========================================================================
  const bladeSigns = [
    buildBladeSign('SEGA', 'GAME', '#d91e28', '#ffffff', '#ffdb4d'),
    buildBladeSign('Sofmap', 'PC', '#185ec2', '#ffffff', '#6ed4ff'),
    buildBladeSign('GAMERS', '本館', '#187c42', '#ffffff', '#ffdf48'),
    buildBladeSign('ツクモ', 'PC', '#16529c', '#ffffff', '#ff6428'),
    buildBladeSign('アニメイト', '7F', '#1e4ea8', '#ffffff', '#ff78b4'),
    buildBladeSign('まんだらけ', '8F', '#1e1c24', '#ffdf38', '#e62e36'),
    buildBladeSign('ドンキ', '24H', '#123e8c', '#ffe438', '#ff4d68'),
    buildBladeSign('電子部品', 'B1F', '#e86820', '#ffffff', '#fff098'),
  ];

  // =========================================================================
  // 16. STYLIZED CLOUD DECK
  // =========================================================================
  const [cCl, ctxCl] = makeCanvas(512, 512);
  ctxCl.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    const cx = 64 + ((i * 197) % 384);
    const cy = 64 + ((i * 311) % 384);
    const r = 38 + ((i * 43) % 72);
    const g = ctxCl.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    g.addColorStop(0, 'rgba(255, 248, 240, 0.55)');
    g.addColorStop(0.55, 'rgba(218, 228, 245, 0.25)');
    g.addColorStop(1, 'rgba(218, 228, 245, 0)');
    ctxCl.fillStyle = g;
    ctxCl.beginPath();
    ctxCl.arc(cx, cy, r, 0, Math.PI * 2);
    ctxCl.fill();
  }
  const cloudDeck = toTex(cCl, { repeatX: 3, repeatY: 3 });

  // =========================================================================
  // 17. RADIO KAIKAN GALVANIZED CHAIN-LINK ROOFTOP FENCE ALPHA (128x128)
  // =========================================================================
  const [cFn, ctxFn] = makeCanvas(128, 128);
  ctxFn.clearRect(0, 0, 128, 128);
  ctxFn.strokeStyle = 'rgba(195, 208, 224, 0.88)';
  ctxFn.lineWidth = 4;
  for (let o = -128; o <= 256; o += 24) {
    ctxFn.beginPath();
    ctxFn.moveTo(o, 0);
    ctxFn.lineTo(o + 128, 128);
    ctxFn.stroke();
    ctxFn.beginPath();
    ctxFn.moveTo(o + 128, 0);
    ctxFn.lineTo(o, 128);
    ctxFn.stroke();
  }
  const rkFenceAlpha = toTex(cFn, { repeatX: 16, repeatY: 2 });

  // =========================================================================
  // 18. CHUO-DORI STREETLAMP FESTIVAL BANNERS (4 Authentic Akihabara Designs)
  // =========================================================================
  const makeBanner = (bgTop: string, bgBot: string, accent: string, jp: string, en: string) => {
    const [cB, ctxB] = makeCanvas(128, 320);
    const gB = ctxB.createLinearGradient(0, 0, 0, 320);
    gB.addColorStop(0, bgTop);
    gB.addColorStop(1, bgBot);
    ctxB.fillStyle = gB;
    ctxB.fillRect(0, 0, 128, 320);
    ctxB.strokeStyle = accent;
    ctxB.lineWidth = 6;
    ctxB.strokeRect(5, 5, 118, 310);
    ctxB.fillStyle = accent;
    ctxB.fillRect(10, 12, 108, 34);
    ctxB.fillStyle = '#0d111a';
    ctxB.font = '900 18px sans-serif';
    ctxB.textAlign = 'center';
    ctxB.textBaseline = 'middle';
    ctxB.fillText('AKIBA', 64, 29);

    ctxB.fillStyle = '#ffffff';
    ctxB.font = '900 34px sans-serif';
    const chars = [...jp];
    const step = 205 / Math.max(1, chars.length);
    chars.forEach((ch, idx) => {
      ctxB.fillText(ch, 64, 72 + idx * step + step * 0.42);
    });
    ctxB.fillStyle = accent;
    ctxB.font = '800 13px sans-serif';
    ctxB.fillText(en, 64, 294);
    return toTex(cB);
  };
  const streetBanners = [
    makeBanner('#c91e30', '#6e0d1d', '#ffd84d', '秋葉原電気街', 'ELECTRIC TOWN'),
    makeBanner('#1052a8', '#082552', '#64e6ff', '中央通り祭り', 'CHUO-DORI'),
    makeBanner('#7a1c98', '#330c48', '#ff9ae0', '未来ガジェット', 'LAB AKIBA'),
    makeBanner('#166e46', '#0a3320', '#ffe066', '電気街振興会', 'AKIHABARA 2010'),
  ];

  // =========================================================================
  // 19. ROOFTOP TOKYO NEON BILLBOARD GRAPHICS (3 High-Contrast Billboards)
  // =========================================================================
  const makeBillboard = (bg1: string, bg2: string, border: string, title: string, sub: string, badge: string) => {
    const [cBb, ctxBb] = makeCanvas(512, 224);
    const gBb = ctxBb.createLinearGradient(0, 0, 512, 224);
    gBb.addColorStop(0, bg1);
    gBb.addColorStop(1, bg2);
    ctxBb.fillStyle = gBb;
    ctxBb.fillRect(0, 0, 512, 224);
    ctxBb.strokeStyle = border;
    ctxBb.lineWidth = 10;
    ctxBb.strokeRect(8, 8, 496, 208);

    ctxBb.fillStyle = border;
    ctxBb.fillRect(24, 22, 136, 36);
    ctxBb.fillStyle = '#111520';
    ctxBb.font = '900 20px sans-serif';
    ctxBb.textAlign = 'center';
    ctxBb.textBaseline = 'middle';
    ctxBb.fillText(badge, 92, 41);

    ctxBb.fillStyle = '#ffffff';
    ctxBb.font = '900 62px sans-serif';
    ctxBb.fillText(title, 256, 114);
    ctxBb.fillStyle = border;
    ctxBb.font = '800 26px sans-serif';
    ctxBb.fillText(sub, 256, 174);
    return toTex(cBb);
  };
  const rooftopBillboards = [
    makeBillboard('#141c3c', '#0d4e9e', '#5ce1ff', 'AKIBA PC PRO', '秋葉原最大級・自作PC＆電子部品', 'ELECTRONICS'),
    makeBillboard('#4d0c24', '#c41e3c', '#ffe04d', 'ANIME & GAME', 'ラジオ会館・中央通り 2010', 'HOT SPOT'),
    makeBillboard('#103828', '#1d7850', '#a8ff6e', 'DR. PEPPER', '選ばれし者の知的飲料 · AKIHABARA', 'COLD 120¥'),
  ];

  // =========================================================================
  // 20. CANON LANDMARK NEON FASCIA SIGNS (JR Exit, Donki, Gamers, Mandarake)
  // =========================================================================
  const [cJr, ctxJr] = makeCanvas(512, 128);
  ctxJr.fillStyle = '#f4f6f8';
  ctxJr.fillRect(0, 0, 512, 128);
  ctxJr.fillStyle = '#008c3c';
  ctxJr.fillRect(0, 0, 110, 128);
  ctxJr.fillRect(0, 110, 512, 18);
  ctxJr.fillStyle = '#ffffff';
  ctxJr.font = '900 54px sans-serif';
  ctxJr.textAlign = 'center';
  ctxJr.textBaseline = 'middle';
  ctxJr.fillText('JR', 55, 62);
  ctxJr.fillStyle = '#151c24';
  ctxJr.textAlign = 'left';
  ctxJr.font = '900 36px sans-serif';
  ctxJr.fillText('秋葉原駅 電気街口', 128, 48);
  ctxJr.fillStyle = '#008c3c';
  ctxJr.font = '800 20px sans-serif';
  ctxJr.fillText('JR AKIHABARA STA. · ELECTRIC TOWN EXIT', 128, 88);
  const jrExitSign = toTex(cJr);

  const donkiSign = makeBillboard('#0b2468', '#1444a8', '#ffe028', 'ドン・キホーテ', 'DON QUIJOTE AKIHABARA · 24H', '激安殿堂');
  const gamersSign = makeBillboard('#0f4e2a', '#1d8a4e', '#fff048', 'GAMERS 本館', 'AKIHABARA GAMERS · ANIME & COMIC', '駅チカ');
  const mandarakeSign = makeBillboard('#181620', '#2e1624', '#ff3848', 'まんだらけ', 'MANDARAKE COMPLEX · 8F RETRO', 'COMPLEX');

  return {
    asphalt,
    asphaltRoughness,
    asphaltBump,
    junkRoad,
    junkRoadRoughness,
    sidewalk,
    sidewalkBump,
    radioKaikanMap,
    radioKaikanEmissive,
    segaMap,
    segaEmissive,
    sofmapMap,
    sofmapEmissive,
    udxMap,
    udxEmissive,
    yodobashiMap,
    yodobashiEmissive,
    redBrickArch,
    redBrickBump,
    braunAwning,
    braunWall,
    mayQueenSign,
    coinLockerMap,
    subwaySign,
    shopfrontMap,
    shopfrontEmissive,
    vendingMap,
    vendingEmissive,
    roadGantrySign,
    officeMaps: variants.map((v) => v.map),
    officeEmissives: variants.map((v) => v.emissive),
    skylineMap: skylinePair.map,
    skylineEmissive: skylinePair.emissive,
    bladeSigns,
    cloudDeck,
    rkMarquee,
    rkVerticalSign,
    rkTenantBand,
    rkSolarPanel,
    rkFractureDecal,
    rkFenceAlpha,
    streetBanners,
    rooftopBillboards,
    jrExitSign,
    donkiSign,
    gamersSign,
    mandarakeSign,
    udxScreen,
  };
}
