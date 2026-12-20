// Scene 06 — Exact 1:1 Two-Story Vertical Cutaway: 1F Anime Braun Tube Workshop -> 2F Authentic Future Gadget Lab (Room 201).
// Top floor (2F, Y2 = 3.05, x = -3.4..+7.1) uses the EXACT propsLabReference.ts & propsLab.ts builders and exact Room 201
// coordinates from LabSet.ts (moss-green sofa, tatami coffee table, FUTURE GADGET LABORATORY whiteboard, Newpon calendar,
// wall clock, recessed genkan entryway, vintage fridge & counter, stacked boxes, duct-taped cables, pulled-back partition
// curtain, Daru's dual-CRT desk, IBN 5100, and PhoneWave #8 at x = 5.26, z = -0.26).
// Directly underneath (1F, y = 0..2.62), Mr. Braun's anime-accurate Braun Tube Workshop (ブラウン管工房) spans the same 10.5m
// footprint with its green storefront awning, wall-to-wall stacked vintage CRTs, cluttered repair workbench, oscilloscope,
// and massive 42-inch CRT TV dead-aligned directly underneath PhoneWave #8 at x = 5.26 firing the 7000K electron column!
// Strictly zero characters.
import * as THREE from 'three';
import { inkOutline } from '../../kit/ink';
import { Builder, Ropes, flatPaint, paintedMetal, ropeMat, roundedBox } from '../../kit/painted';
import { contactShadow, getBlobTex } from '../../kit/sky';
import {
  aiDarkBrickMat,
  aiHallwayTileMat,
  aiMetalMat,
  aiSofaFabricMat,
  aiWallMat,
  aiWoodMat,
  loadAkibaSkyTexture,
} from '../aiMaterials';
import {
  buildChairWithLabCoat,
  buildCrtWorkstation,
  buildDaruOfficeChair,
  buildDeskFlipPhone,
  buildIbn5100,
  buildPhoneWave,
  buildStandingFan,
  buildStorageRack,
  buildTableClutter,
  buildTimeLeapHeadset,
  buildWallAccessories,
} from '../propsLab';
import {
  buildBackWallDecor,
  buildDuctTapedFloorCables,
  buildLeftWindowCornerClutter,
  buildReferenceFridgeAndCounter,
  buildReferenceSofa,
  buildStackedCardboardBoxes,
  buildTatamiCoffeeTable,
} from '../propsLabReference';
import type { CrossSectionModeId } from '../scenes';
import {
  createBillboardTex,
  createCrtStaticTex,
  createLabPosterTex,
  createOscilloscopeTex,
  createPlainCardboardTex,
  createWhiteboardTex,
} from '../textures';

export interface InteractiveCrossSectionSet {
  scene: THREE.Scene;
  update: (mode: CrossSectionModeId, elapsed: number) => void;
}

