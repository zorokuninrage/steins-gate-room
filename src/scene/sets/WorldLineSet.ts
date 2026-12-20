// Scene 04 — The World Line Rope (Refined Precision Fiber-Optic Bundle & Smooth Directional Strand Ignition).
// Mounted inside the unified worldScene at (0, +240, 0) floating above the +150m stylized Akihabara cloud deck.
import * as THREE from 'three';
import { getBlobTex } from '../../kit/sky';
import { clamp01, smoothstep } from '../shots';
import { createTextSpriteTex } from '../textures';
import { WORLD_ANCHORS } from '../worldCoords';
import type { WorldZone } from '../worldTypes';

export interface InteractiveWorldLineSet extends WorldZone {
  triggerShift: () => void;
  update: (elapsed: number, dt: number) => void;
}

function buildStrandCurve(
  radialR: number,
  angleOffset: number,
  twistRate: number,
  frayScale: number,
  yBias = 0
): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const segs = 36;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const s = (t - 0.5) * 19.5;
    const fray = 0.48 + Math.pow(Math.abs(t - 0.5) * 2, 1.8) * frayScale;
    const a = angleOffset + t * Math.PI * 2 * twistRate;
    const localY = Math.cos(a) * radialR * fray + yBias;
    const localZ = Math.sin(a) * radialR * fray;

    const tilt = 0.32;
    const x = s * Math.cos(tilt) - localY * Math.sin(tilt);
    const y = s * Math.sin(tilt) + localY * Math.cos(tilt);
    pts.push(new THREE.Vector3(x, y, localZ));
  }
  return new THREE.CatmullRomCurve3(pts);
}

