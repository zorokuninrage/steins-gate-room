// Premium Composite Procedural Craft for Akihabara Rooftops & Street Flight Corridors
// Follows Three.js composite 3-12 part assembly + InstancedMesh batching + zero per-frame GC.
import * as THREE from 'three';
import { WORLD_ANCHORS } from '../worldCoords';
import type { CityTextureBundle } from './cityTextures';

export interface CityBlockSpec {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

export interface EmissiveTrack {
  mat: THREE.MeshStandardMaterial;
  base: number;
}

export interface PremiumCityDetailsHandle {
  group: THREE.Group;
  update: (elapsed: number, dt: number) => void;
}

export interface PremiumCityContext {
  tex: CityTextureBundle;
  blocks: CityBlockSpec[];
  neonMaterials: EmissiveTrack[];
  windowMaterials: EmissiveTrack[];
  steelMat: THREE.MeshStandardMaterial;
  darkMetalMat: THREE.MeshStandardMaterial;
  whiteSteelMat: THREE.MeshStandardMaterial;
  concreteMat: THREE.MeshStandardMaterial;
  darkConcreteMat: THREE.MeshStandardMaterial;
}

/**
 * Builds 1000x-premium architectural rooftops (Radio Kaikan chain-link deck, spinning HVAC fans,
 * stairwell penthouse + caged roof ladder, skyline water towers, billboards & crimson aviation beacons)
 * PLUS dense street-level flight-corridor craft along Junk Street, Braun Building, Horin Park,
 * MayQueen+Nyan2, Chuo-dori, Electric Town Plaza (JR Akihabara Exit), Manseibashi & Yanabayashi approach.
 */
export function buildPremiumCityDetails(ctx: PremiumCityContext): PremiumCityDetailsHandle {
  const {
    tex,
    blocks,
    neonMaterials,
    windowMaterials,
    steelMat,
    darkMetalMat,
    whiteSteelMat,
    concreteMat,
    darkConcreteMat,
  } = ctx;

  const root = new THREE.Group();
  root.name = 'AkihabaraPremiumDetails';

  const spinningFans: THREE.Object3D[] = [];
  const beaconMats: THREE.MeshStandardMaterial[] = [];

  // Shared high-contrast PBR accent materials
  const galvSteelMat = new THREE.MeshStandardMaterial({
    color: '#9aa4b0',
    roughness: 0.34,
    metalness: 0.78,
  });
  const goldKaptonMat = new THREE.MeshStandardMaterial({
    color: '#d8a436',
    roughness: 0.26,
    metalness: 0.86,
  });
  const hazardYellowMat = new THREE.MeshStandardMaterial({
    color: '#e5b822',
    roughness: 0.48,
    metalness: 0.15,
  });
  const woodBenchMat = new THREE.MeshStandardMaterial({
    color: '#7a5234',
    roughness: 0.82,
    metalness: 0.04,
  });
  const warmLanternMat = new THREE.MeshStandardMaterial({
    color: '#fff4d2',
    emissive: '#ffbf5e',
    emissiveIntensity: 1.55,
    roughness: 0.2,
  });
  neonMaterials.push({ mat: warmLanternMat, base: 1.55 });

  const cyanVglMat = new THREE.MeshStandardMaterial({
    color: '#88eaff',
    emissive: '#38d0ff',
    emissiveIntensity: 1.7,
    roughness: 0.16,
    metalness: 0.3,
  });
  neonMaterials.push({ mat: cyanVglMat, base: 1.7 });

  const crimsonBeaconMat = new THREE.MeshStandardMaterial({
    color: '#ff2b2b',
    emissive: '#ff1e1e',
    emissiveIntensity: 2.1,
    roughness: 0.15,
  });
  beaconMats.push(crimsonBeaconMat);

  // =========================================================================
  // 1. RADIO KAIKAN ROOFTOP ARCHITECTURAL UPGRADE (Y = +38.0m..+48.8m)
  // =========================================================================
  const rkRoof = new THREE.Group();
  rkRoof.name = 'RadioKaikanPremiumRooftop';

  // 1A. Steins;Gate Iconic Galvanized Chain-Link Perimeter Safety Fence (Y = 38.0..40.45m)
  // Leaves jagged breach opening on the South-East roof edge (X[40..57], Z=71.6) where FG204 smashed through!
  const fenceMeshMat = new THREE.MeshStandardMaterial({
    map: tex.rkFenceAlpha,
    transparent: true,
    alphaTest: 0.18,
    side: THREE.DoubleSide,
    roughness: 0.45,
    metalness: 0.72,
  });

  const addFenceRun = (x0: number, z0: number, x1: number, z1: number, height = 2.35) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 1) return;
    const yaw = Math.atan2(dx, dz);
    const run = new THREE.Group();
    run.position.set((x0 + x1) * 0.5, 38.22, (z0 + z1) * 0.5);
    run.rotation.y = yaw;

