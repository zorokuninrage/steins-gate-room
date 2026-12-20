// Photorealistic PBR material factory backed by statically imported real-life textures (/src/assets/images/).
// Each source image is fetched & decoded ONCE, synthesized on 512px canvases into:
//   - sRGB albedo map
//   - real Sobel X/Y tangent-space normalMap (linear NoColorSpace)
//   - material-calibrated grayscale roughnessMap (linear NoColorSpace) with base scalar roughness = 1.0
// Exports waitForAiMaterials() so frame-by-frame capture and PNG export wait until all textures are decoded.
import * as THREE from 'three';
import akibaTileUrl from '../assets/images/akiba_concrete_tile_1797441663097.jpg';
import akibaSkyUrl from '../assets/images/akiba_summer_sky_1797441666517.jpg';
import darkBrickUrl from '../assets/images/dark_brick_alley_1797501379361.jpg';
import hallwayTileUrl from '../assets/images/hallway_tile_floor_1797501383189.jpg';
import kawaraRoofTilesUrl from '../assets/images/kawara_roof_tiles_1797524254552.jpg';
import brushedMetalUrl from '../assets/images/lab_concrete_metal_1797441661533.jpg';
import sofaFabricUrl from '../assets/images/lab_fabric_sofa_1797441661836.jpg';
import wallPlasterUrl from '../assets/images/lab_wall_plaster_1797441660379.jpg';
import woodFloorUrl from '../assets/images/lab_wood_floor_1797441662982.jpg';
import shrineConcreteWallUrl from '../assets/images/shrine_concrete_wall_1797524253200.jpg';
import shrineHorizonUrl from '../assets/images/shrine_horizon_panorama_1797501377533.jpg';
import shrineMossyStoneUrl from '../assets/images/shrine_mossy_stone_1797501375848.jpg';
import shrineRakedGravelUrl from '../assets/images/shrine_raked_gravel_1797501377716.jpg';
import subwayAsphaltUrl from '../assets/images/subway_wet_asphalt_1797501379537.jpg';
import tokyoOfficeFacadeUrl from '../assets/images/tokyo_office_facade_1797524251589.jpg';
import tokyoRoadAsphaltUrl from '../assets/images/tokyo_road_asphalt_1797524253279.jpg';
import {
  NORMAL_STRENGTHS,
  bumpScaleToNormalScale,
  deriveNormalPixels,
  deriveRoughnessPixels,
  type RoughProfile,
} from './pbrDerive';

// Prevent WebGL/SwiftShader NaN pixels in Three.js perturbNormalArb() when grazing/sub-pixel
// bump-mapped triangles (e.g. paintedWood) yield fDet == 0 && vGrad == 0.
if (
  typeof THREE.ShaderChunk.bumpmap_pars_fragment === 'string' &&
  THREE.ShaderChunk.bumpmap_pars_fragment.includes('return normalize( abs( fDet ) * surf_norm - vGrad );')
) {
  THREE.ShaderChunk.bumpmap_pars_fragment = THREE.ShaderChunk.bumpmap_pars_fragment.replace(
    'return normalize( abs( fDet ) * surf_norm - vGrad );',
    'vec3 _pn = abs( fDet ) * surf_norm - vGrad; return dot( _pn, _pn ) > 1e-12 ? normalize( _pn ) : surf_norm;'
  );
}

export const AI_TEX_PATHS = {
  woodFloor: woodFloorUrl,
  wallPlaster: wallPlasterUrl,
  brushedMetal: brushedMetalUrl,
  sofaFabric: sofaFabricUrl,
  akibaTile: akibaTileUrl,
  akibaSky: akibaSkyUrl,
  shrineMossyStone: shrineMossyStoneUrl,
  shrineRakedGravel: shrineRakedGravelUrl,
  shrineHorizon: shrineHorizonUrl,
  hallwayTile: hallwayTileUrl,
  subwayAsphalt: subwayAsphaltUrl,
  darkBrick: darkBrickUrl,
  tokyoOfficeFacade: tokyoOfficeFacadeUrl,
  tokyoRoadAsphalt: tokyoRoadAsphaltUrl,
  shrineConcreteWall: shrineConcreteWallUrl,
  kawaraRoofTiles: kawaraRoofTilesUrl,
} as const;

