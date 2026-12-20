// Scene 04 — The World Line Rope (Refined Precision Fiber-Optic Bundle & Smooth Directional Strand Ignition).
// Crisp, finely resolved inactive slate-blue fiber lines with custom GLSL traveling ignition waves along exact hero
// World Line strands and a refined micro-arc jump (zero blinding bloom flare!).
import * as THREE from 'three';
import { getBlobTex } from '../../kit/sky';
import { clamp01, smoothstep } from '../shots';
import { createTextSpriteTex } from '../textures';

export interface InteractiveWorldLineSet {
  scene: THREE.Scene;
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
      uActive: { value: 0 }, // 0 = cool slate, 1 = glowing warm gold
      uWaveFront: { value: 1.5 }, // 0..1.2 traveling ignition front radiating outward from jump nexus (u=0.5)
      uFadeOut: { value: 0.0 }, // 0..1 cooling front radiating outward from nexus when leaving strand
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
        float distFromNexus = abs(vUv.x - 0.5) * 2.0; // 0 at center nexus -> 1 at far ends
        // Directional propagation mask: gold races outward along the exact strand from the jump point!
        float litWave = smoothstep(uWaveFront + 0.08, uWaveFront - 0.14, distFromNexus);
        float coolMask = smoothstep(uFadeOut - 0.12, uFadeOut + 0.10, distFromNexus);
        float heat = clamp(uActive * litWave * coolMask, 0.0, 1.0);

        // Subtle traveling shimmer along the active fiber
        float shimmer = 0.88 + 0.12 * sin(vUv.x * 38.0 - uTime * 5.2);
        // Leading edge highlight right at the propagating ignition front (controlled, never blows out!)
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
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#060913');
  scene.fog = new THREE.Fog('#060913', 10, 28);

  const blobTex = getBlobTex();
  const ropeGroup = new THREE.Group();
  scene.add(ropeGroup);

  // ~185 crisp hairline slate-blue inactive World Line fibers with clean spacing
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

  // 12 ultra-fine translucent volumetric glass-fiber threads for crisp 3D depth without hazy bloom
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

  // Four distinct exact hero World Line strands (Alpha, Beta, Gamma, Steins;Gate) with razor-sharp fiber radius!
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

  // Refined precision micro-arc line connecting old strand -> new strand during a World Line jump (no huge blinding flare!)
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
  scene.add(jumpArc);

  // Subtle focused golden pinpoint spark traveling smoothly along the micro-arc (crisp, zero round blob!)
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
  scene.add(sparkDot);

  // Subtle fine energy pulse gliding continuously along the active World Line fiber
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
  scene.add(flowBead);

  // Deep cosmic starfield motes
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
  scene.add(dust);

  // Subtle floating divergence numbers in deep void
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
    scene.add(sp);
    return { sp, baseY: d.pos[1], phase: idx * 1.4 };
  });

  let activeIdx = 0;
  let nextIdx = 1;
  let shiftProgress = 1; // 1 = settled, 0..1 = smooth 2-stage arc jump + directional wave propagation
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

    // Phase 1 (0..0.34): crisp golden micro-arc leaps from activeIdx -> nextIdx
    // Phase 2 (0.28..1.0): golden ignition wave propagates smoothly outward along the exact new strand while old strand cools!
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

    // Subtle traveling energy bead gliding smoothly along the active strand
    const activeCurve = heroStrands[shiftProgress < 0.45 ? activeIdx : nextIdx].curve;
    flowBead.position.copy(activeCurve.getPoint((elapsed * 0.2) % 1));

    // Precision micro-arc & tiny crisp spark during Phase 1 leap (zero whiteout!)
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

  return { scene, triggerShift, update };
}