export function createCrossSectionSet(envMap: THREE.Texture | null): InteractiveCrossSectionSet {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c1018');
  scene.fog = new THREE.Fog('#0c1018', 18, 42);
  if (envMap) {
    scene.environment = envMap;
    scene.environmentIntensity = 0.26;
  }

  // Exact Room 201 vertical alignment!
  // 2F Room 201 spans x = -3.4 .. +7.1 (centerX = 1.85, width = 10.5m), z = -2.95 .. +2.15 (open front cutaway!)
  // PhoneWave (#8) sits at its EXACT LabSet.ts coordinate: x = 5.26, z = -0.26!
  const Y2 = 3.08; // 2F Room 201 honey-oak floor surface
  const BEAM_X = 5.26;
  const BEAM_Z = -0.26;

  const X_CENTER = 1.85;
  const W = 10.6; // -3.45 .. +7.15
  const Z_BACK = -2.95;
  const Z_FRONT = 2.05; // cleanly cut away on front (+Z) so BOTH 2F Room 201 & 1F Braun Tube Workshop are 100% visible!
  const D = Z_FRONT - Z_BACK; // 5.0m deep
  const Z_CENTER = (Z_BACK + Z_FRONT) * 0.5; // -0.45

  const b = new Builder();

  // Photorealistic PBR materials matching LabSet.ts 1:1 on 2F & anime Braun Tube Workshop on 1F!
  const floorMat2F = aiWoodMat(5.2, 3.0, '#dbb993', 0.56, 0.022);
  const plasterWall = aiWallMat(4.2, 1.8, '#dfd7c3', 0.94);
  const plasterBackRoom = aiWallMat(3.2, 1.8, '#c8c3b4', 0.95);
  const concreteBeam = aiWallMat(3.4, 0.45, '#bcb5a4', 0.96);
  const ceilingPlaster = aiWallMat(4.0, 3.0, '#b8b19e', 0.97);
  const trimWood = aiWoodMat(2.0, 0.4, '#6d5038', 0.68, 0.014);
  const genkanTile = flatPaint('#767b7e', 0.72);
  const doorDark = aiWoodMat(1.2, 2.0, '#6a533e', 0.68);
  const steelDoor = aiMetalMat(1, 2, '#696256', 0.52, 0.35);

  const shopFloor = aiHallwayTileMat(4.6, 2.6, '#6e757e');
  const shopWallWood = aiWoodMat(3.8, 1.6, '#7a5c42', 0.78, 0.024);
  const shopWallBrick = aiDarkBrickMat(3.4, 1.4, '#8c7e74');
  const rawJoistWood = aiWoodMat(3.0, 0.6, '#9c744c', 0.78, 0.028);
  const counterWood = aiWoodMat(2.2, 1.0, '#7d5b42', 0.62, 0.018);
  const darkTimber = aiWoodMat(1.6, 1.0, '#5a3f2d', 0.72);
  const steelConduit = aiMetalMat(2, 1, '#848e9c', 0.36, 0.78);
  const copperPipe = paintedMetal('#c47442', { rough: 0.32, metal: 0.85 });
  const darkSteel = aiMetalMat(1, 1, '#3b424e', 0.48, 0.65);
  const braunGreen = flatPaint('#1e5c42', 0.44, 0.12);

  // =================================================================================================
  // 1. 1F ANIME BRAUN TUBE WORKSHOP SHELL (y = 0 .. 2.60)
  // =================================================================================================
  b.box(W, 0.16, D, shopFloor, X_CENTER, -0.08, Z_CENTER, 0.01);
  b.box(W, 2.62, 0.16, shopWallWood, X_CENTER, 1.31, Z_BACK, 0.008); // warm wooden anime workshop back wall
  // Cleanly offset aged brick right rear accent (front of wood wall is Z_BACK+0.08, brick sits strictly at Z_BACK+0.085..0.145)
  b.box(3.4, 2.54, 0.06, shopWallBrick, 5.38, 1.29, Z_BACK + 0.115, 0.006);
  b.box(0.16, 2.62, D, shopWallWood, 7.1, 1.31, Z_CENTER, 0.008); // far right wall

  // Left Wall of 1F Braun Tube Workshop: Iconic Green-Framed Shopfront Window & Entrance Awning (100% disjoint, zero Z-fighting!)
  // Back & front green piers run cleanly from floor (0.00) to 1F ceiling lip (2.575), stopping clear of back wall (-2.87)
  b.box(0.16, 2.575, 0.84, braunGreen, -3.4, 1.2875, -2.44, 0.008); // back pier: z = -2.86..-2.02
  b.box(0.16, 2.575, 0.93, braunGreen, -3.4, 1.2875, 1.585, 0.008); // front pier: z = +1.12..+2.05
  // Window opening sits strictly between piers (z = -2.015..+1.115, depth = 3.13, center = -0.45)
  b.box(0.16, 0.82, 3.13, shopWallBrick, -3.4, 0.41, -0.45, 0.008); // lower brick sill under window (y = 0..0.82)
  b.box(0.16, 0.475, 3.13, braunGreen, -3.4, 2.3375, -0.45, 0.008); // upper green transom above window (y = 2.10..2.575)
  b.box(0.12, 1.27, 0.08, braunGreen, -3.4, 1.46, -0.45, 0.006); // center window mullion strictly inside glass (y = 0.825..2.095)
  // Iconic Striped Green Exterior Shopfront Awning jutting out cleanly left of building!
  b.box(0.95, 0.14, 4.4, braunGreen, -3.96, 2.48, -0.45, 0.02, [0, 0, 0.34]);
  // Interior 1F concrete support column dividing storefront from repair area
  b.box(0.36, 2.56, 0.36, concreteBeam, 3.35, 1.28, Z_BACK + 0.28, 0.01);
  b.box(W - 0.38, 0.12, 0.045, darkSteel, X_CENTER + 0.04, 0.06, Z_BACK + 0.125, 0.004);

  // =================================================================================================
  // 2. EXPOSED STRUCTURAL CUTAWAY FLOOR JOIST SLAB (y = 2.60 .. 3.08, Zero Coplanar Overlap!)
  // =================================================================================================
  b.box(W, 0.045, D, flatPaint('#9c9586', 0.9), X_CENTER, 2.6, Z_CENTER, 0.004); // 1F drywall ceiling lip (2.577..2.622)
  b.box(W - 0.15, 0.36, D - 0.55, flatPaint('#1a1816', 0.95), X_CENTER, 2.825, Z_CENTER - 0.27, 0.004); // recessed cavity (2.645..3.005)
  b.box(W, 0.07, D, floorMat2F, X_CENTER, Y2 - 0.035, Z_CENTER, 0.006); // 2F Room 201 honey-oak floorboard (3.01..3.08)
  // 17 Exposed Structural Timber Floor Joists cleanly framed inside the front cutaway lip (zero Z-fighting with cavity!)
  for (let i = 0; i < 17; i++) {
    const jx = -3.2 + i * 0.64;
    b.box(0.1, 0.36, 0.44, rawJoistWood, jx, 2.825, Z_FRONT - 0.22, 0.006);
  }
  // Galvanized steel electrical conduit, copper pipe & junction boxes running through the joists
  b.cyl(0.024, W - 0.4, steelConduit, X_CENTER, 2.76, Z_FRONT - 0.22, [0, 0, Math.PI / 2], 10);
  b.cyl(0.017, W - 0.4, copperPipe, X_CENTER, 2.91, Z_FRONT - 0.28, [0, 0, Math.PI / 2], 10);
  for (const jbx of [-1.8, 1.2, 3.8, 5.8]) {
    b.box(0.18, 0.16, 0.12, steelConduit, jbx, 2.76, Z_FRONT - 0.2, 0.01);
  }

  // =================================================================================================
  // 3. 1F ANIME BRAUN TUBE WORKSHOP FURNISHINGS (Wall-to-Wall Vintage CRTs + Repair Bench + 42" Hero CRT!)
  // =================================================================================================
  // Left Display Shelf Rack (x = -2.85 .. +0.35, stacked 3 tiers high with varied 1970s-90s vintage CRT TVs!)
  b.box(3.25, 0.07, 0.72, counterWood, -1.25, 0.16, Z_BACK + 0.5, 0.008);
  b.box(3.25, 0.07, 0.72, counterWood, -1.25, 0.88, Z_BACK + 0.5, 0.008);
  b.box(3.25, 0.07, 0.72, counterWood, -1.25, 1.56, Z_BACK + 0.5, 0.008);
  for (const sx of [-2.82, -1.78, -0.72, 0.32]) {
    b.box(0.08, 2.15, 0.68, darkTimber, sx, 1.08, Z_BACK + 0.5, 0.006);
  }
  // Populate the 3 shelves with 10 varied vintage CRT televisions (woodgrain, charcoal, retro beige, silver Trinitrons!)
  const crtShelfSpecs: [number, number, number, number, number, string][] = [
    [-2.35, 0.48, 0.64, 0.54, 0.48, '#543e2d'], // 70s woodgrain console CRT
    [-1.28, 0.45, 0.58, 0.48, 0.44, '#363b42'], // dark grey 21" CRT
    [-0.22, 0.44, 0.54, 0.46, 0.42, '#7d7a72'], // retro beige monitor CRT
    [-2.42, 1.18, 0.52, 0.44, 0.4, '#424750'],
    [-1.62, 1.15, 0.44, 0.38, 0.36, '#694e38'],
    [-0.86, 1.18, 0.5, 0.44, 0.38, '#8a929c'], // silver 90s Trinitron CRT
    [-0.08, 1.14, 0.44, 0.36, 0.36, '#343840'],
    [-2.25, 1.84, 0.46, 0.38, 0.34, '#604936'],
    [-1.25, 1.86, 0.52, 0.42, 0.36, '#484d56'],
    [-0.25, 1.82, 0.42, 0.34, 0.34, '#7a7870'],
  ];
  const crtTubeDark = new THREE.MeshPhysicalMaterial({
    color: '#1b242c',
    roughness: 0.14,
    metalness: 0.18,
    clearcoat: 0.85,
  });
  for (const [cx, cy, cw, ch, cd, col] of crtShelfSpecs) {
    b.box(cw, ch, cd, flatPaint(col, 0.62), cx, cy, Z_BACK + 0.52, 0.016);
    // Offset CRT glass tube 0.018m proud of chassis front so zero Z-fighting occurs on any shelf TV!
    b.box(cw * 0.78, ch * 0.72, 0.028, crtTubeDark, cx - cw * 0.04, cy + ch * 0.03, Z_BACK + 0.52 + cd * 0.5 + 0.016, 0.008);
    // Tiny vintage rabbit-ear antennas on a few top tubes
    if (cy > 1.7) {
      b.cyl(0.005, 0.32, steelConduit, cx - 0.08, cy + ch * 0.5 + 0.14, Z_BACK + 0.5, [0, 0, 0.38], 6);
      b.cyl(0.005, 0.32, steelConduit, cx + 0.08, cy + ch * 0.5 + 0.14, Z_BACK + 0.5, [0, 0, -0.38], 6);
    }
  }
  // Floor-stacked CRT TVs in left storefront window area
  b.box(0.76, 0.62, 0.54, flatPaint('#523d2d', 0.65), -2.45, 0.31, 0.65, 0.018, [0, 0.28, 0]);
  b.box(0.58, 0.46, 0.03, crtTubeDark, -2.36, 0.33, 0.925, 0.008, [0, 0.28, 0]);
  b.box(0.56, 0.48, 0.44, flatPaint('#3c414a', 0.62), -2.42, 0.86, 0.64, 0.014, [0, 0.18, 0]);
  b.box(0.42, 0.34, 0.03, crtTubeDark, -2.37, 0.88, 0.865, 0.008, [0, 0.18, 0]);

  // Center 1F CRT Repair Workbench (x = 0.75 .. 3.25) with Oscilloscope, Open Tube Chassis, Red Toolbox & Stools!
  b.box(2.45, 0.075, 1.05, counterWood, 1.95, 0.82, -1.65, 0.012);
  for (const lx of [0.82, 3.08]) {
    for (const lz of [-2.1, -1.2]) {
      b.box(0.065, 0.82, 0.065, darkTimber, lx, 0.41, lz, 0.006);
    }
  }
  b.box(2.26, 0.04, 0.84, darkTimber, 1.95, 0.24, -1.65, 0.006);
  // Bench oscilloscope, open CRT chassis, red steel toolbox, wall tool pegboard & wooden shop stools
  b.box(0.42, 0.28, 0.36, aiMetalMat(1, 1, '#68717e', 0.45, 0.58), 1.25, 0.99, -1.72, 0.01);
  b.box(0.54, 0.42, 0.44, flatPaint('#40444c', 0.65), 2.02, 1.06, -1.72, 0.016);
  b.box(0.42, 0.3, 0.03, crtTubeDark, 2.02, 1.07, -1.49, 0.006);
  b.box(0.38, 0.22, 0.22, flatPaint('#a82e26', 0.42, 0.35), 2.72, 0.96, -1.52, 0.01);
  b.box(1.85, 0.7, 0.04, flatPaint('#5c4a38', 0.86), 1.95, 1.48, Z_BACK + 0.14, 0.006); // pegboard
  // Wooden shop counter stools
  for (const stx of [0.35, 2.35]) {
    b.cyl(0.18, 0.045, counterWood, stx, 0.54, -0.45, [0, 0, 0], 14);
    for (const [dx, dz] of [
      [-0.1, -0.1],
      [0.1, -0.1],
      [-0.1, 0.1],
      [0.1, 0.1],
    ]) {
      b.cyl(0.018, 0.52, darkTimber, stx + dx, 0.26, -0.45 + dz, [0, 0, 0], 8);
    }
  }

  // Hanging 3000K Warm Industrial Enamel Workshop Lamps across 1F ceiling!
  for (const lampX of [-1.25, 2.0, 4.1]) {
    b.cyl(0.008, 0.52, flatPaint('#202226', 0.8), lampX, 2.32, -0.35, [0, 0, 0], 8);
    b.cyl(0.24, 0.13, braunGreen, lampX, 2.04, -0.35, [0, 0, 0], 20, 0.08);
  }

  // HERO PROP (1F Right Back-Shop): Massive 42-Inch Boxy Braun CRT Television DEAD-ALIGNED under 2F PhoneWave (x = 5.26, z = -0.26)!
  b.box(2.15, 0.08, 1.24, counterWood, BEAM_X, 0.74, BEAM_Z, 0.012);
  b.box(2.02, 0.72, 1.12, darkTimber, BEAM_X, 0.36, BEAM_Z, 0.01);
  const tvBodyMat = flatPaint('#343840', 0.56, 0.14);
  const tvBezelMat = flatPaint('#20242c', 0.45, 0.22);
  b.box(1.42, 0.98, 0.54, tvBodyMat, BEAM_X, 1.27, BEAM_Z + 0.05, 0.025);
  b.box(0.98, 0.74, 0.54, tvBezelMat, BEAM_X, 1.25, BEAM_Z - 0.45, 0.024); // deep cathode tube belly
  b.box(1.2, 0.12, 0.44, tvBezelMat, BEAM_X, 0.82, BEAM_Z + 0.02, 0.012);
  b.box(1.28, 0.12, 0.04, flatPaint('#181b21', 0.72), BEAM_X, 0.88, BEAM_Z + 0.32, 0.006);
  b.box(0.08, 0.045, 0.04, aiMetalMat(1, 1, '#c8d0dc', 0.3, 0.8), BEAM_X + 0.48, 0.88, BEAM_Z + 0.335, 0.005);

  // Rear-right 1F storage shelf behind the 42" CRT TV
  for (const dx of [-0.52, 0.52]) {
    for (const dz of [-0.3, 0.3]) {
      b.box(0.04, 2.1, 0.04, darkSteel, 6.2 + dx, 1.05, -2.35 + dz, 0.004);
    }
  }
  for (const sy of [0.22, 0.9, 1.56, 2.08]) {
    b.box(1.12, 0.035, 0.66, darkSteel, 6.2, sy, -2.35, 0.006);
  }
  b.box(0.46, 0.38, 0.38, flatPaint('#5a4738', 0.66), 6.0, 1.1, -2.32, 0.014);
  b.box(0.52, 0.3, 0.36, flatPaint('#a88459', 0.86), 6.25, 1.72, -2.35, 0.01);

  // =================================================================================================
  // 4. 2F EXACT 1:1 FUTURE GADGET LAB (ROOM 201 — IDENTICAL ARCHITECTURE TO LabSet.ts!)
  // =================================================================================================
  // Ceiling slab & exposed structural concrete perimeter ceiling beams (cleanly non-overlapping with back/side walls!)
  b.box(W, 0.14, D, ceilingPlaster, X_CENTER, Y2 + 3.02, Z_CENTER, 0.008);
  b.box(6.5, 0.28, 0.24, concreteBeam, -0.02, Y2 + 2.81, -2.74, 0.01);
  b.box(0.24, 0.28, D - 0.18, concreteBeam, -3.2, Y2 + 2.81, Z_CENTER + 0.06, 0.01);
  b.box(0.32, 0.28, D - 0.18, concreteBeam, 3.35, Y2 + 2.81, Z_CENTER + 0.06, 0.01);
  b.box(0.4, 2.94, 0.38, concreteBeam, 3.35, Y2 + 1.47, -2.67, 0.012);
  b.box(3.55, 0.28, 0.24, concreteBeam, 5.25, Y2 + 2.81, -2.74, 0.01);

  // Back Wall of Lounge (z = -2.95) with recessed Genkan Entryway Opening (100% disjoint segments!)
  b.box(0.36, 2.95, 0.14, plasterWall, -3.22, Y2 + 1.475, -2.95, 0.006); // x = -3.40..-3.04
  b.box(0.85, 0.78, 0.14, plasterWall, -2.61, Y2 + 2.56, -2.95, 0.006); // x = -3.035..-2.185 (above genkan opening)
  b.box(5.48, 2.95, 0.14, plasterWall, 0.56, Y2 + 1.475, -2.95, 0.006); // x = -2.18..+3.30
  b.box(5.44, 0.11, 0.026, trimWood, 0.56, Y2 + 0.055, -2.865, 0.004);
  b.box(0.34, 0.11, 0.026, trimWood, -3.22, Y2 + 0.055, -2.865, 0.004);

  // Recessed Genkan Entryway Alcove behind Back Wall (exact LabSet.ts!)
  b.box(0.98, 0.12, 1.32, genkanTile, -2.62, Y2 - 0.055, -3.56, 0.004);
  b.box(0.98, 0.12, 1.32, ceilingPlaster, -2.62, Y2 + 2.38, -3.56, 0.004);
  b.box(1.06, 2.42, 0.14, plasterBackRoom, -2.62, Y2 + 1.21, -4.22, 0.006);
  b.box(0.12, 2.42, 1.32, plasterBackRoom, -3.12, Y2 + 1.21, -3.56, 0.006);
  b.box(0.12, 2.42, 1.32, plasterBackRoom, -2.12, Y2 + 1.21, -3.56, 0.006);
  b.box(0.055, 2.15, 0.18, trimWood, -3.06, Y2 + 1.075, -2.95, 0.005);
  b.box(0.055, 2.15, 0.18, trimWood, -2.17, Y2 + 1.075, -2.95, 0.005);
  b.box(0.96, 0.055, 0.18, trimWood, -2.615, Y2 + 2.18, -2.95, 0.005);
  b.box(0.76, 2.02, 0.05, steelDoor, -2.64, Y2 + 1.02, -4.11, 0.008);
  b.box(0.05, 1.98, 0.72, doorDark, -2.18, Y2 + 1.0, -3.48, 0.008);

  // Left Wall (x = -3.4) with Large Venetian-Blind Daylight Window Cutout (100% disjoint piers/sill/header!)
  b.box(0.14, 2.95, 0.79, plasterWall, -3.4, Y2 + 1.475, -2.475, 0.006); // back pier: z = -2.87..-2.08
  b.box(0.14, 2.95, 1.07, plasterWall, -3.4, Y2 + 1.475, 1.515, 0.006); // front pier: z = +0.98..+2.05
  b.box(0.14, 0.94, 3.05, plasterWall, -3.4, Y2 + 0.47, -0.55, 0.006); // under window: z = -2.075..+0.975
  b.box(0.14, 0.44, 3.05, plasterWall, -3.4, Y2 + 2.73, -0.55, 0.006); // above window: z = -2.075..+0.975
  b.box(0.026, 0.11, D - 0.18, trimWood, -3.315, Y2 + 0.055, Z_CENTER + 0.04, 0.004);
  b.box(0.24, 0.055, 3.16, trimWood, -3.32, Y2 + 0.92, -0.55, 0.008);
  b.box(0.18, 0.05, 3.16, trimWood, -3.35, Y2 + 2.51, -0.55, 0.006);
  b.box(0.18, 1.53, 0.06, trimWood, -3.35, Y2 + 1.715, -2.08, 0.006);
  b.box(0.18, 1.53, 0.06, trimWood, -3.35, Y2 + 1.715, 0.98, 0.006);
  b.box(0.12, 1.53, 0.045, aiMetalMat(1, 1, '#989fa8', 0.42, 0.55), -3.37, Y2 + 1.715, -0.55, 0.005);

  // Partition Stub + Back Development Room Walls (x = +3.35..+7.1, exact LabSet.ts!)
  b.box(0.18, 2.95, 0.56, plasterWall, 3.35, Y2 + 1.475, -2.72, 0.006);
  b.box(3.85, 2.95, 0.14, plasterBackRoom, 5.22, Y2 + 1.475, -2.95, 0.006);
  b.box(0.14, 2.95, D, plasterBackRoom, 7.1, Y2 + 1.475, Z_CENTER, 0.006);
  b.box(3.75, 0.11, 0.026, trimWood, 5.22, Y2 + 0.055, -2.87, 0.004);
  b.box(0.026, 0.11, D, trimWood, 7.02, Y2 + 0.055, Z_CENTER, 0.004);
  b.box(0.18, 0.055, 1.38, aiMetalMat(1, 1, '#a4abb5', 0.4, 0.6), 5.05, Y2 + 2.86, -0.35, 0.008);

  // Back Dev Room Central Experiment Workbench (exact LabSet.ts: x = 5.28, z = -0.35!)
  b.box(1.18, 0.065, 2.15, counterWood, 5.28, Y2 + 0.748, -0.35, 0.01);
  for (const lx of [4.76, 5.8]) {
    for (const lz of [-1.34, 0.64]) {
      b.box(0.065, 0.72, 0.065, darkTimber, lx, Y2 + 0.36, lz, 0.006);
    }
  }
  // Daru's Hacker Desk against Dev Room back wall (exact LabSet.ts: x = 5.12, z = -2.42!)
  b.box(1.52, 0.055, 0.76, counterWood, 5.12, Y2 + 0.752, -2.42, 0.008);
  for (const dx of [4.42, 5.82]) {
    for (const dz of [-2.74, -2.1]) {
      b.box(0.055, 0.72, 0.055, darkTimber, dx, Y2 + 0.36, dz, 0.006);
    }
  }
  // Wooden shipping crate for the IBN 5100 in Dev Room
  b.box(0.62, 0.56, 0.54, aiWoodMat(1.4, 1.2, '#8f6c48', 0.8), 6.26, Y2 + 0.28, 0.95, 0.01);

  // Whiteboard aluminum frame & marker tray (exact LabSet.ts!)
  b.box(2.1, 1.08, 0.04, aiMetalMat(1, 1, '#a4acb6', 0.38, 0.56), -0.15, Y2 + 1.78, -2.86, 0.008);
  b.box(2.04, 0.036, 0.075, aiMetalMat(1, 1, '#848c96'), -0.15, Y2 + 1.23, -2.83, 0.006);

  scene.add(b.done(true));

  // =================================================================================================
  // 5. POPULATE 2F WITH EXACT LabSet.ts ROOM 201 FURNISHINGS (100% MATCH WITH SCENE 01 & ANIME!)
  // =================================================================================================
  const room201 = new THREE.Group();
  room201.position.y = Y2;
  scene.add(room201);

  // Left Venetian Blinds + Akihabara Exterior Sky Backing
  const slatMat = flatPaint('#e4dfd2', 0.48);
  for (let i = 0; i < 8; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.01, 3.06), slatMat);
    slat.position.set(-3.33, 2.44 - i * 0.068, -0.55);
    slat.rotation.z = -0.35;
    room201.add(slat);
  }
  const winGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.12, 1.62),
    new THREE.MeshBasicMaterial({ map: loadAkibaSkyTexture(), color: '#fff3da' })
  );
  winGlow.rotation.y = Math.PI / 2;
  winGlow.position.set(-3.46, 1.72, -0.55);
  winGlow.userData.noInk = true;
  room201.add(winGlow);

  // Genkan Entryway Pulled-Left Cream Curtain
  const ecMat = aiSofaFabricMat(1.2, 2.2, '#e2dac4');
  ecMat.side = THREE.DoubleSide;
  const ecMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 2.02), ecMat);
  ecMesh.position.set(-2.85, 1.1, -2.91);
  ecMesh.userData.noInk = true;
  room201.add(ecMesh);

  // Exact Room 201 Main Lounge props from propsLabReference.ts!
  const leftCorner = buildLeftWindowCornerClutter();
  leftCorner.position.set(-3.26, 0, 0.45);
  room201.add(leftCorner);

  const wallDecor = buildBackWallDecor();
  wallDecor.position.set(0, 0, -2.875);
  room201.add(wallDecor);

  const wbSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(2.02, 1.0),
    new THREE.MeshStandardMaterial({ map: createWhiteboardTex('alpha'), roughness: 0.38, metalness: 0.05 })
  );
  wbSurface.position.set(-0.15, 1.78, -2.835);
  wbSurface.userData.noInk = true;
  room201.add(wbSurface);

  // Exact Moss-Green 3-Seat Reference Sofa + Blanket + Teal Pillow + Upa Plushie!
  const sofa = buildReferenceSofa();
  sofa.group.position.set(-0.22, 0, -2.35);
  room201.add(sofa.group);

  // Exact Tatami Coffee Table with Teapot, Cups, Dr. Pepper & Chips!
  const coffeeTable = buildTatamiCoffeeTable();
  coffeeTable.position.set(-0.08, 0, -1.16);
  room201.add(coffeeTable);

  // Exact Sofa-Side Crate, Kitchen Counter, Weathered Vintage Fridge & Cardboard Box Tower!
  const { fridgeBoxTower, sofaSideCrate } = buildStackedCardboardBoxes();
  sofaSideCrate.position.set(1.06, 0, -2.46);
  sofaSideCrate.rotation.y = -0.05;
  room201.add(sofaSideCrate);

  const fridgeAndCounter = buildReferenceFridgeAndCounter();
  fridgeAndCounter.position.set(2.14, 0, -2.46);
  room201.add(fridgeAndCounter);

  fridgeBoxTower.position.set(2.84, 0, -1.96);
  fridgeBoxTower.rotation.y = -0.06;
  room201.add(fridgeBoxTower);

  // Exact Duct-Taped Floor Cables snaking from Lounge into Dev Room!
  room201.add(buildDuctTapedFloorCables());

  // Cleanly tied-back overhead Partition Curtain framing the Lounge -> Dev Room doorway (leaves view 100% open!)
  const partRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 4.1, 10),
    aiMetalMat(1, 1, '#949ca8', 0.35, 0.78)
  );
  partRod.rotation.x = Math.PI / 2;
  partRod.position.set(3.35, 2.66, -0.35);
  const drapeGather = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 2.58, 12),
    aiSofaFabricMat(1.4, 2.4, '#e3dac2')
  );
  drapeGather.position.set(3.35, 1.32, -2.38);
  room201.add(partRod, drapeGather);

  // Exact Room 201 Back Development Room Furnishings!
  const devFluorTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 1.28, 12),
    new THREE.MeshBasicMaterial({ color: '#dff7f0' })
  );
  devFluorTube.rotation.x = Math.PI / 2;
  devFluorTube.position.set(5.05, 2.81, -0.35);
  devFluorTube.userData.noInk = true;
  room201.add(devFluorTube);

  // PhoneWave (#8) at EXACT LabSet.ts coordinate (x = 5.26, z = -0.26) — dead-aligned above 1F 42" CRT TV!
  const phoneWave = buildPhoneWave();
  phoneWave.group.position.set(BEAM_X, 0.78, BEAM_Z);
  phoneWave.group.rotation.y = -Math.PI / 2;
  room201.add(phoneWave.group);

  const headset = buildTimeLeapHeadset();
  const hStand = new THREE.Mesh(roundedBox(0.24, 0.09, 0.2, 0.012), aiMetalMat(1, 1, '#78808e', 0.48, 0.52));
  hStand.position.set(5.2, 0.825, 0.3);
  headset.group.position.set(5.2, 0.87, 0.3);
  headset.group.rotation.y = -Math.PI / 2 + 0.25;
  room201.add(hStand, headset.group);

  const deskPhone = buildDeskFlipPhone();
  deskPhone.group.position.set(5.16, 0.82, -0.82);
  deskPhone.group.rotation.y = -1.75;
  room201.add(deskPhone.group);

  const clutter = buildTableClutter();
  clutter.notebook.position.set(4.92, 0.78, 0.22);
  clutter.notebook.rotation.y = -Math.PI / 2 + 0.18;
  clutter.drPepper.position.set(4.86, 0.78, 0.46);
  clutter.coolingFan.group.position.set(5.58, 0.78, 0.18);
  clutter.coolingFan.group.rotation.y = -Math.PI / 2;
  clutter.tools.position.set(5.25, 0, -0.35);
  clutter.tools.rotation.y = -Math.PI / 2;
  room201.add(clutter.notebook, clutter.drPepper, clutter.tools, clutter.coolingFan.group);

  const daruChair = buildDaruOfficeChair();
  daruChair.position.set(4.42, 0, -0.45);
  daruChair.rotation.y = 1.25;
  room201.add(daruChair);

  const crt = buildCrtWorkstation();
  crt.group.position.set(5.12, 0.78, -2.42);
  room201.add(crt.group);

  const ibn5100 = buildIbn5100();
  ibn5100.position.set(6.26, 0.56, 0.95);
  ibn5100.rotation.y = -2.15;
  room201.add(ibn5100);

  const storageRack = buildStorageRack();
  storageRack.position.set(6.74, 0, -1.35);
  storageRack.rotation.y = -Math.PI / 2;
  room201.add(storageRack);

  const { acUnit, corkboard } = buildWallAccessories();
  acUnit.position.set(5.15, 2.55, -2.86);
  corkboard.position.set(7.02, 1.72, 0.15);
  corkboard.rotation.y = -Math.PI / 2;
  room201.add(acUnit, corkboard);

  const posterDev = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.9),
    new THREE.MeshStandardMaterial({ map: createLabPosterTex('alpha'), roughness: 0.82 })
  );
  posterDev.position.set(4.02, 1.78, -2.86);
  posterDev.userData.noInk = true;
  room201.add(posterDev);

  const okabeChair = buildChairWithLabCoat();
  okabeChair.position.set(5.62, 0, -1.68);
  okabeChair.rotation.y = -0.35;
  room201.add(okabeChair);

  const standingFan = buildStandingFan();
  standingFan.group.position.set(6.25, 0, -2.25);
  standingFan.group.rotation.y = -0.82;
  room201.add(standingFan.group);

  // --- 6. 1F Graphic Details: Oscilloscope Trace, Braun Tube Workshop Sign, Tungsten Bulbs & 42" Static Screen ---
  const scopeFace1F = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.18),
    new THREE.MeshBasicMaterial({ map: createOscilloscopeTex() })
  );
  scopeFace1F.position.set(1.22, 1.0, -1.535);
  scopeFace1F.userData.noInk = true;

  // Properly sized & centered BRAUN TUBE SHOP banner cleanly between left CRT rack (x=0.35) and column (x=3.17) — ZERO clipping!
  const braunSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.96, 0.38),
    new THREE.MeshStandardMaterial({
      map: createBillboardTex({
        title: 'BRAUN TUBE SHOP',
        sub: '1F ブラウン管工房 // MR. BRAUN',
        bg: '#1c4234',
        fg: '#f6ecd4',
        accent: '#f0b848',
        vertical: false,
      }),
      roughness: 0.62,
    })
  );
  braunSign.position.set(1.88, 2.08, Z_BACK + 0.14);
  braunSign.userData.noInk = true;

  // Stacked labeled cardboard parts boxes under 1F bench
  const boxMat1F = new THREE.MeshStandardMaterial({ map: createPlainCardboardTex('CRT TUBES'), roughness: 0.88 });
  const cBox1F = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.36, 0.48), boxMat1F);
  cBox1F.position.set(1.38, 0.44, -1.68);
  scene.add(scopeFace1F, braunSign, cBox1F);

  for (const lampX of [-1.25, 2.0, 4.1]) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 14, 10),
      new THREE.MeshBasicMaterial({ color: '#ffcf78' })
    );
    bulb.position.set(lampX, 1.94, -0.35);
    bulb.userData.noInk = true;
    scene.add(bulb);
  }

  // 1F 42-Inch CRT Blazing 7000K Blue-Static Glass Screen + Power LED
  const crtStaticTex = createCrtStaticTex();
  const crtScreenMat = new THREE.MeshStandardMaterial({
    map: crtStaticTex,
    color: '#a8e2ff',
    emissive: '#3faee8',
    emissiveMap: crtStaticTex,
    emissiveIntensity: 0.92,
    roughness: 0.72,
    metalness: 0.02,
  });
  const crtScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.72), crtScreenMat);
  crtScreen.position.set(BEAM_X, 1.33, BEAM_Z + 0.328);
  crtScreen.userData.noInk = true;
  scene.add(crtScreen);

  const crtLedMat = new THREE.MeshBasicMaterial({ color: '#3dff7a' });
  const crtLed = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), crtLedMat);
  crtLed.position.set(BEAM_X + 0.36, 0.88, BEAM_Z + 0.345);
  crtLed.userData.noInk = true;
  scene.add(crtLed);

  // --- 7. Soft Feathered Volumetric 7000K Electron Beam Column (Zero Hard Blocky Trapezoid Edges!) ---
  const beamGroup = new THREE.Group();
  const makeElectronBeamShader = (hexCol: string, peakAlpha: number) =>
    new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(hexCol) },
        uAlpha: { value: peakAlpha },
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
        uniform vec3 uColor;
        uniform float uAlpha;
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        void main() {
          float edgeSoft = pow(abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.75);
          float vFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
          float alpha = edgeSoft * vFade * uAlpha;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });

  const beamCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.44, 2.48, 28, 1, true),
    makeElectronBeamShader('#7ce2ff', 0.24)
  );
  beamCore.position.set(BEAM_X, 2.86, BEAM_Z);
  beamCore.userData.noInk = true;

  const beamHalo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.68, 2.48, 28, 1, true),
    makeElectronBeamShader('#46a8ff', 0.12)
  );
  beamHalo.position.set(BEAM_X, 2.86, BEAM_Z);
  beamHalo.userData.noInk = true;
  beamGroup.add(beamCore, beamHalo);

  // 190 Animated Upward-Streaming Pale-Blue Electron Particles!
  const pCount = 190;
  const pPos = new Float32Array(pCount * 3);
  const pSeeds: { angle: number; radius: number; offset: number; speed: number }[] = [];
  for (let i = 0; i < pCount; i++) {
    const seed = {
      angle: (i * 2.39996) % (Math.PI * 2),
      radius: 0.05 + ((i * 0.317) % 1) * 0.38,
      offset: i / pCount,
      speed: 0.42 + ((i * 0.193) % 1) * 0.38,
    };
    pSeeds.push(seed);
    pPos[i * 3] = BEAM_X + Math.cos(seed.angle) * seed.radius;
    pPos[i * 3 + 1] = 1.65 + seed.offset * 2.38;
    pPos[i * 3 + 2] = BEAM_Z + Math.sin(seed.angle) * seed.radius;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const electronPoints = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: '#9cf4ff',
      size: 0.078,
      map: getBlobTex(),
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  electronPoints.userData.noInk = true;
  beamGroup.add(electronPoints);

  // 8500K Violet-Cyan Singularity Core inside 2F PhoneWave cavity
  const singOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 24, 18),
    new THREE.MeshBasicMaterial({ color: '#c4f6ff' })
  );
  singOrb.position.set(BEAM_X, Y2 + 0.98, BEAM_Z);
  singOrb.userData.noInk = true;
  const singRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.015, 12, 36),
    new THREE.MeshBasicMaterial({
      color: '#7c5cff',
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    })
  );
  singRing.position.set(BEAM_X, Y2 + 0.98, BEAM_Z);
  singRing.rotation.x = Math.PI * 0.38;
  singRing.userData.noInk = true;
  beamGroup.add(singOrb, singRing);
  scene.add(beamGroup);

  // 1F & 2F floor power cables
  const cables1F = new Ropes()
    .line(
      [
        new THREE.Vector3(BEAM_X + 0.52, 0.92, BEAM_Z - 0.65),
        new THREE.Vector3(BEAM_X + 1.05, 0.35, -1.45),
        new THREE.Vector3(BEAM_X + 1.4, 0.04, -2.0),
      ],
      0.014
    )
    .mesh(ropeMat('#23262e', { pitch: 0.04, contrast: 0.2, rough: 0.65 }));
  scene.add(cables1F);

  contactShadow(scene, BEAM_X, 0.005, BEAM_Z, 1.38, 0.74, 0.52);
  contactShadow(scene, 1.95, 0.005, -1.65, 1.45, 0.68, 0.48);
  contactShadow(scene, -0.22, Y2 + 0.006, -2.35, 1.32, 0.56, 0.44);
  contactShadow(scene, -0.08, Y2 + 0.006, -1.16, 0.88, 0.52, 0.42);
  contactShadow(scene, 5.28, Y2 + 0.006, -0.35, 0.82, 1.25, 0.46);

  inkOutline(scene, { width: 0.009, min: 0.8, max: 2.0 });

  // --- 8. Calibrated Dual-Story Motivated Lighting (Crisp 2F Whiteboard & Balanced PhoneWave Singularity!) ---
  const hemi = new THREE.HemisphereLight('#687e9e', '#2c2219', 0.28);
  scene.add(hemi);

  // 1F Warm 3000K Tungsten Workshop Lights
  const tungsten1 = new THREE.PointLight('#ff9e42', 4.8, 8.2, 1.4);
  tungsten1.position.set(-1.25, 1.85, -0.15);
  const tungsten2 = new THREE.PointLight('#ff9b3a', 4.6, 8.0, 1.4);
  tungsten2.position.set(2.0, 1.85, -0.15);
  tungsten2.castShadow = true;
  tungsten2.shadow.mapSize.set(1024, 1024);
  tungsten2.shadow.bias = -0.0004;
  tungsten2.shadow.normalBias = 0.035;
  const tungsten3 = new THREE.PointLight('#ff9c3e', 3.2, 6.8, 1.45);
  tungsten3.position.set(4.1, 1.85, -0.15);
  scene.add(tungsten1, tungsten2, tungsten3);

  // 1F 7000K Cool-Blue CRT Screen Spill & Joist Electron Column Glow
  const crtSpillLight = new THREE.PointLight('#4ec2ff', 2.2, 6.4, 1.45);
  crtSpillLight.position.set(BEAM_X, 0.88, BEAM_Z + 1.45);
  const joistBeamLight = new THREE.PointLight('#5cd4ff', 1.8, 4.6, 1.45);
  joistBeamLight.position.set(BEAM_X, 2.84, BEAM_Z + 0.72);
  const singularityLight = new THREE.PointLight('#7c9cff', 1.35, 5.2, 1.55);
  singularityLight.position.set(BEAM_X, Y2 + 1.05, BEAM_Z + 0.75);
  scene.add(crtSpillLight, joistBeamLight, singularityLight);

  // 2F Room 201 Warm Afternoon Daylight — calibrated so FUTURE GADGET LABORATORY whiteboard stays 100% legible!
  const labWindowLight = new THREE.SpotLight('#ffd294', 4.4, 12.5, Math.PI * 0.42, 0.62, 1.25);
  labWindowLight.position.set(-3.1, Y2 + 1.85, 0.45);
  labWindowLight.target.position.set(0.4, Y2 + 0.55, -1.65);
  scene.add(labWindowLight, labWindowLight.target);

  const labLoungeFill = new THREE.PointLight('#ffead0', 0.82, 8.8, 1.5);
  labLoungeFill.position.set(0.25, Y2 + 2.42, 0.45);
  const devRoomFluor = new THREE.PointLight('#c8f0e8', 1.05, 7.6, 1.5);
  devRoomFluor.position.set(5.05, Y2 + 2.58, -0.35);
  const cutawaySoftKey = new THREE.DirectionalLight('#ffdfb8', 0.42);
  cutawaySoftKey.position.set(-4.5, 7.5, 6.5);
  scene.add(labLoungeFill, devRoomFluor, cutawaySoftKey);

  const update = (mode: CrossSectionModeId, elapsed: number) => {
    const active = mode === 'active';
    beamGroup.visible = active;

    standingFan.blades.rotation.z = -elapsed * 12;
    standingFan.head.rotation.y = Math.sin(elapsed * 0.75) * 0.4;
    clutter.coolingFan.blades.rotation.z = -elapsed * 18;
    headset.setSurge(active ? 0.35 : 0.08);

    if (active) {
      // Smooth CRT electron hum (zero high-frequency 38 rad/s strobe flicker!)
      const hum = 0.96 + 0.04 * Math.sin(elapsed * 6.5);
      crtScreenMat.emissiveIntensity = 0.86 * hum;
      crtScreenMat.color.set('#b8e8ff');
      crtLedMat.color.set('#3dff7a');
      crtSpillLight.intensity = 2.1 * hum;
      joistBeamLight.intensity = 1.75 * (0.94 + 0.06 * Math.sin(elapsed * 5.2));
      singularityLight.intensity = 1.3 * (0.92 + 0.08 * Math.sin(elapsed * 6.8));

      const attr = pGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pCount; i++) {
        const s = pSeeds[i];
        const u = (elapsed * s.speed + s.offset) % 1;
        const r = s.radius * THREE.MathUtils.lerp(1.05, 0.42, u);
        const ang = s.angle + elapsed * 1.4 + u * 3.0;
        attr.setXYZ(i, BEAM_X + Math.cos(ang) * r, 1.65 + u * 2.38, BEAM_Z + Math.sin(ang) * r);
      }
      attr.needsUpdate = true;

      singRing.rotation.z = elapsed * 3.5;
      singOrb.scale.setScalar(0.72 + 0.08 * Math.sin(elapsed * 6.5));
      phoneWave.update(elapsed, 0.42, 1.6);
    } else {
      crtScreenMat.emissiveIntensity = 0.02;
      crtScreenMat.color.set('#1f262e');
      crtLedMat.color.set('#c42a22');
      crtSpillLight.intensity = 0.0;
      joistBeamLight.intensity = 0.0;
      singularityLight.intensity = 0.12;
      phoneWave.update(elapsed, 0.02, 0.3);
    }
  };

  return { scene, update };
}
