// Reference-exact composite 3D props for Okabe's Future Gadget Lab (Room 201 Main Lounge & Entryway).
// Built directly from the user's reference breakdown: moss-green 3-seat sofa + plushie + teal pillow,
// tatami-top coffee table (teapot, teacups, ashtray, Dr. Pepper cans, snack bag), weathered fridge + oven + counter,
// ceiling-hung tied-back cream partition curtain, clock/calendar/dreamcatcher, stacked boxes & duct-taped floor cables.
import * as THREE from 'three';
import { Builder, Ropes, flatPaint, paintedMetal, ropeMat, roundedBox } from '../kit/painted';
import { aiMetalMat, aiSofaFabricMat, aiWoodMat } from './aiMaterials';
import { buildDrPepperCan } from './propsLab';
import {
  createPaperMemoTex,
  createPlainCardboardTex,
  createSnackBagTex,
  createSpaceCalendarTex,
  createTatamiTopTex,
  createWallClockTex,
  createWeatheredEnamelTex,
} from './textures';

/** Moss-green 3-seater vintage sofa with draped brown blanket, round teal cushion & cute round plushie */
export function buildReferenceSofa(): {
  group: THREE.Group;
  throwPillow: THREE.Mesh;
  plushie: THREE.Group;
} {
  const group = new THREE.Group();
  const b = new Builder();

  const mossFabric = aiSofaFabricMat(2.4, 1.8, '#8ea672');
  const mossDark = aiSofaFabricMat(2.0, 1.4, '#738a59');
  const woodLeg = aiWoodMat(1, 1, '#5e4028', 0.72);
  const blanketMat = aiSofaFabricMat(1.4, 1.4, '#7d5a46');

  // Wooden stub legs
  for (const lx of [-0.94, 0.94]) {
    for (const lz of [-0.34, 0.34]) {
      b.cyl(0.032, 0.11, woodLeg, lx, 0.055, lz, [0, 0, 0], 10, 0.024);
    }
  }

  // Base apron
  b.box(2.04, 0.2, 0.84, mossDark, 0, 0.2, 0, 0.035);

  // 3 plush rounded seat cushions
  for (let i = -1; i <= 1; i++) {
    b.box(0.58, 0.17, 0.68, mossFabric, i * 0.59, 0.37, 0.06, 0.055);
  }

  // 3 distinct rounded tufted backrest lobes matching reference silhouette + recessed fabric tuft buttons
  const tuftBtnMat = flatPaint('#556842', 0.85);
  for (let i = -1; i <= 1; i++) {
    b.box(0.58, 0.56, 0.22, mossFabric, i * 0.59, 0.68, -0.3, 0.085, [-0.1, 0, 0]);
    b.cyl(0.28, 0.2, mossFabric, i * 0.59, 0.88, -0.31, [Math.PI / 2, 0, 0], 16);
    // Twin button-tuft dimples per backrest cushion
    b.cyl(0.022, 0.014, tuftBtnMat, i * 0.59 - 0.12, 0.72, -0.185, [Math.PI / 2, 0, 0], 10);
    b.cyl(0.022, 0.014, tuftBtnMat, i * 0.59 + 0.12, 0.72, -0.185, [Math.PI / 2, 0, 0], 10);
  }

  // Rounded armrests
  for (const ax of [-0.96, 0.96]) {
    b.box(0.19, 0.38, 0.8, mossDark, ax, 0.44, 0.0, 0.06);
    b.cyl(0.095, 0.78, mossFabric, ax, 0.6, 0.0, [Math.PI / 2, 0, 0], 14);
  }

  // Brown knit throw blanket draped naturally over the left armrest + woven fringe tassels
  b.box(0.22, 0.045, 0.44, blanketMat, -0.96, 0.695, 0.06, 0.015);
  b.box(0.045, 0.26, 0.44, blanketMat, -1.06, 0.56, 0.06, 0.014, [0, 0, 0.08]);
  b.box(0.045, 0.18, 0.44, blanketMat, -0.86, 0.6, 0.06, 0.014, [0, 0, -0.06]);
  b.box(0.05, 0.03, 0.445, flatPaint('#b89b78', 0.9), -1.065, 0.47, 0.06, 0.005);
  for (let t = 0; t < 7; t++) {
    b.cyl(0.005, 0.045, flatPaint('#c9ae8c', 0.92), -1.072, 0.42, -0.13 + t * 0.062, [0, 0, 0.12], 6);
  }

  group.add(b.done());

  // Round teal-blue tufted throw pillow on left seat
  const pillowGeo = new THREE.SphereGeometry(0.21, 20, 16);
  pillowGeo.scale(1.0, 0.95, 0.48);
  const throwPillow = new THREE.Mesh(pillowGeo, aiSofaFabricMat(1.2, 1.2, '#5a888e'));
  throwPillow.position.set(-0.62, 0.62, -0.06);
  throwPillow.rotation.set(-0.22, 0.26, 0.1);
  throwPillow.castShadow = true;
  // Center tuft button
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), flatPaint('#3b5d63', 0.75));
  btn.position.set(0, 0, 0.195);
  throwPillow.add(btn);
  group.add(throwPillow);

  // Cute round Panda/Upa plushie sitting on the right cushion (composite multi-part)
  const plushie = new THREE.Group();
  const pb = new Builder();
  const creamPlush = flatPaint('#e7e3d3', 0.92);
  const brownPlush = flatPaint('#6c5040', 0.92);
  const tealMark = flatPaint('#4b9485', 0.88);
  const darkEye = flatPaint('#202229', 0.35);

  // Round plump body + brown lower half
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), creamPlush);
  body.scale.set(1.08, 0.98, 0.95);
  body.position.set(0, 0.19, 0);
  body.castShadow = true;
  plushie.add(body);

  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(0.194, 20, 12, 0, Math.PI * 2, Math.PI * 0.58, Math.PI * 0.42),
    brownPlush
  );
  belly.scale.set(1.08, 0.98, 0.95);
  belly.position.set(0, 0.19, 0);
  plushie.add(belly);

  // Ears, stubby arms/legs, teal cheek bands & face features
  pb.cyl(0.052, 0.036, brownPlush, -0.14, 0.34, 0.02, [Math.PI / 2, 0, 0.25], 12);
  pb.cyl(0.052, 0.036, brownPlush, 0.14, 0.34, 0.02, [Math.PI / 2, 0, -0.25], 12);
  pb.box(0.08, 0.06, 0.11, brownPlush, -0.13, 0.05, 0.11, 0.025);
  pb.box(0.08, 0.06, 0.11, brownPlush, 0.13, 0.05, 0.11, 0.025);
  pb.box(0.052, 0.08, 0.025, tealMark, -0.11, 0.21, 0.16, 0.012, [0, -0.35, 0]);
  pb.box(0.052, 0.08, 0.025, tealMark, 0.11, 0.21, 0.16, 0.012, [0, 0.35, 0]);
  pb.cyl(0.018, 0.016, darkEye, -0.06, 0.23, 0.18, [Math.PI / 2, 0, 0], 10);
  pb.cyl(0.018, 0.016, darkEye, 0.06, 0.23, 0.18, [Math.PI / 2, 0, 0], 10);
  pb.box(0.032, 0.018, 0.016, darkEye, 0, 0.2, 0.188, 0.008);
  plushie.add(pb.done());

  plushie.position.set(0.46, 0.45, 0.05);
  plushie.rotation.y = -0.24;
  group.add(plushie);

  return { group, throwPillow, plushie };
}

