// Canon opposite-wall (+Z) furnishings & lived-in Akihabara Lab props for BOTH rooms of Room 201:
// 1. Main Lounge opposite the green sofa: Mr. Braun's 21" CRT Television on oak media console + VCR/game deck,
//    tall Future Gadget display bookshelf (#1 Bit Particle Gun, #2 Bamboo Helicam, #6 Cyalume Saber, Upa, books),
//    Mayuri's Showa wooden storage closet & sewing/cosplay table (with iconic light-blue sunhat!),
//    standing retro floor lamp + spare boxes beside the left window pier.
// 2. Back Development Room (+Z wall): Electronics soldering & prototyping bench with glowing oscilloscope,
//    perforated tool pegboard, multimeter, solder station, copper wire spool & metal parts locker.
import * as THREE from 'three';
import { Builder, Ropes, flatPaint, paintedMetal, ropeMat } from '../kit/painted';
import { aiMetalMat, aiSofaFabricMat, aiWoodMat } from './aiMaterials';
import { buildDrPepperCan } from './propsLab';
import {
  createBraunTvScreenTex,
  createOscilloscopeTex,
  createPaperMemoTex,
  createPlainCardboardTex,
  createRainetPosterTex,
} from './textures';

/** Mr. Braun's heavy 21" CRT Television + dark-oak low media console + VCR, retro console, VHS tapes & rabbit-ear antennas */
export function buildBraunTvMediaWall(): {
  group: THREE.Group;
  tvLight: THREE.PointLight;
  screenMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const b = new Builder();

  const oakDark = aiWoodMat(1.8, 1.0, '#6e4c32', 0.62, 0.016);
  const oakTrim = aiWoodMat(1.4, 0.8, '#543925', 0.68, 0.014);
  const crtShell = flatPaint('#3b404a', 0.5, 0.18);
  const crtBezel = flatPaint('#262a32', 0.44, 0.22);
  const silverMetal = paintedMetal('#adb6c2', { rough: 0.34, metal: 0.72 });

  // 1. Low wooden TV console cabinet (1.46m wide, 0.54m tall, 0.48m deep — faces -Z toward sofa!)
  b.box(1.48, 0.045, 0.5, oakDark, 0, 0.52, 0, 0.008); // top board
  b.box(1.44, 0.04, 0.46, oakTrim, 0, 0.06, 0, 0.006); // bottom plinth
  b.box(0.045, 0.46, 0.46, oakDark, -0.7, 0.29, 0, 0.006); // left side
  b.box(0.045, 0.46, 0.46, oakDark, 0.7, 0.29, 0, 0.006); // right side
  b.box(0.036, 0.44, 0.44, oakTrim, -0.22, 0.29, 0, 0.004); // divider
  b.box(0.036, 0.44, 0.44, oakTrim, 0.28, 0.29, 0, 0.004); // divider
  b.box(1.4, 0.44, 0.025, oakTrim, 0, 0.29, 0.21, 0.003); // rear panel
  // Middle shelf inside center bay
  b.box(0.48, 0.028, 0.42, oakDark, 0.03, 0.3, 0, 0.004);

  // Retro VHS VCR Deck in upper-center bay
  b.box(0.42, 0.095, 0.3, flatPaint('#282d36', 0.46, 0.28), 0.03, 0.365, -0.02, 0.008);
  b.box(0.16, 0.024, 0.012, flatPaint('#12151a', 0.3), -0.05, 0.375, -0.172, 0.002); // tape slot
  b.box(0.09, 0.028, 0.012, flatPaint('#38c996', 0.25), 0.13, 0.375, -0.172, 0.002); // green VCR clock display

  // Retro Super Famicom / grey game console on lower-center shelf + 2 controllers
  b.box(0.24, 0.055, 0.22, flatPaint('#cfd2d6', 0.52), -0.02, 0.11, -0.02, 0.01);
  b.box(0.11, 0.024, 0.05, flatPaint('#858b96', 0.48), -0.02, 0.145, -0.04, 0.004); // cartridge slot
  b.box(0.12, 0.018, 0.065, flatPaint('#c4c8ce', 0.52), 0.16, 0.09, -0.12, 0.006, [0, 0.32, 0]); // gamepad

  // Left bay: neat row of stacked VHS tapes & Lab video logs
  const vhsCols = ['#2e3440', '#8c3b32', '#355c7d', '#c49b4b', '#3b4a3e', '#262930'];
  for (let i = 0; i < 6; i++) {
    b.box(0.032, 0.19, 0.12, flatPaint(vhsCols[i], 0.72), -0.62 + i * 0.044, 0.175, -0.04, 0.004);
  }
  // Horizontal VHS tape stack on top of them
  b.box(0.22, 0.032, 0.13, flatPaint('#2b303a', 0.68), -0.46, 0.3, -0.05, 0.004, [0, 0.08, 0]);
  b.box(0.22, 0.032, 0.13, flatPaint('#7a4332', 0.68), -0.45, 0.334, -0.05, 0.004, [0, -0.05, 0]);

  // Right bay: plastic Akihabara parts bin & magazines
  b.box(0.32, 0.24, 0.34, flatPaint('#4c6b7c', 0.62), 0.49, 0.2, -0.02, 0.01);
  for (let m = 0; m < 4; m++) {
    b.box(0.24, 0.026, 0.3, flatPaint(m % 2 === 0 ? '#dfd7c2' : '#c96d4a', 0.78), 0.49, 0.34 + m * 0.028, -0.02, 0.004, [0, (m - 1.5) * 0.05, 0]);
  }

  // TV remote control & small notepad resting on console beside TV
  b.box(0.055, 0.018, 0.17, flatPaint('#2c3038', 0.5), -0.56, 0.552, -0.1, 0.005, [0, 0.28, 0]);
  b.box(0.18, 0.022, 0.24, flatPaint('#e4dcc4', 0.8), 0.54, 0.554, -0.06, 0.004, [0, -0.16, 0]);

  // 2. Iconic Heavy 21" Mr. Braun CRT Television sitting center-top (y = 0.54..1.16)
  // Front body + deep tapered cathode-ray rear housing
  b.box(0.76, 0.58, 0.32, crtShell, -0.02, 0.835, -0.04, 0.026);
  b.box(0.54, 0.42, 0.22, crtBezel, -0.02, 0.84, 0.18, 0.028); // CRT tube hump at rear
  b.box(0.66, 0.48, 0.04, crtBezel, -0.02, 0.86, -0.195, 0.012); // front screen bezel surround
  // Side speaker slats & bottom control strip + power LED
  b.box(0.72, 0.065, 0.03, flatPaint('#30353e', 0.48), -0.02, 0.585, -0.2, 0.006);
  for (let k = 0; k < 4; k++) {
    b.cyl(0.012, 0.018, silverMetal, 0.12 + k * 0.046, 0.585, -0.215, [Math.PI / 2, 0, 0], 10);
  }
  b.cyl(0.007, 0.012, flatPaint('#46e885', 0.2), -0.28, 0.585, -0.215, [Math.PI / 2, 0, 0], 8); // green power indicator

  // Classic V-shaped Rabbit-Ear VHF Antenna mounted on top of CRT TV
  b.box(0.12, 0.036, 0.09, crtBezel, -0.02, 1.14, -0.04, 0.008);
  b.cyl(0.0045, 0.44, silverMetal, -0.16, 1.32, -0.02, [0.12, 0, 0.58], 8);
  b.cyl(0.0045, 0.44, silverMetal, 0.12, 1.32, -0.02, [0.12, 0, -0.58], 8);
  b.put(new THREE.TorusGeometry(0.065, 0.005, 6, 18), silverMetal, [-0.02, 1.24, 0.01]); // UHF loop

  group.add(b.done());

  // Emissive 4:3 CRT TV glass screen facing -Z toward the green sofa!
  const tvTex = createBraunTvScreenTex();
  const screenMat = new THREE.MeshStandardMaterial({
    map: tvTex,
    emissive: new THREE.Color('#c8e4ff'),
    emissiveMap: tvTex,
    emissiveIntensity: 0.72,
    roughness: 0.14,
    metalness: 0.08,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.43), screenMat);
  screen.rotation.y = Math.PI; // face -Z!
  screen.position.set(-0.02, 0.865, -0.218);
  screen.userData.noInk = true;
  group.add(screen);

  // Glossy specular glass pane right in front of phosphor tube for realistic CRT reflections
  const crtGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.59, 0.44),
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    })
  );
  crtGlass.rotation.y = Math.PI;
  crtGlass.position.set(-0.02, 0.865, -0.221);
  crtGlass.userData.noInk = true;
  group.add(crtGlass);

  // Coaxial antenna cable & power cord trailing down behind TV console
  const tvCoax = new Ropes()
    .line(
      [
        new THREE.Vector3(-0.02, 1.14, 0.02),
        new THREE.Vector3(0.08, 1.06, 0.22),
        new THREE.Vector3(0.14, 0.62, 0.26),
        new THREE.Vector3(0.12, 0.08, 0.24),
      ],
      0.006
    )
    .mesh(ropeMat('#262a32', { pitch: 0.04, contrast: 0.2, rough: 0.6 }));
  group.add(tvCoax);

  // Soft cool-blue CRT television broadcast spill toward coffee table & sofa
  const tvLight = new THREE.PointLight('#9ed2ff', 0.85, 3.6, 1.8);
  tvLight.position.set(-0.02, 0.88, -0.45);
  group.add(tvLight);

  // Dr. Pepper can on right corner of TV console
  const can = buildDrPepperCan();
  can.position.set(0.6, 0.545, -0.14);
  group.add(can);

  // Framed Rai-Net Access Battlers Akihabara wall poster hanging above the CRT TV!
  const posterMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.84),
    new THREE.MeshStandardMaterial({ map: createRainetPosterTex(), roughness: 0.74 })
  );
  posterMesh.rotation.y = Math.PI;
  posterMesh.position.set(0.02, 2.02, 0.255);
  posterMesh.userData.noInk = true;
  group.add(posterMesh);

  return { group, tvLight, screenMat };
}

