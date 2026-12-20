// Scene 02 — Realistic Divergence Meter Macro Studio Set (Shots 1C & 7B).
// Uses AI weathered brushed gunmetal + aged oak workbench textures, coiled fabric power lead, spare unlit Nixie tube,
// Dk. Pepper can, AND toggleable 3800K Golden Morning Sunrise Akihabara sky backdrop with drifting dust motes (Shot 7B).
import * as THREE from 'three';
import { inkOutline } from '../../kit/ink';
import { Builder, Ropes, flatPaint, paintedMetal, ropeMat } from '../../kit/painted';
import { contactShadow, getBlobTex } from '../../kit/sky';
import { aiWoodMat, loadAkibaSkyTexture } from '../aiMaterials';
import { buildDivergenceMeter, buildDrPepperCan } from '../propsLab';
import type { MeterBackdropId, MeterModeId } from '../scenes';

export interface InteractiveMeterSet {
  scene: THREE.Scene;
  update: (mode: MeterModeId, elapsed: number, backdrop?: MeterBackdropId) => void;
}

const CYCLE_NUMBERS = [
  '0.571015',
  '0.523299',
  '0.409420',
  '0.337187',
  '0.456903',
  '0.571046',
  '1.048596',
  '1.130205',
];

export function createMeterSet(envMap: THREE.Texture | null): InteractiveMeterSet {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#141720');
  scene.fog = new THREE.Fog('#141720', 1.8, 5.8);
  if (envMap) {
    scene.environment = envMap;
    scene.environmentIntensity = 0.55;
  }

  // Realistic AI-textured dark aged oak workbench
  const envB = new Builder();
  const deskMat = aiWoodMat(2.2, 1.4, '#b88f6b', 0.48, 0.022);
  envB.box(3.4, 0.08, 1.9, deskMat, 0, -0.04, 0, 0.01);

  // Spare unlit Nixie tube lying beside meter + brass screwdriver on dark oak bench
  const brass = paintedMetal('#d4a448', { rough: 0.25, metal: 0.85 });
  envB.cyl(0.024, 0.022, flatPaint('#2b282d', 0.65), -0.48, 0.024, 0.16, [0, 0.4, Math.PI / 2], 14);
  envB.cyl(0.008, 0.14, flatPaint('#a83228', 0.45), 0.46, 0.012, 0.14, [Math.PI / 2, 0, -0.52], 10);
  envB.cyl(0.003, 0.12, brass, 0.39, 0.012, 0.05, [Math.PI / 2, 0, -0.52], 8);
  scene.add(envB.done(true));

  // Dark lab studio background props (hidden in Sunrise mode so golden morning sky fills the frame!)
  const darkBgB = new Builder();
  const bgSlate = flatPaint('#202432', 0.85);
  darkBgB.box(1.1, 0.9, 0.4, bgSlate, -1.3, 0.45, -1.6, 0.02);
  darkBgB.box(0.85, 0.65, 0.35, bgSlate, 1.15, 0.32, -1.5, 0.02);
  darkBgB.box(4.2, 2.4, 0.1, flatPaint('#181b26', 0.92), 0, 1.2, -2.5, 0);
  const darkBgGroup = darkBgB.done(true);
  scene.add(darkBgGroup);

  // Shot 7B Golden Morning Sunrise Akihabara Sky Backdrop + Warm Sun Glow + Drifting Golden Dust Motes
  const sunriseGroup = new THREE.Group();
  const sunrisePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 4.2),
    new THREE.MeshBasicMaterial({
      map: loadAkibaSkyTexture(),
      color: '#a87246',
      fog: false,
    })
  );
  sunrisePlane.position.set(0, 1.05, -2.4);
  sunrisePlane.userData.noInk = true;
  sunriseGroup.add(sunrisePlane);

  const sunOrb = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getBlobTex(),
      color: '#ffb45c',
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunOrb.scale.set(2.4, 2.4, 1);
  sunOrb.position.set(0.88, 0.85, -2.1);
  sunriseGroup.add(sunOrb);

  // Drifting golden dust motes floating behind & around the 8 glass tubes (Shot 7B)
  const moteCount = 90;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = -1.1 + ((i * 0.317) % 1) * 2.2;
    motePos[i * 3 + 1] = 0.05 + ((i * 0.193) % 1) * 0.85;
    motePos[i * 3 + 2] = -0.85 + ((i * 0.271) % 1) * 1.45;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const sunriseMotes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: '#ffe5a8',
      size: 0.022,
      map: getBlobTex(),
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunriseMotes.userData.noInk = true;
  sunriseGroup.add(sunriseMotes);
  sunriseGroup.visible = false;
  scene.add(sunriseGroup);

  // Clear dark borosilicate glass bulb of the spare unlit Nixie tube
  const spareGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.092, 16),
    new THREE.MeshPhysicalMaterial({
      color: '#181e26',
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    })
  );
  spareGlass.position.set(-0.43, 0.024, 0.18);
  spareGlass.rotation.set(0, 0.4, Math.PI / 2);
  spareGlass.userData.noInk = true;
  scene.add(spareGlass);

  // Braided vintage power lead emerging from rear of meter onto desk
  const cable = new Ropes()
    .line(
      [
        new THREE.Vector3(-0.22, 0.04, -0.1),
        new THREE.Vector3(-0.34, 0.02, -0.24),
        new THREE.Vector3(-0.56, 0.01, -0.18),
        new THREE.Vector3(-0.78, 0.01, -0.32),
      ],
      0.008
    )
    .mesh(ropeMat('#282524', { pitch: 0.03, contrast: 0.3, rough: 0.72 }));
  scene.add(cable);

  // Subtle background Dk. Pepper can to ground scale & lab atmosphere
  const can = buildDrPepperCan();
  can.position.set(0.58, 0, -0.26);
  can.rotation.y = -0.8;
  scene.add(can);

  // Hero 8-tube Divergence Meter
  const meter = buildDivergenceMeter();
  scene.add(meter.group);
  contactShadow(scene, 0, 0, 0, 0.44, 0.17, 0.62, '#0c080a');

  inkOutline(scene, { width: 0.004, min: 0.8, max: 2.0 });

  // Warm 2200K self-illuminated practicals + cool slate specular rim (or 3800K sunrise backlight)
  const hemi = new THREE.HemisphereLight('#6b82ab', '#2e1d14', 0.45);
  scene.add(hemi);

  const warmKey = new THREE.PointLight('#ff8224', 2.4, 3.2, 1.6);
  warmKey.position.set(0.0, 0.24, 0.36);
  scene.add(warmKey);

  const warmTop = new THREE.PointLight('#ffa044', 1.35, 2.4, 1.9);
  warmTop.position.set(0.0, 0.5, 0.08);
  scene.add(warmTop);

  const slateRim = new THREE.DirectionalLight('#9ec2f5', 1.35);
  slateRim.position.set(-1.5, 1.8, -1.4);
  scene.add(slateRim);

  const update = (mode: MeterModeId, elapsed: number, backdrop: MeterBackdropId = 'dark') => {
    let display = '1.048596';
    if (mode === 'alpha') {
      display = '0.571024';
    } else if (mode === 'beta') {
      display = '1.130205';
    } else if (mode === 'steinsgate') {
      display = '1.048596';
    } else {
      const tick = Math.floor(elapsed * 16);
      const base = CYCLE_NUMBERS[tick % CYCLE_NUMBERS.length];
      const d5 = ((tick * 7 + 3) % 10).toString();
      const d6 = ((tick * 13 + 5) % 10).toString();
      const d7 = ((tick * 19 + 1) % 10).toString();
      display = `${base.slice(0, 5)}${d5}${d6}${d7}`;
    }
    meter.setDigits(display);

    const pulse = 0.95 + 0.05 * Math.sin(elapsed * 6.5);
    warmKey.intensity = 2.4 * pulse;
    meter.amberLight.intensity = 1.85 * pulse;

    const isSunrise = backdrop === 'sunrise';
    darkBgGroup.visible = !isSunrise;
    sunriseGroup.visible = isSunrise;
    if (isSunrise) {
      scene.background = new THREE.Color('#8e6442');
      (scene.fog as THREE.Fog).color.set('#9c704c');
      (scene.fog as THREE.Fog).near = 3.2;
      (scene.fog as THREE.Fog).far = 9.5;
      hemi.color.set('#e8be8c');
      hemi.groundColor.set('#3d2818');
      hemi.intensity = 0.44;
      slateRim.color.set('#ffb864'); // 3800K golden morning sunrise rim
      slateRim.intensity = 1.45;
      sunriseMotes.position.y = Math.sin(elapsed * 0.45) * 0.04;
      sunriseMotes.position.x = Math.cos(elapsed * 0.3) * 0.03;
    } else {
      scene.background = new THREE.Color('#141720');
      (scene.fog as THREE.Fog).color.set('#141720');
      (scene.fog as THREE.Fog).near = 1.8;
      (scene.fog as THREE.Fog).far = 5.8;
      hemi.color.set('#6b82ab');
      hemi.groundColor.set('#2e1d14');
      hemi.intensity = 0.45;
      slateRim.color.set('#90b8f0');
      slateRim.intensity = 1.15;
    }
  };

  return { scene, update };
}