/** Low wooden coffee table with tatami mat top, teapot, 2 teacups, ashtray, Dr. Pepper cans & snack bag */
export function buildTatamiCoffeeTable(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();

  const oakMat = aiWoodMat(1.8, 1.2, '#b08056', 0.58, 0.018);
  const darkOak = aiWoodMat(1.4, 1.0, '#855c3c', 0.64, 0.016);
  const topY = 0.42;

  // Frame & legs
  b.box(1.38, 0.05, 0.78, oakMat, 0, topY - 0.025, 0, 0.01);
  b.box(1.26, 0.07, 0.66, darkOak, 0, topY - 0.075, 0, 0.006);
  for (const lx of [-0.61, 0.61]) {
    for (const lz of [-0.31, 0.31]) {
      b.box(0.062, topY - 0.05, 0.062, darkOak, lx, (topY - 0.05) / 2, lz, 0.006);
    }
  }

  // Glazed ceramic Japanese teapot & teacups with genuine clearcoat porcelain specular shine
  const potMat = new THREE.MeshPhysicalMaterial({ color: '#d8c7a8', roughness: 0.28, metalness: 0.04, clearcoat: 0.92, clearcoatRoughness: 0.14 });
  const cupMat = new THREE.MeshPhysicalMaterial({ color: '#eee5d2', roughness: 0.26, metalness: 0.04, clearcoat: 0.9, clearcoatRoughness: 0.14 });
  const teaDark = new THREE.MeshPhysicalMaterial({ color: '#5c3f1e', roughness: 0.08, clearcoat: 1.0 });
  b.cyl(0.062, 0.085, potMat, -0.34, topY + 0.044, -0.02, [0, 0, 0], 18, 0.046);
  b.cyl(0.036, 0.018, flatPaint('#bfa984', 0.36), -0.34, topY + 0.092, -0.02, [0, 0, 0], 16, 0.024);
  b.cyl(0.01, 0.018, flatPaint('#856846', 0.45), -0.34, topY + 0.106, -0.02, [0, 0, 0], 10);
  b.cyl(0.012, 0.06, potMat, -0.41, topY + 0.064, -0.01, [0, 0, 0.95], 10, 0.006); // spout
  b.put(new THREE.TorusGeometry(0.056, 0.006, 8, 18, Math.PI), flatPaint('#63472e', 0.6), [-0.34, topY + 0.085, -0.02], [0, 0.2, 0]);

  // 2 small Japanese teacups on wooden saucers beside teapot
  for (const [cx, cz] of [
    [-0.5, 0.08],
    [-0.22, 0.12],
  ] as [number, number][]) {
    b.cyl(0.046, 0.008, darkOak, cx, topY + 0.006, cz, [0, 0, 0], 14);
    b.cyl(0.034, 0.05, cupMat, cx, topY + 0.032, cz, [0, 0, 0], 16, 0.026);
    b.cyl(0.028, 0.006, teaDark, cx, topY + 0.05, cz, [0, 0, 0], 14);
  }

  // Round smoked-glass ashtray in center with metallic inner rest
  const ashMat = new THREE.MeshPhysicalMaterial({ color: '#c4d0d8', roughness: 0.14, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.08 });
  b.cyl(0.072, 0.034, ashMat, -0.02, topY + 0.017, 0.04, [0, 0, 0], 20, 0.064);
  b.cyl(0.054, 0.02, flatPaint('#707880', 0.46), -0.02, topY + 0.028, 0.04, [0, 0, 0], 18);

  // Small crumpled snack wrapper beside ashtray
  b.box(0.07, 0.018, 0.06, flatPaint('#e6d2b5', 0.72), 0.1, topY + 0.009, -0.06, 0.006, [0.1, 0.4, -0.1]);

  group.add(b.done());

  // Woven tatami inset mat sitting flush (+0.004) atop wooden table
  const tatamiMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 0.64),
    new THREE.MeshStandardMaterial({ map: createTatamiTopTex(), roughness: 0.86 })
  );
  tatamiMesh.rotation.x = -Math.PI / 2;
  tatamiMesh.position.set(0, topY + 0.003, 0);
  tatamiMesh.receiveShadow = true;
  tatamiMesh.userData.noInk = true;
  group.add(tatamiMesh);

  // Crinkled orange Japanese chips/snack bag on right-center of table
  const snackBag = new THREE.Mesh(
    roundedBox(0.18, 0.042, 0.23, 0.018),
    new THREE.MeshStandardMaterial({ map: createSnackBagTex(), roughness: 0.42, metalness: 0.08 })
  );
  snackBag.position.set(0.24, topY + 0.022, 0.11);
  snackBag.rotation.set(0.05, -0.42, 0.04);
  snackBag.castShadow = true;
  group.add(snackBag);

  // 4 Iconic Red Dr. Pepper cans (matching reference: 1 back-center, 1 tipped beside it, 2 standing right)
  const can1 = buildDrPepperCan();
  can1.position.set(0.19, topY, -0.16);
  const can2 = buildDrPepperCan();
  can2.position.set(0.32, topY + 0.032, -0.09);
  can2.rotation.set(Math.PI / 2, 0.35, 1.15); // tipped on its side!
  const can3 = buildDrPepperCan();
  can3.position.set(0.45, topY, -0.04);
  const can4 = buildDrPepperCan();
  can4.position.set(0.54, topY, -0.09);
  group.add(can1, can2, can3, can4);

  return group;
}