const DERIVED_SIZE = 512;

const imageCache = new Map<string, HTMLImageElement>();
const imageCallbacks = new Map<string, ((img: HTMLImageElement) => void)[]>();
const sourcePixelsCache = new Map<string, Uint8ClampedArray>();
const roughCanvasCache = new Map<string, HTMLCanvasElement>();
const normalCanvasCache = new Map<string, HTMLCanvasElement>();
const textureCache = new Map<string, THREE.Texture>();
const pendingLoads = new Set<Promise<void>>();

function trackLoad(p: Promise<void>): Promise<void> {
  pendingLoads.add(p);
  p.finally(() => {
    pendingLoads.delete(p);
  });
  return p;
}

/**
 * Wait until all queued AI material & sky images have finished loading, decoding,
 * synthesizing 512px normal/roughness maps, and attaching to materials.
 */
export async function waitForAiMaterials(): Promise<void> {
  while (pendingLoads.size > 0) {
    await Promise.all(Array.from(pendingLoads));
  }
}

function onImageReady(path: string, cb: (img: HTMLImageElement) => void) {
  const cached = imageCache.get(path);
  if (cached) {
    cb(cached);
    return;
  }
  let list = imageCallbacks.get(path);
  if (!list) {
    list = [];
    imageCallbacks.set(path, list);
    const loadPromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const finish = () => {
        imageCache.set(path, img);
        const pending = imageCallbacks.get(path);
        if (pending) {
          pending.forEach((fn) => fn(img));
          pending.length = 0;
        }
        resolve();
      };
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(finish, finish);
        } else {
          finish();
        }
      };
      img.onerror = () => {
        const pending = imageCallbacks.get(path);
        if (pending) pending.length = 0;
        resolve();
      };
      img.src = path;
    });
    trackLoad(loadPromise);
  }
  list.push(cb);
}

/** Sample source image once onto a shared 512x512 RGBA pixel array for both roughness and normal synthesis */
function getSourcePixels512(path: string, img: HTMLImageElement): Uint8ClampedArray {
  const hit = sourcePixelsCache.get(path);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = DERIVED_SIZE;
  c.height = DERIVED_SIZE;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0, DERIVED_SIZE, DERIVED_SIZE);
  const px = g.getImageData(0, 0, DERIVED_SIZE, DERIVED_SIZE).data;
  sourcePixelsCache.set(path, px);
  return px;
}

/** Synthesize a 512px physically calibrated grayscale roughnessMap from source albedo luminance */
function getDerivedRoughCanvas(path: string, img: HTMLImageElement, profile: RoughProfile): HTMLCanvasElement {
  const key = `${path}::${profile}`;
  const hit = roughCanvasCache.get(key);
  if (hit) return hit;

  const srcPx = getSourcePixels512(path, img);
  const roughPx = deriveRoughnessPixels(srcPx, profile);

  const c = document.createElement('canvas');
  c.width = DERIVED_SIZE;
  c.height = DERIVED_SIZE;
  const g = c.getContext('2d')!;
  const imgData = g.createImageData(DERIVED_SIZE, DERIVED_SIZE);
  imgData.data.set(roughPx);
  g.putImageData(imgData, 0, 0);
  roughCanvasCache.set(key, c);
  return c;
}

