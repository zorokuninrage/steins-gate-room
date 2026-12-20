// Ported from cartoon-shorts-kit (kit/ink.ts)
// Inverted-hull ink outlines using smoothed shared-position vertex normals (`nInk`), so rounded/hard boxes never split open at corners.
import * as THREE from 'three';

export const INK = {
  color: new THREE.Color('#18181c'),
  enabled: false,
};

export type InkOpts = {
  width?: number;
  min?: number;
  max?: number;
  filter?: (m: THREE.Mesh) => boolean;
};

const VERT = /* glsl */ `
attribute vec3 nInk;
uniform float uG, uMin, uMax;
uniform vec2 uRes;
#include <common>
#include <fog_pars_vertex>
void main() {
  vec4 mvPosition = vec4(position, 1.0);
  vec3 n = nInk;
  #ifdef USE_INSTANCING
    mvPosition = instanceMatrix * mvPosition;
    n = mat3(instanceMatrix) * n;
  #endif
  mvPosition = modelViewMatrix * mvPosition;
  n = normalMatrix * n;
  gl_Position = projectionMatrix * mvPosition;
  vec2 d = n.xy;
  float l = length(d);
  d = l > 1e-5 ? d / l : vec2(0.0);
  float k = uRes.y / 1080.0;
  float px = clamp(uG * projectionMatrix[1][1] * uRes.y * 0.5 / max(gl_Position.w, 1e-3), uMin * k, uMax * k);
  gl_Position.xy += d * px * 2.0 / max(uRes, vec2(1.0)) * gl_Position.w;
  #include <fog_vertex>
}`;

const FRAG = /* glsl */ `
uniform vec3 uColor;
#include <common>
#include <fog_pars_fragment>
void main() {
  gl_FragColor = vec4(uColor, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

const done = new WeakSet<THREE.BufferGeometry>();

export const inkNormals = (g: THREE.BufferGeometry) => {
  if (done.has(g) || !g.attributes.position) return;
  done.add(g);
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position as THREE.BufferAttribute;
  const nn = g.attributes.normal as THREE.BufferAttribute;
  const N = p.count;
  const out = new Float32Array(N * 3);
  const map = new Map<string, number[]>();

  for (let i = 0; i < N; i++) {
    const k = `${Math.round(p.getX(i) * 1000)},${Math.round(p.getY(i) * 1000)},${Math.round(p.getZ(i) * 1000)}`;
    const a = map.get(k);
    if (a) a.push(i);
    else map.set(k, [i]);
  }
  for (const ids of map.values()) {
    let x = 0;
    let y = 0;
    let z = 0;
    for (const i of ids) {
      x += nn.getX(i);
      y += nn.getY(i);
      z += nn.getZ(i);
    }
    const l = Math.hypot(x, y, z) || 1;
    for (const i of ids) {
      out[i * 3] = x / l;
      out[i * 3 + 1] = y / l;
      out[i * 3 + 2] = z / l;
    }
  }
  g.setAttribute('nInk', new THREE.BufferAttribute(out, 3));
};

const sharedRes = new THREE.Vector2(1440, 900);

export const inkOutline = (root: THREE.Object3D, o: InkOpts = {}) => {
  const cfg = {
    width: o.width ?? 0.011,
    min: o.min ?? 1.2,
    max: o.max ?? 3.6,
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.BackSide,
    fog: true,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      uColor: { value: INK.color },
      uG: { value: cfg.width },
      uMin: { value: cfg.min },
      uMax: { value: cfg.max },
      uRes: { value: sharedRes },
    },
  });

  const list: THREE.Mesh[] = [];
  const walk = (ob: THREE.Object3D) => {
    if (ob.userData.noInk || ob.userData.isInk) return;
    const me = ob as THREE.Mesh;
    if (me.isMesh && !(ob as unknown as { isSprite?: boolean }).isSprite) list.push(me);
    ob.children.forEach(walk);
  };
  walk(root);

  const out: THREE.Mesh[] = [];
  for (const me of list) {
    const mt = (Array.isArray(me.material) ? me.material[0] : me.material) as THREE.Material & {
      isShaderMaterial?: boolean;
      isMeshBasicMaterial?: boolean;
    };
    if (!mt || mt.transparent || mt.isShaderMaterial || mt.isMeshBasicMaterial || mt.side !== THREE.FrontSide || !me.visible) {
      continue;
    }
    if (o.filter && !o.filter(me)) continue;
    inkNormals(me.geometry);

    const im = me as unknown as THREE.InstancedMesh;
    let c: THREE.Mesh;
    if (im.isInstancedMesh) {
      const q = new THREE.InstancedMesh(me.geometry, mat, im.count);
      q.instanceMatrix = im.instanceMatrix;
      q.onBeforeRender = (r) => {
        q.count = im.count;
        r.getDrawingBufferSize(sharedRes);
      };
      c = q;
    } else {
      c = new THREE.Mesh(me.geometry, mat);
      c.onBeforeRender = (r) => {
        r.getDrawingBufferSize(sharedRes);
      };
    }
    c.userData.isInk = true;
    c.castShadow = false;
    c.receiveShadow = false;
    c.frustumCulled = me.frustumCulled;
    c.renderOrder = me.renderOrder;
    c.visible = INK.enabled;
    me.add(c);
    out.push(c);
  }
  return out;
};

export const setInkVisible = (root: THREE.Object3D, enabled: boolean) => {
  INK.enabled = enabled;
  root.traverse((o) => {
    if (o.userData.isInk) o.visible = enabled;
  });
};
