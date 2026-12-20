// Scene 08 — Nocturnal Tokyo Subway Platform, Museum-Grade Antique Open-Heart Pocket Watch & SERN Back Alley IBN 5100.
// Completely redesigned glare-free antique silver & brushed brass skeleton pocket watch (Roman numeral ivory enamel chapter ring,
// 7 precision gears with crimson ruby jewel bearings, blued-steel spade hands, linked watch chain, zero milky glass fog),
// paired with real-life wet nocturnal Tokyo asphalt, soot-stained dark brick alley walls, scuffed platform tiles,
// and illuminated Tokyo Metro Akihabara station signage. Strictly zero characters.
import * as THREE from 'three';
import { inkOutline } from '../../kit/ink';
import { Builder, flatPaint, paintedMetal } from '../../kit/painted';
import { contactShadow, getBlobTex } from '../../kit/sky';
import {
  aiDarkBrickMat,
  aiHallwayTileMat,
  aiMetalMat,
  aiWetAsphaltMat,
  aiWoodMat,
} from '../aiMaterials';
import { buildIbn5100 } from '../propsLab';
import type { SubwayModeId } from '../scenes';
import {
  createPocketWatchDialTex,
  createSernEmblemTex,
  createSubwaySignTex,
  createTactilePavingTex,
  createTrainDestTex,
} from '../textures';

export interface InteractiveSubwaySet {
  scene: THREE.Scene;
  update: (mode: SubwayModeId, elapsed: number) => void;
}

