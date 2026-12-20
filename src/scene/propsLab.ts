// Authentic, richly detailed Future Gadget Lab & Divergence Meter props using AI-generated PBR textures.
// Zero characters anywhere — pure lived-in Steins;Gate Room 201 props & mad-scientist clutter.
import * as THREE from 'three';
import { Builder, Ropes, flatPaint, paintedMetal, ropeMat, roundedBox } from '../kit/painted';
import { aiMetalMat, aiSofaFabricMat, aiWoodMat } from './aiMaterials';
import {
  createCardboardBoxTex,
  createCorkboardTex,
  createCrtScreenTex,
  createDrPepperCanTex,
  createMeterNameplateTex,
  createMicrowavePanelTex,
  createNixieDigitTex,
  createNotebookTex,
  createOscilloscopeTex,
} from './textures';

export interface PhoneWaveRig {
  group: THREE.Group;
  turntable: THREE.Group;
  arcs: THREE.Mesh[];
  cavityLight: THREE.PointLight;
  ledGreen: THREE.MeshStandardMaterial;
  ledRed: THREE.MeshStandardMaterial;
  update: (elapsed: number, surgeIntensity: number, spinSpeed?: number) => void;
}

/** Future Gadget #8 — PhoneWave with AI brushed metal, spinning yellow + green gel-bananas, duct-taped flip phone & cyan arcs */
export function buildPhoneWave(): PhoneWaveRig {
  const group = new THREE.Group();
  const b = new Builder();

  const shellCream = flatPaint('#dfd6c4', 0.46, 0.12);
  const darkMetal = aiMetalMat(1, 1, '#9ca5b2', 0.4, 0.65);
  const trimGrey = aiMetalMat(1, 1, '#b8c0cc', 0.45, 0.48);
  const chrome = paintedMetal('#d2dae4', { rough: 0.2, metal: 0.85 });
  const ductTape = flatPaint('#959ca8', 0.44, 0.22);
  const silverPhone = paintedMetal('#d6dee8', { rough: 0.22, metal: 0.78 });
  const rubber = flatPaint('#1e2026', 0.88, 0.05);

  // Rubber feet
  for (const fx of [-0.23, 0.23]) {
    for (const fz of [-0.14, 0.14]) {
      b.cyl(0.022, 0.02, rubber, fx, 0.01, fz);
    }
  }
  const y0 = 0.02;
  b.box(0.56, 0.036, 0.4, shellCream, 0, y0 + 0.018, 0, 0.012);
  b.box(0.56, 0.042, 0.4, shellCream, 0, y0 + 0.319, 0, 0.014);
  b.box(0.045, 0.29, 0.4, shellCream, -0.258, y0 + 0.17, 0, 0.01);
  b.box(0.145, 0.29, 0.4, shellCream, 0.208, y0 + 0.17, 0, 0.012);
  b.box(0.54, 0.29, 0.045, darkMetal, 0, y0 + 0.17, -0.178, 0.008);

  // Top vents
  for (let i = 0; i < 6; i++) {
    b.box(0.24, 0.008, 0.014, trimGrey, -0.05, y0 + 0.342, -0.09 + i * 0.032, 0.003);
  }

  // Door frame & brushed handle
  const doorZ = 0.202;
  b.box(0.39, 0.036, 0.026, trimGrey, -0.078, y0 + 0.305, doorZ, 0.008);
  b.box(0.39, 0.036, 0.026, trimGrey, -0.078, y0 + 0.038, doorZ, 0.008);
  b.box(0.034, 0.28, 0.026, trimGrey, -0.258, y0 + 0.17, doorZ, 0.008);
  b.box(0.034, 0.28, 0.026, trimGrey, 0.102, y0 + 0.17, doorZ, 0.008);
  b.box(0.022, 0.18, 0.024, chrome, 0.088, y0 + 0.17, doorZ + 0.026, 0.008);
  b.box(0.022, 0.02, 0.028, darkMetal, 0.088, y0 + 0.245, doorZ + 0.014, 0.004);
  b.box(0.022, 0.02, 0.028, darkMetal, 0.088, y0 + 0.095, doorZ + 0.014, 0.004);

  // Side circuit box & Time Leap port
  b.box(0.034, 0.08, 0.12, darkMetal, 0.292, y0 + 0.22, -0.05, 0.006);
  b.cyl(0.016, 0.024, chrome, 0.312, y0 + 0.23, -0.07, [0, 0, Math.PI / 2]);
  b.cyl(0.016, 0.024, chrome, 0.312, y0 + 0.19, -0.03, [0, 0, Math.PI / 2]);

  // Duct-taped silver flip phone on right side
  b.box(0.026, 0.115, 0.054, silverPhone, 0.294, y0 + 0.115, 0.07, 0.007, [0.06, 0, -0.04]);
  b.box(0.018, 0.064, 0.044, darkMetal, 0.304, y0 + 0.132, 0.07, 0.003, [0.06, 0, -0.04]);
  b.cyl(0.004, 0.045, darkMetal, 0.296, y0 + 0.19, 0.092);
  b.box(0.038, 0.024, 0.12, ductTape, 0.29, y0 + 0.145, 0.072, 0.003, [0.18, 0, 0]);
  b.box(0.038, 0.024, 0.12, ductTape, 0.29, y0 + 0.085, 0.068, 0.003, [-0.12, 0, 0]);

  group.add(b.done());

  const panelMat = new THREE.MeshStandardMaterial({
    map: createMicrowavePanelTex(),
    emissive: new THREE.Color('#2de392'),
    emissiveMap: createMicrowavePanelTex(),
    emissiveIntensity: 0.45,
    roughness: 0.36,
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.132, 0.265), panelMat);
  panel.position.set(0.205, y0 + 0.17, 0.202);
  panel.userData.noInk = true;
  group.add(panel);

  const ledGreen = new THREE.MeshStandardMaterial({
    color: '#34ff8a',
    emissive: '#22ff78',
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const ledRed = new THREE.MeshStandardMaterial({
    color: '#ff4338',
    emissive: '#ff281e',
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  const ledG = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), ledGreen);
  ledG.position.set(0.165, y0 + 0.308, 0.204);
  ledG.userData.noInk = true;
  const ledR = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), ledRed);
  ledR.position.set(0.195, y0 + 0.308, 0.204);
  ledR.userData.noInk = true;
  group.add(ledG, ledR);

  const copperMat = paintedMetal('#d97834', { rough: 0.24, metal: 0.85 });
  const wires = new Ropes()
    .line(
      [
        new THREE.Vector3(0.302, y0 + 0.16, 0.08),
        new THREE.Vector3(0.34, y0 + 0.22, 0.06),
        new THREE.Vector3(0.315, y0 + 0.24, -0.04),
      ],
      0.0055
    )
    .line(
      [
        new THREE.Vector3(0.302, y0 + 0.08, 0.05),
        new THREE.Vector3(0.35, y0 + 0.12, -0.02),
        new THREE.Vector3(0.315, y0 + 0.19, -0.03),
      ],
      0.005
    )
    .line(
      [
        new THREE.Vector3(0.28, y0 + 0.32, 0.04),
        new THREE.Vector3(0.33, y0 + 0.35, 0.01),
        new THREE.Vector3(0.315, y0 + 0.23, -0.06),
      ],
      0.0045
    )
    .mesh(copperMat);
  group.add(wires);

  // Turntable + iconic bunch of yellow bananas with 1 translucent green "Gel-Bana"!
  const turntable = new THREE.Group();
  turntable.position.set(-0.075, y0 + 0.052, 0.01);
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.125, 0.012, 24),
    new THREE.MeshPhysicalMaterial({
      color: '#d9f4ff',
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.52,
    })
  );
  plate.userData.noInk = true;
  turntable.add(plate);

  const banMat = flatPaint('#f0c83a', 0.45);
  const gelBanaMat = new THREE.MeshPhysicalMaterial({
    color: '#5be36b',
    emissive: '#1e6e2b',
    emissiveIntensity: 0.35,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.86,
  });
  const stemMat = flatPaint('#5b4628', 0.8);
  const banGroup = new THREE.Group();
  banGroup.position.y = 0.015;
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.28;
    const pts = [
      new THREE.Vector3(-0.065, 0.022, a * 0.12),
      new THREE.Vector3(-0.02, 0.058 + i * 0.004, a * 0.14),
      new THREE.Vector3(0.038, 0.048, a * 0.12),
      new THREE.Vector3(0.078, 0.016, a * 0.08),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.016, 8, false),
      i === 2 ? gelBanaMat : banMat
    );
    tube.castShadow = true;
    banGroup.add(tube);
  }
  const stem = new THREE.Mesh(roundedBox(0.032, 0.028, 0.052, 0.006), stemMat);
  stem.position.set(-0.072, 0.024, 0);
  banGroup.add(stem);
  turntable.add(banGroup);
  group.add(turntable);

  // Realistic clear-tinted glass microwave door so spinning bananas & green Gel-Bana stay sharp
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.328, 0.232),
    new THREE.MeshPhysicalMaterial({
      color: '#a8d9ea',
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    })
  );
  glass.position.set(-0.078, y0 + 0.17, doorZ + 0.004);
  glass.userData.noInk = true;
  group.add(glass);

  // Electric cyan arcs
  const arcMat = new THREE.MeshBasicMaterial({
    color: '#8cf8ff',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const arcs: THREE.Mesh[] = [];
  for (let k = 0; k < 7; k++) {
    const pts: THREE.Vector3[] = [];
    const segs = 8;
    for (let s = 0; s <= segs; s++) {
      const f = s / segs;
      pts.push(
        new THREE.Vector3(
          -0.21 + f * 0.34 + Math.sin(k * 3.1 + s * 2.4) * 0.035,
          y0 + 0.09 + Math.sin(f * Math.PI + k) * 0.12,
          0.02 + (k % 2 === 0 ? 0.12 : 0.21) + Math.cos(s * 3.7 + k) * 0.022
        )
      );
    }
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.0044, 5, false),
      arcMat.clone()
    );
    mesh.userData.noInk = true;
    arcs.push(mesh);
    group.add(mesh);
  }

  const cavityLight = new THREE.PointLight('#4de6ff', 0.2, 4.6, 1.7);
  cavityLight.position.set(-0.06, y0 + 0.18, 0.28);
  group.add(cavityLight);

  const update = (elapsed: number, surgeIntensity: number, spinSpeed = 1.6) => {
    turntable.rotation.y = elapsed * spinSpeed;
    const flicker = 0.84 + 0.16 * Math.sin(elapsed * 12) * Math.cos(elapsed * 7.5);
    cavityLight.intensity = 0.22 + surgeIntensity * 3.8 * flicker;
    arcs.forEach((arc, idx) => {
      const m = arc.material as THREE.MeshBasicMaterial;
      const pulse = Math.max(0, Math.sin(elapsed * (10 + idx * 3) + idx * 1.9));
      m.opacity = surgeIntensity * (0.28 + 0.72 * pulse);
      arc.visible = m.opacity > 0.04;
      arc.rotation.z = Math.sin(elapsed * 8.5 + idx) * 0.14 * surgeIntensity;
      arc.scale.y = 0.84 + 0.32 * Math.sin(elapsed * (14 + idx * 2.1));
    });
    ledGreen.emissiveIntensity = 1.6 + 0.6 * Math.sin(elapsed * 3.5);
    ledRed.emissiveIntensity = 1.4 + 1.8 * surgeIntensity * (0.5 + 0.5 * Math.sin(elapsed * 8));
  };

  return { group, turntable, arcs, cavityLight, ledGreen, ledRed, update };
}