    // Translucent diamond chain-link wire sheet
    const wire = new THREE.Mesh(new THREE.PlaneGeometry(0.05, height), fenceMeshMat);
    wire.scale.set(len / 0.05, 1, 1);
    wire.rotation.y = Math.PI / 2;
    wire.position.y = height * 0.5;
    wire.userData.noInk = true;
    run.add(wire);

    // Top, mid & bottom galvanized steel rails
    for (const ry of [0.16, height * 0.52, height]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, len, 6), galvSteelMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.y = ry;
      run.add(rail);
    }
    // Vertical galvanized fence stanchions every ~4.2m
    const posts = Math.max(2, Math.round(len / 4.2));
    for (let i = 0; i <= posts; i++) {
      const f = i / posts - 0.5;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, height + 0.12, 6), galvSteelMat);
      post.position.set(0, height * 0.5, f * len);
      run.add(post);
    }
    rkRoof.add(run);
  };

  // Perimeter fence around Radio Kaikan roof deck (X[16.6..63.4], Z[24.6..71.4])
  addFenceRun(16.6, 24.6, 63.4, 24.6); // North edge
  addFenceRun(16.6, 24.6, 16.6, 71.4); // West edge facing Chuo-dori
  addFenceRun(63.4, 24.6, 63.4, 62.0); // East edge stopping before FG204 breach
  addFenceRun(16.6, 71.4, 40.2, 71.4); // South front-left edge (clear of FG204!)
  addFenceRun(56.8, 71.4, 63.4, 71.4); // South front-right intact corner stub

  // 1B. Detailed Rooftop Stairwell Penthouse Architectural Dressing (around X=23.5, Y=38..41.3, Z=61.5)
  // Industrial steel access door + rain hood + yellow hazard threshold on South-East side facing roof deck
  const pentDoor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.25, 1.35), darkMetalMat);
  pentDoor.position.set(28.82, 39.32, 61.5);
  rkRoof.add(pentDoor);
  const pentHood = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 1.85), galvSteelMat);
  pentHood.position.set(29.2, 40.52, 61.5);
  pentHood.rotation.z = -0.18;
  rkRoof.add(pentHood);
  const pentLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.42), warmLanternMat);
  pentLight.position.set(28.92, 40.32, 61.5);
  pentLight.userData.noInk = true;
  rkRoof.add(pentLight);
  const pentStep = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 1.6), hazardYellowMat);
  pentStep.position.set(29.05, 38.28, 61.5);
  rkRoof.add(pentStep);

  // Louvered exhaust vents & caged steel service ladder climbing onto the penthouse roof
  for (const lz of [58.4, 64.4]) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 1.5), galvSteelMat);
    louver.position.set(28.8, 39.9, lz);
    rkRoof.add(louver);
  }
  const ladderGroup = new THREE.Group();
  ladderGroup.position.set(27.2, 38.2, 66.35);
  for (const lx of [-0.28, 0.28]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.6, 6), galvSteelMat);
    rail.position.set(lx, 1.8, 0);
    ladderGroup.add(rail);
  }
  for (let ry = 0.35; ry <= 3.35; ry += 0.38) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 6), galvSteelMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, ry, 0);
    ladderGroup.add(rung);
  }
  // Safety cage hoops around upper half of ladder
  for (const hy of [1.9, 2.55, 3.2]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.024, 6, 12, Math.PI), galvSteelMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(0, hy, 0.15);
    ladderGroup.add(hoop);
  }
  rkRoof.add(ladderGroup);

  // 1C. Composite Rooftop HVAC Cooling Towers with Spinning Fans & Insulated Chiller Piping
  const addCoolingTower = (cx: number, cz: number) => {
    const ct = new THREE.Group();
    ct.position.set(cx, 38.2, cz);

    // Steel skid legs + louvered casing
    const skid = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 3.4), darkMetalMat);
    skid.position.y = 0.18;
    ct.add(skid);
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.25, 3.1), galvSteelMat);
    body.position.y = 1.48;
    body.castShadow = true;
    ct.add(body);
    // Dark intake louvers front & back
    for (const sz of [-1.58, 1.58]) {
      const grille = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.35, 0.1), darkMetalMat);
      grille.position.set(0, 1.35, sz);
      ct.add(grille);
    }
    // Twin circular fan shrouds + spinning 4-blade rotors
    for (const fx of [-1.02, 1.02]) {
      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.88, 0.48, 16, 1, true), darkMetalMat);
      shroud.position.set(fx, 2.82, 0);
      ct.add(shroud);
      const fanHub = new THREE.Group();
      fanHub.position.set(fx, 2.74, 0);
      const hubCore = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 10), steelMat);
      fanHub.add(hubCore);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.18), whiteSteelMat);
        blade.rotation.y = (b * Math.PI) / 2;
        blade.rotation.x = 0.25;
        blade.position.set(Math.cos((b * Math.PI) / 2) * 0.34, 0, Math.sin((b * Math.PI) / 2) * 0.34);
        fanHub.add(blade);
      }
      ct.add(fanHub);
      spinningFans.push(fanHub);
    }
    rkRoof.add(ct);
  };
  addCoolingTower(34.5, 43.0);
  addCoolingTower(43.2, 43.0);

  // Insulated silver chiller pipes on stanchions linking cooling towers to mechanical penthouse
  const pipePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(28.6, 39.1, 58.2),
    new THREE.Vector3(31.5, 39.1, 56.0),
    new THREE.Vector3(34.5, 39.1, 49.0),
    new THREE.Vector3(34.5, 39.1, 44.6),
  ]);
  const mainPipe = new THREE.Mesh(new THREE.TubeGeometry(pipePath, 24, 0.22, 8, false), galvSteelMat);
  rkRoof.add(mainPipe);
  const pipePath2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(28.6, 39.65, 58.2),
    new THREE.Vector3(32.2, 39.65, 55.6),
    new THREE.Vector3(38.8, 39.65, 49.2),
    new THREE.Vector3(43.2, 39.65, 44.6),
  ]);
  const secondPipe = new THREE.Mesh(new THREE.TubeGeometry(pipePath2, 24, 0.18, 8, false), steelMat);
  rkRoof.add(secondPipe);

  // Elevated Rooftop Fiberglass Water Tank on Steel Frame Stand (X=22.5, Z=36.0)
  const tankStand = new THREE.Group();
  tankStand.position.set(22.5, 38.2, 36.0);
  for (const [tx, tz] of [
    [-1.4, -1.4],
    [1.4, -1.4],
    [1.4, 1.4],
    [-1.4, 1.4],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.2, 6), darkMetalMat);
    leg.position.set(tx, 1.1, tz);
    tankStand.add(leg);
  }
  const tankDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 3.4), darkMetalMat);
  tankDeck.position.y = 2.22;
  tankStand.add(tankDeck);
  const tankVessel = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.45, 3.0), whiteSteelMat);
  tankVessel.position.y = 3.55;
  tankVessel.castShadow = true;
  tankStand.add(tankVessel);
  const tankDome = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.45, 12), galvSteelMat);
  tankDome.position.set(0, 4.95, 0);
  tankStand.add(tankDome);
  rkRoof.add(tankStand);

  // Rooftop safety floodlight stanchions illuminating the FG204 crash deck at twilight
  for (const [fx, fz, yaw] of [
    [20.2, 67.8, 0.65],
    [35.2, 67.8, 0.15],
    [59.5, 51.0, -1.1],
  ]) {
    const fl = new THREE.Group();
    fl.position.set(fx, 38.2, fz);
    fl.rotation.y = yaw;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.8, 6), galvSteelMat);
    pole.position.y = 1.9;
    fl.add(pole);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.12), darkMetalMat);
    bar.position.y = 3.78;
    fl.add(bar);
    for (const sx of [-0.36, 0.36]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.18), warmLanternMat);
      lamp.position.set(sx, 3.82, 0.1);
      lamp.userData.noInk = true;
      fl.add(lamp);
    }
    rkRoof.add(fl);
  }

  // 1D. FG204 Aerospace Detail Accents (Gold Kapton thermal ring, glowing VGL Kerr vents, telemetry dish)
  // Mounted in exact FG204 transform space [47.2, 35.4, 69.0], rot [0.42, 0.38, -0.52], scale 1.42
  const fgAccent = new THREE.Group();
  fgAccent.position.set(47.2, 35.4, 69.0);
  fgAccent.rotation.set(0.42, 0.38, -0.52);
  fgAccent.scale.setScalar(1.42);
  // Gold Kapton thermal foil bands around upper & mid hull
  const kaptonRing1 = new THREE.Mesh(new THREE.CylinderGeometry(2.34, 2.48, 0.92, 20), goldKaptonMat);
  kaptonRing1.position.y = 3.25;
  fgAccent.add(kaptonRing1);
  // Glowing cyan VGL (Variable Gravity System) Kerr singularity emitter vents
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.18), cyanVglMat);
    vent.position.set(Math.cos(a) * 2.55, 2.05, Math.sin(a) * 2.55);
    vent.rotation.y = -a + Math.PI / 2;
    vent.userData.noInk = true;
    fgAccent.add(vent);
  }
  // External aerospace telemetry dish & whip antenna mounted near upper nose collar
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    whiteSteelMat,
  );
  dish.position.set(-1.65, 5.45, 1.15);
  dish.rotation.set(0.95, 0.3, 0.65);
  fgAccent.add(dish);
  rkRoof.add(fgAccent);

  root.add(rkRoof);

  // =========================================================================
  // 2. SURROUNDING AKIHABARA SKYLINE ROOFTOP CLUTTER, BILLBOARDS & BEACONS
  // =========================================================================
  const billboardMats = tex.rooftopBillboards.map((map) => {
    const m = new THREE.MeshStandardMaterial({
      map,
      emissive: '#ffffff',
      emissiveMap: map,
      emissiveIntensity: 0.88,
      roughness: 0.28,
    });
    neonMaterials.push({ mat: m, base: 0.88 });
    return m;
  });

  // Hero Rooftop Neon Billboard Gantries perched atop Chuo-dori & Junk St skyline towers
  const billboardPlacements: Array<{ x: number; y: number; z: number; w: number; h: number; yaw: number; idx: number }> = [
    { x: -32, y: 39.2, z: 45, w: 22, h: 8.5, yaw: 0, idx: 1 }, // SEGA South rooftop crown
    { x: -32, y: 41.2, z: -113, w: 22, h: 8.5, yaw: 0, idx: 0 }, // SEGA North rooftop
    { x: -32, y: 36.2, z: -226, w: 24, h: 8.8, yaw: Math.PI / 2, idx: 0 }, // Sofmap rooftop
    { x: -32, y: 34.4, z: -187, w: 20, h: 7.4, yaw: Math.PI / 2, idx: 2 }, // Don Quijote rooftop Dr Pepper
    { x: 80, y: 28.0, z: -2, w: 18, h: 6.8, yaw: 0, idx: 1 }, // Gamers rooftop
    { x: -95, y: 32.0, z: -140, w: 16, h: 6.4, yaw: Math.PI / 2, idx: 2 }, // Mandarake rooftop
  ];
  for (const bb of billboardPlacements) {
    const bg = new THREE.Group();
    bg.position.set(bb.x, bb.y, bb.z);
    bg.rotation.y = bb.yaw;
    // Steel truss legs anchoring billboard cleanly onto building parapet
    for (const lx of [-bb.w * 0.36, 0, bb.w * 0.36]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, bb.h * 0.95, 0.32), darkMetalMat);
      leg.position.set(lx, -bb.h * 0.18, -0.38);
      bg.add(leg);
    }
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(bb.w, bb.h, 0.42),
      [darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat, billboardMats[bb.idx], billboardMats[bb.idx]],
    );
    board.position.y = bb.h * 0.32;
    bg.add(board);
    root.add(bg);
  }

  // Instanced Rooftop Water Towers, Comm Masts & Blinking Red Aviation Beacons across city blocks
  const rooftopSpecs = blocks.filter((b) => Math.abs(b.x) < 280 && b.z > -440 && b.z < 260 && b.h >= 16);
  const dummy = new THREE.Object3D();

  if (rooftopSpecs.length > 0) {
    const tankIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.35, 1.35, 2.4, 10), whiteSteelMat, rooftopSpecs.length);
    const mastIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.18, 7.2, 6), galvSteelMat, rooftopSpecs.length);
    const beaconIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 8, 6), crimsonBeaconMat, rooftopSpecs.length);
    beaconIM.userData.noInk = true;

    rooftopSpecs.forEach((b, i) => {
      // Water tank near roof corner
      dummy.position.set(b.x - b.w * 0.24, b.h + 1.2, b.z - b.d * 0.22);
      dummy.rotation.set(0, 0, 0);
      const tScale = 0.8 + (i % 4) * 0.16;
      dummy.scale.set(tScale, tScale, tScale);
      dummy.updateMatrix();
      tankIM.setMatrixAt(i, dummy.matrix);

      // Steel comms mast & glowing red Tokyo aviation obstruction light on taller towers (h >= 28m)
      const isTall = b.h >= 28;
      const ms = isTall ? 1 : 0.001;
      const mx = b.x + b.w * 0.28;
      const mz = b.z + b.d * 0.24;
      dummy.position.set(mx, b.h + 3.6 * ms, mz);
      dummy.scale.set(ms, ms, ms);
      dummy.updateMatrix();
      mastIM.setMatrixAt(i, dummy.matrix);

      dummy.position.set(mx, b.h + 7.25 * ms, mz);
      dummy.scale.set(ms, ms, ms);
      dummy.updateMatrix();
      beaconIM.setMatrixAt(i, dummy.matrix);
    });
    tankIM.instanceMatrix.needsUpdate = true;
    mastIM.instanceMatrix.needsUpdate = true;
    beaconIM.instanceMatrix.needsUpdate = true;
    tankIM.computeBoundingSphere();
    mastIM.computeBoundingSphere();
    beaconIM.computeBoundingSphere();
    root.add(tankIM, mastIM, beaconIM);
  }

  // =========================================================================
  // 3. CHUO-DORI BOULEVARD PREMIUM STREET DRESSING (Flight Highway!)
  // =========================================================================
  // 3A. Vibrant Akihabara Festival Streetlamp Banners hanging off every boulevard lamp post!
  const bannerMats = tex.streetBanners.map((map) => {
    const m = new THREE.MeshStandardMaterial({
      map,
      emissive: '#ffffff',
      emissiveMap: map,
      emissiveIntensity: 0.42,
      roughness: 0.48,
      side: THREE.DoubleSide,
    });
    neonMaterials.push({ mat: m, base: 0.42 });
    return m;
  });

  const bannerArms: Array<[number, number, number]> = [];
  const bannerByIdx: Array<Array<[number, number, number]>> = [[], [], [], []];
  let bCounter = 0;
  for (let z = -392; z <= 184; z += 28) {
    if (z > 198 && z < 238) continue;
    for (const sx of [-10.2, 10.2]) {
      const outDir = sx < 0 ? -1 : 1; // cantilever cleanly over sidewalk, never into traffic lane!
      bannerArms.push([sx + outDir * 0.56, 5.45, z]);
      bannerByIdx[bCounter % 4].push([sx + outDir * 0.62, 5.45, z]);
      bCounter++;
    }
  }
  const armIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.08, 0.08), darkMetalMat, bannerArms.length * 2);
  bannerArms.forEach(([ax, ay, az], i) => {
    dummy.position.set(ax, ay + 1.05, az);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    armIM.setMatrixAt(i * 2, dummy.matrix);
    dummy.position.set(ax, ay - 1.05, az);
    dummy.updateMatrix();
    armIM.setMatrixAt(i * 2 + 1, dummy.matrix);
  });
  armIM.instanceMatrix.needsUpdate = true;
  armIM.computeBoundingSphere();
  root.add(armIM);

  const bannerGeo = new THREE.BoxGeometry(0.95, 2.02, 0.04);
  bannerByIdx.forEach((coords, mIdx) => {
    if (coords.length === 0) return;
    const im = new THREE.InstancedMesh(bannerGeo, bannerMats[mIdx], coords.length);
    coords.forEach(([bx, by, bz], i) => {
      dummy.position.set(bx, by, bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    root.add(im);
  });

  // 3B. Tokyo Glass Bus & Transit Waiting Shelters along Chuo-dori Sidewalks
  const shelterGlassMat = new THREE.MeshStandardMaterial({
    color: '#b4d6f0',
    transparent: true,
    opacity: 0.42,
    roughness: 0.14,
    metalness: 0.22,
  });
  const adBoxMat = new THREE.MeshStandardMaterial({
    map: tex.rooftopBillboards[2],
    emissive: '#ffffff',
    emissiveMap: tex.rooftopBillboards[2],
    emissiveIntensity: 0.92,
    roughness: 0.25,
  });
  neonMaterials.push({ mat: adBoxMat, base: 0.92 });

  for (const [sx, sz, facing] of [
    [-11.8, -68, 1],
    [11.8, -124, -1],
    [-11.8, 128, 1],
    [11.8, 138, -1],
  ]) {
    const sh = new THREE.Group();
    sh.position.set(sx, 0.12, sz);
    sh.rotation.y = facing > 0 ? 0 : Math.PI;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 5.2), darkMetalMat);
    roof.position.set(0, 2.75, 0);
    sh.add(roof);
    const backGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 4.8), shelterGlassMat);
    backGlass.position.set(-0.72, 1.42, 0);
    backGlass.userData.noInk = true;
    sh.add(backGlass);
    for (const pz of [-2.35, 0, 2.35]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.75, 6), galvSteelMat);
      post.position.set(-0.72, 1.38, pz);
      sh.add(post);
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.09, 3.2), woodBenchMat);
    bench.position.set(-0.38, 0.52, -0.4);
    sh.add(bench);
    // Illuminated vertical transit ad kiosk on end panel
    const adPanel = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.1, 0.22), adBoxMat);
    adPanel.position.set(0, 1.35, 2.42);
    sh.add(adPanel);
    root.add(sh);
  }

  // 3C. Canon Landmark Neon Fascias (Don Quijote, Gamers, Mandarake Complex)
  const addLandmarkSign = (map: THREE.CanvasTexture, x: number, y: number, z: number, w: number, h: number, yaw: number) => {
    const m = new THREE.MeshStandardMaterial({
      map,
      emissive: '#ffffff',
      emissiveMap: map,
      emissiveIntensity: 0.92,
      roughness: 0.26,
    });
    neonMaterials.push({ mat: m, base: 0.92 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.45), [darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat, m, m]);
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;
    root.add(mesh);
  };
  addLandmarkSign(tex.donkiSign, -15.65, 24.5, -187, 16.5, 5.4, Math.PI / 2); // Don Quijote facing Chuo-dori
  addLandmarkSign(tex.gamersSign, 67.6, 17.5, -2, 16.0, 5.2, -Math.PI / 2); // Gamers facing Chuo-dori
  addLandmarkSign(tex.mandarakeSign, -85.6, 19.5, -140, 18.0, 5.6, Math.PI / 2); // Mandarake facing Junk St!

  // =========================================================================
  // 4. BRAUN BUILDING + HORIN PARK + JUNK STREET + MAYQUEEN HERO CRAFT
  // =========================================================================
  const [bx, , bz] = WORLD_ANCHORS.braun1F; // (-102, 0, -274)
  const braunDetail = new THREE.Group();
  braunDetail.name = 'BraunBuildingStreetCraft';

  // 4A. External Steel Stair Treads & Dual Handrails climbing up Braun Building East side to Room 201!
  for (let step = 0; step < 12; step++) {
    const f = step / 11;
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.34), galvSteelMat);
    tread.position.set(bx + 8.3, 0.26 + f * 2.75, bz + 3.65 - f * 4.35);
    braunDetail.add(tread);
  }
  for (const side of [-0.54, 0.54]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 5.3, 6), galvSteelMat);
    rail.position.set(bx + 8.3 + side, 2.48, bz + 1.55);
    rail.rotation.x = -0.58;
    braunDetail.add(rail);
  }
  // Wall-mounted AC outdoor condenser units with fan grilles on Braun Building East & West flanks
  for (const [ax, ay, az, yaw] of [
    [bx + 7.75, 4.1, bz - 1.2, 0],
    [bx + 7.75, 1.15, bz - 2.3, 0],
    [bx - 3.98, 2.4, bz - 2.2, Math.PI],
  ]) {
    const ac = new THREE.Group();
    ac.position.set(ax, ay, az);
    ac.rotation.y = yaw;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.64, 0.88), whiteSteelMat);
    ac.add(box);
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12), darkMetalMat);
    fan.rotation.z = Math.PI / 2;
    fan.position.set(0.22, 0, 0.14);
    ac.add(fan);
    braunDetail.add(ac);
  }

  // Parked Vintage Japanese City Bicycle (Suzuha / Braun street vibe!) beside Braun Building entrance
  const bike = new THREE.Group();
  bike.position.set(bx + 9.25, 0, bz + 3.85);
  bike.rotation.y = -0.35;
  const bikePaintMat = new THREE.MeshStandardMaterial({ color: '#c43430', roughness: 0.32, metalness: 0.52 });
  for (const wz of [-0.56, 0.56]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 18), darkMetalMat);
    tire.rotation.y = Math.PI / 2;
    tire.position.set(0, 0.34, wz);
    bike.add(tire);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 6, 16), galvSteelMat);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(0, 0.34, wz);
    bike.add(rim);
  }
  const frameBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.05, 6), bikePaintMat);
  frameBar.rotation.x = Math.PI / 2;
  frameBar.position.set(0, 0.62, 0);
  bike.add(frameBar);
  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 6), bikePaintMat);
  seatPost.position.set(0, 0.58, -0.22);
  seatPost.rotation.x = -0.22;
  bike.add(seatPost);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.28), darkMetalMat);
  saddle.position.set(0, 0.92, -0.28);
  bike.add(saddle);
  const handlePost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6), galvSteelMat);
  handlePost.position.set(0, 0.66, 0.44);
  handlePost.rotation.x = -0.18;
  bike.add(handlePost);
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.54, 6), galvSteelMat);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, 0.98, 0.38);
  bike.add(handleBar);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.26), darkMetalMat);
  basket.position.set(0, 0.78, 0.6);
  bike.add(basket);
  braunDetail.add(bike);

  // Stacked Blue Akihabara Retro Electronics Parts Crates along Braun Building & Junk Street sidewalks
  const crateBlueMat = new THREE.MeshStandardMaterial({ color: '#1e5aa8', roughness: 0.52, metalness: 0.08 });
  const crateCoords: Array<[number, number, number]> = [
    [bx + 9.4, 0.22, bz + 1.8],
    [bx + 9.4, 0.64, bz + 1.8],
    [-85.1, 0.22, -252],
    [-85.1, 0.64, -252],
    [-85.1, 0.22, -218],
    [-72.9, 0.22, -234],
    [-72.9, 0.64, -234],
    [-72.9, 0.22, -192],
  ];
  const crateIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.68, 0.42, 0.52), crateBlueMat, crateCoords.length);
  crateCoords.forEach(([cx, cy, cz], i) => {
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(0, (i % 3) * 0.14 - 0.14, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    crateIM.setMatrixAt(i, dummy.matrix);
  });
  crateIM.instanceMatrix.needsUpdate = true;
  crateIM.computeBoundingSphere();
  braunDetail.add(crateIM);
  root.add(braunDetail);

  // 4B. Horin Park Full Tokyo Neighborhood Park Dressing (X[-142,-108], Z[-252,-214])
  const parkGroup = new THREE.Group();
  parkGroup.name = 'HorinParkPremium';

  // Low brick planter curbs framing the park lawn
  const parkCurbMat = new THREE.MeshStandardMaterial({ color: '#9c7864', roughness: 0.88 });
  for (const pz of [-248.2, -217.8]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(27.2, 0.42, 0.55), parkCurbMat);
    curb.position.set(-125, 0.24, pz);
    parkGroup.add(curb);
  }
  // 4 Composite Wooden Park Benches (slats + cast-iron side legs)
  const addParkBench = (x: number, z: number, yaw: number) => {
    const bg = new THREE.Group();
    bg.position.set(x, 0.14, z);
    bg.rotation.y = yaw;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.48), woodBenchMat);
    seat.position.set(0, 0.45, 0);
    bg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.42, 0.07), woodBenchMat);
    back.position.set(0, 0.74, -0.22);
    back.rotation.x = -0.18;
    bg.add(back);
    for (const lx of [-0.74, 0.74]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.46), darkMetalMat);
      leg.position.set(lx, 0.23, 0);
      bg.add(leg);
    }
    parkGroup.add(bg);
  };
  addParkBench(-115.5, -242, -Math.PI / 2);
  addParkBench(-115.5, -224, -Math.PI / 2);
  addParkBench(-134.5, -233, Math.PI / 2);
  addParkBench(-125, -220.5, Math.PI);

  // Vintage Japanese Park Clock Pillar & Cast-Iron Park Globe Lamps
  const clockPillar = new THREE.Group();
  clockPillar.position.set(-113.5, 0.14, -246.5);
  const cPole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 4.2, 10), darkMetalMat);
  cPole.position.y = 2.1;
  clockPillar.add(cPole);
  const cHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.28, 16), darkMetalMat);
  cHousing.rotation.x = Math.PI / 2;
  cHousing.position.y = 4.45;
  clockPillar.add(cHousing);
  const cFace = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.32, 16), warmLanternMat);
  cFace.rotation.x = Math.PI / 2;
  cFace.position.y = 4.45;
  cFace.userData.noInk = true;
  clockPillar.add(cFace);
  parkGroup.add(clockPillar);

  for (const [lx, lz] of [
    [-112.5, -233],
    [-125, -246],
    [-136.5, -224],
    [-125, -219],
  ]) {
    const pLamp = new THREE.Group();
    pLamp.position.set(lx, 0.14, lz);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 3.3, 8), darkMetalMat);
    stem.position.y = 1.65;
    pLamp.add(stem);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), warmLanternMat);
    globe.position.y = 3.46;
    globe.userData.noInk = true;
    pLamp.add(globe);
    parkGroup.add(pLamp);
  }

  // Composite Playground Swing Set Frame + Drinking Fountain (canon Horin Park details!)
  const swing = new THREE.Group();
  swing.position.set(-128, 0.14, -228);
  const swingRedMat = new THREE.MeshStandardMaterial({ color: '#d24438', roughness: 0.46, metalness: 0.25 });
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 8), swingRedMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = 2.65;
  swing.add(topBar);
  for (const sx of [-2.0, 2.0]) {
    for (const tilt of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.85, 6), swingRedMat);
      leg.position.set(sx, 1.35, tilt * 1.4);
      leg.rotation.x = -tilt;
      swing.add(leg);
    }
  }
  for (const seatX of [-0.75, 0.75]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.24), hazardYellowMat);
    seat.position.set(seatX, 0.65, 0);
    swing.add(seat);
  }
  parkGroup.add(swing);

  const fountain = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.92, 10), concreteMat);
  fountain.position.set(-116, 0.6, -245);
  parkGroup.add(fountain);
  root.add(parkGroup);

  // 4C. MayQueen+Nyan2 Maid Cafe Canopy, Glowing Crown Sign & Warm Terrace Lanterns (X=-130, Z=-371.6)
  const mqUpgrade = new THREE.Group();
  const mqPinkMat = new THREE.MeshStandardMaterial({ color: '#df5c9c', roughness: 0.45 });
  const mqCanopy = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.35, 2.4), mqPinkMat);
  mqCanopy.position.set(-130, 3.65, -370.8);
  mqCanopy.rotation.x = 0.22;
  mqUpgrade.add(mqCanopy);
  for (let lx = -136; lx <= -124; lx += 3.0) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), warmLanternMat);
    orb.position.set(lx, 3.25, -369.9);
    orb.userData.noInk = true;
    mqUpgrade.add(orb);
  }
  root.add(mqUpgrade);

  // =========================================================================
  // 5. ELECTRIC TOWN PLAZA (JR AKIHABARA EXIT) + MANSEIBASHI + SHRINE APPROACH
  // =========================================================================
  // 5A. Illuminated JR Akihabara Station Electric Town Exit Portal Canopy (X=128.5, Z=48.0)
  const jrPortal = new THREE.Group();
  jrPortal.position.set(126.8, 0, 48.0);
  const jrSignMat = new THREE.MeshStandardMaterial({
    map: tex.jrExitSign,
    emissive: '#ffffff',
    emissiveMap: tex.jrExitSign,
    emissiveIntensity: 0.85,
    roughness: 0.26,
  });
  neonMaterials.push({ mat: jrSignMat, base: 0.85 });

  const jrRoof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 24.0), galvSteelMat);
  jrRoof.position.set(0, 4.95, 0);
  jrRoof.castShadow = true;
  jrPortal.add(jrRoof);
  const jrSignBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 1.95, 16.5),
    [jrSignMat, jrSignMat, darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat],
  );
  jrSignBoard.position.set(-3.25, 5.75, 0);
  jrPortal.add(jrSignBoard);
  for (const cz of [-10.5, -3.5, 3.5, 10.5]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 4.9, 8), darkMetalMat);
    col.position.set(-2.6, 2.45, cz);
    jrPortal.add(col);
  }
  // Warm interior ticket-gate concourse glow behind the portal
  const gateGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff6de',
    emissive: '#ffdf9e',
    emissiveIntensity: 0.95,
    roughness: 0.35,
  });
  windowMaterials.push({ mat: gateGlowMat, base: 0.95 });
  const gateWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 20.0), gateGlowMat);
  gateWall.position.set(2.8, 2.1, 0);
  jrPortal.add(gateWall);
  root.add(jrPortal);

  // 5B. 1912 mAAch ecute Manseibashi Architectural Stone Arch Keystones, Coping & Riverfront Sconces
  const maachTrimMat = new THREE.MeshStandardMaterial({ color: '#c4b8a6', roughness: 0.82 });
  const maachCoping = new THREE.Mesh(new THREE.BoxGeometry(111.2, 0.65, 27.0), maachTrimMat);
  maachCoping.position.set(71, 10.65, 182);
  root.add(maachCoping);
  for (let ax = 24; ax <= 118; ax += 11.5) {
    // Stone arch keystone + flanking warm bronze wall sconces facing Kanda River
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 0.8), maachTrimMat);
    keystone.position.set(ax, 7.25, 195.4);
    root.add(keystone);
    const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), warmLanternMat);
    sconce.position.set(ax + 5.75, 4.2, 195.45);
    sconce.userData.noInk = true;
    root.add(sconce);
  }

  // Kanda Fureai Footbridge warm deck lamps (X=170..178, Z=198..240)
  for (const fx of [170.5, 177.5]) {
    for (const fz of [204, 219, 234]) {
      const fPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.5, 6), darkMetalMat);
      fPost.position.set(fx, 1.35, fz);
      root.add(fPost);
      const fLamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), warmLanternMat);
      fLamp.position.set(fx, 2.7, fz);
      fLamp.userData.noInk = true;
      root.add(fLamp);
    }
  }

  // 5C. Yanabayashi Shrine Street-Approach Granite Stone Lanterns (Toro) guiding the flight descent
  const stoneToroMat = new THREE.MeshStandardMaterial({ color: '#8a867c', roughness: 0.92 });
  for (const [tx, tz] of [
    [194, 255.5],
    [206, 255.5],
    [194, 249.5],
    [206, 249.5],
  ]) {
    const toro = new THREE.Group();
    toro.position.set(tx, 0, tz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.34, 0.88), stoneToroMat);
    plinth.position.y = 0.17;
    toro.add(plinth);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.25, 8), stoneToroMat);
    pillar.position.y = 0.95;
    toro.add(pillar);
    const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.46), warmLanternMat);
    firebox.position.y = 1.78;
    firebox.userData.noInk = true;
    toro.add(firebox);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.42, 4), stoneToroMat);
    cap.rotation.y = Math.PI / 4;
    cap.position.y = 2.2;
    toro.add(cap);
    root.add(toro);
  }

  // Per-frame zero-allocation animation loop (spinning HVAC fans + pulsing aviation beacons)
  const update = (elapsed: number, dt: number) => {
    for (let i = 0; i < spinningFans.length; i++) {
      spinningFans[i].rotation.y += dt * (4.2 + (i % 2) * 0.9);
    }
    const pulse = 0.65 + 1.65 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 2.8 + 0.9), 2);
    for (let i = 0; i < beaconMats.length; i++) {
      beaconMats[i].emissiveIntensity = pulse;
    }
  };

  return { group: root, update };
}
