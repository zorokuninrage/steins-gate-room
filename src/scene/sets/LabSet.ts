// Reference-Exact 2-Room Future Gadget Lab (Room 201 above Braun Tube Workshop, Akihabara).
// Front Main Lounge matches the user's reference image 1:1 (full-height Showa plaster walls, concrete ceiling beams,
// left venetian-blind window, recessed genkan entryway with cream doorway curtain, clock/Newpon calendar/dreamcatcher,
// FUTURE GADGET LABORATORY whiteboard, moss-green 3-seat sofa + plushie + teal pillow, tatami coffee table with teapot/
// teacups/ashtray/Dr. Pepper/chips, counter + vintage fridge + toaster oven, stacked boxes, duct-taped floor cables,
// and ceiling-hung tied-back partition curtain opening into the dimly-lit Back Development Room with PhoneWave #8,
// Time Leap headset, Daru's dual-CRT + X68000 rig, IBN 5100, and shelving racks). Strictly zero characters.
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { inkOutline } from '../../kit/ink';
import { Builder, Ropes, flatPaint, ropeMat, roundedBox } from '../../kit/painted';
import { contactShadow, getBlobTex } from '../../kit/sky';
import { aiMetalMat, aiSofaFabricMat, aiWallMat, aiWoodMat, loadAkibaSkyTexture } from '../aiMaterials';
import {
  buildChairWithLabCoat,
  buildClutteredBookshelf,
  buildCrtWorkstation,
  buildDaruOfficeChair,
  buildDeskFlipPhone,
  buildIbn5100,
  buildLabCoatRack,
  buildPhoneWave,
  buildStandingFan,
  buildStorageRack,
  buildTableClutter,
  buildTimeLeapHeadset,
  buildWallAccessories,
} from '../propsLab';
import {
  buildBraunTvMediaWall,
  buildDevElectronicsBench,
  buildFutureGadgetBookshelf,
  buildLeftCornerFloorLamp,
  buildMayuriClosetAndCrafting,
} from '../propsLabOpposite';
import {
  buildBackWallDecor,
  buildDuctTapedFloorCables,
  buildLeftWindowCornerClutter,
  buildPartitionCurtain,
  buildReferenceFridgeAndCounter,
  buildReferenceSofa,
  buildStackedCardboardBoxes,
  buildTatamiCoffeeTable,
} from '../propsLabReference';
import type { LabMoodId } from '../scenes';
import {
  createCornerAoTex,
  createLabPosterTex,
  createPlainCardboardTex,
  createPlasterCrackTex,
  createSunFloorPoolTex,
  createWhiteboardTex,
} from '../textures';

export interface InteractiveLabSet {
  scene: THREE.Scene;
  update: (mood: LabMoodId, elapsed: number) => void;
}

