// Ported from cartoon-shorts-kit (kit/light.ts & examples/pirate_ship/lights.ts)
// Painted 3-step afternoon sky with towering summer cumulonimbus clouds, soft contact shadows, and RoomEnvironment reflections.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const createPaintedSky = (
  skyTop = '#2f78cf',
  horizon = '#ffd9b0',
  sunDir = new THREE.Vector3(-0.62, 0.36, -0.68).normalize(),
  halo = 0.85
) => {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(skyTop) },
      uHor: { value: new THREE.Color(horizon) },
      uSun: { value: sunDir.clone().normalize() },
      uHalo: { value: halo },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position.z = gl_Position.w;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uHor;
      uniform vec3 uSun;
      uniform float uHalo;
      uniform float uTime;
      varying vec3 vDir;

      float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ns(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x),
          mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) {
          v += a * ns(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        // Three-step painted sky gradient (horizon -> warm cream -> sky azure -> deep zenith blue)
        // Avoids muddy grey-pink midpoint as documented in cartoon-shorts-kit lights.ts
        vec3 cream = vec3(1.0, 0.94, 0.83);
        vec3 midBlue = vec3(0.42, 0.72, 0.96);
        vec3 c = h < 0.05
          ? mix(uHor, cream, h / 0.05)
          : (h < 0.22
            ? mix(cream, midBlue, smoothstep(0.05, 0.22, h))
            : mix(midBlue, uTop, pow((h - 0.22) / 0.78, 0.72)));

        float s = max(dot(d, normalize(uSun)), 0.0);

        // Towering summer Akihabara cumulonimbus clouds
        vec2 uv = d.xz / max(d.y + 0.14, 0.06) * 1.1 + vec2(uTime * 0.012, 0.0);
        float n = fbm(uv * 0.85 + vec2(2.7, 1.4));
        float billow = fbm(uv * 1.75 + vec2(5.2, 3.1));
        float mask = smoothstep(0.46, 0.68, n) * smoothstep(0.02, 0.16, d.y);
        vec3 cloudBase = vec3(0.86, 0.78, 0.76);
        vec3 cloudLit = vec3(1.0, 0.98, 0.93);
        vec3 cloud = mix(cloudBase, cloudLit, smoothstep(0.42, 0.78, billow));
        cloud += vec3(0.45, 0.28, 0.12) * pow(s, 5.0) * 0.7;
        c = mix(c, cloud, mask * 0.92);

        // Painted sun glow + crisp disc
        c += uHalo * (
          vec3(1.0, 0.75, 0.44) * (0.24 * pow(s, 10.0) + 0.65 * pow(s, 96.0)) +
          vec3(2.4, 2.0, 1.4) * smoothstep(0.9988, 0.9995, s)
        );
        if (d.y < 0.0) c = mix(uHor, vec3(0.58, 0.62, 0.72), clamp(-d.y * 4.0, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 16), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.userData.noInk = true;
  return { mesh, mat };
};

let sharedBlobTex: THREE.CanvasTexture | null = null;
export const getBlobTex = () => {
  if (sharedBlobTex) return sharedBlobTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.72)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  sharedBlobTex = new THREE.CanvasTexture(c);
  return sharedBlobTex;
};

/** Soft painted contact shadow under furniture & props so nothing floats */
export const contactShadow = (
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  rx: number,
  rz: number,
  opacity = 0.44,
  color = '#241a2b'
) => {
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    alphaMap: getBlobTex(),
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, rz * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y + 0.008, z);
  mesh.userData.noInk = true;
  parent.add(mesh);
  return mesh;
};

export const buildStudioEnvironment = (renderer: THREE.WebGLRenderer) => {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return env;
};

export type SkyEnvPreset = 'afternoon' | 'dusk' | 'wwiii' | 'sunrise';

/**
 * Generate a sky-matched PMREM reflection cubemap directly from createPaintedSky()
 * so outdoor windows, commuter trains, roofs, and brushed metal reflect the actual sky,
 * twilight sunset, or WWIII crimson fireline instead of white interior studio walls.
 */
