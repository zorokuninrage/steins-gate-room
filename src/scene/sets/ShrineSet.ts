// Scene 07 — Yanabayashi Shrine rebuilt 1:1 from the Master Environment Blueprint (Site No. SG-004 — Strictly Zero Characters).
// Sunken raked-gravel courtyard (±0.00m) enclosed by 4.5m weathered poured-concrete retaining walls with top guardrails
// and elevated Tokyo street level (+4.50m) with surrounding Japanese apartment buildings, utility poles & Kanda River embankment.
// Features West descending stone stairs & Main Stone Torii Gate (PROP 03), Chozuya Water Pavilion (PROP 04),
// Main Shrine Hall / Haiden (deck +1.20m, roof apex +8.40m) with curved glazed Kawara Irimoya roof, arched Kara-hafu gable,
// crossed Chigi & Katsuogi ridge billets, twin Stone Guardian Tanuki Statues (PROP 01), twin Wooden Lanterns / Toro (PROP 02),
// East Shrine Office / Residence (Shamusho), SE red Tanuki Sub-Shrine + red Torii + tamagaki fence + Ema plaque rack,
// mature NW/NE cedar & broadleaf trees, swaying Chochin lantern, and the Domino Props wooden bench.
import * as THREE from 'three';
import { inkOutline } from '../../kit/ink';
import { Builder, Ropes, flatPaint, paintedMetal, ropeMat, roundedBox } from '../../kit/painted';
import { contactShadow, getBlobTex } from '../../kit/sky';
import {
  aiConcreteWallMat,
  aiGravelMat,
  aiKawaraRoofMat,
  aiMetalMat,
  aiMossyStoneMat,
  aiTokyoFacadeMat,
  aiTokyoRoadMat,
  aiWallMat,
  aiWoodMat,
  loadAkibaSkyTexture,
} from '../aiMaterials';
import type { ShrineMoodId } from '../scenes';
import {
  createDeleteUndoPhoneTex,
  createEmaPlaqueTex,
  createLotteryTicketTex,
  createPagerScreenTex,
} from '../textures';

export interface InteractiveShrineSet {
  scene: THREE.Scene;
  update: (mood: ShrineMoodId, elapsed: number) => void;
}

/** Build a smoothly curved concave Japanese Irimoya / Kawara pitched roof plane */
function buildCurvedRoofSlope(
  width: number,
  slopeLen: number,
  archDrop: number,
  mat: THREE.Material
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, slopeLen, 20, 12);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i); // +slopeLen/2 is top ridge, -slopeLen/2 is lower eave
    const v = Math.max(0, Math.min(1, (slopeLen * 0.5 - y) / slopeLen)); // 0 at ridge -> 1 at eave
    const u = Math.max(0, Math.min(1, Math.abs(x) / (width * 0.5))); // 0 center -> 1 outer gable edge
    // Classic Japanese concave temple curve (sori) + slight upturned corner eaves!
    const sag = -Math.sin(v * Math.PI) * archDrop;
    const cornerLift = Math.pow(u, 2.4) * Math.pow(v, 1.8) * (archDrop * 0.85);
    pos.setZ(i, sag + cornerLift);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Build PROP 01: Authentic Sculpted Stone Guardian Tanuki Statue on a Tiered Mossy Stone Plinth */
function buildStoneTanuki(stoneMat: THREE.Material, darkStoneMat: THREE.Material, flip = 1): THREE.Group {
  const g = new THREE.Group();
  const b = new Builder();
  // Tiered carved granite pedestal plinth
  b.box(0.84, 0.22, 0.84, darkStoneMat, 0, 0.11, 0, 0.02);
  b.box(0.68, 0.42, 0.68, stoneMat, 0, 0.43, 0, 0.02);
  b.box(0.76, 0.12, 0.76, darkStoneMat, 0, 0.7, 0, 0.015);
  g.add(b.done(true));

  // Seated round Tanuki body & belly
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), stoneMat);
  body.scale.set(1.0, 1.18, 0.94);
  body.position.set(0, 1.04, 0);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), darkStoneMat);
  belly.scale.set(0.95, 1.05, 0.68);
  belly.position.set(0, 1.0, 0.14);

  // Cute round head, snout, ears & iconic Japanese sedge hat (kasa)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), stoneMat);
  head.scale.set(1.06, 0.95, 0.98);
  head.position.set(0, 1.42, 0.02);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), darkStoneMat);
  snout.scale.set(1.0, 0.78, 1.12);
  snout.position.set(0, 1.38, 0.18);

  const earGeo = new THREE.ConeGeometry(0.055, 0.11, 10);
  const earL = new THREE.Mesh(earGeo, darkStoneMat);
  earL.position.set(-0.13, 1.58, 0.01);
  earL.rotation.z = 0.34;
  const earR = new THREE.Mesh(earGeo, darkStoneMat);
  earR.position.set(0.13, 1.58, 0.01);
  earR.rotation.z = -0.34;

  // Classic curved woven stone sedge hat resting slightly tilted on Tanuki's crown
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.13, 18), darkStoneMat);
  hat.position.set(0, 1.63, -0.02);
  hat.rotation.x = -0.14;

  // Paws holding miniature sake flask (tokkuri) & ledger + rounded rear tail
  const pawGeo = new THREE.SphereGeometry(0.068, 10, 8);
  const pawL = new THREE.Mesh(pawGeo, stoneMat);
  pawL.position.set(-0.2, 1.08, 0.14);
  const pawR = new THREE.Mesh(pawGeo, stoneMat);
  pawR.position.set(0.2, 1.08, 0.14);
  const flask = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.058, 0.17, 12), darkStoneMat);
  flask.position.set(flip * 0.22, 1.04, 0.2);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), darkStoneMat);
  tail.scale.set(0.85, 1.25, 1.1);
  tail.position.set(0, 0.96, -0.22);

  g.add(body, belly, head, snout, earL, earR, hat, pawL, pawR, flask, tail);
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

