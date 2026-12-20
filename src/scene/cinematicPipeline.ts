// Blender-EEVEE Cinematic Post-Processing Pipeline helpers:
// Calibrated GTAO profiles, dynamic camera Depth-of-Field tuning, opaque-only depth-pass filtering
// (so transparent glass domes/sunbeams never corrupt AO or Bokeh depth buffers), and final Filmic Grading Shader.
import * as THREE from 'three';
import type { Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import type { SetKind } from './shots';

export interface GtaoSceneConfig {
  enabled: boolean;
  blendIntensity: number;
  radius: number;
  samples: number;
  distanceExponent: number;
  thickness: number;
  scale: number;
}

export interface DofSceneConfig {
  enabled: boolean;
  focus: number;
  aperture: number;
  maxblur: number;
}

const MACRO_PRESET_IDS = new Set<string>([
  'meter-hero',
  'meter-angle',
  'meter-tubes',
  'sub-watch',
  'lab-phonewave',
  'lab-timeleap',
  'hall-fire',
  'hall-taser',
  'shrine-props',
]);

export interface CameraClipPlanes {
  near: number;
  far: number;
}

/**
 * Computes tight scene-matched camera near/far clip planes to maximize 24-bit depth buffer
 * precision and completely prevent Z-fighting & GTAO depth-banding flicker.
 */
export function computeCameraClipPlanes(sceneId: SetKind, presetId: string): CameraClipPlanes {
  if (sceneId === 'meter' || presetId === 'sub-watch' || presetId === 'hall-fire' || presetId === 'hall-taser') {
    return { near: 0.06, far: 65 };
  }
  if (sceneId === 'hallway' || (sceneId === 'subway' && presetId !== 'sub-alley')) {
    return { near: 0.18, far: 115 };
  }
  if (sceneId === 'blackhole') {
    return { near: 0.2, far: 140 };
  }
  if (sceneId === 'lab' || sceneId === 'crosssection' || presetId === 'sub-alley') {
    // Interior/cutaway sets looking directly out onto the 1.2km Akihabara city & sky dome
    return { near: 0.12, far: 2600 };
  }
  if (sceneId === 'worldline') {
    return { near: 0.25, far: 2600 };
  }
  // Full-scale 1.2km outdoor city & Yanabayashi Shrine + 1800m horizon skyline + 2250m sky dome
  return { near: 0.35, far: 2600 };
}

/** Returns calibrated ground-truth AO settings per Steins;Gate scene (disabled on cosmic/void sets). */
export function computeGtaoConfig(sceneId: SetKind): GtaoSceneConfig {
  switch (sceneId) {
    case 'blackhole':
    case 'worldline':
      return {
        enabled: false,
        blendIntensity: 0,
        radius: 0.5,
        samples: 16,
        distanceExponent: 1.5,
        thickness: 1.0,
        scale: 1.0,
      };
    case 'meter':
      return {
        enabled: true,
        blendIntensity: 0.9,
        radius: 0.45,
        samples: 16,
        distanceExponent: 1.7,
        thickness: 0.8,
        scale: 1.0,
      };
    case 'shrine':
    case 'akihabara':
      return {
        enabled: true,
        blendIntensity: 0.96,
        radius: 0.72,
        samples: 16,
        distanceExponent: 1.5,
        thickness: 1.15,
        scale: 1.0,
      };
    case 'lab':
    case 'hallway':
    case 'crosssection':
      return {
        enabled: true,
        blendIntensity: 0.98,
        radius: 0.56,
        samples: 16,
        distanceExponent: 1.6,
        thickness: 1.0,
        scale: 1.0,
      };
    case 'subway':
      return {
        enabled: true,
        blendIntensity: 0.92,
        radius: 0.62,
        samples: 16,
        distanceExponent: 1.55,
        thickness: 1.05,
        scale: 1.0,
      };
  }
}

/**
 * Computes dynamic BokehPass parameters tracking the camera-to-target focus distance.
 * Automatically disables DoF while user is actively orbiting or gliding, and selects
 * gentle architectural aperture (0.00018–0.00035) vs. shallow macro aperture (0.0012).
 */
export function computeCinematicDofConfig(params: {
  sceneId: SetKind;
  presetId: string;
  focusDistance: number;
  userEnabled: boolean;
  isInteracting: boolean;
}): DofSceneConfig {
  const safeFocus = Math.max(0.12, Math.min(220, Number.isFinite(params.focusDistance) ? params.focusDistance : 4.0));
  if (!params.userEnabled || params.isInteracting) {
    return {
      enabled: false,
      focus: safeFocus,
      aperture: 0,
      maxblur: 0,
    };
  }

  if (params.sceneId === 'blackhole' || params.sceneId === 'worldline') {
    // Pure volumetric/shader void sets have empty depth around emissive halos; keep them 100% razor-sharp!
    return {
      enabled: false,
      focus: safeFocus,
      aperture: 0,
      maxblur: 0,
    };
  }

  const isMacro =
    params.sceneId === 'meter' ||
    MACRO_PRESET_IDS.has(params.presetId) ||
    safeFocus < 1.35;

  if (isMacro) {
    return {
      enabled: true,
      focus: safeFocus,
      aperture: 0.0012,
      maxblur: 0.0065,
    };
  }

  if (params.sceneId === 'hallway' || params.sceneId === 'crosssection') {
    // Tight framing where foreground doors/joists sit close to the lens — keep aperture ultra-gentle so foreground stays crisp
    return {
      enabled: true,
      focus: safeFocus,
      aperture: 0.00018,
      maxblur: 0.0024,
    };
  }

  if (params.sceneId === 'akihabara' || params.sceneId === 'shrine') {
    const isExpansiveCity = params.sceneId === 'akihabara' && safeFocus > 20;
    return {
      enabled: true,
      focus: safeFocus,
      aperture: isExpansiveCity ? 0.000035 : 0.00019,
      maxblur: isExpansiveCity ? 0.0012 : 0.0032,
    };
  }

  // Interior architectural wide/medium framing (Lab, Subway platform)
  return {
    enabled: true,
    focus: safeFocus,
    aperture: 0.00024,
    maxblur: 0.0038,
  };
}

export interface MaterialDepthLike {
  transparent?: boolean;
  depthWrite?: boolean;
  alphaTest?: number;
  blending?: number;
}

/**
 * Returns true if a material represents a non-opaque FX/glass/decal overlay that should NOT
 * overwrite depth/normals in GTAOPass or BokehPass override renders.
 * Solid meshes and alpha-cutout foliage cards (alphaTest > 0) return false so they receive real AO & DoF.
 */
export function shouldExcludeFromDepthPass(mat: MaterialDepthLike | MaterialDepthLike[] | null | undefined): boolean {
  if (!mat) return false;
  if (Array.isArray(mat)) {
    return mat.length > 0 && mat.every((m) => shouldExcludeFromDepthPass(m));
  }
  if (mat.blending === THREE.AdditiveBlending) return true;
  const hasCutout = typeof mat.alphaTest === 'number' && mat.alphaTest > 0;
  if (hasCutout && !mat.transparent) return false;
  if (mat.transparent && !hasCutout) return true;
  if (mat.depthWrite === false && !hasCutout) return true;
  return false;
}

/**
 * Wraps a Three.js post-processing pass (GTAOPass or BokehPass) so transparent glass envelopes,
 * volumetric light shafts, contact-shadow decals, sprites, and additive glows are temporarily hidden
 * while the pass renders its depth/normal G-buffer, preventing dark AO boxes or blurred crystal artifacts.
 */
export function wrapPassOpaqueOnly<T extends Pass & { scene: THREE.Scene }>(pass: T): T {
  const originalRender = pass.render.bind(pass);
  pass.render = (
    renderer: THREE.WebGLRenderer,
    writeBuffer: THREE.WebGLRenderTarget,
    readBuffer: THREE.WebGLRenderTarget,
    deltaTime: number,
    maskActive: boolean
  ) => {
    const hidden: THREE.Object3D[] = [];
    pass.scene.traverse((obj) => {
      if (!obj.visible) return;
      if ((obj as THREE.Sprite).isSprite || (obj as THREE.Points).isPoints || (obj as THREE.Line).isLine) {
        obj.visible = false;
        hidden.push(obj);
        return;
      }
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && shouldExcludeFromDepthPass(mesh.material as MaterialDepthLike | MaterialDepthLike[])) {
        obj.visible = false;
        hidden.push(obj);
      }
    });
    try {
      originalRender(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
    } finally {
      for (let i = 0; i < hidden.length; i++) {
        hidden[i].visible = true;
      }
    }
  };
  return pass;
}

/**
 * Lightweight Blender-EEVEE Filmic Compositor ShaderPass placed AFTER OutputPass:
 * - Subtle filmic S-curve contrast preserving highlight rolloff & deep clean shadows
 * - 12% soft corner vignette
 * - 2% animated/seeded fine film grain
 * - Ultra-subtle outer-corner chromatic aberration (0.0008, zero blur at image center)
 */
export const FilmicGradeShader = {
  name: 'FilmicGradeShader',
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0.0 },
    uVignette: { value: 0.12 },
    uGrain: { value: 0.015 },
    uChromatic: { value: 0.0008 },
    uContrast: { value: 0.14 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uChromatic;
    uniform float uContrast;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float r2 = dot(centered, centered);
      float dist = sqrt(r2);

      // Ultra-subtle outer-corner chromatic aberration (0.0008 scaled by r^2 so frame center stays 100% razor-sharp)
      vec2 caOffset = centered * uChromatic * (r2 * 4.0);
      float r = texture2D(tDiffuse, clamp(vUv + caOffset, 0.001, 0.999)).r;
      vec4 centerSample = texture2D(tDiffuse, vUv);
      float g = centerSample.g;
      float b = texture2D(tDiffuse, clamp(vUv - caOffset, 0.001, 0.999)).b;
      vec3 col = vec3(r, g, b);

      // Subtle filmic S-curve contrast (smoothstep Hermite curve blended gently for cinema tonal separation)
      vec3 sCurve = col * col * (3.0 - 2.0 * col);
      col = mix(col, sCurve, uContrast);

      // 12% soft natural cinema corner vignette
      float vig = 1.0 - uVignette * smoothstep(0.28, 0.92, dist * 1.28);
      col *= vig;

      // Subtle 12fps-quantized monochromatic film grain (luma-damped in deep blacks for zero flicker shimmer)
      float seed = fract(floor(uTime * 12.0) * 0.381966);
      float n = hash12(gl_FragCoord.xy + seed * 437.0) - 0.5;
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      float grainMask = smoothstep(0.04, 0.22, luma) * (1.0 - smoothstep(0.88, 1.0, luma) * 0.5);
      col += vec3(n * uGrain * grainMask);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), centerSample.a);
    }
  `,
};