/** Synthesize a 512px seamless Sobel X/Y tangent-space normalMap from source luminance */
function getDerivedNormalCanvas(path: string, img: HTMLImageElement, profile: RoughProfile): HTMLCanvasElement {
  const key = `${path}::${profile}`;
  const hit = normalCanvasCache.get(key);
  if (hit) return hit;

  const srcPx = getSourcePixels512(path, img);
  const normalPx = deriveNormalPixels(srcPx, DERIVED_SIZE, DERIVED_SIZE, NORMAL_STRENGTHS[profile]);

  const c = document.createElement('canvas');
  c.width = DERIVED_SIZE;
  c.height = DERIVED_SIZE;
  const g = c.getContext('2d')!;
  const imgData = g.createImageData(DERIVED_SIZE, DERIVED_SIZE);
  imgData.data.set(normalPx);
  g.putImageData(imgData, 0, 0);
  normalCanvasCache.set(key, c);
  return c;
}

function buildTexFromSource(
  cacheKey: string,
  source: HTMLImageElement | HTMLCanvasElement,
  rx: number,
  ry: number,
  srgb: boolean,
  clamp = false
): THREE.Texture {
  const qx = Math.max(0.25, Math.round(rx * 4) / 4);
  const qy = Math.max(0.25, Math.round(ry * 4) / 4);
  const fullKey = `${cacheKey}::${qx}x${qy}::${srgb ? 's' : 'l'}::${clamp ? 'c' : 'r'}`;
  const hit = textureCache.get(fullKey);
  if (hit) return hit;

  const tex = new THREE.Texture(source);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(qx, qy);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  textureCache.set(fullKey, tex);
  return tex;
}

function attachAiMaps<T extends THREE.MeshStandardMaterial>(
  mat: T,
  path: string,
  rx: number,
  ry: number,
  profile: RoughProfile,
  normalStrengthScale = 0.85
): T {
  // Base scalar roughness MUST be 1.0 so the calibrated roughnessMap controls exact matte-vs-glossy contrast
  mat.roughness = 1.0;
  mat.normalMapType = THREE.TangentSpaceNormalMap;
  mat.normalScale.set(normalStrengthScale, normalStrengthScale);

  onImageReady(path, (img) => {
    mat.map = buildTexFromSource(`${path}:albedo`, img, rx, ry, true);
    const normalCanvas = getDerivedNormalCanvas(path, img, profile);
    mat.normalMap = buildTexFromSource(`${path}:normal:${profile}`, normalCanvas, rx, ry, false);
    const roughCanvas = getDerivedRoughCanvas(path, img, profile);
    mat.roughnessMap = buildTexFromSource(`${path}:rough:${profile}`, roughCanvas, rx, ry, false);
    mat.needsUpdate = true;
  });
  return mat;
}

export function aiWoodMat(
  rx = 2,
  ry = 2,
  tint = '#ffffff',
  _roughness = 0.72,
  bumpScale = 0.024
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.04,
    clearcoat: 0.22,
    clearcoatRoughness: 0.36,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.woodFloor, rx, ry, 'wood', bumpScaleToNormalScale(bumpScale));
}

export function aiWallMat(
  rx = 3,
  ry = 1.5,
  tint = '#f5efe6',
  _roughness = 0.96
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.0,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.wallPlaster, rx, ry, 'plaster', 0.65);
}

export function aiMetalMat(
  rx = 1,
  ry = 1,
  tint = '#d8dee6',
  _roughness = 0.48,
  metalness = 0.72
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 1.0,
    metalness,
    clearcoat: 0.14,
    clearcoatRoughness: 0.28,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.brushedMetal, rx, ry, 'metal', 0.55);
}

export function aiSofaFabricMat(
  rx = 2,
  ry = 2,
  tint = '#e6e0d2'
): THREE.MeshPhysicalMaterial {
  const baseCol = new THREE.Color(tint);
  const sheenCol = baseCol.clone().lerp(new THREE.Color('#fff5e4'), 0.42);
  const mat = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.0,
    sheen: 0.68,
    sheenRoughness: 0.72,
    sheenColor: sheenCol,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.sofaFabric, rx, ry, 'fabric', 0.85);
}

