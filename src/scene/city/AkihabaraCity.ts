import * as THREE from 'three';
import { CITY_BOUNDS, WORLD_ANCHORS } from '../worldCoords';
import type { CityMoodId } from '../worldTypes';
import { createCityTextures } from './cityTextures';
import { buildPremiumCityDetails } from './cityPremiumDetails';
import { inkOutline } from '../../kit/ink';

export interface CityMoodPalette {
  skyZenith: THREE.Color;
  skyMid: THREE.Color;
  skyHorizon: THREE.Color;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
  keyColor: THREE.Color;
  keyIntensity: number;
  keyOffset: THREE.Vector3;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  neonEmissive: number;
  windowEmissive: number;
  worldlineRibbonOpacity: number;
  exposure: number;
  fireGlow: number;
}

export const CITY_MOOD_PALETTES: Record<CityMoodId, CityMoodPalette> = {
  afternoon: {
    skyZenith: new THREE.Color('#3b7ac4'),
    skyMid: new THREE.Color('#7eb3e6'),
    skyHorizon: new THREE.Color('#dcebfb'),
    fogColor: new THREE.Color('#c8dff2'),
    fogNear: 240,
    fogFar: 1650,
    keyColor: new THREE.Color('#fff4dc'),
    keyIntensity: 2.85,
    keyOffset: new THREE.Vector3(95, 130, 82),
    hemiSky: new THREE.Color('#b6d6f6'),
    hemiGround: new THREE.Color('#66625c'),
    hemiIntensity: 0.92,
    neonEmissive: 0.22,
    windowEmissive: 0.08,
    worldlineRibbonOpacity: 0.0,
    exposure: 1.0,
    fireGlow: 0.0,
  },
  golden: {
    skyZenith: new THREE.Color('#2d3e6e'),
    skyMid: new THREE.Color('#c96846'),
    skyHorizon: new THREE.Color('#ffd08a'),
    fogColor: new THREE.Color('#d99a6c'),
    fogNear: 200,
    fogFar: 1450,
    keyColor: new THREE.Color('#ffb56b'),
    keyIntensity: 2.55,
    keyOffset: new THREE.Vector3(-125, 58, 70),
    hemiSky: new THREE.Color('#f4a872'),
    hemiGround: new THREE.Color('#4a3c42'),
    hemiIntensity: 0.76,
    neonEmissive: 0.68,
    windowEmissive: 0.42,
    worldlineRibbonOpacity: 0.28,
    exposure: 1.0,
    fireGlow: 0.0,
  },
  twilight: {
    skyZenith: new THREE.Color('#131f42'),
    skyMid: new THREE.Color('#4d3e68'),
    skyHorizon: new THREE.Color('#df8152'),
    fogColor: new THREE.Color('#383652'),
    fogNear: 195,
    fogFar: 1420,
    keyColor: new THREE.Color('#ffad74'),
    keyIntensity: 1.75,
    keyOffset: new THREE.Vector3(-115, 42, 65),
    hemiSky: new THREE.Color('#6a76a8'),
    hemiGround: new THREE.Color('#272434'),
    hemiIntensity: 0.68,
    neonEmissive: 0.92,
    windowEmissive: 0.56,
    worldlineRibbonOpacity: 0.62,
    exposure: 1.0,
    fireGlow: 0.0,
  },
  wwiii: {
    skyZenith: new THREE.Color('#171115'),
    skyMid: new THREE.Color('#4d2219'),
    skyHorizon: new THREE.Color('#ff561c'),
    fogColor: new THREE.Color('#4c261c'),
    fogNear: 110,
    fogFar: 860,
    keyColor: new THREE.Color('#ff7b3b'),
    keyIntensity: 1.85,
    keyOffset: new THREE.Vector3(-90, 48, 85),
    hemiSky: new THREE.Color('#7a3e2c'),
    hemiGround: new THREE.Color('#1c1414'),
    hemiIntensity: 0.52,
    neonEmissive: 0.3,
    windowEmissive: 0.14,
    worldlineRibbonOpacity: 0.0,
    exposure: 0.95,
    fireGlow: 1.0,
  },
};

export interface AkihabaraCityHandle {
  group: THREE.Group;
  surfaceGroup: THREE.Group;
  skyMesh: THREE.Mesh;
  cloudDeckGroup: THREE.Group;
  braunCutawayWalls: THREE.Object3D[];
  radioKaikanCutawayWalls: THREE.Object3D[];
  update: (elapsed: number, dt: number, mood: CityMoodId, moodBlend: CityMoodPalette, cameraPos: THREE.Vector3) => void;
}

const SKY_VERT = /* glsl */ `
varying vec3 vWorldDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform float uTime;
uniform float uFireGlow;
uniform float uRibbon;
varying vec3 vWorldDir;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec3 d = normalize(vWorldDir);
  float h = clamp(d.y, -0.25, 1.0);
  float t1 = smoothstep(-0.04, 0.26, h);
  float t2 = smoothstep(0.18, 0.78, h);
  vec3 col = mix(uHorizon, uMid, t1);
  col = mix(col, uZenith, t2);

  // Horizon sun / fire glow band
  float az = atan(d.x, -d.z);
  float glow = exp(-abs(h - 0.04) * 10.5) * (0.35 + 0.65 * pow(max(0.0, cos(az + 0.55)), 2.0));
  col += uHorizon * glow * (0.28 + uFireGlow * 0.52);

  // Subtle painted clouds in upper sky
  if (h > 0.02) {
    vec2 uv = d.xz / (h + 0.24) * 1.45 + vec2(uTime * 0.006, 0.0);
    float n = noise(uv * 2.1) * 0.6 + noise(uv * 4.7) * 0.4;
    float cloud = smoothstep(0.52, 0.82, n) * smoothstep(0.02, 0.22, h) * (1.0 - smoothstep(0.55, 0.92, h));
    vec3 cloudCol = mix(uHorizon * 1.12, vec3(1.0, 0.96, 0.92), 0.35 - uFireGlow * 0.25);
    col = mix(col, cloudCol, cloud * 0.42);
  }

  // Faint twilight stars high in zenith
  if (h > 0.28 && uRibbon > 0.1) {
    vec2 starUv = floor(d.xz / (h + 0.1) * 180.0);
    float s = step(0.9965, hash(starUv)) * smoothstep(0.28, 0.72, h);
    col += vec3(0.92, 0.95, 1.0) * s * uRibbon * 0.85;
  }

  // Stylized Steins;Gate golden worldline filaments sweeping across twilight sky
  if (uRibbon > 0.02 && h > 0.08 && h < 0.72) {
    float wave = 0.30 + 0.11 * sin(az * 2.2 + 0.4 + uTime * 0.08) + 0.04 * cos(az * 4.5 - 0.8);
    float band1 = exp(-abs(h - wave) * 95.0);
    float band2 = exp(-abs(h - (wave + 0.022 * sin(az * 6.0 + uTime * 0.25))) * 125.0);
    float band3 = exp(-abs(h - (wave - 0.018 * cos(az * 5.0 - uTime * 0.2))) * 140.0);
    float mask = smoothstep(-1.4, -0.3, az) * (1.0 - smoothstep(0.6, 1.5, az));
    col += vec3(1.0, 0.91, 0.64) * (band1 * 0.65 + band2 * 0.42 + band3 * 0.34) * uRibbon * mask;
  }

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const WATER_VERT = /* glsl */ `
varying vec3 vWorldPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const WATER_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uDeepColor;
uniform vec3 uSkyColor;
uniform float uNeon;
varying vec3 vWorldPos;
void main() {
  float w1 = sin(vWorldPos.x * 0.42 + uTime * 1.15) * cos(vWorldPos.z * 0.65 - uTime * 0.85);
  float w2 = sin(vWorldPos.x * 0.95 - vWorldPos.z * 0.55 + uTime * 1.8) * 0.5;
  float ripple = 0.5 + 0.5 * (w1 * 0.65 + w2 * 0.35);
  vec3 col = mix(uDeepColor, uSkyColor * 0.55, 0.28 + ripple * 0.22);
  // Subtle Chuo-dori & bridge amber/crimson neon reflections on water
  float chuoRef = exp(-abs(vWorldPos.x) * 0.028) * (0.4 + 0.6 * ripple);
  col += vec3(1.0, 0.68, 0.36) * chuoRef * uNeon * 0.48;
  float redRef = exp(-abs(vWorldPos.x + 32.0) * 0.045) * (0.4 + 0.6 * ripple);
  col += vec3(1.0, 0.22, 0.26) * redRef * uNeon * 0.32;
  gl_FragColor = vec4(col, 0.94);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function createTrain(
  carCount: number,
  stripeColor: string,
  axis: 'z' | 'x',
  bodyMat: THREE.Material,
  darkMat: THREE.Material,
  glassMat: THREE.Material,
  headlightMat: THREE.Material,
): THREE.Group {
  const train = new THREE.Group();
  const stripeMat = new THREE.MeshStandardMaterial({
    color: stripeColor,
    roughness: 0.36,
    metalness: 0.2,
    emissive: stripeColor,
    emissiveIntensity: 0.22,
  });

  const carLen = 18.8;
  const gap = 0.6;
  const totalLen = carCount * (carLen + gap);

  for (let i = 0; i < carCount; i++) {
    const car = new THREE.Group();
    const offset = -totalLen * 0.5 + i * (carLen + gap) + carLen * 0.5;

    // Stainless chassis
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.95, 3.4, carLen), bodyMat);
    body.position.y = 2.05;
    body.castShadow = true;
    body.receiveShadow = true;
    car.add(body);

    // Roof curved crown & AC units
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.28, carLen - 0.3), darkMat);
    roof.position.y = 3.85;
    car.add(roof);

    for (const acZ of [-4.5, 4.5]) {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.32, 3.2), bodyMat);
      ac.position.set(0, 4.05, acZ);
      car.add(ac);
    }

    // Iconic JR Yamanote lime-green or Chuo-Sobu canary-yellow livery bands (both sides)
    for (const side of [-1, 1]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, carLen - 0.1), stripeMat);
      stripe.position.set(side * 1.49, 1.45, 0);
      car.add(stripe);

      const topStripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, carLen - 0.1), stripeMat);
      topStripe.position.set(side * 1.49, 3.42, 0);
      car.add(topStripe);

      const win = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, carLen - 1.4), glassMat);
      win.position.set(side * 1.485, 2.48, 0);
      car.add(win);
    }

    // Bogies / underframe
    for (const bz of [-6.0, 6.0]) {
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.65, 2.6), darkMat);
      bogie.position.set(0, 0.35, bz);
      car.add(bogie);
    }

    // Cab nose lights on lead & tail cars
    if (i === 0 || i === carCount - 1) {
      const zFace = i === 0 ? -carLen * 0.5 - 0.04 : carLen * 0.5 + 0.04;
      const cabStripe = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.52, 0.08), stripeMat);
      cabStripe.position.set(0, 1.45, zFace);
      car.add(cabStripe);
      const cabWin = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.15, 0.08), glassMat);
      cabWin.position.set(0, 2.65, zFace);
      car.add(cabWin);
      for (const hx of [-0.95, 0.95]) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.1), headlightMat);
        hl.position.set(hx, 3.42, zFace);
        car.add(hl);
      }
    }

    if (axis === 'z') {
      car.position.z = offset;
    } else {
      car.rotation.y = Math.PI / 2;
      car.position.x = offset;
    }
    train.add(car);
  }
  return train;
}

function createCrashedFG204(
  metalMat: THREE.Material,
  darkMat: THREE.Material,
  solarTex: THREE.Texture,
): { group: THREE.Group; arcMat: THREE.MeshBasicMaterial } {
  const g = new THREE.Group();

  // Main ribbed conical-cylindrical FG204 Time Machine hull (Blueprint Fig 1.0)
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 3.05, 10.2, 20), metalMat);
  hull.castShadow = true;
  g.add(hull);

  // Lower impact nose cone buried into the 8F/roof concrete breach
  const lowerCone = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 2.25, 2.6, 20), darkMat);
  lowerCone.position.y = -6.2;
  g.add(lowerCone);

  // Upper tapered emitter dome, thruster collar & sensor spire
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2.15, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), metalMat);
  nose.position.y = 5.05;
  g.add(nose);

  const nozzleCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.48, 1.35, 16), darkMat);
  nozzleCollar.position.y = 6.95;
  g.add(nozzleCollar);

  const nozzleRim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.14, 8, 18), metalMat);
  nozzleRim.rotation.x = Math.PI / 2;
  nozzleRim.position.y = 7.62;
  g.add(nozzleRim);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.24, 2.8, 8), darkMat);
  spire.position.y = 8.95;
  g.add(spire);

  // Structural metal ribs & circular bolted flanges
  for (const ry of [-3.4, -1.0, 1.6, 4.2]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.86 - ry * 0.14, 0.16, 8, 22), darkMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    g.add(ring);
  }

  // Circular armored porthole viewports around mid-hull (matches Fig 1.0 blueprint!)
  const portGlassMat = new THREE.MeshStandardMaterial({
    color: '#20384e',
    emissive: '#3886b8',
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.75,
  });
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.35;
    const rad = 2.66;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.1, 8, 16), darkMat);
    rim.position.set(Math.cos(ang) * rad, 0.35, Math.sin(ang) * rad);
    rim.rotation.y = -ang + Math.PI / 2;
    g.add(rim);

    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.18, 14), portGlassMat);
    glass.position.set(Math.cos(ang) * (rad - 0.04), 0.35, Math.sin(ang) * (rad - 0.04));
    glass.rotation.z = Math.PI / 2;
    glass.rotation.y = -ang;
    g.add(glass);
  }

  // TWO EXPOSED SOLAR ARRAY FINS (Blueprint Fig 1.0 signature splayed silhouette!)
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    roughness: 0.22,
    metalness: 0.52,
    emissive: '#1e4c92',
    emissiveIntensity: 0.42,
  });
  for (const side of [-1, 1]) {
    const finGroup = new THREE.Group();
    finGroup.position.set(side * 2.25, 2.75, 0.35);
    // Splay both wings clearly outward & forward-angled like Blueprint Fig 1.0
    finGroup.rotation.set(0.38, side > 0 ? -0.22 : 0.22, side * 0.36);

    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.65, 8), darkMat);
    boom.rotation.z = Math.PI / 2;
    boom.position.set(side * 0.72, 0, 0);
    finGroup.add(boom);

    // Metallic frame + photovoltaic panel array
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.16, 2.38), metalMat);
    frame.position.set(side * 3.35, 0, 0);
    finGroup.add(frame);

    const panel = new THREE.Mesh(new THREE.BoxGeometry(4.58, 0.21, 2.12), solarMat);
    panel.position.set(side * 3.35, 0, 0);
    panel.castShadow = true;
    finGroup.add(panel);

    g.add(finGroup);
  }

  // Stabilizer fins / bent lower landing struts
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + 0.4;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.8, 1.85), darkMat);
    fin.position.set(Math.cos(ang) * 2.95, -2.0, Math.sin(ang) * 2.95);
    fin.rotation.y = -ang;
    fin.rotation.z = 0.26;
    g.add(fin);
  }

  // Impact rubble crater collar & jagged exposed steel rebar rods (open front rim to show 8F orange breach cavity!)
  const craterMat = new THREE.MeshStandardMaterial({ color: '#4c4640', roughness: 0.92 });
  const rebarMat = new THREE.MeshStandardMaterial({ color: '#6b4534', roughness: 0.64, metalness: 0.68 });
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const isFrontGap = Math.sin(ang) > 0.62;
    if (!isFrontGap) {
      const shard = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68 + (i % 3) * 0.26, 0), craterMat);
      shard.position.set(Math.cos(ang) * 3.95, -3.55 + (i % 2) * 0.75, Math.sin(ang) * 3.95);
      shard.rotation.set(i * 0.9, i * 0.7, i * 0.4);
      g.add(shard);
    }

    // Protruding twisted rebar rods jutting out of fractured concrete slab
    const rebar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.35 + (i % 3) * 0.65, 5), rebarMat);
    rebar.position.set(Math.cos(ang + 0.2) * 3.65, -2.95 + (i % 2) * 0.5, Math.sin(ang + 0.2) * 3.65);
    rebar.rotation.set(Math.sin(ang) * 0.65, ang, Math.cos(ang) * 0.65);
    g.add(rebar);
  }

  // Subtle crackling cyan-electric plasma arcs around impact crater
  const arcMat = new THREE.MeshBasicMaterial({ color: '#7be8ff', transparent: true, opacity: 0.85 });
  for (let i = 0; i < 3; i++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(3.4 + i * 0.5, 0.06, 6, 18, Math.PI * 0.8), arcMat);
    arc.position.set(0, -1.8 + i * 1.8, 0);
    arc.rotation.set(0.4 + i * 0.6, i * 1.4, 0.3);
    arc.userData.noInk = true;
    g.add(arc);
  }

  return { group: g, arcMat };
}

