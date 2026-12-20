// Scene 05 — Expanded Photorealistic Akihabara Chuo-dori Skyline, Multi-Lane Tokyo Avenue & JR Viaduct (Zero Characters).
// Features a significantly larger Akihabara urban corridor (~240m deep x 160m wide) with real-life photographic Tokyo commercial
// facades (aiTokyoFacadeMat + aiAkibaTileMat), ground-floor retail storefronts & awnings, rooftop HVAC/penthouses,
// multi-lane Chuo-dori tarmac road (aiTokyoRoadMat) with crisp Japanese lane markings, zebra crosswalks, raised tiled sidewalks,
// pedestrian guardrails, cantilevered traffic signal gantries, realistic concrete JR Chuo-Sobu railway viaduct with catenary wires,
// detailed 5-car JR E231-500 Series commuter train, 1962 Radio Kaikan, and WWIII Erased/Burning Horizon swap.
import * as THREE from 'three';
import { inkOutline } from '../../kit/ink';
import { Builder, Ropes, flatPaint, ropeMat, ropeTime } from '../../kit/painted';
import { contactShadow, getBlobTex } from '../../kit/sky';
import {
  aiAkibaTileMat,
  aiConcreteWallMat,
  aiHallwayTileMat,
  aiMetalMat,
  aiTokyoFacadeMat,
  aiTokyoRoadMat,
  loadAkibaSkyTexture,
} from '../aiMaterials';
import type { AkibaMoodId } from '../scenes';
import {
  createBillboardTex,
  createOfficeFacadeTex,
  createTactilePavingTex,
  createTrainDestTex,
} from '../textures';

export interface InteractiveAkihabaraSet {
  scene: THREE.Scene;
  update: (mood: AkibaMoodId, elapsed: number) => void;
}