/** Small kitchen counter with drip coffee maker + weathered cream two-door vintage fridge with notes & top toaster oven */
export function buildReferenceFridgeAndCounter(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();

  // 1. Small cream kitchen counter tucked to the left of the fridge
  const cabBody = flatPaint('#dad4be', 0.72);
  const cabTop = aiWoodMat(1, 1, '#a69d88', 0.56);
  const metal = aiMetalMat(1, 1, '#a8b0ba', 0.35, 0.65);
  b.box(0.52, 0.76, 0.52, cabBody, -0.59, 0.38, -0.04, 0.012);
  b.box(0.55, 0.04, 0.56, cabTop, -0.59, 0.78, -0.04, 0.008);
  b.box(0.44, 0.14, 0.02, flatPaint('#cfc8b0', 0.74), -0.59, 0.66, 0.225, 0.005);
  b.box(0.44, 0.44, 0.02, flatPaint('#cfc8b0', 0.74), -0.59, 0.33, 0.225, 0.005);
  b.box(0.08, 0.016, 0.024, metal, -0.59, 0.66, 0.245, 0.004);
  b.box(0.016, 0.1, 0.024, metal, -0.44, 0.38, 0.245, 0.004);

  // Drip coffee maker sitting on the small counter
  b.box(0.18, 0.26, 0.2, flatPaint('#d4d2cc', 0.45), -0.56, 0.93, -0.04, 0.014);
  b.cyl(0.056, 0.11, flatPaint('#3b322c', 0.2, 0.15), -0.56, 0.87, 0.03, [0, 0, 0], 14);
  b.box(0.16, 0.045, 0.18, flatPaint('#464a52', 0.5), -0.56, 1.07, -0.02, 0.008);

  // 2. Vintage weathered cream-enamel two-door mini-fridge with clearcoat enamel & rubber gaskets
  const enamelTex = createWeatheredEnamelTex();
  const fridgeCream = new THREE.MeshPhysicalMaterial({
    map: enamelTex,
    roughness: 0.36,
    metalness: 0.06,
    clearcoat: 0.62,
    clearcoatRoughness: 0.28,
  });
  const gasketMat = flatPaint('#4c4942', 0.82);
  const chrome = paintedMetal('#d8dfe8', { rough: 0.18, metal: 0.9 });

  b.box(0.68, 1.54, 0.64, fridgeCream, 0, 0.77, 0, 0.045);
  b.box(0.65, 0.49, 0.02, gasketMat, 0, 1.26, 0.295, 0.006); // freezer rubber gasket
  b.box(0.65, 0.93, 0.02, gasketMat, 0, 0.52, 0.295, 0.006); // fridge rubber gasket
  b.box(0.64, 0.48, 0.045, fridgeCream, 0, 1.26, 0.315, 0.025); // upper freezer door
  b.box(0.64, 0.92, 0.045, fridgeCream, 0, 0.52, 0.315, 0.025); // lower fridge door
  // Chrome handles with mounting standoffs
  b.cyl(0.011, 0.18, chrome, -0.26, 1.24, 0.36, [0, 0, 0], 12);
  b.cyl(0.011, 0.26, chrome, -0.26, 0.78, 0.36, [0, 0, 0], 12);
  for (const hy of [1.16, 1.32, 0.66, 0.9]) {
    b.cyl(0.009, 0.03, chrome, -0.26, hy, 0.345, [Math.PI / 2, 0, 0], 8);
  }

  // Printed sticky notes, receipts & lab memos pinned with colorful magnets
  const memoNotes: { x: number; y: number; w: number; h: number; col: string; title: string; rot: number; pin: string }[] = [
    { x: -0.1, y: 1.32, w: 0.12, h: 0.15, col: '#f5efdb', title: 'BUY MILK', rot: 0.06, pin: '#d14232' },
    { x: 0.12, y: 1.35, w: 0.12, h: 0.13, col: '#f5d976', title: 'DR.PEPPER', rot: -0.08, pin: '#2e6aa3' },
    { x: 0.15, y: 1.15, w: 0.14, h: 0.17, col: '#f4eedd', title: 'RENT 201', rot: 0.04, pin: '#d14232' },
    { x: -0.12, y: 1.13, w: 0.09, h: 0.1, col: '#f2b8a8', title: 'JUICY!', rot: -0.12, pin: '#e0a82e' },
    { x: 0.06, y: 0.79, w: 0.17, h: 0.23, col: '#f4f0e4', title: 'LAB MEM', rot: 0.05, pin: '#d14232' },
    { x: -0.11, y: 0.65, w: 0.14, h: 0.18, col: '#ede8d8', title: 'RECEIPT', rot: -0.06, pin: '#42855b' },
    { x: 0.16, y: 0.56, w: 0.1, h: 0.11, col: '#b8dcf0', title: 'SERN?', rot: 0.1, pin: '#d14232' },
  ];
  for (const n of memoNotes) {
    const mMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(n.w, n.h),
      new THREE.MeshStandardMaterial({ map: createPaperMemoTex(n.col, n.title), roughness: 0.84 })
    );
    mMesh.position.set(n.x, n.y, 0.341);
    mMesh.rotation.z = n.rot;
    mMesh.userData.noInk = true;
    group.add(mMesh);
    b.cyl(0.009, 0.009, flatPaint(n.pin, 0.35), n.x, n.y + n.h * 0.38, 0.346, [Math.PI / 2, 0, 0], 10);
  }

  // 3. On top of fridge: standing hardcover books (left) + detailed retro toaster oven (right)
  const bookCols = ['#5f7e6c', '#9c5244', '#c9a66b', '#4d6582'];
  for (let i = 0; i < 4; i++) {
    b.box(0.036, 0.24 + (i % 2) * 0.03, 0.18, flatPaint(bookCols[i], 0.76), -0.28 + i * 0.042, 1.66, -0.04, 0.004);
  }
  const ovenGlass = new THREE.MeshPhysicalMaterial({ color: '#242a32', roughness: 0.08, metalness: 0.1, clearcoat: 1.0 });
  b.box(0.36, 0.22, 0.26, flatPaint('#dcd6c6', 0.38, 0.14), 0.12, 1.65, 0.02, 0.016);
  b.box(0.24, 0.13, 0.018, ovenGlass, 0.09, 1.66, 0.15, 0.006);
  b.box(0.21, 0.008, 0.01, chrome, 0.09, 1.73, 0.162, 0.003); // toaster door handle bar
  b.cyl(0.016, 0.022, chrome, 0.255, 1.68, 0.152, [Math.PI / 2, 0, 0], 12);
  b.cyl(0.016, 0.022, chrome, 0.255, 1.62, 0.152, [Math.PI / 2, 0, 0], 12);

  group.add(b.done());
  return group;
}