export interface DivergenceMeterRig {
  group: THREE.Group;
  setDigits: (value: string) => void;
  amberLight: THREE.PointLight;
}

/** Ultra-detailed eight-tube IN-14 Nixie Divergence Meter with etched faceplate, brass socket pins, capacitors & razor-sharp digits */
export function buildDivergenceMeter(): DivergenceMeterRig {
  const group = new THREE.Group();
  const b = new Builder();

  const gunmetal = aiMetalMat(1.8, 1.2, '#7d8590', 0.36, 0.78);
  const wornPlate = aiMetalMat(2.2, 1.2, '#98a1ae', 0.3, 0.82);
  const brass = paintedMetal('#d4a246', { rough: 0.24, metal: 0.88 });
  const copper = paintedMetal('#c9763c', { rough: 0.28, metal: 0.86 });
  const darkBase = aiMetalMat(1.5, 1, '#262a32', 0.62, 0.42);
  const ceramic = flatPaint('#1e1c22', 0.58, 0.2);

  // Stepped machined-steel main enclosure + heavy dark rubberized plinth + corner guards
  b.box(0.68, 0.088, 0.21, gunmetal, 0, 0.052, 0, 0.01);
  b.box(0.71, 0.018, 0.235, darkBase, 0, 0.009, 0, 0.005);
  b.box(0.64, 0.016, 0.185, wornPlate, 0, 0.098, 0, 0.004);
  // Corner L-brackets & industrial cooling louvers along left/right flanks
  for (const sx of [-0.335, 0.335]) {
    b.box(0.018, 0.082, 0.215, darkBase, sx, 0.052, 0, 0.004);
    for (let ly = 0; ly < 3; ly++) {
      b.box(0.022, 0.008, 0.12, ceramic, sx, 0.032 + ly * 0.018, 0, 0.002);
    }
  }

  // Machined brass toggle switches, slotted fasteners, calibration rotary knob & pilot jewel lamp
  for (const sx of [-0.305, 0.305]) {
    for (const sy of [0.028, 0.072]) {
      b.cyl(0.006, 0.009, brass, sx, sy, 0.107, [Math.PI / 2, 0, 0], 10);
    }
  }
  for (const tx of [-0.258, -0.222, 0.258]) {
    b.cyl(0.0085, 0.014, brass, tx, 0.048, 0.108, [Math.PI / 2, 0, 0], 12);
    b.cyl(0.0032, 0.024, brass, tx, 0.058, 0.12, [0.45, 0, 0], 8);
  }
  // Knurled brass calibration potentiometer dial on front-right
  b.cyl(0.017, 0.018, darkBase, 0.205, 0.048, 0.112, [Math.PI / 2, 0, 0], 18);
  b.cyl(0.013, 0.02, brass, 0.205, 0.048, 0.115, [Math.PI / 2, 0, 0], 18);
  // Dark brushed gunmetal/aged-bronze end-guard posts (non-glowing dark hardware framing the tubes cleanly)
  const guardRod = aiMetalMat(1, 2, '#343a44', 0.44, 0.72);
  const agedBronzeCap = paintedMetal('#52422c', { rough: 0.48, metal: 0.65 });
  for (const rx of [-0.322, 0.322]) {
    b.cyl(0.0085, 0.16, guardRod, rx, 0.166, -0.02, [0, 0, 0], 12);
    b.cyl(0.014, 0.014, darkBase, rx, 0.102, -0.02, [0, 0, 0], 12);
    b.cyl(0.011, 0.01, agedBronzeCap, rx, 0.246, -0.02, [0, 0, 0], 12);
  }
  // Rear deck vacuum capacitors & high-voltage ceramic resistors (visible in Three-Quarter view!)
  for (let c = 0; c < 6; c++) {
    const cx = -0.22 + c * 0.088;
    b.cyl(0.011, 0.036, c % 2 === 0 ? copper : darkBase, cx, 0.122, -0.068, [0, 0, 0], 12);
    b.cyl(0.004, 0.014, brass, cx, 0.144, -0.068, [0, 0, 0], 8);
  }
  // Rear insulated high-voltage bus bar tying the supply across all 8 sockets (dark finish prevents orange glare line!)
  b.cyl(0.0035, 0.56, agedBronzeCap, 0, 0.116, -0.044, [0, 0, Math.PI / 2], 8);

  const xs: number[] = [];
  for (let i = 0; i < 8; i++) {
    const x = -0.252 + i * 0.072;
    xs.push(x);
    // Multi-tiered ceramic tube socket + knurled brass collar + 8 individual copper contact pins!
    b.cyl(0.028, 0.022, ceramic, x, 0.112, 0.012, [0, 0, 0], 18);
    b.cyl(0.031, 0.009, brass, x, 0.102, 0.012, [0, 0, 0], 18);
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      b.cyl(0.0018, 0.018, copper, x + Math.cos(a) * 0.017, 0.126, 0.012 + Math.sin(a) * 0.017, [0, 0, 0], 6);
    }
  }

  group.add(b.done());

  // Etched brushed-metal front chassis nameplate ("DIVERGENCE METER · MODEL FG-204 MK-I")
  const plateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.056),
    new THREE.MeshStandardMaterial({
      map: createMeterNameplateTex(),
      roughness: 0.36,
      metalness: 0.52,
    })
  );
  plateMesh.position.set(-0.015, 0.052, 0.1065);
  plateMesh.userData.noInk = true;
  group.add(plateMesh);

  // Subtle glowing red power pilot indicator LED beside left toggles
  const pilotLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.0055, 10, 8),
    new THREE.MeshBasicMaterial({ color: '#ff3818' })
  );
  pilotLed.position.set(-0.188, 0.052, 0.108);
  pilotLed.userData.noInk = true;
  group.add(pilotLed);

  // Ultra-clear dark borosilicate glass envelopes: near-invisible dark center + crisp thin Fresnel/specular rim highlight!
  const glassMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);
        float ndv = clamp(dot(N, V), 0.0, 1.0);

        // Razor-thin Fresnel glass edge reflection (nearly 100% clear across the center over the glowing digits!)
        float fresnel = pow(1.0 - ndv, 3.6);

        // Crisp vertical tube specular reflections (cool studio rim on left + delicate warm filament reflection on right)
        vec3 L1 = normalize(vec3(-0.52, 0.42, 0.74));
        vec3 H1 = normalize(L1 + V);
        float specCool = pow(max(dot(N, H1), 0.0), 96.0);

        vec3 L2 = normalize(vec3(0.46, 0.22, 0.86));
        vec3 H2 = normalize(L2 + V);
        float specWarm = pow(max(dot(N, H2), 0.0), 56.0);

        vec3 darkGlassTint = vec3(0.04, 0.045, 0.055);
        vec3 rimColor = vec3(0.76, 0.84, 0.94);
        vec3 warmGlint = vec3(1.0, 0.72, 0.46);

        vec3 col = darkGlassTint
          + rimColor * (fresnel * 0.58 + specCool * 0.92)
          + warmGlint * (specWarm * 0.28 + fresnel * 0.14);

        float alpha = clamp(0.025 + fresnel * 0.44 + specCool * 0.62 + specWarm * 0.18, 0.0, 0.74);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  // Deep obsidian rear anode-shield strictly BEHIND the digit plane (-Z only, leaving +Z window 100% open!)
  const backingMat = new THREE.MeshStandardMaterial({
    color: '#060508',
    roughness: 0.96,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const meshMat = new THREE.MeshBasicMaterial({
    color: '#5a3a26',
    wireframe: true,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
  });
  const digitMats: THREE.MeshBasicMaterial[] = [];

  for (let i = 0; i < 8; i++) {
    const x = xs[i];
    // Dark internal rear cathode backing strictly on the -Z back arc (theta: 0.55pi..1.45pi -> never covers +Z front!)
    const backHalf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0205, 0.0205, 0.092, 14, 1, true, Math.PI * 0.55, Math.PI * 0.9),
      backingMat
    );
    backHalf.position.set(x, 0.175, 0.012);
    backHalf.renderOrder = 1;
    backHalf.userData.noInk = true;
    group.add(backHalf);

    // High-contrast NormalBlending Nixie filament plane clearly in front of the dark rear backing!
    const dMat = new THREE.MeshBasicMaterial({
      map: createNixieDigitTex(i === 1 ? '.' : '0'),
      transparent: true,
      opacity: 1,
      blending: THREE.NormalBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    digitMats.push(dMat);
    const digitPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.088), dMat);
    digitPlane.position.set(x, 0.178, 0.017);
    digitPlane.renderOrder = 2;
    digitPlane.userData.noInk = true;
    group.add(digitPlane);

    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.0225, 0.0225, 0.096, 10, 4, true), meshMat);
    cage.position.set(x, 0.176, 0.012);
    cage.renderOrder = 3;
    cage.userData.noInk = true;
    group.add(cage);

    const domeCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.106, 20, 1, true), glassMat);
    domeCyl.position.set(x, 0.174, 0.012);
    domeCyl.renderOrder = 4;
    domeCyl.userData.noInk = true;
    const domeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      glassMat
    );
    domeCap.position.set(x, 0.227, 0.012);
    domeCap.renderOrder = 4;
    domeCap.userData.noInk = true;
    const pip = new THREE.Mesh(new THREE.ConeGeometry(0.0048, 0.013, 10), glassMat);
    pip.position.set(x, 0.256, 0.012);
    pip.renderOrder = 4;
    pip.userData.noInk = true;
    group.add(domeCyl, domeCap, pip);
  }

  const amberLight = new THREE.PointLight('#ff6e14', 1.45, 2.8, 1.7);
  amberLight.position.set(0, 0.14, 0.34);
  group.add(amberLight);

  let lastStr = '';
  const setDigits = (value: string) => {
    const padded = value.slice(0, 8).padEnd(8, '0');
    if (padded === lastStr) return;
    lastStr = padded;
    for (let i = 0; i < 8; i++) {
      digitMats[i].map = createNixieDigitTex(padded[i]);
      digitMats[i].needsUpdate = true;
    }
  };

  return { group, setDigits, amberLight };
}