export function createAkihabaraSet(envMap: THREE.Texture | null): InteractiveAkihabaraSet {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#92c0e6');
  scene.fog = new THREE.Fog('#dec6b2', 68, 250);
  if (envMap) {
    scene.environment = envMap;
    scene.environmentIntensity = 0.64;
  }

  // --- 1. Expansive AI-Generated Late-Afternoon Akihabara Summer Sky Panorama ---
  const skyTex = loadAkibaSkyTexture();
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSkyTex: { value: skyTex },
      uTint: { value: new THREE.Color('#ffffff') },
      uWwiii: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uSkyTex;
      uniform vec3 uTint;
      uniform float uWwiii;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float az = atan(d.x, -d.z + 1e-5);
        float u = clamp(0.5 + az / 2.25, 0.01, 0.99);
        float v = clamp(d.y * 1.48 + 0.08, 0.02, 0.98);
        vec3 texCol = texture2D(uSkyTex, vec2(u, v)).rgb;
        float zenith = smoothstep(0.58, 0.92, d.y);
        vec3 col = mix(texCol, vec3(0.08, 0.30, 0.62), zenith);
        if (d.y < 0.0) {
          col = mix(col, vec3(0.46, 0.45, 0.50), clamp(-d.y * 4.0, 0.0, 1.0));
        }
        col *= uTint;

        if (uWwiii > 0.01) {
          float luma = dot(texCol, vec3(0.299, 0.587, 0.114));
          vec3 slate = mix(vec3(0.14, 0.20, 0.28), vec3(0.32, 0.40, 0.50), luma);
          float dy1 = (d.y - 0.03) * 9.5;
          float dy2 = (d.y - 0.09) * 4.5;
          float fireBand = exp(-(dy1 * dy1)) * (1.0 - smoothstep(0.0, 1.3, abs(az)));
          float emberGlow = exp(-(dy2 * dy2)) * (1.0 - smoothstep(0.1, 1.8, abs(az)));
          vec3 wwiiiCol = slate + vec3(1.15, 0.32, 0.06) * fireBand * 1.35 + vec3(0.62, 0.16, 0.04) * emberGlow;
          col = mix(col, wwiiiCol, uWwiii);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(280, 36, 18), skyMat);
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -10;
  skyDome.userData.noInk = true;
  scene.add(skyDome);

  // --- 2. Photorealistic Materials for Urban Concrete, Steel, Roads & Sidewalks ---
  const b = new Builder();
  const ROAD_Y = -5.4;
  const concreteDeck = aiConcreteWallMat(2.5, 4.0, '#c8ccd2', 0.032);
  const concretePier = aiConcreteWallMat(2.2, 2.2, '#a6acb4', 0.045);
  const sidewalkTile = aiHallwayTileMat(2.4, 28.0, '#b5bbc2');
  const curbStone = aiConcreteWallMat(1.0, 14.0, '#cfd4da', 0.025);
  const railSteel = aiMetalMat(1, 1, '#7c8899', 0.34, 0.74);
  const poleConcrete = aiConcreteWallMat(1, 4, '#b8bec6', 0.03);
  const darkMetal = aiMetalMat(1, 1, '#48505c', 0.42, 0.72);
  const whiteSteel = aiMetalMat(1, 1, '#dce2ea', 0.36, 0.62);
  const shopGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#20384e',
    emissive: '#385870',
    emissiveIntensity: 0.25,
    roughness: 0.12,
    metalness: 0.25,
    clearcoat: 0.92,
  });

  // Procedural weathered concrete viaduct fascia texture (rain streaks, panel joints, scupper stains)
  const createViaductWeatheringTex = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#a4aab2';
    g.fillRect(0, 0, 512, 256);
    // Subtle poured-concrete aggregate & formwork horizontal bands
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = y % 64 === 0 ? 'rgba(65,72,82,0.14)' : 'rgba(220,226,232,0.08)';
      g.fillRect(0, y, 512, 4);
    }
    // Vertical precast panel seam lines & vertical dark rain-water runoff streaks
    for (let x = 0; x < 512; x += 64) {
      g.fillStyle = 'rgba(42,48,56,0.34)';
      g.fillRect(x, 0, 2, 256);
      const gr = g.createLinearGradient(0, 0, 0, 210);
      gr.addColorStop(0, 'rgba(38,42,48,0.42)');
      gr.addColorStop(0.55, 'rgba(48,52,58,0.16)');
      gr.addColorStop(1, 'rgba(48,52,58,0.0)');
      g.fillStyle = gr;
      g.fillRect(x + 2, 0, 14, 210);
    }
    // Weep-hole rust & mineral drip streaks
    for (let i = 0; i < 26; i++) {
      const rx = ((i * 53 + 19) % 496) + 8;
      const rw = 4 + (i % 7) * 2;
      const rh = 70 + (i % 5) * 34;
      const gr = g.createLinearGradient(0, 12, 0, 12 + rh);
      gr.addColorStop(0, i % 3 === 0 ? 'rgba(92,66,46,0.32)' : 'rgba(44,48,54,0.32)');
      gr.addColorStop(1, 'rgba(44,48,54,0.0)');
      g.fillStyle = gr;
      g.fillRect(rx, 12, rw, rh);
    }
    // Fine mottled weathering noise
    for (let i = 0; i < 1200; i++) {
      const nx = (i * 197) % 512;
      const ny = (i * 89) % 256;
      g.fillStyle = i % 2 === 0 ? 'rgba(30,34,40,0.08)' : 'rgba(235,240,245,0.06)';
      g.fillRect(nx, ny, 3, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(11, 1);
    return tex;
  };
  const viaductFasciaMat = new THREE.MeshStandardMaterial({
    map: createViaductWeatheringTex(),
    roughness: 0.86,
    metalness: 0.04,
  });

  // High-contrast architectural window-grid texture for distant Tokyo skyline backdrop towers
  const createSkylineTowerGridTex = (tint: string, cols: number, floors: number) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const g = c.getContext('2d')!;
    g.fillStyle = tint;
    g.fillRect(0, 0, 512, 1024);

    // Subtle vertical precast concrete cladding panels
    const padX = 22;
    const padY = 26;
    const usableW = 512 - padX * 2;
    const usableH = 1024 - padY * 2;
    const cellW = usableW / cols;
    const cellH = usableH / floors;

    for (let f = 0; f < floors; f++) {
      const fy = padY + f * cellH;
      // Horizontal floor spandrel shadow reveal
      g.fillStyle = 'rgba(36,44,56,0.28)';
      g.fillRect(0, fy - 3, 512, 4);
      // Mechanical louver floor every 10th floor
      const isMech = f === Math.floor(floors * 0.48);
      for (let col = 0; col < cols; col++) {
        const fx = padX + col * cellW + 5;
        const ww = cellW - 10;
        const wh = cellH * 0.62;
        if (isMech) {
          g.fillStyle = '#4a5360';
          g.fillRect(fx, fy + 4, ww, wh);
          g.fillStyle = '#2b323d';
          for (let ly = 0; ly < wh; ly += 6) {
            g.fillRect(fx + 2, fy + 4 + ly, ww - 4, 2);
          }
        } else {
          // Deep recessed reflective office glass pane
          const hash = (f * 37 + col * 19) % 17;
          const gr = g.createLinearGradient(fx, fy + 4, fx, fy + 4 + wh);
          if (hash === 0 || hash === 5) {
            // Subtle warm lit interior office bay
            gr.addColorStop(0, '#5a6e7e');
            gr.addColorStop(0.5, '#7e8f92');
            gr.addColorStop(1, '#3d4d5c');
          } else if (hash % 3 === 0) {
            gr.addColorStop(0, '#2a3d52');
            gr.addColorStop(0.55, '#46617c');
            gr.addColorStop(1, '#1e2c3c');
          } else {
            gr.addColorStop(0, '#223346');
            gr.addColorStop(0.5, '#374f68');
            gr.addColorStop(1, '#182433');
          }
          g.fillStyle = gr;
          g.fillRect(fx, fy + 4, ww, wh);
          // Crisp sill & transom highlight
          g.fillStyle = 'rgba(215,228,242,0.28)';
          g.fillRect(fx, fy + 4, ww, 2);
          g.fillStyle = 'rgba(20,26,34,0.45)';
          g.fillRect(fx + ww * 0.5, fy + 4, 2, wh);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };

  // --- 3. Pedestrian Overpass Deck (Varied UV Concrete Slabs & Expansion Joints), Steel Railings & Support Piers ---
  b.box(5.6, 0.46, 36.0, concreteDeck, 0, -0.23, 2.0, 0.02);
  b.box(5.88, 0.16, 36.0, concretePier, 0, -0.54, 2.0, 0.02);
  b.box(0.28, 0.22, 36.0, concretePier, -2.66, 0.11, 2.0, 0.015);
  b.box(0.28, 0.22, 36.0, concretePier, 2.66, 0.11, 2.0, 0.015);

  // Break up repeating concrete walkway seams using individually UV-offset poured slabs, dark expansion joints & curb grime
  const slabTints = ['#c7ccd3', '#bec4cc', '#ccd0d6', '#b9c0c8', '#c4c9d0'];
  const jointMat = flatPaint('#3d424a', 0.92);
  const slabCount = 10;
  const slabDepth = 36.0 / slabCount;
  for (let i = 0; i < slabCount; i++) {
    const sz = -16.0 + (i + 0.5) * slabDepth;
    const slabMat = concreteDeck.clone();
    slabMat.color = new THREE.Color(slabTints[i % slabTints.length]);
    if (slabMat.map) {
      slabMat.map = slabMat.map.clone();
      slabMat.map.needsUpdate = true;
      slabMat.map.repeat.set(1.35 + (i % 3) * 0.14, 0.82 + (i % 2) * 0.18);
      slabMat.map.offset.set(((i * 0.37) % 1), ((i * 0.61) % 1));
    }
    const slabMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.06, slabDepth - 0.055), slabMat);
    slabMesh.rotation.x = -Math.PI / 2;
    slabMesh.position.set(0, 0.004, sz);
    slabMesh.receiveShadow = true;
    slabMesh.userData.noInk = true;
    scene.add(slabMesh);
    if (i > 0) {
      b.box(5.08, 0.01, 0.048, jointMat, 0, 0.002, -16.0 + i * slabDepth, 0);
    }
  }
  // Subtle weathered rainwater curb-edge grime strips along both edges of overpass walkway
  const grimeC = document.createElement('canvas');
  grimeC.width = 256;
  grimeC.height = 64;
  const gg = grimeC.getContext('2d')!;
  const edgeGrad = gg.createLinearGradient(0, 0, 256, 0);
  edgeGrad.addColorStop(0, 'rgba(32,36,42,0.42)');
  edgeGrad.addColorStop(0.14, 'rgba(42,46,52,0.16)');
  edgeGrad.addColorStop(0.32, 'rgba(42,46,52,0.0)');
  edgeGrad.addColorStop(0.68, 'rgba(42,46,52,0.0)');
  edgeGrad.addColorStop(0.86, 'rgba(42,46,52,0.16)');
  edgeGrad.addColorStop(1, 'rgba(32,36,42,0.42)');
  gg.fillStyle = edgeGrad;
  gg.fillRect(0, 0, 256, 64);
  const grimeTex = new THREE.CanvasTexture(grimeC);
  grimeTex.colorSpace = THREE.SRGBColorSpace;
  const grimeOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(5.08, 36.0),
    new THREE.MeshBasicMaterial({ map: grimeTex, transparent: true, depthWrite: false })
  );
  grimeOverlay.rotation.x = -Math.PI / 2;
  grimeOverlay.position.set(0, 0.006, 2.0);
  grimeOverlay.userData.noInk = true;
  scene.add(grimeOverlay);

  for (const pz of [-11, 1, 13]) {
    b.box(1.12, 5.1, 1.12, concretePier, -1.8, -2.95, pz, 0.04);
    b.box(1.12, 5.1, 1.12, concretePier, 1.8, -2.95, pz, 0.04);
    b.box(5.0, 0.56, 1.05, concretePier, 0, -0.82, pz, 0.03);
  }
  for (const sx of [-2.66, 2.66]) {
    b.box(0.068, 0.068, 36.0, railSteel, sx, 1.16, 2.0, 0.012);
    b.box(0.045, 0.045, 36.0, railSteel, sx, 0.68, 2.0, 0.01);
    b.box(0.045, 0.045, 36.0, railSteel, sx, 0.36, 2.0, 0.01);
    for (let z = -15.5; z <= 19.5; z += 2.2) {
      b.box(0.07, 1.04, 0.07, railSteel, sx, 0.64, z, 0.01);
    }
  }
  for (const lz of [-8.5, 4.5, 16.5]) {
    b.cyl(0.06, 4.5, railSteel, -2.75, 2.25, lz, [0, 0, 0], 12);
    b.box(1.15, 0.08, 0.1, railSteel, -2.22, 4.45, lz, 0.02, [0, 0, 0.12]);
    b.box(0.48, 0.11, 0.22, flatPaint('#eef2f7', 0.35), -1.66, 4.48, lz, 0.02);
  }

  // --- 4. Raised Tiled Akihabara Sidewalks, Curbs, Guardrails, Traffic Signal Gantries & Street Furniture ---
  // Wide left & right tiled Chuo-dori pedestrian sidewalks flanking the 18m-wide 4-lane avenue!
  for (const side of [-1, 1]) {
    const swX = side * 12.6; // road spans x = -9.0 .. +9.0, sidewalks span 9.0 .. 16.2!
    b.box(7.2, 0.22, 220.0, sidewalkTile, swX, ROAD_Y + 0.11, -55.0, 0.015);
    b.box(0.32, 0.26, 220.0, curbStone, side * 9.12, ROAD_Y + 0.13, -55.0, 0.01);
    // Authentic white Japanese roadside tubular pedestrian guardrails along Chuo-dori curb!
    for (let gz = 20; gz >= -108; gz -= 14.0) {
      if (Math.abs(gz + 11.5) < 5.5 || Math.abs(gz + 44.0) < 5.5) continue; // open at crosswalks!
      b.box(0.06, 0.06, 10.2, whiteSteel, side * 9.38, ROAD_Y + 1.02, gz, 0.008);
      b.box(0.045, 0.045, 10.2, whiteSteel, side * 9.38, ROAD_Y + 0.62, gz, 0.006);
      for (let p = -4.8; p <= 4.8; p += 2.4) {
        b.cyl(0.036, 0.92, whiteSteel, side * 9.38, ROAD_Y + 0.64, gz + p, [0, 0, 0], 8);
      }
    }
    // Tall curved Tokyo avenue streetlights along both sides of Chuo-dori
    for (let sz = 16; sz >= -112; sz -= 22.0) {
      b.cyl(0.11, 7.6, railSteel, side * 9.85, ROAD_Y + 3.8, sz, [0, 0, 0], 10, 0.075);
      b.box(2.6, 0.1, 0.1, railSteel, side * 8.65, ROAD_Y + 7.55, sz, 0.015);
      b.box(0.62, 0.14, 0.28, flatPaint('#f4f7fa', 0.28), side * 7.45, ROAD_Y + 7.46, sz, 0.01);
    }
  }

  // Cantilevered Japanese Traffic Signal Gantries at both Chuo-dori intersections (z = -8.2 & z = -40.5)!
  const greenLensMat = new THREE.MeshBasicMaterial({ color: '#2ef296' });
  const redLensMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
  const amberLensMat = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
  for (const tz of [-8.2, -40.5]) {
    for (const side of [-1, 1]) {
      b.cyl(0.14, 6.8, whiteSteel, side * 9.7, ROAD_Y + 3.4, tz, [0, 0, 0], 12);
      b.cyl(0.085, 6.2, whiteSteel, side * 6.7, ROAD_Y + 6.25, tz, [0, 0, Math.PI / 2], 10);
      // Horizontal 3-light Japanese signal housing
      b.box(1.38, 0.44, 0.34, darkMetal, side * 5.2, ROAD_Y + 6.25, tz, 0.02);
      const lensZ = tz + (side < 0 ? 0.18 : -0.18);
      const gLens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), greenLensMat);
      gLens.position.set(side * 5.2 - 0.38, ROAD_Y + 6.25, lensZ);
      if (side > 0) gLens.rotation.y = Math.PI;
      gLens.userData.noInk = true;
      const aLens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), amberLensMat);
      aLens.position.set(side * 5.2, ROAD_Y + 6.25, lensZ);
      if (side > 0) aLens.rotation.y = Math.PI;
      aLens.userData.noInk = true;
      const rLens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), redLensMat);
      rLens.position.set(side * 5.2 + 0.38, ROAD_Y + 6.25, lensZ);
      if (side > 0) rLens.rotation.y = Math.PI;
      rLens.userData.noInk = true;
      scene.add(gLens, aLens, rLens);
    }
  }

  // Iconic Akihabara Vending Machines & Bus Shelter along right & left curbs!
  for (const [vx, vz, col] of [
    [10.8, -3.5, '#d4342c'],
    [10.8, -5.0, '#1e66b8'],
    [-10.8, -19.5, '#eceff4'],
    [-10.8, -21.0, '#d4342c'],
    [10.8, -29.0, '#228b5e'],
  ] as [number, number, string][]) {
    b.box(0.82, 1.88, 1.18, flatPaint(col, 0.34, 0.22), vx, ROAD_Y + 1.16, vz, 0.03);
    b.box(0.06, 0.84, 0.92, flatPaint('#f5f7fa', 0.18), vx + (vx > 0 ? -0.42 : 0.42), ROAD_Y + 1.54, vz, 0.01);
  }

  // --- 5. Realistic Elevated JR Chuo-Sobu Railway Viaduct (z = -20.5, Ribbed Concrete Girders, Weathering & Fluted Piers!) ---
  const VIADUCT_Z = -20.5;
  b.box(130, 1.48, 6.4, concretePier, 0, 0.72, VIADUCT_Z, 0.04); // massive concrete box-girder deck
  b.box(130, 0.42, 6.72, darkMetal, 0, 0.12, VIADUCT_Z, 0.02); // lower steel girder flange & drip lip
  b.box(130, 0.24, 6.86, concreteDeck, 0, 1.38, VIADUCT_Z, 0.02); // upper cantilevered walkway cornice ledge
  b.box(130, 0.92, 0.28, concreteDeck, 0, 1.88, VIADUCT_Z + 3.12, 0.02); // front concrete sound barrier wall
  b.box(130, 0.92, 0.28, concreteDeck, 0, 1.88, VIADUCT_Z - 3.12, 0.02); // rear sound barrier wall
  b.box(130, 0.12, 0.36, concretePier, 0, 2.38, VIADUCT_Z + 3.12, 0.015); // top concrete coping cap

  // Weathered rain-streaked concrete fascia panels covering the south (+Z) girder & barrier face
  const viaductFace = new THREE.Mesh(new THREE.PlaneGeometry(128, 2.34), viaductFasciaMat);
  viaductFace.position.set(0, 1.18, VIADUCT_Z + 3.29);
  viaductFace.receiveShadow = true;
  viaductFace.userData.noInk = true;
  scene.add(viaductFace);

  // Rhythmic vertical concrete girder stiffener ribs + steel drainage conduit running across the entire span
  for (let rx = -54.6; rx <= 54.6; rx += 2.6) {
    b.box(0.24, 1.32, 0.22, concretePier, rx, 0.72, VIADUCT_Z + 3.31, 0.015);
    b.box(0.18, 0.88, 0.14, concreteDeck, rx, 1.88, VIADUCT_Z + 3.29, 0.01);
  }
  b.cyl(0.065, 126, darkMetal, 0, 0.36, VIADUCT_Z + 3.44, [0, 0, Math.PI / 2], 8); // steel rainwater drain pipe

  // Twin steel railway tracks running along top of viaduct
  for (const rz of [-1.45, -0.35, 0.75, 1.85]) {
    b.box(130, 0.12, 0.1, darkMetal, 0, 1.52, VIADUCT_Z + rz, 0.01);
  }

  // Prominent vertical concrete support piers flanking Chuo-dori avenue (±10.2m curb line!) & outer bays + catenary gantries
  const pierXs = [-43.8, -32.6, -21.4, -10.2, 10.2, 21.4, 32.6, 43.8];
  for (const px of pierXs) {
    // Fluted main concrete pier column reaching cleanly from sidewalk (ROAD_Y) up into the girder deck
    b.box(1.62, 5.55, 2.5, concretePier, px, -2.62, VIADUCT_Z, 0.04);
    // Vertical architectural concrete pier ribs on the south (+Z) face for crisp light/shadow depth
    b.box(0.28, 5.45, 0.22, concreteDeck, px - 0.56, -2.62, VIADUCT_Z + 1.32, 0.02);
    b.box(0.28, 5.45, 0.22, concreteDeck, px + 0.56, -2.62, VIADUCT_Z + 1.32, 0.02);
    // Heavy chamfered concrete pedestal plinth at sidewalk base
    b.box(1.98, 0.68, 2.9, concreteDeck, px, ROAD_Y + 0.34, VIADUCT_Z, 0.03);
    // Flared hammerhead pier cap + dark steel seismic elastomeric bearing pads under the girder
    b.box(2.38, 0.58, 3.25, concreteDeck, px, -0.14, VIADUCT_Z, 0.03);
    b.box(1.95, 0.22, 2.75, darkMetal, px, 0.24, VIADUCT_Z, 0.015);
    // Vertical rainwater downspout pipe tucked along pier edge
    b.cyl(0.06, 5.6, darkMetal, px + (px < 0 ? 0.86 : -0.86), -2.55, VIADUCT_Z + 1.05, [0, 0, 0], 8);
  }
  // Overhead steel catenary portal gantries along the viaduct span
  for (let gx = -44.8; gx <= 44.8; gx += 11.2) {
    b.box(0.24, 4.9, 0.24, railSteel, gx, 4.35, VIADUCT_Z + 2.95, 0.02);
    b.box(0.24, 4.9, 0.24, railSteel, gx, 4.35, VIADUCT_Z - 2.95, 0.02);
    b.box(0.22, 0.28, 6.2, railSteel, gx, 6.65, VIADUCT_Z, 0.02);
  }
  // Overhead electrified catenary contact wire + messenger cable spanning entire viaduct
  b.cyl(0.022, 128, darkMetal, 0, 5.72, VIADUCT_Z + 0.2, [0, 0, Math.PI / 2], 8);
  b.cyl(0.016, 128, darkMetal, 0, 6.38, VIADUCT_Z + 0.2, [0, 0, Math.PI / 2], 8);

  // Concrete Japanese Utility Poles (Denchu) with crossarms & cylindrical transformers
  const poleCoords: [number, number, number][] = [
    [-9.6, ROAD_Y, 4.5],
    [9.6, ROAD_Y, 3.2],
    [-9.6, ROAD_Y, -13.5],
    [9.6, ROAD_Y, -14.2],
    [-9.6, ROAD_Y, 18.0],
    [9.6, ROAD_Y, 17.5],
  ];
  for (const [px, py, pz] of poleCoords) {
    const h = 13.8;
    b.cyl(0.22, h, poleConcrete, px, py + h / 2, pz, [0, 0, 0], 12, 0.14);
    for (const cy of [py + h - 0.8, py + h - 2.0]) {
      b.box(2.3, 0.1, 0.1, darkMetal, px, cy, pz, 0.015);
      for (const ix of [-0.95, -0.45, 0.45, 0.95]) {
        b.cyl(0.055, 0.14, flatPaint('#f0f2f5', 0.35), px + ix, cy + 0.1, pz, [0, 0, 0], 8);
      }
    }
    b.cyl(0.28, 0.95, aiMetalMat(1, 1, '#9ca4b0', 0.55, 0.48), px + (px > 0 ? -0.42 : 0.42), py + h - 3.2, pz, [0, 0, 0], 14);
  }

  scene.add(b.done(true));

  // --- 6. Detailed 5-Car JR E231-500 Series Chuo-Sobu Line Commuter Train Gliding Across the Viaduct! ---
  const trainGroup = new THREE.Group();
  trainGroup.position.set(-22, 3.05, VIADUCT_Z + 0.25);
  const tb = new Builder();
  const trainStainless = aiMetalMat(2, 1, '#d8e0ea', 0.26, 0.84);
  const trainRoofMat = aiMetalMat(2, 1, '#8c949e', 0.48, 0.62);
  const sobuYellow = flatPaint('#f2c829', 0.32, 0.18);
  const rubberSeal = flatPaint('#1e2228', 0.84);
  const trainGlass = new THREE.MeshPhysicalMaterial({
    color: '#1b2e42',
    emissive: '#34526e',
    emissiveIntensity: 0.28,
    roughness: 0.1,
    metalness: 0.32,
    clearcoat: 0.92,
  });

  const carCount = 5;
  const carLen = 11.4;
  for (let car = 0; car < carCount; car++) {
    const cx = car * (carLen + 0.45);
    // Corrugated stainless steel car body + roof shell + under-frame equipment skirt
    tb.box(carLen, 2.74, 2.76, trainStainless, cx, 0, 0, 0.12);
    tb.box(carLen - 0.1, 0.24, 2.52, trainRoofMat, cx, 1.44, 0, 0.08);
    tb.box(carLen - 0.6, 0.48, 2.38, darkMetal, cx, -1.56, 0, 0.04);
    // Iconic canary-yellow JR Chuo-Sobu Line stripes (wide waist band + upper cant-rail stripe)
    tb.box(carLen + 0.04, 0.36, 2.8, sobuYellow, cx, -0.52, 0, 0.02);
    tb.box(carLen + 0.04, 0.18, 2.8, sobuYellow, cx, 1.08, 0, 0.02);
    // 3 pairs of recessed double sliding doors + wide passenger windows along both sides!
    for (const dx of [-3.6, 0.0, 3.6]) {
      tb.box(1.32, 1.98, 2.81, rubberSeal, cx + dx, -0.14, 0, 0.02);
      tb.box(1.24, 1.92, 2.82, trainStainless, cx + dx, -0.14, 0, 0.02);
      tb.box(0.04, 1.92, 2.84, rubberSeal, cx + dx, -0.14, 0, 0.005); // center door seam
      tb.box(0.46, 0.96, 2.84, trainGlass, cx + dx - 0.3, 0.24, 0, 0.02);
      tb.box(0.46, 0.96, 2.84, trainGlass, cx + dx + 0.3, 0.24, 0, 0.02);
    }
    for (const wx of [-5.0, -1.8, 1.8, 5.0]) {
      tb.box(1.62, 0.98, 2.82, trainGlass, cx + wx, 0.32, 0, 0.03);
    }
    // Roof HVAC condenser pod + bogie wheel trucks underneath
    tb.box(3.4, 0.34, 1.68, trainRoofMat, cx, 1.66, 0, 0.06);
    for (const bx of [-3.8, 3.8]) {
      tb.box(2.1, 0.44, 2.25, rubberSeal, cx + bx, -1.68, 0, 0.04);
      tb.cyl(0.36, 2.36, darkMetal, cx + bx - 0.62, -1.72, 0, [Math.PI / 2, 0, 0], 14);
      tb.cyl(0.36, 2.36, darkMetal, cx + bx + 0.62, -1.72, 0, [Math.PI / 2, 0, 0], 14);
    }
    // Flexible inter-car rubber gangway bellows
    if (car < carCount - 1) {
      tb.box(0.54, 2.32, 1.92, rubberSeal, cx + carLen * 0.5 + 0.22, -0.04, 0, 0.04);
    }
    // Overhead diamond pantograph on cars 1 & 3 reaching up to the catenary contact wire!
    if (car === 1 || car === 3) {
      tb.box(1.1, 0.14, 1.35, darkMetal, cx + 2.8, 1.62, 0, 0.02);
      tb.box(0.06, 1.15, 0.06, railSteel, cx + 2.55, 2.15, 0, 0.008, [0, 0, -0.45]);
      tb.box(0.06, 1.15, 0.06, railSteel, cx + 3.05, 2.15, 0, 0.008, [0, 0, 0.45]);
      tb.box(0.12, 0.08, 1.72, darkMetal, cx + 2.8, 2.66, 0, 0.01); // collector shoe
    }
  }
  // Sloped Lead Cab Face + LED Destination Sign + Headlights on Front Car (+X end)
  const frontX = (carCount - 1) * (carLen + 0.45) + carLen * 0.5;
  tb.box(0.45, 2.62, 2.74, whiteSteel, frontX + 0.18, -0.02, 0, 0.1);
  tb.box(0.28, 1.16, 2.42, trainGlass, frontX + 0.34, 0.38, 0, 0.06);
  tb.box(0.38, 0.42, 2.48, darkMetal, frontX + 0.3, -1.32, 0, 0.04); // front cowcatcher skirt
  trainGroup.add(tb.done(true));

  const sobuDestTex = createTrainDestTex('秋葉原・新宿', 'CHUO-SOBU LINE', '#ffcf38');
  const destFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.3),
    new THREE.MeshBasicMaterial({ map: sobuDestTex })
  );
  destFace.rotation.y = Math.PI / 2;
  destFace.position.set(frontX + 0.49, 0.72, 0);
  destFace.userData.noInk = true;
  trainGroup.add(destFace);

  const hlMat = new THREE.MeshBasicMaterial({ color: '#fff7d6' });
  for (const hz of [-0.88, 0.88]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.28), hlMat);
    hl.position.set(frontX + 0.42, -0.58, hz);
    hl.userData.noInk = true;
    trainGroup.add(hl);
  }
  scene.add(trainGroup);

  // --- 7. Yellow Tactile Paving on Overpass + Real-Life Photographic Multi-Lane Chuo-dori Asphalt Road ---
  const tactileTex = createTactilePavingTex();
  const tactileMat = new THREE.MeshStandardMaterial({ map: tactileTex, roughness: 0.72 });
  for (const tx of [-1.62, 1.62]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 35.4), tactileMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(tx, 0.008, 2.0);
    strip.receiveShadow = true;
    strip.userData.noInk = true;
    scene.add(strip);
  }

  // Vast urban ground plane & real-life photographic Tokyo asphalt road surface!
  const cityGround = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 260),
    aiTokyoRoadMat(16, 18, '#7a8088')
  );
  cityGround.rotation.x = -Math.PI / 2;
  cityGround.position.set(0, ROAD_Y - 0.04, -55);
  cityGround.receiveShadow = true;
  cityGround.userData.noInk = true;
  scene.add(cityGround);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(18.2, 230),
    aiTokyoRoadMat(3.4, 28.0, '#c2c7ce')
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, ROAD_Y, -55);
  road.receiveShadow = true;
  road.userData.noInk = true;
  scene.add(road);

  // Authentic Crisp Japanese Chuo-dori Road Markings (Merged into 2 draw calls for blazing speed!)
  const whiteLineMat = flatPaint('#eae7dc', 0.84);
  const amberLineMat = flatPaint('#e6aa28', 0.8);
  const marks = new Builder();
  for (const ox of [-0.14, 0.14]) {
    marks.box(0.14, 0.012, 215, amberLineMat, ox, ROAD_Y + 0.014, -55, 0);
  }
  for (const ex of [-8.6, 8.6]) {
    marks.box(0.16, 0.012, 215, whiteLineMat, ex, ROAD_Y + 0.014, -55, 0);
  }
  for (const lx of [-4.4, 4.4]) {
    for (let dz = 38; dz >= -145; dz -= 7.2) {
      if (Math.abs(dz + 11.5) < 4.5 || Math.abs(dz + 44.0) < 4.5) continue;
      marks.box(0.15, 0.012, 3.6, whiteLineMat, lx, ROAD_Y + 0.014, dz, 0);
    }
  }
  for (const cwz of [-11.5, -44.0]) {
    for (let i = -7; i <= 7; i++) {
      marks.box(0.56, 0.012, 3.8, whiteLineMat, i * 1.12, ROAD_Y + 0.016, cwz, 0);
    }
    marks.box(8.2, 0.012, 0.42, whiteLineMat, -4.3, ROAD_Y + 0.016, cwz + 3.4, 0);
    marks.box(8.2, 0.012, 0.42, whiteLineMat, 4.3, ROAD_Y + 0.016, cwz - 3.4, 0);
  }
  const marksGroup = marks.done(false);
  marksGroup.traverse((o) => {
    o.userData.noInk = true;
  });
  scene.add(marksGroup);

  // --- 8. Iconic 1962 Radio Kaikan Building (Photorealistic Showa Ceramic Tile + Detailed Storefront & Rooftop!) ---
  const rkGroup = new THREE.Group();
  rkGroup.position.set(22.2, ROAD_Y, -31.0);
  rkGroup.rotation.y = -0.1;

  const rkTileMat = aiAkibaTileMat(4.5, 7, '#f2e8d4');
  const rkBody = new THREE.Mesh(new THREE.BoxGeometry(13.6, 23.6, 11.4), rkTileMat);
  rkBody.position.set(0, 11.8, 0);
  rkBody.castShadow = true;
  rkBody.receiveShadow = true;
  rkGroup.add(rkBody);

  const rkTrim = new Builder();
  const rkConcrete = aiConcreteWallMat(2, 1, '#b6aa98', 0.03);
  const rkDark = aiMetalMat(1, 1, '#4c5460', 0.42, 0.6);
  const winGlass = new THREE.MeshPhysicalMaterial({
    color: '#233f5a',
    roughness: 0.08,
    metalness: 0.38,
    clearcoat: 0.94,
  });
  const winWarmLit = new THREE.MeshStandardMaterial({
    color: '#ffe3a8',
    emissive: '#ffbe5c',
    emissiveIntensity: 0.58,
    roughness: 0.2,
  });

  // Ground-floor glass retail arcade + awning canopy
  rkTrim.box(13.8, 3.6, 11.6, rkConcrete, 0, 1.8, 0, 0.02);
  rkTrim.box(12.2, 2.8, 0.2, shopGlassMat, 0, 1.5, 5.82, 0.01);
  rkTrim.box(13.6, 0.26, 1.6, flatPaint('#8c2020', 0.55), 0, 3.45, 6.2, 0.02);

  for (let floor = 0; floor < 6; floor++) {
    const fy = 5.4 + floor * 2.98;
    rkTrim.box(14.0, 0.34, 11.8, rkConcrete, 0, fy - 1.22, 0, 0.02);
    for (let col = 0; col < 5; col++) {
      const wx = -4.8 + col * 2.4;
      const lit = (floor + col * 3) % 4 === 0;
      rkTrim.box(1.72, 1.68, 0.16, rkDark, wx, fy, 5.72, 0.02);
      rkTrim.box(1.54, 1.48, 0.08, lit ? winWarmLit : winGlass, wx, fy, 5.78, 0.01);
    }
  }
  rkTrim.box(14.1, 0.78, 11.9, rkConcrete, 0, 23.8, 0, 0.04);
  rkTrim.box(5.0, 3.1, 4.4, rkConcrete, 2.4, 25.4, -1.2, 0.05);
  rkTrim.box(0.26, 4.4, 0.26, darkMetal, -4.6, 26.0, 4.6, 0.02);
  rkTrim.box(0.26, 4.4, 0.26, darkMetal, 4.6, 26.0, 4.6, 0.02);
  rkGroup.add(rkTrim.done(true));

  const rkSignTex = createBillboardTex({
    title: 'RADIO KAIKAN',
    sub: 'AKIHABARA // EST. 1962',
    bg: '#9c191e',
    fg: '#ffffff',
    accent: '#ffdb5c',
    vertical: false,
  });
  const rkSign = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 3.2, 0.6),
    new THREE.MeshStandardMaterial({
      map: rkSignTex,
      emissive: '#e63a35',
      emissiveMap: rkSignTex,
      emissiveIntensity: 0.22,
      roughness: 0.45,
    })
  );
  rkSign.position.set(0, 26.2, 4.8);
  rkGroup.add(rkSign);
  scene.add(rkGroup);

  // --- 9. EXPANDED PHOTOREALISTIC AKIHABARA COMMERCIAL SKYLINE (24+ REALISTIC TOKYO BUILDINGS!) ---
  interface BuildingSpec {
    x: number;
    z: number;
    w: number;
    h: number;
    d: number;
    tint: string;
    awning?: string;
    isTile?: boolean;
    sign?: { title: string; sub: string; bg: string; fg: string; accent: string; side: 'left' | 'right' | 'front' };
  }

  const buildings: BuildingSpec[] = [
    // West Side of Chuo-dori (Foreground -> Midground -> Deep Horizon)
    {
      x: -21.5,
      z: 9.0,
      w: 10.6,
      h: 20.5,
      d: 12.0,
      tint: '#dce2e8',
      awning: '#1e508a',
      sign: { title: 'SEGAARCADE', sub: '1F-6F', bg: '#184490', fg: '#ffffff', accent: '#4ce2ff', side: 'right' },
    },
    {
      x: -21.2,
      z: -6.5,
      w: 10.4,
      h: 24.0,
      d: 12.2,
      tint: '#e4ddd2',
      awning: '#b82c26',
      sign: { title: 'AKIBATECH', sub: 'PC', bg: '#15468a', fg: '#ffffff', accent: '#54e2ff', side: 'right' },
    },
    {
      x: -22.2,
      z: -32.0,
      w: 11.8,
      h: 27.5,
      d: 12.4,
      tint: '#d6dce4',
      awning: '#216e54',
      isTile: true,
      sign: { title: 'BRAUNCRT', sub: 'TV', bg: '#216e54', fg: '#fff4d6', accent: '#ffd359', side: 'right' },
    },
    {
      x: -21.8,
      z: -48.5,
      w: 11.4,
      h: 22.8,
      d: 12.6,
      tint: '#e0d8cc',
      awning: '#c94c24',
      sign: { title: 'SOFMAPPC', sub: 'DUTYFREE', bg: '#1c5ea8', fg: '#ffffff', accent: '#ffd84c', side: 'right' },
    },
    {
      x: -22.5,
      z: -65.0,
      w: 12.4,
      h: 29.5,
      d: 13.0,
      tint: '#cfd8e2',
      sign: { title: 'DENKIPARTS', sub: '2F-8F', bg: '#c9382b', fg: '#ffffff', accent: '#ffe169', side: 'right' },
    },
    {
      x: -23.0,
      z: -84.0,
      w: 13.2,
      h: 34.0,
      d: 14.0,
      tint: '#d8dee6',
      sign: { title: 'ANIMEWORLD', sub: 'SHOP', bg: '#6e2896', fg: '#ffffff', accent: '#ff78d4', side: 'right' },
    },
    { x: -24.0, z: -106.0, w: 14.5, h: 38.0, d: 14.5, tint: '#c5d0dc' },
    { x: -38.0, z: -18.0, w: 14.0, h: 28.0, d: 15.0, tint: '#cfd4dc' },
    { x: -39.0, z: -44.0, w: 15.0, h: 33.0, d: 16.0, tint: '#d8d2c8' },
    { x: -40.0, z: -76.0, w: 16.0, h: 40.0, d: 16.0, tint: '#c2ccd8' },

    // East Side of Chuo-dori (Foreground -> Midground -> Deep Horizon, beside Radio Kaikan!)
    {
      x: 21.5,
      z: 9.5,
      w: 10.6,
      h: 19.0,
      d: 12.0,
      tint: '#e2dcd0',
      awning: '#26664c',
      sign: { title: 'MAYQUEEN', sub: 'CAFE', bg: '#b83268', fg: '#ffffff', accent: '#ffd4e8', side: 'left' },
    },
    {
      x: 21.4,
      z: -6.5,
      w: 10.6,
      h: 21.5,
      d: 12.0,
      tint: '#d4dce6',
      awning: '#1b6d96',
      sign: { title: 'LABPARTS', sub: 'OPEN', bg: '#1b6d96', fg: '#ffffff', accent: '#80f5ff', side: 'left' },
    },
    {
      x: 22.0,
      z: -48.5,
      w: 11.8,
      h: 26.5,
      d: 12.6,
      tint: '#ddd7cc',
      awning: '#d9691e',
      sign: { title: 'ANIMEHOBBY', sub: 'SHOP', bg: '#d9691e', fg: '#ffffff', accent: '#fff08a', side: 'left' },
    },
    {
      x: 22.4,
      z: -66.0,
      w: 12.4,
      h: 31.0,
      d: 13.0,
      tint: '#cfd7e2',
      sign: { title: 'GAMECENTER', sub: 'ARCADE', bg: '#4e2a82', fg: '#ffffff', accent: '#ff70c8', side: 'left' },
    },
    {
      x: 23.0,
      z: -85.0,
      w: 13.2,
      h: 35.5,
      d: 14.0,
      tint: '#dad6ce',
      sign: { title: 'YODOBASHI', sub: 'CAMERA', bg: '#1a2d5c', fg: '#ffffff', accent: '#f4c842', side: 'left' },
    },
    { x: 24.0, z: -107.0, w: 14.5, h: 42.0, d: 15.0, tint: '#c4cfdc' },
    { x: 38.5, z: -16.0, w: 14.0, h: 27.0, d: 15.0, tint: '#d4dae2' },
    { x: 39.5, z: -46.0, w: 15.0, h: 35.0, d: 16.0, tint: '#dad4c8' },
    { x: 40.5, z: -78.0, w: 16.0, h: 44.0, d: 16.0, tint: '#c0cbd8' },

    // Distant Tokyo Horizon Skyline Backdrop Towers closing the far -Z vista realistically!
    { x: -11.0, z: -128.0, w: 16.0, h: 48.0, d: 14.0, tint: '#b8c4d4' },
    { x: 10.5, z: -134.0, w: 17.0, h: 52.0, d: 14.0, tint: '#bec8d4' },
    { x: -34.0, z: -126.0, w: 18.0, h: 44.0, d: 15.0, tint: '#c0c8d2' },
    { x: 35.0, z: -128.0, w: 18.0, h: 46.0, d: 15.0, tint: '#c4cad2' },
  ];

  const archDetail = new Builder();
  const officeTex = createOfficeFacadeTex();
  const billboardEntries: { mat: THREE.MeshStandardMaterial; neonTex: THREE.CanvasTexture }[] = [];
  const beaconMat = new THREE.MeshBasicMaterial({ color: '#ff3428' });

  for (const bd of buildings) {
    const isHorizonTower = bd.z <= -120;
    const rx = Math.max(1.5, Math.round((bd.w / 6.0) * 2) / 2);
    const ry = Math.max(2.0, Math.round((bd.h / 7.0) * 2) / 2);
    const facMat = isHorizonTower
      ? new THREE.MeshStandardMaterial({
          map: createSkylineTowerGridTex(bd.tint, bd.w > 16.5 ? 7 : 6, Math.round(bd.h / 3.4)),
          roughness: 0.48,
          metalness: 0.22,
        })
      : bd.isTile
        ? aiAkibaTileMat(rx, ry, bd.tint)
        : aiTokyoFacadeMat(rx, ry, bd.tint);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bd.w, bd.h, bd.d), facMat);
    mesh.position.set(bd.x, ROAD_Y + bd.h / 2, bd.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const roofY = ROAD_Y + bd.h;
    // Architectural realism: concrete rooftop parapet, elevator penthouse, HVAC chiller units & radio mast!
    archDetail.box(bd.w + 0.36, 0.65, bd.d + 0.36, concreteDeck, bd.x, roofY + 0.3, bd.z, 0.03);
    archDetail.box(
      bd.w * 0.36,
      2.3,
      bd.d * 0.32,
      concretePier,
      bd.x - bd.w * 0.18,
      roofY + 1.35,
      bd.z,
      0.04
    );
    archDetail.box(
      bd.w * 0.22,
      1.15,
      bd.d * 0.2,
      railSteel,
      bd.x + bd.w * 0.22,
      roofY + 0.85,
      bd.z + bd.d * 0.12,
      0.02
    );
    archDetail.cyl(0.06, 4.8, darkMetal, bd.x + bd.w * 0.14, roofY + 2.8, bd.z - bd.d * 0.18, [0, 0, 0], 6);

    // Extra crisp 3D structural ribs, rooftop AC chiller banks, elevated water tanks & tall antennas on the center twin background towers!
    if (isHorizonTower) {
      const faceZ = bd.z + bd.d * 0.5 + 0.14;
      // Vertical concrete corner & center pilasters + horizontal floor cornice bands so windows read cleanly in haze
      for (const pxOff of [-0.46, -0.15, 0.15, 0.46]) {
        archDetail.box(0.55, bd.h - 1.2, 0.36, concretePier, bd.x + bd.w * pxOff, ROAD_Y + bd.h / 2, faceZ, 0.02);
      }
      for (let fy = ROAD_Y + 8.0; fy < roofY - 1.5; fy += 6.8) {
        archDetail.box(bd.w + 0.24, 0.42, 0.38, concreteDeck, bd.x, fy, faceZ, 0.02);
      }
      // Tall stepped rooftop mechanical penthouse + louver screen wall
      archDetail.box(bd.w * 0.52, 4.2, bd.d * 0.42, concretePier, bd.x - bd.w * 0.14, roofY + 2.1, bd.z, 0.04);
      archDetail.box(bd.w * 0.44, 2.2, 0.35, darkMetal, bd.x - bd.w * 0.14, roofY + 2.3, bd.z + bd.d * 0.24, 0.02);
      // Japanese elevated rooftop water tank on steel tripod frame
      const wtX = bd.x + bd.w * 0.26;
      const wtZ = bd.z + bd.d * 0.12;
      for (const lx of [-1.1, 1.1]) {
        archDetail.cyl(0.14, 2.2, darkMetal, wtX + lx, roofY + 1.1, wtZ, [0, 0, 0], 6);
      }
      archDetail.cyl(1.75, 2.8, whiteSteel, wtX, roofY + 3.4, wtZ, [0, 0, 0], 14);
      archDetail.cyl(1.88, 0.28, railSteel, wtX, roofY + 4.88, wtZ, [0, 0, 0], 14);
      // Bank of rooftop industrial HVAC chillers with twin dark condenser fan housings
      for (let ac = 0; ac < 3; ac++) {
        const ax = bd.x - bd.w * 0.34 + ac * 2.4;
        archDetail.box(1.85, 1.65, 2.2, railSteel, ax, roofY + 0.95, bd.z + bd.d * 0.28, 0.02);
        archDetail.cyl(0.62, 0.22, darkMetal, ax, roofY + 1.85, bd.z + bd.d * 0.28, [0, 0, 0], 10);
      }
      // Twin tall Tokyo broadcast/telecom antenna masts + horizontal crossbars + red aviation warning beacons!
      const mastSpecs: [number, number][] = [
        [bd.x - bd.w * 0.22, 13.5],
        [bd.x + bd.w * 0.08, 9.6],
      ];
      for (const [mx, mh] of mastSpecs) {
        archDetail.cyl(0.24, mh, darkMetal, mx, roofY + 4.2 + mh * 0.5, bd.z, [0, 0, 0], 8, 0.08);
        archDetail.box(2.8, 0.16, 0.16, railSteel, mx, roofY + 4.2 + mh * 0.58, bd.z, 0.01);
        archDetail.box(2.0, 0.14, 0.14, railSteel, mx, roofY + 4.2 + mh * 0.78, bd.z, 0.01);
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), beaconMat);
        beacon.position.set(mx, roofY + 4.2 + mh + 0.28, bd.z);
        beacon.userData.noInk = true;
        scene.add(beacon);
      }
    }

    // Ground-floor glass retail storefront & projecting shop awning facing Chuo-dori!
    if (bd.awning && Math.abs(bd.x) < 28) {
      const inward = bd.x < 0 ? 1 : -1;
      const faceX = bd.x + inward * (bd.w * 0.5 + 0.08);
      archDetail.box(0.2, 3.2, bd.d - 1.2, shopGlassMat, faceX, ROAD_Y + 1.8, bd.z, 0.01);
      archDetail.box(1.5, 0.28, bd.d - 0.6, flatPaint(bd.awning, 0.58), faceX + inward * 0.72, ROAD_Y + 3.55, bd.z, 0.02);
    }

    if (bd.sign) {
      const tex = createBillboardTex({
        title: bd.sign.title,
        sub: bd.sign.sub,
        bg: bd.sign.bg,
        fg: bd.sign.fg,
        accent: bd.sign.accent,
        vertical: true,
      });
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: new THREE.Color(bd.sign.accent),
        emissiveMap: tex,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      });
      billboardEntries.push({ mat, neonTex: tex });
      const signMesh = new THREE.Mesh(new THREE.BoxGeometry(2.55, 10.4, 0.48), mat);
      const sy = ROAD_Y + bd.h * 0.62;
      if (bd.sign.side === 'right') {
        signMesh.position.set(bd.x + bd.w / 2 + 1.38, sy, bd.z + bd.d * 0.32);
      } else if (bd.sign.side === 'left') {
        signMesh.position.set(bd.x - bd.w / 2 - 1.38, sy, bd.z + bd.d * 0.32);
      } else {
        signMesh.position.set(bd.x + bd.w * 0.16, sy, bd.z + bd.d / 2 + 0.36);
      }
      scene.add(signMesh);
    }
  }
  scene.add(archDetail.done(true));

  // Distant WWIII Horizon Smoke Plumes & Crimson Ember Light (visible only in 'wwiii' mood)
  const wwiiiGroup = new THREE.Group();
  const smokeTex = getBlobTex();
  const smokePlumes: { sprite: THREE.Sprite; baseX: number; baseY: number; speed: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const smMat = new THREE.SpriteMaterial({
      map: smokeTex,
      color: i % 3 === 0 ? '#5c2418' : '#252932',
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(smMat);
    const bx = -36 + i * 4.8;
    const by = 8 + (i % 4) * 5.2;
    sp.position.set(bx, by, -112 - (i % 3) * 14);
    sp.scale.set(22 + (i % 4) * 5, 28 + (i % 3) * 7, 1);
    wwiiiGroup.add(sp);
    smokePlumes.push({ sprite: sp, baseX: bx, baseY: by, speed: 0.4 + (i % 3) * 0.18 });
  }
  const fireHorizonLight = new THREE.DirectionalLight('#ff561c', 2.4);
  fireHorizonLight.position.set(0, 8, -95);
  wwiiiGroup.add(fireHorizonLight);
  wwiiiGroup.visible = false;
  scene.add(wwiiiGroup);

  // --- 10. Dense Crisscrossing Japanese Overhead Power Lines ---
  const wireMat = ropeMat('#1c202a', { pitch: 0.2, contrast: 0.15, rough: 0.72, sway: 0.032 });
  const wires = new Ropes();
  const wireSpans: [[number, number, number], [number, number, number], number][] = [
    [[-9.6, 7.6, 4.5], [-9.6, 7.6, -13.5], 0.65],
    [[-9.1, 6.4, 4.5], [-9.1, 6.4, -13.5], 0.55],
    [[-9.6, 7.6, 4.5], [-9.6, 7.6, 18.0], 0.58],
    [[9.6, 7.6, 3.2], [9.6, 7.6, -14.2], 0.68],
    [[9.1, 6.4, 3.2], [9.1, 6.4, -14.2], 0.55],
    [[9.6, 7.6, 3.2], [9.6, 7.6, 17.5], 0.56],
    [[-9.6, 7.6, 4.5], [9.6, 7.6, 3.2], 0.88],
    [[-9.6, 6.4, 4.5], [9.6, 6.4, 3.2], 0.78],
    [[-9.6, 7.6, -13.5], [9.6, 7.6, -14.2], 0.84],
    [[-9.6, 6.4, -13.5], [9.6, 6.4, -14.2], 0.72],
    [[-9.6, 7.6, 18.0], [9.6, 7.6, 17.5], 0.85],
    [[9.6, 7.6, -14.2], [16.2, 8.8, -19.5], 0.52],
    [[-9.6, 7.6, -13.5], [-16.2, 8.8, -19.0], 0.52],
  ];
  for (const [a, c, sag] of wireSpans) {
    wires.rope(a, c, { sag, r: 0.022, n: 12 });
  }
  scene.add(wires.mesh(wireMat, false));

  contactShadow(scene, 0, ROAD_Y + 0.02, 2.0, 6.4, 18.0, 0.34, '#242a3b');
  inkOutline(scene, { width: 0.013, min: 0.8, max: 2.2 });

  // --- 11. High-Contrast 4200K Late-Afternoon Sun + 6500K Sky Bounce ---
  const hemi = new THREE.HemisphereLight('#8ec4ff', '#9c7d65', 0.88);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight('#ffc884', 3.25);
  sunKey.position.set(-34, 28, -22);
  sunKey.target.position.set(2, 2, -16);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(2048, 2048);
  sunKey.shadow.bias = -0.0005;
  sunKey.shadow.camera.near = 2;
  sunKey.shadow.camera.far = 140;
  sunKey.shadow.camera.left = -46;
  sunKey.shadow.camera.right = 46;
  sunKey.shadow.camera.top = 42;
  sunKey.shadow.camera.bottom = -26;
  scene.add(sunKey, sunKey.target);

  const skyBounce = new THREE.DirectionalLight('#8ac4ff', 1.02);
  skyBounce.position.set(24, 16, 22);
  scene.add(skyBounce);

  let isErased = false;
  const rkSignMat = rkSign.material as THREE.MeshStandardMaterial;

  const update = (mood: AkibaMoodId, elapsed: number) => {
    ropeTime.value = elapsed;
    const trainX = mood === 'wwiii' ? -24 : ((elapsed * 5.2 + 24) % 148) - 88;
    trainGroup.position.x = trainX;

    const wantErased = mood === 'wwiii';
    if (wantErased !== isErased) {
      isErased = wantErased;
      billboardEntries.forEach(({ mat, neonTex }) => {
        mat.map = wantErased ? officeTex : neonTex;
        mat.emissiveMap = wantErased ? null : neonTex;
        mat.needsUpdate = true;
      });
      rkSignMat.map = wantErased ? officeTex : rkSignTex;
      rkSignMat.emissiveMap = wantErased ? null : rkSignTex;
      rkSignMat.needsUpdate = true;
    }

    wwiiiGroup.visible = wantErased;
    if (wantErased) {
      smokePlumes.forEach((p, idx) => {
        p.sprite.position.y = p.baseY + ((elapsed * p.speed + idx * 1.3) % 9.5);
        p.sprite.position.x = p.baseX + Math.sin(elapsed * 0.35 + idx) * 1.8;
      });
    }

    if (mood === 'wwiii') {
      skyMat.uniforms.uTint.value.set('#ffffff');
      skyMat.uniforms.uWwiii.value = 1.0;
      (scene.fog as THREE.Fog).color.set('#313948');
      hemi.color.set('#6884a6');
      hemi.groundColor.set('#282026');
      hemi.intensity = 0.58;
      sunKey.color.set('#8aa4c4');
      sunKey.intensity = 0.82;
      skyBounce.color.set('#f0521a');
      skyBounce.intensity = 1.25;
      rkSignMat.emissiveIntensity = 0.0;
      billboardEntries.forEach(({ mat }) => (mat.emissiveIntensity = 0.0));
    } else if (mood === 'twilight') {
      skyMat.uniforms.uTint.value.set('#7a6a9c');
      skyMat.uniforms.uWwiii.value = 0.0;
      (scene.fog as THREE.Fog).color.set('#302b48');
      hemi.color.set('#647ac4');
      hemi.groundColor.set('#2c243d');
      hemi.intensity = 0.55;
      sunKey.color.set('#ff824a');
      sunKey.intensity = 1.65;
      skyBounce.color.set('#5fa4f5');
      skyBounce.intensity = 0.85;
      rkSignMat.emissiveIntensity = 1.35;
      billboardEntries.forEach(({ mat }) => (mat.emissiveIntensity = 1.25));
    } else {
      skyMat.uniforms.uTint.value.set('#ffffff');
      skyMat.uniforms.uWwiii.value = 0.0;
      (scene.fog as THREE.Fog).color.set('#dec6b2');
      hemi.color.set('#8ec4ff');
      hemi.groundColor.set('#9c7d65');
      hemi.intensity = 0.88;
      sunKey.color.set('#ffc884');
      sunKey.intensity = 3.25;
      skyBounce.color.set('#8ac4ff');
      skyBounce.intensity = 1.02;
      rkSignMat.emissiveIntensity = 0.22;
      billboardEntries.forEach(({ mat }) => (mat.emissiveIntensity = 0.28));
    }
  };

  return { scene, update };
}