export function createLabSet(envMap: THREE.Texture | null): InteractiveLabSet {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1a1b20');
  scene.fog = new THREE.Fog('#1a1b20', 12.5, 30);
  if (envMap) {
    scene.environment = envMap;
    scene.environmentIntensity = 0.24;
  }

  // --- 1. Authentic 2-Room Showa Apartment Architecture (Zero Dark Wainscoting!) ---
  const room = new Builder();
  const floorMat = aiWoodMat(5.2, 3.4, '#dbb993', 0.56, 0.022);
  const plasterWall = aiWallMat(4.2, 1.8, '#dfd7c3', 0.94);
  const plasterBackRoom = aiWallMat(3.2, 1.8, '#c8c3b4', 0.95);
  const concreteBeam = aiWallMat(3.4, 0.45, '#bcb5a4', 0.96);
  const ceilingPlaster = aiWallMat(4.0, 3.2, '#b8b19e', 0.97);
  const trimWood = aiWoodMat(2.0, 0.4, '#6d5038', 0.68, 0.014);
  const genkanTile = flatPaint('#767b7e', 0.72);
  const doorDark = aiWoodMat(1.2, 2.0, '#6a533e', 0.68);
  const steelDoor = aiMetalMat(1, 2, '#696256', 0.52, 0.35);

  // Continuous honey-oak floorboards across Lounge (-3.4..3.35) + Development Room (3.35..7.1)
  room.box(10.6, 0.14, 6.72, floorMat, 1.85, -0.07, 0.3, 0.008);
  // Ceiling slab across both rooms
  room.box(10.6, 0.14, 6.72, ceilingPlaster, 1.85, 3.02, 0.3, 0.008);

  // Exposed Structural Concrete Perimeter Ceiling Beams & Corner Column (SIGNATURE REFERENCE DETAIL!)
  room.box(6.95, 0.3, 0.32, concreteBeam, -0.02, 2.8, -2.8, 0.01); // back wall top beam
  room.box(10.6, 0.3, 0.32, concreteBeam, 1.85, 2.8, 3.47, 0.01); // opposite (+Z) wall top beam across both rooms
  room.box(0.3, 0.3, 6.62, concreteBeam, -3.26, 2.8, 0.3, 0.01); // left window top beam
  room.box(0.32, 0.3, 6.62, concreteBeam, 3.35, 2.8, 0.3, 0.01); // partition arch top beam
  room.box(0.42, 2.95, 0.42, concreteBeam, 3.35, 1.475, -2.74, 0.012); // structural corner column right of fridge
  room.box(0.38, 2.95, 0.38, concreteBeam, 3.35, 1.475, 3.43, 0.012); // matching opposite corner column
  room.box(3.8, 0.3, 0.32, concreteBeam, 5.2, 2.8, -2.8, 0.01); // back dev room beam

  // Back Wall of Lounge (z = -2.95) with recessed Genkan Entryway Opening (x = -3.05..-2.18, y = 0..2.18)
  room.box(0.45, 2.95, 0.14, plasterWall, -3.25, 1.475, -2.95, 0.006); // left jamb strip
  room.box(0.95, 0.78, 0.14, plasterWall, -2.61, 2.56, -2.95, 0.006); // lintel above entryway
  room.box(5.6, 2.95, 0.14, plasterWall, 0.62, 1.475, -2.95, 0.006); // main back wall behind sofa, whiteboard, fridge
  // Simple low wooden baseboard (NO dark half-wall wainscoting!)
  room.box(5.55, 0.11, 0.026, trimWood, 0.62, 0.055, -2.87, 0.004);
  room.box(0.4, 0.11, 0.026, trimWood, -3.25, 0.055, -2.87, 0.004);

  // Recessed Entryway / Genkan Alcove (x = -3.08..-2.16, z = -4.2..-2.95)
  room.box(0.98, 0.12, 1.32, genkanTile, -2.62, -0.055, -3.56, 0.004); // tiled entry floor
  room.box(0.98, 0.12, 1.32, ceilingPlaster, -2.62, 2.38, -3.56, 0.004);
  room.box(1.06, 2.42, 0.14, plasterBackRoom, -2.62, 1.21, -4.22, 0.006); // hallway rear wall
  room.box(0.12, 2.42, 1.32, plasterBackRoom, -3.12, 1.21, -3.56, 0.006); // hallway left wall
  room.box(0.12, 2.42, 1.32, plasterBackRoom, -2.12, 1.21, -3.56, 0.006); // hallway right wall
  // Entryway dark wood doorframe trim
  room.box(0.055, 2.2, 0.18, trimWood, -3.06, 1.1, -2.95, 0.005);
  room.box(0.055, 2.2, 0.18, trimWood, -2.17, 1.1, -2.95, 0.005);
  room.box(0.98, 0.055, 0.18, trimWood, -2.615, 2.18, -2.95, 0.005);
  // Apartment front metal door with recessed mail slot at back of genkan
  room.box(0.76, 2.02, 0.05, steelDoor, -2.64, 1.02, -4.11, 0.008);
  room.box(0.24, 0.36, 0.03, aiMetalMat(1, 1, '#585c62', 0.45, 0.55), -2.72, 0.62, -4.07, 0.006); // door mail/milk chute box
  // Side wooden washroom door inside hallway right wall + doorknob
  room.box(0.05, 1.98, 0.72, doorDark, -2.18, 1.0, -3.48, 0.008);
  room.cyl(0.024, 0.04, aiMetalMat(1, 1, '#c9b478', 0.28, 0.8), -2.22, 0.96, -3.18, [0, 0, Math.PI / 2], 10);
  // Pair of apartment slippers resting on tiled genkan floor!
  room.box(0.09, 0.032, 0.22, flatPaint('#7a6552', 0.85), -2.52, 0.02, -3.86, 0.012, [0, 0.12, 0]);
  room.box(0.09, 0.032, 0.22, flatPaint('#7a6552', 0.85), -2.38, 0.02, -3.84, 0.012, [0, -0.08, 0]);

  // Left Wall (x = -3.4) with Large Daylight Window Cutout (z = -2.1..+1.0, y = 0.92..2.52)
  room.box(0.14, 2.95, 0.98, plasterWall, -3.4, 1.475, -2.48, 0.006); // back-left pier
  room.box(0.14, 2.95, 2.66, plasterWall, -3.4, 1.475, 2.32, 0.006); // front-left pier reaching +Z wall
  room.box(0.14, 0.94, 3.2, plasterWall, -3.4, 0.47, -0.55, 0.006); // below window
  room.box(0.14, 0.48, 3.2, plasterWall, -3.4, 2.74, -0.55, 0.006); // above window
  room.box(0.026, 0.11, 6.54, trimWood, -3.32, 0.055, 0.3, 0.004); // left baseboard
  // Window frame + deep wooden sill + mullion
  room.box(0.24, 0.055, 3.16, trimWood, -3.32, 0.92, -0.55, 0.008); // deep sill
  room.box(0.18, 0.05, 3.16, trimWood, -3.35, 2.51, -0.55, 0.006);
  room.box(0.18, 1.62, 0.06, trimWood, -3.35, 1.72, -2.08, 0.006);
  room.box(0.18, 1.62, 0.06, trimWood, -3.35, 1.72, 0.98, 0.006);
  room.box(0.12, 1.58, 0.045, aiMetalMat(1, 1, '#989fa8', 0.42, 0.55), -3.37, 1.72, -0.55, 0.005);

  // Partition Wall Stubs separating Lounge & Back Development Room (x = +3.35, wide open archway z = -2.45..+1.75)
  room.box(0.18, 2.95, 0.56, plasterWall, 3.35, 1.475, -2.72, 0.006); // back stub beside column
  room.box(0.18, 2.95, 1.9, plasterWall, 3.35, 1.475, 2.68, 0.006); // front stub reaching +Z wall

  // Back Development / Experiment Room Walls (x = +3.35..+7.1, z = -2.95..+3.62)
  room.box(3.85, 2.95, 0.14, plasterBackRoom, 5.22, 1.475, -2.95, 0.006); // dev room back wall
  room.box(0.14, 2.95, 6.66, plasterBackRoom, 7.1, 1.475, 0.3, 0.006); // dev room far-right wall
  room.box(6.8, 2.95, 0.14, plasterWall, -0.02, 1.475, 3.62, 0.006); // Lounge opposite (+Z) wall
  room.box(3.85, 2.95, 0.14, plasterBackRoom, 5.22, 1.475, 3.62, 0.006); // Dev Room opposite (+Z) wall
  room.box(3.75, 0.11, 0.026, trimWood, 5.22, 0.055, -2.87, 0.004);
  room.box(0.026, 0.11, 6.54, trimWood, 7.02, 0.055, 0.3, 0.004);
  room.box(10.4, 0.11, 0.026, trimWood, 1.85, 0.055, 3.54, 0.004); // opposite (+Z) baseboard

  // Back Dev Room Ceiling Fluorescent Fixture
  room.box(0.18, 0.055, 1.38, aiMetalMat(1, 1, '#a4abb5', 0.4, 0.6), 5.05, 2.86, -0.35, 0.008);

  // Back Dev Room Central Experiment Workbench (x = 5.28, z = -0.35 — visible through open partition curtain!)
  const benchWood = aiWoodMat(2.0, 1.2, '#7d5b42', 0.62, 0.018);
  const benchDark = aiWoodMat(1.2, 1.0, '#5a3f2d', 0.68);
  room.box(1.18, 0.065, 2.15, benchWood, 5.28, 0.748, -0.35, 0.01);
  for (const lx of [4.76, 5.8]) {
    for (const lz of [-1.34, 0.64]) {
      room.box(0.065, 0.72, 0.065, benchDark, lx, 0.36, lz, 0.006);
    }
  }
  // Small metal desktop drawer cabinet on the front corner of the dev room workbench (matching reference peek!)
  const drawerGrey = aiMetalMat(1, 1, '#7c848e', 0.46, 0.54);
  room.box(0.32, 0.28, 0.28, drawerGrey, 4.92, 0.92, -1.16, 0.008);
  for (let d = 0; d < 4; d++) {
    room.box(0.02, 0.052, 0.24, flatPaint('#9aa2ac', 0.45), 4.755, 0.82 + d * 0.062, -1.16, 0.003);
  }
  // Daru's separate hacker desk against the back wall of the Dev Room
  room.box(1.52, 0.055, 0.76, benchWood, 5.12, 0.752, -2.42, 0.008);
  for (const dx of [4.42, 5.82]) {
    for (const dz of [-2.74, -2.1]) {
      room.box(0.055, 0.72, 0.055, benchDark, dx, 0.36, dz, 0.006);
    }
  }
  // Wooden shipping crate for the IBN 5100 in Dev Room
  room.box(0.62, 0.56, 0.54, aiWoodMat(1.4, 1.2, '#8f6c48', 0.8), 6.26, 0.28, 0.95, 0.01);

  scene.add(room.done(true));

  // --- 2. Genkan Entryway Pulled-Left Cream Curtain ---
  const entryCurtainGroup = new THREE.Group();
  const ecRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.92, 10),
    aiMetalMat(1, 1, '#686f7a', 0.38, 0.72)
  );
  ecRod.rotation.z = Math.PI / 2;
  ecRod.position.set(-2.62, 2.12, -2.92);
  entryCurtainGroup.add(ecRod);

  const ecGeo = new THREE.PlaneGeometry(0.42, 2.02, 14, 10);
  const ecPos = ecGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < ecPos.count; i++) {
    const u = ecPos.getX(i) / 0.42 + 0.5;
    ecPos.setZ(i, Math.sin(u * Math.PI * 8) * 0.028);
  }
  ecGeo.computeVertexNormals();
  const ecMat = aiSofaFabricMat(1.2, 2.2, '#e2dac4');
  ecMat.side = THREE.DoubleSide;
  const ecMesh = new THREE.Mesh(ecGeo, ecMat);
  ecMesh.position.set(-2.85, 1.1, -2.91);
  ecMesh.castShadow = true;
  ecMesh.userData.noInk = true;
  entryCurtainGroup.add(ecMesh);
  scene.add(entryCurtainGroup);

  // --- 3. Left Wall Venetian Blinds + Bright Daylight Backing + Soft Feathered Sunbeams ---
  const blindSlats: THREE.Mesh[] = [];
  const slatMat = flatPaint('#e4dfd2', 0.48);
  for (let i = 0; i < 8; i++) {
    // Upper half drawn partially down just like the reference image!
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.01, 3.06), slatMat);
    slat.position.set(-3.33, 2.44 - i * 0.068, -0.55);
    slat.rotation.z = -0.35;
    slat.castShadow = true;
    blindSlats.push(slat);
    scene.add(slat);
  }

  // Exterior Akihabara summer sky, distant neighboring rooftop silhouettes & utility wires visible through the left window!
  const winGlowMat = new THREE.MeshBasicMaterial({ map: loadAkibaSkyTexture(), color: '#fff3da' });
  const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 3.2), winGlowMat);
  winGlow.rotation.y = Math.PI / 2;
  winGlow.position.set(-4.9, 1.85, -0.55);
  winGlow.userData.noInk = true;
  scene.add(winGlow);

  // Neighboring Akihabara concrete building facades & criss-crossing overhead power lines outside window
  const extGroup = new THREE.Group();
  const extBldgMat = flatPaint('#6f7480', 0.85);
  const extBldg2 = flatPaint('#857f74', 0.85);
  const extB1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.6, 1.5), extBldgMat);
  extB1.position.set(-4.35, 1.15, -1.75);
  const extB2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.2, 1.7), extBldg2);
  extB2.position.set(-4.45, 0.95, 0.52);
  extGroup.add(extB1, extB2);
  const extWireMat = flatPaint('#252830', 0.7);
  for (let w = 0; w < 3; w++) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 4.4, 6), extWireMat);
    wire.rotation.set(Math.PI / 2 + 0.08 * (w - 1), 0, 0);
    wire.position.set(-3.92, 1.65 + w * 0.24, -0.55);
    wire.userData.noInk = true;
    extGroup.add(wire);
  }
  scene.add(extGroup);

  // Subtle physical window glass pane with realistic golden reflection sheen
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.04, 1.54),
    new THREE.MeshPhysicalMaterial({
      color: '#fff8ea',
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    })
  );
  winGlass.rotation.y = Math.PI / 2;
  winGlass.position.set(-3.4, 1.72, -0.55);
  winGlass.userData.noInk = true;
  scene.add(winGlass);

  // Golden afternoon slatted sunlight pools falling across the honey-oak floorboards from the left window!
  const sunPoolMat = new THREE.MeshBasicMaterial({
    map: createSunFloorPoolTex(),
    color: '#ffd994',
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const sunPool = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.1), sunPoolMat);
  sunPool.rotation.x = -Math.PI / 2;
  sunPool.position.set(-1.35, 0.006, -0.45);
  sunPool.userData.noInk = true;
  scene.add(sunPool);

  // Architectural Room-Corner Ambient Occlusion gradient strips (wall-floor & wall-ceiling junctions) + Showa plaster cracks!
  const aoTex = createCornerAoTex();
  const aoMat = new THREE.MeshBasicMaterial({
    map: aoTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const addAoStrip = (w: number, h: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), aoMat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.userData.noInk = true;
    scene.add(m);
  };
  // Floor-wall junction soft contact shadows across Lounge & Dev Room
  addAoStrip(10.4, 0.42, 1.85, 0.007, -2.72, -Math.PI / 2, 0, 0); // back wall floor AO
  addAoStrip(10.4, 0.42, 1.85, 0.007, 3.36, -Math.PI / 2, 0, Math.PI); // opposite (+Z) wall floor AO
  addAoStrip(6.5, 0.42, -3.14, 0.007, 0.3, -Math.PI / 2, 0, Math.PI / 2); // left wall floor AO
  addAoStrip(6.5, 0.42, 6.84, 0.007, 0.3, -Math.PI / 2, 0, -Math.PI / 2); // right dev wall floor AO
  // Wall top under concrete ceiling beams soft AO drop shadow
  addAoStrip(6.6, 0.36, -0.02, 2.47, -2.865, 0, 0, 0);
  addAoStrip(6.6, 0.36, -0.02, 2.47, 3.535, 0, Math.PI, 0);

  // Subtle hairline Showa plaster crack & age-stain decals matching the reference room's authentic wear
  const crackMat = new THREE.MeshBasicMaterial({
    map: createPlasterCrackTex(),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const crack1 = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), crackMat);
  crack1.position.set(-2.32, 2.28, -2.872);
  crack1.userData.noInk = true;
  const crack2 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), crackMat);
  crack2.position.set(1.62, 2.22, -2.872);
  crack2.rotation.z = 1.4;
  crack2.userData.noInk = true;
  const crack3 = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), crackMat);
  crack3.position.set(-1.12, 2.1, 3.542);
  crack3.rotation.set(0, Math.PI, -0.8);
  crack3.userData.noInk = true;
  scene.add(crack1, crack2, crack3);

  // Classic Japanese Showa Pull-Cord Circular Ceiling Pendant Light hanging over Lounge coffee table!
  const pendantGroup = new THREE.Group();
  const pb = new Builder();
  pb.cyl(0.055, 0.028, flatPaint('#cfc8b6', 0.62), 0, 2.93, 0, [0, 0, 0], 14); // ceiling rosette
  pb.cyl(0.006, 0.18, flatPaint('#cfc8b6', 0.7), 0, 2.84, 0, [0, 0, 0], 8); // suspension cord
  pb.cyl(0.24, 0.1, flatPaint('#cfc6ae', 0.64), 0, 2.74, 0, [0, 0, 0], 24, 0.17); // dome shade outer
  pb.cyl(0.003, 0.28, flatPaint('#dcd6c6', 0.8), 0.03, 2.55, 0, [0, 0, 0], 6); // hanging pull-cord string
  pb.cyl(0.01, 0.028, flatPaint('#bfb59c', 0.52), 0.03, 2.41, 0, [0, 0, 0], 8); // pull-cord bead
  pendantGroup.add(pb.done());
  const pendantBulbMat = new THREE.MeshBasicMaterial({ color: '#e8d8b5' });
  const pendantRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 10, 24), pendantBulbMat);
  pendantRing.rotation.x = Math.PI / 2;
  pendantRing.position.set(0, 2.7, 0);
  pendantRing.userData.noInk = true;
  pendantGroup.add(pendantRing);
  pendantGroup.position.set(-0.08, 0, -0.42);
  scene.add(pendantGroup);

  // Soft-feathered volumetric daylight shafts pouring gently from LEFT window across Lounge
  const beamCanvas = document.createElement('canvas');
  beamCanvas.width = 128;
  beamCanvas.height = 256;
  const bCtx = beamCanvas.getContext('2d');
  if (bCtx) {
    const gx = bCtx.createLinearGradient(0, 0, 128, 0);
    gx.addColorStop(0, 'rgba(255,220,165,0)');
    gx.addColorStop(0.5, 'rgba(255,232,185,1)');
    gx.addColorStop(1, 'rgba(255,220,165,0)');
    bCtx.fillStyle = gx;
    bCtx.fillRect(0, 0, 128, 256);
    bCtx.globalCompositeOperation = 'destination-in';
    const gy = bCtx.createLinearGradient(0, 0, 0, 256);
    gy.addColorStop(0, 'rgba(255,255,255,0)');
    gy.addColorStop(0.2, 'rgba(255,255,255,0.72)');
    gy.addColorStop(0.75, 'rgba(255,255,255,0.22)');
    gy.addColorStop(1, 'rgba(255,255,255,0)');
    bCtx.fillStyle = gy;
    bCtx.fillRect(0, 0, 128, 256);
  }
  const beamTex = new THREE.CanvasTexture(beamCanvas);
  const sunbeamGroup = new THREE.Group();
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    color: '#ffe0ad',
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  for (let i = 0; i < 3; i++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.6), beamMat);
    beam.position.set(-1.65 + i * 0.42, 1.32 - i * 0.08, -1.25 + i * 0.65);
    beam.rotation.set(0.18, 0.35, -0.58);
    beam.userData.noInk = true;
    sunbeamGroup.add(beam);
  }
  scene.add(sunbeamGroup);

  // --- 4. MAIN LOUNGE FURNISHINGS & PROPS (1:1 Reference Image Placement!) ---
  // Left wall clutter: umbrella, blue crate with manga stack, open box, 3-book floor stack
  const leftCorner = buildLeftWindowCornerClutter();
  leftCorner.position.set(-3.26, 0, 0.45);
  scene.add(leftCorner);

  // Back wall clock, Newpon Saturn calendar & hanging dreamcatcher
  const wallDecor = buildBackWallDecor();
  wallDecor.position.set(0, 0, -2.875);
  scene.add(wallDecor);

  // FUTURE GADGET LABORATORY Whiteboard (centered above green sofa!)
  const wbTexAlpha = createWhiteboardTex('alpha');
  const wbTexBeta = createWhiteboardTex('beta');
  const wbMat = new THREE.MeshStandardMaterial({ map: wbTexAlpha, roughness: 0.38, metalness: 0.05 });

  const wbFrame = new Builder();
  wbFrame.box(2.1, 1.08, 0.04, aiMetalMat(1, 1, '#a4acb6', 0.38, 0.56), -0.15, 1.78, -2.86, 0.008);
  wbFrame.box(2.04, 0.036, 0.075, aiMetalMat(1, 1, '#848c96'), -0.15, 1.23, -2.83, 0.006);
  wbFrame.cyl(0.008, 0.12, flatPaint('#c93b2e'), -0.22, 1.26, -2.81, [0, 0, Math.PI / 2], 8);
  wbFrame.cyl(0.008, 0.12, flatPaint('#205b9e'), 0.12, 1.26, -2.81, [0, 0, Math.PI / 2], 8);
  wbFrame.box(0.15, 0.036, 0.045, flatPaint('#343944'), 0.56, 1.26, -2.81, 0.006);
  scene.add(wbFrame.done(true));

  const wbSurface = new THREE.Mesh(new THREE.PlaneGeometry(2.02, 1.0), wbMat);
  wbSurface.position.set(-0.15, 1.78, -2.835);
  wbSurface.userData.noInk = true;
  scene.add(wbSurface);

  // Moss-green 3-seater vintage sofa + draped blanket + teal pillow + Panda/Upa plushie
  const sofa = buildReferenceSofa();
  sofa.group.position.set(-0.22, 0, -2.35);
  scene.add(sofa.group);

  // Low oak coffee table with woven tatami mat top, teapot, 2 teacups, ashtray, Dr. Pepper cans & chips bag
  const coffeeTable = buildTatamiCoffeeTable();
  coffeeTable.position.set(-0.08, 0, -1.16);
  scene.add(coffeeTable);

  // SERN Raid (Shot 4A) storytelling prop: overturned ceramic coffee mug & glossy dark spill on coffee table corner
  const raidPropsGroup = new THREE.Group();
  const tippedMug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.034, 0.088, 16),
    new THREE.MeshPhysicalMaterial({ color: '#ece7da', roughness: 0.24, clearcoat: 0.7 })
  );
  tippedMug.position.set(-0.46, 0.448, -0.96);
  tippedMug.rotation.set(Math.PI / 2, 0.42, 0.75);
  tippedMug.castShadow = true;
  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.024, 0.006, 8, 14),
    new THREE.MeshPhysicalMaterial({ color: '#ece7da', roughness: 0.24, clearcoat: 0.7 })
  );
  mugHandle.position.set(-0.49, 0.468, -0.96);
  mugHandle.rotation.y = 0.42;
  const coffeeSpill = new THREE.Mesh(
    new THREE.CircleGeometry(0.145, 22),
    new THREE.MeshPhysicalMaterial({
      color: '#20110a',
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9,
    })
  );
  coffeeSpill.rotation.x = -Math.PI / 2;
  coffeeSpill.scale.set(1.25, 0.82, 1);
  coffeeSpill.position.set(-0.34, 0.424, -0.92);
  coffeeSpill.userData.noInk = true;
  raidPropsGroup.add(tippedMug, mugHandle, coffeeSpill);

  // Stark 5200K open-doorway hallway fluorescent glow & volumetric shaft pouring from genkan (Shot 4A)
  const raidHallPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 2.16),
    new THREE.MeshBasicMaterial({ color: '#e8f4ff' })
  );
  raidHallPanel.position.set(-2.62, 1.1, -4.05);
  raidHallPanel.userData.noInk = true;

  const raidBeamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    color: '#d8ecff',
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const raidBeam1 = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 4.2), raidBeamMat);
  raidBeam1.position.set(-2.15, 1.02, -2.15);
  raidBeam1.rotation.set(Math.PI / 2 - 0.14, 0.35, -0.45);
  raidBeam1.userData.noInk = true;
  const raidBeam2 = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 4.4), raidBeamMat);
  raidBeam2.position.set(-2.0, 0.04, -2.15);
  raidBeam2.rotation.set(-Math.PI / 2, 0, -0.42);
  raidBeam2.userData.noInk = true;
  raidPropsGroup.add(raidHallPanel, raidBeam1, raidBeam2);
  raidPropsGroup.visible = false;
  scene.add(raidPropsGroup);

  // Yellow milk crate + cardboard box + 4-book stack beside sofa + 3-high cardboard box tower beside fridge
  const { fridgeBoxTower, sofaSideCrate } = buildStackedCardboardBoxes();
  sofaSideCrate.position.set(1.06, 0, -2.46);
  sofaSideCrate.rotation.y = -0.05;
  scene.add(sofaSideCrate);

  // Small cream kitchen counter (with coffee maker) + weathered vintage two-door fridge (with notes, books & toaster oven)
  const fridgeAndCounter = buildReferenceFridgeAndCounter();
  fridgeAndCounter.position.set(2.14, 0, -2.46);
  scene.add(fridgeAndCounter);

  fridgeBoxTower.position.set(2.84, 0, -1.96);
  fridgeBoxTower.rotation.y = -0.06;
  scene.add(fridgeBoxTower);

  // Foreground-right open cardboard boxes (matching lower-right corner of reference image)
  const fgCardMat = new THREE.MeshStandardMaterial({ map: createPlainCardboardTex(), roughness: 0.88 });
  const fgBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.48), fgCardMat);
  fgBox1.position.set(2.85, 0.21, 1.24);
  fgBox1.rotation.y = -0.22;
  fgBox1.castShadow = true;
  const fgFlap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 0.46), flatPaint('#bc9a6c', 0.9));
  fgFlap.position.set(2.62, 0.45, 1.18);
  fgFlap.rotation.set(0, -0.22, 0.45);
  const fgBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.42), fgCardMat);
  fgBox2.position.set(3.02, 0.18, 0.62);
  fgBox2.rotation.y = 0.08;
  fgBox2.castShadow = true;
  const fgPrinter = new THREE.Mesh(roundedBox(0.36, 0.2, 0.32, 0.014), flatPaint('#d4d2cc', 0.5));
  fgPrinter.position.set(3.04, 0.46, 0.62);
  fgPrinter.rotation.y = 0.08;
  scene.add(fgBox1, fgFlap, fgBox2, fgPrinter);

  // Duct-taped floor extension cords snaking from wall outlet across Lounge into Back Dev Room!
  const floorCables = buildDuctTapedFloorCables();
  scene.add(floorCables);

  // --- 4B. OPPOSITE (+Z) LOUNGE WALL FURNISHINGS (Canon 360° Interior Facing the Green Sofa!) ---
  // Center: Mr. Braun's 21" CRT Television + dark-oak media console + VCR/Famicom + Rai-Net poster
  const braunTv = buildBraunTvMediaWall();
  braunTv.group.position.set(-0.25, 0, 3.28);
  scene.add(braunTv.group);

  // Left of TV: Tall cluttered Future Gadget display bookshelf (#1 Bit Particle Gun, #2 Helicam, #6 Cyalume Saber, Upa, books)
  const gadgetShelf = buildFutureGadgetBookshelf();
  gadgetShelf.position.set(-1.96, 0, 3.35);
  scene.add(gadgetShelf);

  // Front-left corner beside window pier: Standing Showa floor lamp + wall intercom & switch
  const cornerLamp = buildLeftCornerFloorLamp();
  cornerLamp.group.position.set(-2.98, 0, 3.08);
  scene.add(cornerLamp.group);

  // Right of TV: Mayuri's cosplay & sewing table (with iconic light-blue sunhat!) + Showa wooden wardrobe closet
  const mayuriCorner = buildMayuriClosetAndCrafting();
  mayuriCorner.position.set(2.02, 0, 3.27);
  scene.add(mayuriCorner);

  // --- 5. ICONIC RIGHT PARTITION CURTAIN OPENING INTO BACK DEVELOPMENT ROOM ---
  const partitionCurtain = buildPartitionCurtain(2.68, 4.1);
  partitionCurtain.position.set(3.35, 0, -0.35);
  scene.add(partitionCurtain);

  // --- 6. BACK DEVELOPMENT / EXPERIMENT ROOM (x = 3.5..7.0) ---
  const devFluorMat = new THREE.MeshBasicMaterial({ color: '#dff7f0' });
  const devFluorTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.28, 12), devFluorMat);
  devFluorTube.rotation.x = Math.PI / 2;
  devFluorTube.position.set(5.05, 2.81, -0.35);
  devFluorTube.userData.noInk = true;
  scene.add(devFluorTube);

  // PhoneWave (#8) on the Development Room central workbench (facing -X toward the curtain / viewer!)
  const phoneWave = buildPhoneWave();
  phoneWave.group.position.set(5.26, 0.78, -0.26);
  phoneWave.group.rotation.y = -Math.PI / 2;
  scene.add(phoneWave.group);

  // Time Leap Headset mounted beside PhoneWave (#8)
  const headset = buildTimeLeapHeadset();
  const stand = new THREE.Mesh(roundedBox(0.24, 0.09, 0.2, 0.012), aiMetalMat(1, 1, '#78808e', 0.48, 0.52));
  stand.position.set(5.2, 0.825, 0.3);
  stand.castShadow = true;
  scene.add(stand);
  headset.group.position.set(5.2, 0.87, 0.3);
  headset.group.rotation.y = -Math.PI / 2 + 0.25;
  scene.add(headset.group);

  // Silver flip phone resting on a lab physics book + clutter on workbench
  const phoneBook = new THREE.Mesh(roundedBox(0.22, 0.042, 0.28, 0.008), flatPaint('#274770', 0.74));
  phoneBook.position.set(5.16, 0.801, -0.82);
  phoneBook.rotation.y = -0.3;
  scene.add(phoneBook);
  const deskPhone = buildDeskFlipPhone();
  deskPhone.group.position.set(5.16, 0.822, -0.82);
  deskPhone.group.rotation.y = -1.75;
  scene.add(deskPhone.group);

  const clutter = buildTableClutter();
  clutter.notebook.position.set(4.92, 0.78, 0.22);
  clutter.notebook.rotation.y = -Math.PI / 2 + 0.18;
  clutter.drPepper.position.set(4.86, 0.78, 0.46);
  clutter.coolingFan.group.position.set(5.58, 0.78, 0.18);
  clutter.coolingFan.group.rotation.y = -Math.PI / 2;
  // Reposition workbench tools group onto dev workbench
  clutter.tools.position.set(5.25, 0, -0.35);
  clutter.tools.rotation.y = -Math.PI / 2;
  scene.add(clutter.notebook, clutter.drPepper, clutter.tools, clutter.coolingFan.group);

  // Braided red & dark cables routing cleanly along tabletop behind/beside PhoneWave without crossing the glass door
  const devCables = new Ropes()
    .line(
      [
        new THREE.Vector3(5.22, 0.86, 0.24),
        new THREE.Vector3(5.48, 0.81, 0.22),
        new THREE.Vector3(5.6, 0.81, -0.18),
        new THREE.Vector3(5.42, 0.94, -0.52),
        new THREE.Vector3(5.26, 0.98, -0.56),
      ],
      0.012
    )
    .mesh(ropeMat('#c9342c', { pitch: 0.035, contrast: 0.3, rough: 0.48 }));
  const devPowerCord = new Ropes()
    .line(
      [
        new THREE.Vector3(5.26, 0.85, 0.38),
        new THREE.Vector3(5.55, 0.8, 0.32),
        new THREE.Vector3(5.65, 0.8, -0.26),
        new THREE.Vector3(5.32, 0.91, -0.56),
      ],
      0.01
    )
    .mesh(ropeMat('#22262e', { pitch: 0.04, contrast: 0.24, rough: 0.6 }));
  scene.add(devCables, devPowerCord);

  // Daru's dark rolling swivel chair (placed right where it peeks through the open partition curtain!)
  const daruChair = buildDaruOfficeChair();
  daruChair.position.set(4.42, 0, -0.45);
  daruChair.rotation.y = 1.25;
  scene.add(daruChair);

  // Daru's dual-CRT + Sharp X68000 hacker workstation on the back dev desk
  const crt = buildCrtWorkstation();
  crt.group.position.set(5.12, 0.78, -2.42);
  scene.add(crt.group);

  // IBN 5100 on wooden crate + Metal Wire Storage Rack + Cluttered Bookshelf + Wall Corkboard + Coat Chair + Standing Fan
  const ibn5100 = buildIbn5100();
  ibn5100.position.set(6.26, 0.56, 0.95);
  ibn5100.rotation.y = -2.15;
  scene.add(ibn5100);

  const storageRack = buildStorageRack();
  storageRack.position.set(6.74, 0, -1.35);
  storageRack.rotation.y = -Math.PI / 2;
  scene.add(storageRack);

  const devBookshelf = buildClutteredBookshelf();
  devBookshelf.position.set(6.82, 0, 1.85);
  devBookshelf.rotation.y = -Math.PI / 2;
  scene.add(devBookshelf);

  const { acUnit, corkboard } = buildWallAccessories();
  acUnit.position.set(5.15, 2.55, -2.86);
  corkboard.position.set(7.02, 1.72, 0.15);
  corkboard.rotation.y = -Math.PI / 2;
  scene.add(acUnit, corkboard);

  const posterAlpha = createLabPosterTex('alpha');
  const posterBeta = createLabPosterTex('beta');
  const posterMat = new THREE.MeshStandardMaterial({ map: posterAlpha, roughness: 0.82 });
  const posterDev = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.9), posterMat);
  posterDev.position.set(4.02, 1.78, -2.86);
  posterDev.userData.noInk = true;
  scene.add(posterDev);

  const okabeChair = buildChairWithLabCoat();
  okabeChair.position.set(5.62, 0, -1.68);
  okabeChair.rotation.y = -0.35;
  scene.add(okabeChair);

  const coatRack = buildLabCoatRack();
  coatRack.position.set(3.76, 0, 2.28);
  scene.add(coatRack);

  const standingFan = buildStandingFan();
  standingFan.group.position.set(6.25, 0, -2.25);
  standingFan.group.rotation.y = -0.82;
  scene.add(standingFan.group);

  // Back Development Room opposite (+Z) wall: Electronics soldering & prototyping bench + oscilloscope + pegboard + metal locker
  const devElectronics = buildDevElectronicsBench();
  devElectronics.group.position.set(5.26, 0, 3.22);
  scene.add(devElectronics.group);

  // Deep grounded floor contact shadows (0.55–0.65) directly beneath sofa, table, fridge, boxes & shelving
  contactShadow(scene, -0.22, 0.004, -2.35, 1.36, 0.58, 0.64); // green sofa
  contactShadow(scene, -0.08, 0.004, -1.16, 0.92, 0.54, 0.60); // tatami coffee table
  contactShadow(scene, 1.06, 0.004, -2.46, 0.46, 0.44, 0.58); // yellow crate & box beside sofa
  contactShadow(scene, 2.14, 0.004, -2.46, 0.86, 0.58, 0.63); // fridge + counter
  contactShadow(scene, 2.84, 0.004, -1.96, 0.78, 0.66, 0.64); // 3-high cardboard box tower
  contactShadow(scene, 2.85, 0.004, 1.24, 0.44, 0.38, 0.58); // foreground-right open cardboard box
  contactShadow(scene, 3.02, 0.004, 0.62, 0.38, 0.34, 0.56); // foreground-right printer box
  contactShadow(scene, -3.14, 0.004, 0.45, 0.42, 0.68, 0.56); // left window corner crates & books
  contactShadow(scene, -0.25, 0.004, 3.28, 0.92, 0.42, 0.56); // Braun CRT TV console
  contactShadow(scene, -1.96, 0.004, 3.35, 0.74, 0.34, 0.55); // Future Gadget bookshelf
  contactShadow(scene, 2.58, 0.004, 3.27, 0.68, 0.42, 0.56); // Showa wardrobe closet
  contactShadow(scene, 5.28, 0.004, -0.35, 0.84, 1.28, 0.58); // dev workbench
  contactShadow(scene, 5.12, 0.004, -2.42, 0.94, 0.56, 0.55); // Daru's desk
  contactShadow(scene, 6.26, 0.004, 0.95, 0.48, 0.46, 0.56); // IBN 5100 crate
  contactShadow(scene, 5.26, 0.004, 3.22, 1.15, 0.46, 0.55); // Dev Room electronics bench

  // Subtle sunlit floating dust motes
  const dustCount = 95;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = -2.8 + ((i * 0.271) % 1) * 8.6;
    dustPos[i * 3 + 1] = 0.42 + ((i * 0.173) % 1) * 2.2;
    dustPos[i * 3 + 2] = -2.3 + ((i * 0.317) % 1) * 4.0;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '#ffeac2',
    size: 0.032,
    map: getBlobTex(),
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.userData.noInk = true;
  scene.add(dustPoints);

  // Memory Transfer radial surge streaks around Time Leap headset (visible in 'surge' mode)
  const streaksGroup = new THREE.Group();
  streaksGroup.position.set(5.2, 0.96, 0.3);
  const streakMat = new THREE.MeshBasicMaterial({
    color: '#8cf4ff',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 28; i++) {
    const ang = (i / 28) * Math.PI * 2;
    const rad = 0.55 + (i % 4) * 0.22;
    const streak = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.014, 0.014), streakMat);
    streak.position.set(0.6 + (i % 3) * 0.3, Math.sin(ang) * rad, Math.cos(ang) * rad);
    streak.userData.noInk = true;
    streaksGroup.add(streak);
  }
  streaksGroup.visible = false;
  scene.add(streaksGroup);

  // Optional Cel Ink outline layer (respects INK.enabled — off by default in Realistic PBR mode)
  inkOutline(scene, { width: 0.0085, min: 0.8, max: 2.2 });

  // --- 7. Dramatic 3800K Raking Left-Window Sunlight, Soft RectAreaLights & Deep Shadow Falloff ---
  RectAreaLightUniformsLib.init();

  // Flat ambient/hemisphere fill cut ~35% so Room 201 has deep afternoon contrast & crisp GTAO corners
  const hemi = new THREE.HemisphereLight('#9ab4d4', '#382718', 0.14);
  scene.add(hemi);

  // Warm 3800K golden-hour sun aimed cleanly through the left window opening (x=-3.4, y=0.92..2.52, z=-2.1..+1.0)
  // so direct sunlight rakes diagonally across the green sofa, tatami coffee table & oak floorboards with real shadow falloff!
  const sunKey = new THREE.DirectionalLight('#ffc270', 4.6);
  sunKey.position.set(-7.1, 3.85, 0.85);
  sunKey.target.position.set(0.3, -0.15, -1.95);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(2048, 2048);
  sunKey.shadow.bias = -0.0005;
  sunKey.shadow.normalBias = 0.012;
  sunKey.shadow.camera.near = 1;
  sunKey.shadow.camera.far = 17;
  sunKey.shadow.camera.left = -5.2;
  sunKey.shadow.camera.right = 5.6;
  sunKey.shadow.camera.top = 4.4;
  sunKey.shadow.camera.bottom = -3.4;
  scene.add(sunKey, sunKey.target);

  // Soft rectangular afternoon window area light matching the left venetian-blind aperture (3.05m x 1.55m)
  // Casts true soft rectangular highlights across the honey-oak floorboards, coffee table & counter surfaces!
  const windowAreaLight = new THREE.RectAreaLight('#ffc77d', 4.2, 3.05, 1.55);
  windowAreaLight.position.set(-3.26, 1.72, -0.55);
  windowAreaLight.lookAt(0.45, 0.95, -0.55);
  scene.add(windowAreaLight);

  // Overhead fluorescent tube area light inside Back Development Room (gives soft linear sheen on benches & gear)
  const devFluorAreaLight = new THREE.RectAreaLight('#d2f8ee', 2.0, 0.24, 1.32);
  devFluorAreaLight.position.set(5.05, 2.76, -0.35);
  devFluorAreaLight.lookAt(5.05, 0.0, -0.35);
  scene.add(devFluorAreaLight);

  // Overhead lounge ceiling fixture area light (subtle warm fill in golden afternoon, bright in fluorescent mood)
  const loungeCeilingAreaLight = new THREE.RectAreaLight('#ffe8c4', 0.35, 0.72, 0.72);
  loungeCeilingAreaLight.position.set(0.1, 2.66, -0.25);
  loungeCeilingAreaLight.lookAt(0.1, 0.0, -0.25);
  scene.add(loungeCeilingAreaLight);

  // Restrained warm bounce (~35% lower) so shadowed corners retain authentic Blender-EEVEE depth
  const loungeFill = new THREE.PointLight('#ffe5be', 0.22, 8.8, 1.65);
  loungeFill.position.set(0.15, 2.45, 0.4);
  scene.add(loungeFill);

  // Cool dim fluorescent overhead inside Back Development Room (gives authentic darker contrast behind curtain!)
  const devOverhead = new THREE.PointLight('#d4f5ee', 0.68, 8.2, 1.5);
  devOverhead.position.set(5.1, 2.58, -0.35);
  scene.add(devOverhead);

  // Soft task light over the Dev Room electronics soldering bench & tool pegboard
  const devBenchFill = new THREE.PointLight('#ffe8c6', 0.58, 4.8, 1.6);
  devBenchFill.position.set(5.26, 2.15, 2.45);
  scene.add(devBenchFill);

  // Subtle cool fill near genkan & left corner (deeply restrained for strong sunlit/shadow falloff)
  const coolFill = new THREE.DirectionalLight('#84a8d8', 0.11);
  coolFill.position.set(-4.2, 2.2, 3.8);
  scene.add(coolFill);

  // Stark 5200K hallway fluorescent backlight pouring through genkan doorway during SERN Raid mood (Shot 4A)
  const raidHallLight = new THREE.SpotLight('#e2f2ff', 0, 11.0, Math.PI * 0.32, 0.55, 1.2);
  raidHallLight.position.set(-2.62, 1.98, -3.95);
  raidHallLight.target.position.set(-0.6, 0.45, -0.6);
  scene.add(raidHallLight, raidHallLight.target);

  let isWorldlineB = false;
  const applyWorldline = (toB: boolean) => {
    if (toB === isWorldlineB) return;
    isWorldlineB = toB;
    wbMat.map = toB ? wbTexBeta : wbTexAlpha;
    wbMat.needsUpdate = true;
    posterMat.map = toB ? posterBeta : posterAlpha;
    posterMat.needsUpdate = true;

    if (toB) {
      sofa.throwPillow.position.set(-0.22, 0.62, -0.04);
      sofa.plushie.position.set(0.68, 0.45, 0.08);
      sofa.plushie.rotation.y = -0.52;
      blindSlats.forEach((s) => (s.rotation.z = -0.08));
    } else {
      sofa.throwPillow.position.set(-0.62, 0.62, -0.06);
      sofa.plushie.position.set(0.46, 0.45, 0.05);
      sofa.plushie.rotation.y = -0.24;
      blindSlats.forEach((s) => (s.rotation.z = -0.35));
    }
  };

  const update = (mood: LabMoodId, elapsed: number) => {
    standingFan.blades.rotation.z = -elapsed * 14;
    standingFan.head.rotation.y = Math.sin(elapsed * 0.85) * 0.48;
    clutter.coolingFan.blades.rotation.z = -elapsed * 19;
    dustPoints.position.y = Math.sin(elapsed * 0.4) * 0.05;
    dustPoints.position.x = Math.cos(elapsed * 0.3) * 0.04;

    scene.environmentIntensity = 0.30;
    applyWorldline(mood === 'worldlineB');
    streaksGroup.visible = false;
    raidPropsGroup.visible = mood === 'raid';
    raidHallLight.intensity = 0;
    headset.setSurge(0.14 + 0.05 * Math.sin(elapsed * 3.5));

    switch (mood) {
      case 'golden': {
        scene.background = new THREE.Color('#1a1b20');
        (scene.fog as THREE.Fog).color.set('#1a1b20');
        scene.environmentIntensity = 0.16;
        hemi.color.set('#9ab4d4');
        hemi.groundColor.set('#382718');
        hemi.intensity = 0.14;
        sunKey.color.set('#ffc270'); // authentic warm 3800K late-afternoon raking sunlight
        sunKey.intensity = 4.6;
        windowAreaLight.color.set('#ffc77d');
        windowAreaLight.intensity = 4.2;
        devFluorAreaLight.color.set('#d2f8ee');
        devFluorAreaLight.intensity = 2.0;
        loungeCeilingAreaLight.color.set('#ffe8c4');
        loungeCeilingAreaLight.intensity = 0.35;
        loungeFill.color.set('#ffe4be');
        loungeFill.intensity = 0.22;
        devOverhead.color.set('#b8e6de');
        devOverhead.intensity = 0.55; // authentic darker dev room contrast behind partition curtain
        devFluorMat.color.set('#d2f0e8');
        coolFill.color.set('#84a8d8');
        coolFill.intensity = 0.11;
        crt.crtLight.intensity = 1.55;
        winGlowMat.color.set('#fff0d0');
        sunPoolMat.color.set('#ffd488');
        sunPoolMat.opacity = 0.36;
        sunPool.visible = true;
        pendantBulbMat.color.set('#e8d8b5');
        beamMat.color.set('#ffdfa6');
        beamMat.opacity = 0.19;
        sunbeamGroup.visible = true;
        dustMat.opacity = 0.38;
        deskPhone.screenLight.intensity = 0.55;
        braunTv.tvLight.intensity = 0.85;
        braunTv.screenMat.emissiveIntensity = 0.72;
        cornerLamp.lampLight.intensity = 0.78;
        devElectronics.scopeLight.intensity = 0.55;
        phoneWave.update(elapsed, 0.08, 0.8);
        break;
      }
      case 'ignition': {
        scene.background = new THREE.Color('#121622');
        (scene.fog as THREE.Fog).color.set('#121622');
        scene.environmentIntensity = 0.18;
        hemi.color.set('#5880b5');
        hemi.groundColor.set('#1b1f2c');
        hemi.intensity = 0.2;
        sunKey.intensity = 0.22;
        windowAreaLight.color.set('#4c6b9c');
        windowAreaLight.intensity = 0.65;
        devFluorAreaLight.color.set('#466878');
        devFluorAreaLight.intensity = 0.35;
        loungeCeilingAreaLight.intensity = 0.0;
        loungeFill.color.set('#546c8a');
        loungeFill.intensity = 0.28;
        devOverhead.intensity = 0.16;
        devFluorMat.color.set('#38444e');
        coolFill.color.set('#5eb4f0');
        coolFill.intensity = 0.34;
        crt.crtLight.intensity = 1.5;
        winGlowMat.color.set('#364460');
        sunPool.visible = false;
        pendantBulbMat.color.set('#4c525c');
        sunbeamGroup.visible = false;
        dustMat.opacity = 0.3;
        deskPhone.screenLight.intensity = 0.3;
        braunTv.tvLight.intensity = 1.15;
        braunTv.screenMat.emissiveIntensity = 0.92;
        cornerLamp.lampLight.intensity = 0.28;
        devElectronics.scopeLight.intensity = 0.85;
        phoneWave.update(elapsed, 0.92, 4.6);
        break;
      }
      case 'fluorescent': {
        scene.background = new THREE.Color('#232833');
        (scene.fog as THREE.Fog).color.set('#232833');
        scene.environmentIntensity = 0.28;
        hemi.color.set('#dbe8f2');
        hemi.groundColor.set('#685442');
        hemi.intensity = 0.44;
        sunKey.color.set('#ffe2b8');
        sunKey.intensity = 1.45;
        windowAreaLight.color.set('#ffebd0');
        windowAreaLight.intensity = 1.8;
        devFluorAreaLight.color.set('#e2fff6');
        devFluorAreaLight.intensity = 4.8;
        loungeCeilingAreaLight.color.set('#f2fffc');
        loungeCeilingAreaLight.intensity = 3.6;
        loungeFill.color.set('#f2f8f5');
        loungeFill.intensity = 0.95;
        devOverhead.color.set('#e2fff4');
        devOverhead.intensity = 1.75;
        devFluorMat.color.set('#f4fff9');
        coolFill.color.set('#a8cef5');
        coolFill.intensity = 0.44;
        crt.crtLight.intensity = 2.1;
        winGlowMat.color.set('#ffebca');
        sunPoolMat.opacity = 0.22;
        sunPool.visible = true;
        pendantBulbMat.color.set('#f5fffc');
        beamMat.opacity = 0.08;
        sunbeamGroup.visible = true;
        dustMat.opacity = 0.28;
        deskPhone.screenLight.intensity = 0.35;
        braunTv.tvLight.intensity = 0.78;
        braunTv.screenMat.emissiveIntensity = 0.68;
        cornerLamp.lampLight.intensity = 0.45;
        devElectronics.scopeLight.intensity = 0.62;
        phoneWave.update(elapsed, 0.18, 1.5);
        break;
      }
      case 'surge': {
        scene.background = new THREE.Color('#121a28');
        (scene.fog as THREE.Fog).color.set('#121a28');
        scene.environmentIntensity = 0.2;
        const pulse = 0.72 + 0.28 * Math.sin(elapsed * 8.5);
        hemi.color.set('#74c8ff');
        hemi.groundColor.set('#1a2234');
        hemi.intensity = 0.25 + pulse * 0.14;
        sunKey.intensity = 0.14;
        windowAreaLight.color.set('#386298');
        windowAreaLight.intensity = 0.55;
        devFluorAreaLight.color.set('#68dcff');
        devFluorAreaLight.intensity = 1.2 * pulse;
        loungeCeilingAreaLight.intensity = 0.0;
        loungeFill.color.set('#4c7ba8');
        loungeFill.intensity = 0.28;
        devOverhead.intensity = 0.18;
        devFluorMat.color.set('#303b4a');
        coolFill.color.set('#7ceeff');
        coolFill.intensity = 0.95 * pulse;
        crt.crtLight.intensity = 1.6;
        winGlowMat.color.set('#2a3e5e');
        sunPool.visible = false;
        pendantBulbMat.color.set('#3d4c60');
        sunbeamGroup.visible = false;
        dustMat.opacity = 0.45;
        headset.setSurge(0.85 * pulse);
        braunTv.tvLight.intensity = 0.9 * pulse;
        braunTv.screenMat.emissiveIntensity = 0.85;
        cornerLamp.lampLight.intensity = 0.2;
        devElectronics.scopeLight.intensity = 0.9 * pulse;
        phoneWave.update(elapsed, 0.95 * pulse, 5.4);
        streaksGroup.visible = true;
        streakMat.opacity = 0.52 * pulse;
        streaksGroup.rotation.x = elapsed * 1.4;
        break;
      }
      case 'worldlineB': {
        // Cool 6800K overcast Beta worldline shift
        scene.background = new THREE.Color('#1d2735');
        (scene.fog as THREE.Fog).color.set('#1d2735');
        scene.environmentIntensity = 0.26;
        hemi.color.set('#a8c8e8');
        hemi.groundColor.set('#313e52');
        hemi.intensity = 0.42;
        sunKey.color.set('#b4d2f2');
        sunKey.intensity = 1.85;
        windowAreaLight.color.set('#b8d6f6');
        windowAreaLight.intensity = 3.2;
        devFluorAreaLight.color.set('#cfe8ff');
        devFluorAreaLight.intensity = 2.6;
        loungeCeilingAreaLight.color.set('#ddeaff');
        loungeCeilingAreaLight.intensity = 1.4;
        loungeFill.color.set('#b8d4f0');
        loungeFill.intensity = 0.85;
        devOverhead.color.set('#cfe6ff');
        devOverhead.intensity = 1.25;
        devFluorMat.color.set('#d8efff');
        coolFill.color.set('#8cb8ed');
        coolFill.intensity = 0.62;
        crt.crtLight.intensity = 1.9;
        winGlowMat.color.set('#c4dceb');
        sunPoolMat.color.set('#b8d6f5');
        sunPoolMat.opacity = 0.26;
        sunPool.visible = true;
        pendantBulbMat.color.set('#ddeaff');
        sunbeamGroup.visible = false;
        dustMat.opacity = 0.32;
        braunTv.tvLight.intensity = 0.95;
        braunTv.screenMat.emissiveIntensity = 0.82;
        cornerLamp.lampLight.intensity = 0.62;
        devElectronics.scopeLight.intensity = 0.68;
        phoneWave.update(elapsed, 0.12, 1.1);
        break;
      }
      case 'raid': {
        // Shot 4A: Deep moonlit blue interior (6800K) + stark 5200K hallway fluorescent pouring through open genkan doorway
        scene.background = new THREE.Color('#090e18');
        (scene.fog as THREE.Fog).color.set('#090e18');
        scene.environmentIntensity = 0.15;
        hemi.color.set('#385a8f');
        hemi.groundColor.set('#0e131e');
        hemi.intensity = 0.13;
        sunKey.color.set('#5888d4');
        sunKey.intensity = 0.34;
        windowAreaLight.color.set('#3a62a0');
        windowAreaLight.intensity = 0.85;
        devFluorAreaLight.intensity = 0.0;
        loungeCeilingAreaLight.intensity = 0.0;
        loungeFill.color.set('#2c446e');
        loungeFill.intensity = 0.08;
        devOverhead.color.set('#446e92');
        devOverhead.intensity = 0.12;
        devFluorMat.color.set('#202b36');
        coolFill.color.set('#4c78c2');
        coolFill.intensity = 0.12;
        raidHallLight.intensity = 14.5 + Math.sin(elapsed * 7.5) * 0.35; // stark hallway fluorescent backlight buzz
        crt.crtLight.intensity = 1.05;
        winGlowMat.color.set('#1e3152');
        sunPoolMat.color.set('#5c90e0');
        sunPoolMat.opacity = 0.14;
        sunPool.visible = true;
        pendantBulbMat.color.set('#242933');
        sunbeamGroup.visible = false;
        dustMat.opacity = 0.34;
        deskPhone.screenLight.intensity = 0.22;
        braunTv.tvLight.intensity = 0.28;
        braunTv.screenMat.emissiveIntensity = 0.28;
        cornerLamp.lampLight.intensity = 0.06;
        devElectronics.scopeLight.intensity = 0.38;
        phoneWave.update(elapsed, 0.04, 0.4);
        break;
      }
    }
  };

  return { scene, update };
}