export interface TimeLeapHeadsetRig {
  group: THREE.Group;
  nodeMats: THREE.MeshStandardMaterial[];
  surgeLight: THREE.PointLight;
  setSurge: (intensity: number) => void;
}

/** Upgraded Time Leap Machine headset */
export function buildTimeLeapHeadset(): TimeLeapHeadsetRig {
  const group = new THREE.Group();
  const b = new Builder();

  const visorShell = flatPaint('#e6e1d6', 0.38, 0.16);
  const darkBand = aiMetalMat(1, 1, '#848c9a', 0.48, 0.52);
  const copper = paintedMetal('#d97a36', { rough: 0.26, metal: 0.84 });
  const visorLens = paintedMetal('#16293d', { rough: 0.1, metal: 0.65 });

  b.box(0.21, 0.095, 0.11, visorShell, 0, 0.055, 0.06, 0.022);
  b.box(0.185, 0.062, 0.022, visorLens, 0, 0.056, 0.114, 0.01);
  b.box(0.028, 0.044, 0.19, darkBand, -0.105, 0.062, -0.02, 0.01);
  b.box(0.028, 0.044, 0.19, darkBand, 0.105, 0.062, -0.02, 0.01);
  b.box(0.21, 0.042, 0.032, darkBand, 0, 0.064, -0.11, 0.012);
  b.box(0.048, 0.022, 0.18, darkBand, 0, 0.135, -0.01, 0.008);
  b.box(0.046, 0.06, 0.03, darkBand, 0, 0.108, 0.072, 0.008);
  b.box(0.046, 0.06, 0.03, darkBand, 0, 0.108, -0.092, 0.008);

  for (const sx of [-0.126, 0.126]) {
    b.cyl(0.034, 0.026, copper, sx, 0.062, 0.02, [0, 0, Math.PI / 2], 16);
    b.cyl(0.022, 0.038, darkBand, sx * 1.12, 0.062, 0.02, [0, 0, Math.PI / 2], 14);
  }
  group.add(b.done());

  const nodeMats: THREE.MeshStandardMaterial[] = [];
  for (const sx of [-0.146, 0.146]) {
    const mat = new THREE.MeshStandardMaterial({
      color: '#8cf6ff',
      emissive: '#3fe5ff',
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    nodeMats.push(mat);
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), mat);
    node.position.set(sx, 0.062, 0.02);
    node.userData.noInk = true;
    group.add(node);
  }

  const surgeLight = new THREE.PointLight('#6ef4ff', 0.15, 3.8, 1.6);
  surgeLight.position.set(0, 0.12, 0.06);
  group.add(surgeLight);

  const setSurge = (intensity: number) => {
    nodeMats.forEach((m) => {
      m.emissiveIntensity = 1.1 + intensity * 7.5;
    });
    surgeLight.intensity = 0.1 + intensity * 7.2;
  };

  return { group, nodeMats, surgeLight, setSurge };
}