/** Stacked weathered cardboard boxes tower (with open flaps on top) + yellow crate/books beside sofa */
export function buildStackedCardboardBoxes(): {
  fridgeBoxTower: THREE.Group;
  sofaSideCrate: THREE.Group;
} {
  const plainTex = createPlainCardboardTex();
  const zogtTex = createPlainCardboardTex('Zogt.');
  const cardMat = new THREE.MeshStandardMaterial({ map: plainTex, roughness: 0.88 });
  const zogtMat = new THREE.MeshStandardMaterial({ map: zogtTex, roughness: 0.88 });
  const flapMat = flatPaint('#b99668', 0.9);

  // 1. 3-high tower of cardboard boxes beside the fridge + smaller box in front-right
  const fridgeBoxTower = new THREE.Group();
  const botBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.52), cardMat);
  botBox.position.set(0, 0.23, 0);
  botBox.castShadow = true;
  botBox.receiveShadow = true;

  const midBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.46), zogtMat);
  midBox.position.set(-0.02, 0.68, 0.01);
  midBox.rotation.y = 0.04;
  midBox.castShadow = true;

  const topBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.4), cardMat);
  topBox.position.set(0.01, 1.07, -0.01);
  topBox.rotation.y = -0.05;
  topBox.castShadow = true;

  // Angled open cardboard flaps on top box
  const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.014, 0.39), flapMat);
  flapL.position.set(-0.24, 1.28, -0.01);
  flapL.rotation.z = 0.48;
  const flapR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.014, 0.39), flapMat);
  flapR.position.set(0.25, 1.29, -0.01);
  flapR.rotation.z = -0.58;

  // Smaller box sitting on the floor in front-right of the tower
  const smallBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.36), cardMat);
  smallBox.position.set(0.42, 0.17, 0.32);
  smallBox.rotation.y = 0.18;
  smallBox.castShadow = true;

  fridgeBoxTower.add(botBox, midBox, topBox, flapL, flapR, smallBox);

  // 2. Yellow plastic milk crate + cardboard box + stack of 4 hardcover books right beside sofa
  const sofaSideCrate = new THREE.Group();
  const cb = new Builder();
  const yellowCrate = flatPaint('#bda85e', 0.64);
  cb.box(0.44, 0.28, 0.38, yellowCrate, 0, 0.14, 0, 0.012);
  // Slatted crate openings impression
  for (let i = -1; i <= 1; i++) {
    cb.box(0.08, 0.16, 0.39, flatPaint('#85743c', 0.8), i * 0.12, 0.14, 0, 0.004);
  }
  // Neat stack of 4 books on top of the cardboard box
  const stackCols = ['#3c4e6b', '#8f3f3a', '#486e56', '#7a634b'];
  for (let i = 0; i < 4; i++) {
    cb.box(0.24, 0.036, 0.18, flatPaint(stackCols[i], 0.78), 0.01 * (i % 2), 0.58 + i * 0.038, 0.02, 0.005, [0, (i - 1.5) * 0.06, 0]);
  }
  sofaSideCrate.add(cb.done());

  const crateBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.36), cardMat);
  crateBox.position.set(0, 0.42, 0);
  crateBox.castShadow = true;
  sofaSideCrate.add(crateBox);

  return { fridgeBoxTower, sofaSideCrate };
}