/** Tall cluttered Future Gadget Display Bookshelf (left of TV on +Z wall: #1 Bit Particle Gun, #2 Helicam, #6 Cyalume Saber, Upa, books) */
export function buildFutureGadgetBookshelf(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();

  const shelfWood = aiWoodMat(1.8, 2.4, '#7d5b3e', 0.66, 0.015);
  const shelfBack = aiWoodMat(1.4, 2.0, '#63462f', 0.78);
  const W = 1.12;
  const H = 1.88;
  const D = 0.36;

  // Frame + 5 shelf tiers (faces -Z into lounge)
  b.box(0.04, H, D, shelfWood, -W / 2 + 0.02, H / 2, 0, 0.006);
  b.box(0.04, H, D, shelfWood, W / 2 - 0.02, H / 2, 0, 0.006);
  b.box(W - 0.04, H - 0.04, 0.02, shelfBack, 0, H / 2, D / 2 - 0.01, 0.003);
  const tiers = [0.06, 0.44, 0.82, 1.2, 1.56, H - 0.02];
  for (const ty of tiers) {
    b.box(W, 0.032, D, shelfWood, 0, ty, 0, 0.005);
  }

  // Tier 1 (y = 0.08): Heavy yellow & blue physics binders + plastic storage file box
  const binderCols = ['#d4b24c', '#3c628a', '#b84a3c', '#4a7a5c', '#d4b24c', '#585c66'];
  for (let i = 0; i < 10; i++) {
    b.box(0.044, 0.29 + (i % 2) * 0.02, 0.24, flatPaint(binderCols[i % binderCols.length], 0.74), -0.45 + i * 0.056, 0.22, -0.02, 0.004);
  }
  b.box(0.32, 0.28, 0.28, flatPaint('#c9b68c', 0.82), 0.32, 0.215, -0.01, 0.006);

  // Tier 2 (y = 0.46): Packed colorful manga volumes & physics textbooks
  const bookCols = ['#c4493b', '#e6dfd0', '#385d87', '#5a8262', '#d9a441', '#7d4d68', '#3c434d', '#d97b42'];
  for (let i = 0; i < 16; i++) {
    const h = 0.2 + ((i * 7) % 5) * 0.022;
    const tilt = i === 15 ? -0.22 : 0;
    b.box(0.036, h, 0.2, flatPaint(bookCols[i % bookCols.length], 0.78), -0.46 + i * 0.058, 0.455 + h / 2, -0.02, 0.004, [0, 0, tilt]);
  }

  // Tier 3 (y = 0.84): NAMED FUTURE GADGET DISPLAY SHELF!
  // Future Gadget #1: Bit Particle Gun (modded retro ray-gun / TV remote)
  b.box(0.18, 0.045, 0.06, flatPaint('#464c56', 0.45, 0.3), -0.34, 0.9, -0.04, 0.006, [0, 0.25, 0]);
  b.cyl(0.032, 0.075, paintedMetal('#c99442', { rough: 0.3, metal: 0.78 }), -0.44, 0.9, -0.02, [0, 0.25, Math.PI / 2], 12, 0.01);
  // Future Gadget #2: Bamboo Helicam (bamboo-copter rotor + tiny CCD pod)
  b.cyl(0.012, 0.14, flatPaint('#c9aa68', 0.72), -0.06, 0.91, -0.03, [0, 0, 0], 10);
  b.box(0.24, 0.012, 0.032, flatPaint('#d6b978', 0.68), -0.06, 0.985, -0.03, 0.003, [0, 0.35, 0]);
  b.box(0.048, 0.036, 0.036, flatPaint('#2c323b', 0.4), -0.06, 0.87, -0.05, 0.005);
  // Future Gadget #6: Cyalume Saber (emissive glowing crimson-amber light saber tube that blooms softly!)
  const saberGlow = new THREE.MeshStandardMaterial({
    color: '#ff6e4a',
    emissive: new THREE.Color('#ff4d28'),
    emissiveIntensity: 1.45,
    roughness: 0.16,
  });
  b.cyl(0.016, 0.16, flatPaint('#303642', 0.38, 0.45), 0.14, 0.875, -0.025, [0, 0.18, Math.PI / 2], 12);
  b.cyl(0.013, 0.22, saberGlow, 0.31, 0.875, -0.055, [0, 0.18, Math.PI / 2], 12);
  // Rare Metal Upa gachapon figurine on display stand!
  b.cyl(0.042, 0.02, flatPaint('#282c34', 0.42), 0.45, 0.845, -0.05, [0, 0, 0], 12);
  const metalUpa = paintedMetal('#e2e8f0', { rough: 0.12, metal: 0.96 });
  b.put(new THREE.SphereGeometry(0.048, 18, 14), metalUpa, [0.45, 0.895, -0.05]);

  // Tier 4 (y = 1.22): Spare borosilicate Nixie glass tubes in wooden tray + electronics reference manuals
  const glassTubeMat = new THREE.MeshPhysicalMaterial({
    color: '#ffe0b8',
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.72,
  });
  b.box(0.28, 0.022, 0.1, shelfWood, -0.3, 1.23, -0.04, 0.004);
  for (let n = 0; n < 5; n++) {
    b.cyl(0.017, 0.084, glassTubeMat, -0.4 + n * 0.05, 1.28, -0.04, [0, 0, 0], 12);
    b.cyl(0.009, 0.056, paintedMetal('#d9883b', { rough: 0.3, metal: 0.8 }), -0.4 + n * 0.05, 1.275, -0.04, [0, 0, 0], 8);
  }
  for (let i = 0; i < 8; i++) {
    b.box(0.042, 0.24 + (i % 3) * 0.02, 0.22, flatPaint(bookCols[(i + 3) % bookCols.length], 0.76), 0.02 + i * 0.054, 1.35, -0.02, 0.004);
  }

  // Tier 5 (y = 1.58): Labeled white lab files + vintage radio receiver
  b.box(0.32, 0.16, 0.18, flatPaint('#3b424d', 0.48, 0.32), -0.28, 1.66, -0.02, 0.01);
  b.box(0.14, 0.06, 0.014, flatPaint('#ebd394', 0.4), -0.32, 1.67, -0.115, 0.002); // analog tuner dial
  for (let f = 0; f < 5; f++) {
    b.box(0.072, 0.24, 0.24, flatPaint('#e4dfd0', 0.82), 0.08 + f * 0.088, 1.7, -0.01, 0.005);
  }

  group.add(b.done());

  // Stacked Akihabara cardboard storage boxes sitting atop the tall bookshelf
  const cardMat = new THREE.MeshStandardMaterial({ map: createPlainCardboardTex(), roughness: 0.88 });
  const topBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.32), cardMat);
  topBox1.position.set(-0.24, H + 0.15, 0);
  topBox1.rotation.y = 0.05;
  topBox1.castShadow = true;
  const topBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.3), cardMat);
  topBox2.position.set(0.24, H + 0.13, 0.01);
  topBox2.rotation.y = -0.08;
  topBox2.castShadow = true;
  group.add(topBox1, topBox2);

  return group;
}