/** Daru's cluttered dual-monitor CRT + Sharp X68000 hacker corner workstation */
export function buildCrtWorkstation(): { group: THREE.Group; crtLight: THREE.PointLight } {
  const group = new THREE.Group();
  const b = new Builder();

  const beige = flatPaint('#d4cab6', 0.56, 0.08);
  const darkBeige = flatPaint('#aba08d', 0.65, 0.06);
  const x68k = aiMetalMat(1, 1, '#7e8694', 0.42, 0.58);
  const keyCap = flatPaint('#ebe4d4', 0.62);
  const darkKey = flatPaint('#686d78', 0.65);

  // Primary CRT
  b.box(0.28, 0.032, 0.26, darkBeige, 0, 0.016, 0, 0.008);
  b.cyl(0.08, 0.055, darkBeige, 0, 0.05, 0, [0, 0, 0], 16);
  b.box(0.46, 0.39, 0.24, beige, 0, 0.265, 0.03, 0.024);
  b.box(0.36, 0.31, 0.24, beige, 0, 0.265, -0.17, 0.024);
  b.box(0.41, 0.32, 0.022, darkBeige, 0, 0.275, 0.146, 0.01);

  // Secondary angled coding LCD/CRT beside primary
  b.box(0.32, 0.28, 0.14, darkBeige, 0.44, 0.23, -0.04, 0.016, [0, -0.35, 0]);
  b.cyl(0.05, 0.09, darkBeige, 0.44, 0.05, -0.04);

  // Sharp X68000 twin-tower PC
  const tx = -0.37;
  b.box(0.095, 0.34, 0.32, x68k, tx - 0.055, 0.17, -0.05, 0.01);
  b.box(0.095, 0.34, 0.32, x68k, tx + 0.055, 0.17, -0.05, 0.01);
  b.box(0.21, 0.045, 0.3, x68k, tx, 0.024, -0.05, 0.008);
  b.box(0.055, 0.008, 0.012, darkKey, tx + 0.055, 0.24, 0.112, 0.002);
  b.box(0.055, 0.008, 0.012, darkKey, tx + 0.055, 0.21, 0.112, 0.002);

  // Mechanical keyboard & mouse
  const kz = 0.28;
  b.box(0.42, 0.028, 0.16, beige, 0.02, 0.015, kz, 0.008, [0.09, 0, 0]);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 12; col++) {
      b.box(
        0.026,
        0.012,
        0.024,
        col === 0 || col === 11 ? darkKey : keyCap,
        -0.155 + col * 0.031,
        0.032 + (3 - row) * 0.002,
        kz - 0.048 + row * 0.031,
        0.003
      );
    }
  }
  b.box(0.062, 0.028, 0.096, beige, 0.3, 0.014, kz + 0.01, 0.012);

  // Stack of burned CD-R spindles & soda mug on desk corner
  b.cyl(0.062, 0.09, flatPaint('#2d3340', 0.35), 0.56, 0.045, 0.2, [0, 0, 0], 18);
  b.cyl(0.058, 0.075, paintedMetal('#cfd7e3', { rough: 0.15, metal: 0.8 }), 0.56, 0.045, 0.2, [0, 0, 0], 18);

  group.add(b.done());

  const crtTex = createCrtScreenTex();
  const screenMat = new THREE.MeshStandardMaterial({
    map: crtTex,
    emissive: new THREE.Color('#5ee8ff'),
    emissiveMap: crtTex,
    emissiveIntensity: 1.4,
    roughness: 0.14,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.365, 0.275), screenMat);
  screen.position.set(0, 0.278, 0.16);
  screen.userData.noInk = true;
  group.add(screen);

  const screen2 = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), screenMat);
  screen2.position.set(0.415, 0.23, 0.035);
  screen2.rotation.y = -0.35;
  screen2.userData.noInk = true;
  group.add(screen2);

  const crtLight = new THREE.PointLight('#6ce4ff', 1.7, 3.6, 1.6);
  crtLight.position.set(0.1, 0.28, 0.36);
  group.add(crtLight);

  return { group, crtLight };
}

/** Iconic IBN 5100 retro portable computer sitting on a lab crate */
export function buildIbn5100(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();
  const shell = flatPaint('#d8cfbc', 0.54, 0.1);
  const darkTrim = aiMetalMat(1, 1, '#7a828f', 0.42, 0.55);
  const keyMat = flatPaint('#3b404c', 0.6);

  // Main portable wedge body (y = 0)
  b.box(0.46, 0.21, 0.42, shell, 0, 0.105, 0, 0.016);
  b.box(0.42, 0.14, 0.024, darkTrim, 0, 0.125, 0.205, 0.008); // recessed CRT + tape bay
  // Built-in integrated retro keyboard sloped forward
  b.box(0.42, 0.036, 0.16, darkTrim, 0, 0.04, 0.27, 0.008, [0.16, 0, 0]);
  for (let col = 0; col < 10; col++) {
    b.box(0.032, 0.012, 0.09, keyMat, -0.165 + col * 0.036, 0.06, 0.27, 0.003);
  }
  // Cassette tape drive slot on right of face
  b.box(0.14, 0.06, 0.015, keyMat, 0.11, 0.13, 0.218, 0.004);
  group.add(b.done());

  // Tiny glowing monochrome amber/green 5-inch CRT screen
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.11),
    new THREE.MeshBasicMaterial({ color: '#45e69b' })
  );
  scr.position.set(-0.085, 0.13, 0.22);
  scr.userData.noInk = true;
  group.add(scr);

  return group;
}

/** Silver flip phone (open, angled, glowing warm amber screen) */
export function buildDeskFlipPhone(): { group: THREE.Group; screenLight: THREE.PointLight } {
  const group = new THREE.Group();
  const b = new Builder();
  const silver = aiMetalMat(1, 1, '#e6edf5', 0.22, 0.82);
  const darkPad = flatPaint('#2e333f', 0.65);

  b.box(0.056, 0.014, 0.108, silver, 0, 0.007, 0, 0.004);
  b.box(0.044, 0.005, 0.072, darkPad, 0, 0.015, 0.01, 0.002);
  b.cyl(0.008, 0.056, silver, 0, 0.014, -0.054, [0, 0, Math.PI / 2], 12);
  b.box(0.056, 0.104, 0.012, silver, 0, 0.06, -0.078, 0.004, [-0.36, 0, 0]);
  group.add(b.done());

  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.042, 0.072),
    new THREE.MeshBasicMaterial({ color: '#ffca74' })
  );
  scr.position.set(0, 0.062, -0.07);
  scr.rotation.x = -0.36;
  scr.userData.noInk = true;
  group.add(scr);

  const screenLight = new THREE.PointLight('#ffb752', 0.45, 0.9, 2);
  screenLight.position.set(0, 0.08, -0.03);
  group.add(screenLight);

  return { group, screenLight };
}

/** Single Dk. Pepper soda can helper (can be upright or tipped over for authentic messy lab clutter) */
export function buildDrPepperCan(): THREE.Group {
  const drPepper = new THREE.Group();
  const canTex = createDrPepperCanTex();
  const canBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.033, 0.033, 0.122, 20, 1, true),
    new THREE.MeshStandardMaterial({ map: canTex, roughness: 0.24, metalness: 0.48 })
  );
  canBody.position.y = 0.061;
  canBody.castShadow = true;
  const canMetal = paintedMetal('#d8e0ea', { rough: 0.2, metal: 0.84 });
  const canTop = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.033, 0.008, 20), canMetal);
  canTop.position.y = 0.124;
  const canBot = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.03, 0.008, 20), canMetal);
  canBot.position.y = 0.004;
  drPepper.add(canBody, canTop, canBot);
  return drPepper;
}