/** Custom GLSL directional strand ignition shader: lets golden light propagate cleanly outward along the exact fiber! */
function createHeroStrandMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uActive: { value: 0 },
      uWaveFront: { value: 1.5 },
      uFadeOut: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNorm;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uActive;
      uniform float uWaveFront;
      uniform float uFadeOut;
      varying vec2 vUv;
      varying vec3 vNorm;
      varying vec3 vView;
      void main() {
        float distFromNexus = abs(vUv.x - 0.5) * 2.0;
        float litWave = smoothstep(uWaveFront + 0.08, uWaveFront - 0.14, distFromNexus);
        float coolMask = smoothstep(uFadeOut - 0.12, uFadeOut + 0.10, distFromNexus);
        float heat = clamp(uActive * litWave * coolMask, 0.0, 1.0);

        float shimmer = 0.88 + 0.12 * sin(vUv.x * 38.0 - uTime * 5.2);
        float frontHighlight = exp(-pow((distFromNexus - uWaveFront) * 14.0, 2.0)) * uActive * step(uWaveFront, 1.15);

        vec3 slate = vec3(0.24, 0.44, 0.70);
        vec3 gold = vec3(0.98, 0.68, 0.22);
        vec3 hotTip = vec3(1.0, 0.90, 0.64);

        float coreSpec = pow(clamp(dot(vNorm, vView), 0.0, 1.0), 0.8);
        vec3 col = mix(slate, gold * shimmer, heat);
        col += hotTip * (frontHighlight * 0.65 + heat * coreSpec * 0.35);

        float alpha = mix(0.45, 0.96, heat);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function createWorldLineSet(): InteractiveWorldLineSet {
  const group = new THREE.Group();
  group.name = 'zone-worldline';
  group.position.set(
    WORLD_ANCHORS.worldline[0],
    WORLD_ANCHORS.worldline[1],
    WORLD_ANCHORS.worldline[2]
  );

  // Enclosed Attractor Field Other-Dimension deep cosmic void sphere (completely isolated from Akihabara city)
  const dimVoidDome = new THREE.Mesh(
    new THREE.SphereGeometry(54, 28, 18),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vDir;
        void main() {
          float y = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 deep = vec3(0.022, 0.035, 0.068);
          vec3 mid = vec3(0.045, 0.078, 0.145);
          vec3 horizon = vec3(0.065, 0.115, 0.210);
          float band = exp(-abs(vDir.y) * 4.5);
          vec3 col = mix(deep, mid, y * 0.65) + horizon * band * 0.45;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  dimVoidDome.userData.noInk = true;
  group.add(dimVoidDome);

  const blobTex = getBlobTex();
  const ropeGroup = new THREE.Group();
  group.add(ropeGroup);

  const coolBright = new THREE.LineBasicMaterial({
    color: '#6ca8e6',
    transparent: true,
    opacity: 0.38,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coolFaint = new THREE.LineBasicMaterial({
    color: '#345d94',
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  for (let i = 0; i < 185; i++) {
    const ring = (i % 9) / 8;
    const rad = 0.16 + ring * 1.12 + ((i * 19) % 11) * 0.028;
    const ang = (i * 2.39996) % (Math.PI * 2);
    const twist = 0.52 + (i % 5) * 0.12;
    const fray = 0.62 + (i % 4) * 0.34;
    const curve = buildStrandCurve(rad, ang, twist, fray);
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(72));
    const line = new THREE.Line(geo, i % 3 === 0 ? coolBright : coolFaint);
    line.userData.noInk = true;
    ropeGroup.add(line);
  }

  const ribbonMat = new THREE.MeshBasicMaterial({
    color: '#487ec2',
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const curve = buildStrandCurve(0.24 + (i % 3) * 0.22, ang, 0.68, 0.82);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 72, 0.009, 5, false), ribbonMat);
    tube.userData.noInk = true;
    ropeGroup.add(tube);
  }

  const heroCurves = [
    buildStrandCurve(0.12, 0.25, 0.44, 0.36, -0.26),
    buildStrandCurve(0.13, 1.55, 0.44, 0.4, 0.02),
    buildStrandCurve(0.14, 2.85, 0.44, 0.44, 0.3),
    buildStrandCurve(0.12, 4.1, 0.44, 0.38, 0.56),
  ];

  const heroStrands = heroCurves.map((curve, idx) => {
    const mat = createHeroStrandMaterial();
    mat.uniforms.uActive.value = idx === 0 ? 1.0 : 0.0;
    mat.uniforms.uWaveFront.value = idx === 0 ? 1.4 : 0.0;
    const core = new THREE.Mesh(new THREE.TubeGeometry(curve, 112, 0.015, 8, false), mat);
    core.userData.noInk = true;
    ropeGroup.add(core);
    return { curve, mat };
  });

  const arcGeo = new THREE.BufferGeometry();
  const arcPts = new Float32Array(12 * 3);
  arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPts, 3));
  const jumpArcMat = new THREE.LineBasicMaterial({
    color: '#ffe094',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const jumpArc = new THREE.Line(arcGeo, jumpArcMat);
  jumpArc.userData.noInk = true;
  group.add(jumpArc);

  const sparkMat = new THREE.SpriteMaterial({
    map: blobTex,
    color: '#ffe092',
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sparkDot = new THREE.Sprite(sparkMat);
  sparkDot.scale.set(0.11, 0.11, 1);
  sparkDot.visible = false;
  group.add(sparkDot);

  const flowBead = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: blobTex,
      color: '#ffd884',
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  flowBead.scale.set(0.14, 0.14, 1);
  group.add(flowBead);

  const dustCount = 420;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = Math.sin(i * 19.3) * 10.5;
    dustPos[i * 3 + 1] = Math.cos(i * 31.7) * 5.8;
    dustPos[i * 3 + 2] = -7 + ((i * 0.213) % 1) * 11;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: '#98c4f5',
      size: 0.08,
      map: blobTex,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  dust.userData.noInk = true;
  group.add(dust);

  const divLabels = [
    { txt: '0.571046', pos: [-3.6, 1.9, -2.8] as const },
    { txt: '0.337187', pos: [1.8, -1.8, -2.2] as const },
    { txt: '1.048596', pos: [3.3, 2.15, -2.5] as const },
    { txt: '0.523299', pos: [-1.4, -2.0, -3.1] as const },
    { txt: '1.130426', pos: [0.1, 2.4, -3.4] as const },
  ];
  const divSprites = divLabels.map((d, idx) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createTextSpriteTex(d.txt, '#ffd28a', '#ff7d1c', 384, 96),
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.scale.set(1.45, 0.36, 1);
    sp.position.set(d.pos[0], d.pos[1], d.pos[2]);
    group.add(sp);
    return { sp, baseY: d.pos[1], phase: idx * 1.4 };
  });

  let activeIdx = 0;
  let nextIdx = 1;
  let shiftProgress = 1;
  let autoTimer = 4.2;

  const triggerShift = () => {
    if (shiftProgress < 0.92) return;
    nextIdx = (activeIdx + 1) % heroStrands.length;
    shiftProgress = 0;
    autoTimer = 7.0;
  };

  const update = (elapsed: number, dt: number) => {
    ropeGroup.rotation.x = Math.sin(elapsed * 0.28) * 0.04;
    dust.position.x = Math.sin(elapsed * 0.12) * 0.32;
    divSprites.forEach((d) => {
      d.sp.position.y = d.baseY + Math.sin(elapsed * 0.65 + d.phase) * 0.12;
    });

    autoTimer -= dt;
    if (autoTimer <= 0) {
      triggerShift();
    }

    if (shiftProgress < 1) {
      shiftProgress = Math.min(1, shiftProgress + dt * 0.56);
      if (shiftProgress >= 1) {
        activeIdx = nextIdx;
      }
    }

    const arcT = clamp01(shiftProgress / 0.34);
    const waveT = clamp01((shiftProgress - 0.24) / 0.76);
    const coolT = clamp01((shiftProgress - 0.12) / 0.72);

    heroStrands.forEach((st, idx) => {
      st.mat.uniforms.uTime.value = elapsed;
      if (shiftProgress < 1) {
        if (idx === activeIdx) {
          st.mat.uniforms.uActive.value = 1.0 - smoothstep(coolT) * 0.35;
          st.mat.uniforms.uWaveFront.value = 1.4;
          st.mat.uniforms.uFadeOut.value = smoothstep(coolT) * 1.35;
        } else if (idx === nextIdx) {
          st.mat.uniforms.uActive.value = waveT > 0.01 ? 1.0 : 0.0;
          st.mat.uniforms.uWaveFront.value = smoothstep(waveT) * 1.35;
          st.mat.uniforms.uFadeOut.value = 0.0;
        } else {
          st.mat.uniforms.uActive.value = 0.0;
          st.mat.uniforms.uWaveFront.value = 0.0;
          st.mat.uniforms.uFadeOut.value = 0.0;
        }
      } else {
        st.mat.uniforms.uActive.value = idx === activeIdx ? 1.0 : 0.0;
        st.mat.uniforms.uWaveFront.value = idx === activeIdx ? 1.4 : 0.0;
        st.mat.uniforms.uFadeOut.value = 0.0;
      }
    });

    const activeCurve = heroStrands[shiftProgress < 0.45 ? activeIdx : nextIdx].curve;
    flowBead.position.copy(activeCurve.getPoint((elapsed * 0.2) % 1));

    if (shiftProgress < 0.42) {
      const pA = heroStrands[activeIdx].curve.getPoint(0.5);
      const pB = heroStrands[nextIdx].curve.getPoint(0.5);
      const attr = arcGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < 12; i++) {
        const u = i / 11;
        const p = pA.clone().lerp(pB, u);
        const bow = Math.sin(u * Math.PI);
        p.z += bow * 0.22 + (i > 0 && i < 11 ? Math.sin(elapsed * 42 + i * 2.1) * 0.025 * bow : 0);
        p.x += Math.sin(u * Math.PI * 2 + elapsed * 18) * 0.02 * bow;
        attr.setXYZ(i, p.x, p.y, p.z);
      }
      attr.needsUpdate = true;
      const env = Math.sin(clamp01(shiftProgress / 0.42) * Math.PI);
      jumpArcMat.opacity = env * 0.78;
      jumpArc.visible = true;

      const dotPos = pA.clone().lerp(pB, smoothstep(arcT));
      dotPos.z += Math.sin(arcT * Math.PI) * 0.22;
      sparkDot.position.copy(dotPos);
      sparkDot.scale.setScalar(0.14 + env * 0.22);
      sparkMat.opacity = env * 0.78;
      sparkDot.visible = true;
    } else {
      jumpArc.visible = false;
      sparkDot.visible = false;
    }
  };

  return {
    id: 'worldline',
    group,
    anchor: new THREE.Vector3(...WORLD_ANCHORS.worldline),
    localLights: [],
    interiorGroup: group,
    cullRadius: 95,
    atmosphere: {
      fogColor: '#060913',
      fogNear: 18,
      fogFar: 90,
      keyColor: '#98c4f5',
      keyIntensity: 0.4,
      keyOffset: [0, 12, 12],
      hemiSky: '#2a4068',
      hemiGround: '#080c18',
      hemiIntensity: 0.45,
      shadowSpan: 24,
    },
    triggerShift,
    update,
  };
}
