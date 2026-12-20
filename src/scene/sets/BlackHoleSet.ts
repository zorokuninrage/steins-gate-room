// Scene 03 — Interstellar "Gargantua" Relativistic Kerr Black Hole & High-Detail Spacetime Fabric (Shots 2B & 4B).
// Matches the warm incandescent cream-white -> molten gold -> fiery burnt-amber Gargantua palette with asymmetric
// relativistic Doppler beaming, arched gravitational upper & lower Einstein lensing rings,
// multi-layered curved Einstein-Rosen spacetime fabric + golden geodesic energy particles, 00:01 timer & backward clock.
import * as THREE from 'three';
import { inkOutline } from '../../kit/ink';
import { paintedMetal } from '../../kit/painted';
import { getBlobTex } from '../../kit/sky';
import { aiMetalMat } from '../aiMaterials';
import { buildDeskFlipPhone } from '../propsLab';
import { createDigitalTimerTex, createTextSpriteTex } from '../textures';

export interface InteractiveBlackHoleSet {
  scene: THREE.Scene;
  update: (elapsed: number, overdrive: boolean) => void;
}

export function createBlackHoleSet(envMap: THREE.Texture | null): InteractiveBlackHoleSet {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#040202');
  scene.fog = new THREE.FogExp2('#070403', 0.038);
  if (envMap) {
    scene.environment = envMap;
    scene.environmentIntensity = 0.18;
  }

  const blobTex = getBlobTex();

  // --- 1. Deep Warm-Sepia Cosmic Void & Subtle Starfield (Interstellar Gargantua atmosphere) ---
  const starCount = 950;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = (i * 2.39996) % (Math.PI * 2);
    const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
    const r = 15 + (i % 7) * 2.6;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const warm = i % 3 !== 0;
    starCol[i * 3] = warm ? 1.0 : 0.85;
    starCol[i * 3 + 1] = warm ? 0.84 : 0.82;
    starCol[i * 3 + 2] = warm ? 0.62 : 0.78;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.12,
      map: blobTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  stars.userData.noInk = true;
  scene.add(stars);

  // Subtle smoky umber-amber galactic dust wash behind Gargantua
  const dustBackdrop = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: blobTex,
      color: '#4a240e',
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  dustBackdrop.scale.set(11.5, 6.2, 1);
  dustBackdrop.position.set(0.3, 0.25, -2.5);
  scene.add(dustBackdrop);

  // --- 2. Silver Flip Phone + Crisp 00:01 Digital Timer + Detailed Brass Backward-Spinning Clock ---
  const phoneRig = buildDeskFlipPhone();
  phoneRig.group.scale.setScalar(3.4);
  phoneRig.group.position.set(-2.95, -0.1, 0.55);
  phoneRig.group.rotation.set(0.22, 0.62, -0.14);
  scene.add(phoneRig.group);
  inkOutline(phoneRig.group, { width: 0.007, min: 0.9, max: 2.2 });

  const dmailTexNormal = createTextSpriteTex('D-MAIL // 36 BYTES', '#ffe4ad', '#ff8c24', 768, 128);
  const dmailTexOverdrive = createTextSpriteTex('3.24 TB -> 36 BYTES (-48 HRS)', '#fff2cc', '#ff9d3b', 896, 128);
  const dmailMat = new THREE.SpriteMaterial({
    map: dmailTexNormal,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dmailSprite = new THREE.Sprite(dmailMat);
  dmailSprite.scale.set(2.2, 0.35, 1);
  dmailSprite.position.set(-2.45, 1.05, 0.55);
  scene.add(dmailSprite);

  // Glowing 00:01 microwave digital timer module
  const timerBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.4, 0.1),
    aiMetalMat(1, 1, '#34363d', 0.38, 0.78)
  );
  timerBezel.position.set(-2.62, -0.68, 0.92);
  timerBezel.rotation.set(-0.08, 0.44, 0);
  const timerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.31),
    new THREE.MeshBasicMaterial({ map: createDigitalTimerTex('00:01') })
  );
  timerFace.position.set(0, 0, 0.054);
  timerFace.userData.noInk = true;
  timerBezel.add(timerFace);
  scene.add(timerBezel);

  // Floating Vintage Brass-Framed Analog Clock spinning BACKWARD (1 Sec = -1 Hour)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(-2.55, 0.52, -0.52);
  clockGroup.rotation.set(0.06, 0.38, 0);
  const clockRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.44, 0.042, 16, 40),
    paintedMetal('#c89c4e', { rough: 0.26, metal: 0.88 })
  );
  const clockBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44, 0.44, 0.06, 36),
    aiMetalMat(1, 1, '#383430', 0.42, 0.72)
  );
  clockBack.rotation.x = Math.PI / 2;
  clockBack.position.z = -0.036;
  const clockDial = new THREE.Mesh(
    new THREE.CircleGeometry(0.41, 36),
    new THREE.MeshStandardMaterial({
      color: '#ece2cf',
      emissive: '#4d361d',
      emissiveIntensity: 0.22,
      roughness: 0.48,
    })
  );
  clockDial.position.z = 0.008;
  clockDial.userData.noInk = true;
  clockGroup.add(clockRim, clockBack, clockDial);

  const tickDotMat = new THREE.MeshBasicMaterial({ color: '#1b1815' });
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(h % 3 === 0 ? 0.025 : 0.012, h % 3 === 0 ? 0.078 : 0.045, 0.01),
      tickDotMat
    );
    tick.position.set(Math.sin(a) * 0.33, Math.cos(a) * 0.33, 0.012);
    tick.rotation.z = -a;
    tick.userData.noInk = true;
    clockGroup.add(tick);
  }
  const minHandPivot = new THREE.Group();
  minHandPivot.position.z = 0.022;
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.28, 0.008), new THREE.MeshBasicMaterial({ color: '#181412' }));
  minHand.position.y = 0.11;
  minHandPivot.add(minHand);

  const hourHandPivot = new THREE.Group();
  hourHandPivot.position.z = 0.028;
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.18, 0.008), new THREE.MeshBasicMaterial({ color: '#a82818' }));
  hourHand.position.y = 0.07;
  hourHandPivot.add(hourHand);

  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 12), paintedMetal('#e8b658', { rough: 0.24, metal: 0.9 }));
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.z = 0.032;
  clockGroup.add(minHandPivot, hourHandPivot, centerPin);
  scene.add(clockGroup);

  // Subtle LHC Collider Surge Ring (golden-amber relativistic beam in Overdrive!)
  const colliderRingMat = new THREE.MeshBasicMaterial({
    color: '#ffbe68',
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const colliderRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.022, 12, 112), colliderRingMat);
  colliderRing.rotation.set(Math.PI * 0.43, 0.12, -0.14);
  colliderRing.userData.noInk = true;
  scene.add(colliderRing);

  // --- 3. INTERSTELLAR "GARGANTUA" RELATIVISTIC BLACK HOLE (Exact Warm Cream-White -> Gold -> Burnt Amber Palette!) ---
  const holeGroup = new THREE.Group();
  holeGroup.position.set(0.32, 0.16, 0.0);
  holeGroup.rotation.z = 0.18; // iconic cinematic Interstellar tilt matching reference image!
  scene.add(holeGroup);

  // Pitch-black Event Horizon shadow sphere with razor-thin blazing cream-white Einstein photon rim
  const coreMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBoost: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vNorm;
      varying vec3 vView;
      varying vec3 vPos;
      void main() {
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBoost;
      varying vec3 vNorm;
      varying vec3 vView;
      varying vec3 vPos;
      void main() {
        float ndv = clamp(dot(vNorm, vView), 0.0, 1.0);
        // Ultra-sharp pitch-black center with thin blazing cream-gold photon sphere rim!
        float edge = pow(1.0 - ndv, 9.5);
        float innerGlow = pow(1.0 - ndv, 4.8);
        // Stronger Doppler photon-ring intensity on the approaching left limb (-X)
        float doppler = 0.65 + 0.55 * clamp(-vPos.x * 1.4, -0.4, 1.0);
        vec3 abyss = vec3(0.002, 0.001, 0.001);
        vec3 warmHalo = vec3(0.75, 0.34, 0.08);
        vec3 whiteRim = vec3(1.0, 0.96, 0.88);
        vec3 col = mix(abyss, warmHalo, innerGlow * 0.42 * doppler);
        col += whiteRim * edge * 2.55 * doppler * uBoost;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.68, 64, 48), coreMat);
  core.userData.noInk = true;
  holeGroup.add(core);

  // Custom GLSL Interstellar Gargantua Turbulent Accretion Disk Shader (incandescent cream-white -> molten gold -> burnt amber!)
  const gargantuaDiskShader = (isLensed: boolean) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uBoost: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vLocal;
        void main() {
          vLocal = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBoost;
        varying vec3 vLocal;

        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 5; i++) {
            v += a * noise(p);
            p *= 2.08;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          float r = length(vLocal.xy);
          float innerR = ${isLensed ? '0.68' : '0.70'};
          float outerR = ${isLensed ? '1.68' : '2.78'};
          if (r < innerR || r > outerR) discard;

          float normR = (r - innerR) / (outerR - innerR);
          float ang = atan(vLocal.y, vLocal.x);

          // Keplerian differential orbital shear creating razor-fine incandescent plasma streams
          float shear = ang + uTime * (1.35 / (normR + 0.28)) + normR * 7.8;
          float n1 = fbm(vec2(shear * 2.4, normR * 12.0 - uTime * 0.25));
          float n2 = fbm(vec2(shear * 5.2 + n1 * 2.2, normR * 22.0));
          float bands = 0.42 + 0.58 * sin(normR * 44.0 - uTime * 1.4 + n1 * 4.5);
          float wisps = mix(n1, n2, 0.55) * bands;

          // Authentic Interstellar asymmetric relativistic Doppler beaming (blazing approaching left side!)
          float doppler = ${isLensed ? '0.58 + 0.65 * cos(ang - 2.65)' : '0.52 + 0.72 * cos(ang - 2.95)'};
          doppler = clamp(doppler, 0.28, 1.38);

          // Inner blazing cream-white photon ring + wispy fiery golden-amber outer accretion disk
          float edgeMask = smoothstep(0.0, 0.035, normR) * pow(1.0 - normR, ${isLensed ? '1.95' : '1.18'});
          float photonRing = exp(-pow((normR - 0.025) * 32.0, 2.0)) * ${isLensed ? '1.55' : '1.25'};
          float secondaryRing = exp(-pow((normR - 0.12) * 18.0, 2.0)) * 0.42;

          // Interstellar Gargantua color temperature ramp: crisp cream inner rim -> molten gold -> fiery burnt orange -> smoky bronze
          vec3 coreWhite = vec3(1.0, 0.94, 0.80);
          vec3 moltenGold = vec3(1.0, 0.66, 0.24);
          vec3 burntAmber = vec3(0.92, 0.34, 0.05);
          vec3 darkCopper = vec3(0.36, 0.09, 0.015);

          vec3 col = mix(coreWhite, moltenGold, smoothstep(0.015, 0.16, normR));
          col = mix(col, burntAmber, smoothstep(0.14, 0.52, normR));
          col = mix(col, darkCopper, smoothstep(0.52, 0.94, normR));
          // Hot plasma bright golden-orange filaments
          col = mix(col, vec3(1.0, 0.88, 0.64), smoothstep(0.58, 0.92, wisps) * (1.0 - normR * 0.65) * 0.62);

          float intensity = (edgeMask * (0.48 + 1.35 * wisps) + photonRing + secondaryRing) * doppler * uBoost;
          gl_FragColor = vec4(col * intensity * ${isLensed ? '0.96' : '1.35'}, clamp(intensity, 0.0, 1.0));
        }
      `,
    });

  const eqDiskMat = gargantuaDiskShader(false);
  const lensedDiskMat = gargantuaDiskShader(true);

  // Main wide horizontal/tilted Gargantua accretion disk slashing across the event horizon!
  const diskMesh = new THREE.Mesh(new THREE.RingGeometry(0.69, 2.8, 128, 18), eqDiskMat);
  diskMesh.rotation.set(Math.PI * 0.44, 0.04, 0);
  diskMesh.userData.noInk = true;
  holeGroup.add(diskMesh);

  // Secondary thin inner turbulent plasma disk layer for 3D volumetric thickness
  const diskLayer2 = new THREE.Mesh(new THREE.RingGeometry(0.7, 2.35, 112, 12), eqDiskMat);
  diskLayer2.rotation.set(Math.PI * 0.46, -0.03, 0.15);
  diskLayer2.position.y = 0.03;
  diskLayer2.userData.noInk = true;
  holeGroup.add(diskLayer2);

  // Gravitationally-lensed upper & lower warped Einstein photon arch curving over & under the black shadow!
  const lensedUpper = new THREE.Mesh(new THREE.RingGeometry(0.68, 1.68, 128, 12), lensedDiskMat);
  lensedUpper.rotation.set(0.08, 0.14, 0.0);
  lensedUpper.userData.noInk = true;
  holeGroup.add(lensedUpper);

  // Subtle warm approaching-limb bloom sprite (left side of event horizon)
  const limbGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: blobTex,
      color: '#ffdcb0',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  limbGlow.scale.set(2.4, 2.1, 1);
  limbGlow.position.set(-0.75, -0.06, 0.12);
  holeGroup.add(limbGlow);

  // --- 4. Streaming Warm-Gold 36-Byte D-Mail Shards Spiraling Into Gargantua ---
  const packetGeo = new THREE.OctahedronGeometry(0.044, 0);
  const packetMat = new THREE.MeshBasicMaterial({
    color: '#ffd27a',
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
  });
  const packets: { mesh: THREE.Mesh; offset: number; lane: number }[] = [];
  for (let i = 0; i < 48; i++) {
    const m = new THREE.Mesh(packetGeo, packetMat);
    m.userData.noInk = true;
    scene.add(m);
    packets.push({ mesh: m, offset: i / 48, lane: (i % 7) - 3 });
  }

  // --- 5. UPGRADED HIGH-DETAIL RELATIVISTIC SPACETIME FABRIC ("TIME FABRIC") ---
  // High-res 76x76 deep Einstein-Rosen spacetime curvature funnel with golden geodesic grid, concentric
  // gravitational time-dilation contours, subtle energy membrane sheen & orbiting warped-fabric particles!
  const gridGeo = new THREE.PlaneGeometry(16.0, 13.0, 76, 76);
  gridGeo.rotateX(-Math.PI / 2);
  const posAttr = gridGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const dx = x - 0.32;
    const r = Math.hypot(dx, z);
    // Deep smooth relativistic Einstein-Rosen curvature throat dipping cleanly beneath Gargantua
    const dip = -3.15 / (1 + r * r * 0.44) - 0.42 * Math.exp(-r * 0.32);
    posAttr.setY(i, -0.76 + dip);
  }
  gridGeo.computeVertexNormals();
  const gridMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uBoost: { value: 1.0 } },
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vWorld = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBoost;
      varying vec3 vWorld;
      void main() {
        vec2 p = vWorld.xz - vec2(0.32, 0.0);
        float r = length(p);
        float ang = atan(p.y, p.x);

        // Major & minor curved geodesic coordinate mesh (razor-crisp anti-aliased lines!)
        vec2 gMajor = abs(fract(p * 1.15 - 0.5) - 0.5) / fwidth(p * 1.15);
        float majorLine = 1.0 - min(min(gMajor.x, gMajor.y), 1.0);

        vec2 gMinor = abs(fract(p * 3.45 - 0.5) - 0.5) / fwidth(p * 3.45);
        float minorLine = (1.0 - min(min(gMinor.x, gMinor.y), 1.0)) * 0.34;

        // Concentric gravitational time-dilation contour rings & inward-pulling spacetime ripples
        float ringDist = abs(fract(r * 1.65 + uTime * 0.18) - 0.5) / fwidth(r * 1.65);
        float contour = (1.0 - min(ringDist, 1.0)) * 0.48;
        float gravWave = smoothstep(0.76, 1.0, sin(r * 4.5 + uTime * 2.4 - ang * 2.0) * 0.5 + 0.5) * 0.24;

        // Subtle translucent warped spacetime membrane glowing warmly near the deep gravity throat
        float throatGlow = exp(-r * 0.58) * 0.28;
        float fade = smoothstep(7.8, 1.4, r);

        vec3 outerCopper = vec3(0.58, 0.30, 0.14);
        vec3 midGold = vec3(0.95, 0.62, 0.24);
        vec3 throatCream = vec3(1.0, 0.90, 0.68);
        vec3 baseCol = mix(outerCopper, midGold, smoothstep(5.0, 1.8, r));
        baseCol = mix(baseCol, throatCream, smoothstep(1.9, 0.55, r));

        float energy = (majorLine * 0.72 + minorLine + contour + gravWave + throatGlow) * uBoost;
        float alpha = clamp(energy * 0.62 * fade, 0.0, 0.88);
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(baseCol * energy * 0.95, alpha);
      }
    `,
  });
  const gridMesh = new THREE.Mesh(gridGeo, gridMat);
  gridMesh.userData.noInk = true;
  scene.add(gridMesh);

  // 140 Luminous Golden Spacetime-Dust Particles spiraling along the warped gravity fabric!
  const fabCount = 140;
  const fabPos = new Float32Array(fabCount * 3);
  const fabSeeds: { r0: number; ang0: number; speed: number }[] = [];
  for (let i = 0; i < fabCount; i++) {
    const r0 = 0.9 + ((i * 0.293) % 1) * 5.2;
    const ang0 = (i * 2.39996) % (Math.PI * 2);
    fabSeeds.push({ r0, ang0, speed: 0.28 + (1 / (r0 + 0.4)) * 0.65 });
    fabPos[i * 3] = 0.32 + Math.cos(ang0) * r0;
    fabPos[i * 3 + 1] = -0.72 - 3.15 / (1 + r0 * r0 * 0.44);
    fabPos[i * 3 + 2] = Math.sin(ang0) * r0;
  }
  const fabGeo = new THREE.BufferGeometry();
  fabGeo.setAttribute('position', new THREE.BufferAttribute(fabPos, 3));
  const fabPoints = new THREE.Points(
    fabGeo,
    new THREE.PointsMaterial({
      color: '#ffcf86',
      size: 0.085,
      map: blobTex,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  fabPoints.userData.noInk = true;
  scene.add(fabPoints);

  // --- 6. Sleek Warm-Gold -48H Backward Timeline Bar ---
  const timelineGroup = new THREE.Group();
  timelineGroup.position.set(0, -0.92, 1.48);
  scene.add(timelineGroup);

  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.018, 0.018),
    new THREE.MeshBasicMaterial({ color: '#ffbe5c', transparent: true, opacity: 0.85 })
  );
  bar.userData.noInk = true;
  timelineGroup.add(bar);

  const tickMat = new THREE.MeshBasicMaterial({ color: '#ff9630', transparent: true, opacity: 0.78 });
  for (let i = -5; i <= 5; i++) {
    const h = i % 2 === 0 ? 0.14 : 0.075;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.014, h, 0.014), tickMat);
    tick.position.set(i * 0.52, 0, 0);
    tick.userData.noInk = true;
    timelineGroup.add(tick);
  }

  const labelPast = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createTextSpriteTex('<< PAST (-36B D-MAIL)', '#ffd078', '#ff6e14', 512, 96),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  labelPast.scale.set(1.5, 0.28, 1);
  labelPast.position.set(-1.95, 0.22, 0);
  timelineGroup.add(labelPast);

  const labelNow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createTextSpriteTex('PRESENT', '#ffe8ba', '#ff9836', 256, 96),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  labelNow.scale.set(0.8, 0.28, 1);
  labelNow.position.set(1.55, 0.22, 0);
  timelineGroup.add(labelNow);

  const pulseCore = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: blobTex,
      color: '#fff7dd',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pulseCore.scale.set(0.28, 0.28, 1);
  const pulseGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: blobTex,
      color: '#ff9028',
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pulseGlow.scale.set(1.0, 0.22, 1);
  pulseGlow.position.x = 0.22;
  const pulseWrap = new THREE.Group();
  pulseWrap.add(pulseCore, pulseGlow);
  timelineGroup.add(pulseWrap);

  // Motivated Warm Gargantua Accretion Key Light + Soft Rim
  const gargantuaLight = new THREE.PointLight('#ffbd72', 6.8, 12.0, 1.4);
  gargantuaLight.position.set(-0.25, 0.35, 1.15);
  const amberPhoneLight = new THREE.PointLight('#ff9836', 2.8, 6.0, 1.5);
  amberPhoneLight.position.set(-2.5, 0.5, 1.1);
  scene.add(gargantuaLight, amberPhoneLight, new THREE.AmbientLight('#4a3424', 0.56));

  let lastOverdrive = false;
  const update = (elapsed: number, overdrive: boolean) => {
    const speed = overdrive ? 2.0 : 1.0;
    const boost = overdrive ? 1.32 : 1.0;
    coreMat.uniforms.uTime.value = elapsed * speed;
    coreMat.uniforms.uBoost.value = boost;
    eqDiskMat.uniforms.uTime.value = elapsed * speed;
    eqDiskMat.uniforms.uBoost.value = boost;
    lensedDiskMat.uniforms.uTime.value = elapsed * speed;
    lensedDiskMat.uniforms.uBoost.value = boost;
    gridMat.uniforms.uTime.value = elapsed * speed;
    gridMat.uniforms.uBoost.value = boost;

    if (overdrive !== lastOverdrive) {
      lastOverdrive = overdrive;
      dmailMat.map = overdrive ? dmailTexOverdrive : dmailTexNormal;
      dmailMat.needsUpdate = true;
    }

    // Backward-spinning analog clock hands (counter-clockwise = positive Z!)
    minHandPivot.rotation.z = elapsed * 2.8 * speed;
    hourHandPivot.rotation.z = elapsed * (2.8 / 12) * speed - 0.8;
    colliderRingMat.opacity = overdrive ? 0.42 + 0.18 * Math.sin(elapsed * 8) : 0.05;
    colliderRing.rotation.z = -elapsed * 0.8 * speed;

    stars.rotation.y = elapsed * 0.012;
    limbGlow.scale.set(2.35 + Math.sin(elapsed * 2.1) * 0.14 * boost, 2.05 + Math.sin(elapsed * 2.1) * 0.12 * boost, 1);
    dmailSprite.position.y = 1.05 + Math.sin(elapsed * 2.0) * 0.04;

    // Spiral golden spacetime dust particles along the curved Einstein-Rosen gravity fabric
    const fAttr = fabGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fabCount; i++) {
      const s = fabSeeds[i];
      const ang = s.ang0 + elapsed * s.speed * speed;
      const r = s.r0;
      const y = -0.68 - 3.15 / (1 + r * r * 0.44) - 0.42 * Math.exp(-r * 0.32);
      fAttr.setXYZ(i, 0.32 + Math.cos(ang) * r, y, Math.sin(ang) * r);
    }
    fAttr.needsUpdate = true;

    // Stream warm-gold 36B D-Mail shards into Gargantua's relativistic throat
    packets.forEach((p, idx) => {
      const f = (elapsed * 0.42 * speed + p.offset) % 1;
      const x = THREE.MathUtils.lerp(-2.78, 0.32, Math.pow(f, 0.84));
      const spiralR = (1 - f) * 0.44 + 0.08;
      const ang = f * 12.0 + p.lane * 0.95;
      const y = 0.12 + Math.sin(f * Math.PI) * 0.46 + Math.sin(ang) * spiralR * 0.44;
      const z = (1 - f) * 0.45 + Math.cos(ang) * spiralR * 0.44;
      p.mesh.position.set(x, y, z);
      p.mesh.rotation.set(elapsed * 3.0 + idx, elapsed * 2.2, idx);
      const sc = Math.sin(f * Math.PI) * (0.62 + 0.52 * (1 - f));
      p.mesh.scale.setScalar(Math.max(0.01, sc));
    });

    const backT = (elapsed * 0.35 * speed) % 1;
    pulseWrap.position.x = THREE.MathUtils.lerp(2.6, -2.6, backT);
  };

  return { scene, update };
}
