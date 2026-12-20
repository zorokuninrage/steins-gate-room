// Unified One-World 1.2km Akihabara 3D Studio Engine (1 unit = 1 meter).
// Mounts AkihabaraCity + all 9 WorldZone sets inside ONE continuous Three.js worldScene,
// with a single shared shadow-casting sun light, 0.8s mood lerping, 55m proximity culling,
// WorldDirector C1 camera fly-throughs, Free-Roam WASD+Q/E drone movement, and preserved HDR EffectComposer.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { setInkVisible } from '../kit/ink';
import {
  buildDarkEnvironment,
  buildSkyEnvironment,
  buildStudioEnvironment,
  type DarkEnvPreset,
  type SkyEnvPreset,
} from '../kit/sky';
import { waitForAiMaterials } from './aiMaterials';
import {
  FilmicGradeShader,
  computeCameraClipPlanes,
  computeCinematicDofConfig,
  computeGtaoConfig,
  wrapPassOpaqueOnly,
} from './cinematicPipeline';
import {
  CITY_MOOD_PALETTES,
  buildAkihabaraCity,
  type AkihabaraCityHandle,
  type CityMoodPalette,
} from './city/AkihabaraCity';
import {
  SCENES,
  getSceneById,
  type AkibaMoodId,
  type CameraPreset,
  type CrossSectionModeId,
  type HallwayMoodId,
  type LabMoodId,
  type MeterBackdropId,
  type MeterModeId,
  type SceneCatalogItem,
  type SceneId,
  type ShrineMoodId,
  type SubwayModeId,
} from './scenes';
import { createAkihabaraSet, type InteractiveAkihabaraSet } from './sets/AkihabaraSet';
import { createBlackHoleSet, type InteractiveBlackHoleSet } from './sets/BlackHoleSet';
import { createCrossSectionSet, type InteractiveCrossSectionSet } from './sets/CrossSectionSet';
import { createHallwaySet, type InteractiveHallwaySet } from './sets/HallwaySet';
import { createLabSet, type InteractiveLabSet } from './sets/LabSet';
import { createMeterSet, type InteractiveMeterSet } from './sets/MeterSet';
import { createShrineSet, type InteractiveShrineSet } from './sets/ShrineSet';
import { createSubwaySet, type InteractiveSubwaySet } from './sets/SubwayWatchSet';
import { createWorldLineSet, type InteractiveWorldLineSet } from './sets/WorldLineSet';
import type { SetKind } from './shots';
import {
  WorldFlightRunner,
  buildCityTourPlan,
  buildFlightPlan,
  requiresCutTransition,
  type CameraPose,
  type FlightSample,
} from './WorldDirector';
import { WORLD_ANCHORS, isDimensionalZone } from './worldCoords';
import type { CityMoodId, TransitionMode, WorldZone } from './worldTypes';

export interface ExplorerSnapshot {
  scene: SceneCatalogItem;
  sceneId: SetKind;
  presetId: string;
  labMood: LabMoodId;
  meterMode: MeterModeId;
  meterBackdrop: MeterBackdropId;
  blackHoleOverdrive: boolean;
  akibaMood: AkibaMoodId;
  akibaDivergenceHud: boolean;
  crossSectionMode: CrossSectionModeId;
  shrineMood: ShrineMoodId;
  subwayMode: SubwayModeId;
  hallwayMood: HallwayMoodId;
  inkEnabled: boolean;
  dofEnabled: boolean;
  steinerPulse: number;
  worldlineShiftCount: number;
  // Unified 1.2km city controls
  cityMood: CityMoodId;
  transitionMode: TransitionMode;
  isFlying: boolean;
  isCityTour: boolean;
  freeRoam: boolean;
  crtFlash: number;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererStr);
  } catch {
    return false;
  }
}