export const buildSkyEnvironment = (renderer: THREE.WebGLRenderer, preset: SkyEnvPreset = 'afternoon') => {
  const configs: Record<
    SkyEnvPreset,
    { top: string; horizon: string; sunDir: THREE.Vector3; halo: number; ground: string; fireRim?: string }
  > = {
    afternoon: {
      top: '#246ec8',
      horizon: '#ffd6a8',
      sunDir: new THREE.Vector3(-0.62, 0.36, -0.68),
      halo: 0.95,
      ground: '#5d534a',
    },
    dusk: {
      top: '#1e2c5c',
      horizon: '#ee7c48',
      sunDir: new THREE.Vector3(-0.52, 0.18, -0.82),
      halo: 0.85,
      ground: '#2c2536',
    },
    wwiii: {
      top: '#1e2836',
      horizon: '#e84818',
      sunDir: new THREE.Vector3(0.0, 0.08, -0.98),
      halo: 0.65,
      ground: '#241b1c',
      fireRim: '#ff4e1a',
    },
    sunrise: {
      top: '#3878c4',
      horizon: '#ffc478',
      sunDir: new THREE.Vector3(0.35, 0.24, -0.9),
      halo: 1.0,
      ground: '#5a4a3c',
    },
  };

  const cfg = configs[preset];
  const envScene = new THREE.Scene();
  const { mesh: skyMesh, mat: skyMat } = createPaintedSky(cfg.top, cfg.horizon, cfg.sunDir, cfg.halo);
  skyMesh.scale.setScalar(0.15);
  envScene.add(skyMesh);

  // Add subtle ground bounce hemisphere dome below horizon so downward reflections feel grounded
  const groundGeo = new THREE.SphereGeometry(38, 20, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5);
  const groundMat = new THREE.MeshBasicMaterial({ color: cfg.ground, side: THREE.BackSide });
  const groundDome = new THREE.Mesh(groundGeo, groundMat);
  envScene.add(groundDome);

  let fireBandMesh: THREE.Mesh | null = null;
  if (cfg.fireRim) {
    const bandGeo = new THREE.CylinderGeometry(32, 32, 7.5, 24, 1, true);
    const bandMat = new THREE.MeshBasicMaterial({
      color: cfg.fireRim,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.68,
    });
    fireBandMesh = new THREE.Mesh(bandGeo, bandMat);
    fireBandMesh.position.y = 1.2;
    envScene.add(fireBandMesh);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(envScene, 0.025).texture;
  pmrem.dispose();

  skyMesh.geometry.dispose();
  skyMat.dispose();
  groundGeo.dispose();
  groundMat.dispose();
  if (fireBandMesh) {
    fireBandMesh.geometry.dispose();
    (fireBandMesh.material as THREE.Material).dispose();
  }
  return env;
};

export type DarkEnvPreset = 'night' | 'cosmic';

/**
 * Generate a low-key tinted PMREM environment for dark/nocturnal scenes (Subway, SERN Alley,
 * Radio Kaikan 8F Hallway, Black Hole) so wet asphalt, floor tiles, and metal reflect moody
 * cool-slate fluorescent or warm amber tones instead of bright white studio walls.
 */
export const buildDarkEnvironment = (renderer: THREE.WebGLRenderer, preset: DarkEnvPreset = 'night') => {
  const envScene = new THREE.Scene();
  const isNight = preset === 'night';
  envScene.background = new THREE.Color(isNight ? '#0a1019' : '#080403');

  const disposables: { geo: THREE.BufferGeometry; mat: THREE.Material }[] = [];
  const addStrip = (w: number, h: number, d: number, color: string, x: number, y: number, z: number) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    envScene.add(mesh);
    disposables.push({ geo, mat });
  };

  if (isNight) {
    // Cool dark urban tunnel shell with realistic overhead fluorescent tubes & distant warm sodium bounce (zero white walls)
    addStrip(14, 0.35, 2.4, '#7fb8b0', 0, 5.8, 0);
    addStrip(10, 0.25, 1.5, '#5d86a4', -4.2, 4.6, -5.5);
    addStrip(8, 2.0, 0.25, '#46627c', 0, 1.4, -7.2);
    addStrip(6, 1.4, 0.25, '#5c3c28', 6.5, 0.6, 2.0);
    addStrip(16, 0.2, 16, '#0d131c', 0, -4.5, 0);
  } else {
    // Deep cosmic void with subtle molten-gold Gargantua horizon reflection band
    addStrip(14, 0.45, 0.45, '#7a4218', 0, 0.4, -6.5);
    addStrip(12, 0.25, 0.35, '#4e280e', 0, 3.2, -5.2);
    addStrip(12, 0.25, 0.35, '#3b1e0a', 0, -2.6, -5.2);
    addStrip(4, 3.2, 0.3, '#241c24', 6.2, 1.2, 2.5);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(envScene, 0.045).texture;
  pmrem.dispose();

  for (const d of disposables) {
    d.geo.dispose();
    d.mat.dispose();
  }
  return env;
};