/** Open lab notebook + workbench tools (power strip, soldering iron, multimeter, PCBs) + cooling fan */
export function buildTableClutter(): {
  notebook: THREE.Group;
  drPepper: THREE.Group;
  tools: THREE.Group;
  coolingFan: { group: THREE.Group; blades: THREE.Group };
} {
  const notebook = new THREE.Group();
  const nb = new Builder();
  nb.box(0.32, 0.012, 0.23, flatPaint('#424a5e', 0.72), 0, 0.006, 0, 0.004);
  nb.box(0.305, 0.014, 0.215, flatPaint('#f2ebd9', 0.85), 0, 0.014, 0, 0.003);
  nb.cyl(0.005, 0.145, flatPaint('#c43b31', 0.45), 0.05, 0.025, 0.02, [Math.PI / 2, 0, 0.42], 10);
  notebook.add(nb.done());

  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(0.295, 0.208),
    new THREE.MeshStandardMaterial({ map: createNotebookTex(), roughness: 0.86 })
  );
  page.rotation.x = -Math.PI / 2;
  page.position.y = 0.022;
  page.userData.noInk = true;
  notebook.add(page);

  const drPepper = buildDrPepperCan();

  // Messy mad-scientist electronics tools: overloaded power strip, yellow multimeter, soldering iron & green PCBs
  const tools = new THREE.Group();
  const tb = new Builder();
  const stripMat = flatPaint('#e2ddd0', 0.52);
  const yellowMeter = flatPaint('#e0a82e', 0.46);
  const pcbGreen = flatPaint('#206b42', 0.42, 0.18);
  const steel = aiMetalMat(1, 1, '#c8d0dc', 0.3, 0.75);
  // Overloaded power strip
  tb.box(0.28, 0.032, 0.068, stripMat, 0.48, 0.016, -0.34, 0.008, [0, 0.22, 0]);
  tb.box(0.028, 0.014, 0.024, flatPaint('#ff5522', 0.35), 0.37, 0.034, -0.31, 0.003);
  // Yellow analog multimeter
  tb.box(0.11, 0.036, 0.16, yellowMeter, -0.52, 0.018, 0.28, 0.008, [0, -0.25, 0]);
  tb.box(0.084, 0.008, 0.06, flatPaint('#e9f0e8', 0.4), -0.53, 0.038, 0.24, 0.002, [0, -0.25, 0]);
  // Loose green circuit boards & soldering iron
  tb.box(0.13, 0.006, 0.09, pcbGreen, -0.34, 0.004, 0.36, 0.002, [0, 0.42, 0]);
  tb.box(0.09, 0.006, 0.075, pcbGreen, -0.22, 0.004, 0.39, 0.002, [0, -0.18, 0]);
  tb.cyl(0.009, 0.11, flatPaint('#2e659e', 0.48), 0.28, 0.012, 0.35, [Math.PI / 2, 0, -0.62], 10);
  tb.cyl(0.003, 0.09, steel, 0.21, 0.012, 0.3, [Math.PI / 2, 0, -0.62], 8);
  // Loose scattered experiment sheets
  tb.box(0.21, 0.003, 0.28, flatPaint('#f4eee0', 0.88), 0.78, 0.002, -0.12, 0, [0, 0.16, 0]);
  tb.box(0.21, 0.003, 0.28, flatPaint('#ebe4d4', 0.88), 0.82, 0.005, -0.09, 0, [0, -0.28, 0]);
  tools.add(tb.done());

  // Small cooling fan
  const fanGroup = new THREE.Group();
  const fb = new Builder();
  const fanPlastic = flatPaint('#3b414e', 0.52, 0.14);
  fb.box(0.15, 0.024, 0.13, fanPlastic, 0, 0.012, 0, 0.008);
  fb.cyl(0.018, 0.12, fanPlastic, 0, 0.075, -0.02);
  fb.put(new THREE.TorusGeometry(0.105, 0.01, 8, 20), paintedMetal('#737c8c'), [0, 0.175, 0.01]);
  fanGroup.add(fb.done());

  const blades = new THREE.Group();
  blades.position.set(0, 0.175, 0.012);
  const bladeMat = flatPaint('#5cb0c9', 0.38);
  for (let i = 0; i < 4; i++) {
    const bl = new THREE.Mesh(roundedBox(0.034, 0.085, 0.008, 0.003), bladeMat);
    const a = (i * Math.PI) / 2;
    bl.position.set(Math.cos(a) * 0.044, Math.sin(a) * 0.044, 0);
    bl.rotation.z = a + Math.PI / 2;
    bl.rotation.x = 0.35;
    blades.add(bl);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.024, 12), fanPlastic);
  hub.rotation.x = Math.PI / 2;
  blades.add(hub);
  fanGroup.add(blades);

  return { notebook, drPepper, tools, coolingFan: { group: fanGroup, blades } };
}

/** Cluttered Future Gadget Lab wooden bookshelf with AI wood grain, varied books & oscilloscope */
export function buildClutteredBookshelf(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();
  const shelfWood = aiWoodMat(1.2, 2.2, '#b08660', 0.72);
  const backWood = aiWoodMat(1.4, 2.0, '#78573d', 0.8);

  b.box(0.042, 2.05, 0.36, shelfWood, -0.755, 1.025, 0, 0.008);
  b.box(0.042, 2.05, 0.36, shelfWood, 0.755, 1.025, 0, 0.008);
  b.box(1.52, 2.02, 0.022, backWood, 0, 1.02, -0.17, 0.004);

  const shelfYs = [0.06, 0.46, 0.88, 1.3, 1.72, 2.03];
  for (const sy of shelfYs) {
    b.box(1.55, 0.034, 0.36, shelfWood, 0, sy, 0, 0.006);
  }

  const palette = ['#a83830', '#2b5482', '#cf902a', '#316b4d', '#543f6e', '#d1cab5', '#2e3645', '#bd5f32'];
  const bookMats = palette.map((col) => flatPaint(col, 0.76));
  let idx = 0;
  for (let row = 0; row < 4; row++) {
    const baseY = shelfYs[row] + 0.017;
    let x = -0.68;
    while (x < 0.64) {
      if (row === 2 && x > 0.14) break;
      const bw = 0.032 + ((idx * 17) % 10) * 0.004;
      const bh = 0.22 + ((idx * 29) % 12) * 0.011;
      const bd = 0.21 + ((idx * 13) % 7) * 0.012;
      const tilt = idx % 9 === 0 ? 0.14 : 0;
      b.box(bw, bh, bd, bookMats[idx % bookMats.length], x + bw / 2, baseY + bh / 2, 0.02, 0.004, [0, 0, tilt]);
      x += bw + (tilt ? 0.028 : 0.006);
      idx++;
    }
  }

  const oscX = 0.42;
  const oscY = shelfYs[2] + 0.017 + 0.125;
  b.box(0.38, 0.25, 0.28, aiMetalMat(1, 1, '#98a6b2', 0.42, 0.55), oscX, oscY, 0.01, 0.012);
  b.box(0.35, 0.21, 0.016, flatPaint('#c9c3b4', 0.62), oscX, oscY, 0.148, 0.006);
  for (let k = 0; k < 4; k++) {
    b.cyl(0.014, 0.022, flatPaint('#262932', 0.55), oscX + 0.07 + (k % 2) * 0.06, oscY + 0.04 - Math.floor(k / 2) * 0.06, 0.16, [Math.PI / 2, 0, 0], 10);
  }

  group.add(b.done());

  // Stenciled Future Gadget cardboard box on top shelf
  const boxTex = createCardboardBoxTex('FUTURE GADGETS #1-#7');
  const boxTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.28, 0.32),
    new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.88 })
  );
  boxTop.position.set(-0.32, 2.04 + 0.14, 0.01);
  boxTop.castShadow = true;
  group.add(boxTop);

  const oscTex = createOscilloscopeTex();
  const oscScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.13),
    new THREE.MeshStandardMaterial({
      map: oscTex,
      emissive: '#3ef59e',
      emissiveMap: oscTex,
      emissiveIntensity: 1.15,
      roughness: 0.22,
    })
  );
  oscScreen.position.set(oscX - 0.065, oscY + 0.01, 0.16);
  oscScreen.userData.noInk = true;
  group.add(oscScreen);

  return group;
}