export function createSubwaySet(envMap: THREE.Texture | null): InteractiveSubwaySet {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090d14');
  scene.fog = new THREE.Fog('#0b1019', 11.5, 36);
  if (envMap) {
    scene.environment = envMap;
    scene.environmentIntensity = 0.22; // dark nocturnal PMREM so wet asphalt & tiles never reflect white studio walls
  }

  const b = new Builder();
  // Real-life photographic PBR materials for subway platform & SERN alley!
  const platformTile = aiHallwayTileMat(2.8, 14.0, '#7c8692');
  const tunnelDark = flatPaint('#1c222b', 0.88);
  const columnTile = aiHallwayTileMat(1.2, 3.0, '#96a2a8');
  const metroGreen = flatPaint('#1e7858', 0.42);
  const steelMat = aiMetalMat(1, 1, '#788492', 0.36, 0.76);
  const benchStone = aiMetalMat(1.5, 1.0, '#2a303a', 0.46, 0.24);
  const brickWall = aiDarkBrickMat(3.4, 2.2, '#d0c6be');
  const wetAsphalt = aiWetAsphaltMat(4.6, 9.6, '#767e8a');
  wetAsphalt.normalScale.set(1.25, 1.25);

  // --- 1. Tokyo Subway Platform Architecture (x: -3.2..+2.6, z: -18..+12) ---
  b.box(5.8, 0.8, 30.0, platformTile, -0.3, -0.4, -3.0, 0.02); // real-life tiled platform deck
  b.box(5.8, 0.24, 30.0, tunnelDark, -0.3, 3.65, -3.0, 0.02); // low subway ceiling slab
  // Recessed train track bed & rails (x: +2.6..+7.2, y = -1.1)
  b.box(5.4, 0.2, 34.0, flatPaint('#181c22', 0.94), 5.2, -1.15, -3.0, 0.02);
  b.box(0.24, 5.2, 34.0, brickWall, 7.8, 1.4, -3.0, 0.02); // textured dark tunnel wall
  for (const rx of [3.55, 5.25]) {
    b.box(0.08, 0.12, 34.0, steelMat, rx, -1.0, -3.0, 0.01);
  }
  // Tiled station columns with Tokyo Metro green stripe, overhead fluorescent housings & ceiling conduit
  for (let cz = -12; cz <= 8; cz += 5.0) {
    b.box(0.56, 3.6, 0.56, columnTile, -1.55, 1.8, cz, 0.02);
    b.box(0.59, 0.32, 0.59, metroGreen, -1.55, 2.15, cz, 0.01);
    b.box(0.26, 0.08, 1.65, steelMat, 0.45, 3.5, cz, 0.01);
  }
  b.cyl(0.032, 28.0, steelMat, -2.85, 3.32, -3.0, [Math.PI / 2, 0, 0], 10);
  // Platform trash/recycling bin & safety mirror post so platform feels genuinely inhabited
  b.box(0.68, 0.88, 0.42, steelMat, -2.65, 0.44, -4.4, 0.014);
  b.box(0.62, 0.12, 0.38, metroGreen, -2.65, 0.88, -4.4, 0.008);
  b.box(0.24, 0.72, 0.24, flatPaint('#9c2220', 0.46), -2.95, 1.15, 2.5, 0.01); // station fire alarm box
  // Separating subway-to-alley concrete wall (x = -3.35)
  b.box(0.32, 4.2, 26.0, tunnelDark, -3.35, 2.1, -3.0, 0.02);
  // Granite platform bench pedestal supporting the Hero Silver Pocket Watch (x = 0.0, y = 0..0.78, z = 0.12)
  b.box(1.55, 0.12, 0.68, benchStone, 0.0, 0.72, 0.12, 0.016);
  b.box(0.18, 0.68, 0.52, steelMat, -0.58, 0.34, 0.12, 0.01);
  b.box(0.18, 0.68, 0.52, steelMat, 0.58, 0.34, 0.12, 0.01);
  // Deep charcoal velvet watch pad resting on bench
  b.box(0.72, 0.042, 0.48, flatPaint('#12151d', 0.94), 0.0, 0.796, 0.12, 0.012);

  // --- 2. Adjacent Wet Dark-Brick Back Alley & Wooden Crate for 1975 IBN 5100 (x: -10.0..-3.6, Shot 3B) ---
  b.box(6.6, 0.2, 16.0, wetAsphalt, -6.8, -0.1, -1.2, 0.01); // real-life wet nocturnal Tokyo tarmac!
  b.box(6.6, 4.6, 0.24, brickWall, -6.8, 2.3, -4.4, 0.02); // real-life dark soot-stained rear brick wall
  b.box(0.24, 4.6, 16.0, brickWall, -9.9, 2.3, -1.2, 0.02);
  b.box(0.24, 4.6, 16.0, brickWall, -3.62, 2.3, -1.2, 0.02);
  // Overhead alley utility pipes, steel shutter door & cold 5800K streetlight pole
  b.cyl(0.05, 14.0, steelMat, -9.6, 3.1, -1.2, [Math.PI / 2, 0, 0], 10);
  b.cyl(0.036, 14.0, steelMat, -9.6, 2.86, -1.2, [Math.PI / 2, 0, 0], 8);
  b.cyl(0.06, 4.4, steelMat, -4.55, 2.2, -3.6, [0, 0, 0], 12);
  b.box(1.85, 0.08, 0.08, steelMat, -5.45, 4.32, -3.6, 0.01);
  b.box(0.42, 0.12, 0.22, flatPaint('#d6e6f5', 0.3), -6.38, 4.26, -3.6, 0.01);
  // Corrugated steel alley service door on left brick wall
  b.box(0.08, 2.15, 1.32, aiMetalMat(1, 2, '#49525e', 0.56, 0.62), -9.74, 1.08, -1.6, 0.01);
  // Weathered wooden shipping crate isolating the 1975 IBN 5100 + stacked alley crates & utility clutter
  b.box(0.94, 0.62, 0.8, aiWoodMat(1.6, 1.4, '#705136', 0.86, 0.028), -6.65, 0.31, -1.2, 0.014);
  b.box(0.68, 0.44, 0.56, aiWoodMat(1.2, 1.0, '#4a3a2d', 0.9), -8.35, 0.22, -2.55, 0.012);
  b.box(0.54, 0.38, 0.48, aiWoodMat(1.2, 1.0, '#5a4738', 0.9), -8.3, 0.62, -2.52, 0.01);
  b.box(0.44, 0.34, 0.44, flatPaint('#2c445c', 0.72), -8.15, 0.17, -0.45, 0.01); // blue Japanese plastic milk crate
  // Wall-mounted weathered AC outdoor unit & vertical drain pipe on right alley wall
  b.box(0.42, 0.56, 0.78, aiMetalMat(1, 1, '#585f68', 0.62, 0.48), -3.92, 1.85, -2.4, 0.015);
  b.cyl(0.055, 4.4, steelMat, -3.76, 2.2, -3.9, [0, 0, 0], 10);
  // Cast-iron storm drain grate on wet alley tarmac
  b.box(0.64, 0.02, 0.44, steelMat, -5.25, 0.01, -0.35, 0.004);

  scene.add(b.done(true));

  // Yellow tactile safety line along Tokyo subway platform edge
  const tactileStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 29.0),
    new THREE.MeshStandardMaterial({ map: createTactilePavingTex(), roughness: 0.58 })
  );
  tactileStrip.rotation.x = -Math.PI / 2;
  tactileStrip.position.set(2.15, 0.008, -3.0);
  tactileStrip.userData.noInk = true;
  scene.add(tactileStrip);

  // Illuminated Hanging Tokyo Metro Akihabara Station Sign (秋葉原 AKIHABARA H-16)
  const subSignTex = createSubwaySignTex();
  const subSignBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.44, 0.12),
    new THREE.MeshStandardMaterial({ color: '#1b2028', roughness: 0.45, metalness: 0.5 })
  );
  subSignBox.position.set(0.38, 2.86, -4.5);
  const subSignFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.64, 0.38),
    new THREE.MeshStandardMaterial({
      map: subSignTex,
      emissive: '#ffffff',
      emissiveMap: subSignTex,
      emissiveIntensity: 0.72,
      roughness: 0.3,
    })
  );
  subSignFace.position.set(0.38, 2.86, -4.435);
  subSignFace.userData.noInk = true;
  scene.add(subSignBox, subSignFace);

  // Glowing 5400K green-tinted ceiling fluorescent tube strips (tube #2 flickers!)
  const fluorMats: THREE.MeshBasicMaterial[] = [];
  for (let cz = -12; cz <= 8; cz += 5.0) {
    const fm = new THREE.MeshBasicMaterial({ color: '#c4ffe0' });
    fluorMats.push(fm);
    const tube = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 1.52), fm);
    tube.position.set(0.45, 3.44, cz);
    tube.userData.noInk = true;
    scene.add(tube);
  }

  // --- 3. 1975 Beige IBN 5100 on Alley Crate + Ghostly Projected 'SERN' Wall Emblem ---
  const ibn5100 = buildIbn5100();
  ibn5100.scale.setScalar(1.22);
  ibn5100.position.set(-6.65, 0.62, -1.2);
  ibn5100.rotation.y = 0.22;
  scene.add(ibn5100);

  const sernDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 1.7),
    new THREE.MeshBasicMaterial({
      map: createSernEmblemTex(),
      transparent: true,
      opacity: 0.74,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sernDecal.position.set(-6.65, 2.08, -4.24);
  sernDecal.userData.noInk = true;
  scene.add(sernDecal);

  // --- 4. Detailed Realistic 3-Car Tokyo Metro Stainless-Steel Commuter Train (Zero Plain Boxes!) ---
  const trainGroup = new THREE.Group();
  trainGroup.position.set(4.4, 0.42, -9.8);
  const tb = new Builder();
  const trainStainless = aiMetalMat(3, 1, '#dce4ee', 0.3, 0.54);
  const trainRibMat = aiMetalMat(4, 1, '#a6b2c0', 0.38, 0.56);
  const trainRoofMat = aiMetalMat(2, 2, '#6f7986', 0.6, 0.42);
  const trainDarkSteel = aiMetalMat(1, 1, '#262d38', 0.52, 0.54);
  const trainStripeGreen = flatPaint('#1e9c6e', 0.34);
  const trainStripeAccent = flatPaint('#ecf4fa', 0.3);
  const trainDoorRubber = flatPaint('#141820', 0.88);
  const trainCabinWall = flatPaint('#d4e4dc', 0.65);
  const trainLitCeiling = new THREE.MeshBasicMaterial({ color: '#e6fff2' });
  const trainWindowGlass = new THREE.MeshPhysicalMaterial({
    color: '#2c4c58',
    emissive: '#88d4be',
    emissiveIntensity: 0.64,
    roughness: 0.16,
    metalness: 0.2,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.78,
  });
  const cabWindshieldMat = new THREE.MeshPhysicalMaterial({
    color: '#142030',
    emissive: '#1e3446',
    emissiveIntensity: 0.32,
    roughness: 0.12,
    metalness: 0.28,
    clearcoat: 0.94,
  });

  const CAR_LEN = 11.4;
  const CAR_GAP = 12.1;
  for (let car = 0; car < 3; car++) {
    const cz = -car * CAR_GAP;
    // Lower skirt chassis & corrugated brushed stainless car shell
    tb.box(2.74, 0.34, CAR_LEN, trainDarkSteel, 0, -1.24, cz, 0.04); // underframe equipment skirt
    tb.box(2.8, 0.94, CAR_LEN, trainStainless, 0, -0.62, cz, 0.05); // lower side stainless body
    tb.box(2.8, 0.48, CAR_LEN, trainStainless, 0, 1.16, cz, 0.06); // upper header frieze
    tb.box(2.58, 0.26, CAR_LEN - 0.18, trainRoofMat, 0, 1.48, cz, 0.12); // rounded roof crown
    // Closed stainless front & rear car end bulkheads so interior cabin never pokes through gaps!
    tb.box(2.76, 2.38, 0.18, trainStainless, 0, 0.14, cz + CAR_LEN * 0.5 - 0.09, 0.03);
    tb.box(2.76, 2.38, 0.18, trainStainless, 0, 0.14, cz - CAR_LEN * 0.5 + 0.09, 0.03);
    // Interior hollow saloon cavity behind windows (lit warm-white commuter ceiling + rear cabin wall)
    tb.box(2.38, 1.06, CAR_LEN - 0.52, trainCabinWall, 0, 0.38, cz, 0.02);
    tb.box(2.26, 0.06, CAR_LEN - 0.65, trainLitCeiling, 0, 0.94, cz, 0.01);
    // Horizontal corrugated stainless beading ribs & emerald-green Tokyo Metro livery stripe
    for (const ry of [-0.94, -0.82, -0.26]) {
      tb.box(2.84, 0.032, CAR_LEN + 0.02, trainRibMat, 0, ry, cz, 0.008);
    }
    tb.box(2.84, 0.22, CAR_LEN + 0.02, trainStripeGreen, 0, -0.54, cz, 0.015);
    tb.box(2.85, 0.05, CAR_LEN + 0.02, trainStripeAccent, 0, -0.39, cz, 0.01);
    tb.box(2.84, 0.1, CAR_LEN + 0.02, trainStripeGreen, 0, 1.24, cz, 0.012); // upper green roofline band

    // Structural pillars between windows & 4 pairs of recessed double sliding stainless commuter doors per side!
    const doorZs = [-4.15, -1.38, 1.38, 4.15];
    for (const dz of doorZs) {
      for (const sx of [-1, 1]) {
        const dx = sx * 1.38;
        // Door recessed steel jamb & two stainless door leaves
        tb.box(0.08, 1.98, 1.32, trainRibMat, dx, -0.02, cz + dz, 0.01);
        tb.box(0.06, 1.92, 0.61, trainStainless, dx + sx * 0.015, -0.02, cz + dz - 0.315, 0.012);
        tb.box(0.06, 1.92, 0.61, trainStainless, dx + sx * 0.015, -0.02, cz + dz + 0.315, 0.012);
        // Vertical black EPDM center door seal rubber gasket
        tb.box(0.072, 1.92, 0.038, trainDoorRubber, dx + sx * 0.018, -0.02, cz + dz, 0.005);
        // Narrow tall door leaf windows
        tb.box(0.076, 0.78, 0.38, trainWindowGlass, dx + sx * 0.018, 0.38, cz + dz - 0.32, 0.015);
        tb.box(0.076, 0.78, 0.38, trainWindowGlass, dx + sx * 0.018, 0.38, cz + dz + 0.32, 0.015);
      }
    }

    // 3 Wide Tinted/Lit Passenger Saloon Window Bays Between Doors + Hanging Interior Straphangers!
    const winZs = [-2.76, 0.0, 2.76];
    for (const wz of winZs) {
      for (const sx of [-1, 1]) {
        const wx = sx * 1.4;
        // Window perimeter frame & central vertical mullion
        tb.box(0.06, 1.06, 1.42, trainDarkSteel, wx, 0.4, cz + wz, 0.012);
        tb.box(0.07, 0.94, 0.04, trainRibMat, wx, 0.4, cz + wz, 0.008);
      }
      // Interior commuter handrail bar + 3 hanging white straphanger loops visible through windows!
      tb.cyl(0.016, 1.25, trainRibMat, -0.78, 0.84, cz + wz, [Math.PI / 2, 0, 0], 8);
      for (const sz of [-0.36, 0.0, 0.36]) {
        tb.box(0.025, 0.14, 0.025, trainStripeAccent, -0.78, 0.74, cz + wz + sz, 0.005);
      }
    }

    // Rooftop Twin Low-Profile Brushed-Steel HVAC Condenser Pods + Ventilation Louvers
    for (const hz of [-2.85, 2.85]) {
      tb.box(1.56, 0.28, 3.15, trainStainless, 0, 1.66, cz + hz, 0.06);
      tb.box(1.38, 0.05, 2.65, trainDarkSteel, 0, 1.81, cz + hz, 0.015);
    }

    // Front & Rear Dark-Steel Bogie Wheel Trucks with Twin Wheelsets & Suspension Beams
    for (const bz of [-3.65, 3.65]) {
      tb.box(2.18, 0.32, 2.15, trainDarkSteel, 0, -1.38, cz + bz, 0.03);
      for (const az of [-0.68, 0.68]) {
        tb.cyl(0.32, 2.28, trainRibMat, 0, -1.46, cz + bz + az, [0, 0, Math.PI / 2], 14);
      }
    }

    // Inter-Car Accordion Rubber Gangway Bellows between cars
    if (car < 2) {
      const gz = cz - CAR_LEN * 0.5 - 0.35;
      tb.box(1.58, 2.24, 0.76, trainDoorRubber, 0, -0.04, gz, 0.04);
      for (const rz of [-0.22, 0.0, 0.22]) {
        tb.box(1.66, 2.3, 0.08, trainDarkSteel, 0, -0.04, gz + rz, 0.02);
      }
    }
  }

  // Lead Cab Detailed Front Nose Face (z = +5.7): Dark FRP Mask, Panoramic Windshield, Wiper, Coupler & Cowcatcher!
  const NOSE_Z = CAR_LEN * 0.5;
  tb.box(2.74, 2.66, 0.22, trainDarkSteel, 0, 0.04, NOSE_Z + 0.08, 0.06); // recessed matte FRP cab mask
  tb.box(2.54, 1.06, 0.14, cabWindshieldMat, 0, 0.42, NOSE_Z + 0.18, 0.04); // wrap-around tinted cab windshield
  tb.box(0.05, 1.08, 0.16, trainDarkSteel, -0.28, 0.42, NOSE_Z + 0.2, 0.008); // emergency front escape door mullion
  tb.box(0.05, 1.08, 0.16, trainDarkSteel, 0.44, 0.42, NOSE_Z + 0.2, 0.008);
  // Windshield wiper arm
  tb.box(0.03, 0.48, 0.03, trainRibMat, -0.68, 0.18, NOSE_Z + 0.27, 0.005, [0, 0, -0.45]);
  // Emerald-green nose livery band + brushed stainless bumper beam
  tb.box(2.78, 0.24, 0.2, trainStripeGreen, 0, -0.54, NOSE_Z + 0.14, 0.02);
  tb.box(2.78, 0.05, 0.22, trainStripeAccent, 0, -0.39, NOSE_Z + 0.15, 0.01);
  // Lower angled cowcatcher skirt & heavy Scharfenberg steel coupler assembly
  tb.box(2.58, 0.42, 0.28, trainDarkSteel, 0, -1.16, NOSE_Z + 0.16, 0.05);
  tb.box(0.46, 0.28, 0.48, trainRibMat, 0, -0.96, NOSE_Z + 0.34, 0.03);
  tb.cyl(0.09, 0.22, trainDarkSteel, 0, -0.96, NOSE_Z + 0.58, [Math.PI / 2, 0, 0], 10);
  // Recessed dual headlight / taillight bezel pods on front nose
  for (const hx of [-0.94, 0.94]) {
    tb.box(0.48, 0.22, 0.12, trainRibMat, hx, -0.22, NOSE_Z + 0.2, 0.02);
  }
  // Rooftop cab radio antenna fin
  tb.box(0.06, 0.34, 0.42, trainRibMat, 0.48, 1.78, NOSE_Z - 1.15, 0.01);

  trainGroup.add(tb.done(true));

  // Translucent illuminated saloon window panes layered cleanly over all 3 cars
  for (let car = 0; car < 3; car++) {
    const cz = -car * CAR_GAP;
    for (const wz of [-2.76, 0.0, 2.76]) {
      for (const sx of [-1, 1]) {
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.92), trainWindowGlass);
        pane.position.set(sx * 1.435, 0.4, cz + wz);
        pane.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        pane.userData.noInk = true;
        trainGroup.add(pane);
      }
    }
  }

  // Glowing Front LED Destination Headboard Sign ("秋葉原 AKIHABARA")
  const destTex = createTrainDestTex('秋葉原', 'AKIHABARA', '#ffaa38');
  const destFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.22, 0.24),
    new THREE.MeshStandardMaterial({
      map: destTex,
      emissive: '#ffffff',
      emissiveMap: destTex,
      emissiveIntensity: 0.92,
      roughness: 0.22,
    })
  );
  destFace.position.set(0.0, 1.15, NOSE_Z + 0.22);
  destFace.userData.noInk = true;
  trainGroup.add(destFace);

  // Dual Warm 4500K Halogen Headlights + Red Marker Taillights + Soft Volumetric Headlight Cones
  const hlLensMat = new THREE.MeshBasicMaterial({ color: '#fff4d4' });
  const tailLensMat = new THREE.MeshBasicMaterial({ color: '#ff2820' });
  // Soft feathered atmospheric train headlight cones (smooth Fresnel + axial fade, ZERO hard opaque wedge!)
  const coneMat = new THREE.ShaderMaterial({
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
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        float edge = pow(abs(dot(normalize(vNormalW), normalize(vViewDir))), 2.1);
        // Smooth fade from lamp tip (vUv.y = 1.0) down along the beam to 0.0 at open base (vUv.y = 0.0)
        float axial = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
        float alpha = edge * axial * 0.11;
        gl_FragColor = vec4(vec3(1.0, 0.91, 0.72), alpha);
      }
    `,
  });
  for (const hx of [-0.94, 0.94]) {
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), hlLensMat);
    lens.position.set(hx + (hx < 0 ? 0.08 : -0.08), -0.22, NOSE_Z + 0.27);
    lens.userData.noInk = true;
    trainGroup.add(lens);

    const tail = new THREE.Mesh(new THREE.CircleGeometry(0.052, 12), tailLensMat);
    tail.position.set(hx + (hx < 0 ? -0.1 : 0.1), -0.22, NOSE_Z + 0.27);
    tail.userData.noInk = true;
    trainGroup.add(tail);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 7.6, 24, 1, true), coneMat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(hx, -0.22, NOSE_Z + 4.05);
    cone.userData.noInk = true;
    trainGroup.add(cone);
  }
  const trainHeadlight = new THREE.PointLight('#ffedc4', 5.2, 18.0, 1.4);
  trainHeadlight.position.set(-0.6, 0.18, NOSE_Z + 1.4);
  trainGroup.add(trainHeadlight);
  scene.add(trainGroup);

  // --- 5. REDESIGNED HERO MACRO PROP: Museum-Grade Antique Silver & Brass Skeleton Pocket Watch (ZERO Glare / ZERO Fog!) ---
  const watchGroup = new THREE.Group();
  watchGroup.position.set(0.0, 1.04, 0.12);
  watchGroup.rotation.set(-0.28, 0.06, -0.03);

  // Satin antique brushed silver (sculpted nocturnal metallic sheen without mirror glare)
  const antiqueSilver = aiMetalMat(1, 1, '#bcc8d6', 0.42, 0.72);
  const darkSilverTrim = aiMetalMat(1, 1, '#8492a4', 0.46, 0.68);
  const movementSteel = aiMetalMat(1, 1, '#2c3440', 0.52, 0.65);
  const watchBrass = paintedMetal('#d4a243', { rough: 0.34, metal: 0.84 });
  const copperGear = paintedMetal('#b86e38', { rough: 0.36, metal: 0.82 });
  const rubyJewelMat = new THREE.MeshStandardMaterial({
    color: '#c9163c',
    emissive: '#580618',
    emissiveIntensity: 0.45,
    roughness: 0.16,
    metalness: 0.15,
  });
  const darkCavityMat = flatPaint('#0e121a', 0.72, 0.18);

  // Double-stepped antique pocket watch outer case, knurled bezel ring & fine satin-silver edge chamfer for rim separation
  const outerBezel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 20, 56), antiqueSilver);
  const outerRimEdge = new THREE.Mesh(
    new THREE.TorusGeometry(0.264, 0.0048, 12, 64),
    paintedMetal('#dce8f5', { rough: 0.22, metal: 0.92 })
  );
  outerRimEdge.position.z = 0.002;
  const innerBezel = new THREE.Mesh(new THREE.TorusGeometry(0.214, 0.011, 14, 48), darkSilverTrim);
  innerBezel.position.z = 0.014;
  const caseBack = new THREE.Mesh(new THREE.CylinderGeometry(0.244, 0.238, 0.048, 48), antiqueSilver);
  caseBack.rotation.x = Math.PI / 2;
  caseBack.position.z = -0.022;
  const cavityFloor = new THREE.Mesh(new THREE.CircleGeometry(0.212, 48), darkCavityMat);
  cavityFloor.position.z = 0.002;
  cavityFloor.userData.noInk = true;

  // Sculpted watch movement bridge plates inside the skeleton cavity (with tiny micro-screws!)
  const bridge1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.036, 0.006), movementSteel);
  bridge1.position.set(0.0, -0.02, 0.006);
  bridge1.rotation.z = 0.36;
  const bridge2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.006), movementSteel);
  bridge2.position.set(-0.02, 0.055, 0.006);
  bridge2.rotation.z = -0.52;

  // Knurled winding crown stem & oval suspension bow at 12 o'clock
  const stemNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.044, 16), antiqueSilver);
  stemNeck.position.set(0, 0.272, 0);
  const crownKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.032, 0.028, 20), darkSilverTrim);
  crownKnob.position.set(0, 0.305, 0);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.009, 12, 28), antiqueSilver);
  bow.position.set(0, 0.348, 0);
  bow.scale.set(1.12, 0.92, 1);

  // Hinged Open Antique Silver Cover Lid angled gracefully upward (engine-turned inner ring detail!)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.242, -0.018);
  lidPivot.rotation.x = -1.24;
  const lidDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.236, 0.236, 0.014, 44), antiqueSilver);
  lidDisk.rotation.x = Math.PI / 2;
  lidDisk.position.set(0, 0.238, 0);
  const lidOuterRim = new THREE.Mesh(new THREE.TorusGeometry(0.236, 0.013, 12, 44), darkSilverTrim);
  lidOuterRim.position.set(0, 0.238, 0.006);
  const lidInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.004, 8, 36), watchBrass);
  lidInnerRing.position.set(0, 0.238, 0.009);
  lidPivot.add(lidDisk, lidOuterRim, lidInnerRing);

  // Crisp Antique Ivory-Enamel Roman Numeral Chapter Ring framing the open-heart clockwork cavity!
  const dialTex = createPocketWatchDialTex();
  const chapterRing = new THREE.Mesh(
    new THREE.RingGeometry(0.136, 0.212, 56),
    new THREE.MeshStandardMaterial({
      map: dialTex,
      roughness: 0.42,
      metalness: 0.04,
      transparent: true,
      alphaTest: 0.15,
    })
  );
  chapterRing.position.z = 0.02;
  chapterRing.userData.noInk = true;

  // Fine brass inner chapter ring lip separating enamel dial from open skeleton heart
  const skeletonLip = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.0045, 10, 44), watchBrass);
  skeletonLip.position.z = 0.021;

  watchGroup.add(
    outerBezel,
    outerRimEdge,
    innerBezel,
    caseBack,
    cavityFloor,
    bridge1,
    bridge2,
    stemNeck,
    crownKnob,
    bow,
    lidPivot,
    chapterRing,
    skeletonLip
  );

  // Precision-cut 3D Exposed Brass & Rose-Copper Clockwork Gears with Crimson Ruby Jewel Bearings!
  const buildGear = (r: number, teeth: number, mat: THREE.Material, hasRuby = true) => {
    const g = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, r * 0.13, 10, 24), mat);
    const center = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.26, r * 0.26, 0.012, 14), mat);
    center.rotation.x = Math.PI / 2;
    g.add(rim, center);
    if (hasRuby) {
      const ruby = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.13, r * 0.13, 0.015, 12), rubyJewelMat);
      ruby.rotation.x = Math.PI / 2;
      g.add(ruby);
    }
    for (let s = 0; s < 5; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(r * 1.48, r * 0.095, 0.006), mat);
      sp.rotation.z = (s / 5) * Math.PI;
      g.add(sp);
    }
    for (let t = 0; t < teeth; t++) {
      const a = (t / teeth) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(r * 0.14, r * 0.24, 0.008), mat);
      tooth.position.set(Math.sin(a) * r, Math.cos(a) * r, 0);
      tooth.rotation.z = -a;
      g.add(tooth);
    }
    return g;
  };

  const gearSpecs: { x: number; y: number; z: number; r: number; teeth: number; ratio: number; mat: THREE.Material }[] = [
    { x: 0.0, y: 0.0, z: 0.013, r: 0.062, teeth: 16, ratio: 1.0, mat: watchBrass },
    { x: 0.078, y: 0.036, z: 0.011, r: 0.044, teeth: 12, ratio: -1.45, mat: copperGear },
    { x: -0.074, y: 0.042, z: 0.011, r: 0.048, teeth: 13, ratio: -1.25, mat: watchBrass },
    { x: -0.056, y: -0.068, z: 0.013, r: 0.042, teeth: 11, ratio: 1.65, mat: copperGear },
    { x: 0.062, y: -0.064, z: 0.013, r: 0.046, teeth: 12, ratio: 1.4, mat: watchBrass },
    { x: 0.0, y: 0.094, z: 0.014, r: 0.034, teeth: 10, ratio: 2.3, mat: copperGear },
    { x: -0.01, y: -0.098, z: 0.012, r: 0.028, teeth: 9, ratio: -2.6, mat: watchBrass },
  ];
  const gears: { mesh: THREE.Group; ratio: number }[] = [];
  for (const gs of gearSpecs) {
    const gm = buildGear(gs.r, gs.teeth, gs.mat, true);
    gm.position.set(gs.x, gs.y, gs.z);
    watchGroup.add(gm);
    gears.push({ mesh: gm, ratio: gs.ratio });
  }

  // Ornate Blued-Steel Cathedral Pocket Watch Hands + Fine Crimson Sweep Seconds Hand (NO hazy crystal over top!)
  const blueSteel = paintedMetal('#2c5fa4', { rough: 0.24, metal: 0.88 });
  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.026;
  const hourShaft = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.112, 0.004), blueSteel);
  hourShaft.position.y = 0.044;
  const hourSpade = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0035, 8, 16), blueSteel);
  hourSpade.position.y = 0.072;
  hourPivot.add(hourShaft, hourSpade);
  hourPivot.rotation.z = 2.62; // ~7 o'clock

  const minPivot = new THREE.Group();
  minPivot.position.z = 0.031;
  const minShaft = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.168, 0.004), blueSteel);
  minShaft.position.y = 0.072;
  const minSpade = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.003, 8, 16), blueSteel);
  minSpade.position.y = 0.118;
  minPivot.add(minShaft, minSpade);

  const secPivot = new THREE.Group();
  secPivot.position.z = 0.036;
  const secHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.0035, 0.184, 0.003),
    new THREE.MeshStandardMaterial({ color: '#d8382c', roughness: 0.35, metalness: 0.4 })
  );
  secHand.position.y = 0.074;
  secPivot.add(secHand);

  const watchPin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 14), watchBrass);
  watchPin.rotation.x = Math.PI / 2;
  watchPin.position.z = 0.037;
  const pinRuby = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.022, 12), rubyJewelMat);
  pinRuby.rotation.x = Math.PI / 2;
  pinRuby.position.z = 0.038;

  // Subtle domed clear-glass mineral watch crystal (zero haze over dial + delicate curved diagonal sheen & edge Fresnel!)
  const crystalMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec2 vLocalXY;
      void main() {
        vLocalXY = position.xy / 0.214;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec2 vLocalXY;
      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float r = length(vLocalXY);

        // Delicate perimeter crystal rim Fresnel + curved upper-left diagonal glass reflection sweep
        float fresnel = pow(1.0 - ndv, 3.2) * smoothstep(0.45, 0.98, r);
        float diagCoord = vLocalXY.x * 0.68 - vLocalXY.y * 0.73;
        float sheenBand = exp(-pow((diagCoord + 0.28) * 5.8, 2.0)) * smoothstep(-0.35, 0.55, vLocalXY.y) * 0.14;
        float fineArc = exp(-pow((r - 0.86) * 14.0, 2.0)) * smoothstep(0.0, 0.75, -vLocalXY.x + vLocalXY.y) * 0.24;

        vec3 L = normalize(vec3(-0.62, 0.68, 0.52));
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 84.0) * 0.42;

        vec3 glassCol = vec3(0.80, 0.90, 1.0);
        float alpha = clamp(0.018 + fresnel * 0.34 + sheenBand + fineArc + spec, 0.0, 0.48);
        gl_FragColor = vec4(glassCol, alpha);
      }
    `,
  });
  // Shallow dome spanning full 0.214m dial aperture, cleanly clearing hands & center ruby pin (z = 0.038..0.049)
  const crystalGeo = new THREE.SphereGeometry(0.214, 44, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  crystalGeo.rotateX(Math.PI / 2);
  crystalGeo.scale(1, 1, 0.12);
  const watchCrystal = new THREE.Mesh(crystalGeo, crystalMat);
  watchCrystal.position.z = 0.028;
  watchCrystal.renderOrder = 6;
  watchCrystal.userData.noInk = true;

  watchGroup.add(hourPivot, minPivot, secPivot, watchPin, pinRuby, watchCrystal);
  scene.add(watchGroup);

  // Delicate Linked Antique Silver Pocket Watch Chain Draped Across the Dark Velvet Cradle & Bench!
  const chainPts = [
    new THREE.Vector3(0.02, 1.35, 0.04),
    new THREE.Vector3(0.18, 1.12, 0.04),
    new THREE.Vector3(0.28, 0.84, 0.08),
    new THREE.Vector3(0.42, 0.81, 0.18),
    new THREE.Vector3(0.56, 0.79, 0.24),
    new THREE.Vector3(0.68, 0.79, 0.12),
  ];
  const chainCurve = new THREE.CatmullRomCurve3(chainPts);
  const linkGeo = new THREE.TorusGeometry(0.014, 0.0035, 8, 14);
  for (let i = 0; i < 34; i++) {
    const t = i / 33;
    const pos = chainCurve.getPoint(t);
    const tan = chainCurve.getTangent(t);
    const link = new THREE.Mesh(linkGeo, antiqueSilver);
    link.position.copy(pos);
    link.lookAt(pos.clone().add(tan));
    if (i % 2 === 1) link.rotateZ(Math.PI / 2);
    scene.add(link);
  }

  // Subtle city night bokeh sprites far down the dark tunnel
  const bokehMat = new THREE.PointsMaterial({
    color: '#9ec8ff',
    size: 0.35,
    map: getBlobTex(),
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const bPos = new Float32Array(28 * 3);
  for (let i = 0; i < 28; i++) {
    bPos[i * 3] = -2.5 + ((i * 0.37) % 1) * 9.5;
    bPos[i * 3 + 1] = 0.4 + ((i * 0.23) % 1) * 2.8;
    bPos[i * 3 + 2] = -14.5 - (i % 5) * 2.4;
  }
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  const bokeh = new THREE.Points(bGeo, bokehMat);
  bokeh.userData.noInk = true;
  scene.add(bokeh);

  contactShadow(scene, 0, 0.784, 0.12, 0.34, 0.28, 0.56);
  contactShadow(scene, -6.65, 0.008, -1.2, 0.74, 0.64, 0.58);

  inkOutline(scene, { width: 0.006, min: 0.8, max: 1.8 });

  // --- 6. Calibrated Nocturnal Motivated Lighting (Zero Watch Glare & Balanced Platform Visibility!) ---
  const hemi = new THREE.HemisphereLight('#4c6684', '#131822', 0.38);
  scene.add(hemi);

  const fluorLight0 = new THREE.PointLight('#a8ffd4', 2.4, 11.5, 1.4);
  fluorLight0.position.set(0.45, 3.25, 3.4);
  const fluorLight1 = new THREE.PointLight('#a8ffd4', 2.4, 12.0, 1.45);
  fluorLight1.position.set(0.45, 3.25, -1.6);
  const fluorLight2 = new THREE.PointLight('#a8ffd4', 2.4, 13.0, 1.45);
  fluorLight2.position.set(0.45, 3.25, -7.8);
  const trackLight1 = new THREE.PointLight('#cce8ff', 3.4, 15.0, 1.35);
  trackLight1.position.set(2.35, 3.15, -1.5);
  const trackLight2 = new THREE.PointLight('#cce8ff', 3.2, 16.0, 1.35);
  trackLight2.position.set(2.35, 3.15, -9.5);
  scene.add(fluorLight0, fluorLight1, fluorLight2, trackLight1, trackLight2);

  // Soft raking side key + cool rim fill + subtle warm gear fill so silver bezel & brass gears show sculpted relief!
  const watchKeyLight = new THREE.SpotLight('#d8ecff', 2.35, 4.5, Math.PI * 0.32, 0.7, 1.4);
  watchKeyLight.position.set(-1.12, 1.62, 0.92);
  watchKeyLight.target.position.set(0.0, 1.04, 0.12);
  scene.add(watchKeyLight, watchKeyLight.target);

  const watchRimFill = new THREE.PointLight('#cfe4ff', 0.95, 2.8, 1.5);
  watchRimFill.position.set(0.46, 1.54, 0.82);
  scene.add(watchRimFill);

  const watchWarmFill = new THREE.PointLight('#ffd69c', 0.85, 2.4, 1.6);
  watchWarmFill.position.set(0.55, 1.24, 0.68);
  scene.add(watchWarmFill);

  // Soft cool metallic back-rim lights separating the dark outer watch casing & hinged lid cleanly from the station shadow
  const watchBackRimL = new THREE.PointLight('#b8ddff', 1.95, 2.6, 1.45);
  watchBackRimL.position.set(-0.36, 1.38, -0.18);
  const watchBackRimR = new THREE.PointLight('#9ec8fa', 1.45, 2.4, 1.5);
  watchBackRimR.position.set(0.40, 1.18, -0.16);
  const watchLowerRim = new THREE.PointLight('#96c2f5', 1.0, 2.2, 1.6);
  watchLowerRim.position.set(-0.28, 0.78, -0.08);
  scene.add(watchBackRimL, watchBackRimR, watchLowerRim);

  const flashLight = new THREE.DirectionalLight('#eef8ff', 0.0);
  flashLight.position.set(4.5, 1.8, 3.2);
  scene.add(flashLight);

  // Cold 5800K overhead streetlight isolating the 1975 IBN 5100 on wet dark asphalt & brick alley
  const alleySpot = new THREE.SpotLight('#cfe6ff', 10.5, 11.0, Math.PI * 0.28, 0.62, 1.35);
  alleySpot.position.set(-6.45, 4.15, -2.25);
  alleySpot.target.position.set(-6.65, 0.62, -1.2);
  alleySpot.castShadow = true;
  alleySpot.shadow.mapSize.set(1024, 1024);
  scene.add(alleySpot, alleySpot.target);

  const update = (mode: SubwayModeId, elapsed: number) => {
    // Subtle organic station fluorescent hum (zero harsh step-function strobe!)
    const flick = 0.88 + 0.12 * Math.sin(elapsed * 5.2) * Math.cos(elapsed * 2.7);
    fluorLight2.intensity = 2.4 * flick;
    if (fluorMats[1]) {
      fluorMats[1].color.setRGB(0.70 * flick, 0.96 * flick, 0.84 * flick);
    }

    const trainSpeed = mode === 'flash' ? 14.0 : 4.2;
    trainGroup.position.z = ((elapsed * trainSpeed + 16.5) % 62) - 29.5;

    if (mode === 'ticking') {
      const tickAngle = -Math.floor(elapsed * 2) * (Math.PI / 30);
      secPivot.rotation.z = tickAngle;
      minPivot.rotation.z = -elapsed * 0.04;
      gears.forEach((g) => {
        g.mesh.rotation.z = elapsed * 0.9 * g.ratio;
      });
      flashLight.intensity = 0;
      watchKeyLight.intensity = 2.35;
    } else if (mode === 'flash') {
      const strobe = Math.pow(Math.max(0, Math.sin(elapsed * 3.8)), 10);
      flashLight.intensity = strobe * 5.8;
      watchKeyLight.intensity = 2.35 + strobe * 3.2;
      secPivot.rotation.z = -0.78 + strobe * 0.025;
      gears.forEach((g) => {
        g.mesh.rotation.z = g.ratio * (0.4 + strobe * 0.04);
      });
    } else {
      const shudder = elapsed % 2.6 < 0.14 ? Math.sin(elapsed * 95) * 0.032 : 0;
      secPivot.rotation.z = -0.78 + shudder;
      minPivot.rotation.z = -0.18;
      gears.forEach((g) => {
        g.mesh.rotation.z = 0.42 * g.ratio + shudder * g.ratio;
      });
      flashLight.intensity = 0;
      watchKeyLight.intensity = 2.35;
    }
  };

  return { scene, update };
}