export function aiAkibaTileMat(
  rx = 3,
  ry = 5,
  tint = '#ffffff'
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.06,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.akibaTile, rx, ry, 'tile', 0.85);
}

export function aiMossyStoneMat(
  rx = 2,
  ry = 2,
  tint = '#e8eae4',
  bumpScale = 0.048
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.02,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.shrineMossyStone, rx, ry, 'stone', bumpScaleToNormalScale(bumpScale));
}

export function aiGravelMat(
  rx = 6,
  ry = 6,
  tint = '#ebe6dc',
  bumpScale = 0.042
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.0,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.shrineRakedGravel, rx, ry, 'stone', bumpScaleToNormalScale(bumpScale));
}

export function aiHallwayTileMat(
  rx = 2.5,
  ry = 12,
  tint = '#b4bcc6'
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.06,
    clearcoat: 0.22,
    clearcoatRoughness: 0.34,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.hallwayTile, rx, ry, 'tile', 0.72);
}

export function aiWetAsphaltMat(
  rx = 3,
  ry = 6,
  tint = '#a4aab4'
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.08,
    clearcoat: 0.36,
    clearcoatRoughness: 0.24,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.subwayAsphalt, rx, ry, 'asphalt', 1.05);
}

export function aiDarkBrickMat(
  rx = 3,
  ry = 2,
  tint = '#d4cbc4'
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.02,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.darkBrick, rx, ry, 'brick', 1.15);
}

export function aiTokyoFacadeMat(
  rx = 1.5,
  ry = 2.5,
  tint = '#ffffff'
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.14,
    clearcoat: 0.24,
    clearcoatRoughness: 0.28,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.tokyoOfficeFacade, rx, ry, 'facade', 0.92);
}

export function aiTokyoRoadMat(
  rx = 3.0,
  ry = 14.0,
  tint = '#c4c8ce'
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.02,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.tokyoRoadAsphalt, rx, ry, 'stone', 0.95);
}

export function aiConcreteWallMat(
  rx = 3.0,
  ry = 1.2,
  tint = '#dcded8',
  bumpScale = 0.046
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.02,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.shrineConcreteWall, rx, ry, 'stone', bumpScaleToNormalScale(bumpScale));
}

export function aiKawaraRoofMat(
  rx = 3.2,
  ry = 2.2,
  tint = '#d2d8e0',
  bumpScale = 0.056
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 1.0,
    metalness: 0.12,
    clearcoat: 0.26,
    clearcoatRoughness: 0.34,
  });
  return attachAiMaps(mat, AI_TEX_PATHS.kawaraRoofTiles, rx, ry, 'kawara', bumpScaleToNormalScale(bumpScale));
}

const skyLoader = new THREE.TextureLoader();

function loadTrackedSkyTexture(url: string, repeatX: boolean): THREE.Texture {
  let resolveLoad!: () => void;
  const p = new Promise<void>((resolve) => {
    resolveLoad = resolve;
  });
  trackLoad(p);
  const tex = skyLoader.load(
    url,
    () => resolveLoad(),
    undefined,
    () => resolveLoad()
  );
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = repeatX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

let cachedAkibaSkyTex: THREE.Texture | null = null;
export function loadAkibaSkyTexture(): THREE.Texture {
  if (!cachedAkibaSkyTex) {
    cachedAkibaSkyTex = loadTrackedSkyTexture(AI_TEX_PATHS.akibaSky, false);
  }
  return cachedAkibaSkyTex;
}

let cachedShrineHorizonTex: THREE.Texture | null = null;
export function loadShrineHorizonTexture(): THREE.Texture {
  if (!cachedShrineHorizonTex) {
    cachedShrineHorizonTex = loadTrackedSkyTexture(AI_TEX_PATHS.shrineHorizon, true);
  }
  return cachedShrineHorizonTex;
}