/** Left wall window clutter: leaning umbrella, blue milk crate with manga stack, open box & floor book pile */
export function buildLeftWindowCornerClutter(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();

  // Dark umbrella leaning against left wall below window
  b.cyl(0.018, 0.72, flatPaint('#4c545e', 0.7), -0.06, 0.36, -0.58, [0.16, 0, -0.14], 10, 0.042);
  b.put(new THREE.TorusGeometry(0.045, 0.01, 8, 16, Math.PI), flatPaint('#705036', 0.6), [-0.01, 0.74, -0.52], [0, 0.4, 0]);

  // Blue plastic crate stacked with colorful manga volumes
  const blueCrate = flatPaint('#4d7080', 0.62);
  b.box(0.44, 0.32, 0.48, blueCrate, 0.14, 0.16, 0.32, 0.014);
  for (let s = 0; s < 3; s++) {
    b.box(0.45, 0.055, 0.1, flatPaint('#2e4754', 0.8), 0.14, 0.08 + s * 0.08, 0.32 + (s - 1) * 0.12, 0.004);
  }
  const mangaCols = ['#d9534f', '#f0e6d2', '#4c7ea8', '#e8b954', '#c9628b', '#5a8f6e', '#e3dcd0'];
  for (let i = 0; i < 7; i++) {
    b.box(
      0.24,
      0.028,
      0.32,
      flatPaint(mangaCols[i % mangaCols.length], 0.74),
      0.16 + Math.sin(i) * 0.015,
      0.335 + i * 0.029,
      0.3 + Math.cos(i) * 0.015,
      0.004,
      [0, (i - 3) * 0.07, 0]
    );
  }

  // Neat 3-book stack resting on the honey-oak floorboards in front-left
  const floorCols = ['#385869', '#8c4b3c', '#576b4c'];
  for (let i = 0; i < 3; i++) {
    b.box(0.28, 0.038, 0.22, flatPaint(floorCols[i], 0.76), 0.72, 0.019 + i * 0.04, 0.56, 0.005, [0, 0.38 - i * 0.08, 0]);
  }
  group.add(b.done());

  // Open cardboard box behind blue crate
  const openBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.44, 0.44),
    new THREE.MeshStandardMaterial({ map: createPlainCardboardTex(), roughness: 0.88 })
  );
  openBox.position.set(0.14, 0.22, -0.18);
  openBox.rotation.y = 0.06;
  openBox.castShadow = true;
  const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.43), flatPaint('#b99668', 0.9));
  f1.position.set(0.36, 0.48, -0.18);
  f1.rotation.z = -0.62;
  group.add(openBox, f1);

  return group;
}