/** Iconic Future Gadget Lab partitioned washroom corner with pleated hanging shower curtain! */
export function buildShowerCurtainPartition(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();
  const chrome = paintedMetal('#cfd7e2', { rough: 0.22, metal: 0.84 });
  const tileWall = flatPaint('#cbd4d8', 0.45, 0.08);
  const darkDoor = aiWoodMat(1, 2, '#694a31', 0.74);

  // Interior tiled wet-room partition wall stub + chrome rod spanning corner
  b.box(0.08, 2.55, 1.35, darkDoor, 0.65, 1.275, -0.68, 0.008);
  b.box(1.3, 2.55, 0.06, tileWall, 0, 1.275, -1.32, 0.006);
  // Chrome shower curtain rail & rings
  b.cyl(0.014, 1.32, chrome, 0, 2.24, 0, [0, 0, Math.PI / 2], 12);
  for (let i = 0; i < 10; i++) {
    b.put(new THREE.TorusGeometry(0.022, 0.004, 6, 12), chrome, [-0.56 + i * 0.125, 2.22, 0]);
  }
  group.add(b.done());

  // Pleated semi-translucent retro shower curtain (slightly parted on the right!)
  const curtainMat = new THREE.MeshPhysicalMaterial({
    color: '#dce8ec',
    roughness: 0.52,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });
  const segsX = 28;
  const cGeo = new THREE.PlaneGeometry(1.08, 2.16, segsX, 6);
  const pos = cGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const pleat = Math.sin(x * 26) * 0.042 + Math.cos(x * 13 + y * 1.4) * 0.018;
    pos.setZ(i, pleat);
  }
  cGeo.computeVertexNormals();
  const curtain = new THREE.Mesh(cGeo, curtainMat);
  curtain.position.set(-0.08, 1.12, 0.01);
  curtain.castShadow = true;
  curtain.receiveShadow = true;
  curtain.userData.noInk = true;
  group.add(curtain);

  return group;
}

/** Retro beige Japanese mini-fridge topped with kettle, bananas & instant ramen cups */
export function buildLabFridge(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();
  const fridgeWhite = flatPaint('#e3ddd0', 0.34, 0.14);
  const seal = flatPaint('#686e78', 0.72);
  const chrome = paintedMetal('#d2dae4', { rough: 0.2, metal: 0.85 });

  // Main fridge body + separate freezer door (y = 0)
  b.box(0.56, 1.18, 0.56, fridgeWhite, 0, 0.59, 0, 0.028);
  b.box(0.54, 0.018, 0.02, seal, 0, 0.84, 0.28, 0.004); // door split seam
  b.box(0.026, 0.18, 0.036, chrome, 0.22, 1.0, 0.295, 0.008); // upper handle
  b.box(0.026, 0.26, 0.036, chrome, 0.22, 0.62, 0.295, 0.008); // lower handle
  // Electric kettle & ramen cup on top of fridge
  b.cyl(0.08, 0.16, chrome, -0.12, 1.26, 0.02, [0, 0, 0], 16, 0.065);
  b.cyl(0.048, 0.105, flatPaint('#d63b2f', 0.55), 0.14, 1.23, 0.08, [0, 0, 0], 14, 0.056);
  b.cyl(0.048, 0.105, flatPaint('#e6b235', 0.55), 0.14, 1.335, 0.08, [0, 0, 0], 14, 0.056);
  // Magnet sticky notes on door
  b.box(0.09, 0.11, 0.006, flatPaint('#ffe26a', 0.8), -0.1, 0.98, 0.285, 0.001, [0, 0, 0.08]);
  b.box(0.08, 0.08, 0.006, flatPaint('#99eaff', 0.8), 0.02, 0.94, 0.285, 0.001, [0, 0, -0.12]);
  group.add(b.done());
  return group;
}

/** Cluttered low wooden "Round Table" coffee table in front of the corduroy sofa */
export function buildMessyCoffeeTable(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();
  const wood = aiWoodMat(1.4, 1.0, '#a87d56', 0.64);
  const darkWood = aiWoodMat(1.0, 1.0, '#785538', 0.72);

  // Tabletop (y = 0.38) + legs (y = 0)
  b.box(1.18, 0.045, 0.68, wood, 0, 0.36, 0, 0.014);
  for (const lx of [-0.52, 0.52]) {
    for (const lz of [-0.27, 0.27]) {
      b.box(0.052, 0.35, 0.052, darkWood, lx, 0.175, lz, 0.008);
    }
  }
  // Stacked electronics magazines & scattered papers
  b.box(0.24, 0.018, 0.31, flatPaint('#2e5c8e', 0.65), -0.34, 0.392, 0.06, 0.004, [0, 0.22, 0]);
  b.box(0.23, 0.016, 0.29, flatPaint('#d44d38', 0.65), -0.31, 0.408, 0.04, 0.004, [0, -0.14, 0]);
  b.box(0.21, 0.005, 0.28, flatPaint('#f4eedd', 0.86), 0.06, 0.386, -0.05, 0, [0, 0.35, 0]);
  // TV remote & ceramic lab mug
  b.box(0.046, 0.018, 0.17, flatPaint('#282b34', 0.58), 0.32, 0.392, 0.14, 0.005, [0, -0.4, 0]);
  b.cyl(0.04, 0.092, flatPaint('#ebe4d4', 0.35), 0.42, 0.428, -0.12, [0, 0, 0], 14);
  group.add(b.done());

  // 3 Dk. Pepper cans on the coffee table (one knocked over!)
  const c1 = buildDrPepperCan();
  c1.position.set(0.18, 0.383, -0.14);
  const c2 = buildDrPepperCan();
  c2.position.set(0.27, 0.383, -0.19);
  const c3 = buildDrPepperCan();
  c3.position.set(-0.08, 0.415, 0.18);
  c3.rotation.set(Math.PI / 2, 0, 0.72);
  group.add(c1, c2, c3);

  return group;
}

/** Wooden coat rack holding Okabe's hanging white lab coat (zero character!) */
export function buildLabCoatRack(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();
  const wood = aiWoodMat(1, 2, '#805737', 0.68);
  const coat = flatPaint('#f0eee8', 0.84);
  const coatFold = flatPaint('#d9dce4', 0.86);

  b.cyl(0.026, 1.72, wood, 0, 0.86, 0, [0, 0, 0], 12);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.4;
    b.box(0.32, 0.045, 0.045, wood, Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15, 0.01, [0, -a, 0]);
    b.cyl(0.01, 0.16, wood, Math.cos(a) * 0.07, 1.66, Math.sin(a) * 0.07, [0.55 * Math.sin(a), 0, -0.55 * Math.cos(a)], 8);
  }
  // Draped empty white lab coat hanging naturally on one peg
  b.box(0.26, 0.92, 0.11, coat, 0.12, 1.18, 0.06, 0.036, [0.05, 0.2, -0.06]);
  b.box(0.16, 0.76, 0.08, coatFold, 0.21, 1.2, 0.09, 0.028, [0.08, 0.2, -0.14]);
  group.add(b.done());
  return group;
}

/** Empty wooden lab chair with crisp draped white lab coat over backrest */
export function buildChairWithLabCoat(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();
  const wood = aiWoodMat(1, 1, '#9c6e46', 0.66);
  const seatPad = aiSofaFabricMat(1, 1, '#687382');
  const coatWhite = flatPaint('#f2f0ea', 0.82);
  const coatShadow = flatPaint('#dce0e8', 0.85);

  for (const lx of [-0.21, 0.21]) {
    for (const lz of [-0.21, 0.21]) {
      b.cyl(0.02, 0.45, wood, lx, 0.225, lz, [0, 0, 0], 10);
    }
  }
  b.box(0.48, 0.048, 0.48, wood, 0, 0.46, 0, 0.012);
  b.box(0.44, 0.036, 0.44, seatPad, 0, 0.494, 0, 0.014);
  b.box(0.036, 0.52, 0.036, wood, -0.21, 0.72, -0.21, 0.008);
  b.box(0.036, 0.52, 0.036, wood, 0.21, 0.72, -0.21, 0.008);
  b.box(0.46, 0.095, 0.03, wood, 0, 0.92, -0.21, 0.01);
  b.box(0.44, 0.075, 0.026, wood, 0, 0.74, -0.21, 0.008);

  b.box(0.46, 0.08, 0.11, coatWhite, 0.01, 0.96, -0.21, 0.032);
  b.box(0.42, 0.44, 0.055, coatWhite, 0.01, 0.74, -0.255, 0.022, [0.08, 0, 0.03]);
  b.box(0.17, 0.34, 0.048, coatShadow, -0.11, 0.78, -0.16, 0.018, [-0.14, 0, 0.06]);
  b.box(0.17, 0.36, 0.048, coatWhite, 0.13, 0.77, -0.16, 0.018, [-0.12, 0, -0.05]);
  b.box(0.11, 0.34, 0.065, coatWhite, 0.24, 0.76, -0.2, 0.024, [0.05, 0, -0.22]);

  group.add(b.done());
  return group;
}