/** Right of TV on Lounge +Z wall: Mayuri's sewing/cosplay side table (with iconic light-blue sunhat!) + Showa wooden wardrobe closet */
export function buildMayuriClosetAndCrafting(): THREE.Group {
  const group = new THREE.Group();
  const b = new Builder();

  const oakWardrobe = aiWoodMat(1.8, 2.4, '#b38960', 0.62, 0.018);
  const doorPanel = aiWoodMat(1.2, 2.0, '#c79e72', 0.64, 0.016);
  const moldingWood = aiWoodMat(1.2, 1.6, '#8f6946', 0.66, 0.014);
  const brass = paintedMetal('#cfa85a', { rough: 0.28, metal: 0.85 });
  const darkPull = flatPaint('#3b2d22', 0.5);

  // 1. Tall Showa two-door honey-oak wardrobe / storage closet with crown trim, recessed door moldings & brass pulls
  const wX = 0.56;
  b.box(0.96, 1.94, 0.52, oakWardrobe, wX, 0.97, 0, 0.012);
  b.box(1.01, 0.055, 0.56, moldingWood, wX, 1.955, -0.01, 0.008); // top crown molding
  b.box(0.44, 1.78, 0.032, doorPanel, wX - 0.23, 0.98, -0.26, 0.008); // left door
  b.box(0.44, 1.78, 0.032, doorPanel, wX + 0.23, 0.98, -0.26, 0.008); // right door
  // Recessed upper & lower panel molding frames on both closet doors
  for (const dx of [wX - 0.23, wX + 0.23]) {
    b.box(0.32, 0.72, 0.012, moldingWood, dx, 1.4, -0.278, 0.004);
    b.box(0.32, 0.72, 0.012, moldingWood, dx, 0.54, -0.278, 0.004);
  }
  b.cyl(0.012, 0.14, brass, wX - 0.055, 1.02, -0.292, [0, 0, 0], 10);
  b.cyl(0.012, 0.14, brass, wX + 0.055, 1.02, -0.292, [0, 0, 0], 10);
  b.cyl(0.065, 0.72, aiSofaFabricMat(1.2, 1.2, '#e6b8c4'), wX - 0.05, 2.045, 0.02, [0, 0.1, Math.PI / 2], 14);

  // 2. Mayuri's compact wooden crafting & cosplay table right beside the wardrobe!
  const tX = -0.44;
  const topY = 0.72;
  b.box(0.86, 0.045, 0.48, aiWoodMat(1.4, 1.0, '#c2996e', 0.58), tX, topY, 0.02, 0.008);
  for (const lx of [tX - 0.37, tX + 0.37]) {
    for (const lz of [-0.18, 0.22]) {
      b.box(0.045, topY - 0.02, 0.045, oakWardrobe, lx, (topY - 0.02) / 2, lz, 0.005);
    }
  }
  // Wooden stool tucked neatly under the crafting table
  b.cyl(0.16, 0.036, oakWardrobe, tX - 0.06, 0.44, -0.06, [0, 0, 0], 16);
  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2 + 0.4;
    b.cyl(0.018, 0.43, oakWardrobe, tX - 0.06 + Math.cos(a) * 0.11, 0.22, -0.06 + Math.sin(a) * 0.11, [0, 0, 0], 8);
  }

  // MAYURI'S ICONIC LIGHT-BLUE SUNHAT resting on a wooden hat stand with white satin ribbon bow!
  const hatX = tX - 0.22;
  const hatZ = 0.02;
  b.cyl(0.06, 0.02, oakWardrobe, hatX, topY + 0.03, hatZ, [0, 0, 0], 12);
  b.cyl(0.014, 0.24, oakWardrobe, hatX, topY + 0.15, hatZ, [0, 0, 0], 10);
  const hatBlue = aiSofaFabricMat(1.4, 1.4, '#88c2df');
  const hatRibbon = flatPaint('#f2f8fc', 0.65);
  b.cyl(0.21, 0.014, hatBlue, hatX, topY + 0.26, hatZ, [0.12, 0, -0.08], 22);
  b.put(new THREE.SphereGeometry(0.11, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hatBlue, [hatX, topY + 0.265, hatZ], [0.12, 0, -0.08]);
  b.cyl(0.114, 0.024, hatRibbon, hatX, topY + 0.285, hatZ, [0.12, 0, -0.08], 18);
  b.box(0.026, 0.09, 0.008, hatRibbon, hatX - 0.12, topY + 0.23, hatZ - 0.06, 0.002, [0.2, 0.2, 0.35]); // trailing ribbon tail

  // Wooden sewing basket + folded pastel cosplay fabrics + thread spools + red tomato pincushion
  b.box(0.24, 0.13, 0.18, flatPaint('#c9a476', 0.78), tX + 0.18, topY + 0.088, 0.06, 0.012);
  b.box(0.22, 0.04, 0.18, aiSofaFabricMat(1, 1, '#f0cbd4'), tX + 0.16, topY + 0.042, -0.1, 0.008, [0, 0.15, 0]);
  b.box(0.2, 0.036, 0.16, aiSofaFabricMat(1, 1, '#b8dcf0'), tX + 0.17, topY + 0.078, -0.1, 0.008, [0, -0.08, 0]);
  b.put(new THREE.SphereGeometry(0.034, 12, 10), flatPaint('#c93a32', 0.78), [tX - 0.04, topY + 0.044, 0.04]); // pincushion
  const spoolCols = ['#d9534f', '#5cb85c', '#f0ad4e', '#5bc0de'];
  for (let i = 0; i < 4; i++) {
    b.cyl(0.014, 0.042, flatPaint(spoolCols[i], 0.7), tX - 0.02 + i * 0.036, topY + 0.044, -0.12, [0, 0, 0], 10);
  }

  // Mini green Upa plush charm sitting on the sewing box
  const upaGreen = flatPaint('#5cb08e', 0.85);
  b.put(new THREE.SphereGeometry(0.056, 14, 12), upaGreen, [tX + 0.18, topY + 0.2, 0.06]);
  b.cyl(0.016, 0.035, upaGreen, tX + 0.14, topY + 0.245, 0.06, [0, 0, 0.35], 8);
  b.cyl(0.016, 0.035, upaGreen, tX + 0.22, topY + 0.245, 0.06, [0, 0, -0.35], 8);

  // Wall-mounted wooden shelf directly above Mayuri's crafting table (fills upper wall naturally!)
  const sY = 1.62;
  b.box(0.84, 0.032, 0.22, oakWardrobe, tX, sY, 0.16, 0.006);
  b.box(0.024, 0.14, 0.18, darkPull, tX - 0.32, sY - 0.08, 0.17, 0.004);
  b.box(0.024, 0.14, 0.18, darkPull, tX + 0.32, sY - 0.08, 0.17, 0.004);
  const patCols = ['#d97b84', '#7aa9c9', '#e2c470', '#8bb394'];
  for (let i = 0; i < 4; i++) {
    b.box(0.042, 0.24, 0.16, flatPaint(patCols[i], 0.76), tX - 0.32 + i * 0.052, sY + 0.135, 0.16, 0.004);
  }
  b.box(0.24, 0.14, 0.17, flatPaint('#dfd2b8', 0.8), tX + 0.06, sY + 0.086, 0.16, 0.008);
  b.box(0.14, 0.18, 0.022, flatPaint('#5e422c', 0.65), tX + 0.3, sY + 0.105, 0.16, 0.005, [-0.14, -0.18, 0]);
  b.box(0.11, 0.14, 0.025, flatPaint('#d6e6f2', 0.5), tX + 0.3, sY + 0.105, 0.155, 0.003, [-0.14, -0.18, 0]);

  // Printed cosplay sketches & Future Gadget flyers taped on wall between TV & crafting table
  const flyerData: { fx: number; fy: number; fw: number; fh: number; rot: number; bg: string; title: string }[] = [
    { fx: tX - 0.68, fy: 1.92, fw: 0.28, fh: 0.38, rot: 0.03, bg: '#f2ebd6', title: 'COSPLAY #4' },
    { fx: tX - 0.65, fy: 1.48, fw: 0.24, fh: 0.28, rot: -0.05, bg: '#d8e8f2', title: 'COMIMA MAP' },
    { fx: tX - 0.22, fy: 1.18, fw: 0.22, fh: 0.28, rot: 0.04, bg: '#f5dfa6', title: 'LAB RULES' },
  ];
  for (const f of flyerData) {
    const fMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(f.fw, f.fh),
      new THREE.MeshStandardMaterial({ map: createPaperMemoTex(f.bg, f.title), roughness: 0.84 })
    );
    fMesh.rotation.set(0, Math.PI, f.rot);
    fMesh.position.set(f.fx, f.fy, 0.262);
    fMesh.userData.noInk = true;
    group.add(fMesh);
    b.box(0.08, 0.024, 0.009, flatPaint('#d8cfa8', 0.6), f.fx, f.fy + f.fh * 0.48, 0.26, 0.001, [0, 0, -f.rot]);
  }

  group.add(b.done());
  return group;
}