/** Back wall details: Round apartment wall clock, Newpon Saturn space calendar & hanging dreamcatcher charm */
export function buildBackWallDecor(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();

  // 1. Round black-rimmed wall clock
  const clockX = -1.62;
  const clockY = 2.18;
  b.cyl(0.19, 0.045, flatPaint('#2c3038', 0.45, 0.22), clockX, clockY, 0.02, [Math.PI / 2, 0, 0], 24);
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.175, 24),
    new THREE.MeshStandardMaterial({ map: createWallClockTex(), roughness: 0.35 })
  );
  clockFace.position.set(clockX, clockY, 0.045);
  clockFace.userData.noInk = true;
  group.add(clockFace);

  // 2. Hanging Saturn Space Calendar ("Newpon")
  const calX = -1.94;
  const calY = 1.56;
  b.cyl(0.008, 0.025, flatPaint('#42464f', 0.5), calX, calY + 0.34, 0.01, [Math.PI / 2, 0, 0], 8);
  const calSurf = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.6),
    new THREE.MeshStandardMaterial({ map: createSpaceCalendarTex(), roughness: 0.78 })
  );
  calSurf.position.set(calX, calY, 0.014);
  calSurf.userData.noInk = true;
  group.add(calSurf);

  // 3. Hanging dreamcatcher charm right between calendar and whiteboard
  const dcX = -1.52;
  const dcY = 1.66;
  const woodRing = flatPaint('#7a583b', 0.72);
  b.put(new THREE.TorusGeometry(0.085, 0.01, 8, 20), woodRing, [dcX, dcY, 0.02]);
  b.cyl(0.005, 0.16, flatPaint('#a88c68', 0.8), dcX, dcY + 0.16, 0.015, [0, 0, 0], 6);
  for (let i = 0; i < 3; i++) {
    b.cyl(0.009, 0.11 + (i === 1 ? 0.04 : 0), flatPaint(i === 1 ? '#c77a52' : '#c9b491', 0.86), dcX + (i - 1) * 0.036, dcY - 0.15, 0.02, [0, 0, 0], 8);
  }

  group.add(b.done());
  return group;
}