export class SceneEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private worldScene: THREE.Scene;
  private worldFog: THREE.Fog;
  private sunKey: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;

  private composer: EffectComposer;
  private renderPass: RenderPass;
  private gtaoPass: GTAOPass;
  private bloomPass: UnrealBloomPass;
  private bokehPass: BokehPass;
  private filmicPass: ShaderPass;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private envMap: THREE.Texture;
  private skyEnvMaps = new Map<SkyEnvPreset, THREE.Texture>();
  private darkEnvMaps = new Map<DarkEnvPreset, THREE.Texture>();
  private isSoftwareGl: boolean;
  private resizeObserver: ResizeObserver;

  private city: AkihabaraCityHandle;
  private labSet: InteractiveLabSet;
  private meterSet: InteractiveMeterSet;
  private blackHoleSet: InteractiveBlackHoleSet;
  private worldLineSet: InteractiveWorldLineSet;
  private akihabaraSet: InteractiveAkihabaraSet;
  private crossSectionSet: InteractiveCrossSectionSet;
  private shrineSet: InteractiveShrineSet;
  private subwaySet: InteractiveSubwaySet;
  private hallwaySet: InteractiveHallwaySet;
  private allZones: WorldZone[];

  private sceneId: SetKind = 'lab';
  private presetId: string = SCENES[0].presets[0].id;
  private labMood: LabMoodId = 'golden';
  private meterMode: MeterModeId = 'steinsgate';
  private meterBackdrop: MeterBackdropId = 'dark';
  private blackHoleOverdrive = false;
  private akibaMood: AkibaMoodId = 'twilight';
  private cityMood: CityMoodId = 'twilight';
  private akibaDivergenceHud = false;
  private crossSectionMode: CrossSectionModeId = 'active';
  private shrineMood: ShrineMoodId = 'daylight';
  private subwayMode: SubwayModeId = 'jammed';
  private hallwayMood: HallwayMoodId = 'loophole';
  private inkEnabled = false;
  private dofEnabled = true;
  private transitionMode: TransitionMode = 'fly';
  private freeRoam = false;
  private isOrbitDragging = false;
  private lastGtaoSceneId: SetKind | null = null;
  private steinerPulse = 0;
  private worldlineShiftCount = 0;
  private crtFlash = 0;

  private flightRunner: WorldFlightRunner | null = null;
  private lastFlightSample: FlightSample | null = null;
  private keysPressed = new Set<string>();
  private lastShadowSpan = 0;
  private lastEnvKey = '';

  // Pre-allocated scratch objects for zero per-frame allocations
  private scratchFwd = new THREE.Vector3();
  private scratchRight = new THREE.Vector3();
  private scratchMove = new THREE.Vector3();
  private scratchUp = new THREE.Vector3(0, 1, 0);
  private scratchTargetColor = new THREE.Color();
  private scratchKeyColor = new THREE.Color();
  private scratchHemiSky = new THREE.Color();
  private scratchHemiGround = new THREE.Color();
  private scratchAnchor = new THREE.Vector3();
  private subwayAnchorVec = new THREE.Vector3(...WORLD_ANCHORS.subway);
  private alleyAnchorVec = new THREE.Vector3(...WORLD_ANCHORS.sernAlley);
  private curExposure = 0.98;
  private blendedCityPalette: CityMoodPalette = {
    skyZenith: CITY_MOOD_PALETTES.twilight.skyZenith.clone(),
    skyMid: CITY_MOOD_PALETTES.twilight.skyMid.clone(),
    skyHorizon: CITY_MOOD_PALETTES.twilight.skyHorizon.clone(),
    fogColor: CITY_MOOD_PALETTES.twilight.fogColor.clone(),
    fogNear: CITY_MOOD_PALETTES.twilight.fogNear,
    fogFar: CITY_MOOD_PALETTES.twilight.fogFar,
    keyColor: CITY_MOOD_PALETTES.twilight.keyColor.clone(),
    keyIntensity: CITY_MOOD_PALETTES.twilight.keyIntensity,
    keyOffset: CITY_MOOD_PALETTES.twilight.keyOffset.clone(),
    hemiSky: CITY_MOOD_PALETTES.twilight.hemiSky.clone(),
    hemiGround: CITY_MOOD_PALETTES.twilight.hemiGround.clone(),
    hemiIntensity: CITY_MOOD_PALETTES.twilight.hemiIntensity,
    neonEmissive: CITY_MOOD_PALETTES.twilight.neonEmissive,
    windowEmissive: CITY_MOOD_PALETTES.twilight.windowEmissive,
    worldlineRibbonOpacity: CITY_MOOD_PALETTES.twilight.worldlineRibbonOpacity,
    exposure: CITY_MOOD_PALETTES.twilight.exposure,
    fireGlow: CITY_MOOD_PALETTES.twilight.fireGlow,
  };

  private elapsed = 0;
  private disposed = false;
  private rafId = 0;
  private timerId = 0;
  private lastWallMs = 0;
  private lastEmitMs = 0;
  private lastW = 0;
  private lastH = 0;
  private renderQueued = false;
  private onUpdate: (snap: ExplorerSnapshot) => void;

  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;

  constructor(container: HTMLElement, onUpdate: (snap: ExplorerSnapshot) => void) {
    this.container = container;
    this.onUpdate = onUpdate;

    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    this.isSoftwareGl = probeGl ? detectSoftwareGl(probeGl) : false;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    this.lastW = w;
    this.lastH = h;
    this.renderer.setSize(w, h, false);

    // Preserve camera.near = 0.04 at creation, far = 2600 for 1.2km city + 2250m sky dome
    this.camera = new THREE.PerspectiveCamera(54, w / h, 0.04, 2600);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.enabled = true;
    this.controls.maxDistance = 420;
    this.controls.minDistance = 0.14;

    this.controls.addEventListener('start', () => {
      if (this.flightRunner) {
        this.flightRunner = null;
        this.lastFlightSample = null;
        this.crtFlash = 0;
        this.emitNow();
      }
      this.isOrbitDragging = true;
    });
    this.controls.addEventListener('end', () => {
      this.isOrbitDragging = false;
      this.renderFrame(0);
    });

    this.envMap = buildStudioEnvironment(this.renderer);

    // --- ONE Unified 1.2km World Scene ---
    this.worldScene = new THREE.Scene();
    this.worldScene.background = new THREE.Color('#28253a');
    this.worldFog = new THREE.Fog('#38324a', 180, 1450);
    this.worldScene.fog = this.worldFog;
    this.worldScene.environment = this.envMap;
    this.worldScene.environmentIntensity = 0.65;

    // ONE Shared Shadow-Casting Sun DirectionalLight + ONE Shared HemisphereLight
    this.sunKey = new THREE.DirectionalLight('#fff2d6', 2.2);
    this.sunKey.position.set(120, 140, 80);
    this.sunKey.castShadow = !this.isSoftwareGl;
    this.sunKey.shadow.mapSize.set(2048, 2048);
    this.sunKey.shadow.bias = -0.0005;
    this.sunKey.shadow.normalBias = 0.03;
    this.sunKey.shadow.camera.near = 1;
    this.sunKey.shadow.camera.far = 420;
    this.worldScene.add(this.sunKey, this.sunKey.target);

    this.hemiLight = new THREE.HemisphereLight('#8cb8e8', '#2a2220', 0.85);
    this.worldScene.add(this.hemiLight);

    // Mount the 1.2km x 1.2km Akihabara City + All 9 Unified WorldZone Sets
    this.city = buildAkihabaraCity();
    this.worldScene.add(this.city.group);

    this.labSet = createLabSet(this.envMap);
    this.meterSet = createMeterSet(this.envMap);
    this.blackHoleSet = createBlackHoleSet();
    this.worldLineSet = createWorldLineSet();
    this.akihabaraSet = createAkihabaraSet(this.envMap);
    this.crossSectionSet = createCrossSectionSet(this.envMap);
    this.shrineSet = createShrineSet(this.envMap);
    this.subwaySet = createSubwaySet();
    this.hallwaySet = createHallwaySet(this.envMap);

    this.allZones = [
      this.labSet,
      this.meterSet,
      this.blackHoleSet,
      this.worldLineSet,
      this.akihabaraSet,
      this.crossSectionSet,
      this.shrineSet,
      this.subwaySet,
      this.hallwaySet,
    ];
    for (const z of this.allZones) {
      this.worldScene.add(z.group);
    }

    setInkVisible(this.worldScene, this.inkEnabled);

    // Preserved HDR EffectComposer pipeline:
    // RenderPass -> opaque-only GTAOPass -> UnrealBloomPass (1.24) -> opaque-only BokehPass -> OutputPass -> FilmicGradeShader
    const rt = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      samples: 0,
    });
    this.composer = new EffectComposer(this.renderer, rt);
    this.renderPass = new RenderPass(this.worldScene, this.camera);

    const initGtao = computeGtaoConfig('lab');
    this.gtaoPass = wrapPassOpaqueOnly(new GTAOPass(this.worldScene, this.camera, w, h));
    this.gtaoPass.updateGtaoMaterial({
      radius: initGtao.radius,
      samples: this.isSoftwareGl ? 4 : initGtao.samples,
      distanceExponent: initGtao.distanceExponent,
      thickness: initGtao.thickness,
      scale: initGtao.scale,
    });
    this.gtaoPass.updatePdMaterial({
      lumaPhi: 10,
      depthPhi: 2,
      normalPhi: 3,
      radius: this.isSoftwareGl ? 2 : 4,
      radiusExponent: 2,
      rings: this.isSoftwareGl ? 1 : 2,
      samples: this.isSoftwareGl ? 4 : 10,
    });
    this.gtaoPass.output = GTAOPass.OUTPUT.Default;
    this.gtaoPass.blendIntensity = initGtao.blendIntensity;

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, w >> 1), Math.max(1, h >> 1)),
      0.16,
      0.36,
      1.24
    );

    this.bokehPass = wrapPassOpaqueOnly(
      new BokehPass(this.worldScene, this.camera, {
        focus: 4.8,
        aperture: 0.00024,
        maxblur: 0.0038,
      })
    );

    const outputPass = new OutputPass();
    this.filmicPass = new ShaderPass(FilmicGradeShader);

    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.gtaoPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.bokehPass);
    this.composer.addPass(outputPass);
    this.composer.addPass(this.filmicPass);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(w, h);
    this.bloomPass.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1));
    const gtaoScale = this.isSoftwareGl ? 0.35 : 0.75;
    this.gtaoPass.setSize(Math.max(1, Math.round(w * gtaoScale)), Math.max(1, Math.round(h * gtaoScale)));

    // Initial hero view in Future Gadget Lab Room 201 (looking out real -X window onto Akihabara!)
    this.snapCameraToPreset(SCENES[0].presets[0]);
    this.snapAtmosphereImmediate();

    // Free-Roam WASD + Q/E keyboard tracking
    this.onKeyDownBound = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      this.keysPressed.add(e.key.toLowerCase());
    };
    this.onKeyUpBound = (e: KeyboardEvent) => {
      this.keysPressed.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // Preserved & expanded window.__SG_STUDIO__ API
    (window as unknown as Record<string, unknown>).__SG_STUDIO__ = {
      selectScene: (id: SetKind, instant?: boolean) => this.selectScene(id, instant),
      flyToScene: (id: SetKind, presetId?: string) => this.flyToScene(id, presetId),
      selectPreset: (id: string, instant = false) => this.selectPreset(id, instant),
      setLabMood: (m: LabMoodId) => this.setLabMood(m),
      setMeterMode: (m: MeterModeId) => this.setMeterMode(m),
      setMeterBackdrop: (b: MeterBackdropId) => this.setMeterBackdrop(b),
      setBlackHoleOverdrive: (on: boolean) => this.setBlackHoleOverdrive(on),
      triggerWorldlineShift: () => this.triggerWorldlineShift(),
      setAkibaMood: (m: AkibaMoodId) => this.setAkibaMood(m),
      setCityMood: (m: CityMoodId) => this.setCityMood(m),
      setAkibaDivergenceHud: (on: boolean) => this.setAkibaDivergenceHud(on),
      setCrossSectionMode: (m: CrossSectionModeId) => this.setCrossSectionMode(m),
      setShrineMood: (m: ShrineMoodId) => this.setShrineMood(m),
      setSubwayMode: (m: SubwayModeId) => this.setSubwayMode(m),
      setHallwayMood: (m: HallwayMoodId) => this.setHallwayMood(m),
      setInkEnabled: (on: boolean) => this.setInkEnabled(on),
      setDofEnabled: (on: boolean) => this.setDofEnabled(on),
      setTransitionMode: (mode: TransitionMode) => this.setTransitionMode(mode),
      startCityTour: () => this.startCityTour(),
      stopCityTour: () => this.stopCityTour(),
      setFreeRoam: (on: boolean) => this.setFreeRoam(on),
      getCameraPreset: () => this.getCameraPreset(),
      resetView: () => this.resetView(),
      waitForAiMaterials: () => waitForAiMaterials(),
      getState: () => this.buildSnapshot(),
    };

    this.emitNow();
    this.lastWallMs = performance.now();
    if (this.isSoftwareGl) {
      this.timerId = window.setTimeout(() => {
        if (this.disposed) return;
        this.renderFrame(0);
        this.scheduleNext();
      }, 32);
    } else {
      this.renderFrame(0);
      this.scheduleNext();
    }
  }

  private getSkyEnv(preset: SkyEnvPreset): THREE.Texture {
    let env = this.skyEnvMaps.get(preset);
    if (!env) {
      env = buildSkyEnvironment(this.renderer, preset);
      this.skyEnvMaps.set(preset, env);
    }
    return env;
  }

  private getDarkEnv(preset: DarkEnvPreset): THREE.Texture {
    let env = this.darkEnvMaps.get(preset);
    if (!env) {
      env = buildDarkEnvironment(this.renderer, preset);
      this.darkEnvMaps.set(preset, env);
    }
    return env;
  }

  private getCurrentPose(): CameraPose {
    return {
      pos: [
        Number(this.camera.position.x.toFixed(3)),
        Number(this.camera.position.y.toFixed(3)),
        Number(this.camera.position.z.toFixed(3)),
      ],
      target: [
        Number(this.controls.target.x.toFixed(3)),
        Number(this.controls.target.y.toFixed(3)),
        Number(this.controls.target.z.toFixed(3)),
      ],
      fov: Number(this.camera.fov.toFixed(1)),
    };
  }

  public getCameraPreset(): CameraPose {
    return {
      pos: [
        Number(this.camera.position.x.toFixed(2)),
        Number(this.camera.position.y.toFixed(2)),
        Number(this.camera.position.z.toFixed(2)),
      ],
      target: [
        Number(this.controls.target.x.toFixed(2)),
        Number(this.controls.target.y.toFixed(2)),
        Number(this.controls.target.z.toFixed(2)),
      ],
      fov: Number(this.camera.fov.toFixed(1)),
    };
  }

  private snapCameraToPreset(preset: CameraPreset) {
    this.flightRunner = null;
    this.lastFlightSample = null;
    this.crtFlash = 0;
    this.isOrbitDragging = false;
    this.camera.position.set(...preset.pos);
    this.controls.target.set(...preset.target);
    this.camera.fov = preset.fov;
    this.camera.updateProjectionMatrix();
    this.controls.enableDamping = false;
    this.controls.update();
    this.controls.enableDamping = true;
  }

  private handleResize() {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    if (w === this.lastW && h === this.lastH) return;
    this.lastW = w;
    this.lastH = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1));
    const gtaoScale = this.isSoftwareGl ? 0.35 : 0.75;
    this.gtaoPass.setSize(Math.max(1, Math.round(w * gtaoScale)), Math.max(1, Math.round(h * gtaoScale)));
    this.requestRender();
  }

  private requestRender() {
    if (!this.isSoftwareGl) {
      this.renderFrame(0);
      return;
    }
    if (this.renderQueued) return;
    this.renderQueued = true;
    queueMicrotask(() => {
      this.renderQueued = false;
      if (this.disposed) return;
      this.renderFrame(0);
    });
  }

  public selectScene(id: SetKind, forceInstant?: boolean) {
    const item = getSceneById(id);
    const firstPreset = item.presets[0];
    const mustCutDimension = requiresCutTransition(this.sceneId, item.id);
    const shouldCut =
      mustCutDimension ||
      forceInstant === true ||
      (forceInstant !== false && this.transitionMode === 'cut');

    if (shouldCut || (id === this.sceneId && this.presetId === firstPreset.id && !this.flightRunner)) {
      this.sceneId = item.id;
      this.presetId = firstPreset.id;
      if (item.id === 'lab' && firstPreset.recommendedLabMood) {
        this.labMood = firstPreset.recommendedLabMood;
      }
      if (isDimensionalZone(item.id)) {
        this.freeRoam = false;
      }
      this.steinerPulse = 0;
      this.snapCameraToPreset(firstPreset);
      this.snapAtmosphereImmediate();
      this.emitNow();
      this.requestRender();
      return;
    }

    this.flyToScene(id, firstPreset.id);
  }

  public flyToScene(id: SetKind, presetId?: string) {
    const item = getSceneById(id);
    const targetPreset =
      (presetId ? item.presets.find((p) => p.id === presetId) : undefined) ?? item.presets[0];

    // Dimensional zones (Divergence Meter, 36-Byte Crush, World Lines) are strictly Cut-only!
    if (requiresCutTransition(this.sceneId, item.id)) {
      this.sceneId = item.id;
      this.presetId = targetPreset.id;
      if (item.id === 'lab' && targetPreset.recommendedLabMood) {
        this.labMood = targetPreset.recommendedLabMood;
      }
      if (isDimensionalZone(item.id)) {
        this.freeRoam = false;
      }
      this.steinerPulse = 0;
      this.snapCameraToPreset(targetPreset);
      this.snapAtmosphereImmediate();
      this.emitNow();
      this.requestRender();
      return;
    }

    const plan = buildFlightPlan({
      fromSceneId: this.sceneId,
      fromPose: this.getCurrentPose(),
      toSceneId: item.id,
      toPresetId: targetPreset.id,
    });
    this.sceneId = item.id;
    this.presetId = targetPreset.id;
    if (item.id === 'lab' && targetPreset.recommendedLabMood) {
      this.labMood = targetPreset.recommendedLabMood;
    }
    this.steinerPulse = 0;
    this.flightRunner = new WorldFlightRunner(plan);
    this.lastFlightSample = this.flightRunner.sampleAt(0);
    this.emitNow();
    this.requestRender();
  }

  public selectPreset(presetId: string, instant = false) {
    const item = getSceneById(this.sceneId);
    const preset = item.presets.find((p) => p.id === presetId) ?? item.presets[0];
    const prevPresetId = this.presetId;
    this.presetId = preset.id;

    if (this.sceneId === 'lab' && preset.recommendedLabMood) {
      this.labMood = preset.recommendedLabMood;
    }
    if (this.sceneId === 'hallway' && (preset.id === 'hall-fire' || preset.id === 'hall-taser')) {
      this.hallwayMood = 'loophole';
    }

    const crossingSubwayToAlley =
      this.sceneId === 'subway' &&
      ((prevPresetId === 'sub-alley' && preset.id !== 'sub-alley') ||
        (prevPresetId !== 'sub-alley' && preset.id === 'sub-alley'));

    const forceSnap =
      instant ||
      this.transitionMode === 'cut' ||
      this.sceneId === 'hallway' ||
      crossingSubwayToAlley;

    if (forceSnap) {
      this.snapCameraToPreset(preset);
      this.snapAtmosphereImmediate();
    } else {
      const plan = buildFlightPlan({
        fromSceneId: this.sceneId,
        fromPose: this.getCurrentPose(),
        toSceneId: this.sceneId,
        toPresetId: preset.id,
      });
      this.flightRunner = new WorldFlightRunner(plan);
      this.lastFlightSample = this.flightRunner.sampleAt(0);
    }
    this.emitNow();
    this.requestRender();
  }

  public startCityTour() {
    if (isDimensionalZone(this.sceneId)) {
      const labScene = getSceneById('lab');
      this.sceneId = 'lab';
      this.presetId = labScene.presets[0].id;
      this.snapCameraToPreset(labScene.presets[0]);
      this.snapAtmosphereImmediate();
    }
    const plan = buildCityTourPlan(this.sceneId, this.getCurrentPose());
    this.freeRoam = false;
    this.flightRunner = new WorldFlightRunner(plan);
    this.lastFlightSample = this.flightRunner.sampleAt(0);
    this.emitNow();
    this.requestRender();
  }

  public stopCityTour() {
    if (this.flightRunner) {
      this.flightRunner = null;
      this.lastFlightSample = null;
      this.crtFlash = 0;
      this.emitNow();
      this.requestRender();
    }
  }

  public setTransitionMode(mode: TransitionMode) {
    this.transitionMode = mode;
    this.emitNow();
  }

  public setFreeRoam(on: boolean) {
    this.freeRoam = on;
    if (on && this.flightRunner) {
      this.flightRunner = null;
      this.lastFlightSample = null;
      this.crtFlash = 0;
    }
    this.emitNow();
  }

  public resetView() {
    const item = getSceneById(this.sceneId);
    const preset = item.presets.find((p) => p.id === this.presetId) ?? item.presets[0];
    if (this.transitionMode === 'cut') {
      this.snapCameraToPreset(preset);
    } else {
      const plan = buildFlightPlan({
        fromSceneId: this.sceneId,
        fromPose: this.getCurrentPose(),
        toSceneId: this.sceneId,
        toPresetId: preset.id,
      });
      this.flightRunner = new WorldFlightRunner(plan);
      this.lastFlightSample = this.flightRunner.sampleAt(0);
    }
    this.emitNow();
    this.requestRender();
  }

  public setLabMood(mood: LabMoodId) {
    const wasBeta = this.labMood === 'worldlineB';
    this.labMood = mood;
    if (mood === 'worldlineB' && !wasBeta) {
      this.steinerPulse = 1.0;
    }
    this.requestRender();
    this.emitNow();
  }

  public setMeterMode(mode: MeterModeId) {
    this.meterMode = mode;
    this.requestRender();
    this.emitNow();
  }

  public setMeterBackdrop(backdrop: MeterBackdropId) {
    this.meterBackdrop = backdrop;
    this.requestRender();
    this.emitNow();
  }

  public setBlackHoleOverdrive(on: boolean) {
    this.blackHoleOverdrive = on;
    this.requestRender();
    this.emitNow();
  }

  public triggerWorldlineShift() {
    this.worldLineSet.triggerShift();
    this.worldlineShiftCount += 1;
    this.requestRender();
    this.emitNow();
  }

  public setAkibaMood(mood: AkibaMoodId) {
    this.akibaMood = mood;
    this.cityMood = mood;
    this.requestRender();
    this.emitNow();
  }

  public setCityMood(mood: CityMoodId) {
    this.cityMood = mood;
    if (mood === 'afternoon' || mood === 'twilight' || mood === 'wwiii') {
      this.akibaMood = mood;
    } else {
      this.akibaMood = 'afternoon';
    }
    this.requestRender();
    this.emitNow();
  }

  public setAkibaDivergenceHud(on: boolean) {
    this.akibaDivergenceHud = on;
    this.emitNow();
  }

  public setCrossSectionMode(mode: CrossSectionModeId) {
    this.crossSectionMode = mode;
    this.requestRender();
    this.emitNow();
  }

  public setShrineMood(mood: ShrineMoodId) {
    this.shrineMood = mood;
    this.requestRender();
    this.emitNow();
  }

  public setSubwayMode(mode: SubwayModeId) {
    this.subwayMode = mode;
    this.requestRender();
    this.emitNow();
  }

  public setHallwayMood(mood: HallwayMoodId) {
    this.hallwayMood = mood;
    this.requestRender();
    this.emitNow();
  }

  public setInkEnabled(on: boolean) {
    this.inkEnabled = on;
    setInkVisible(this.worldScene, on);
    this.requestRender();
    this.emitNow();
  }

  public setDofEnabled(on: boolean) {
    this.dofEnabled = on;
    this.requestRender();
    this.emitNow();
  }

  public captureStill(): string {
    this.renderFrame(0);
    return this.renderer.domElement.toDataURL('image/png');
  }

  public async captureStillAsync(): Promise<string> {
    await waitForAiMaterials();
    this.renderFrame(0);
    return this.renderer.domElement.toDataURL('image/png');
  }

  private buildSnapshot(): ExplorerSnapshot {
    return {
      scene: getSceneById(this.sceneId),
      sceneId: this.sceneId,
      presetId: this.presetId,
      labMood: this.labMood,
      meterMode: this.meterMode,
      meterBackdrop: this.meterBackdrop,
      blackHoleOverdrive: this.blackHoleOverdrive,
      akibaMood: this.akibaMood,
      akibaDivergenceHud: this.akibaDivergenceHud,
      crossSectionMode: this.crossSectionMode,
      shrineMood: this.shrineMood,
      subwayMode: this.subwayMode,
      hallwayMood: this.hallwayMood,
      inkEnabled: this.inkEnabled,
      dofEnabled: this.dofEnabled,
      steinerPulse: this.steinerPulse,
      worldlineShiftCount: this.worldlineShiftCount,
      cityMood: this.cityMood,
      transitionMode: this.transitionMode,
      isFlying: this.flightRunner !== null,
      isCityTour: Boolean(this.flightRunner?.plan.isTour),
      freeRoam: this.freeRoam,
      crtFlash: this.crtFlash,
    };
  }

  private emitNow() {
    this.lastEmitMs = performance.now();
    this.onUpdate(this.buildSnapshot());
  }

  private resolveTargetAtmosphere() {
    const camY = this.camera.position.y;
    const cityPal = CITY_MOOD_PALETTES[this.cityMood];

    // Other Dimension: Divergence Meter isolated studio (Y = -320m, Cut-Only)
    if (this.sceneId === 'meter') {
      const sunrise = this.meterBackdrop === 'sunrise';
      return {
        fogColor: sunrise ? '#ffd8a8' : '#141218',
        fogNear: 14,
        fogFar: 85,
        keyColor: sunrise ? '#ffd28e' : '#fff0dc',
        keyIntensity: sunrise ? 1.85 : 1.05,
        keyOffset: [-6, 10, 8] as [number, number, number],
        hemiSky: sunrise ? '#ffd8a0' : '#586274',
        hemiGround: '#241c18',
        hemiIntensity: sunrise ? 0.72 : 0.48,
        shadowSpan: 6,
        exposure: 0.98,
        envKey: sunrise ? 'sky:sunrise' : 'studio',
        envIntensity: sunrise ? 0.65 : 0.52,
        anchor: this.meterSet.anchor,
      };
    }

    // Other Dimension: 36-Byte Crush / Kerr Black Hole void pocket (Y = -160m, Cut-Only)
    if (this.sceneId === 'blackhole') {
      return {
        fogColor: '#040202',
        fogNear: 18,
        fogFar: 46,
        keyColor: '#ffba6a',
        keyIntensity: 0.22,
        keyOffset: [0, 6, 8] as [number, number, number],
        hemiSky: '#4a3424',
        hemiGround: '#120a06',
        hemiIntensity: 0.48,
        shadowSpan: 14,
        exposure: 1.0,
        envKey: 'dark:cosmic',
        envIntensity: 0.18,
        anchor: this.blackHoleSet.anchor,
      };
    }

    // Other Dimension: Attractor-Field World Lines cosmic void (Y = +240m, Cut-Only)
    if (this.sceneId === 'worldline') {
      return {
        fogColor: '#060a16',
        fogNear: 38,
        fogFar: 180,
        keyColor: '#98c4f5',
        keyIntensity: 0.35,
        keyOffset: [0, 14, 14] as [number, number, number],
        hemiSky: '#2a4068',
        hemiGround: '#080c18',
        hemiIntensity: 0.45,
        shadowSpan: 24,
        exposure: 1.0,
        envKey: 'dark:cosmic',
        envIntensity: 0.18,
        anchor: this.worldLineSet.anchor,
      };
    }

    // Underground Hibiya Subway (Y = -12m)
    if (
      (camY < -6.5 && !isDimensionalZone(this.sceneId)) ||
      (this.sceneId === 'subway' && this.presetId !== 'sub-alley' && !this.flightRunner)
    ) {
      return {
        fogColor: '#0b1019',
        fogNear: 14,
        fogFar: 46,
        keyColor: '#98bce0',
        keyIntensity: 0.28,
        keyOffset: [6, 12, 8] as [number, number, number],
        hemiSky: '#4c6684',
        hemiGround: '#131822',
        hemiIntensity: 0.38,
        shadowSpan: 18,
        exposure: 0.96,
        envKey: 'dark:night',
        envIntensity: 0.22,
        anchor: this.subwayAnchorVec,
      };
    }

    // Street-level SERN Back Alley
    if (this.sceneId === 'subway' && this.presetId === 'sub-alley' && !this.flightRunner) {
      return {
        fogColor: '#0e131e',
        fogNear: 16,
        fogFar: 120,
        keyColor: '#90b4dc',
        keyIntensity: 0.32,
        keyOffset: [-10, 18, 12] as [number, number, number],
        hemiSky: '#3c506c',
        hemiGround: '#10141c',
        hemiIntensity: 0.34,
        shadowSpan: 16,
        exposure: 0.96,
        envKey: 'dark:night',
        envIntensity: 0.24,
        anchor: this.alleyAnchorVec,
      };
    }

    // Radio Kaikan 8F Hallway interior
    if (this.sceneId === 'hallway' && !this.flightRunner) {
      return {
        fogColor: this.hallwayMood === 'loophole' ? '#1c1210' : '#0f1826',
        fogNear: 14,
        fogFar: 48,
        keyColor: this.hallwayMood === 'loophole' ? '#ff9460' : '#96c0f0',
        keyIntensity: 0.38,
        keyOffset: [0, 8, -14] as [number, number, number],
        hemiSky: this.hallwayMood === 'loophole' ? '#58443e' : '#3a4a64',
        hemiGround: '#181414',
        hemiIntensity: 0.42,
        shadowSpan: 14,
        exposure: 0.98,
        envKey: 'dark:night',
        envIntensity: 0.24,
        anchor: this.hallwaySet.anchor,
      };
    }

    // Lab & CrossSection (interior key + outdoor city visible through -X window!)
    if ((this.sceneId === 'lab' || this.sceneId === 'crosssection') && !this.flightRunner) {
      const isGolden = this.labMood === 'golden' || this.sceneId === 'crosssection';
      const isRaid = this.sceneId === 'lab' && this.labMood === 'raid';
      const isFluor = this.sceneId === 'lab' && this.labMood === 'fluorescent';
      return {
        fogColor: `#${cityPal.fogColor.getHexString()}`,
        fogNear: 180,
        fogFar: 1350,
        keyColor: isRaid ? '#9bc8ff' : isFluor ? '#e8f4ff' : '#ffd89e',
        keyIntensity: this.sceneId === 'crosssection' ? 1.35 : isGolden ? 2.15 : isRaid ? 0.7 : 0.85,
        keyOffset: [-24, 18, 12] as [number, number, number],
        hemiSky: isRaid ? '#5c7ca4' : '#f4e8d2',
        hemiGround: '#543c2c',
        hemiIntensity: this.sceneId === 'crosssection' ? 0.68 : isGolden ? 0.72 : 0.56,
        shadowSpan: 18,
        exposure: 0.98,
        envKey: 'studio',
        envIntensity: 0.55,
        anchor: this.sceneId === 'crosssection' ? this.crossSectionSet.anchor : this.labSet.anchor,
      };
    }

    // Yanabayashi Shrine (outdoor sunken courtyard, honors shrineMood)
    if (this.sceneId === 'shrine' && !this.flightRunner) {
      const rewind = this.shrineMood === 'rewind';
      return {
        fogColor: rewind ? '#46546c' : `#${cityPal.fogColor.getHexString()}`,
        fogNear: rewind ? 60 : 180,
        fogFar: rewind ? 420 : 1450,
        keyColor: rewind ? '#94b6e0' : `#${cityPal.keyColor.getHexString()}`,
        keyIntensity: rewind ? 0.95 : cityPal.keyIntensity,
        keyOffset: [-48, 62, 34] as [number, number, number],
        hemiSky: rewind ? '#7084a4' : `#${cityPal.hemiSky.getHexString()}`,
        hemiGround: rewind ? '#2c303a' : `#${cityPal.hemiGround.getHexString()}`,
        hemiIntensity: rewind ? 0.62 : cityPal.hemiIntensity,
        shadowSpan: 38,
        exposure: rewind ? 0.94 : cityPal.exposure,
        envKey: rewind ? 'sky:dusk' : 'sky:afternoon',
        envIntensity: rewind ? 0.44 : 0.64,
        anchor: this.shrineSet.anchor,
      };
    }

    // Default: Expansive 1.2km Akihabara City & active C1 flight atmosphere
    const skyEnvKey =
      this.cityMood === 'wwiii'
        ? 'sky:wwiii'
        : this.cityMood === 'twilight'
          ? 'sky:dusk'
          : this.cityMood === 'golden'
            ? 'sky:sunrise'
            : 'sky:afternoon';
    return {
      fogColor: `#${cityPal.fogColor.getHexString()}`,
      fogNear: cityPal.fogNear,
      fogFar: cityPal.fogFar,
      keyColor: `#${cityPal.keyColor.getHexString()}`,
      keyIntensity: cityPal.keyIntensity,
      keyOffset: [cityPal.keyOffset.x, cityPal.keyOffset.y, cityPal.keyOffset.z] as [number, number, number],
      hemiSky: `#${cityPal.hemiSky.getHexString()}`,
      hemiGround: `#${cityPal.hemiGround.getHexString()}`,
      hemiIntensity: cityPal.hemiIntensity,
      shadowSpan: 120,
      exposure: cityPal.exposure,
      envKey: skyEnvKey,
      envIntensity: this.cityMood === 'afternoon' ? 0.72 : 0.56,
      anchor: this.controls.target,
    };
  }

  private applyEnvironmentByKey(envKey: string, intensity: number) {
    if (this.lastEnvKey !== envKey) {
      this.lastEnvKey = envKey;
      if (envKey === 'studio') {
        this.worldScene.environment = this.envMap;
      } else if (envKey.startsWith('sky:')) {
        this.worldScene.environment = this.getSkyEnv(envKey.slice(4) as SkyEnvPreset);
      } else if (envKey.startsWith('dark:')) {
        this.worldScene.environment = this.getDarkEnv(envKey.slice(5) as DarkEnvPreset);
      }
    }
    this.worldScene.environmentIntensity = intensity;
  }

  private snapAtmosphereImmediate() {
    const a = this.resolveTargetAtmosphere();
    this.worldFog.color.set(a.fogColor);
    this.worldFog.near = a.fogNear;
    this.worldFog.far = a.fogFar;
    (this.worldScene.background as THREE.Color).set(a.fogColor);

    this.sunKey.color.set(a.keyColor);
    this.sunKey.intensity = a.keyIntensity;
    this.hemiLight.color.set(a.hemiSky);
    this.hemiLight.groundColor.set(a.hemiGround);
    this.hemiLight.intensity = a.hemiIntensity;
    this.curExposure = a.exposure;
    this.renderer.toneMappingExposure = a.exposure;
    this.applyEnvironmentByKey(a.envKey, a.envIntensity);
    this.updateShadowFrustum(a.anchor, a.keyOffset, a.shadowSpan);
  }

  private updateShadowFrustum(anchor: THREE.Vector3, offset: [number, number, number], span: number) {
    this.sunKey.target.position.copy(anchor);
    this.sunKey.position.set(anchor.x + offset[0], anchor.y + offset[1], anchor.z + offset[2]);
    this.sunKey.target.updateMatrixWorld();

    if (Math.abs(this.lastShadowSpan - span) > 1.0) {
      this.lastShadowSpan = span;
      const sc = this.sunKey.shadow.camera;
      sc.left = -span;
      sc.right = span;
      sc.top = span;
      sc.bottom = -span;
      sc.near = 1;
      sc.far = Math.max(120, span * 4.5);
      sc.updateProjectionMatrix();
    }
  }

  private updateFreeRoam(dt: number) {
    if (!this.freeRoam || dt <= 0) return;
    const f = (this.keysPressed.has('w') ? 1 : 0) - (this.keysPressed.has('s') ? 1 : 0);
    const r = (this.keysPressed.has('d') ? 1 : 0) - (this.keysPressed.has('a') ? 1 : 0);
    const u = (this.keysPressed.has('e') ? 1 : 0) - (this.keysPressed.has('q') ? 1 : 0);
    if (f === 0 && r === 0 && u === 0) return;

    if (this.flightRunner) {
      this.flightRunner = null;
      this.lastFlightSample = null;
      this.crtFlash = 0;
    }

    const speed = this.keysPressed.has('shift') ? 58.0 : 18.0;
    this.camera.getWorldDirection(this.scratchFwd);
    this.scratchFwd.y = 0;
    if (this.scratchFwd.lengthSq() < 1e-4) this.scratchFwd.set(0, 0, -1);
    this.scratchFwd.normalize();
    this.scratchRight.crossVectors(this.scratchFwd, this.scratchUp).normalize();

    this.scratchMove
      .set(0, 0, 0)
      .addScaledVector(this.scratchFwd, f)
      .addScaledVector(this.scratchRight, r)
      .addScaledVector(this.scratchUp, u);
    if (this.scratchMove.lengthSq() > 0) {
      this.scratchMove.normalize().multiplyScalar(speed * dt);
      this.camera.position.add(this.scratchMove);
      this.controls.target.add(this.scratchMove);

      // Clamp cleanly inside walkable 1.2km city bounds & vertical range
      const cx = THREE.MathUtils.clamp(this.camera.position.x, -580, 580);
      const cy = THREE.MathUtils.clamp(this.camera.position.y, -172, 285);
      const cz = THREE.MathUtils.clamp(this.camera.position.z, -580, 580);
      this.controls.target.x += cx - this.camera.position.x;
      this.controls.target.y += cy - this.camera.position.y;
      this.controls.target.z += cz - this.camera.position.z;
      this.camera.position.set(cx, cy, cz);
    }
  }

  private updateCullingAndCutaways(flightSample: FlightSample | null) {
    const camPos = this.camera.position;
    const inOtherDimension = !flightSample && isDimensionalZone(this.sceneId);

    // Complete dimensional separation: when inside Meter, 36-Byte Crush, or World Lines,
    // hide the entire physical Akihabara city & every other zone; when inside Akihabara, hide dimensional zones!
    if (inOtherDimension) {
      this.city.group.visible = false;
      for (const z of this.allZones) {
        const isCurrent = z.id === this.sceneId;
        z.group.visible = isCurrent;
        for (const l of z.localLights) {
          l.visible = isCurrent;
        }
      }
      this.subwaySet.subwayGroup.visible = false;
      this.subwaySet.alleyGroup.visible = false;
      for (const l of this.subwaySet.subwayLights) l.visible = false;
      for (const l of this.subwaySet.alleyLights) l.visible = false;
      return;
    }

    this.city.group.visible = true;
    const inFlightVisible = new Set<SceneId>(flightSample?.visibleZones ?? []);
    inFlightVisible.add(this.sceneId);
    if (this.sceneId === 'crosssection') {
      inFlightVisible.add('lab');
    }

    // 1. Cutaway walls: open Braun +Z wall for CrossSection, Radio Kaikan 8F window for Hallway
    const braunCutawayOpen =
      flightSample !== null
        ? flightSample.braunCutawayOpen
        : this.sceneId === 'crosssection';
    const rkCutawayOpen =
      flightSample !== null
        ? flightSample.radioKaikanCutawayOpen
        : this.sceneId === 'hallway';

    if (this.labSet.cutawayWalls) {
      for (const obj of this.labSet.cutawayWalls) obj.visible = !braunCutawayOpen;
    }
    for (const obj of this.city.braunCutawayWalls) obj.visible = !braunCutawayOpen;
    for (const obj of this.city.radioKaikanCutawayWalls) obj.visible = !rkCutawayOpen;

    // 2. Story-state IBN 5100 deduplication (Lab vs SERN Back Alley)
    const showAlleyIbn =
      (this.sceneId === 'subway' && this.presetId === 'sub-alley') ||
      this.labMood === 'worldlineB';
    this.labSet.setIbnVisible(!showAlleyIbn);
    this.subwaySet.setAlleyIbnVisible(showAlleyIbn);

    // 3. Distance culling (55m light culling + heavy enclosed interior culling)
    const LIGHT_CULL_SQ = 55 * 55;
    const INTERIOR_CULL_SQ = 125 * 125;

    for (const z of this.allZones) {
      if (isDimensionalZone(z.id)) {
        z.group.visible = false;
        for (const l of z.localLights) l.visible = false;
        continue;
      }

      if (z.id === 'subway') {
        const subDistSq = camPos.distanceToSquared(this.subwayAnchorVec);
        const alleyDistSq = camPos.distanceToSquared(this.alleyAnchorVec);
        const subActive = inFlightVisible.has('subway') && this.presetId !== 'sub-alley';
        const alleyActive = inFlightVisible.has('subway') && this.presetId === 'sub-alley';

        const subLightsOn = subActive || subDistSq <= LIGHT_CULL_SQ;
        for (const l of this.subwaySet.subwayLights) l.visible = subLightsOn;
        const alleyLightsOn = alleyActive || alleyDistSq <= LIGHT_CULL_SQ;
        for (const l of this.subwaySet.alleyLights) l.visible = alleyLightsOn;

        this.subwaySet.subwayGroup.visible = subActive || subDistSq <= INTERIOR_CULL_SQ;
        this.subwaySet.alleyGroup.visible = true; // street-level alley visible from Chuo-dori
        continue;
      }

      const active = inFlightVisible.has(z.id);
      const dSq = camPos.distanceToSquared(z.anchor);
      const radiusSq = z.cullRadius ? z.cullRadius * z.cullRadius : LIGHT_CULL_SQ;
      const lightsOn = active || dSq <= Math.min(LIGHT_CULL_SQ, radiusSq);
      for (const l of z.localLights) {
        l.visible = lightsOn;
      }

      if (z.id === 'hallway') {
        z.group.visible = active || dSq <= INTERIOR_CULL_SQ;
      } else if (z.id === 'lab' || z.id === 'crosssection') {
        // Keep Braun Building interior visible within 140m so you can peer in from Junk St!
        z.group.visible = active || dSq <= 140 * 140;
      } else {
        z.group.visible = true;
      }
    }
  }

  private renderFrame(dt: number) {
    if (this.disposed) return;

    // 1. Camera choreography: active WorldDirector C1 flight OR Free-Roam + OrbitControls
    let flightSample: FlightSample | null = null;
    if (this.flightRunner) {
      flightSample = this.flightRunner.advance(dt);
      this.lastFlightSample = flightSample;
      this.camera.position.copy(flightSample.pos);
      this.controls.target.copy(flightSample.target);
      this.camera.fov = flightSample.fov;
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(this.controls.target);
      this.crtFlash = flightSample.crtFlash;

      if (this.flightRunner.plan.isTour && flightSample.activeLegTo !== this.sceneId) {
        this.sceneId = flightSample.activeLegTo;
        this.presetId = getSceneById(this.sceneId).presets[0].id;
      }

      if (flightSample.done) {
        this.sceneId = this.flightRunner.plan.finalSceneId;
        this.presetId = this.flightRunner.plan.finalPresetId;
        this.flightRunner = null;
        this.lastFlightSample = null;
        this.crtFlash = 0;
        this.controls.enableDamping = false;
        this.controls.update();
        this.controls.enableDamping = true;
        this.emitNow();
      }
    } else {
      this.crtFlash = 0;
      this.updateFreeRoam(dt);
      this.controls.update();
    }

    if (this.steinerPulse > 0) {
      this.steinerPulse = Math.max(0, this.steinerPulse - dt * 1.15);
    }

    // 2. Smooth 0.8s atmosphere & lighting lerp across zones and global city moods
    const targetAtmo = this.resolveTargetAtmosphere();
    const alpha = dt <= 0 ? 1 : 1 - Math.exp(-dt / 0.26); // ~0.8s 95% settling
    this.scratchTargetColor.set(targetAtmo.fogColor);
    this.worldFog.color.lerp(this.scratchTargetColor, alpha);
    (this.worldScene.background as THREE.Color).copy(this.worldFog.color);
    this.worldFog.near = THREE.MathUtils.lerp(this.worldFog.near, targetAtmo.fogNear, alpha);
    this.worldFog.far = THREE.MathUtils.lerp(this.worldFog.far, targetAtmo.fogFar, alpha);

    this.scratchKeyColor.set(targetAtmo.keyColor);
    this.sunKey.color.lerp(this.scratchKeyColor, alpha);
    this.sunKey.intensity = THREE.MathUtils.lerp(this.sunKey.intensity, targetAtmo.keyIntensity, alpha);

    this.scratchHemiSky.set(targetAtmo.hemiSky);
    this.scratchHemiGround.set(targetAtmo.hemiGround);
    this.hemiLight.color.lerp(this.scratchHemiSky, alpha);
    this.hemiLight.groundColor.lerp(this.scratchHemiGround, alpha);
    this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, targetAtmo.hemiIntensity, alpha);

    this.curExposure = THREE.MathUtils.lerp(this.curExposure, targetAtmo.exposure, alpha);
    this.renderer.toneMappingExposure = this.curExposure;
    this.applyEnvironmentByKey(targetAtmo.envKey, targetAtmo.envIntensity);

    this.scratchAnchor.copy(targetAtmo.anchor);
    this.updateShadowFrustum(this.scratchAnchor, targetAtmo.keyOffset, targetAtmo.shadowSpan);

    // 3. Culling, cutaways, and IBN 5100 story state
    this.updateCullingAndCutaways(flightSample);

    // 4. Smoothly lerp AkihabaraCity mood palette & update 1.2km City + visible/active sets
    const dstPal = CITY_MOOD_PALETTES[this.cityMood];
    const bp = this.blendedCityPalette;
    bp.skyZenith.lerp(dstPal.skyZenith, alpha);
    bp.skyMid.lerp(dstPal.skyMid, alpha);
    bp.skyHorizon.lerp(dstPal.skyHorizon, alpha);
    bp.fogColor.lerp(dstPal.fogColor, alpha);
    bp.fogNear = THREE.MathUtils.lerp(bp.fogNear, dstPal.fogNear, alpha);
    bp.fogFar = THREE.MathUtils.lerp(bp.fogFar, dstPal.fogFar, alpha);
    bp.keyColor.lerp(dstPal.keyColor, alpha);
    bp.keyIntensity = THREE.MathUtils.lerp(bp.keyIntensity, dstPal.keyIntensity, alpha);
    bp.keyOffset.lerp(dstPal.keyOffset, alpha);
    bp.hemiSky.lerp(dstPal.hemiSky, alpha);
    bp.hemiGround.lerp(dstPal.hemiGround, alpha);
    bp.hemiIntensity = THREE.MathUtils.lerp(bp.hemiIntensity, dstPal.hemiIntensity, alpha);
    bp.neonEmissive = THREE.MathUtils.lerp(bp.neonEmissive, dstPal.neonEmissive, alpha);
    bp.windowEmissive = THREE.MathUtils.lerp(bp.windowEmissive, dstPal.windowEmissive, alpha);
    bp.worldlineRibbonOpacity = THREE.MathUtils.lerp(
      bp.worldlineRibbonOpacity,
      dstPal.worldlineRibbonOpacity,
      alpha
    );
    bp.exposure = THREE.MathUtils.lerp(bp.exposure, dstPal.exposure, alpha);
    bp.fireGlow = THREE.MathUtils.lerp(bp.fireGlow, dstPal.fireGlow, alpha);

    if (this.city.group.visible) {
      this.city.update(this.elapsed, dt, this.cityMood, bp, this.camera.position);
    }
    if (this.labSet.group.visible) {
      this.labSet.update(this.labMood, this.elapsed);
    }
    if (this.crossSectionSet.group.visible) {
      this.crossSectionSet.update(this.crossSectionMode, this.elapsed);
    }
    if (this.meterSet.group.visible) {
      this.meterSet.update(this.meterMode, this.elapsed, this.meterBackdrop, true);
    }
    if (this.akihabaraSet.group.visible) {
      this.akihabaraSet.update(this.akibaMood, this.elapsed);
    }
    if (this.shrineSet.group.visible) {
      this.shrineSet.update(this.shrineMood, this.elapsed);
    }
    if (this.subwaySet.subwayGroup.visible || this.subwaySet.alleyGroup.visible) {
      const watchMacroFocus =
        this.sceneId === 'subway' && this.presetId === 'sub-watch' && this.flightRunner === null;
      this.subwaySet.update(this.subwayMode, this.elapsed, watchMacroFocus);
    }
    if (this.hallwaySet.group.visible) {
      this.hallwaySet.update(this.hallwayMood, this.elapsed);
    }
    if (this.blackHoleSet.group.visible) {
      this.blackHoleSet.update(this.elapsed, this.blackHoleOverdrive);
    }
    if (this.worldLineSet.group.visible) {
      this.worldLineSet.update(this.elapsed, dt);
    }

    // 5. Calibrated HDR UnrealBloom per active scene/mood (baseline threshold 1.24)
    this.updateBloomProfile();

    // 6. Camera clip planes (wide 2600m during flights/free-roam/city; tight for macro/hallway)
    const clip =
      this.flightRunner || this.freeRoam
        ? { near: 0.18, far: 2600 }
        : computeCameraClipPlanes(this.sceneId, this.presetId);
    if (this.camera.near !== clip.near || this.camera.far !== clip.far) {
      this.camera.near = clip.near;
      this.camera.far = clip.far;
      this.camera.updateProjectionMatrix();
    }

    // 7. Scene-calibrated Ground-Truth Ambient Occlusion (GTAOPass)
    const effectiveGtaoScene: SetKind = isDimensionalZone(this.sceneId)
      ? this.sceneId
      : this.flightRunner || this.freeRoam
        ? 'akihabara'
        : this.sceneId;

    if (this.lastGtaoSceneId !== effectiveGtaoScene) {
      this.lastGtaoSceneId = effectiveGtaoScene;
      const gtaoCfg = computeGtaoConfig(effectiveGtaoScene);
      const allowGtao = gtaoCfg.enabled && !this.isSoftwareGl;
      this.gtaoPass.enabled = allowGtao;
      if (allowGtao) {
        this.gtaoPass.blendIntensity = gtaoCfg.blendIntensity;
        this.gtaoPass.updateGtaoMaterial({
          radius: gtaoCfg.radius,
          distanceExponent: gtaoCfg.distanceExponent,
          thickness: gtaoCfg.thickness,
          scale: gtaoCfg.scale,
        });
      }
    }

    // 8. Dynamic Depth of Field (BokehPass): disables automatically during flights, drag, or Free-Roam
    const focusDist = this.camera.position.distanceTo(this.controls.target);
    const dofCfg = computeCinematicDofConfig({
      sceneId: this.sceneId,
      presetId: this.presetId,
      focusDistance: focusDist,
      userEnabled: this.dofEnabled,
      isInteracting: this.isOrbitDragging || this.flightRunner !== null || this.freeRoam,
    });
    const allowBokeh =
      dofCfg.enabled && !(this.isSoftwareGl && effectiveGtaoScene === 'akihabara' && focusDist > 20);
    this.bokehPass.enabled = allowBokeh;
    if (allowBokeh) {
      const u = this.bokehPass.uniforms as Record<string, { value: number }>;
      u.focus.value = dofCfg.focus;
      u.aperture.value = dofCfg.aperture;
      u.maxblur.value = dofCfg.maxblur;
      if (u.nearClip) u.nearClip.value = this.camera.near;
      if (u.farClip) u.farClip.value = this.camera.far;
    }

    this.filmicPass.uniforms.uTime.value = this.elapsed;
    this.composer.render();
  }

  private updateBloomProfile() {
    if (this.flightRunner || this.freeRoam) {
      this.bloomPass.strength = this.cityMood === 'twilight' ? 0.24 : 0.16;
      this.bloomPass.radius = 0.36;
      this.bloomPass.threshold = 1.24;
      return;
    }
    switch (this.sceneId) {
      case 'lab':
        this.bloomPass.strength =
          this.labMood === 'ignition' || this.labMood === 'surge' || this.labMood === 'raid' ? 0.24 : 0.12;
        this.bloomPass.radius = 0.35;
        this.bloomPass.threshold =
          this.labMood === 'ignition' || this.labMood === 'surge' || this.labMood === 'raid' ? 1.06 : 1.28;
        break;
      case 'meter':
        this.bloomPass.strength = this.meterBackdrop === 'sunrise' ? 0.1 : 0.12;
        this.bloomPass.radius = 0.3;
        this.bloomPass.threshold = 1.24;
        break;
      case 'blackhole':
        this.bloomPass.strength = this.blackHoleOverdrive ? 0.28 : 0.21;
        this.bloomPass.radius = 0.38;
        this.bloomPass.threshold = 1.24;
        break;
      case 'worldline':
        this.bloomPass.strength = 0.16;
        this.bloomPass.radius = 0.34;
        this.bloomPass.threshold = 1.24;
        break;
      case 'akihabara':
        this.bloomPass.strength =
          this.cityMood === 'twilight' ? 0.16 : this.cityMood === 'wwiii' ? 0.18 : 0.12;
        this.bloomPass.radius = 0.34;
        this.bloomPass.threshold = 1.24;
        break;
      case 'crosssection':
        this.bloomPass.strength = this.crossSectionMode === 'active' ? 0.16 : 0.1;
        this.bloomPass.radius = 0.34;
        this.bloomPass.threshold = 1.24;
        break;
      case 'shrine':
        this.bloomPass.strength = this.shrineMood === 'rewind' ? 0.18 : 0.11;
        this.bloomPass.radius = 0.34;
        this.bloomPass.threshold = 1.24;
        break;
      case 'subway':
        this.bloomPass.strength = this.subwayMode === 'flash' ? 0.22 : 0.13;
        this.bloomPass.radius = 0.32;
        this.bloomPass.threshold = 1.28;
        break;
      case 'hallway':
        this.bloomPass.strength = this.hallwayMood === 'loophole' ? 0.18 : 0.12;
        this.bloomPass.radius = 0.34;
        this.bloomPass.threshold = 1.26;
        break;
    }
  }

  private afterDraw(fn: () => void) {
    if (!this.isSoftwareGl) {
      this.rafId = requestAnimationFrame(fn);
      return;
    }
    const paceMs =
      this.flightRunner || this.freeRoam || this.isOrbitDragging || this.steinerPulse > 0 ? 360 : 2200;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      this.timerId = window.setTimeout(fn, paceMs);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const status = gl.clientWaitSync(sync, 0, 0);
      if (status === gl.TIMEOUT_EXPIRED) {
        this.timerId = window.setTimeout(poll, 32);
      } else {
        gl.deleteSync(sync);
        this.timerId = window.setTimeout(fn, paceMs);
      }
    };
    this.timerId = window.setTimeout(poll, 32);
  }

  private scheduleNext() {
    this.afterDraw(() => {
      if (this.disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0, (now - this.lastWallMs) / 1000));
      this.lastWallMs = now;
      this.elapsed += dt;

      const hadPulse = this.steinerPulse > 0 || this.crtFlash > 0 || this.flightRunner !== null;
      this.renderFrame(dt);

      if (hadPulse && now - this.lastEmitMs >= 50) {
        this.emitNow();
      }

      this.scheduleNext();
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.timerId);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.gtaoPass.dispose();
    this.bokehPass.dispose();
    this.filmicPass.dispose();
    this.composer.dispose();
    this.envMap.dispose();
    this.skyEnvMaps.forEach((tex) => tex.dispose());
    this.skyEnvMaps.clear();
    this.darkEnvMaps.forEach((tex) => tex.dispose());
    this.darkEnvMaps.clear();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