/** Warm retro Showa floor lamp + spare Akihabara CRT shipping box tucked near the front-left window pier */
export function buildLeftCornerFloorLamp(): { group: THREE.Group; lampLight: THREE.PointLight } {
  const group = new THREE.Group();
  const b = new Builder();

  const brass = paintedMetal('#b89858', { rough: 0.36, metal: 0.72 });
  const darkWood = aiWoodMat(1, 1, '#5e422b', 0.64);
  b.cyl(0.18, 0.032, darkWood, 0, 0.016, 0, [0, 0, 0], 18);
  b.cyl(0.018, 1.52, brass, 0, 0.78, 0, [0, 0, 0], 12);

  // Warm cream pleated fabric lampshade
  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#efe2c2',
    emissive: new THREE.Color('#ffcf86'),
    emissiveIntensity: 0.42,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.28, 20, 1, true), shadeMat);
  shade.position.set(0, 1.56, 0);
  shade.castShadow = true;
  group.add(shade);

  // Wall light switch & apartment intercom handset mounted cleanly on left wall pier
  b.box(0.018, 0.18, 0.12, flatPaint('#e4dfd0', 0.56), -0.34, 1.38, -0.58, 0.004);
  b.box(0.028, 0.13, 0.045, flatPaint('#d6d0be', 0.52), -0.33, 1.38, -0.55, 0.006);

  group.add(b.done());

  const lampLight = new THREE.PointLight('#ffd699', 0.78, 4.2, 1.6);
  lampLight.position.set(0, 1.48, 0);
  group.add(lampLight);

  return { group, lampLight };
}