/** Full-height pleated cream partition curtain hung from angled ceiling-bracket steel rod & tied back cleanly */
export function buildPartitionCurtain(height = 2.68, openWidth = 3.8): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();

  const rodSteel = aiMetalMat(1, 1, '#585f6b', 0.34, 0.78);
  const creamCloth = aiSofaFabricMat(2.0, 3.0, '#e3dac3');
  const tieCloth = aiSofaFabricMat(1, 1, '#cfc5ac');

  // Horizontal steel curtain rod running across full room opening + angled V ceiling brackets
  b.cyl(0.016, openWidth + 0.16, rodSteel, 0, height - 0.16, 0, [Math.PI / 2, 0, 0], 12);
  for (const bz of [-openWidth * 0.32, openWidth * 0.12, openWidth * 0.42]) {
    b.cyl(0.008, 0.34, rodSteel, 0, height - 0.01, bz - 0.1, [0.55, 0, 0], 8);
    b.cyl(0.008, 0.34, rodSteel, 0, height - 0.01, bz + 0.1, [-0.55, 0, 0], 8);
  }

  // Curtain hangs neatly on the back-left side beside the stacked boxes, tied back so the right half opens cleanly into Dev Room!
  const curtainZStart = -openWidth * 0.48;
  const curtainSpan = openWidth * 0.36;
  const pleats = 9;
  for (let i = 0; i <= pleats; i++) {
    const rz = curtainZStart + (i / pleats) * curtainSpan;
    b.put(new THREE.TorusGeometry(0.024, 0.005, 6, 12), rodSteel, [0, height - 0.17, rz], [0, Math.PI / 2, 0]);
  }

  // Tied-back cream fabric strap gripping the open edge of the curtain
  b.put(
    new THREE.TorusGeometry(0.11, 0.022, 8, 18),
    tieCloth,
    [0.02, height * 0.42, curtainZStart + curtainSpan * 0.88],
    [Math.PI / 2, 0.25, 0]
  );

  group.add(b.done());

  // Sculpted pleated curtain cloth mesh with safe non-NaN pinch toward the tie-back strap
  const segX = 26;
  const segY = 20;
  const clothGeo = new THREE.PlaneGeometry(curtainSpan, height - 0.22, segX, segY);
  const pos = clothGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const u = Math.min(1, Math.max(0, pos.getX(i) / curtainSpan + 0.5));
    const v = Math.min(1, Math.max(0, pos.getY(i) / (height - 0.22) + 0.5));
    const wave = Math.sin(u * Math.PI * 10) * (0.042 + (1 - v) * 0.018);
    const pinchFactor = Math.exp(-Math.pow((v - 0.42) * 3.6, 2)) * Math.pow(u, 2.2);
    const xShifted = pos.getX(i) - pinchFactor * 0.2;
    pos.setX(i, xShifted);
    pos.setZ(i, wave);
  }
  clothGeo.computeVertexNormals();
  creamCloth.side = THREE.DoubleSide;
  const clothMesh = new THREE.Mesh(clothGeo, creamCloth);
  clothMesh.rotation.y = -Math.PI / 2;
  clothMesh.position.set(0, (height - 0.22) / 2 + 0.02, curtainZStart + curtainSpan * 0.5);
  clothMesh.castShadow = true;
  clothMesh.receiveShadow = true;
  clothMesh.userData.noInk = true;
  group.add(clothMesh);

  return group;
}