interface ExclusionRect {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
}

export function buildAkihabaraCity(): AkihabaraCityHandle {
  const tex = createCityTextures();
  const group = new THREE.Group();
  group.name = 'AkihabaraMasterCity';

  const surfaceGroup = new THREE.Group();
  surfaceGroup.name = 'AkihabaraSurfaceCity';
  group.add(surfaceGroup);

  const braunCutawayWalls: THREE.Object3D[] = [];
  const radioKaikanCutawayWalls: THREE.Object3D[] = [];

  // Track emissive materials so mood transitions modulate neon/window brightness above 1.24 bloom threshold
  const neonMaterials: Array<{ mat: THREE.MeshStandardMaterial; base: number }> = [];
  const windowMaterials: Array<{ mat: THREE.MeshStandardMaterial; base: number }> = [];

  // =========================================================================
  // 1. UNIFIED 2200m SKY DOME (Smooth 0.8s lerping across 4 global moods)
  // =========================================================================
  const skyUniforms = {
    uZenith: { value: CITY_MOOD_PALETTES.twilight.skyZenith.clone() },
    uMid: { value: CITY_MOOD_PALETTES.twilight.skyMid.clone() },
    uHorizon: { value: CITY_MOOD_PALETTES.twilight.skyHorizon.clone() },
    uTime: { value: 0 },
    uFireGlow: { value: 0 },
    uRibbon: { value: 0.58 },
  };
  const skyMat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(2250, 32, 20), skyMat);
  skyMesh.userData.noInk = true;
  skyMesh.frustumCulled = false;
  group.add(skyMesh);

  // =========================================================================
  // 2. SHARED PBR MATERIALS
  // =========================================================================
  const groundMat = new THREE.MeshStandardMaterial({ color: '#454a52', roughness: 0.9, metalness: 0.04 });
  const roadMat = new THREE.MeshStandardMaterial({
    map: tex.asphalt,
    roughnessMap: tex.asphaltRoughness,
    bumpMap: tex.asphaltBump,
    bumpScale: 0.042,
    roughness: 0.92,
    metalness: 0.08,
  });
  const junkRoadMat = new THREE.MeshStandardMaterial({
    map: tex.junkRoad,
    roughnessMap: tex.junkRoadRoughness,
    bumpMap: tex.asphaltBump,
    bumpScale: 0.046,
    roughness: 0.94,
    metalness: 0.06,
  });
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: tex.sidewalk,
    bumpMap: tex.sidewalkBump,
    bumpScale: 0.036,
    roughness: 0.8,
    metalness: 0.04,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: '#787e86', roughness: 0.84, metalness: 0.06 });
  const darkConcreteMat = new THREE.MeshStandardMaterial({ color: '#4c525b', roughness: 0.86, metalness: 0.08 });
  const graniteCurbMat = new THREE.MeshStandardMaterial({ color: '#a2a7b0', roughness: 0.72, metalness: 0.05 });
  const greenTrussMat = new THREE.MeshStandardMaterial({ color: '#2b664b', roughness: 0.54, metalness: 0.45 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#b4bcc7', roughness: 0.32, metalness: 0.78 });
  const whiteSteelMat = new THREE.MeshStandardMaterial({ color: '#dde3ec', roughness: 0.38, metalness: 0.45 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#282e38', roughness: 0.48, metalness: 0.65 });
  const redBrickMat = new THREE.MeshStandardMaterial({
    map: tex.redBrickArch,
    bumpMap: tex.redBrickBump,
    bumpScale: 0.065,
    roughness: 0.84,
    metalness: 0.05,
  });

  // =========================================================================
  // 3. GROUND PLATES (Cut cleanly around Kanda River Z[200,238] & Shrine X[184,234] Z[258,304])
  // =========================================================================
  const addGroundPlate = (xMin: number, xMax: number, zMin: number, zMax: number, y = -0.06) => {
    const w = xMax - xMin;
    const d = zMax - zMin;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), groundMat);
    m.position.set((xMin + xMax) * 0.5, y, (zMin + zMax) * 0.5);
    m.receiveShadow = true;
    m.userData.noInk = true;
    surfaceGroup.add(m);
  };
  // North of Kanda River: Z[-600, +200]
  addGroundPlate(-600, 600, -600, 200);
  // South of Kanda River, avoiding Yanabayashi Shrine sunken basin X[184,234], Z[258,304]
  addGroundPlate(-600, 600, 238, 258);
  addGroundPlate(-600, 184, 258, 304);
  addGroundPlate(234, 600, 258, 304);
  addGroundPlate(-600, 600, 304, 600);
  // Distant outer city apron beyond 600m
  const outerApron = new THREE.Mesh(new THREE.RingGeometry(600, 1950, 48), new THREE.MeshStandardMaterial({ color: '#232832', roughness: 0.96 }));
  outerApron.rotation.x = -Math.PI / 2;
  outerApron.position.y = -0.25;
  outerApron.userData.noInk = true;
  surfaceGroup.add(outerApron);

  // =========================================================================
  // 4. ROAD NETWORK (Collision-Free Exact Blueprint Corridors at Y = 0.00)
  // =========================================================================
  const addRoadStrip = (
    xMin: number,
    xMax: number,
    zMin: number,
    zMax: number,
    rotated = false,
    y = 0.015,
    backstreet = false,
  ) => {
    const w = xMax - xMin;
    const d = zMax - zMin;
    const mat = (backstreet ? junkRoadMat : roadMat).clone();
    const baseMap = backstreet ? tex.junkRoad : tex.asphalt;
    const baseRough = backstreet ? tex.junkRoadRoughness : tex.asphaltRoughness;
    const repY = Math.max(1, Math.round((rotated ? w : d) / (backstreet ? 16 : 24)));

    mat.map = baseMap.clone();
    mat.roughnessMap = baseRough.clone();
    mat.bumpMap = tex.asphaltBump.clone();
    if (rotated) {
      mat.map.rotation = Math.PI / 2;
      mat.roughnessMap.rotation = Math.PI / 2;
      mat.bumpMap.rotation = Math.PI / 2;
    }
    mat.map.repeat.set(1, repY);
    mat.roughnessMap.repeat.set(1, repY);
    mat.bumpMap.repeat.set(1, repY);
    mat.map.needsUpdate = true;
    mat.roughnessMap.needsUpdate = true;
    mat.bumpMap.needsUpdate = true;

    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set((xMin + xMax) * 0.5, y, (zMin + zMax) * 0.5);
    m.receiveShadow = true;
    m.userData.noInk = true;
    surfaceGroup.add(m);
  };

  // Chuo-dori (N-S, 18m road X[-9,+9], 5m sidewalks X[-14,-9] & [+9,+14])
  addRoadStrip(-9, 9, -600, 200, false, 0.02, false);
  addRoadStrip(-9, 9, 238, 600, false, 0.02, false);
  for (const sx of [-11.5, 11.5]) {
    const swN = new THREE.Mesh(new THREE.BoxGeometry(5, 0.16, 800), sidewalkMat);
    swN.position.set(sx, 0.08, -200);
    swN.receiveShadow = true;
    swN.userData.noInk = true;
    surfaceGroup.add(swN);

    const swS = new THREE.Mesh(new THREE.BoxGeometry(5, 0.16, 362), sidewalkMat);
    swS.position.set(sx, 0.08, 419);
    swS.receiveShadow = true;
    swS.userData.noInk = true;
    surfaceGroup.add(swS);

    // Bevelled granite curbstone strip facing Chuo-dori asphalt
    const curbX = sx < 0 ? -9.08 : 9.08;
    const curbN = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 800), graniteCurbMat);
    curbN.position.set(curbX, 0.1, -200);
    curbN.receiveShadow = true;
    curbN.userData.noInk = true;
    surfaceGroup.add(curbN);
  }

  // Zebra crosswalks & thick white Japanese stop bars (停止線) along Chuo-dori & Junk St
  const stripeWhite = new THREE.MeshStandardMaterial({ color: '#e2e6ee', roughness: 0.72 });
  for (const cz of [-420, -169, -46, 17, 78, 194, 247]) {
    for (let sx = -7.2; sx <= 7.2; sx += 1.6) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 4.4), stripeWhite);
      bar.rotation.x = -Math.PI / 2;
      bar.position.set(sx, 0.032, cz);
      bar.userData.noInk = true;
      surfaceGroup.add(bar);
    }
    // Dual lane stop bars ahead of crosswalk
    for (const [sbX, sbOff] of [
      [-4.6, -4.4],
      [4.6, 4.4],
    ]) {
      const stopBar = new THREE.Mesh(new THREE.PlaneGeometry(8.1, 0.55), stripeWhite);
      stopBar.rotation.x = -Math.PI / 2;
      stopBar.position.set(sbX, 0.032, cz + sbOff);
      stopBar.userData.noInk = true;
      surfaceGroup.add(stopBar);
    }
  }
  // Junk Street x Mid Cross-Street crosswalk bars
  for (let jx = -82.4; jx <= -75.6; jx += 1.35) {
    const jBar = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 3.2), stripeWhite);
    jBar.rotation.x = -Math.PI / 2;
    jBar.position.set(jx, 0.032, -176.5);
    jBar.userData.noInk = true;
    surfaceGroup.add(jBar);
  }

  // Junk Street (N-S, X[-84,-74], Z[-420,+60]) + Raised Narrow Backstreet Sidewalks & Curbs
  addRoadStrip(-84, -74, -420, 60, false, 0.018, true);
  for (const jsx of [-85.2, -72.8]) {
    const jSw = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 460), sidewalkMat);
    jSw.position.set(jsx, 0.07, -180);
    jSw.receiveShadow = true;
    jSw.userData.noInk = true;
    surfaceGroup.add(jSw);
  }
  // Tashiro-dori / Backstreet West (N-S, X[-158,-148], Z[-420,+190])
  addRoadStrip(-158, -148, -420, 190, false, 0.018, true);
  // East Station Boulevard (N-S, X[+168,+188], Z[-600,+198])
  addRoadStrip(168, 188, -600, 198, false, 0.018, false);
  // Kuramaebashi-dori (E-W North arterial, Z[-450,-420])
  addRoadStrip(-600, 600, -450, -420, true, 0.016, false);
  // Mid Cross-Street (E-W, Z[-176,-162], X[-600,+126]) — primary Lab <-> Akihabara flight street!
  addRoadStrip(-600, 126, -176, -162, true, 0.016, true);
  // SERN Alley wet brick pedestrian canyon (X[+14,+126], Z[+14,+20])
  const sernFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(112, 6),
    new THREE.MeshStandardMaterial({
      color: '#3a3c44',
      roughness: 0.26,
      metalness: 0.16,
      bumpMap: tex.sidewalkBump,
      bumpScale: 0.03,
    }),
  );
  sernFloor.rotation.x = -Math.PI / 2;
  sernFloor.position.set(70, 0.022, 17);
  sernFloor.receiveShadow = true;
  sernFloor.userData.noInk = true;
  surfaceGroup.add(sernFloor);
  // Yanagihara-dori (South riverbank E-W, Z[+240,+254])
  addRoadStrip(-600, 600, 240, 254, true, 0.016, true);
  // Electric Town South Plaza paving (X[+68,+128], Z[+24,+84])
  const plazaSlab = new THREE.Mesh(new THREE.BoxGeometry(60, 0.12, 60), sidewalkMat);
  plazaSlab.position.set(98, 0.06, 54);
  plazaSlab.receiveShadow = true;
  plazaSlab.userData.noInk = true;
  surfaceGroup.add(plazaSlab);
  // Radio Kaikan South Forecourt Pedestrian Plaza (X[+14,+67], Z[+72,+158] — full front elevation sightline!)
  const rkForecourt = new THREE.Mesh(new THREE.BoxGeometry(53, 0.12, 86), sidewalkMat);
  rkForecourt.position.set(40.5, 0.06, 115);
  rkForecourt.receiveShadow = true;
  rkForecourt.userData.noInk = true;
  surfaceGroup.add(rkForecourt);

  // =========================================================================
  // 5. KANDA RIVER (Z[200,238], Y=-3.8m) + 3 BRIDGES + 1912 mAAch ecute ARCHES
  // =========================================================================
  const riverBed = new THREE.Mesh(new THREE.PlaneGeometry(1200, 38), new THREE.MeshStandardMaterial({ color: '#1b2226', roughness: 0.95 }));
  riverBed.rotation.x = -Math.PI / 2;
  riverBed.position.set(0, CITY_BOUNDS.kandaBedY, 219);
  riverBed.userData.noInk = true;
  surfaceGroup.add(riverBed);

  // Concrete embankments (North Z=200 & South Z=238)
  for (const ez of [199.4, 238.6]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(1200, 6.2, 1.4), darkConcreteMat);
    bank.position.set(0, -2.8, ez);
    bank.receiveShadow = true;
    surfaceGroup.add(bank);
    // Metal river parapet railing
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1200, 0.95, 0.18), darkMetalMat);
    rail.position.set(0, 0.55, ez);
    surfaceGroup.add(rail);
  }

  const waterUniforms = {
    uTime: { value: 0 },
    uDeepColor: { value: new THREE.Color('#132433') },
    uSkyColor: { value: new THREE.Color('#4d3e68') },
    uNeon: { value: 1.0 },
  };
  const waterMat = new THREE.ShaderMaterial({
    vertexShader: WATER_VERT,
    fragmentShader: WATER_FRAG,
    uniforms: waterUniforms,
    transparent: true,
  });
  const kandaWater = new THREE.Mesh(new THREE.PlaneGeometry(1200, 38), waterMat);
  kandaWater.rotation.x = -Math.PI / 2;
  kandaWater.position.set(0, CITY_BOUNDS.kandaWaterY, 219);
  kandaWater.userData.noInk = true;
  surfaceGroup.add(kandaWater);

  // Helper for concrete arch bridges
  const addBridge = (xMin: number, xMax: number, zMin: number, zMax: number, isPedestrian = false) => {
    const w = xMax - xMin;
    const d = zMax - zMin;
    const cx = (xMin + xMax) * 0.5;
    const cz = (zMin + zMax) * 0.5;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, d), isPedestrian ? sidewalkMat : concreteMat);
    deck.position.set(cx, -0.35, cz);
    deck.receiveShadow = true;
    deck.castShadow = true;
    surfaceGroup.add(deck);
    if (!isPedestrian) {
      addRoadStrip(xMin + 4, xMax - 4, zMin, zMax, false, 0.12);
    }
    // Bridge parapets & stone lamp pedestals
    for (const bx of [xMin + 0.45, xMax - 0.45]) {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, d), isPedestrian ? steelMat : concreteMat);
      parapet.position.set(bx, 0.65, cz);
      surfaceGroup.add(parapet);
    }
    // Single concrete arch ribs underneath
    for (const ax of [xMin + 1.2, xMax - 1.2]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(d * 0.46, 0.85, 8, 20, Math.PI), darkConcreteMat);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(ax, -4.2, cz);
      surfaceGroup.add(arch);
    }
  };
  // Manseibashi Bridge (Chuo-dori) + Classic Vintage Bridge Globe Lamps
  addBridge(-14, 14, 198, 240, false);
  const bridgeGlobeMat = new THREE.MeshStandardMaterial({
    color: '#fff6de',
    emissive: '#ffd285',
    emissiveIntensity: 1.75,
    roughness: 0.18,
  });
  neonMaterials.push({ mat: bridgeGlobeMat, base: 1.75 });
  for (const bx of [-13.55, 13.55]) {
    for (const bz of [202, 213, 225, 236]) {
      const bPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 2.9, 8), darkMetalMat);
      bPost.position.set(bx, 2.55, bz);
      surfaceGroup.add(bPost);
      const bGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), bridgeGlobeMat);
      bGlobe.position.set(bx, 4.15, bz);
      surfaceGroup.add(bGlobe);
    }
  }
  // Kanda Fureai Footbridge (direct path to Yanabayashi Shrine)
  addBridge(170, 178, 198, 240, true);
  // Shoheibashi Bridge (West)
  addBridge(-274, -250, 198, 240, false);

  // 1912 mAAch ecute Manseibashi Red-Brick Arches (X[+16,+126], Z[+168,+196])
  const maachGroup = new THREE.Group();
  const maachBase = new THREE.Mesh(new THREE.BoxGeometry(110, 10.5, 26), redBrickMat);
  maachBase.position.set(71, 5.25, 182);
  maachBase.castShadow = true;
  maachBase.receiveShadow = true;
  maachGroup.add(maachBase);
  const archGlowMat = new THREE.MeshStandardMaterial({
    color: '#ffe4b4',
    emissive: '#ffb85c',
    emissiveIntensity: 1.1,
    roughness: 0.35,
  });
  windowMaterials.push({ mat: archGlowMat, base: 1.1 });
  for (let ax = 24; ax <= 118; ax += 11.5) {
    const bay = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 1.2, 16, 1, false, 0, Math.PI), archGlowMat);
    bay.rotation.z = Math.PI / 2;
    bay.rotation.y = Math.PI / 2;
    bay.position.set(ax, 3.8, 195.2);
    maachGroup.add(bay);
    const lowerBay = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.8, 1.2), archGlowMat);
    lowerBay.position.set(ax, 1.9, 195.2);
    maachGroup.add(lowerBay);
  }
  surfaceGroup.add(maachGroup);

  // =========================================================================
  // 6. PERPENDICULAR DOUBLE-DECK JR RAIL VIADUCTS & ANIMATED E231 TRAINS
  // =========================================================================
  // Lower Tier 1 — N-S Yamanote & Keihin-Tohoku (X[+130,+168], Y=+7.0m)
  const yamanoteGroup = new THREE.Group();
  const yamDeck = new THREE.Mesh(new THREE.BoxGeometry(38, 1.8, 1200), darkConcreteMat);
  yamDeck.position.set(149, 6.1, 0);
  yamDeck.castShadow = true;
  yamDeck.receiveShadow = true;
  yamanoteGroup.add(yamDeck);

  // Supporting piers along N-S viaduct
  for (let pz = -560; pz <= 560; pz += 42) {
    if (pz > 196 && pz < 242) continue;
    for (const px of [136, 162]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.4, 2.6), concreteMat);
      pier.position.set(px, 2.7, pz);
      yamanoteGroup.add(pier);
    }
  }
  // Akihabara JR Station Canopy Roof (Z[-90,+90], Y=+13.5m)
  const stationCanopy = new THREE.Mesh(new THREE.BoxGeometry(40, 0.8, 180), steelMat);
  stationCanopy.position.set(149, 13.5, 0);
  stationCanopy.castShadow = true;
  yamanoteGroup.add(stationCanopy);
  for (const px of [131.5, 166.5]) {
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.4, 180), darkMetalMat);
    fascia.position.set(px, 12.2, 0);
    yamanoteGroup.add(fascia);
  }
  // Station platform slabs & rails
  for (const px of [138, 160]) {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.9, 174), concreteMat);
    plat.position.set(px, 7.45, 0);
    yamanoteGroup.add(plat);
  }
  surfaceGroup.add(yamanoteGroup);

  // Upper Tier 2 — E-W Chuo-Sobu Viaduct & Iconic Green Steel Truss (Z[-42,-20], Y=+16.0m)
  const chuoSobuGroup = new THREE.Group();
  // West & East concrete approaches (outside Chuo-dori truss span)
  const csWest = new THREE.Mesh(new THREE.BoxGeometry(560, 1.5, 22), darkConcreteMat);
  csWest.position.set(-320, 15.25, -31);
  csWest.castShadow = true;
  chuoSobuGroup.add(csWest);

  const csEast = new THREE.Mesh(new THREE.BoxGeometry(420, 1.5, 22), darkConcreteMat);
  csEast.position.set(390, 15.25, -31);
  csEast.castShadow = true;
  chuoSobuGroup.add(csEast);

  // Intact green steel truss bridge spanning X[-40,+180] over Chuo-dori & Yamanote!
  const csIntactSpan = new THREE.Group();
  const trussDeck = new THREE.Mesh(new THREE.BoxGeometry(220, 1.5, 22), greenTrussMat);
  trussDeck.position.set(70, 15.25, -31);
  trussDeck.castShadow = true;
  csIntactSpan.add(trussDeck);

  // Truss top chords & vertical/diagonal lattice struts
  for (const tz of [-41.6, -20.4]) {
    const topChord = new THREE.Mesh(new THREE.BoxGeometry(220, 0.9, 0.9), greenTrussMat);
    topChord.position.set(70, 22.1, tz);
    csIntactSpan.add(topChord);
    for (let tx = -36; tx <= 176; tx += 14) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.8, 0.65), greenTrussMat);
      post.position.set(tx, 18.8, tz);
      csIntactSpan.add(post);
      if (tx < 170) {
        const diag = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.6, 0.45), greenTrussMat);
        diag.position.set(tx + 7, 18.8, tz);
        diag.rotation.z = (tx % 28 === 0 ? 1 : -1) * 0.72;
        csIntactSpan.add(diag);
      }
    }
  }
  // Overhead cross-bracing frames
  for (let tx = -36; tx <= 176; tx += 28) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 21.5), greenTrussMat);
    cross.position.set(tx, 22.1, -31);
    csIntactSpan.add(cross);
  }
  chuoSobuGroup.add(csIntactSpan);

  // WWIII Collapsed Chuo-Sobu Truss State (swapped in when mood === 'wwiii')
  const csCollapsedSpan = new THREE.Group();
  csCollapsedSpan.visible = false;
  const brokenWest = new THREE.Mesh(new THREE.BoxGeometry(58, 1.6, 22), greenTrussMat);
  brokenWest.position.set(-14, 12.2, -31);
  brokenWest.rotation.z = -0.22;
  csCollapsedSpan.add(brokenWest);
  const brokenEast = new THREE.Mesh(new THREE.BoxGeometry(120, 1.6, 22), greenTrussMat);
  brokenEast.position.set(118, 14.0, -31);
  brokenEast.rotation.z = 0.08;
  csCollapsedSpan.add(brokenEast);
  const fireEmberMat = new THREE.MeshBasicMaterial({ color: '#ff5a1f' });
  for (let i = 0; i < 8; i++) {
    const rubble = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1 + (i % 3), 0), darkConcreteMat);
    rubble.position.set(-12 + i * 4.2, 1.4, -31 + ((i % 3) - 1) * 4.5);
    csCollapsedSpan.add(rubble);
  }
  const fireCore = new THREE.Mesh(new THREE.SphereGeometry(2.8, 10, 8), fireEmberMat);
  fireCore.position.set(3, 1.8, -31);
  fireCore.scale.set(1.6, 0.7, 1.2);
  fireCore.userData.noInk = true;
  csCollapsedSpan.add(fireCore);
  chuoSobuGroup.add(csCollapsedSpan);

  // Massive viaduct support columns for Chuo-Sobu outside road clearways
  for (const px of [-260, -180, -110, -56, 26, 98, 198, 290, 410]) {
    for (const pz of [-39.5, -22.5]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(2.8, 14.8, 2.8), concreteMat);
      col.position.set(px, 7.4, pz);
      chuoSobuGroup.add(col);
    }
  }
  surfaceGroup.add(chuoSobuGroup);

  // Animated JR E231 Trains!
  const trainGlassMat = new THREE.MeshStandardMaterial({
    color: '#ffeec2',
    emissive: '#ffcf7d',
    emissiveIntensity: 1.35,
    roughness: 0.22,
  });
  windowMaterials.push({ mat: trainGlassMat, base: 1.35 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#ffe9aa',
    emissiveIntensity: 1.8,
  });

  // 11-car Lime-Green Yamanote E231-500 (N-S at X=+145, Y=+7.0m)
  const yamanoteTrain = createTrain(11, '#80c342', 'z', steelMat, darkMetalMat, trainGlassMat, headlightMat);
  yamanoteTrain.position.set(145, CITY_BOUNDS.yamanoteRailY, -120);
  surfaceGroup.add(yamanoteTrain);

  // 10-car Canary-Yellow Chuo-Sobu E231-0 (E-W at Z=-27.5, Y=+16.0m)
  const chuoSobuTrain = createTrain(10, '#ffd400', 'x', steelMat, darkMetalMat, trainGlassMat, headlightMat);
  chuoSobuTrain.position.set(-40, CITY_BOUNDS.chuoSobuRailY, -27.5);
  surfaceGroup.add(chuoSobuTrain);

  // =========================================================================
  // 7. ICONIC HERO LANDMARKS (Composite Multi-Part Architecture)
  // =========================================================================

  // 7A. Completed 2010 8F Akihabara Radio Kaikan Blueprint (X[+16,+64], Z[+24,+72], H = 38.0m + +46.0m Mast + FG204)
  const rkGroup = new THREE.Group();
  const rkMat = new THREE.MeshStandardMaterial({
    map: tex.radioKaikanMap,
    emissive: '#ffe8b8',
    emissiveMap: tex.radioKaikanEmissive,
    emissiveIntensity: 0.72,
    roughness: 0.54,
    metalness: 0.1,
  });
  windowMaterials.push({ mat: rkMat, base: 0.72 });

  const rkBluePilasterMat = new THREE.MeshStandardMaterial({ color: '#214780', roughness: 0.62, metalness: 0.12 });
  const rkYellowTrimMat = new THREE.MeshStandardMaterial({ color: '#dfb524', roughness: 0.6, metalness: 0.1 });

  // 1F Ground-Floor Recessed Entrance Base (0.0m..+4.2m — Blueprint Fig 1.0 & 3.0!)
  const rkGroundCore = new THREE.Mesh(new THREE.BoxGeometry(45.2, 4.2, 45.2), darkConcreteMat);
  rkGroundCore.position.set(40, 2.1, 48);
  rkGroundCore.castShadow = true;
  rkGroundCore.receiveShadow = true;
  rkGroup.add(rkGroundCore);

  // Structural 1F perimeter concrete pilasters + warm recessed glass entrance bays on South & West faces
  const rkLobbyGlassMat = new THREE.MeshStandardMaterial({
    color: '#ffeec6',
    emissive: '#ffcf7a',
    emissiveIntensity: 0.72,
    roughness: 0.22,
    metalness: 0.2,
  });
  windowMaterials.push({ mat: rkLobbyGlassMat, base: 0.72 });
  for (let bx = 20; bx <= 60; bx += 8) {
    const colS = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.2, 1.35), concreteMat);
    colS.position.set(bx, 2.1, 71.35);
    rkGroup.add(colS);
    if (bx < 60) {
      const bayGlass = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.45, 0.24), rkLobbyGlassMat);
      bayGlass.position.set(bx + 4, 1.75, 70.85);
      rkGroup.add(bayGlass);
      // Aluminum double sliding door center mullion
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.45, 0.3), darkMetalMat);
      mullion.position.set(bx + 4, 1.75, 70.92);
      rkGroup.add(mullion);
    }
  }
  for (let bz = 28; bz <= 68; bz += 8) {
    const colW = new THREE.Mesh(new THREE.BoxGeometry(1.35, 4.2, 1.15), concreteMat);
    colW.position.set(16.65, 2.1, bz);
    rkGroup.add(colW);
  }

  // Main 2F..7F Shell (+4.2m..+27.80m — cleanly below 8F HallwaySet floor slab at Y=27.84..28.00m!)
  const rkLower = new THREE.Mesh(new THREE.BoxGeometry(48, 23.6, 48), rkMat);
  rkLower.position.set(40, 4.2 + 11.8, 48);
  rkLower.castShadow = true;
  rkLower.receiveShadow = true;
  rkGroup.add(rkLower);

  // 3D Architectural Floor Datum Spandrel Ledges — hollow 4-edge exterior facade trim so ZERO slab cuts through 8F HallwaySet!
  for (const fy of [4.2, 7.6, 11.0, 14.4, 17.8, 21.2, 24.6, 28.0, 31.1, 38.0]) {
    const ledgeMat = fy >= 28.0 ? rkYellowTrimMat : darkConcreteMat;
    const ledgeN = new THREE.Mesh(new THREE.BoxGeometry(48.55, 0.34, 0.55), ledgeMat);
    ledgeN.position.set(40, fy, 24.0);
    const ledgeS = new THREE.Mesh(new THREE.BoxGeometry(48.55, 0.34, 0.55), ledgeMat);
    ledgeS.position.set(40, fy, 72.0);
    const ledgeW = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 48.0), ledgeMat);
    ledgeW.position.set(16.0, fy, 48);
    const ledgeE = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 48.0), ledgeMat);
    ledgeE.position.set(64.0, fy, 48);
    rkGroup.add(ledgeN, ledgeS, ledgeW, ledgeE);
  }

  // Iconic Blue Corner Structural Pilasters (full height 0..38m)
  for (const [cx, cz] of [
    [16.3, 24.3],
    [63.7, 24.3],
    [16.3, 71.7],
    [63.7, 71.7],
  ]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(2.6, 38.0, 2.6), rkBluePilasterMat);
    pil.position.set(cx, 19.0, cz);
    rkGroup.add(pil);
  }

  // Upper 8F + Attic Shell (hollowed cleanly around HallwaySet at X[36.4,39.6], Y[27.84,31.26], Z[48.3,63.7]!)
  const rkUpperBack = new THREE.Mesh(new THREE.BoxGeometry(48, 10.0, 7.0), rkMat);
  rkUpperBack.position.set(40, 33.0, 68.5);
  rkUpperBack.castShadow = true;
  rkGroup.add(rkUpperBack);

  const rkUpperEast = new THREE.Mesh(new THREE.BoxGeometry(18, 10.0, 41), rkMat);
  rkUpperEast.position.set(55, 33.0, 44.5);
  rkUpperEast.castShadow = true;
  rkGroup.add(rkUpperEast);

  // Roof Deck + Impact Datum Block (+31.30m..+38.0m — cleanly above HallwaySet ceiling slab!)
  const rkUpperRoof = new THREE.Mesh(
    new THREE.BoxGeometry(48, 6.7, 48),
    new THREE.MeshStandardMaterial({ color: '#d8b42c', roughness: 0.65 }),
  );
  rkUpperRoof.position.set(40, 34.65, 48);
  rkUpperRoof.castShadow = true;
  rkGroup.add(rkUpperRoof);

  // Cutaway exterior curtain walls at 8F West/North facing Chuo-dori & Hallway
  const rkCutawayWest = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 34), rkMat);
  rkCutawayWest.position.set(16.7, 29.55, 41);
  rkGroup.add(rkCutawayWest);
  radioKaikanCutawayWalls.push(rkCutawayWest);

  const rkCutawayNorth = new THREE.Mesh(new THREE.BoxGeometry(30, 3.2, 1.4), rkMat);
  rkCutawayNorth.position.set(31, 29.55, 24.7);
  rkGroup.add(rkCutawayNorth);
  radioKaikanCutawayWalls.push(rkCutawayNorth);

  // Blueprint Fig 1.0: Highlighted Level 8F Interior Cutaway Window Band (+28.0m..+31.1m) on South Front Elevation
  const rk8fCutGlowMat = new THREE.MeshStandardMaterial({
    color: '#ffd998',
    emissive: '#ffaa44',
    emissiveIntensity: 0.68,
    roughness: 0.34,
  });
  windowMaterials.push({ mat: rk8fCutGlowMat, base: 0.68 });
  const rk8fBandS = new THREE.Mesh(new THREE.BoxGeometry(43.2, 2.75, 0.32), rk8fCutGlowMat);
  rk8fBandS.position.set(40, 29.55, 72.12);
  rkGroup.add(rk8fBandS);
  // Interior 8F corridor columns & bulkhead silhouettes across the 8F cutaway ribbon
  for (let cx = 21; cx <= 59; cx += 5.4) {
    const col8 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.8, 0.55), darkConcreteMat);
    col8.position.set(cx, 29.55, 72.22);
    rkGroup.add(col8);
  }

  // 8F Structural Damage Zone Breach Cavity directly under FG204 impact (Fig 1.0 orange-lit fracture zone!)
  const breachGlowMat = new THREE.MeshStandardMaterial({
    color: '#ff9c42',
    emissive: '#ff6e1c',
    emissiveIntensity: 1.05,
    roughness: 0.45,
  });
  neonMaterials.push({ mat: breachGlowMat, base: 1.05 });
  const breachCavity = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.8, 1.4), breachGlowMat);
  breachCavity.position.set(47.2, 29.8, 71.75);
  rkGroup.add(breachCavity);
  for (let i = 0; i < 6; i++) {
    const dmgBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 0.35), darkMetalMat);
    dmgBeam.position.set(43.8 + i * 1.35, 30.2, 72.35);
    dmgBeam.rotation.z = (i % 2 === 0 ? 1 : -1) * (0.28 + i * 0.06);
    rkGroup.add(dmgBeam);
  }

  // Radial Structural Blast Fracture Decal on South Facade around FG204 impact zone!
  const rkFractureMat = new THREE.MeshBasicMaterial({
    map: tex.rkFractureDecal,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const rkFractureS = new THREE.Mesh(new THREE.PlaneGeometry(21, 21), rkFractureMat);
  rkFractureS.position.set(47.2, 31.2, 72.46);
  rkFractureS.userData.noInk = true;
  rkGroup.add(rkFractureS);

  // Blueprint Fig 1.0: 2F Iconic Tenant Marquee Band (K-BOOKS · VS VOLKS · HOBBY STATION · CARD KING) at +4.2m..+7.6m
  const rkTenantMat = new THREE.MeshStandardMaterial({
    map: tex.rkTenantBand,
    emissive: '#ffffff',
    emissiveMap: tex.rkTenantBand,
    emissiveIntensity: 0.74,
    roughness: 0.34,
  });
  neonMaterials.push({ mat: rkTenantMat, base: 0.74 });
  // South Front Elevation 2F Tenant Band (right of vertical 秋葉原ラジオ会館 sign!)
  const rkTenantS = new THREE.Mesh(new THREE.BoxGeometry(33.5, 3.1, 0.48), rkTenantMat);
  rkTenantS.position.set(44.2, 5.95, 72.35);
  rkGroup.add(rkTenantS);
  // Chuo-dori West Elevation 2F Tenant Band
  const rkTenantW = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.1, 33.5), rkTenantMat);
  rkTenantW.position.set(15.65, 5.95, 44.5);
  rkGroup.add(rkTenantW);

  // Blueprint Fig 1.0: Iconic Full-Height Vertical Teal Signboard (秋葉原ラジオ会館, 2F..7F, +4.2m..+28.0m)
  const rkVertMat = new THREE.MeshStandardMaterial({
    map: tex.rkVerticalSign,
    emissive: '#ffffff',
    emissiveMap: tex.rkVerticalSign,
    emissiveIntensity: 0.78,
    roughness: 0.28,
  });
  neonMaterials.push({ mat: rkVertMat, base: 0.78 });
  // South Front Elevation vertical teal sign (front-left column, matching Fig 1.0!)
  const rkVertS = new THREE.Mesh(new THREE.BoxGeometry(4.5, 23.4, 0.75), rkVertMat);
  rkVertS.position.set(22.6, 16.0, 72.52);
  rkGroup.add(rkVertS);
  // Chuo-dori West Elevation vertical teal sign (south-west bay facing Chuo-dori, spaced cleanly off corner pilaster!)
  const rkVertW = new THREE.Mesh(new THREE.BoxGeometry(0.75, 23.4, 4.5), rkVertMat);
  rkVertW.position.set(15.48, 16.0, 63.5);
  rkGroup.add(rkVertW);

  // Iconic Yellow/Red Rooftop Marquee (ラジオ会館) on West, South & North upper parapet faces
  const rkMarqueeMat = new THREE.MeshStandardMaterial({
    map: tex.rkMarquee,
    emissive: '#f0b83a',
    emissiveMap: tex.rkMarquee,
    emissiveIntensity: 0.72,
    roughness: 0.36,
  });
  neonMaterials.push({ mat: rkMarqueeMat, base: 0.72 });
  const rkSignW = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6.4, 26), rkMarqueeMat);
  rkSignW.position.set(15.55, 34.6, 46);
  rkGroup.add(rkSignW);
  const rkSignS = new THREE.Mesh(new THREE.BoxGeometry(20, 6.4, 0.8), rkMarqueeMat);
  rkSignS.position.set(28.5, 34.6, 72.5);
  rkGroup.add(rkSignS);
  const rkSignN = new THREE.Mesh(new THREE.BoxGeometry(26, 6.4, 0.8), rkMarqueeMat);
  rkSignN.position.set(46, 34.6, 23.5);
  rkGroup.add(rkSignN);

  // Ground-floor crimson retail canopy awning (+4.2m)
  const rkAwning = new THREE.Mesh(
    new THREE.BoxGeometry(49.6, 0.72, 49.6),
    new THREE.MeshStandardMaterial({ color: '#c42228', roughness: 0.55 }),
  );
  rkAwning.position.set(40, 4.28, 48);
  rkGroup.add(rkAwning);

  // =========================================================================
  // 7A-2. ROOFTOP DECK (+38.0m), PENTHOUSE, HVAC & +46.0m STEEL LATTICE MAST (Fig 1.0!)
  // =========================================================================
  // Roof parapet cap & perimeter safety guardrail
  const rkRoofCap = new THREE.Mesh(new THREE.BoxGeometry(47.2, 0.35, 47.2), darkConcreteMat);
  rkRoofCap.position.set(40, 38.05, 48);
  rkGroup.add(rkRoofCap);

  // Left-side Rooftop Elevator/Stair Mechanical Penthouse (X=23.5, Y=38.0..41.2, Z=61.5 — matches Fig 1.0 left!)
  const rkPenthouse = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.2, 9.5), darkConcreteMat);
  rkPenthouse.position.set(23.5, 39.6, 61.5);
  rkPenthouse.castShadow = true;
  rkGroup.add(rkPenthouse);
  const rkPentTrim = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.32, 9.9), concreteMat);
  rkPentTrim.position.set(23.5, 41.25, 61.5);
  rkGroup.add(rkPentTrim);

  // Center Rooftop HVAC Chillers, Cooling Units & Water Tank (X=32..42, Y=38.0..40.6 — matches Fig 1.0!)
  const rkHvac1 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 4.6), concreteMat);
  rkHvac1.position.set(34.5, 39.2, 62.5);
  rkGroup.add(rkHvac1);
  const rkHvac2 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.75, 3.8), steelMat);
  rkHvac2.position.set(39.8, 39.0, 56.5);
  rkGroup.add(rkHvac2);
  const rkWaterTank = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 2.8, 14), steelMat);
  rkWaterTank.position.set(29.5, 39.5, 51.0);
  rkGroup.add(rkWaterTank);
  const rkDuct = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.72, 0.85), steelMat);
  rkDuct.position.set(33.2, 38.6, 59.0);
  rkGroup.add(rkDuct);

  // +46.0m STEEL LATTICE ANTENNA MAST atop Left Penthouse (Y = +41.2m to +48.8m — Blueprint Fig 1.0!)
  const rkMastGroup = new THREE.Group();
  rkMastGroup.position.set(23.5, 41.2, 62.2);
  const mastH = 6.4;
  const botR = 1.58;
  const topR = 0.48;
  const cornerSigns: Array<[number, number]> = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  // 4 Tapered Steel Corner Legs
  for (const [sx, sz] of cornerSigns) {
    const p0 = new THREE.Vector3(sx * botR, 0, sz * botR);
    const p1 = new THREE.Vector3(sx * topR, mastH, sz * topR);
    const dir = p1.clone().sub(p0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, dir.length(), 6), steelMat);
    leg.position.copy(p0).add(p1).multiplyScalar(0.5);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    rkMastGroup.add(leg);
  }
  // 4 Horizontal Lattice Tier Rings + Diagonal Cross-Bracing
  const tiers = 4;
  for (let t = 0; t < tiers; t++) {
    const f0 = t / tiers;
    const f1 = (t + 1) / tiers;
    const y0 = f0 * mastH;
    const y1 = f1 * mastH;
    const r0 = THREE.MathUtils.lerp(botR, topR, f0);
    const r1 = THREE.MathUtils.lerp(botR, topR, f1);
    // Horizontal ring at y1
    for (let c = 0; c < 4; c++) {
      const a = cornerSigns[c];
      const b = cornerSigns[(c + 1) % 4];
      const v0 = new THREE.Vector3(a[0] * r1, y1, a[1] * r1);
      const v1 = new THREE.Vector3(b[0] * r1, y1, b[1] * r1);
      const dH = v1.clone().sub(v0);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, dH.length(), 5), steelMat);
      bar.position.copy(v0).add(v1).multiplyScalar(0.5);
      bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dH.normalize());
      rkMastGroup.add(bar);

      // Diagonal X-brace strut per face
      const dStart = new THREE.Vector3(a[0] * r0, y0, a[1] * r0);
      const dEnd = new THREE.Vector3(b[0] * r1, y1, b[1] * r1);
      const dDiag = dEnd.clone().sub(dStart);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, dDiag.length(), 5), darkMetalMat);
      strut.position.copy(dStart).add(dEnd).multiplyScalar(0.5);
      strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dDiag.normalize());
      rkMastGroup.add(strut);
    }
  }
  // Twin Microwave Transceiver Drums & Upper Dipole Needle Spire
  for (const side of [-1, 1]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.78, 10), whiteSteelMat);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(side * 0.85, mastH - 1.15, 0);
    rkMastGroup.add(drum);
  }
  const mastNeedle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 2.6, 6), steelMat);
  mastNeedle.position.set(0, mastH + 1.3, 0);
  rkMastGroup.add(mastNeedle);

  // Blinking Red Aviation Obstruction Beacon at +46.0m+ mast crown
  const rkBeaconMat = new THREE.MeshStandardMaterial({
    color: '#ff2828',
    emissive: '#ff1e1e',
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });
  const rkBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), rkBeaconMat);
  rkBeacon.position.set(0, mastH + 2.68, 0);
  rkBeacon.userData.noInk = true;
  rkMastGroup.add(rkBeacon);
  rkGroup.add(rkMastGroup);

  // Crashed FG204 Time Machine embedded diagonally into the upper-right roof parapet (+35m..+38m breach!)
  const fg204 = createCrashedFG204(steelMat, darkMetalMat, tex.rkSolarPanel);
  fg204.group.scale.setScalar(1.42);
  fg204.group.position.set(47.2, 35.4, 69.0);
  fg204.group.rotation.set(0.42, 0.38, -0.52);
  rkGroup.add(fg204.group);

  // WWIII Damaged Radio Kaikan overlay (scorched debris & glowing embers)
  const rkWwiiiDamage = new THREE.Group();
  rkWwiiiDamage.visible = false;
  const charMat = new THREE.MeshStandardMaterial({ color: '#1b1716', roughness: 0.96 });
  const scorch = new THREE.Mesh(new THREE.BoxGeometry(16, 18, 16), charMat);
  scorch.position.set(46, 30, 68);
  scorch.rotation.set(0.12, 0.25, -0.15);
  rkWwiiiDamage.add(scorch);
  const rkEmber = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 8), fireEmberMat);
  rkEmber.position.set(45, 34, 71);
  rkEmber.userData.noInk = true;
  rkWwiiiDamage.add(rkEmber);
  rkGroup.add(rkWwiiiDamage);

  surfaceGroup.add(rkGroup);

  // 7B. Akihabara UDX (99.5m Glass Skyscraper) + 2F Akiba Bridge Deck (Y=+6.0m)
  const udxMat = new THREE.MeshStandardMaterial({
    map: tex.udxMap,
    emissive: '#dbeaff',
    emissiveMap: tex.udxEmissive,
    emissiveIntensity: 0.85,
    roughness: 0.26,
    metalness: 0.55,
  });
  windowMaterials.push({ mat: udxMat, base: 0.85 });
  const udxPodium = new THREE.Mesh(new THREE.BoxGeometry(84, 24, 110), udxMat);
  udxPodium.position.set(84, 12, -235);
  udxPodium.castShadow = true;
  udxPodium.receiveShadow = true;
  surfaceGroup.add(udxPodium);
  const udxTower = new THREE.Mesh(new THREE.BoxGeometry(72, 75.5, 92), udxMat);
  udxTower.position.set(84, 24 + 37.75, -235);
  udxTower.castShadow = true;
  surfaceGroup.add(udxTower);
  const udxCrown = new THREE.Mesh(new THREE.BoxGeometry(74, 3.2, 94), darkMetalMat);
  udxCrown.position.set(84, 99.5, -235);
  surfaceGroup.add(udxCrown);
  for (const mx of [62, 106]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.7, 16, 8), steelMat);
    mast.position.set(mx, 108, -235);
    surfaceGroup.add(mast);
  }
  const udxScreenMat = new THREE.MeshStandardMaterial({
    map: tex.udxScreen,
    emissive: '#ffffff',
    emissiveMap: tex.udxScreen,
    emissiveIntensity: 0.88,
    roughness: 0.22,
  });
  neonMaterials.push({ mat: udxScreenMat, base: 0.88 });
  const udxScreen = new THREE.Mesh(new THREE.BoxGeometry(34, 16, 0.9), udxScreenMat);
  udxScreen.position.set(78, 22, -179.4);
  surfaceGroup.add(udxScreen);

  // 2F Akiba Bridge elevated pedestrian deck (Z[-162,-62], Y=+6.0m)
  const akibaDeck = new THREE.Mesh(new THREE.BoxGeometry(16, 1.1, 104), concreteMat);
  akibaDeck.position.set(121, 5.6, -112);
  akibaDeck.castShadow = true;
  surfaceGroup.add(akibaDeck);
  const deckRoof = new THREE.Mesh(new THREE.BoxGeometry(14, 0.45, 100), steelMat);
  deckRoof.position.set(121, 9.4, -112);
  surfaceGroup.add(deckRoof);
  for (let dz = -156; dz <= -68; dz += 22) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 5.6, 10), darkMetalMat);
    col.position.set(121, 2.8, dz);
    surfaceGroup.add(col);
  }

  // 7C. 2x Crimson SEGA / GiGO Arcade Towers (West side of Chuo-dori)
  const segaMat = new THREE.MeshStandardMaterial({
    map: tex.segaMap,
    emissive: '#ffffff',
    emissiveMap: tex.segaEmissive,
    emissiveIntensity: 0.78,
    roughness: 0.42,
    metalness: 0.14,
  });
  neonMaterials.push({ mat: segaMat, base: 0.78 });

  const addSegaTower = (xMin: number, xMax: number, zMin: number, zMax: number, h: number) => {
    const w = xMax - xMin;
    const d = zMax - zMin;
    const cx = (xMin + xMax) * 0.5;
    const cz = (zMin + zMax) * 0.5;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), segaMat);
    body.position.set(cx, h * 0.5, cz);
    body.castShadow = true;
    body.receiveShadow = true;
    surfaceGroup.add(body);
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.84, 5.2, d * 0.78),
      new THREE.MeshStandardMaterial({
        color: '#d81e28',
        emissive: '#e6222c',
        emissiveIntensity: 0.72,
        roughness: 0.35,
      })
    );
    crown.position.set(cx, h + 2.6, cz);
    surfaceGroup.add(crown);
  };
  addSegaTower(-48, -16, 28, 62, 34);
  addSegaTower(-48, -16, -130, -96, 36);

  // 7D. Sofmap, Don Quijote, Gamers, Mandarake, Yodobashi Akiba
  const sofmapMat = new THREE.MeshStandardMaterial({
    map: tex.sofmapMap,
    emissive: '#ffffff',
    emissiveMap: tex.sofmapEmissive,
    emissiveIntensity: 0.78,
    roughness: 0.44,
  });
  neonMaterials.push({ mat: sofmapMat, base: 0.78 });
  const sofmap = new THREE.Mesh(new THREE.BoxGeometry(32, 32, 40), sofmapMat);
  sofmap.position.set(-32, 16, -226);
  sofmap.castShadow = true;
  surfaceGroup.add(sofmap);

  const donki = new THREE.Mesh(new THREE.BoxGeometry(32, 30, 18), new THREE.MeshStandardMaterial({
    map: tex.officeMaps[0],
    emissive: '#ffd86b',
    emissiveMap: tex.officeEmissives[0],
    emissiveIntensity: 0.72,
    color: '#2b5ca8',
    roughness: 0.5,
  }));
  donki.position.set(-32, 15, -187);
  donki.castShadow = true;
  surfaceGroup.add(donki);

  const gamers = new THREE.Mesh(new THREE.BoxGeometry(24, 24, 24), new THREE.MeshStandardMaterial({
    map: tex.officeMaps[1],
    emissive: '#7effb0',
    emissiveMap: tex.officeEmissives[1],
    emissiveIntensity: 0.68,
    color: '#2d7a4c',
    roughness: 0.48,
  }));
  gamers.position.set(80, 12, -2);
  gamers.castShadow = true;
  surfaceGroup.add(gamers);

  const mandarake = new THREE.Mesh(new THREE.BoxGeometry(18, 28, 28), new THREE.MeshStandardMaterial({
    map: tex.officeMaps[2],
    emissive: '#ff5268',
    emissiveMap: tex.officeEmissives[2],
    emissiveIntensity: 0.68,
    color: '#22202a',
    roughness: 0.46,
  }));
  mandarake.position.set(-95, 14, -140);
  mandarake.castShadow = true;
  surfaceGroup.add(mandarake);

  const yodoMat = new THREE.MeshStandardMaterial({
    map: tex.yodobashiMap,
    emissive: '#ffffff',
    emissiveMap: tex.yodobashiEmissive,
    emissiveIntensity: 0.76,
    roughness: 0.44,
  });
  windowMaterials.push({ mat: yodoMat, base: 0.76 });
  const yodobashi = new THREE.Mesh(new THREE.BoxGeometry(120, 48, 180), yodoMat);
  yodobashi.position.set(248, 24, -30);
  yodobashi.castShadow = true;
  yodobashi.receiveShadow = true;
  surfaceGroup.add(yodobashi);

  // 7E. BRAUN BUILDING EXTERIOR SHELL (X[-112,-88], Z[-284,-264], wraps 1F Workshop + 2F Lab cleanly!)
  // Lab interior occupies X[-105.4, -94.9], Y[3.08, 5.82], Z[-277.2, -270.38]
  // Keep -X window opening CLEAR (X=-105.4, Y=3.8..5.6, Z=-276..-272) so Lab sees Junk St / Horin Park!
  // Put +Z facade wall into braunCutawayWalls so CrossSectionSet peels cleanly away!
  const braunWallMat = new THREE.MeshStandardMaterial({ map: tex.braunWall, roughness: 0.84 });
  const braunRoofMat = new THREE.MeshStandardMaterial({ color: '#424a52', roughness: 0.68, metalness: 0.35 });
  const braunShell = new THREE.Group();
  const [bx, , bz] = WORLD_ANCHORS.braun1F; // (-102, 0, -274)

  // Rear North exterior wall (Z = -277.5)
  const bNorth = new THREE.Mesh(new THREE.BoxGeometry(11.4, 7.2, 0.36), braunWallMat);
  bNorth.position.set(bx + 1.85, 3.6, bz - 3.45);
  bNorth.castShadow = true;
  braunShell.add(bNorth);

  // East exterior wall (X = -94.7)
  const bEast = new THREE.Mesh(new THREE.BoxGeometry(0.36, 7.2, 7.2), braunWallMat);
  bEast.position.set(bx + 7.35, 3.6, bz + 0.15);
  bEast.castShadow = true;
  braunShell.add(bEast);

  // West exterior wall (X = -105.6) split around 2F daylight window opening (Z ∈ [-275.8,-272.2], Y ∈ [3.8,5.6])
  const bWest1F = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.85, 7.2), braunWallMat);
  bWest1F.position.set(bx - 3.65, 1.925, bz + 0.15);
  braunShell.add(bWest1F);
  const bWestTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.65, 7.2), braunWallMat);
  bWestTop.position.set(bx - 3.65, 6.4, bz + 0.15);
  braunShell.add(bWestTop);
  const bWestNorthPier = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.8, 1.8), braunWallMat);
  bWestNorthPier.position.set(bx - 3.65, 4.75, bz - 2.65);
  braunShell.add(bWestNorthPier);
  const bWestSouthPier = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.8, 1.9), braunWallMat);
  bWestSouthPier.position.set(bx - 3.65, 4.75, bz + 2.8);
  braunShell.add(bWestSouthPier);

  // Roof + Attic / Parapet up to Y = +9.5m
  const bRoof = new THREE.Mesh(new THREE.BoxGeometry(11.8, 2.2, 7.6), braunRoofMat);
  bRoof.position.set(bx + 1.85, 8.3, bz + 0.15);
  bRoof.castShadow = true;
  braunShell.add(bRoof);
  // Rooftop water tank & AC units
  const waterTank = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.5, 12), steelMat);
  waterTank.position.set(bx + 5.2, 10.1, bz - 1.5);
  braunShell.add(waterTank);

  // Front +Z Braun Building Facade + Iconic Green Awning + Sign (in braunCutawayWalls!)
  const bFrontGroup = new THREE.Group();
  const bFrontWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 7.2, 0.36), braunWallMat);
  bFrontWall.position.set(bx + 1.85, 3.6, bz + 3.85);
  bFrontWall.castShadow = true;
  bFrontGroup.add(bFrontWall);

  const bAwning = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.9, 1.4),
    new THREE.MeshStandardMaterial({ map: tex.braunAwning, roughness: 0.58 }),
  );
  bAwning.position.set(bx + 1.85, 2.95, bz + 4.55);
  bFrontGroup.add(bAwning);
  braunShell.add(bFrontGroup);
  braunCutawayWalls.push(bFrontGroup);

  // External steel staircase climbing to 2F Future Gadget Lab landing
  const stairs = new THREE.Group();
  const stairStringer = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.2, 5.2), darkMetalMat);
  stairStringer.position.set(bx + 8.3, 1.6, bz + 1.6);
  stairStringer.rotation.x = -0.58;
  stairs.add(stairStringer);
  const landing2F = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 2.2), darkMetalMat);
  landing2F.position.set(bx + 8.3, 3.05, bz - 1.6);
  stairs.add(landing2F);
  braunShell.add(stairs);

  surfaceGroup.add(braunShell);

  // Authentic neighbor electronics building across narrow west alley from Lab -X window (seen from Lab!)
  const neighborMat = new THREE.MeshStandardMaterial({
    map: tex.officeMaps[1],
    emissive: '#ffffff',
    emissiveMap: tex.officeEmissives[1],
    emissiveIntensity: 0.72,
    roughness: 0.76,
  });
  windowMaterials.push({ mat: neighborMat, base: 0.72 });
  const westNeighbor = new THREE.Mesh(new THREE.BoxGeometry(15, 11.5, 22), neighborMat);
  westNeighbor.position.set(-124, 5.75, -274);
  westNeighbor.castShadow = true;
  westNeighbor.receiveShadow = true;
  surfaceGroup.add(westNeighbor);

  // 7F. Horin Park (X[-142,-108], Z[-252,-214]) — visible outside Lab's -X window!
  const parkSlab = new THREE.Mesh(
    new THREE.BoxGeometry(34, 0.18, 38),
    new THREE.MeshStandardMaterial({ color: '#8f846e', roughness: 0.92 }),
  );
  parkSlab.position.set(-125, 0.09, -233);
  parkSlab.receiveShadow = true;
  surfaceGroup.add(parkSlab);
  const parkLawn = new THREE.Mesh(
    new THREE.BoxGeometry(26, 0.22, 30),
    new THREE.MeshStandardMaterial({ color: '#4d7643', roughness: 0.94 }),
  );
  parkLawn.position.set(-125, 0.11, -233);
  parkLawn.receiveShadow = true;
  surfaceGroup.add(parkLawn);
  // Horin Park composite swing set, benches, vintage clock tower, drinking fountain & globe lamps are built in cityPremiumDetails.ts

  // 7G. MayQueen+Nyan2 Maid Cafe (X[-142,-118], Z[-392,-372], H = 16m)
  const mqBody = new THREE.Mesh(
    new THREE.BoxGeometry(24, 16, 20),
    new THREE.MeshStandardMaterial({ map: tex.officeMaps[3], emissive: '#ffbfd8', emissiveMap: tex.officeEmissives[3], emissiveIntensity: 0.85, roughness: 0.65 }),
  );
  mqBody.position.set(-130, 8, -382);
  mqBody.castShadow = true;
  surfaceGroup.add(mqBody);
  const mqSignMat = new THREE.MeshStandardMaterial({
    map: tex.mayQueenSign,
    emissive: '#ff96c8',
    emissiveMap: tex.mayQueenSign,
    emissiveIntensity: 0.92,
    roughness: 0.3,
  });
  neonMaterials.push({ mat: mqSignMat, base: 0.92 });
  const mqSign = new THREE.Mesh(new THREE.BoxGeometry(12, 3.6, 0.6), mqSignMat);
  mqSign.position.set(-130, 6.4, -371.6);
  surfaceGroup.add(mqSign);

  // 7H. IBN 5100 Coin Lockers Arcade (X[+128,+148], Z[+74,+86], H = 4.8m)
  const lockerRoof = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, 12), darkConcreteMat);
  lockerRoof.position.set(138, 4.55, 80);
  surfaceGroup.add(lockerRoof);
  const lockerBank = new THREE.Mesh(
    new THREE.BoxGeometry(16, 3.4, 1.8),
    new THREE.MeshStandardMaterial({ map: tex.coinLockerMap, roughness: 0.45, metalness: 0.35 }),
  );
  lockerBank.position.set(138, 1.7, 75.2);
  surfaceGroup.add(lockerBank);

  // 7I. Hibiya Subway Street Stairwell Kiosk (X[+176,+192], Z[+88,+104])
  const kioskGroup = new THREE.Group();
  const kioskCanopy = new THREE.Mesh(new THREE.BoxGeometry(15, 0.5, 15), steelMat);
  kioskCanopy.position.set(184, 3.9, 96);
  kioskGroup.add(kioskCanopy);
  for (const [kx, kz] of [
    [177, 89],
    [191, 89],
    [177, 103],
    [191, 103],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.9, 8), darkMetalMat);
    post.position.set(kx, 1.95, kz);
    kioskGroup.add(post);
  }
  const kioskSignMat = new THREE.MeshStandardMaterial({
    map: tex.subwaySign,
    emissive: '#ffffff',
    emissiveMap: tex.subwaySign,
    emissiveIntensity: 0.9,
    roughness: 0.28,
  });
  neonMaterials.push({ mat: kioskSignMat, base: 0.9 });
  const kioskSign = new THREE.Mesh(new THREE.BoxGeometry(13.5, 1.4, 0.45), kioskSignMat);
  kioskSign.position.set(184, 3.3, 88.6);
  kioskGroup.add(kioskSign);
  // Dark stairwell shaft descending toward underground Hibiya platform (Y=-12m)
  const shaftHole = new THREE.Mesh(new THREE.BoxGeometry(11, 11.8, 11), new THREE.MeshStandardMaterial({ color: '#131820', roughness: 0.9, side: THREE.BackSide }));
  shaftHole.position.set(184, -5.9, 96);
  kioskGroup.add(shaftHole);
  surfaceGroup.add(kioskGroup);

  // =========================================================================
  // 8. DENSE COLLISION-FREE CHUO-DORI & DISTRICT FILLER CITY BLOCKS (1.2km)
  // =========================================================================
  const exclusions: ExclusionRect[] = [
    // Roads & Rail Corridors
    { xMin: -17, xMax: 17, zMin: -610, zMax: 610 }, // Chuo-dori
    { xMin: -87, xMax: -71, zMin: -425, zMax: 65 }, // Junk Street
    { xMin: -161, xMax: -145, zMin: -425, zMax: 196 }, // Tashiro-dori
    { xMin: 127, xMax: 191, zMin: -610, zMax: 202 }, // Yamanote + East Station Blvd
    { xMin: -610, xMax: 610, zMin: -454, zMax: -416 }, // Kuramaebashi-dori
    { xMin: -610, xMax: 130, zMin: -179, zMax: -159 }, // Mid Cross-Street
    { xMin: 12, xMax: 130, zMin: 11, zMax: 23 }, // SERN Alley
    { xMin: -610, xMax: 610, zMin: -45, zMax: -17 }, // Chuo-Sobu Viaduct
    { xMin: -610, xMax: 610, zMin: 194, zMax: 257 }, // Kanda River + Yanagihara-dori
    // Hero Landmarks & Plazas
    { xMin: -136, xMax: -85, zMin: -288, zMax: -260 }, // Braun Bldg + west neighbor
    { xMin: -145, xMax: -105, zMin: -255, zMax: -211 }, // Horin Park
    { xMin: -145, xMax: -115, zMin: -395, zMax: -369 }, // MayQueen+Nyan2
    { xMin: 14, xMax: 67, zMin: 21, zMax: 158 }, // Radio Kaikan + South Forecourt Plaza
    { xMin: 65, xMax: 131, zMin: 21, zMax: 89 }, // Electric Town Plaza + Lockers
    { xMin: 39, xMax: 131, zMin: -293, zMax: -177 }, // UDX
    { xMin: 109, xMax: 133, zMin: -165, zMax: -59 }, // Akiba Bridge
    { xMin: -51, xMax: -13, zMin: 25, zMax: 65 }, // SEGA South
    { xMin: -51, xMax: -13, zMin: -133, zMax: -93 }, // SEGA North
    { xMin: -51, xMax: -13, zMin: -249, zMax: -203 }, // Sofmap
    { xMin: -51, xMax: -13, zMin: -199, zMax: -175 }, // Don Quijote
    { xMin: -107, xMax: -83, zMin: -157, zMax: -123 }, // Mandarake
    { xMin: 65, xMax: 95, zMin: -17, zMax: 13 }, // Gamers
    { xMin: 185, xMax: 312, zMin: -123, zMax: 63 }, // Yodobashi Akiba
    { xMin: 14, xMax: 129, zMin: 165, zMax: 199 }, // mAAch ecute
    { xMin: 173, xMax: 195, zMin: 85, zMax: 107 }, // Subway Kiosk
    { xMin: 180, xMax: 238, zMin: 254, zMax: 308 }, // Yanabayashi Shrine sunken plot
    { xMin: -35, xMax: 35, zMin: -96, zMax: 16 }, // AkihabaraSet foreground canyon clearway
  ];

  const overlapsExclusion = (xMin: number, xMax: number, zMin: number, zMax: number) => {
    for (const r of exclusions) {
      if (xMin < r.xMax && xMax > r.xMin && zMin < r.zMax && zMax > r.zMin) return true;
    }
    return false;
  };

  // Batch district buildings into 4 InstancedMesh facade variants!
  const officeMats = tex.officeMaps.map((map, idx) => {
    const m = new THREE.MeshStandardMaterial({
      map,
      emissive: '#ffffff',
      emissiveMap: tex.officeEmissives[idx],
      emissiveIntensity: 0.74,
      roughness: 0.62,
      metalness: 0.14,
    });
    windowMaterials.push({ mat: m, base: 0.74 });
    return m;
  });

  const blockLists: Array<Array<{ x: number; z: number; w: number; h: number; d: number }>> = [[], [], [], []];
  const bladePlacements: Array<{ x: number; y: number; z: number; h: number; signIdx: number; side: number }> = [];

  let seed = 1048596;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed & 0xffff) / 0xffff;
  };

  // Dense grid across 1.2km x 1.2km walkable core
  for (let gx = -540; gx <= 540; gx += 34) {
    for (let gz = -540; gz <= 540; gz += 34) {
      const w = 22 + rand() * 8;
      const d = 22 + rand() * 8;
      const x = gx + (rand() - 0.5) * 4;
      const z = gz + (rand() - 0.5) * 4;
      if (overlapsExclusion(x - w * 0.5, x + w * 0.5, z - d * 0.5, z + d * 0.5)) continue;

      const distCenter = Math.hypot(x, z);
      const nearChuo = Math.abs(x) < 62;
      const inRiverfrontVista = Math.abs(x) < 74 && z > 72 && z < 196;
      const h = inRiverfrontVista
        ? 8 + rand() * 4.5
        : nearChuo
          ? 20 + rand() * 24
          : distCenter < 260
            ? 14 + rand() * 26
            : 12 + rand() * 34;

      const variant = Math.floor(rand() * 4);
      blockLists[variant].push({ x, z, w, h, d });

      // Protruding vertical neon blade signs along Chuo-dori walls above Y=+4.5m!
      if (nearChuo && Math.abs(x) > 16 && Math.abs(x) < 46 && z > -410 && z < 190) {
        const side = x < 0 ? 1 : -1;
        const signX = x + side * (w * 0.5 + 1.15);
        const signH = Math.min(h - 6.5, 9 + rand() * 8);
        if (signH > 4.5) {
          bladePlacements.push({
            x: signX,
            y: 5.0 + signH * 0.5 + rand() * 3.5,
            z: z + (rand() - 0.5) * (d * 0.5),
            h: signH,
            signIdx: Math.floor(rand() * tex.bladeSigns.length),
            side,
          });
        }
      }
    }
  }

  // Also add extra hero Chuo-dori vertical blade signs on SEGA, Sofmap, Radio Kaikan & mid-canyon!
  const heroBladeSpecs: Array<[number, number, number, number, number]> = [
    [-14.6, 15.5, 44, 14, 0],
    [-14.6, 16.5, -112, 15, 0],
    [-14.6, 15.0, -225, 13, 1],
    [-14.6, 13.5, -186, 12, 6],
    [14.6, 16.0, 46, 14, 7],
    [14.6, 14.0, 32, 11, 2],
    [14.6, 13.5, -112, 12, 3],
    [14.6, 15.0, -148, 13, 4],
    [-14.6, 12.5, -148, 11, 5],
  ];
  for (const [bxPos, byPos, bzPos, bh, sIdx] of heroBladeSpecs) {
    bladePlacements.push({ x: bxPos, y: byPos, z: bzPos, h: bh, signIdx: sIdx, side: bxPos < 0 ? 1 : -1 });
  }

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();
  const hvacBoxes: Array<{ x: number; y: number; z: number; w: number; h: number; d: number }> = [];

  blockLists.forEach((list, vIdx) => {
    if (list.length === 0) return;
    const im = new THREE.InstancedMesh(unitBox, officeMats[vIdx], list.length);
    im.castShadow = false;
    im.receiveShadow = true;
    list.forEach((b, i) => {
      dummy.position.set(b.x, b.h * 0.5, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);

      // Rooftop mechanical penthouse & HVAC chiller on buildings along flight corridors
      if (Math.abs(b.x) < 130 && b.z > -380 && b.z < 210) {
        hvacBoxes.push({
          x: b.x + (rand() - 0.5) * b.w * 0.35,
          y: b.h + 1.35,
          z: b.z + (rand() - 0.5) * b.d * 0.35,
          w: Math.min(7.5, b.w * 0.36),
          h: 2.7,
          d: Math.min(6.5, b.d * 0.34),
        });
      }
    });
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    surfaceGroup.add(im);
  });

  if (hvacBoxes.length > 0) {
    const hvacIM = new THREE.InstancedMesh(unitBox, darkConcreteMat, hvacBoxes.length);
    hvacBoxes.forEach((hb, i) => {
      dummy.position.set(hb.x, hb.y, hb.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(hb.w, hb.h, hb.d);
      dummy.updateMatrix();
      hvacIM.setMatrixAt(i, dummy.matrix);
    });
    hvacIM.instanceMatrix.needsUpdate = true;
    hvacIM.computeBoundingSphere();
    surfaceGroup.add(hvacIM);
  }

  // Vertical Neon Blade Signs (Tsukidashi Kanban)
  const bladeMats = tex.bladeSigns.map((map) => {
    const m = new THREE.MeshStandardMaterial({
      map,
      emissive: '#ffffff',
      emissiveMap: map,
      emissiveIntensity: 0.85,
      roughness: 0.26,
    });
    neonMaterials.push({ mat: m, base: 0.85 });
    return m;
  });
  for (const bp of bladePlacements) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, bp.h, 0.36), bladeMats[bp.signIdx]);
    mesh.position.set(bp.x, bp.y, bp.z);
    surfaceGroup.add(mesh);
  }

  // =========================================================================
  // 8B. FLIGHT-CORRIDOR 1F RETAIL STOREFRONTS & COLORED AWNINGS (Chuo-dori + Junk St)
  // =========================================================================
  const shopfrontMat = new THREE.MeshStandardMaterial({
    map: tex.shopfrontMap,
    emissive: '#ffffff',
    emissiveMap: tex.shopfrontEmissive,
    emissiveIntensity: 0.82,
    roughness: 0.38,
    metalness: 0.12,
  });
  windowMaterials.push({ mat: shopfrontMat, base: 0.82 });

  const shopPlacements: Array<{ x: number; z: number; rotY: number; len: number; color: string }> = [];
  const awningPalette = ['#c8262e', '#1c5ca8', '#1e7548', '#d9841e', '#2e3c5c'];
  let shopColorIdx = 0;

  // Attach 1F shopfronts & awnings flush to actual blockLists buildings bordering Chuo-dori or Junk Street
  for (const list of blockLists) {
    for (const b of list) {
      if (b.z < -380 || b.z > 192) continue;
      // Chuo-dori west-facing or east-facing street walls
      if (Math.abs(b.x) > 15 && Math.abs(b.x) < 42) {
        const side = b.x < 0 ? 1 : -1;
        const faceX = b.x + side * (b.w * 0.5 + 0.18);
        if (Math.abs(faceX) >= 13.8 && Math.abs(faceX) <= 24.5) {
          shopPlacements.push({
            x: faceX,
            z: b.z,
            rotY: side > 0 ? Math.PI / 2 : -Math.PI / 2,
            len: Math.max(8, Math.min(b.d - 2.2, 18)),
            color: awningPalette[shopColorIdx++ % awningPalette.length],
          });
        }
      }
      // Junk Street bordering buildings (Lab <-> Akihabara flight corridor!)
      const eastFace = b.x + b.w * 0.5;
      const westFace = b.x - b.w * 0.5;
      if (b.z > -395 && b.z < 20) {
        if (eastFace >= -94 && eastFace <= -85.0) {
          shopPlacements.push({
            x: eastFace + 0.18,
            z: b.z,
            rotY: Math.PI / 2,
            len: Math.max(7, Math.min(b.d - 2.4, 16)),
            color: awningPalette[shopColorIdx++ % awningPalette.length],
          });
        } else if (westFace >= -73.0 && westFace <= -62) {
          shopPlacements.push({
            x: westFace - 0.18,
            z: b.z,
            rotY: -Math.PI / 2,
            len: Math.max(7, Math.min(b.d - 2.4, 16)),
            color: awningPalette[shopColorIdx++ % awningPalette.length],
          });
        }
      }
    }
  }

  // Hero Chuo-dori landmark ground-floor storefronts & awnings (flush on SEGA, Sofmap, Don Quijote, Radio Kaikan)
  const heroShops: Array<{ x: number; z: number; rotY: number; len: number; color: string }> = [
    { x: -15.8, z: 45, rotY: Math.PI / 2, len: 30, color: '#c8262e' }, // SEGA South
    { x: -15.8, z: -113, rotY: Math.PI / 2, len: 30, color: '#c8262e' }, // SEGA North
    { x: -15.8, z: -226, rotY: Math.PI / 2, len: 34, color: '#1c5ca8' }, // Sofmap
    { x: -15.8, z: -187, rotY: Math.PI / 2, len: 18, color: '#d9841e' }, // Don Quijote
    { x: 15.8, z: 48, rotY: -Math.PI / 2, len: 36, color: '#c8262e' }, // Radio Kaikan west 1F facade
  ];
  shopPlacements.push(...heroShops);

  const awningGeo = new THREE.BoxGeometry(1, 0.22, 1.45);
  awningGeo.rotateX(0.28);
  const shopIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 3.8, 0.34), shopfrontMat, shopPlacements.length);
  const awningIM = new THREE.InstancedMesh(
    awningGeo,
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, metalness: 0.08 }),
    shopPlacements.length,
  );
  const scratchColor = new THREE.Color();
  shopPlacements.forEach((sp, i) => {
    dummy.position.set(sp.x, 2.0, sp.z);
    dummy.rotation.set(0, sp.rotY, 0);
    dummy.scale.set(sp.len, 1, 1);
    dummy.updateMatrix();
    shopIM.setMatrixAt(i, dummy.matrix);

    const outDir = sp.rotY > 0 ? 0.68 : -0.68;
    dummy.position.set(sp.x + outDir, 3.72, sp.z);
    dummy.rotation.set(0, sp.rotY, 0);
    dummy.scale.set(sp.len * 0.96, 1, 1);
    dummy.updateMatrix();
    awningIM.setMatrixAt(i, dummy.matrix);
    awningIM.setColorAt(i, scratchColor.set(sp.color));
  });
  shopIM.instanceMatrix.needsUpdate = true;
  awningIM.instanceMatrix.needsUpdate = true;
  if (awningIM.instanceColor) awningIM.instanceColor.needsUpdate = true;
  shopIM.computeBoundingSphere();
  awningIM.computeBoundingSphere();
  surfaceGroup.add(shopIM, awningIM);

  // =========================================================================
  // 9. INSTANCED OUTER TOKYO HORIZON SKYLINE RING (R = 650m..1800m)
  // =========================================================================
  const skylineMat = new THREE.MeshStandardMaterial({
    map: tex.skylineMap,
    emissive: '#ffffff',
    emissiveMap: tex.skylineEmissive,
    emissiveIntensity: 0.78,
    roughness: 0.72,
    metalness: 0.22,
  });
  windowMaterials.push({ mat: skylineMat, base: 0.78 });

  const skylineCount = 260;
  const skylineIM = new THREE.InstancedMesh(unitBox, skylineMat, skylineCount);
  skylineIM.userData.noInk = true;
  for (let i = 0; i < skylineCount; i++) {
    const ang = (i / skylineCount) * Math.PI * 2 + (rand() - 0.5) * 0.04;
    const rad = CITY_BOUNDS.skylineInnerR + rand() * (CITY_BOUNDS.skylineOuterR - CITY_BOUNDS.skylineInnerR);
    const w = 26 + rand() * 38;
    const d = 26 + rand() * 38;
    const h = 42 + rand() * 118;
    dummy.position.set(Math.cos(ang) * rad, h * 0.5 - 1, Math.sin(ang) * rad);
    dummy.rotation.set(0, rand() * Math.PI * 0.5, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    skylineIM.setMatrixAt(i, dummy.matrix);
  }
  skylineIM.instanceMatrix.needsUpdate = true;
  skylineIM.computeBoundingSphere();
  surfaceGroup.add(skylineIM);

  // =========================================================================
  // 10. INSTANCED URBAN PROPS (Streetlights, Vending Machines, Poles, Trees, Guardrails, Traffic)
  // =========================================================================

  // 10A. Streetlights (poles + emissive lamp heads — zero PointLight spam!)
  const lightPositions: Array<[number, number, number]> = [];
  for (let z = -420; z <= 360; z += 28) {
    if (z > 198 && z < 238) continue;
    lightPositions.push([-10.2, 0, z], [10.2, 0, z]);
  }
  for (let x = -220; x <= 260; x += 42) {
    lightPositions.push([x, 0, -422], [x, 0, 241]);
  }
  const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 7.6, 6);
  const lampHeadGeo = new THREE.BoxGeometry(1.1, 0.24, 0.42);
  const lampEmissiveMat = new THREE.MeshStandardMaterial({
    color: '#fff4d6',
    emissive: '#ffcf7a',
    emissiveIntensity: 1.85,
    roughness: 0.2,
  });
  neonMaterials.push({ mat: lampEmissiveMat, base: 1.85 });

  const poleIM = new THREE.InstancedMesh(poleGeo, darkMetalMat, lightPositions.length);
  const lampIM = new THREE.InstancedMesh(lampHeadGeo, lampEmissiveMat, lightPositions.length);
  lightPositions.forEach(([lx, ly, lz], i) => {
    dummy.position.set(lx, ly + 3.8, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleIM.setMatrixAt(i, dummy.matrix);

    const inward = lx < 0 ? 0.55 : -0.55;
    dummy.position.set(lx + inward, ly + 7.55, lz);
    dummy.updateMatrix();
    lampIM.setMatrixAt(i, dummy.matrix);
  });
  poleIM.instanceMatrix.needsUpdate = true;
  lampIM.instanceMatrix.needsUpdate = true;
  poleIM.computeBoundingSphere();
  lampIM.computeBoundingSphere();
  surfaceGroup.add(poleIM, lampIM);

  // 10B. Textured Illuminated Japanese Vending Machines (Junk Street, Braun Alley, Chuo-dori)
  const vmCoords: Array<[number, number, number, number]> = [];
  for (let z = -380; z <= 40; z += 36) {
    vmCoords.push([-85.4, 0, z, Math.PI / 2], [-72.6, 0, z + 16, -Math.PI / 2]);
  }
  vmCoords.push(
    [-106.2, 0, -271, Math.PI / 2],
    [-93.8, 0, -269, 0],
    [-13.4, 0, -148, Math.PI / 2],
    [13.4, 0, -148, -Math.PI / 2],
    [-13.4, 0, 62, Math.PI / 2],
    [72, 0, 24.5, 0],
    [116, 0, 24.5, 0],
    [174, 0, 86, 0],
  );
  const vmFrontMat = new THREE.MeshStandardMaterial({
    map: tex.vendingMap,
    emissive: '#ffffff',
    emissiveMap: tex.vendingEmissive,
    emissiveIntensity: 0.84,
    roughness: 0.28,
  });
  neonMaterials.push({ mat: vmFrontMat, base: 0.84 });
  const vmSideMat = new THREE.MeshStandardMaterial({ color: '#d8dee8', roughness: 0.42, metalness: 0.25 });
  const vmIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.08, 1.92, 0.76),
    [vmSideMat, vmSideMat, vmSideMat, vmSideMat, vmFrontMat, vmSideMat],
    vmCoords.length,
  );
  vmCoords.forEach(([vx, vy, vz, yaw], i) => {
    dummy.position.set(vx, vy + 0.96, vz);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    vmIM.setMatrixAt(i, dummy.matrix);
  });
  vmIM.instanceMatrix.needsUpdate = true;
  vmIM.computeBoundingSphere();
  surfaceGroup.add(vmIM);

  // 10C. Utility Poles, Pole Transformers (変圧器) & Overhead Catenary Power Lines (Junk St + Braun Alley)
  const junkPoles: Array<[number, number]> = [];
  for (let z = -380; z <= 40; z += 32) junkPoles.push([-84.2, z]);
  const braunPoles: Array<[number, number]> = [];
  for (let z = -316; z <= -212; z += 26) braunPoles.push([-108.5, z]);
  const uPoleCoords: Array<[number, number]> = [...junkPoles, ...braunPoles];

  const uPoleIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.22, 11.6, 8), darkConcreteMat, uPoleCoords.length);
  const uArmTopIM = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, 0.13, 0.13), darkMetalMat, uPoleCoords.length);
  const uArmLowIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.75, 0.11, 0.11), darkMetalMat, uPoleCoords.length);
  const uTransIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.96, 10), concreteMat, uPoleCoords.length);

  uPoleCoords.forEach(([px, pz], i) => {
    dummy.position.set(px, 5.8, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    uPoleIM.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 10.6, pz);
    dummy.updateMatrix();
    uArmTopIM.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 9.45, pz);
    dummy.updateMatrix();
    uArmLowIM.setMatrixAt(i, dummy.matrix);

    // Every other pole carries a cylindrical Japanese pole-mounted transformer bucket
    const hasTx = i % 2 === 0;
    dummy.position.set(px + 0.36, 8.65, pz);
    dummy.scale.set(hasTx ? 1 : 0.001, hasTx ? 1 : 0.001, hasTx ? 1 : 0.001);
    dummy.updateMatrix();
    uTransIM.setMatrixAt(i, dummy.matrix);
  });
  uPoleIM.instanceMatrix.needsUpdate = true;
  uArmTopIM.instanceMatrix.needsUpdate = true;
  uArmLowIM.instanceMatrix.needsUpdate = true;
  uTransIM.instanceMatrix.needsUpdate = true;
  uPoleIM.computeBoundingSphere();
  uArmTopIM.computeBoundingSphere();
  uArmLowIM.computeBoundingSphere();
  uTransIM.computeBoundingSphere();
  surfaceGroup.add(uPoleIM, uArmTopIM, uArmLowIM, uTransIM);

  // Overhead catenary power lines strung pole-to-pole with realistic gravitational sag
  const wireVerts: number[] = [];
  const addCatenaryWire = (
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    sag: number,
    segs = 6,
  ) => {
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const sag0 = 4 * t0 * (1 - t0) * sag;
      const sag1 = 4 * t1 * (1 - t1) * sag;
      wireVerts.push(
        x0 + (x1 - x0) * t0,
        y0 + (y1 - y0) * t0 - sag0,
        z0 + (z1 - z0) * t0,
        x0 + (x1 - x0) * t1,
        y0 + (y1 - y0) * t1 - sag1,
        z0 + (z1 - z0) * t1,
      );
    }
  };
  for (const chain of [junkPoles, braunPoles]) {
    for (let i = 0; i < chain.length - 1; i++) {
      const [x0, z0] = chain[i];
      const [x1, z1] = chain[i + 1];
      // 3 top high-voltage phases + 2 lower telecom/distribution bundles
      addCatenaryWire(x0 - 0.95, 10.65, z0, x1 - 0.95, 10.65, z1, 0.72);
      addCatenaryWire(x0, 10.65, z0, x1, 10.65, z1, 0.68);
      addCatenaryWire(x0 + 0.95, 10.65, z0, x1 + 0.95, 10.65, z1, 0.72);
      addCatenaryWire(x0 - 0.65, 9.48, z0, x1 - 0.65, 9.48, z1, 0.95);
      addCatenaryWire(x0 + 0.65, 9.48, z0, x1 + 0.65, 9.48, z1, 0.92);
    }
  }
  // Cross-street drop cables across Junk Street & into Braun Building eaves
  for (let z = -348; z <= -188; z += 64) {
    addCatenaryWire(-84.2, 9.45, z, -72.0, 8.2, z + 6, 0.55);
  }
  addCatenaryWire(-108.5, 9.45, -264, -105.6, 6.8, -271, 0.35);

  const wireGeo = new THREE.BufferGeometry();
  wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wireVerts, 3));
  const wireLines = new THREE.LineSegments(
    wireGeo,
    new THREE.LineBasicMaterial({ color: '#1b1f28', transparent: true, opacity: 0.82 }),
  );
  wireLines.userData.noInk = true;
  surfaceGroup.add(wireLines);

  // 10C-2. Japanese Overhead Traffic Signals (信号機) & Blue Route 17 Highway Gantries
  const signalRedMat = new THREE.MeshStandardMaterial({
    color: '#ff3b3b',
    emissive: '#ff2828',
    emissiveIntensity: 1.75,
    roughness: 0.2,
  });
  const signalAmberMat = new THREE.MeshStandardMaterial({
    color: '#ffc638',
    emissive: '#ffa818',
    emissiveIntensity: 1.65,
    roughness: 0.2,
  });
  const signalGreenMat = new THREE.MeshStandardMaterial({
    color: '#22f0a8',
    emissive: '#10e89c',
    emissiveIntensity: 1.85,
    roughness: 0.2,
  });
  neonMaterials.push(
    { mat: signalRedMat, base: 1.75 },
    { mat: signalAmberMat, base: 1.65 },
    { mat: signalGreenMat, base: 1.85 },
  );

  const signalIntersections: Array<{ x: number; z: number; armDir: number; green: boolean }> = [
    { x: -10.2, z: -175, armDir: 1, green: true },
    { x: 10.2, z: -163, armDir: -1, green: true },
    { x: -10.2, z: -51, armDir: 1, green: false },
    { x: 10.2, z: -41, armDir: -1, green: true },
    { x: -10.2, z: 12, armDir: 1, green: true },
    { x: 10.2, z: 22, armDir: -1, green: true },
    { x: -10.2, z: 73, armDir: 1, green: true },
    { x: 10.2, z: 83, armDir: -1, green: false },
    { x: -10.2, z: 189, armDir: 1, green: true },
    { x: 10.2, z: 199, armDir: -1, green: true },
    // Junk Street x Mid Cross-Street corner signal
    { x: -84.6, z: -177, armDir: 1, green: true },
  ];
  for (const sig of signalIntersections) {
    const sg = new THREE.Group();
    sg.position.set(sig.x, 0, sig.z);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 6.4, 8), steelMat);
    mast.position.y = 3.2;
    sg.add(mast);

    const armLen = sig.x < -50 ? 4.4 : 6.2;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, armLen, 6), steelMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(sig.armDir * armLen * 0.5, 5.95, 0);
    sg.add(arm);

    // Horizontal Japanese 3-light signal housing
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.46, 0.36), darkMetalMat);
    box.position.set(sig.armDir * (armLen - 1.15), 5.88, 0);
    sg.add(box);

    // Glowing lenses on both +/-Z faces so visible from either flight direction
    const lensOffsets: Array<[number, THREE.Material]> = [
      [-0.45, sig.green ? signalGreenMat : darkMetalMat],
      [0, darkMetalMat],
      [0.45, sig.green ? darkMetalMat : signalRedMat],
    ];
    for (const [lx, lMat] of lensOffsets) {
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.4, 10), lMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(sig.armDir * (armLen - 1.15) + lx, 5.88, 0);
      sg.add(lens);
    }

    // Pedestrian signal box on pole at Y=3.3m
    const pedBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.28), darkMetalMat);
    pedBox.position.set(sig.armDir * 0.38, 3.35, 0);
    sg.add(pedBox);
    const pedLight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.31), sig.green ? signalGreenMat : signalAmberMat);
    pedLight.position.set(sig.armDir * 0.38, sig.green ? 3.18 : 3.52, 0);
    sg.add(pedLight);

    surfaceGroup.add(sg);
  }

  // Blue Tokyo Route 17 Overhead Highway Gantries spanning Chuo-dori
  const gantrySignMat = new THREE.MeshStandardMaterial({
    map: tex.roadGantrySign,
    emissive: '#ffffff',
    emissiveMap: tex.roadGantrySign,
    emissiveIntensity: 0.68,
    roughness: 0.32,
  });
  neonMaterials.push({ mat: gantrySignMat, base: 0.68 });

  for (const gz of [92, -84, -212]) {
    const gg = new THREE.Group();
    gg.position.set(0, 0, gz);
    for (const gx of [-10.8, 10.8]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 7.6, 8), steelMat);
      leg.position.set(gx, 3.8, 0);
      gg.add(leg);
    }
    const trussTop = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.24, 0.24), steelMat);
    trussTop.position.set(0, 7.35, 0);
    gg.add(trussTop);
    const trussBot = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.2, 0.2), steelMat);
    trussBot.position.set(0, 6.55, 0);
    gg.add(trussBot);

    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 2.25, 0.24),
      [darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat, gantrySignMat, gantrySignMat],
    );
    signBoard.position.set(0, 6.95, 0);
    gg.add(signBoard);
    surfaceGroup.add(gg);
  }

  // 10D. Instanced Street & Horin Park Trees (Trunks + Layered Crowns)
  const treeCoords: Array<[number, number, number]> = [];
  // Horin Park canopy (directly outside Lab's -X window!)
  for (let x = -138; x <= -112; x += 8.5) {
    for (let z = -248; z <= -218; z += 9.5) {
      if (Math.abs(x + 125) < 5 && Math.abs(z + 233) < 6) continue;
      treeCoords.push([x + (rand() - 0.5) * 2, z + (rand() - 0.5) * 2, 0.9 + rand() * 0.45]);
    }
  }
  // Chuo-dori sidewalk zelkova planters
  for (let z = -390; z <= 180; z += 26) {
    if (Math.abs(z + 31) < 18 || Math.abs(z - 17) < 8) continue;
    treeCoords.push([-11.2, z, 0.78 + rand() * 0.22], [11.2, z, 0.78 + rand() * 0.22]);
  }
  // Kanda Riverbank trees
  for (let x = -220; x <= 260; x += 24) {
    if (Math.abs(x) < 18 || (x > 165 && x < 185)) continue;
    treeCoords.push([x, 244.5, 0.85 + rand() * 0.3]);
  }

  const trunkIM = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.26, 3.2, 7),
    new THREE.MeshStandardMaterial({ color: '#473426', roughness: 0.92 }),
    treeCoords.length
  );
  const crownLowIM = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.85, 1),
    new THREE.MeshStandardMaterial({ color: '#274928', roughness: 0.9 }),
    treeCoords.length
  );
  const crownTopIM = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.45, 1),
    new THREE.MeshStandardMaterial({ color: '#3b6436', roughness: 0.86 }),
    treeCoords.length
  );
  const crownSideIM = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.25, 1),
    new THREE.MeshStandardMaterial({ color: '#32582f', roughness: 0.88 }),
    treeCoords.length
  );
  treeCoords.forEach(([tx, tz, sc], i) => {
    const yaw = rand() * Math.PI * 2;
    dummy.position.set(tx, 1.55 * sc, tz);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    trunkIM.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.7 * sc, tz);
    dummy.scale.set(sc * 1.15, sc * 0.78, sc * 1.12);
    dummy.updateMatrix();
    crownLowIM.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx + Math.cos(yaw) * 0.55 * sc, 4.95 * sc, tz + Math.sin(yaw) * 0.55 * sc);
    dummy.scale.set(sc * 0.98, sc * 0.82, sc * 0.98);
    dummy.updateMatrix();
    crownTopIM.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx - Math.sin(yaw) * 0.82 * sc, 4.15 * sc, tz + Math.cos(yaw) * 0.82 * sc);
    dummy.scale.set(sc * 0.92, sc * 0.75, sc * 0.92);
    dummy.updateMatrix();
    crownSideIM.setMatrixAt(i, dummy.matrix);
  });
  trunkIM.instanceMatrix.needsUpdate = true;
  crownLowIM.instanceMatrix.needsUpdate = true;
  crownTopIM.instanceMatrix.needsUpdate = true;
  crownSideIM.instanceMatrix.needsUpdate = true;
  trunkIM.computeBoundingSphere();
  crownLowIM.computeBoundingSphere();
  crownTopIM.computeBoundingSphere();
  crownSideIM.computeBoundingSphere();
  surfaceGroup.add(trunkIM, crownLowIM, crownTopIM, crownSideIM);

  // 10E. Authentic Open White-Steel Tubular Tokyo Pedestrian Guardrails along Chuo-dori
  const railCoords: Array<[number, number]> = [];
  for (let z = -340; z <= 180; z += 10) {
    if (Math.abs(z - 17) < 8 || Math.abs(z + 46) < 8 || Math.abs(z + 169) < 10 || Math.abs(z - 78) < 8) continue;
    railCoords.push([-9.28, z], [9.28, z]);
  }
  const railTopIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.08, 4.8), whiteSteelMat, railCoords.length);
  const railMidIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 4.8), whiteSteelMat, railCoords.length);
  const railPostIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.84, 6), whiteSteelMat, railCoords.length * 2);
  railCoords.forEach(([rx, rz], i) => {
    dummy.position.set(rx, 0.86, rz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    railTopIM.setMatrixAt(i, dummy.matrix);

    dummy.position.set(rx, 0.5, rz);
    dummy.updateMatrix();
    railMidIM.setMatrixAt(i, dummy.matrix);

    dummy.position.set(rx, 0.44, rz - 2.1);
    dummy.updateMatrix();
    railPostIM.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.set(rx, 0.44, rz + 2.1);
    dummy.updateMatrix();
    railPostIM.setMatrixAt(i * 2 + 1, dummy.matrix);
  });
  railTopIM.instanceMatrix.needsUpdate = true;
  railMidIM.instanceMatrix.needsUpdate = true;
  railPostIM.instanceMatrix.needsUpdate = true;
  railTopIM.computeBoundingSphere();
  railMidIM.computeBoundingSphere();
  railPostIM.computeBoundingSphere();
  surfaceGroup.add(railTopIM, railMidIM, railPostIM);

  // 10F. Animated Multi-Part Tokyo Crown Taxis, Sedans & Parked Junk Street Delivery Vans
  const carCount = 26;
  const carPalette = ['#e2b824', '#d8dee8', '#222834', '#268c58', '#8d95a2', '#b82a2a', '#e2b824', '#f2f4f8'];
  const carBodyIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.8, 0.64, 4.38),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.28, metalness: 0.48 }),
    carCount,
  );
  const carCabinIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.52, 0.54, 2.18),
    new THREE.MeshStandardMaterial({ color: '#1a2434', roughness: 0.18, metalness: 0.62 }),
    carCount,
  );
  const carWheelsIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.88, 0.34, 3.05),
    new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.88 }),
    carCount,
  );
  const carHeadlightsIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.42, 0.15, 0.12),
    headlightMat,
    carCount,
  );
  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#ff3438',
    emissive: '#ff1c24',
    emissiveIntensity: 1.85,
    roughness: 0.2,
  });
  neonMaterials.push({ mat: taillightMat, base: 1.85 });
  const carTaillightsIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.44, 0.14, 0.12),
    taillightMat,
    carCount,
  );
  const taxiLanternMat = new THREE.MeshStandardMaterial({
    color: '#ffe9a4',
    emissive: '#ffc94d',
    emissiveIntensity: 1.55,
    roughness: 0.22,
  });
  neonMaterials.push({ mat: taxiLanternMat, base: 1.55 });
  const carRoofSignIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.46, 0.2, 0.24),
    taxiLanternMat,
    carCount,
  );

  const carState = Array.from({ length: carCount }, (_, i) => {
    const lane = i % 4;
    const x = lane === 0 ? -6.2 : lane === 1 ? -2.4 : lane === 2 ? 2.4 : 6.2;
    const dir = lane < 2 ? 1 : -1;
    const isTaxi = i % 3 === 0;
    const bodyCol = isTaxi ? (i % 6 === 0 ? '#e2b824' : '#268c58') : carPalette[i % carPalette.length];
    carBodyIM.setColorAt(i, scratchColor.set(bodyCol));
    return { x, z: -420 + (i / carCount) * 800, dir, speed: 9.2 + (i % 5) * 1.45, isTaxi };
  });
  if (carBodyIM.instanceColor) carBodyIM.instanceColor.needsUpdate = true;
  carBodyIM.frustumCulled = false;
  carCabinIM.frustumCulled = false;
  carWheelsIM.frustumCulled = false;
  carHeadlightsIM.frustumCulled = false;
  carTaillightsIM.frustumCulled = false;
  carRoofSignIM.frustumCulled = false;
  surfaceGroup.add(carBodyIM, carCabinIM, carWheelsIM, carHeadlightsIM, carTaillightsIM, carRoofSignIM);

  // Parked Japanese Keitora / Akihabara electronics delivery vans along Junk St & Mid Cross-St
  const vanSpecs: Array<[number, number, number]> = [
    [-75.6, -338, 0],
    [-75.6, -296, 0],
    [-82.4, -238, Math.PI],
    [-75.6, -196, 0],
    [-56, -165.4, Math.PI / 2],
    [-32, -172.6, -Math.PI / 2],
  ];
  const vanMat = new THREE.MeshStandardMaterial({ color: '#e8ecf2', roughness: 0.42, metalness: 0.22 });
  const vanGlassMat = new THREE.MeshStandardMaterial({ color: '#1b2738', roughness: 0.2, metalness: 0.55 });
  for (const [vx, vz, vyaw] of vanSpecs) {
    const vg = new THREE.Group();
    vg.position.set(vx, 0, vz);
    vg.rotation.y = vyaw;
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.56, 2.55), vanMat);
    cargo.position.set(0, 1.05, -0.45);
    vg.add(cargo);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.54, 1.32, 1.25), vanMat);
    cab.position.set(0, 0.92, 1.38);
    vg.add(cab);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 0.14), vanGlassMat);
    windshield.position.set(0, 1.18, 1.98);
    vg.add(windshield);
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.36, 3.6), darkMetalMat);
    chassis.position.set(0, 0.26, 0.2);
    vg.add(chassis);
    surfaceGroup.add(vg);
  }

  // =========================================================================
  // 11. STYLIZED +150m CLOUD DECK (Atmospheric Horizon Beneath WorldLineSet)
  // =========================================================================
  const cloudDeckGroup = new THREE.Group();
  cloudDeckGroup.position.set(0, CITY_BOUNDS.cloudDeckY, 0);
  const cloudMat = new THREE.MeshBasicMaterial({
    map: tex.cloudDeck,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let layer = 0; layer < 2; layer++) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(980, 32), cloudMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = layer * 14;
    disc.userData.noInk = true;
    cloudDeckGroup.add(disc);
  }
  group.add(cloudDeckGroup);

  // =========================================================================
  // 11B. PREMIUM ROOFTOP DECKS & FLIGHT-CORRIDOR STREET ARCHITECTURE
  // =========================================================================
  const allDistrictBlocks = blockLists.flat();
  const premiumDetails = buildPremiumCityDetails({
    tex,
    blocks: allDistrictBlocks,
    neonMaterials,
    windowMaterials,
    steelMat,
    darkMetalMat,
    whiteSteelMat,
    concreteMat,
    darkConcreteMat,
  });
  surfaceGroup.add(premiumDetails.group);

  // Apply cel-ink outlines to hero city structures (respects INK.enabled toggle!)
  inkOutline(rkGroup, { width: 0.022, min: 0.8, max: 2.2 });
  inkOutline(braunShell, { width: 0.014, min: 0.8, max: 2.2 });
  inkOutline(chuoSobuGroup, { width: 0.024, min: 0.8, max: 2.2 });
  inkOutline(yamanoteTrain, { width: 0.018, min: 0.8, max: 2.2 });
  inkOutline(chuoSobuTrain, { width: 0.018, min: 0.8, max: 2.2 });

  // =========================================================================
  // 12. PER-FRAME UPDATE (Trains, Traffic, Water, Sky Mood, WWIII Ruin State)
  // =========================================================================
  let yamPosZ = -110;
  let csPosX = -50;
  const carDummy = new THREE.Object3D();
  const syncCarMatrices = () => {
    for (let i = 0; i < carState.length; i++) {
      const c = carState[i];
      const rotY = c.dir > 0 ? 0 : Math.PI;
      carDummy.position.set(c.x, 0.5, c.z);
      carDummy.rotation.set(0, rotY, 0);
      carDummy.scale.set(1, 1, 1);
      carDummy.updateMatrix();
      carBodyIM.setMatrixAt(i, carDummy.matrix);

      carDummy.position.set(c.x, 1.02, c.z - 0.14 * c.dir);
      carDummy.updateMatrix();
      carCabinIM.setMatrixAt(i, carDummy.matrix);

      carDummy.position.set(c.x, 0.22, c.z);
      carDummy.updateMatrix();
      carWheelsIM.setMatrixAt(i, carDummy.matrix);

      // Front warm-white headlights at leading bumper (+dir * 2.18)
      carDummy.position.set(c.x, 0.48, c.z + 2.18 * c.dir);
      carDummy.updateMatrix();
      carHeadlightsIM.setMatrixAt(i, carDummy.matrix);

      // Rear crimson taillights at trailing bumper (-dir * 2.18)
      carDummy.position.set(c.x, 0.52, c.z - 2.18 * c.dir);
      carDummy.updateMatrix();
      carTaillightsIM.setMatrixAt(i, carDummy.matrix);

      // Glowing amber roof TAXI lantern on taxis only
      carDummy.position.set(c.x, 1.36, c.z + 0.08 * c.dir);
      const s = c.isTaxi ? 1 : 0.001;
      carDummy.scale.set(s, s, s);
      carDummy.updateMatrix();
      carRoofSignIM.setMatrixAt(i, carDummy.matrix);
    }
    carBodyIM.instanceMatrix.needsUpdate = true;
    carCabinIM.instanceMatrix.needsUpdate = true;
    carWheelsIM.instanceMatrix.needsUpdate = true;
    carHeadlightsIM.instanceMatrix.needsUpdate = true;
    carTaillightsIM.instanceMatrix.needsUpdate = true;
    carRoofSignIM.instanceMatrix.needsUpdate = true;
  };
  syncCarMatrices();

  const update = (
    elapsed: number,
    dt: number,
    mood: CityMoodId,
    moodBlend: CityMoodPalette,
    cameraPos: THREE.Vector3,
  ) => {
    // Keep sky dome centered on camera so horizon never clips
    skyMesh.position.copy(cameraPos);

    // Hide surface city when camera is deep inside Kerr Black Hole pocket (Y < -100)
    const inBlackHoleVoid = cameraPos.y < -100;
    surfaceGroup.visible = !inBlackHoleVoid;
    cloudDeckGroup.visible = !inBlackHoleVoid && cameraPos.y > 45;
    skyMesh.visible = !inBlackHoleVoid;

    // Update sky & water uniforms from smoothly-lerped moodBlend
    skyUniforms.uZenith.value.copy(moodBlend.skyZenith);
    skyUniforms.uMid.value.copy(moodBlend.skyMid);
    skyUniforms.uHorizon.value.copy(moodBlend.skyHorizon);
    skyUniforms.uTime.value = elapsed;
    skyUniforms.uFireGlow.value = moodBlend.fireGlow;
    skyUniforms.uRibbon.value = moodBlend.worldlineRibbonOpacity;

    waterUniforms.uTime.value = elapsed;
    waterUniforms.uSkyColor.value.copy(moodBlend.skyMid);
    waterUniforms.uNeon.value = moodBlend.neonEmissive;

    // Modulate city emissives cleanly (bloom threshold is 1.24)
    for (const item of neonMaterials) {
      item.mat.emissiveIntensity = item.base * (0.35 + 0.65 * moodBlend.neonEmissive);
    }
    for (const item of windowMaterials) {
      item.mat.emissiveIntensity = item.base * moodBlend.windowEmissive;
    }

    // WWIII Ruin visual state: collapsed Chuo-Sobu truss, damaged Radio Kaikan, halted trains & traffic
    const isWwiii = mood === 'wwiii';
    csIntactSpan.visible = !isWwiii;
    csCollapsedSpan.visible = isWwiii;
    rkWwiiiDamage.visible = isWwiii;

    // Subtle FG204 electric arc flicker & +46m Radio Kaikan mast aviation beacon pulse
    fg204.arcMat.opacity = 0.45 + 0.5 * Math.abs(Math.sin(elapsed * 7.4));
    rkBeaconMat.emissiveIntensity = 0.75 + 1.55 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 3.1), 2);

    if (!isWwiii && !inBlackHoleVoid) {
      // Yamanote E231-500 lime-green train glides smoothly N-S
      yamPosZ += dt * 16.5;
      if (yamPosZ > 480) yamPosZ = -480;
      yamanoteTrain.position.z = yamPosZ;

      // Chuo-Sobu E231-0 canary-yellow train glides smoothly E-W above Chuo-dori
      csPosX += dt * 19.0;
      if (csPosX > 460) csPosX = -460;
      chuoSobuTrain.position.x = csPosX;

      // Chuo-dori taxis & cars
      for (let i = 0; i < carState.length; i++) {
        const c = carState[i];
        c.z += c.dir * c.speed * dt;
        if (c.z > 400) c.z = -420;
        if (c.z < -420) c.z = 400;
      }
      syncCarMatrices();
      premiumDetails.update(elapsed, dt);
    }

    // Gentle drift of +150m cloud deck
    if (cloudDeckGroup.visible) {
      cloudDeckGroup.rotation.y = elapsed * 0.008;
    }
  };

  return {
    group,
    surfaceGroup,
    skyMesh,
    cloudDeckGroup,
    braunCutawayWalls,
    radioKaikanCutawayWalls,
    update,
  };
}