/** Back Development Room (+Z wall): Electronics soldering & prototyping workbench + glowing oscilloscope + wall tool pegboard + metal parts locker */
export function buildDevElectronicsBench(): { group: THREE.Group; scopeLight: THREE.PointLight } {
  const group = new THREE.Group();
  const b = new Builder();

  const benchWood = aiWoodMat(2.0, 1.0, '#78573d', 0.64, 0.016);
  const legSteel = aiMetalMat(1, 1, '#4c525e', 0.45, 0.65);
  const topY = 0.78;

  // 1. Industrial steel-leg electronics soldering workbench (1.72m wide, faces -Z into Dev Room)
  b.box(1.74, 0.055, 0.66, benchWood, 0, topY, 0, 0.008);
  b.box(1.66, 0.035, 0.56, aiWoodMat(1.6, 0.8, '#5c422f', 0.72), 0, 0.22, 0.02, 0.006); // lower shelf
  for (const lx of [-0.81, 0.81]) {
    for (const lz of [-0.28, 0.28]) {
      b.box(0.048, topY - 0.02, 0.048, legSteel, lx, (topY - 0.02) / 2, lz, 0.005);
    }
  }

  // Green anti-static ESD soldering mat on desktop
  b.box(0.76, 0.008, 0.44, flatPaint('#346e56', 0.78), 0.08, topY + 0.032, -0.04, 0.003);

  // Analog CRT Oscilloscope (left side of bench)
  b.box(0.36, 0.24, 0.34, flatPaint('#6c747e', 0.46, 0.45), -0.54, topY + 0.148, 0.04, 0.01);
  b.box(0.34, 0.22, 0.024, flatPaint('#d6d3c8', 0.55), -0.54, topY + 0.148, -0.128, 0.006);
  for (let k = 0; k < 4; k++) {
    b.cyl(0.014, 0.022, flatPaint('#2c3038', 0.45), -0.42, topY + 0.08 + k * 0.045, -0.145, [Math.PI / 2, 0, 0], 10);
  }

  // Blue temperature-controlled Soldering Station + brass sponge cup + yellow digital multimeter
  b.box(0.14, 0.1, 0.16, flatPaint('#2e6699', 0.42, 0.2), -0.06, topY + 0.082, 0.06, 0.008);
  b.cyl(0.01, 0.2, flatPaint('#2c3038', 0.4), 0.06, topY + 0.095, 0.05, [0.4, 0.2, -0.65], 8); // soldering iron
  b.box(0.1, 0.036, 0.17, flatPaint('#e0b338', 0.46), 0.26, topY + 0.052, -0.04, 0.008, [0, -0.18, 0]); // yellow multimeter
  b.box(0.072, 0.01, 0.056, flatPaint('#98a88e', 0.35), 0.256, topY + 0.072, -0.08, 0.002, [0, -0.18, 0]); // LCD
  // Spool of copper wire + prototype PCB board
  b.cyl(0.042, 0.072, paintedMetal('#c97a3e', { rough: 0.32, metal: 0.8 }), 0.44, topY + 0.066, -0.02, [0, 0, 0], 14);
  b.box(0.16, 0.01, 0.12, flatPaint('#2b6e44', 0.5), 0.08, topY + 0.04, -0.1, 0.002, [0, 0.12, 0]);

  // Red plastic multi-drawer electronic component organizer (right end of bench)
  b.box(0.32, 0.34, 0.2, flatPaint('#a83c32', 0.54), 0.66, topY + 0.198, 0.12, 0.008);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      b.box(0.085, 0.065, 0.018, flatPaint('#cfd8de', 0.38), 0.56 + c * 0.1, topY + 0.085 + r * 0.076, 0.015, 0.003);
    }
  }

  // Lower shelf heavy bench transformer & plastic parts totes
  b.box(0.34, 0.24, 0.3, flatPaint('#464e5a', 0.5, 0.5), -0.52, 0.36, 0.02, 0.01);
  b.box(0.42, 0.22, 0.34, flatPaint('#486882', 0.62), 0.02, 0.35, 0.02, 0.01);
  b.box(0.42, 0.22, 0.34, flatPaint('#c4a456', 0.64), 0.5, 0.35, 0.02, 0.01);

  // 2. Wall-mounted Perforated Tool Pegboard directly above bench (y = 1.48, z = 0.31)
  b.box(1.52, 0.72, 0.028, aiWoodMat(1.6, 0.9, '#9e7d54', 0.78), 0, 1.56, 0.31, 0.005);
  // Hanging tools: wrenches, screwdrivers, pliers & coiled wire
  const toolSteel = paintedMetal('#b8c0cc', { rough: 0.3, metal: 0.85 });
  for (let w = 0; w < 4; w++) {
    b.box(0.026, 0.22 - w * 0.025, 0.014, toolSteel, -0.56 + w * 0.085, 1.62 - w * 0.012, 0.285, 0.004);
  }
  const handleCols = ['#c93b2e', '#d9a432', '#2f6aa3', '#3c8556'];
  for (let s = 0; s < 4; s++) {
    b.cyl(0.014, 0.09, flatPaint(handleCols[s], 0.5), -0.1 + s * 0.075, 1.66, 0.285, [0, 0, 0], 10);
    b.cyl(0.005, 0.14, toolSteel, -0.1 + s * 0.075, 1.55, 0.285, [0, 0, 0], 8);
  }
  // Hanging calipers & coiled red test leads on right side of pegboard
  b.put(new THREE.TorusGeometry(0.085, 0.011, 8, 18), flatPaint('#c9342c', 0.55), [0.36, 1.6, 0.28]);
  b.put(new THREE.TorusGeometry(0.085, 0.011, 8, 18), flatPaint('#262a32', 0.6), [0.56, 1.6, 0.28]);

  // 3. Tall grey industrial metal parts locker tucked to the left of the electronics bench
  b.box(0.56, 1.84, 0.48, aiMetalMat(1, 2, '#7b848f', 0.48, 0.58), -1.24, 0.92, 0.06, 0.012);
  b.box(0.5, 1.72, 0.024, aiMetalMat(1, 2, '#8b949f', 0.44, 0.55), -1.24, 0.92, -0.185, 0.006);
  for (let v = 0; v < 4; v++) {
    b.box(0.32, 0.014, 0.028, flatPaint('#464e58', 0.5), -1.24, 1.66 - v * 0.036, -0.195, 0.002); // vents
  }
  b.box(0.024, 0.12, 0.03, paintedMetal('#cfd6df', { rough: 0.25, metal: 0.85 }), -1.04, 0.98, -0.205, 0.004);

  group.add(b.done());

  // Glowing green CRT Oscilloscope screen facing -Z
  const scopeTex = createOscilloscopeTex();
  const scopeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.12),
    new THREE.MeshStandardMaterial({
      map: scopeTex,
      emissive: new THREE.Color('#5cffb0'),
      emissiveMap: scopeTex,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    })
  );
  scopeScreen.rotation.y = Math.PI;
  scopeScreen.position.set(-0.6, topY + 0.155, -0.143);
  scopeScreen.userData.noInk = true;
  group.add(scopeScreen);

  const scopeLight = new THREE.PointLight('#5cffb0', 0.55, 2.2, 1.8);
  scopeLight.position.set(-0.6, topY + 0.18, -0.32);
  group.add(scopeLight);

  // Coiled bench power leads draped over the ESD mat
  const testLeads = new Ropes()
    .line(
      [
        new THREE.Vector3(-0.46, topY + 0.07, -0.12),
        new THREE.Vector3(-0.32, topY + 0.042, -0.22),
        new THREE.Vector3(-0.1, topY + 0.042, -0.18),
        new THREE.Vector3(0.06, topY + 0.045, -0.1),
      ],
      0.008
    )
    .mesh(ropeMat('#d1382e', { pitch: 0.03, contrast: 0.25, rough: 0.5 }));
  group.add(testLeads);

  return { group, scopeLight };
}
