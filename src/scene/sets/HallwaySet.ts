// Scene 09 — Radio Kaikan 8F Institutional Hallway: Day One & The Loophole (Shots 6B & 7A — Strictly Zero Characters).
// Real-life scuffed institutional Japanese floor tiles, aged plaster walls & brushed metal wainscoting,
// recessed 8F office doors & room plaques, illuminated green Japanese 非常口 EXIT sign, overhead cable tray & sprinklers,
// heavy steel fire doors, frosted rear window pouring 6200K daylight + 2500K crimson glow, red metal briefcase,
// scattered Time Machine Thesis pages, snapping 8500K handheld taser, and open lighter igniting the thesis folder.
import * as THREE from 'three';
import { inkOutline } from '../../kit/ink';
import { Builder, flatPaint, paintedMetal } from '../../kit/painted';
import { contactShadow, getBlobTex } from '../../kit/sky';
import { aiHallwayTileMat, aiMetalMat, aiWallMat } from '../aiMaterials';
import type { HallwayMoodId } from '../scenes';
import {
  createExitSignTex,
  createFireDoorSignTex,
  createRoomPlaqueTex,
  createThesisPageTex,
} from '../textures';

export interface InteractiveHallwaySet {
  scene: THREE.Scene;
  update: (mood: HallwayMoodId, elapsed: number) => void;
}