/** High-res 512px alpha-cutout leaf-cluster card texture with dark-to-lit painted Japanese leaves & twigs (alphaTest: 0.5) */
function createLeafClusterCardTex(variant: 0 | 1 | 2): THREE.CanvasTexture {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  ctx.clearRect(0, 0, S, S);
  let s = 4219 + variant * 1973;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // Branching dark wooden twigs radiating outward from base-center so interior gaps look organic
  ctx.lineCap = 'round';
  for (let b = 0; b < 9; b++) {
    const a = (b / 9) * Math.PI * 2 + (r() - 0.5) * 0.42;
    const len = 128 + r() * 68;
    const ex = S * 0.5 + Math.cos(a) * len;
    const ey = S * 0.54 + Math.sin(a) * len * 0.92;
    ctx.strokeStyle = variant === 0 ? '#241a12' : '#332418';
    ctx.lineWidth = 5.5 - (b % 3) * 0.9;
    ctx.beginPath();
    ctx.moveTo(S * 0.5, S * 0.54);
    ctx.quadraticCurveTo(
      S * 0.5 + Math.cos(a + 0.18) * len * 0.52,
      S * 0.54 + Math.sin(a + 0.18) * len * 0.48,
      ex,
      ey,
    );
    ctx.stroke();
    // Secondary sub-twig forks
    for (const side of [-1, 1]) {
      const sa = a + side * (0.45 + r() * 0.35);
      const sx = S * 0.5 + Math.cos(a) * len * 0.58;
      const sy = S * 0.54 + Math.sin(a) * len * 0.54;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(sa) * 52, sy + Math.sin(sa) * 48);
      ctx.stroke();
    }
  }

  // Three distinct canopy tonal palettes: 0 = deep interior shadow, 1 = rich mid canopy, 2 = sunlit crown tips
  const palettes: [string[], string[], string[]] = [
    ['#0f2012', '#162c18', '#1e3a1f', '#274725', '#1b331c'],
    ['#1d3a1f', '#284d27', '#35602e', '#447235', '#2b522a'],
    ['#325b2c', '#457335', '#58893e', '#6d9d49', '#3f6a32'],
  ];
  const greens = palettes[variant];
  const veinColor = variant === 2 ? 'rgba(182,216,120,0.28)' : 'rgba(130,170,96,0.20)';

  // Paint ~155 crisp overlapping pointed organic leaves (wider/denser at center, airy serrated tips at edge)
  for (let i = 0; i < 155; i++) {
    const ang = r() * Math.PI * 2;
    const dist = Math.pow(r(), 0.62) * 194;
    const x = S * 0.5 + Math.cos(ang) * dist;
    const y = S * 0.52 + Math.sin(ang) * dist * 0.9;
    const edgeFactor = 1.0 - (dist / 210) * 0.32;
    const len = (24 + r() * 26) * edgeFactor;
    const wid = (10 + r() * 11) * edgeFactor;
    const rot = ang + (r() - 0.5) * 1.15;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    // Pointed botanical leaf blade
    ctx.fillStyle = greens[Math.floor(r() * greens.length)];
    ctx.beginPath();
    ctx.moveTo(-len * 0.55, 0);
    ctx.quadraticCurveTo(-len * 0.08, -wid, len * 0.55, 0);
    ctx.quadraticCurveTo(-len * 0.08, wid, -len * 0.55, 0);
    ctx.closePath();
    ctx.fill();
    // Crisp central leaf vein highlight
    ctx.strokeStyle = veinColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-len * 0.42, 0);
    ctx.lineTo(len * 0.36, 0);
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Macro courtyard gravel break-up overlay: irregular damp/dry patches, subtle pebble variation & raked drift breaks */
function createGravelMacroOverlayTex(): THREE.CanvasTexture {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  ctx.clearRect(0, 0, S, S);
  let s = 8831;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  // Broad organic dry/damp gravel tonal clouds breaking up any repetitive underlying swirls
  for (let i = 0; i < 64; i++) {
    const x = r() * S;
    const y = r() * S;
    const rad = 28 + r() * 88;
    const dark = r() < 0.55;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, rad);
    grad.addColorStop(0, dark ? 'rgba(66,60,50,0.34)' : 'rgba(228,222,206,0.26)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // Damp mossy darkening framing the outer courtyard retaining wall perimeter
  const edgeW = 72;
  const topG = ctx.createLinearGradient(0, 0, 0, edgeW);
  topG.addColorStop(0, 'rgba(34,46,28,0.72)');
  topG.addColorStop(0.55, 'rgba(42,50,34,0.28)');
  topG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topG;
  ctx.fillRect(0, 0, S, edgeW);

  const botG = ctx.createLinearGradient(0, S, 0, S - edgeW);
  botG.addColorStop(0, 'rgba(36,44,30,0.62)');
  botG.addColorStop(0.55, 'rgba(44,48,36,0.22)');
  botG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = botG;
  ctx.fillRect(0, S - edgeW, S, edgeW);

  const leftG = ctx.createLinearGradient(0, 0, edgeW, 0);
  leftG.addColorStop(0, 'rgba(32,46,26,0.74)');
  leftG.addColorStop(0.55, 'rgba(40,48,32,0.28)');
  leftG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = leftG;
  ctx.fillRect(0, 0, edgeW, S);

  const rightG = ctx.createLinearGradient(S, 0, S - edgeW, 0);
  rightG.addColorStop(0, 'rgba(32,44,28,0.68)');
  rightG.addColorStop(0.55, 'rgba(42,48,34,0.24)');
  rightG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rightG;
  ctx.fillRect(S - edgeW, 0, edgeW, S);

  // Fine scattered gravel pebble speckle so the ground reads organically even up close
  for (let i = 0; i < 2400; i++) {
    const x = r() * S;
    const y = r() * S;
    const sz = 1 + r() * 2.2;
    ctx.fillStyle = r() < 0.5 ? 'rgba(54,48,40,0.26)' : 'rgba(235,228,214,0.24)';
    ctx.fillRect(x, y, sz, sz);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Scattered fallen shrine leaves & damp moss patch decal texture */
function createFallenLeavesDecalTex(withMoss: boolean): THREE.CanvasTexture {
  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  ctx.clearRect(0, 0, S, S);
  let s = withMoss ? 5573 : 3319;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  if (withMoss) {
    for (let i = 0; i < 18; i++) {
      const a = r() * Math.PI * 2;
      const d = r() * 72;
      const x = S * 0.5 + Math.cos(a) * d;
      const y = S * 0.5 + Math.sin(a) * d;
      const rad = 22 + r() * 44;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, 'rgba(38,56,28,0.62)');
      g.addColorStop(0.65, 'rgba(46,62,34,0.24)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }
  const leafCols = ['#7c4e24', '#9c682e', '#5c4624', '#4a5a2a', '#b37a36', '#693c1e'];
  const count = withMoss ? 75 : 110;
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 105;
    const x = S * 0.5 + Math.cos(a) * d;
    const y = S * 0.5 + Math.sin(a) * d;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r() * Math.PI * 2);
    ctx.fillStyle = leafCols[Math.floor(r() * leafCols.length)];
    ctx.globalAlpha = 0.72 + r() * 0.25;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5 + r() * 5.5, 2.0 + r() * 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createShrineSet(envMap: THREE.Texture | null): InteractiveShrineSet {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#9ac2e6');
  scene.fog = new THREE.Fog('#c8d8e6', 32, 118);
  if (envMap) {
    scene.environment = envMap;
    scene.environmentIntensity = 0.56;
  }

  // --- 1. Bright Akihabara Summer Sky Dome ---
  const skyTex = loadAkibaSkyTexture();
  const skyMat = new THREE.MeshBasicMaterial({
    map: skyTex,
    color: '#ffffff',
    side: THREE.BackSide,
    fog: false,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(165, 36, 20), skyMat);
  skyDome.userData.noInk = true;
  scene.add(skyDome);

  // --- 2. Photorealistic PBR Materials ---
  // Larger macro gravel UV scale (3.4x3.4 instead of 9.5x9.5) eliminates any repeating circular tile grid!
  const gravelMat = aiGravelMat(3.4, 3.4, '#e6dfd1', 0.036);
  const concreteWall = aiConcreteWallMat(3.8, 1.35, '#d6d8d2', 0.05);
  const concreteCap = aiConcreteWallMat(4.0, 0.4, '#e2e4de', 0.035);
  const stoneGranite = aiMossyStoneMat(2.2, 2.0, '#e2e4dc', 0.052);
  const stoneDeepMoss = aiMossyStoneMat(2.6, 2.4, '#b8c3ac', 0.058);
  const shrineCedar = aiWoodMat(2.6, 1.5, '#9d724c', 0.66, 0.024);
  const agedTimber = aiWoodMat(2.2, 1.4, '#5a402d', 0.76, 0.026);
  const plasterWhite = aiWallMat(2.4, 1.6, '#eee8dc', 0.92);
  const kawaraRoof = aiKawaraRoofMat(3.4, 2.2, '#cfd6df', 0.062);
  const kawaraRidge = aiMetalMat(2.0, 0.8, '#4e5866', 0.48, 0.24);
  const railSteel = aiMetalMat(1, 1, '#7a8490', 0.36, 0.74);
  const darkMetal = aiMetalMat(1, 1, '#3b424c', 0.46, 0.68);
  const goldBrass = paintedMetal('#d4a846', { rough: 0.34, metal: 0.84 });
  const roadAsphalt = aiTokyoRoadMat(2.4, 8.0, '#b8bec6');
  const vermilion = new THREE.MeshPhysicalMaterial({
    color: '#c92e1e',
    roughness: 0.32,
    metalness: 0.06,
    clearcoat: 0.56,
    clearcoatRoughness: 0.24,
  });
  const vermilionCap = flatPaint('#1e2129', 0.45, 0.32);

  const b = new Builder();

  // =================================================================================================
  // 3. SUNKEN COURTYARD (±0.00m) & 4.50m CONCRETE RETAINING WALLS (EXACT MASTER BLUEPRINT GEOMETRY!)
  // =================================================================================================
  const CW = 23.0; // x: -11.5 .. +11.5
  const CD = 22.0; // z: -11.0 .. +11.0
  const WALL_H = 4.5; // Blueprint exact: STREET LEVEL +4.50m!

  // Sunken Raked Gravel Courtyard Slab (±0.00m) + macro variation, damp moss wall edges & fallen leaf patches!
  b.box(CW + 0.6, 0.32, CD + 0.6, gravelMat, 0, -0.16, 0, 0.02);

  const gravelMacroOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(CW, CD),
    new THREE.MeshStandardMaterial({
      map: createGravelMacroOverlayTex(),
      roughness: 0.94,
      metalness: 0.0,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  gravelMacroOverlay.rotation.x = -Math.PI / 2;
  gravelMacroOverlay.position.set(0, 0.004, 0);
  gravelMacroOverlay.receiveShadow = true;
  gravelMacroOverlay.userData.noInk = true;
  scene.add(gravelMacroOverlay);

  const mossLeavesMat = new THREE.MeshStandardMaterial({
    map: createFallenLeavesDecalTex(true),
    roughness: 0.92,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const dryLeavesMat = new THREE.MeshStandardMaterial({
    map: createFallenLeavesDecalTex(false),
    roughness: 0.88,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const groundPatchSpecs: [number, number, number, number, boolean][] = [
    [-8.8, -7.8, 5.4, 0.4, true],
    [-8.6, -3.4, 4.6, 1.3, true],
    [-9.8, 1.8, 4.2, 2.2, true],
    [-5.6, -9.2, 4.8, 0.9, true],
    [7.4, -8.2, 5.0, 2.6, true],
    [9.4, -5.2, 4.0, 1.8, true],
    [9.6, 9.2, 3.8, 0.5, true],
    [-6.2, 9.6, 4.4, 2.0, true],
    [2.8, 9.8, 3.8, 1.1, true],
    [-4.8, -0.4, 3.4, 0.7, false],
    [-2.4, 2.4, 3.0, 2.3, false],
    [3.8, 2.6, 3.4, 1.5, false],
    [4.6, -1.6, 3.2, 0.2, false],
    [-7.2, 5.2, 3.5, 2.8, false],
  ];
  for (const [px, pz, sz, rot, isMoss] of groundPatchSpecs) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), isMoss ? mossLeavesMat : dryLeavesMat);
    patch.rotation.set(-Math.PI / 2, 0, rot);
    patch.position.set(px, 0.006, pz);
    patch.receiveShadow = true;
    patch.userData.noInk = true;
    scene.add(patch);
  }

  // North, West & East 4.50m Tall Weathered Poured-Concrete Retaining Walls + Coping Caps!
  b.box(CW + 1.2, WALL_H, 0.75, concreteWall, 0, WALL_H / 2, -11.35, 0.02); // North retaining wall
  b.box(CW + 1.4, 0.18, 0.92, concreteCap, 0, WALL_H + 0.09, -11.35, 0.015);
  b.box(0.75, WALL_H, CD + 1.0, concreteWall, -11.85, WALL_H / 2, 0, 0.02); // West retaining wall (behind descending stairs)
  b.box(0.92, 0.18, CD + 1.2, concreteCap, -11.85, WALL_H + 0.09, 0, 0.015);
  b.box(0.75, WALL_H, CD + 1.0, concreteWall, 11.85, WALL_H / 2, 0, 0.02); // East retaining wall (behind Shrine Office)
  b.box(0.92, 0.18, CD + 1.2, concreteCap, 11.85, WALL_H + 0.09, 0, 0.015);

  // Front South Retaining Curb Wall along Kanda River Embankment (low +1.15m concrete wall + pedestrian guardrail so views stay open!)
  b.box(CW + 1.2, 1.15, 0.65, concreteWall, 0, 0.575, 11.3, 0.02);
  b.box(CW + 1.3, 0.14, 0.78, concreteCap, 0, 1.21, 11.3, 0.012);
  // South tubular steel pedestrian railing above concrete curb
  b.box(CW + 0.4, 0.055, 0.055, railSteel, 0, 2.08, 11.3, 0.006);
  b.box(CW + 0.4, 0.04, 0.04, railSteel, 0, 1.66, 11.3, 0.005);
  for (let rx = -11.0; rx <= 11.0; rx += 2.2) {
    b.box(0.055, 0.86, 0.055, railSteel, rx, 1.68, 11.3, 0.005);
  }
  // Kanda River Embankment Elevated Street running along South front perimeter (z = 11.8 .. 19.5)
  b.box(46.0, 0.25, 8.2, roadAsphalt, 0, -0.18, 15.8, 0.01);
  b.box(46.0, 0.12, 1.6, concreteCap, 0, -0.04, 12.15, 0.01);

  // Elevated Street Level Ground Decks (+4.50m) surrounding West, North & East Retaining Walls!
  b.box(24.0, 0.4, 56.0, roadAsphalt, -24.2, WALL_H - 0.2, -3.0, 0.02); // West elevated Akihabara street
  b.box(2.2, 0.46, 26.0, concreteCap, -13.1, WALL_H - 0.17, 0.0, 0.015); // West sidewalk
  b.box(64.0, 0.4, 24.0, roadAsphalt, 0, WALL_H - 0.2, -23.6, 0.02); // North elevated street
  b.box(25.0, 0.46, 2.2, concreteCap, 0, WALL_H - 0.17, -12.6, 0.015); // North sidewalk
  b.box(24.0, 0.4, 56.0, roadAsphalt, 24.2, WALL_H - 0.2, -3.0, 0.02); // East elevated ground
  b.box(2.2, 0.46, 26.0, concreteCap, 13.1, WALL_H - 0.17, 0.0, 0.015); // East sidewalk

  // Tubular Metal Pedestrian Guardrails atop the +4.50m Concrete Retaining Walls (West, North & East)
  // North parapet rail
  b.box(CW + 0.6, 0.055, 0.055, railSteel, 0, WALL_H + 1.05, -11.35, 0.006);
  b.box(CW + 0.6, 0.04, 0.04, railSteel, 0, WALL_H + 0.58, -11.35, 0.005);
  for (let gx = -11.2; gx <= 11.2; gx += 2.24) {
    b.box(0.055, 0.96, 0.055, railSteel, gx, WALL_H + 0.58, -11.35, 0.005);
  }
  // East parapet rail
  b.box(0.055, 0.055, CD + 0.6, railSteel, 11.85, WALL_H + 1.05, 0, 0.006);
  b.box(0.04, 0.04, CD + 0.6, railSteel, 11.85, WALL_H + 0.58, 0, 0.005);
  for (let gz = -11.0; gz <= 11.0; gz += 2.2) {
    b.box(0.055, 0.96, 0.055, railSteel, 11.85, WALL_H + 0.58, gz, 0.005);
  }
  // West parapet rail (north of stair top entrance & south side)
  b.box(0.055, 0.055, 7.2, railSteel, -11.85, WALL_H + 1.05, -7.8, 0.006);
  b.box(0.04, 0.04, 7.2, railSteel, -11.85, WALL_H + 0.58, -7.8, 0.005);
  for (let gz = -11.0; gz <= -4.4; gz += 1.65) {
    b.box(0.055, 0.96, 0.055, railSteel, -11.85, WALL_H + 0.58, gz, 0.005);
  }

  // Concrete Japanese Utility Poles (Denchu) & Curved Streetlamps at Street Level (+4.50m)
  const poleSpots: [number, number][] = [
    [-12.8, -11.8],
    [-12.8, 4.5],
    [12.8, -11.8],
    [12.8, 5.2],
  ];
  for (const [px, pz] of poleSpots) {
    b.cyl(0.16, 9.4, concreteCap, px, WALL_H + 4.7, pz, [0, 0, 0], 10, 0.11);
    b.box(1.9, 0.08, 0.08, darkMetal, px, WALL_H + 8.6, pz, 0.01);
    b.box(1.5, 0.07, 0.07, darkMetal, px, WALL_H + 7.6, pz, 0.01);
    b.cyl(0.22, 0.72, railSteel, px + (px < 0 ? -0.35 : 0.35), WALL_H + 6.7, pz, [0, 0, 0], 12);
  }

  // =================================================================================================
  // 4. DESCENDING STONE STAIRS & MAIN STONE TORII GATE (PROP 03 — WEST WALL ENTRANCE!)
  // =================================================================================================
  const STAIR_X = -10.15;
  // Top street-level landing pad connecting West sidewalk (+4.50m) to the descending stone flight
  b.box(2.75, WALL_H, 2.6, concreteWall, STAIR_X, WALL_H / 2, -2.55, 0.02);
  b.box(2.75, 0.12, 2.6, stoneGranite, STAIR_X, WALL_H + 0.02, -2.55, 0.015);
  // 22 Descending Stone Steps dropping smoothly from +4.50m (z = -1.25) down to ±0.00m (z = +6.45)
  const stepCount = 22;
  const stepRise = WALL_H / stepCount;
  const stepRun = 0.35;
  for (let s = 0; s < stepCount; s++) {
    const sy = WALL_H - (s + 1) * stepRise;
    const sz = -1.1 + s * stepRun;
    // Solid concrete ramp substructure under steps
    if (sy > 0.04) {
      b.box(2.48, sy, stepRun + 0.04, concreteWall, STAIR_X, sy / 2, sz, 0.01);
    }
    b.box(2.58, stepRise + 0.04, stepRun + 0.06, s % 3 === 0 ? stoneDeepMoss : stoneGranite, STAIR_X, sy + stepRise * 0.5, sz, 0.012);
  }
  // Stepped Concrete Side Cheek Wall along inner (East) edge of descending stairs + stainless steel handrail!
  for (let seg = 0; seg < 6; seg++) {
    const f = seg / 5;
    const segH = THREE.MathUtils.lerp(WALL_H + 0.65, 1.05, f);
    const segZ = THREE.MathUtils.lerp(-0.9, 6.2, f);
    b.box(0.32, segH, 1.52, concreteWall, STAIR_X + 1.38, segH / 2, segZ, 0.015);
  }
  // Sloped tubular handrail descending along inner stair wall
  b.cyl(0.032, 8.9, railSteel, STAIR_X + 1.24, WALL_H * 0.5 + 0.85, 2.65, [1.06, 0, 0], 10);

  // PROP 03: MAIN STONE/CONCRETE ENTRANCE TORII GATE (Standing at base of descending stairs: x = -10.15, z = +7.35!)
  const TZ_TORII = 7.55;
  const toriiStone = aiMossyStoneMat(1.6, 2.2, '#cfd3cc', 0.044);
  const toriiDark = aiConcreteWallMat(1.4, 1.2, '#7c828a', 0.04);
  for (const dx of [-1.42, 1.42]) {
    b.cyl(0.24, 0.46, toriiDark, STAIR_X + dx, 0.23, TZ_TORII, [0, 0, 0], 16); // stone base pedestal
    b.cyl(0.165, 4.15, toriiStone, STAIR_X + dx, 2.38, TZ_TORII, [0, 0, dx > 0 ? 0.032 : -0.032], 16, 0.135);
    b.cyl(0.185, 0.12, toriiDark, STAIR_X + dx * 0.96, 4.35, TZ_TORII, [0, 0, 0], 14);
  }
  b.box(4.05, 0.22, 0.18, toriiStone, STAIR_X, 3.68, TZ_TORII, 0.018); // nuki tie beam
  b.box(4.78, 0.28, 0.34, toriiStone, STAIR_X, 4.46, TZ_TORII, 0.022); // kasagi lintel
  b.box(5.05, 0.15, 0.42, toriiDark, STAIR_X, 4.66, TZ_TORII, 0.018); // top cap
  for (const side of [-1, 1]) {
    b.box(0.55, 0.2, 0.38, toriiDark, STAIR_X + side * 2.52, 4.74, TZ_TORII, 0.015, [0, 0, side * 0.2]);
  }
  b.box(0.42, 0.56, 0.14, toriiDark, STAIR_X, 4.06, TZ_TORII + 0.04, 0.012); // center tablet (gakuzuka)

  // Stone Flagstone Walkway (Sando) connecting Main Torii Gate -> Central Courtyard -> Main Shrine Hall!
  // West-to-Center connector stones from Torii landing (x = -10.15 -> 0.0, z = +8.5)
  for (let i = 0; i < 10; i++) {
    b.box(0.92, 0.07, 1.85, i % 2 === 0 ? stoneGranite : stoneDeepMoss, -9.6 + i * 1.04, 0.03, 8.6, 0.018);
  }
  // Central Main Approach Path running straight North from z = +8.6 to Main Hall stairs (z = +0.6)
  for (let i = 0; i < 9; i++) {
    b.box(2.55, 0.07, 0.86, i % 2 === 0 ? stoneGranite : stoneDeepMoss, 0, 0.03, 8.4 - i * 0.96, 0.018);
  }

  // =================================================================================================
  // 5. PROP 04: CHOZUYA WATER PURIFICATION PAVILION (Left Courtyard: x = -6.0, z = +2.3)
  // =================================================================================================
  const CHX = -6.0;
  const CHZ = 2.3;
  b.box(2.55, 0.16, 2.05, stoneGranite, CHX, 0.08, CHZ, 0.015); // raised stone apron
  for (const dx of [-1.02, 1.02]) {
    for (const dz of [-0.76, 0.76]) {
      b.cyl(0.11, 0.22, stoneDeepMoss, CHX + dx, 0.22, CHZ + dz, [0, 0, 0], 10);
      b.box(0.13, 2.45, 0.13, agedTimber, CHX + dx, 1.48, CHZ + dz, 0.008);
    }
  }
  // Structural tie beams & knee brackets on Chozuya
  b.box(2.3, 0.14, 0.12, agedTimber, CHX, 2.52, CHZ - 0.76, 0.008);
  b.box(2.3, 0.14, 0.12, agedTimber, CHX, 2.52, CHZ + 0.76, 0.008);
  b.box(0.12, 0.14, 1.76, agedTimber, CHX - 1.02, 2.52, CHZ, 0.008);
  b.box(0.12, 0.14, 1.76, agedTimber, CHX + 1.02, 2.52, CHZ, 0.008);
  // Carved mossy granite water trough + bamboo water spout + wooden dipper ladles
  b.box(1.38, 0.68, 0.84, stoneDeepMoss, CHX, 0.5, CHZ, 0.02);
  b.cyl(0.032, 1.05, flatPaint('#647d3d', 0.62), CHX, 1.02, CHZ - 0.24, [0, 0, Math.PI / 2], 10);
  b.cyl(0.025, 0.24, flatPaint('#647d3d', 0.62), CHX, 0.92, CHZ - 0.12, [0.4, 0, 0], 8);
  for (const lx of [-0.32, 0.28]) {
    b.cyl(0.013, 0.48, flatPaint('#cda96a', 0.68), CHX + lx, 0.88, CHZ + 0.08, [Math.PI / 2, 0, 0.1], 8);
    b.cyl(0.052, 0.072, flatPaint('#cda96a', 0.68), CHX + lx - 0.03, 0.9, CHZ - 0.14, [0, 0, 0], 12);
  }

  // Curved Kawara Tiled Roof over Chozuya Pavilion
  const choRoofL = buildCurvedRoofSlope(3.25, 1.55, 0.14, kawaraRoof);
  choRoofL.position.set(CHX, 3.04, CHZ - 0.6);
  choRoofL.rotation.set(-Math.PI / 2 + 0.46, 0, 0);
  const choRoofR = buildCurvedRoofSlope(3.25, 1.55, 0.14, kawaraRoof);
  choRoofR.position.set(CHX, 3.04, CHZ + 0.6);
  choRoofR.rotation.set(-Math.PI / 2 - 0.46, 0, Math.PI);
  scene.add(choRoofL, choRoofR);
  b.box(3.32, 0.18, 0.22, kawaraRidge, CHX, 3.38, CHZ, 0.015);

  // =================================================================================================
  // 6. MAIN SHRINE HALL (HAIDEN — Blueprint Exact: Deck +1.20m, Roof Apex +8.40m!)
  // =================================================================================================
  const HZ = -4.2; // Center Z of Main Hall
  const DECK_Y = 1.2; // Blueprint exact: MAIN HALL DECK +1.20m!

  // Massive Carved Stone Foundation Podium (Kidan: y = 0..1.05m) + Warm Cedar Veranda Deck (+1.20m)
  b.box(9.6, 1.02, 6.2, stoneGranite, 0, 0.51, HZ, 0.024);
  b.box(9.85, 0.14, 6.45, stoneDeepMoss, 0, 1.05, HZ, 0.018);
  b.box(9.3, 0.18, 5.95, shrineCedar, 0, DECK_Y - 0.03, HZ, 0.016);

  // Central Wooden Approach Stairs (6 steps climbing from courtyard ±0.00m up to Deck +1.20m)
  for (let i = 0; i < 6; i++) {
    b.box(2.7, 0.18, 0.34, shrineCedar, 0, 0.1 + i * 0.2, HZ + 4.35 - i * 0.28, 0.01);
  }
  // Stepped wooden side handrails + Veranda Balustrades (Koran) with Brass Giboshi Finials!
  for (const side of [-1, 1]) {
    b.box(0.14, 0.92, 1.95, agedTimber, side * 1.44, 0.92, HZ + 3.65, 0.01, [0.58, 0, 0]);
    b.cyl(0.07, 0.15, goldBrass, side * 1.44, 1.05, HZ + 4.5, [0, 0, 0], 12, 0.035);
    // Veranda front railing
    b.box(3.15, 0.08, 0.095, shrineCedar, side * 3.05, DECK_Y + 0.88, HZ + 2.86, 0.008);
    b.box(3.15, 0.06, 0.075, agedTimber, side * 3.05, DECK_Y + 0.56, HZ + 2.86, 0.006);
    for (const rx of [1.46, 2.5, 3.55, 4.55]) {
      b.box(0.11, 0.86, 0.11, shrineCedar, side * rx, DECK_Y + 0.45, HZ + 2.86, 0.006);
      b.cyl(0.068, 0.15, goldBrass, side * rx, DECK_Y + 0.98, HZ + 2.86, [0, 0, 0], 12, 0.032);
    }
    // Side veranda railings (West & East sides of Haiden)
    b.box(0.095, 0.08, 5.7, shrineCedar, side * 4.55, DECK_Y + 0.88, HZ, 0.008);
    for (let rz = HZ - 2.6; rz <= HZ + 2.6; rz += 1.72) {
      b.box(0.11, 0.86, 0.11, shrineCedar, side * 4.55, DECK_Y + 0.45, rz, 0.006);
    }
  }

  // Main Hall Inner Sanctuary Structure (Cedar Timbers + White Showa Plaster Upper Panels + Heavy Columns)
  b.box(7.8, 3.35, 4.1, agedTimber, 0, DECK_Y + 1.68, HZ - 0.55, 0.015);
  b.box(7.92, 0.86, 4.22, plasterWhite, 0, DECK_Y + 2.78, HZ - 0.55, 0.012); // crisp white upper wall frieze
  b.box(8.02, 0.22, 4.32, agedTimber, 0, DECK_Y + 3.32, HZ - 0.55, 0.012); // upper nageshi tie beam

  // 6 Massive Veranda Cedar Pillars + Carved Bracket Capitals (Tokyo) supporting the overhanging eaves
  for (const cx of [-4.15, -2.15, -1.08, 1.08, 2.15, 4.15]) {
    b.cyl(0.16, 3.55, shrineCedar, cx, DECK_Y + 1.78, HZ + 2.35, [0, 0, 0], 14);
    b.box(0.38, 0.2, 0.38, agedTimber, cx, DECK_Y + 3.56, HZ + 2.35, 0.012);
    b.box(0.56, 0.14, 0.32, agedTimber, cx, DECK_Y + 3.74, HZ + 2.35, 0.01);
  }
  b.box(8.8, 0.24, 0.26, agedTimber, 0, DECK_Y + 3.68, HZ + 2.35, 0.012); // main front eave lintel
  b.box(8.5, 0.18, 0.2, shrineCedar, 0, DECK_Y + 3.34, HZ + 2.35, 0.01);

  // Exposed Wooden Rafters (Taruki) fanning beneath the curved eaves!
  for (let rx = -4.9; rx <= 4.9; rx += 0.42) {
    b.box(0.068, 0.095, 1.85, shrineCedar, rx, DECK_Y + 3.84, HZ + 2.55, 0.005, [0.28, 0, 0]);
  }

  // Grand Sweeping Curved Kawara Irimoya Roof (Front & Back Slopes + Central Ridge reaching +8.40m Apex!)
  const roofFront = buildCurvedRoofSlope(11.6, 5.2, 0.52, kawaraRoof);
  roofFront.position.set(0, DECK_Y + 4.98, HZ + 1.45);
  roofFront.rotation.set(-Math.PI / 2 + 0.54, 0, 0);
  const roofBack = buildCurvedRoofSlope(11.6, 5.2, 0.52, kawaraRoof);
  roofBack.position.set(0, DECK_Y + 4.98, HZ - 2.35);
  roofBack.rotation.set(-Math.PI / 2 - 0.54, 0, Math.PI);
  scene.add(roofFront, roofBack);

  // Gable Side Tympanums (Triangle Wood & Plaster Infill beneath the Irimoya Ridge)
  for (const side of [-1, 1]) {
    const gableGeo = new THREE.ConeGeometry(2.55, 2.25, 3);
    const gable = new THREE.Mesh(gableGeo, agedTimber);
    gable.position.set(side * 4.45, DECK_Y + 5.15, HZ - 0.45);
    gable.rotation.set(0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
    gable.scale.set(1.2, 1.0, 0.16);
    scene.add(gable);
  }

  // Main Ridge Beam (Mune) at y = +7.45m, 5 Horizontal Katsuogi Billets & Crossed Chigi Finials reaching +8.40m!
  const RIDGE_Y = DECK_Y + 6.28; // 7.48m -> Chigi tips reach exact +8.40m blueprint apex!
  b.box(9.8, 0.46, 0.52, kawaraRidge, 0, RIDGE_Y, HZ - 0.45, 0.025);
  b.box(10.1, 0.2, 0.62, flatPaint('#647082', 0.46), 0, RIDGE_Y + 0.28, HZ - 0.45, 0.02);
  // Onigawara ornamental end-ridge tiles + gold caps
  for (const side of [-1, 1]) {
    b.box(0.36, 0.62, 0.64, kawaraRidge, side * 4.96, RIDGE_Y + 0.22, HZ - 0.45, 0.02);
    b.cyl(0.11, 0.08, goldBrass, side * 5.16, RIDGE_Y + 0.22, HZ - 0.45, [0, 0, Math.PI / 2], 14);
  }
  // 5 Horizontal Tapered Katsuogi Ridge Logs (signature Shinto shrine detail from Blueprint Elevation 03!)
  for (const kx of [-2.6, -1.3, 0.0, 1.3, 2.6]) {
    b.cyl(0.16, 1.38, agedTimber, kx, RIDGE_Y + 0.46, HZ - 0.45, [Math.PI / 2, 0, 0], 14);
    b.cyl(0.175, 0.12, goldBrass, kx, RIDGE_Y + 0.46, HZ - 0.45 + 0.66, [Math.PI / 2, 0, 0], 12);
    b.cyl(0.175, 0.12, goldBrass, kx, RIDGE_Y + 0.46, HZ - 0.45 - 0.66, [Math.PI / 2, 0, 0], 12);
  }
  // Twin Crossed Chigi Finials rising above both gable ends to exact +8.40m!
  for (const side of [-1, 1]) {
    b.box(0.14, 2.35, 0.22, agedTimber, side * 3.85, RIDGE_Y + 0.35, HZ - 0.45, 0.01, [0.58, 0, 0]);
    b.box(0.14, 2.35, 0.22, agedTimber, side * 3.85, RIDGE_Y + 0.35, HZ - 0.45, 0.01, [-0.58, 0, 0]);
    b.box(0.16, 0.18, 0.24, goldBrass, side * 3.85, RIDGE_Y + 1.05, HZ - 0.45 + 0.55, 0.008, [0.58, 0, 0]);
    b.box(0.16, 0.18, 0.24, goldBrass, side * 3.85, RIDGE_Y + 1.05, HZ - 0.45 - 0.55, 0.008, [-0.58, 0, 0]);
  }

  // Arched Front Entrance Porch Canopy (Kara-hafu Gable seated cleanly into main eaves with timber pediment & gold crest!)
  b.box(2.02, 0.14, 2.04, kawaraRoof, -0.85, DECK_Y + 4.42, HZ + 2.98, 0.012, [0, 0, 0.46]);
  b.box(2.02, 0.14, 2.04, kawaraRoof, 0.85, DECK_Y + 4.42, HZ + 2.98, 0.012, [0, 0, -0.46]);
  b.box(0.28, 0.22, 2.16, kawaraRidge, 0, DECK_Y + 4.82, HZ + 2.98, 0.014);
  // Carved dark timber Kara-hafu symmetrical triangular pediment + bargeboards framing the embedded golden crest
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-1.68, 0);
  pedShape.lineTo(1.68, 0);
  pedShape.lineTo(0, 0.84);
  pedShape.closePath();
  const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 0.16, bevelEnabled: false });
  const pediment = new THREE.Mesh(pedGeo, agedTimber);
  pediment.position.set(0, DECK_Y + 3.92, HZ + 3.74);
  pediment.castShadow = true;
  pediment.receiveShadow = true;
  scene.add(pediment);
  b.box(1.94, 0.11, 0.14, shrineCedar, -0.84, DECK_Y + 4.35, HZ + 3.94, 0.008, [0, 0, 0.46]);
  b.box(1.94, 0.11, 0.14, shrineCedar, 0.84, DECK_Y + 4.35, HZ + 3.94, 0.008, [0, 0, -0.46]);
  b.cyl(0.21, 0.055, goldBrass, 0, DECK_Y + 4.26, HZ + 3.94, [Math.PI / 2, 0, 0], 18); // golden front crest seated in pediment

  // Wooden Saisen-bako Offering Box & Golden Suzu Bell under Front Gable
  b.box(1.75, 0.82, 0.72, shrineCedar, 0, DECK_Y + 0.48, HZ + 2.05, 0.016);
  for (let sx = -0.72; sx <= 0.72; sx += 0.18) {
    b.box(0.055, 0.055, 0.58, agedTimber, sx, DECK_Y + 0.91, HZ + 2.05, 0.005);
  }
  const suzuBell = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), goldBrass);
  suzuBell.position.set(0, DECK_Y + 2.9, HZ + 2.28);
  scene.add(suzuBell);

  // PROP 01: Twin Stone Guardian Tanuki Statues flanking the Main Hall steps!
  const tanukiL = buildStoneTanuki(stoneGranite, stoneDeepMoss, 1);
  tanukiL.position.set(-2.35, 0, HZ + 4.95);
  tanukiL.rotation.y = 0.24;
  const tanukiR = buildStoneTanuki(stoneGranite, stoneDeepMoss, -1);
  tanukiR.position.set(2.35, 0, HZ + 4.95);
  tanukiR.rotation.y = -0.24;
  scene.add(tanukiL, tanukiR);

  // PROP 02: Twin Wooden Lanterns (Toro) flanking the central stone approach path (matching Blueprint Callout PROP 02!)
  const toroLights: THREE.PointLight[] = [];
  const toroGlassMats: THREE.MeshBasicMaterial[] = [];
  const woodenToroCoords: [number, number][] = [
    [-2.75, 4.15],
    [2.75, 4.15],
    [-4.35, HZ + 4.3],
    [4.35, HZ + 4.3],
  ];
  for (const [tx, tz] of woodenToroCoords) {
    b.box(0.64, 0.24, 0.64, stoneDeepMoss, tx, 0.12, tz, 0.02); // stone base block
    b.box(0.16, 1.35, 0.16, agedTimber, tx, 0.9, tz, 0.01); // square wooden post
    b.box(0.54, 0.1, 0.54, shrineCedar, tx, 1.6, tz, 0.012); // firebox tray
    // 4 corner mullions around glowing paper firebox
    for (const mx of [-0.18, 0.18]) {
      for (const mz of [-0.18, 0.18]) {
        b.box(0.045, 0.44, 0.045, agedTimber, tx + mx, 1.86, tz + mz, 0.005);
      }
    }
    // Miniature hipped dark tiled roof cap on wooden lantern
    b.box(0.84, 0.14, 0.84, kawaraRidge, tx, 2.15, tz, 0.025);
    b.box(0.56, 0.12, 0.56, kawaraRidge, tx, 2.27, tz, 0.02);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), goldBrass);
    fin.position.set(tx, 2.38, tz);
    scene.add(fin);

    const gMat = new THREE.MeshBasicMaterial({ color: '#ffd280' });
    toroGlassMats.push(gMat);
    const fireBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.32), gMat);
    fireBox.position.set(tx, 1.85, tz);
    fireBox.userData.noInk = true;
    scene.add(fireBox);

    const tl = new THREE.PointLight('#ffaa42', 0.45, 4.8, 1.6);
    tl.position.set(tx, 1.85, tz);
    scene.add(tl);
    toroLights.push(tl);
  }

  // =================================================================================================
  // 7. EAST SHRINE OFFICE / RESIDENCE (SHAMUSHO — Blueprint Right Courtyard Edge!)
  // =================================================================================================
  const SOX = 8.4;
  const SOZ = 0.0;
  // Stone foundation + 1-story wooden Japanese shrine office facing West (-X) into courtyard
  b.box(4.6, 0.38, 8.2, stoneGranite, SOX, 0.19, SOZ, 0.02);
  b.box(4.2, 2.75, 7.6, agedTimber, SOX + 0.15, 1.76, SOZ, 0.015);
  b.box(4.28, 1.05, 7.68, plasterWhite, SOX + 0.15, 2.55, SOZ, 0.01); // white upper Showa plaster
  // Wooden awning porch & reception counter window facing the courtyard
  b.box(1.15, 0.14, 6.8, shrineCedar, SOX - 2.2, 0.35, SOZ, 0.01);
  for (const pz of [-3.1, -1.0, 1.0, 3.1]) {
    b.box(0.13, 2.65, 0.13, agedTimber, SOX - 2.55, 1.72, SOZ + pz, 0.008);
  }
  b.box(0.14, 0.16, 6.8, agedTimber, SOX - 2.55, 2.98, SOZ, 0.008);
  // Pitched Kawara Roof over Shrine Office
  const offRoofW = buildCurvedRoofSlope(8.9, 3.25, 0.18, kawaraRoof);
  offRoofW.position.set(SOX - 1.25, 3.78, SOZ);
  offRoofW.rotation.set(-Math.PI / 2, 0.48, -Math.PI / 2);
  const offRoofE = buildCurvedRoofSlope(8.9, 3.25, 0.18, kawaraRoof);
  offRoofE.position.set(SOX + 1.25, 3.78, SOZ);
  offRoofE.rotation.set(-Math.PI / 2, -0.48, Math.PI / 2);
  scene.add(offRoofW, offRoofE);
  b.box(0.32, 0.24, 9.0, kawaraRidge, SOX, 4.46, SOZ, 0.016);

  // Warm shoji & glass reception windows along West face of Shrine Office
  const officeShojiMat = new THREE.MeshStandardMaterial({
    color: '#f2e6ce',
    emissive: '#ffc97a',
    emissiveIntensity: 0.24,
    roughness: 0.68,
  });
  for (const wz of [-2.1, 0.0, 2.1]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 1.48), officeShojiMat);
    win.rotation.y = -Math.PI / 2;
    win.position.set(SOX - 1.98, 1.56, SOZ + wz);
    win.userData.noInk = true;
    scene.add(win);
  }

  // =================================================================================================
  // 8. TANUKI SUB-SHRINE, MINI RED TORII, TAMAGAKI FENCE & EMA RACK (Blueprint SE / Front-Right Corner!)
  // =================================================================================================
  const SUB_X = 7.4;
  const SUB_Z = 7.25;
  // Wooden Tamagaki perimeter fence enclosing the SE Tanuki Sub-Shrine precinct
  b.box(5.6, 0.08, 0.08, agedTimber, 7.4, 0.92, 4.75, 0.006);
  b.box(5.6, 0.08, 0.08, agedTimber, 7.4, 0.42, 4.75, 0.006);
  for (let fx = 4.7; fx <= 10.1; fx += 0.45) {
    b.box(0.08, 1.05, 0.06, shrineCedar, fx, 0.54, 4.75, 0.004);
  }
  b.box(0.08, 0.08, 2.1, agedTimber, 4.7, 0.92, 5.75, 0.006);
  b.box(0.08, 0.08, 2.1, agedTimber, 4.7, 0.92, 9.1, 0.006);
  for (const fz of [5.0, 5.45, 5.9, 6.35, 8.35, 8.8, 9.25, 9.7]) {
    b.box(0.06, 1.05, 0.08, shrineCedar, 4.7, 0.54, fz, 0.004);
  }

  // Miniature Iconic Bright Vermilion Red Torii Gate entering the Tanuki Sub-Shrine! (x = 5.35, z = 7.25)
  const RT_X = 5.35;
  const RT_Z = 7.25;
  for (const dz of [-0.88, 0.88]) {
    b.cyl(0.14, 0.3, vermilionCap, RT_X, 0.15, RT_Z + dz, [0, 0, 0], 12);
    b.cyl(0.095, 2.35, vermilion, RT_X, 1.38, RT_Z + dz, [dz > 0 ? -0.03 : 0.03, 0, 0], 14, 0.08);
  }
  b.box(0.14, 0.15, 2.48, vermilion, RT_X, 2.18, RT_Z, 0.012);
  b.box(0.22, 0.18, 2.86, vermilion, RT_X, 2.58, RT_Z, 0.015);
  b.box(0.28, 0.1, 3.04, vermilionCap, RT_X, 2.71, RT_Z, 0.012);

  // Miniature Vermilion & Cedar Tanuki Sub-Shrine Sanctuary (x = 7.9, z = 7.25, facing West toward mini red Torii!)
  b.box(2.15, 0.42, 2.25, stoneGranite, SUB_X + 0.5, 0.21, SUB_Z, 0.016);
  b.box(1.55, 1.42, 1.55, vermilion, SUB_X + 0.6, 1.12, SUB_Z, 0.014);
  b.box(0.65, 0.45, 0.42, shrineCedar, SUB_X - 0.32, 0.64, SUB_Z, 0.01); // mini offering box
  const subRoofL = buildCurvedRoofSlope(2.35, 1.38, 0.16, kawaraRoof);
  subRoofL.position.set(SUB_X + 0.5, 2.22, SUB_Z - 0.55);
  subRoofL.rotation.set(-Math.PI / 2 + 0.52, 0, 0);
  const subRoofR = buildCurvedRoofSlope(2.35, 1.38, 0.16, kawaraRoof);
  subRoofR.position.set(SUB_X + 0.5, 2.22, SUB_Z + 0.55);
  subRoofR.rotation.set(-Math.PI / 2 - 0.52, 0, Math.PI);
  scene.add(subRoofL, subRoofR);
  b.box(2.45, 0.16, 0.2, kawaraRidge, SUB_X + 0.5, 2.6, SUB_Z, 0.012);

  // Miniature Stone Tanuki Guardians flanking the Sub-Shrine!
  const miniTanukiL = buildStoneTanuki(stoneGranite, stoneDeepMoss, 1);
  miniTanukiL.scale.setScalar(0.52);
  miniTanukiL.position.set(SUB_X - 0.72, 0, SUB_Z - 0.72);
  miniTanukiL.rotation.y = -Math.PI / 2;
  const miniTanukiR = buildStoneTanuki(stoneGranite, stoneDeepMoss, -1);
  miniTanukiR.scale.setScalar(0.52);
  miniTanukiR.position.set(SUB_X - 0.72, 0, SUB_Z + 0.72);
  miniTanukiR.rotation.y = -Math.PI / 2;
  scene.add(miniTanukiL, miniTanukiR);

  // Wooden Ema Votive Prayer Plaque Rack beside the Tanuki Sub-Shrine (x = 4.15, z = 9.45)
  const EX = 4.15;
  const EZ = 9.45;
  b.box(0.11, 2.05, 0.11, agedTimber, EX - 0.85, 1.025, EZ, 0.008);
  b.box(0.11, 2.05, 0.11, agedTimber, EX + 0.85, 1.025, EZ, 0.008);
  b.box(2.1, 0.12, 0.65, kawaraRidge, EX, 2.12, EZ, 0.014, [0.18, 0, 0]);
  b.box(1.74, 0.06, 0.06, shrineCedar, EX, 1.66, EZ, 0.005);
  b.box(1.74, 0.06, 0.06, shrineCedar, EX, 1.18, EZ, 0.005);
  b.box(1.74, 0.06, 0.06, shrineCedar, EX, 0.7, EZ, 0.005);

  // =================================================================================================
  // 9. SURROUNDING ELEVATED TOKYO APARTMENT & COMMERCIAL BUILDINGS (+4.50m — Blueprint Context!)
  // =================================================================================================
  const urbanSpecs: { x: number; z: number; w: number; h: number; d: number; tint: string; rx: number; ry: number }[] = [
    // West elevated street buildings (behind West retaining wall & descending stairs)
    { x: -19.5, z: -14.5, w: 9.2, h: 14.5, d: 10.4, tint: '#dde2e8', rx: 1.8, ry: 2.8 },
    { x: -19.2, z: -2.5, w: 8.8, h: 12.2, d: 10.0, tint: '#e4ddd2', rx: 1.6, ry: 2.3 },
    { x: -19.8, z: 9.5, w: 9.4, h: 15.8, d: 10.6, tint: '#cfd8e0', rx: 1.8, ry: 3.0 },
    // North elevated street buildings (rising behind Main Shrine Hall +4.50m retaining wall!)
    { x: -9.5, z: -19.2, w: 10.2, h: 16.5, d: 9.4, tint: '#d8dee4', rx: 2.0, ry: 3.1 },
    { x: 2.5, z: -19.8, w: 11.4, h: 19.2, d: 9.8, tint: '#e4ded4', rx: 2.2, ry: 3.6 },
    { x: 14.5, z: -19.2, w: 10.4, h: 15.0, d: 9.2, tint: '#cfd6de', rx: 2.0, ry: 2.8 },
    // East elevated street buildings (rising behind East retaining wall & Shrine Office!)
    { x: 19.6, z: -7.5, w: 9.2, h: 15.5, d: 10.4, tint: '#dfd8cc', rx: 1.8, ry: 3.0 },
    { x: 19.4, z: 4.5, w: 9.0, h: 13.4, d: 10.2, tint: '#d4dce4', rx: 1.6, ry: 2.6 },
    // Distant Akihabara skyline depth towers behind the immediate block
    { x: -24.0, z: -34.0, w: 14.0, h: 28.0, d: 12.0, tint: '#b8c4d2', rx: 2.6, ry: 4.8 },
    { x: -4.0, z: -36.0, w: 15.0, h: 32.0, d: 13.0, tint: '#c2ccd6', rx: 2.8, ry: 5.2 },
    { x: 18.0, z: -34.0, w: 14.0, h: 26.0, d: 12.0, tint: '#c8c4bc', rx: 2.6, ry: 4.4 },
  ];
  for (const ub of urbanSpecs) {
    const fMat = aiTokyoFacadeMat(ub.rx, ub.ry, ub.tint);
    const bMesh = new THREE.Mesh(new THREE.BoxGeometry(ub.w, ub.h, ub.d), fMat);
    bMesh.position.set(ub.x, WALL_H + ub.h / 2, ub.z);
    bMesh.castShadow = true;
    bMesh.receiveShadow = true;
    scene.add(bMesh);
    // Rooftop concrete parapet & HVAC penthouse on each surrounding Tokyo building
    b.box(ub.w + 0.3, 0.55, ub.d + 0.3, concreteCap, ub.x, WALL_H + ub.h + 0.25, ub.z, 0.02);
    b.box(ub.w * 0.34, 1.85, ub.d * 0.3, concreteWall, ub.x - ub.w * 0.16, WALL_H + ub.h + 1.15, ub.z, 0.03);
  }

  // =================================================================================================
  // 10. ORGANIC BRANCHING TREES & ALPHA-CUTOUT LEAF-CLUSTER CARDS (Zero Solid Spheres/Blobs!)
  // =================================================================================================
  const barkMat = aiWoodMat(1.4, 3.2, '#4a3526', 0.95, 0.036);
  // Three dark-to-lit alphaTest: 0.5 leaf-cluster card materials (opaque depth-writing for crisp shadows, GTAO & DoF)
  const leafCardMats = ([0, 1, 2] as const).map(
    (variant) =>
      new THREE.MeshStandardMaterial({
        map: createLeafClusterCardTex(variant),
        color: variant === 0 ? '#a8be9a' : variant === 1 ? '#bed4aa' : '#d2e6b6',
        roughness: variant === 2 ? 0.84 : 0.9,
        metalness: 0.0,
        alphaTest: 0.5,
        transparent: false,
        side: THREE.DoubleSide,
      }),
  );

  const treeSpecs: [number, number, number, number, boolean][] = [
    [-8.6, 0, -8.4, 1.25, true], // tall NW shrine Sugi cedar towering above retaining wall
    [-5.8, 0, -9.4, 1.08, true],
    [-8.8, 0, -4.4, 0.88, false], // mature Zelkova behind Chozuya & descending stairs (clear of CAM 2!)
    [-13.8, WALL_H, -6.5, 0.9, false], // elevated street tree outside West wall
    [7.8, 0, -8.6, 1.18, true], // NE Sugi cedar behind Main Hall & Shrine Office
    [9.8, 0, -5.8, 0.92, false],
    [10.2, 0, 9.6, 0.72, false], // trimmed corner tree behind SE Sub-Shrine
  ];
  const leafCardGeo = new THREE.PlaneGeometry(2.15, 1.95);

  let foliageSeed = 9137;
  const fRand = () => {
    foliageSeed = (foliageSeed * 16807) % 2147483647;
    return (foliageSeed - 1) / 2147483646;
  };

  /** Places a randomly rotated crossed pair of alphaTest: 0.5 leaf-cluster cards */
  const addLeafCardCluster = (
    x: number,
    y: number,
    z: number,
    cardScale: number,
    tone: 0 | 1 | 2,
  ) => {
    const mat = leafCardMats[tone];
    const baseYaw = fRand() * Math.PI * 2;
    const tiltX = (fRand() - 0.5) * 0.78;
    const tiltZ = (fRand() - 0.5) * 0.68;

    const c1 = new THREE.Mesh(leafCardGeo, mat);
    c1.position.set(x, y, z);
    c1.scale.set(cardScale * (0.9 + fRand() * 0.24), cardScale * (0.86 + fRand() * 0.26), 1);
    c1.rotation.set(tiltX, baseYaw, tiltZ);
    c1.castShadow = true;
    c1.receiveShadow = true;
    c1.userData.noInk = true;

    const c2 = new THREE.Mesh(leafCardGeo, mat);
    c2.position.set(x + (fRand() - 0.5) * 0.18, y + (fRand() - 0.5) * 0.14, z + (fRand() - 0.5) * 0.18);
    c2.scale.set(cardScale * (0.86 + fRand() * 0.22), cardScale * (0.84 + fRand() * 0.24), 1);
    c2.rotation.set(-tiltX * 0.8 + (fRand() - 0.5) * 0.45, baseYaw + Math.PI * (0.44 + fRand() * 0.22), -tiltZ * 0.7);
    c2.castShadow = true;
    c2.receiveShadow = true;
    c2.userData.noInk = true;

    scene.add(c1, c2);
  };

  for (let i = 0; i < treeSpecs.length; i++) {
    const [tx, ty, tz, sc, isCedar] = treeSpecs[i];
    // Textured tapered brown bark trunk with flared root buttress & natural slight bend
    b.cyl(0.34 * sc, 0.72 * sc, barkMat, tx, ty + 0.35 * sc, tz, [0, 0, 0], 10, 0.23 * sc);
    b.cyl(
      0.24 * sc,
      (isCedar ? 7.2 : 4.4) * sc,
      barkMat,
      tx,
      ty + (isCedar ? 3.6 : 2.2) * sc,
      tz,
      [(fRand() - 0.5) * 0.04, 0, (fRand() - 0.5) * 0.04],
      10,
      0.09 * sc,
    );

    // 6 angled primary & secondary dark-bark wooden branches fanning outward into the leaf-card canopy
    const branchBaseH = isCedar ? 4.0 : 2.85;
    for (let br = 0; br < 6; br++) {
      const ang = (br / 6) * Math.PI * 2 + i * 0.55 + (fRand() - 0.5) * 0.35;
      const bLen = (isCedar ? 1.55 - br * 0.11 : 1.75 + (br % 2) * 0.28) * sc;
      const bY = ty + (branchBaseH + (isCedar ? br * 0.52 : (br % 3) * 0.38)) * sc;
      const reach = bLen * 0.42;
      const pitch = isCedar ? 0.82 : 0.62;
      b.cyl(
        0.075 * sc,
        bLen,
        barkMat,
        tx + Math.cos(ang) * reach,
        bY,
        tz + Math.sin(ang) * reach,
        [Math.sin(ang) * pitch, 0, -Math.cos(ang) * pitch],
        7,
        0.032 * sc,
      );
    }

    if (isCedar) {
      // Multi-tiered Sugi cedar silhouette built exclusively from 22 crossed pairs (44 alpha-cutout leaf cards)
      const cedarTiers: [number, number, number, number, 0 | 1 | 2][] = [
        // [height, ringRadius, cardCount, cardScale, tone]
        [4.1, 0.55, 3, 1.32, 0],
        [4.5, 1.25, 4, 1.24, 0],
        [5.1, 1.15, 4, 1.16, 1],
        [5.85, 0.95, 4, 1.08, 1],
        [6.65, 0.72, 3, 0.98, 2],
        [7.45, 0.45, 2, 0.88, 2],
        [8.2, 0.14, 2, 0.74, 2],
      ];
      for (const [tierH, ringR, count, cScale, tone] of cedarTiers) {
        for (let k = 0; k < count; k++) {
          const ang = (k / count) * Math.PI * 2 + tierH * 1.1 + (fRand() - 0.5) * 0.55;
          const rad = ringR * (0.68 + fRand() * 0.48) * sc;
          const ox = Math.cos(ang) * rad;
          const oz = Math.sin(ang) * rad;
          const oy = (tierH + (fRand() - 0.5) * 0.42) * sc;
          addLeafCardCluster(tx + ox, ty + oy, tz + oz, cScale * sc, tone);
        }
      }
    } else {
      // Broadleaf Japanese Zelkova umbrella crown built exclusively from 19 crossed pairs (38 alpha-cutout leaf cards)
      const zelkovaLayers: [number, number, number, number, 0 | 1 | 2][] = [
        [3.65, 0.65, 4, 1.26, 0], // deep shadowed underside core
        [4.05, 1.38, 5, 1.24, 1], // wide outer boughs
        [4.55, 1.05, 5, 1.16, 1], // mid canopy volume
        [5.05, 0.75, 3, 1.08, 2], // sunlit upper crown
        [5.35, 0.28, 2, 0.96, 2], // sunlit apex
      ];
      for (const [layerH, ringR, count, cScale, tone] of zelkovaLayers) {
        for (let k = 0; k < count; k++) {
          const ang = (k / count) * Math.PI * 2 + layerH * 0.9 + (fRand() - 0.5) * 0.5;
          const rad = ringR * (0.62 + fRand() * 0.52) * sc;
          const ox = Math.cos(ang) * rad;
          const oz = Math.sin(ang) * rad;
          const oy = (layerH + (fRand() - 0.5) * 0.36) * sc;
          addLeafCardCluster(tx + ox, ty + oy, tz + oz, cScale * sc, tone);
        }
      }
    }
  }

  // Organic low retaining-wall shrubs built from dense miniature randomly-rotated alpha-cutout leaf-cluster cards
  const shrubCoords: [number, number][] = [
    [-8.4, -1.8],
    [-4.2, -9.8],
    [4.4, -9.8],
    [-6.6, 9.9],
    [-3.4, 10.2],
    [2.6, 10.2],
    [9.8, 4.8],
  ];
  for (let i = 0; i < shrubCoords.length; i++) {
    const [sx, sz] = shrubCoords[i];
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + i * 0.8 + (fRand() - 0.5) * 0.4;
      const rad = 0.24 + fRand() * 0.34;
      const tone: 0 | 1 | 2 = k === 0 ? 0 : k === 3 ? 2 : 1;
      addLeafCardCluster(
        sx + Math.cos(ang) * rad,
        0.46 + (k === 3 ? 0.22 : fRand() * 0.14),
        sz + Math.sin(ang) * rad,
        0.54 + fRand() * 0.14,
        tone,
      );
    }
  }

  // =================================================================================================
  // 11. DOMINO-CHAIN PROPS BENCH & FOREGROUND CHOCHIN LANTERN (Shot 3A & 6A Storytelling!)
  // =================================================================================================
  const BX = -3.35;
  const BZ = 6.95;
  b.box(1.62, 0.068, 0.58, shrineCedar, BX, 0.52, BZ, 0.012);
  b.box(0.08, 0.5, 0.48, agedTimber, BX - 0.62, 0.25, BZ, 0.008);
  b.box(0.08, 0.5, 0.48, agedTimber, BX + 0.62, 0.25, BZ, 0.008);
  b.box(1.24, 0.08, 0.06, agedTimber, BX, 0.18, BZ, 0.006);

  // Wooden lantern post supporting swaying red-and-white paper Chochin lantern near the stone sando
  b.box(0.12, 3.18, 0.12, agedTimber, 2.35, 1.59, 6.25, 0.01);
  b.box(1.18, 0.08, 0.08, agedTimber, 1.82, 3.0, 6.25, 0.008);

  scene.add(b.done(true));

  // Overhead utility wires spanning street-level poles (+4.50m)
  const wires = new Ropes()
    .rope([-12.8, WALL_H + 8.6, -11.8], [-12.8, WALL_H + 8.6, 4.5], { sag: 0.48, r: 0.018, n: 12 })
    .rope([-12.8, WALL_H + 7.6, -11.8], [-12.8, WALL_H + 7.6, 4.5], { sag: 0.42, r: 0.016, n: 12 })
    .rope([-12.8, WALL_H + 8.6, -11.8], [12.8, WALL_H + 8.6, -11.8], { sag: 0.72, r: 0.018, n: 14 })
    .rope([12.8, WALL_H + 8.6, -11.8], [12.8, WALL_H + 8.6, 5.2], { sag: 0.48, r: 0.018, n: 12 })
    .mesh(ropeMat('#1e222a', { pitch: 0.2, contrast: 0.15, rough: 0.7 }), false);
  scene.add(wires);

  // =================================================================================================
  // 12. ARCHITECTURAL OVERLAYS: SHOJI DOORS, SHIMENAWA, CHOZUYA WATER, EMA PLAQUES & DOMINO PROPS
  // =================================================================================================
  const shojiMat = new THREE.MeshStandardMaterial({
    color: '#e5dac2',
    emissive: '#ffcf86',
    emissiveIntensity: 0.06,
    roughness: 0.84,
  });
  for (const dx of [-1.62, 0, 1.62]) {
    const doorW = dx === 0 ? 1.65 : 1.02;
    const shoji = new THREE.Mesh(new THREE.PlaneGeometry(doorW, 2.28), shojiMat);
    shoji.position.set(dx, DECK_Y + 1.32, HZ + 1.54);
    shoji.userData.noInk = true;
    scene.add(shoji);
    for (let gy = -0.86; gy <= 0.9; gy += 0.35) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.026, 0.03), agedTimber);
      bar.position.set(dx, DECK_Y + 1.32 + gy, HZ + 1.55);
      scene.add(bar);
    }
    for (let gx = -doorW * 0.4; gx <= doorW * 0.42; gx += 0.34) {
      const vbar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 2.28, 0.03), agedTimber);
      vbar.position.set(dx + gx, DECK_Y + 1.32, HZ + 1.55);
      scene.add(vbar);
    }
  }

  // Shimmering translucent water inside Chozuya stone basin
  const waterMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.62),
    new THREE.MeshPhysicalMaterial({
      color: '#4e8ea4',
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.84,
    })
  );
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(CHX, 0.85, CHZ);
  waterMesh.userData.noInk = true;
  scene.add(waterMesh);

  // Hanging Ema Wooden Prayer Plaques on the SE Ema Rack
  const emaTex = createEmaPlaqueTex();
  const emaMat = new THREE.MeshStandardMaterial({ map: emaTex, roughness: 0.76, side: THREE.DoubleSide });
  for (const ry of [1.44, 0.96]) {
    const emaRow = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.42), emaMat);
    emaRow.position.set(EX, ry, EZ - 0.04);
    emaRow.userData.noInk = true;
    scene.add(emaRow);
  }

  // Braided Shimenawa Sacred Straw Rope across Haiden Eaves + Red-White Bell Rope + Zigzag Shide!
  const shimenawa = new Ropes()
    .rope([-2.0, DECK_Y + 3.16, HZ + 2.38], [2.0, DECK_Y + 3.16, HZ + 2.38], { sag: 0.32, r: 0.11, n: 18 })
    .mesh(ropeMat('#cbb27a', { pitch: 0.08, contrast: 0.35, rough: 0.88 }));
  const bellRope = new Ropes()
    .line(
      [
        new THREE.Vector3(0, DECK_Y + 2.75, HZ + 2.28),
        new THREE.Vector3(0.02, DECK_Y + 2.02, HZ + 2.22),
        new THREE.Vector3(-0.01, DECK_Y + 1.25, HZ + 2.25),
      ],
      0.048
    )
    .mesh(ropeMat('#c84438', { pitch: 0.1, contrast: 0.42, rough: 0.82 }));
  scene.add(shimenawa, bellRope);

  const shideMat = flatPaint('#f6f4ee', 0.8);
  for (const sx of [-1.25, -0.45, 0.45, 1.25]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.36, 0.012), shideMat);
    sh.position.set(sx, DECK_Y + 2.74, HZ + 2.4);
    sh.rotation.z = sx > 0 ? -0.14 : 0.14;
    scene.add(sh);
  }

  // Swaying Red-and-White Paper Chochin Lantern
  const chochinPivot = new THREE.Group();
  chochinPivot.position.set(1.36, 2.96, 6.25);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), flatPaint('#201c1a', 0.8));
  cord.position.y = -0.21;
  const chTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.06, 16), flatPaint('#1c1a1e', 0.55));
  chTop.position.y = -0.44;
  const chBot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.06, 16), flatPaint('#1c1a1e', 0.55));
  chBot.position.y = -0.94;
  const chochinMat = new THREE.MeshStandardMaterial({
    color: '#e84836',
    emissive: '#ff6a2b',
    emissiveIntensity: 0.42,
    roughness: 0.58,
  });
  const chBody = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.48, 20, 1), chochinMat);
  chBody.position.y = -0.69;
  const chBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.18, 20),
    new THREE.MeshStandardMaterial({
      color: '#f7f1e3',
      emissive: '#ffba70',
      emissiveIntensity: 0.32,
      roughness: 0.62,
    })
  );
  chBand.position.y = -0.69;
  const chochinLight = new THREE.PointLight('#ff7e3a', 1.1, 5.2, 1.5);
  chochinLight.position.y = -0.69;
  chochinPivot.add(cord, chTop, chBot, chBody, chBand, chochinLight);
  scene.add(chochinPivot);

  // Domino-Chain Hero Props on the Wooden Bench (Loto 6 Ticket + Buzzing Pager + DELETE/UNDO Flip Phone)
  const ticketMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.19),
    new THREE.MeshStandardMaterial({ map: createLotteryTicketTex(), roughness: 0.72, side: THREE.DoubleSide })
  );
  ticketMesh.rotation.set(-Math.PI / 2 + 0.04, 0.14, 0);
  ticketMesh.position.set(BX - 0.04, 0.562, BZ + 0.03);
  ticketMesh.userData.noInk = true;
  scene.add(ticketMesh);

  const pagerGroup = new THREE.Group();
  pagerGroup.position.set(BX - 0.44, 0.578, BZ - 0.01);
  pagerGroup.rotation.y = 0.28;
  const pagerBody = new THREE.Mesh(roundedBox(0.18, 0.048, 0.115, 0.012), flatPaint('#252a33', 0.42));
  const pagerTex = createPagerScreenTex();
  const pagerScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.135, 0.068),
    new THREE.MeshStandardMaterial({
      map: pagerTex,
      emissive: '#6ef298',
      emissiveMap: pagerTex,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    })
  );
  pagerScreen.rotation.x = -Math.PI / 2;
  pagerScreen.position.set(-0.008, 0.026, -0.004);
  pagerScreen.userData.noInk = true;
  const pagerLight = new THREE.PointLight('#68ff96', 0.55, 1.2, 1.8);
  pagerLight.position.set(0, 0.12, 0);
  pagerGroup.add(pagerBody, pagerScreen, pagerLight);
  scene.add(pagerGroup);

  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(BX + 0.36, 0.566, BZ - 0.01);
  phoneGroup.rotation.y = -0.34;
  const silverShell = aiMetalMat(1, 1, '#c8d0dc', 0.26, 0.82);
  const phoneBase = new THREE.Mesh(roundedBox(0.11, 0.022, 0.18, 0.006), silverShell);
  const phoneLid = new THREE.Mesh(roundedBox(0.11, 0.018, 0.18, 0.006), silverShell);
  phoneLid.position.set(0, 0.088, -0.145);
  phoneLid.rotation.x = 1.05;
  const delTex = createDeleteUndoPhoneTex();
  const phoneScreenMat = new THREE.MeshStandardMaterial({
    map: delTex,
    emissive: '#58b8ff',
    emissiveMap: delTex,
    emissiveIntensity: 0.95,
    roughness: 0.16,
  });
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.135), phoneScreenMat);
  phoneScreen.position.set(0, 0.095, -0.134);
  phoneScreen.rotation.x = -0.52;
  phoneScreen.userData.noInk = true;
  const phoneLight = new THREE.PointLight('#58b8ff', 0.55, 1.3, 1.8);
  phoneLight.position.set(0, 0.16, -0.06);
  phoneGroup.add(phoneBase, phoneLid, phoneScreen, phoneLight);
  scene.add(phoneGroup);

  // Drifting sunlit shrine pollen motes
  const pCount = 90;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = -9.5 + ((i * 0.293) % 1) * 19.0;
    pPos[i * 3 + 1] = 0.5 + ((i * 0.173) % 1) * 5.2;
    pPos[i * 3 + 2] = -7.5 + ((i * 0.371) % 1) * 16.5;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pollenMat = new THREE.PointsMaterial({
    color: '#fff2cc',
    size: 0.058,
    map: getBlobTex(),
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pollen = new THREE.Points(pGeo, pollenMat);
  pollen.userData.noInk = true;
  scene.add(pollen);

  contactShadow(scene, BX, 0.008, BZ, 0.85, 0.34, 0.46);
  contactShadow(scene, CHX, 0.008, CHZ, 1.4, 1.15, 0.44);
  contactShadow(scene, 0, 0.008, HZ, 5.2, 3.6, 0.42);
  contactShadow(scene, SUB_X + 0.5, 0.008, SUB_Z, 1.25, 1.25, 0.4);

  inkOutline(scene, { width: 0.011, min: 0.8, max: 2.2 });

  // --- 13. Blender-Grade Afternoon Daylight vs. Rewind Twilight Lighting ---
  const hemi = new THREE.HemisphereLight('#b2d4f5', '#7e6348', 0.88);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight('#fff0d2', 2.95);
  sunKey.position.set(16.0, 22.0, 14.5);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(2048, 2048);
  sunKey.shadow.bias = -0.0004;
  sunKey.shadow.camera.near = 2;
  sunKey.shadow.camera.far = 70;
  sunKey.shadow.camera.left = -22;
  sunKey.shadow.camera.right = 22;
  sunKey.shadow.camera.top = 22;
  sunKey.shadow.camera.bottom = -18;
  scene.add(sunKey);

  const woodBounce = new THREE.PointLight('#ffca88', 1.55, 12.0, 1.5);
  woodBounce.position.set(0, 2.85, HZ + 2.4);
  scene.add(woodBounce);

  const update = (mood: ShrineMoodId, elapsed: number) => {
    chochinPivot.rotation.z = Math.sin(elapsed * 1.45) * 0.14;
    chochinPivot.rotation.x = Math.cos(elapsed * 1.1) * 0.05;
    pollen.position.y = Math.sin(elapsed * 0.5) * 0.08;

    const buzzWindow = elapsed % 2.2 < 0.32;
    pagerGroup.position.x = BX - 0.44 + (buzzWindow ? Math.sin(elapsed * 110) * 0.004 : 0);
    pagerLight.intensity = buzzWindow ? 1.35 : 0.45;

    if (mood === 'rewind') {
      scene.background = new THREE.Color('#273140');
      (scene.fog as THREE.Fog).color.set('#2c3747');
      skyMat.color.set('#465872');
      hemi.color.set('#6f88a8');
      hemi.groundColor.set('#272d38');
      hemi.intensity = 0.54;
      sunKey.color.set('#90aed4');
      sunKey.intensity = 0.92;
      woodBounce.intensity = 0.42;
      shojiMat.emissiveIntensity = 0.85;
      officeShojiMat.emissiveIntensity = 0.82;
      chochinMat.emissiveIntensity = 1.45;
      chochinLight.intensity = 3.2;
      toroLights.forEach((l) => (l.intensity = 2.0));
      toroGlassMats.forEach((m) => m.color.set('#ffd98a'));
      phoneScreenMat.emissiveIntensity = 1.65;
      phoneLight.intensity = 1.35;
      pollenMat.opacity = 0.22;
    } else {
      scene.background = new THREE.Color('#9ac2e6');
      (scene.fog as THREE.Fog).color.set('#c8d8e6');
      skyMat.color.set('#ffffff');
      hemi.color.set('#b2d4f5');
      hemi.groundColor.set('#7e6348');
      hemi.intensity = 0.88;
      sunKey.color.set('#fff0d2');
      sunKey.intensity = 2.65;
      woodBounce.intensity = 0.75;
      shojiMat.emissiveIntensity = 0.05;
      officeShojiMat.emissiveIntensity = 0.08;
      chochinMat.emissiveIntensity = 0.32;
      chochinLight.intensity = 0.55;
      toroLights.forEach((l) => (l.intensity = 0.38));
      toroGlassMats.forEach((m) => m.color.set('#e8cfa0'));
      phoneScreenMat.emissiveIntensity = 0.85;
      phoneLight.intensity = 0.45;
      pollenMat.opacity = 0.44;
    }
  };

  return { scene, update };
}