/** Iconic wall outlet + dark power cables snaking across floorboards taped down with silver duct tape strips! */
export function buildDuctTapedFloorCables(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();

  // Wall power outlet plate beside the genkan entryway + molded black power plug inserted into upper socket!
  b.box(0.095, 0.14, 0.018, flatPaint('#e4dfd0', 0.48), -1.68, 0.34, -2.92, 0.004);
  b.box(0.036, 0.026, 0.022, flatPaint('#2e3238', 0.55), -1.68, 0.365, -2.91, 0.003);
  b.box(0.036, 0.026, 0.022, flatPaint('#2e3238', 0.55), -1.68, 0.315, -2.91, 0.003);
  b.box(0.038, 0.032, 0.042, flatPaint('#242830', 0.42), -1.68, 0.365, -2.89, 0.006); // molded power plug body

  // Realistic satin metallic silver duct tape strips holding cords flat on honey-oak floorboards
  const tapeMat = new THREE.MeshPhysicalMaterial({ color: '#b8bec6', roughness: 0.36, metalness: 0.38, clearcoat: 0.28 });
  const tapeSpots: { x: number; z: number; rot: number; w?: number }[] = [
    { x: -1.78, z: -1.68, rot: 0.38 },
    { x: -1.42, z: -0.78, rot: 0.72 },
    { x: 1.38, z: -0.96, rot: 0.25, w: 0.18 },
    { x: 2.25, z: -0.78, rot: -0.18, w: 0.18 },
    { x: 1.05, z: -0.35, rot: 0.85 },
  ];
  for (const t of tapeSpots) {
    b.box(t.w ?? 0.15, 0.006, 0.072, tapeMat, t.x, 0.016, t.z, 0.001, [0, t.rot, 0]);
  }
  group.add(b.done());

  const darkCord = ropeMat('#242830', { pitch: 0.04, contrast: 0.22, rough: 0.65 });
  const cords = new Ropes()
    // Main cord dropping from outlet -> foreground left loop across honey-oak floorboards
    .line(
      [
        new THREE.Vector3(-1.68, 0.34, -2.88),
        new THREE.Vector3(-1.68, 0.04, -2.62),
        new THREE.Vector3(-1.76, 0.013, -1.7),
        new THREE.Vector3(-1.75, 0.013, -1.25),
        new THREE.Vector3(-1.42, 0.013, -0.78),
        new THREE.Vector3(-0.92, 0.013, -0.15),
      ],
      0.012
    )
    // Secondary cord branching from beneath coffee table right toward the Back Dev Room
    .line(
      [
        new THREE.Vector3(0.45, 0.013, -1.22),
        new THREE.Vector3(1.05, 0.013, -1.04),
        new THREE.Vector3(1.38, 0.013, -0.96),
        new THREE.Vector3(2.25, 0.013, -0.78),
        new THREE.Vector3(3.35, 0.013, -0.62),
        new THREE.Vector3(4.25, 0.013, -0.45),
      ],
      0.012
    )
    // Parallel second cord snaking from right of coffee table under curtain
    .line(
      [
        new THREE.Vector3(0.58, 0.013, -1.02),
        new THREE.Vector3(1.28, 0.013, -0.84),
        new THREE.Vector3(2.15, 0.013, -0.68),
        new THREE.Vector3(3.2, 0.013, -0.45),
        new THREE.Vector3(4.15, 0.013, -0.15),
      ],
      0.01
    )
    // Foreground cord curving from right-center tape strip toward front floor
    .line(
      [
        new THREE.Vector3(1.38, 0.013, -0.95),
        new THREE.Vector3(1.12, 0.013, -0.45),
        new THREE.Vector3(0.88, 0.013, 0.12),
      ],
      0.01
    )
    .mesh(darkCord);

  group.add(cords);
  return group;
}