export function createHallwaySet(envMap: THREE.Texture | null): InteractiveHallwaySet {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#18202c');
  scene.fog = new THREE.Fog('#1f2836', 9.5, 27);
  if (envMap) {
    scene.environment = envMap;
    scene.environmentIntensity = 0.24;
  }

  const b = new Builder();
  // Real-life photographic scuffed institutional office floor tiles (no synthetic GridHelper!)
  const floorTileMat = aiHallwayTileMat(2.2, 10.5, '#adb6c0');
  const upperWall = aiWallMat(5.2, 1.6, '#b4bac2', 0.94);
  const lowerWainscot = aiMetalMat(4.6, 1.0, '#4e5866', 0.64, 0.22);
  const rubberBase = flatPaint('#20242c', 0.82);
  const ceilingMat = aiWallMat(3.0, 5.0, '#8d949e', 0.95);
  const steelTrim = aiMetalMat(1, 1, '#98a2b0', 0.34, 0.78);
  const darkMetal = aiMetalMat(1, 1, '#2b303a', 0.48, 0.65);
  const briefcaseRed = new THREE.MeshPhysicalMaterial({
    color: '#a31c1a',
    roughness: 0.34,
    metalness: 0.36,
    clearcoat: 0.42,
    clearcoatRoughness: 0.3,
  });

  // --- 1. Narrow Institutional 8F Radio Kaikan Corridor (width 3.0m, height 3.1m, length 15.4m — 100% disjoint bands!) ---
  b.box(3.2, 0.16, 15.4, floorTileMat, 0, -0.08, 0, 0.01); // real-life scuffed linoleum tile corridor floor (top at y = 0.00)
  b.box(3.2, 0.16, 15.4, ceilingMat, 0, 3.18, 0, 0.01); // ceiling slab (bottom at y = 3.10)
  // Left & Right institutional walls split into strictly non-overlapping vertical bands (zero Z-fighting!)
  for (const sx of [-1.52, 1.52]) {
    const sign = sx < 0 ? -1 : 1;
    b.box(0.16, 1.975, 15.4, upperWall, sx, 2.1125, 0, 0.006); // y = 1.125..3.100, inner face = ±1.440
    b.box(0.16, 0.07, 15.2, steelTrim, sign * 1.49, 1.09, 0, 0.004); // y = 1.055..1.125, inner face = ±1.410
    b.box(0.16, 0.945, 15.2, lowerWainscot, sign * 1.505, 0.5825, 0, 0.006); // y = 0.110..1.055, inner face = ±1.425
    b.box(0.16, 0.11, 15.2, rubberBase, sign * 1.495, 0.055, 0, 0.004); // y = 0.000..0.110, inner face = ±1.415
  }
  // Ceiling structural concrete beams (cleanly stopping short of walls at ±1.43 and ceiling at 3.098!), troffers & sprinklers
  for (let bz = -6.0; bz <= 6.0; bz += 3.0) {
    b.box(2.86, 0.215, 0.26, ceilingMat, 0, 2.9875, bz, 0.008); // y = 2.880..3.095
    b.box(0.32, 0.045, 1.24, steelTrim, 0, 3.072, bz + 1.5, 0.005);
    b.cyl(0.022, 0.06, steelTrim, 0.48, 3.065, bz + 1.5, [0, 0, 0], 10);
  }
  // Overhead galvanized steel cable tray running cleanly BELOW concrete beams (y = 2.82), anchored by hanger rods BETWEEN beams!
  b.box(0.28, 0.036, 14.2, darkMetal, -0.96, 2.82, -0.35, 0.004);
  for (const hz of [-4.5, -1.5, 1.5, 4.5]) {
    b.cyl(0.011, 0.26, darkMetal, -1.06, 2.968, hz, [0, 0, 0], 8);
    b.cyl(0.011, 0.26, darkMetal, -0.86, 2.968, hz, [0, 0, 0], 8);
  }
  b.cyl(0.024, 14.8, darkMetal, -1.36, 2.74, 0, [Math.PI / 2, 0, 0], 8);
  b.cyl(0.02, 14.8, darkMetal, 1.36, 2.74, 0, [Math.PI / 2, 0, 0], 8);

  // Recessed 8F Office / Conference Room Doors Along Left & Right Walls — Architectural Realistic Molded Steel Doors!
  const doorFaceMat = aiMetalMat(1, 2, '#9aa3ae', 0.42, 0.34); // crisp satin light-slate institutional Japanese office door
  const doorInsetMat = aiMetalMat(1, 2, '#828b96', 0.48, 0.36);
  const jambMat = aiMetalMat(1, 2, '#505b6a', 0.38, 0.68);
  const chromeHardware = paintedMetal('#d4dce6', { rough: 0.2, metal: 0.9 });
  const frostedTransomMat = new THREE.MeshPhysicalMaterial({
    color: '#c8d6e4',
    emissive: '#344860',
    emissiveIntensity: 0.25,
    roughness: 0.32,
    metalness: 0.08,
    clearcoat: 0.65,
    transparent: true,
    opacity: 0.88,
  });
  const wiredVisionGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#6e849c',
    emissive: '#1e3044',
    emissiveIntensity: 0.32,
    roughness: 0.14,
    metalness: 0.15,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.66,
  });

  const sideDoorSpecs: { x: number; z: number; code: string; sub: string }[] = [
    { x: -1.44, z: 0.9, code: '8F-A', sub: 'CONFERENCE HALL' },
    { x: 1.44, z: -0.4, code: '8F-B', sub: 'LECTURE ROOM' },
    { x: 1.44, z: -4.6, code: '8F-C', sub: 'PRESS ARCHIVE' },
    { x: -1.44, z: -5.8, code: '8F-D', sub: 'ROOF ACCESS' },
  ];
  for (const spec of sideDoorSpecs) {
    const inward = spec.x < 0 ? 1 : -1;
    // Step door jamb cleanly proud of chair-rail (±1.410) with ZERO coplanar overlaps between side jambs, header & transom!
    const base = spec.x + inward * 0.072; // inner-most plane at ±1.334, back plane at ±1.402 (cleanly proud of ±1.410 chair rail!)
    b.box(0.068, 2.47, 0.074, jambMat, base, 1.235, spec.z - 0.51, 0.005); // left jamb: y = 0..2.470
    b.box(0.068, 2.47, 0.074, jambMat, base, 1.235, spec.z + 0.51, 0.005); // right jamb: y = 0..2.470
    b.box(0.068, 0.074, 1.094, jambMat, base, 2.509, spec.z, 0.005); // top header strictly above jambs: y = 2.472..2.546
    b.box(0.066, 0.064, 0.942, jambMat, base, 2.13, spec.z, 0.004); // transom bar strictly between jambs (z = ±0.471)
    // Satin light-slate steel door leaf cleanly framed inside jambs & below transom bar
    b.box(0.04, 2.094, 0.938, doorFaceMat, base + inward * 0.004, 1.047, spec.z, 0.005);
    // Upper & lower recessed molded door panels cleanly proud of door leaf face
    b.box(0.016, 0.78, 0.72, doorInsetMat, base + inward * 0.028, 1.54, spec.z, 0.004);
    b.box(0.016, 0.62, 0.72, doorInsetMat, base + inward * 0.028, 0.68, spec.z, 0.004);
    // Brushed stainless kickplate along bottom of door leaf
    b.box(0.012, 0.22, 0.9, chromeHardware, base + inward * 0.032, 0.12, spec.z, 0.003);
    // Stainless steel escutcheon lockset plate, deadbolt cylinder & curved lever handle!
    b.box(0.014, 0.24, 0.065, chromeHardware, base + inward * 0.036, 1.02, spec.z + 0.36, 0.004);
    b.cyl(0.014, 0.028, chromeHardware, base + inward * 0.048, 1.08, spec.z + 0.36, [0, 0, Math.PI / 2], 12); // deadbolt
    b.cyl(0.012, 0.048, chromeHardware, base + inward * 0.056, 0.98, spec.z + 0.36, [0, 0, Math.PI / 2], 10); // lever post
    b.cyl(0.011, 0.135, chromeHardware, base + inward * 0.08, 0.98, spec.z + 0.3, [Math.PI / 2, 0, 0], 10); // lever handle bar
    // 3 realistic cylindrical steel knuckle hinges on hinge edge
    for (const hy of [0.34, 1.08, 1.82]) {
      b.cyl(0.013, 0.11, jambMat, base + inward * 0.034, hy, spec.z - 0.47, [0, 0, 0], 10);
    }
    // Overhead hydraulic door closer box on header
    b.box(0.046, 0.065, 0.24, jambMat, base + inward * 0.042, 2.04, spec.z - 0.26, 0.005);

    // Frosted upper glass transom pane (cleanly between jambs & between transom bar 2.162 and header 2.472)
    const transom = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.304, 0.932), frostedTransomMat);
    transom.position.set(base + inward * 0.01, 2.317, spec.z);
    transom.userData.noInk = true;
    scene.add(transom);

    // Crisp illuminated/printed 8F room number plaque mounted cleanly beside the jamb
    const plaqueTex = createRoomPlaqueTex(spec.code, spec.sub);
    const plaqueMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.145, 0.255),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.38, metalness: 0.22 })
    );
    plaqueMesh.position.set(spec.x + inward * 0.042, 1.62, spec.z - 0.72);
    plaqueMesh.userData.noInk = true;
    scene.add(plaqueMesh);
  }

  // Far hallway side-corner pillar (cleanly proud of chair-rail -1.41 -> x = -1.40..-1.06, zero wall overlap!)
  b.box(0.34, 3.09, 0.44, upperWall, -1.23, 1.545, -4.2, 0.008);
  // Institutional wall fire-hose cabinet (cleanly proud of wall +1.41) + offset inset glass + round red fire alarm bell & breaker panel
  b.box(0.14, 0.92, 0.64, briefcaseRed, 1.335, 1.4, -2.15, 0.012);
  b.box(0.022, 0.34, 0.46, flatPaint('#1c222a', 0.55), 1.258, 1.58, -2.15, 0.006); // matte dark safety glass (no glare rectangle!)
  b.cyl(0.08, 0.045, briefcaseRed, 1.38, 2.08, -2.15, [0, 0, Math.PI / 2], 16); // alarm bell
  b.box(0.1, 0.62, 0.48, steelTrim, -1.355, 1.52, 2.35, 0.008); // electrical distribution cabinet

  // --- 2. Foreground Heavy Institutional Double Steel Fire Doors (z = +3.65, 100% Disjoint Jambs & Header!) ---
  // Side jambs stop strictly at y = 2.796 below header (y = 2.800..3.096) and proud of chair-rail (±1.410) — zero Z-fighting!
  b.box(0.14, 2.796, 0.32, jambMat, -1.335, 1.398, 3.65, 0.008);
  b.box(0.14, 2.796, 0.32, jambMat, 1.335, 1.398, 3.65, 0.008);
  b.box(2.81, 0.296, 0.32, jambMat, 0, 2.948, 3.65, 0.008);
  b.box(0.036, 2.78, 0.04, flatPaint('#16181e', 0.88), -1.245, 1.39, 3.65, 0.004);
  b.box(0.036, 2.78, 0.04, flatPaint('#16181e', 0.88), 1.245, 1.39, 3.65, 0.004);

  // Build both hinged Fire Door Leaves as rich hierarchical Three.js Groups (recessed panels, wired safety glass
  // vision lites, hydraulic overhead closer + scissor arm, tubular stainless panic crash bar + brackets, kickplate & 防火戸 decal!)
  const fireDecalTex = createFireDoorSignTex();
  const fireDecalMat = new THREE.MeshStandardMaterial({ map: fireDecalTex, roughness: 0.42 });
  const fireLeafPaint = aiMetalMat(1, 2, '#a8b6c6', 0.38, 0.30); // realistic industrial satin grey-blue painted fire steel!
  const fireLeafInset = aiMetalMat(1, 2, '#8694a4', 0.44, 0.34);

  const buildFireDoorLeaf = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 1.28, 0, 3.62);
    // Open outward slightly into corridor framing Shot 6B naturally
    pivot.rotation.y = side === -1 ? 1.16 : -1.16;

    const dir = -side; // leaf extends from hinge toward corridor center
    const leafW = 0.88;
    const leafH = 2.66;
    const cx = dir * (leafW * 0.5);

    // Outer steel door perimeter rails (100% disjoint non-overlapping stiles & rails — zero Z-fighting!)
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.338, 0.068), fireLeafPaint);
    topRail.position.set(cx, 2.491, 0); // y = 2.322..2.660
    const botPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW, 1.178, 0.068), fireLeafPaint);
    botPanel.position.set(cx, 0.589, 0); // y = 0.000..1.178
    const hingeStile = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.14, 0.068), fireLeafPaint);
    hingeStile.position.set(dir * 0.21, 1.75, 0); // y = 1.180..2.320 strictly between rails
    const lockStile = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.14, 0.068), fireLeafPaint);
    lockStile.position.set(dir * (leafW - 0.09), 1.75, 0); // y = 1.180..2.320 strictly between rails

    // Recessed lower decorative steel panel + stainless steel scuff kickplate cleanly proud of botPanel
    const lowRecess = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.62, 0.082), fireLeafInset);
    lowRecess.position.set(cx, 0.68, 0);
    const kickPlate = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.04, 0.26, 0.078), chromeHardware);
    kickPlate.position.set(cx, 0.14, 0);

    // Tall Narrow Wired Safety-Glass Vision Lite with 100% disjoint glazing bead rails (zero corner Z-fighting!)
    const vx = dir * 0.56;
    const visionGlass = new THREE.Mesh(new THREE.BoxGeometry(0.244, 1.104, 0.022), wiredVisionGlassMat);
    visionGlass.position.set(vx, 1.75, 0);
    visionGlass.userData.noInk = true;
    const glazingFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.176, 0.082), jambMat);
    glazingFrameL.position.set(vx - 0.14, 1.75, 0);
    const glazingFrameR = glazingFrameL.clone();
    glazingFrameR.position.set(vx + 0.14, 1.75, 0);
    const glazingFrameT = new THREE.Mesh(new THREE.BoxGeometry(0.242, 0.036, 0.082), jambMat);
    glazingFrameT.position.set(vx, 2.32, 0); // strictly between left & right vertical beads
    const glazingFrameB = glazingFrameT.clone();
    glazingFrameB.position.set(vx, 1.18, 0);

    // Fine cross-wire reinforcement bars inside safety glass
    for (let wy = 1.32; wy <= 2.18; wy += 0.17) {
      const wireH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.006, 0.026), jambMat);
      wireH.position.set(vx, wy, 0);
      wireH.userData.noInk = true;
      pivot.add(wireH);
    }

    // Heavy Tubular Stainless Steel Panic Crash Bar + Left/Right Die-Cast Mounting Brackets (both sides!)
    for (const faceZ of [-1, 1]) {
      const barCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.64, 12), chromeHardware);
      barCyl.rotation.z = Math.PI / 2;
      barCyl.position.set(cx, 1.02, faceZ * 0.095);
      const brk1 = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.075), jambMat);
      brk1.position.set(cx - 0.28, 1.02, faceZ * 0.062);
      const brk2 = brk1.clone();
      brk2.position.set(cx + 0.28, 1.02, faceZ * 0.062);
      pivot.add(barCyl, brk1, brk2);
    }

    // Hydraulic Overhead Door Closer Box + Articulated Scissor Arm at top hinge edge
    const closerBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.068, 0.065), jambMat);
    closerBody.position.set(dir * 0.22, 2.52, 0.065);
    const closerArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.02), chromeHardware);
    closerArm.position.set(dir * 0.16, 2.6, 0.11);
    closerArm.rotation.set(0, side * 0.45, 0.14);

    // 3 Heavy Industrial Butt Hinges along hinge edge
    for (const hy of [0.36, 1.34, 2.34]) {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 10), chromeHardware);
      hinge.position.set(0, hy, 0.036);
      pivot.add(hinge);
    }

    // Crisp Japanese Red-and-White "防火戸 FIRE DOOR" Warning Decal cleanly offset from door face (zero Z-fighting!)
    const decalF = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.13), fireDecalMat);
    decalF.position.set(dir * 0.22, 1.48, 0.042);
    decalF.userData.noInk = true;
    const decalB = decalF.clone();
    decalB.position.set(dir * 0.22, 1.48, -0.042);
    decalB.rotation.y = Math.PI;

    pivot.add(
      topRail,
      botPanel,
      hingeStile,
      lockStile,
      lowRecess,
      kickPlate,
      visionGlass,
      glazingFrameT,
      glazingFrameB,
      glazingFrameL,
      glazingFrameR,
      closerBody,
      closerArm,
      decalF,
      decalB
    );
    pivot.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    scene.add(pivot);
  };
  buildFireDoorLeaf(-1);
  buildFireDoorLeaf(1);

  // --- 3. Tall Frosted Rear Hallway Window Frame & Mullions (z = -7.5, 100% Disjoint!) ---
  b.box(2.82, 0.42, 0.22, lowerWainscot, 0, 0.21, -7.5, 0.008); // y = 0.00..0.42
  b.box(0.22, 2.67, 0.22, darkMetal, -1.30, 1.758, -7.5, 0.008); // strictly above wainscot: y = 0.423..3.093
  b.box(0.22, 2.67, 0.22, darkMetal, 1.30, 1.758, -7.5, 0.008);
  for (const mx of [-0.46, 0.46]) {
    b.box(0.06, 2.66, 0.09, darkMetal, mx, 1.755, -7.45, 0.004); // vertical mullions proud of horizontal mullions in Z
  }
  for (const my of [1.18, 2.02]) {
    b.box(2.38, 0.06, 0.068, darkMetal, 0, my, -7.45, 0.004); // thinner Z depth so zero coplanar crossing Z-fighting!
  }

  // --- 4. Hero Floor Storytelling Props (ZERO Characters!): Red Metal Briefcase + Taser + Open Zippo Lighter ---
  b.box(0.52, 0.14, 0.36, briefcaseRed, -0.44, 0.072, 0.48, 0.016, [0, 0.36, 0]);
  b.box(0.16, 0.032, 0.035, steelTrim, -0.35, 0.075, 0.69, 0.006, [0, 0.36, 0]);
  b.box(0.05, 0.045, 0.025, steelTrim, -0.54, 0.08, 0.62, 0.004, [0, 0.36, 0]);
  b.box(0.05, 0.045, 0.025, steelTrim, -0.22, 0.08, 0.72, 0.004, [0, 0.36, 0]);

  b.box(0.095, 0.055, 0.22, flatPaint('#20252e', 0.44, 0.18), -0.06, 0.03, 0.94, 0.012, [0, -0.42, 0]);
  b.box(0.07, 0.025, 0.05, flatPaint('#d6a828', 0.4), -0.06, 0.056, 0.96, 0.005, [0, -0.42, 0]);
  b.cyl(0.007, 0.045, steelTrim, -0.14, 0.036, 0.83, [Math.PI / 2, 0, 0.42], 8);
  b.cyl(0.007, 0.045, steelTrim, -0.085, 0.036, 0.805, [Math.PI / 2, 0, 0.42], 8);

  const lighterSteel = paintedMetal('#d4dce6', { rough: 0.22, metal: 0.9 });
  b.box(0.055, 0.075, 0.024, lighterSteel, 0.29, 0.038, -0.28, 0.005, [0, -0.58, 0]);
  b.box(0.055, 0.032, 0.024, lighterSteel, 0.32, 0.082, -0.24, 0.005, [0, -0.58, -1.25]);
  b.cyl(0.011, 0.028, steelTrim, 0.285, 0.086, -0.285, [0, 0, 0], 10);

  // Corridor shell receives shadows cleanly without self-shadow-acne from grazing rear spotlight!
  const shellGroup = b.done(false);
  shellGroup.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.receiveShadow = true;
      o.castShadow = false;
    }
  });
  scene.add(shellGroup);

  // --- 5. Illuminated Japanese Green Emergency Exit Sign (非常口 EXIT) Mounted Cleanly Below Header ---
  const exitTex = createExitSignTex();
  const exitHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.2, 0.07),
    new THREE.MeshStandardMaterial({ color: '#c4cad2', roughness: 0.42, metalness: 0.4 })
  );
  exitHousing.position.set(0.0, 2.66, 3.65); // top at 2.76, safely below fire door header (2.80)
  const exitFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.16),
    new THREE.MeshStandardMaterial({
      map: exitTex,
      emissive: '#3cff96',
      emissiveMap: exitTex,
      emissiveIntensity: 0.88,
      roughness: 0.25,
    })
  );
  exitFace.position.set(0.0, 2.66, 3.694);
  exitFace.userData.noInk = true;
  // Second distant EXIT sign halfway down the corridor
  const exitHousing2 = exitHousing.clone();
  exitHousing2.position.set(0.0, 2.72, -2.9);
  const exitFace2 = exitFace.clone();
  exitFace2.position.set(0.0, 2.72, -2.856);
  const exitGlow = new THREE.PointLight('#2ee87c', 0.65, 3.2, 1.8);
  exitGlow.position.set(0.0, 2.56, -2.75);
  scene.add(exitHousing, exitFace, exitHousing2, exitFace2, exitGlow);

  // --- 6. Tall Rear Frosted Glass Window + Soft Volumetric Corridor Light Shaft ---
  const windowMat = new THREE.ShaderMaterial({
    uniforms: {
      uLoophole: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uLoophole;
      varying vec2 vUv;
      void main() {
        vec3 coldGlass = mix(vec3(0.36, 0.48, 0.64), vec3(0.68, 0.78, 0.90), smoothstep(0.18, 0.96, vUv.y));
        float cityGlow = exp(-pow((vUv.y - 0.18) * 3.8, 2.0));
        vec3 crimson = vec3(0.95, 0.24, 0.06) * cityGlow * mix(0.95, 0.65, uLoophole);
        float frost = 0.95 + 0.05 * sin(vUv.x * 65.0) * cos(vUv.y * 55.0);
        gl_FragColor = vec4((coldGlass + crimson) * frost, 1.0);
      }
    `,
  });
  const rearWindow = new THREE.Mesh(new THREE.PlaneGeometry(2.58, 2.68), windowMat);
  // Placed cleanly behind the steel mullions (z = -7.45, depth 0.10 -> back at -7.50) so zero clipping/flicker!
  rearWindow.position.set(0, 1.72, -7.52);
  rearWindow.userData.noInk = true;
  scene.add(rearWindow);

  // Soft feathered volumetric daylight beam spilling from the frosted rear window (smooth alpha fade to 0 on all edges!)
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: {
      uLoophole: { value: 0.0 },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uLoophole;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        // Smooth edge feathering to exact 0.0 along left, right, bottom, and top edges (zero hard trapezoid contour!)
        float leftFade = smoothstep(0.0, 0.36, vUv.x);
        float rightFade = smoothstep(1.0, 0.64, vUv.x);
        float bottomFade = smoothstep(0.0, 0.44, vUv.y);
        float topFade = smoothstep(1.0, 0.84, vUv.y);
        float edgeMask = pow(leftFade * rightFade, 1.25) * pow(bottomFade, 1.45) * topFade;

        // Gentle atmospheric distance attenuation down the corridor + subtle mullion shaft ribs
        float lengthFalloff = pow(vUv.y, 1.35);
        float ribs = 0.86 + 0.14 * sin((vUv.x - 0.5) * 18.8495);
        float viewGrazing = pow(abs(dot(normalize(vNormalW), normalize(vViewDir))), 0.55);

        vec3 coolCol = vec3(0.62, 0.78, 0.96);
        vec3 warmBounce = vec3(0.92, 0.34, 0.16);
        vec3 col = mix(coolCol, warmBounce, (1.0 - vUv.y) * 0.24 * (1.0 - uLoophole * 0.45));

        float alpha = edgeMask * lengthFalloff * ribs * viewGrazing * mix(0.115, 0.085, uLoophole);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const lightShaft = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 6.4), shaftMat);
  lightShaft.position.set(0, 1.18, -4.35);
  lightShaft.rotation.x = -1.24;
  lightShaft.userData.noInk = true;
  scene.add(lightShaft);

  // Feathered radial crimson floor puddle sheen (soft alpha edges, matte-wet satin finish — zero harsh oval sticker or white glare!)
  const crimsonSheen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 0.92),
    new THREE.MeshStandardMaterial({
      color: '#4e0a0e',
      alphaMap: getBlobTex(),
      roughness: 0.34,
      metalness: 0.06,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  crimsonSheen.rotation.x = -Math.PI / 2;
  crimsonSheen.position.set(-0.28, 0.008, 0.04);
  crimsonSheen.userData.noInk = true;
  scene.add(crimsonSheen);

  // --- 7. Scattered White Time Machine Thesis Pages + Burning Thesis Folder ---
  const cleanPageTex = createThesisPageTex(false);
  const scorchedPageTex = createThesisPageTex(true);
  const cleanPageMat = new THREE.MeshStandardMaterial({
    map: cleanPageTex,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const scorchedPageMat = new THREE.MeshStandardMaterial({
    map: scorchedPageTex,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });

  const folder = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.36), flatPaint('#c8a878', 0.85));
  folder.position.set(0.14, 0.009, -0.36);
  folder.rotation.y = 0.18;
  scene.add(folder);

  const pagePlacements: [number, number, number, boolean][] = [
    [-0.12, 0.16, 0.42, false],
    [0.24, 0.34, -0.35, false],
    [-0.64, -0.22, 0.92, false],
    [0.48, -0.78, -0.68, false],
    [-0.22, -0.95, 0.24, false],
    [0.14, -0.36, 0.18, true],
  ];
  for (let i = 0; i < pagePlacements.length; i++) {
    const [px, pz, rot, isBurn] = pagePlacements[i];
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), isBurn ? scorchedPageMat : cleanPageMat);
    sheet.rotation.set(-Math.PI / 2, 0, rot);
    // Clean vertical clearance above floor tiles, crimsonSheen (0.008) and folder top (0.015) — zero Z-fighting!
    sheet.position.set(px, isBurn ? 0.019 : 0.014 + i * 0.0025, pz);
    sheet.userData.noInk = true;
    scene.add(sheet);
  }

  // --- 8. Animated 8500K Taser Electric Arc + 2400K Flickering Firelight & Rising Embers ---
  const loopholeFxGroup = new THREE.Group();

  const arcGeo = new THREE.BufferGeometry();
  const arcPts = new Float32Array(7 * 3);
  arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPts, 3));
  const arcLine = new THREE.Line(
    arcGeo,
    new THREE.LineBasicMaterial({ color: '#8ef4ff', transparent: true, opacity: 0.98 })
  );
  arcLine.userData.noInk = true;
  const taserFlare = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getBlobTex(),
      color: '#76e8ff',
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  taserFlare.scale.set(0.3, 0.3, 1);
  taserFlare.position.set(-0.11, 0.048, 0.81);
  loopholeFxGroup.add(arcLine, taserFlare);

  // Organic animated multi-tongued flame shader (crossed soft cards — zero low-poly sharp triangle cones!)
  const makeFlameMat = (seedOffset: number) =>
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seedOffset },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSeed;
        varying vec2 vUv;
        void main() {
          float y = vUv.y;
          float sway = sin(y * 7.5 - uTime * 7.2 + uSeed) * 0.08 * y + cos(y * 12.0 - uTime * 11.0 + uSeed * 2.0) * 0.035 * y;
          float x = (vUv.x - 0.5) * 2.0 + sway;
          // Teardrop organic width profile narrowing smoothly toward flame tip
          float width = pow(max(0.0, 1.0 - y), 0.78) * (0.72 + 0.28 * sin(y * 3.14159));
          float d = abs(x) / max(0.001, width);
          float baseMask = smoothstep(0.0, 0.14, y) * smoothstep(1.0, 0.62, y);
          float core = smoothstep(0.55, 0.0, d) * smoothstep(0.75, 0.08, y);
          float outer = smoothstep(1.0, 0.12, d) * baseMask;
          float lick = 0.82 + 0.18 * sin(y * 16.0 - uTime * 10.5 + uSeed * 3.1);
          vec3 outerCol = mix(vec3(1.0, 0.28, 0.04), vec3(1.0, 0.62, 0.14), 1.0 - y);
          vec3 coreCol = vec3(1.0, 0.94, 0.68);
          vec3 col = outerCol * outer * lick + coreCol * core * 0.9;
          float alpha = clamp(outer * 0.88 + core * 0.45, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

  const flameMatA = makeFlameMat(0.0);
  const flameMatB = makeFlameMat(2.1);
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0.22, 0.16, -0.32);
  const fCard1 = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.3), flameMatA);
  const fCard2 = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.3), flameMatB);
  fCard2.rotation.y = Math.PI / 2;
  const fCard3 = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.24), flameMatA);
  fCard3.rotation.y = Math.PI / 4;
  fCard3.position.set(-0.02, -0.02, 0.015);
  fCard1.userData.noInk = true;
  fCard2.userData.noInk = true;
  fCard3.userData.noInk = true;
  flameGroup.add(fCard1, fCard2, fCard3);

  const lighterFlameMat = makeFlameMat(4.4);
  const lighterFlame = new THREE.Mesh(new THREE.PlaneGeometry(0.042, 0.08), lighterFlameMat);
  lighterFlame.position.set(0.285, 0.132, -0.285);
  lighterFlame.userData.noInk = true;
  loopholeFxGroup.add(flameGroup, lighterFlame);

  const emberCount = 48;
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = 0.2 + (((i * 0.29) % 1) - 0.5) * 0.28;
    emberPos[i * 3 + 1] = 0.08 + ((i * 0.17) % 1) * 1.1;
    emberPos[i * 3 + 2] = -0.32 + (((i * 0.37) % 1) - 0.5) * 0.28;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const embers = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({
      color: '#ff9634',
      size: 0.036,
      map: getBlobTex(),
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  embers.userData.noInk = true;
  loopholeFxGroup.add(embers);
  scene.add(loopholeFxGroup);

  contactShadow(scene, -0.44, 0.005, 0.48, 0.36, 0.26, 0.48);

  inkOutline(scene, { width: 0.007, min: 0.8, max: 2.0 });

  // --- 9. Blender-Grade Motivated Corridor Lighting (Optimized 6-Light Rig, Calibrated Shadow Bias — Zero Acne/Stall!) ---
  const hemi = new THREE.HemisphereLight('#84a0c4', '#242934', 0.36);
  scene.add(hemi);

  const rearDaylight = new THREE.SpotLight('#c0dcff', 4.6, 22.0, Math.PI * 0.34, 0.55, 1.25);
  rearDaylight.position.set(0, 2.45, -7.0);
  rearDaylight.target.position.set(0, 0.15, 2.2);
  rearDaylight.castShadow = true;
  rearDaylight.shadow.mapSize.set(1024, 1024);
  rearDaylight.shadow.camera.near = 0.8;
  rearDaylight.shadow.camera.far = 16.5;
  rearDaylight.shadow.bias = -0.0003;
  rearDaylight.shadow.normalBias = 0.045;
  scene.add(rearDaylight, rearDaylight.target);

  // Subtle crimson horizon bounce tucked near the rear frosted window (no neon-red wall blotches or floor hotspot!)
  const crimsonAccent = new THREE.PointLight('#ff4622', 0.72, 6.8, 1.75);
  crimsonAccent.position.set(0, 1.35, -6.55);
  scene.add(crimsonAccent);

  const taserLight = new THREE.PointLight('#52dcff', 1.7, 3.0, 1.65);
  taserLight.position.set(-0.11, 0.28, 0.82);
  scene.add(taserLight);

  const fireLight = new THREE.PointLight('#ff6e1a', 2.4, 4.8, 1.55);
  fireLight.position.set(0.22, 0.42, -0.32);
  scene.add(fireLight);

  // Crisp 5200K institutional ceiling fluorescent cleanly illuminating the foreground steel fire doors, decals & panic bars
  const entryFluorFill = new THREE.PointLight('#d8eaff', 5.4, 11.5, 1.25);
  entryFluorFill.position.set(0.0, 2.18, 4.78);
  scene.add(entryFluorFill);

  const update = (mood: HallwayMoodId, elapsed: number) => {
    const isLoophole = mood === 'loophole';
    windowMat.uniforms.uLoophole.value = isLoophole ? 1.0 : 0.0;
    shaftMat.uniforms.uLoophole.value = isLoophole ? 1.0 : 0.0;
    loopholeFxGroup.visible = isLoophole;

    if (isLoophole) {
      // Smooth organic electric crackle & animated flame shader (zero harsh step-function strobe flicker!)
      const snap = 0.76 + 0.24 * Math.sin(elapsed * 12.0) * Math.cos(elapsed * 8.0);
      taserLight.intensity = 1.75 * snap;
      taserFlare.scale.setScalar(0.2 + 0.07 * snap);

      const posAttr = arcGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const x = THREE.MathUtils.lerp(-0.14, -0.085, t);
        const z = THREE.MathUtils.lerp(0.83, 0.805, t);
        const jitter = i === 0 || i === 6 ? 0 : Math.sin(elapsed * 18 + i * 3.1) * 0.016;
        posAttr.setXYZ(i, x, 0.046 + Math.abs(jitter), z + jitter * 0.6);
      }
      posAttr.needsUpdate = true;

      const flick = 0.88 + 0.12 * Math.sin(elapsed * 7.5) + 0.05 * Math.cos(elapsed * 11.5);
      fireLight.intensity = 2.4 * flick;
      flameMatA.uniforms.uTime.value = elapsed;
      flameMatB.uniforms.uTime.value = elapsed;
      lighterFlameMat.uniforms.uTime.value = elapsed;
      flameGroup.scale.set(0.96 + 0.08 * flick, 0.98 + 0.14 * flick, 0.96 + 0.08 * flick);

      const eAttr = emberGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < emberCount; i++) {
        const u = (elapsed * (0.34 + (i % 5) * 0.07) + i / emberCount) % 1;
        const swirl = elapsed * 1.9 + i * 1.7;
        eAttr.setXYZ(
          i,
          0.22 + Math.cos(swirl) * (0.04 + u * 0.22),
          0.08 + u * 1.15,
          -0.32 + Math.sin(swirl) * (0.04 + u * 0.22)
        );
      }
      eAttr.needsUpdate = true;

      rearDaylight.intensity = 3.8;
      crimsonAccent.intensity = 0.55;
    } else {
      taserLight.intensity = 0.0;
      fireLight.intensity = 0.0;
      rearDaylight.intensity = 4.9;
      crimsonAccent.intensity = 0.78;
    }
  };

  return { scene, update };
}