/** Worn olive-beige corduroy 3-seater Future Gadget Lab sofa (AI fabric texture!) with Metal Upa & throw pillow */
export function buildLabCouch(): { group: THREE.Group; throwPillow: THREE.Mesh } {
  const group = new THREE.Group();
  const b = new Builder();

  const fabric = aiSofaFabricMat(2.2, 1.8, '#ddd4c0');
  const fabricDark = aiSofaFabricMat(2.0, 1.6, '#b8ae99');
  const woodLeg = aiWoodMat(1, 1, '#68452c', 0.72);
  const upaBlue = flatPaint('#6eb8e0', 0.42, 0.22);

  for (const fx of [-0.95, 0.95]) {
    for (const fz of [-0.36, 0.36]) {
      b.cyl(0.032, 0.11, woodLeg, fx, 0.055, fz, [0, 0, 0], 10);
    }
  }
  b.box(2.08, 0.22, 0.86, fabricDark, 0, 0.22, 0, 0.035);
  b.box(0.2, 0.46, 0.86, fabric, -0.96, 0.44, 0, 0.045);
  b.box(0.2, 0.46, 0.86, fabric, 0.96, 0.44, 0, 0.045);
  b.box(2.06, 0.56, 0.22, fabricDark, 0, 0.58, -0.32, 0.045);
  for (let i = -1; i <= 1; i++) {
    b.box(0.57, 0.15, 0.68, fabric, i * 0.59, 0.39, 0.05, 0.045);
    b.box(0.56, 0.38, 0.19, fabric, i * 0.59, 0.65, -0.18, 0.048, [-0.14, 0, 0]);
  }
  // Scattered newspaper + iconic blue Upa capsule toy on right armrest!
  b.box(0.28, 0.008, 0.34, flatPaint('#ece5d4', 0.88), 0.12, 0.47, 0.12, 0.002, [0, 0.25, 0]);
  b.ball(0.062, upaBlue, 0.96, 0.72, 0.08, [1, 1.05, 1]);
  b.ball(0.024, upaBlue, 0.91, 0.78, 0.08, [0.7, 1.2, 0.7]);
  b.ball(0.024, upaBlue, 1.01, 0.78, 0.08, [0.7, 1.2, 0.7]);

  group.add(b.done());

  const throwPillow = new THREE.Mesh(
    roundedBox(0.34, 0.28, 0.12, 0.045),
    aiSofaFabricMat(1, 1, '#cf6a54')
  );
  throwPillow.position.set(-0.62, 0.58, 0.02);
  throwPillow.rotation.set(-0.22, 0.3, 0.12);
  throwPillow.castShadow = true;
  group.add(throwPillow);

  return { group, throwPillow };
}

/** Wall-mounted Japanese split AC unit + wall conspiracy corkboard */
export function buildWallAccessories(): { acUnit: THREE.Group; corkboard: THREE.Group } {
  const acUnit = new THREE.Group();
  const ab = new Builder();
  const acWhite = flatPaint('#e4dfd4', 0.42, 0.08);
  ab.box(0.92, 0.28, 0.22, acWhite, 0, 0, 0, 0.024);
  ab.box(0.84, 0.042, 0.03, flatPaint('#4c525e', 0.5), 0, -0.09, 0.102, 0.006);
  ab.box(0.84, 0.015, 0.012, flatPaint('#868d99', 0.5), 0, 0.04, 0.112, 0.003);
  acUnit.add(ab.done());

  const corkboard = new THREE.Group();
  const cb = new Builder();
  const frameWood = aiWoodMat(1, 1, '#8c603c', 0.7);
  cb.box(1.18, 0.88, 0.034, frameWood, 0, 0, 0, 0.008);
  corkboard.add(cb.done());
  const surf = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.8),
    new THREE.MeshStandardMaterial({ map: createCorkboardTex(), roughness: 0.88 })
  );
  surf.position.z = 0.02;
  surf.userData.noInk = true;
  corkboard.add(surf);

  return { acUnit, corkboard };
}

/** Metal wire storage rack packed with Future Gadget boxes, CRT spares & junk */
export function buildStorageRack(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();
  const rackMetal = aiMetalMat(1, 2, '#9ea8b6', 0.38, 0.72);
  for (const px of [-0.52, 0.52]) {
    for (const pz of [-0.22, 0.22]) {
      b.cyl(0.016, 1.92, rackMetal, px, 0.96, pz, [0, 0, 0], 10);
    }
  }
  const levels = [0.14, 0.68, 1.24, 1.78];
  for (const ly of levels) {
    b.box(1.08, 0.028, 0.48, rackMetal, 0, ly, 0, 0.006);
  }
  // Spare mini-CRT on middle shelf + plastic parts bins
  b.box(0.34, 0.3, 0.32, flatPaint('#3b404c', 0.55), -0.25, 0.85, 0, 0.014);
  b.box(0.28, 0.22, 0.02, flatPaint('#1e2c36', 0.2), -0.25, 0.86, 0.16, 0.006);
  b.box(0.32, 0.2, 0.34, flatPaint('#2e6296', 0.48), 0.24, 0.79, 0.02, 0.012);
  b.box(0.32, 0.18, 0.34, flatPaint('#c9682e', 0.48), -0.22, 1.35, 0.02, 0.012);
  b.box(0.36, 0.24, 0.34, flatPaint('#47525e', 0.56), 0.22, 1.38, 0, 0.012);
  group.add(b.done());

  // Stenciled cardboard boxes on bottom & top shelves
  const box1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.34, 0.38),
    new THREE.MeshStandardMaterial({ map: createCardboardBoxTex('FUTURE GADGET #1-#4'), roughness: 0.88 })
  );
  box1.position.set(-0.22, 0.33, 0);
  box1.castShadow = true;
  const box2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.3, 0.36),
    new THREE.MeshStandardMaterial({ map: createCardboardBoxTex('CRT SPARES // BRAUN'), roughness: 0.88 })
  );
  box2.position.set(0.24, 0.31, 0.02);
  box2.castShadow = true;
  const box3 = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.3, 0.36),
    new THREE.MeshStandardMaterial({ map: createCardboardBoxTex('FUTURE GADGET #5-#7'), roughness: 0.88 })
  );
  box3.position.set(0.02, 1.95, 0);
  box3.castShadow = true;
  group.add(box1, box2, box3);

  return group;
}

/** Retro Japanese oscillating standing fan */
export function buildStandingFan(): { group: THREE.Group; head: THREE.Group; blades: THREE.Group } {
  const group = new THREE.Group();
  const b = new Builder();

  const bodyCol = flatPaint('#dfe4e8', 0.46, 0.12);
  const chrome = paintedMetal('#c4ceda', { rough: 0.2, metal: 0.85 });
  const accentBlue = flatPaint('#3e88ad', 0.44);

  b.cyl(0.2, 0.042, bodyCol, 0, 0.021, 0, [0, 0, 0], 20, 0.17);
  b.box(0.08, 0.022, 0.04, accentBlue, 0, 0.048, 0.11, 0.006);
  b.cyl(0.022, 0.96, chrome, 0, 0.52, 0, [0, 0, 0], 14);
  group.add(b.done());

  const head = new THREE.Group();
  head.position.set(0, 1.02, 0);
  const hb = new Builder();
  hb.cyl(0.062, 0.14, bodyCol, 0, 0, -0.04, [Math.PI / 2, 0, 0], 16);
  hb.put(new THREE.TorusGeometry(0.22, 0.008, 8, 28), chrome, [0, 0, 0.04]);
  hb.put(new THREE.TorusGeometry(0.14, 0.005, 6, 20), chrome, [0, 0, 0.065]);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    hb.cyl(0.004, 0.44, chrome, 0, 0, 0.04, [0, 0, a], 6);
  }
  head.add(hb.done());

  const blades = new THREE.Group();
  blades.position.set(0, 0, 0.036);
  const bMat = flatPaint('#55b2cf', 0.34);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const blade = new THREE.Mesh(roundedBox(0.072, 0.17, 0.01, 0.005), bMat);
    blade.position.set(Math.cos(a) * 0.095, Math.sin(a) * 0.095, 0);
    blade.rotation.z = a + Math.PI / 2;
    blade.rotation.x = 0.32;
    blades.add(blade);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), bodyCol);
  blades.add(nose);
  head.add(blades);
  group.add(head);

  return { group, head, blades };
}

/** Tangled floor & workbench cables linking PhoneWave, Time Leap headset, power strip & Daru's desk */
export function buildLabCables(): {
  baseCables: THREE.Mesh;
  timeLeapCables: THREE.Group;
} {
  const darkCable = ropeMat('#20222b', { pitch: 0.04, contrast: 0.25, rough: 0.62 });
  const redCable = ropeMat('#c9342c', { pitch: 0.035, contrast: 0.3, rough: 0.48 });
  const blueCable = ropeMat('#276da8', { pitch: 0.04, contrast: 0.26, rough: 0.52 });

  const baseCables = new Ropes()
    // PhoneWave -> overloaded power strip -> snaking onto floorboards!
    .line(
      [
        new THREE.Vector3(0.24, 0.86, -0.14),
        new THREE.Vector3(0.45, 0.81, -0.26),
        new THREE.Vector3(0.55, 0.8, -0.34),
      ],
      0.01
    )
    .line(
      [
        new THREE.Vector3(0.68, 0.8, -0.36),
        new THREE.Vector3(0.84, 0.48, -0.52),
        new THREE.Vector3(0.95, 0.02, -0.68),
        new THREE.Vector3(1.65, 0.02, -0.42),
        new THREE.Vector3(2.35, 0.02, -0.95),
      ],
      0.012
    )
    // Extension cord snaking from workbench over to Daru's hacker desk
    .line(
      [
        new THREE.Vector3(-0.45, 0.8, -0.36),
        new THREE.Vector3(-0.78, 0.36, -0.32),
        new THREE.Vector3(-0.98, 0.02, 0.12),
        new THREE.Vector3(-1.68, 0.02, 0.48),
        new THREE.Vector3(-2.1, 0.45, 0.65),
      ],
      0.011
    )
    .coil([0.62, 0.01, 0.72], 0.14, 3, 0.01)
    .mesh(darkCable);

  // Thick braided red & black cables connecting Time Leap headset into PhoneWave side port
  const timeLeapCables = new THREE.Group();
  const redMesh = new Ropes()
    .line(
      [
        new THREE.Vector3(-0.28, 0.86, 0.14),
        new THREE.Vector3(-0.08, 0.82, 0.3),
        new THREE.Vector3(0.22, 0.81, 0.28),
        new THREE.Vector3(0.44, 0.92, 0.08),
        new THREE.Vector3(0.39, 1.01, -0.07),
      ],
      0.013
    )
    .mesh(redCable);
  const blackMesh = new Ropes()
    .line(
      [
        new THREE.Vector3(-0.48, 0.86, 0.08),
        new THREE.Vector3(-0.22, 0.8, 0.34),
        new THREE.Vector3(0.26, 0.8, 0.24),
        new THREE.Vector3(0.42, 0.88, 0.0),
        new THREE.Vector3(0.39, 0.97, -0.03),
      ],
      0.011
    )
    .mesh(darkCable);
  const dataMesh = new Ropes()
    .line(
      [
        new THREE.Vector3(-0.36, 0.84, -0.06),
        new THREE.Vector3(-0.52, 0.81, -0.14),
        new THREE.Vector3(-0.68, 0.8, -0.22),
      ],
      0.009
    )
    .mesh(blueCable);
  timeLeapCables.add(redMesh, blackMesh, dataMesh);

  return { baseCables, timeLeapCables };
}

/** Daru's dark rolling swivel office chair for the hacker workstation */
export function buildDaruOfficeChair(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();
  const darkMetal = aiMetalMat(1, 1, '#323844', 0.42, 0.72);
  const fabric = flatPaint('#2d333f', 0.88);
  const accent = flatPaint('#404858', 0.82);

  // 5-star rolling caster base
  b.cyl(0.028, 0.36, darkMetal, 0, 0.22, 0, [0, 0, 0], 12);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.box(0.036, 0.026, 0.28, darkMetal, Math.sin(a) * 0.14, 0.06, Math.cos(a) * 0.14, 0.008, [0, a, 0]);
    b.cyl(0.024, 0.022, flatPaint('#1a1d24', 0.7), Math.sin(a) * 0.26, 0.024, Math.cos(a) * 0.26, [0, 0, Math.PI / 2], 10);
  }
  // Padded cushion seat, backrest & armrests
  b.box(0.48, 0.075, 0.46, fabric, 0, 0.44, 0.02, 0.026);
  b.box(0.06, 0.36, 0.025, darkMetal, 0, 0.62, -0.22, 0.008, [0.1, 0, 0]);
  b.box(0.45, 0.46, 0.075, fabric, 0, 0.82, -0.21, 0.028, [-0.08, 0, 0]);
  b.box(0.36, 0.26, 0.02, accent, 0, 0.82, -0.175, 0.012, [-0.08, 0, 0]);
  for (const sx of [-0.24, 0.24]) {
    b.box(0.032, 0.18, 0.032, darkMetal, sx, 0.54, 0.0, 0.008);
    b.box(0.052, 0.028, 0.28, flatPaint('#20242c', 0.65), sx, 0.64, 0.02, 0.01);
  }

  group.add(b.done());
  return group;
}

/** Messy Room 201 floor clutter: stacked manga/magazines, open red metal toolbox, boxes & tipped cans */
export function buildLabFloorMess(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();

  // Stack of magazines & electronics catalogs by the mini-fridge / washroom corner
  const magColors = ['#d94d3b', '#3a75b5', '#e8b93c', '#f0ead8', '#3c8c64', '#c95c8a'];
  for (let i = 0; i < 6; i++) {
    b.box(
      0.24,
      0.024,
      0.32,
      flatPaint(magColors[i % magColors.length], 0.72),
      -2.52 + Math.sin(i * 1.7) * 0.02,
      0.012 + i * 0.025,
      -0.62 + Math.cos(i * 1.3) * 0.02,
      0.004,
      [0, (i - 2.5) * 0.14, 0]
    );
  }

  // Second messy stack of papers/manga near the corduroy sofa & coffee table
  for (let i = 0; i < 4; i++) {
    b.box(
      0.22,
      0.022,
      0.28,
      flatPaint(magColors[(i + 2) % magColors.length], 0.74),
      -0.28 + i * 0.015,
      0.011 + i * 0.023,
      -1.35 + (i % 2) * 0.02,
      0.004,
      [0, 0.35 - i * 0.18, 0]
    );
  }

  // Open red metal electronics toolbox resting on floorboards near workbench
  const redSteel = aiMetalMat(1, 1, '#b8322c', 0.42, 0.56);
  const chrome = paintedMetal('#cdd6e2', { rough: 0.22, metal: 0.86 });
  b.box(0.42, 0.16, 0.22, redSteel, 0.88, 0.08, 0.72, 0.012, [0, -0.34, 0]);
  b.box(0.42, 0.04, 0.22, redSteel, 0.96, 0.2, 0.62, 0.01, [-1.15, -0.34, 0]);
  b.cyl(0.01, 0.22, chrome, 0.85, 0.17, 0.74, [0, 0.4, Math.PI / 2], 8);
  b.box(0.14, 0.024, 0.08, flatPaint('#d4a635', 0.52), 0.76, 0.012, 0.88, 0.004, [0, 0.5, 0]); // multimeter / parts

  // Scattered blue plastic electronics parts bin next to Daru's desk
  b.box(0.36, 0.22, 0.28, flatPaint('#2c5d8f', 0.52), -2.55, 0.11, 1.85, 0.014, [0, 0.22, 0]);
  b.box(0.22, 0.14, 0.03, flatPaint('#2e7a48', 0.58), -2.52, 0.24, 1.84, 0.004, [0.25, 0.4, 0.18]);

  group.add(b.done());

  // Stenciled cardboard parts box tucked beside sofa & shower partition
  const boxTex = createCardboardBoxTex('AKIBA JUNK // LAB');
  const sofaBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.32, 0.36),
    new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.88 })
  );
  sofaBox.position.set(-2.35, 0.16, -2.05);
  sofaBox.rotation.y = 0.24;
  sofaBox.castShadow = true;
  group.add(sofaBox);

  // Extra tipped Dk. Pepper cans on the floor near workbench & coffee table
  const floorCan1 = buildDrPepperCan();
  floorCan1.position.set(-0.48, 0.032, -1.02);
  floorCan1.rotation.set(Math.PI / 2, 0.6, 0.9);
  const floorCan2 = buildDrPepperCan();
  floorCan2.position.set(-1.68, 0, -1.12);
  group.add(floorCan1, floorCan2);

  return group;
}

