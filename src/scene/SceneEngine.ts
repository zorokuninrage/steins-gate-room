// Interactive 3D Scene Explorer Engine for all 9 realistic Steins;Gate environments (Zero Characters).
// Free 360° Orbit / Pan / Zoom active by default, smooth cancelable viewpoint glides, ACESFilmicToneMapping,
// AI PBR texture environment, calibrated HDR UnrealBloom, lazy set construction for fast boot, and PNG still export.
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
  FilmicGradeShader,
  computeCameraClipPlanes,
  computeCinematicDofConfig,
  computeGtaoConfig,
  wrapPassOpaqueOnly,
} from './cinematicPipeline';
import {
  buildDarkEnvironment,
  buildSkyEnvironment,
  buildStudioEnvironment,
  type DarkEnvPreset,
  type SkyEnvPreset,
} from '../kit/sky';
import { waitForAiMaterials } from './aiMaterials';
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
}

interface CameraGlide {
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startTarget: THREE.Vector3;
  endTarget: THREE.Vector3;
  startFov: number;
  endFov: number;
  elapsed: number;
  duration: number;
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

  private labSet: InteractiveLabSet;
  private meterSet: InteractiveMeterSet | null = null;
  private blackHoleSet: InteractiveBlackHoleSet | null = null;
  private worldLineSet: InteractiveWorldLineSet | null = null;
  private akihabaraSet: InteractiveAkihabaraSet | null = null;
  private crossSectionSet: InteractiveCrossSectionSet | null = null;
  private shrineSet: InteractiveShrineSet | null = null;
  private subwaySet: InteractiveSubwaySet | null = null;
  private hallwaySet: InteractiveHallwaySet | null = null;

  private sceneId: SetKind = 'lab';
  private presetId: string = SCENES[0].presets[0].id;
  private labMood: LabMoodId = 'golden';
  private meterMode: MeterModeId = 'steinsgate';
  private meterBackdrop: MeterBackdropId = 'dark';
  private blackHoleOverdrive = false;
  private akibaMood: AkibaMoodId = 'afternoon';
  private akibaDivergenceHud = true;
  private crossSectionMode: CrossSectionModeId = 'active';
  private shrineMood: ShrineMoodId = 'daylight';
  private subwayMode: SubwayModeId = 'jammed';
  private hallwayMood: HallwayMoodId = 'loophole';
  private inkEnabled = false;
  private dofEnabled = true;
  private isOrbitDragging = false;
  private lastGtaoSceneId: SetKind | null = null;
  private steinerPulse = 0;
  private worldlineShiftCount = 0;

  private glide: CameraGlide | null = null;
  private elapsed = 0;
  private disposed = false;

  private rafId = 0;
  private timerId = 0;
  private lastWallMs = 0;
  private lastEmitMs = 0;
  private onUpdate: (snap: ExplorerSnapshot) => void;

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
    this.renderer.setSize(w, h, false);

    this.camera = new THREE.PerspectiveCamera(54, w / h, 0.04, 650);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.enabled = true;
    this.controls.maxDistance = 85;
    this.controls.minDistance = 0.16;

    // Immediately hand full orbit control to user whenever they drag or zoom (pause DoF while dragging!)
    this.controls.addEventListener('start', () => {
      this.glide = null;
      this.isOrbitDragging = true;
    });
    this.controls.addEventListener('end', () => {
      this.isOrbitDragging = false;
      this.renderFrame(0);
    });

    this.envMap = buildStudioEnvironment(this.renderer);

    // Build initial hero Future Gadget Lab immediately; lazy-build scenes 02-09 on first visit for fast boot!
    this.labSet = createLabSet(this.envMap);
    setInkVisible(this.labSet.scene, false);

    // Blender-EEVEE Cinema HDR EffectComposer:
    // RenderPass -> GTAOPass -> UnrealBloomPass -> Dynamic BokehPass -> OutputPass -> FilmicGradeShader
    // Use samples: 0 on HalfFloat composer RT to prevent ANGLE/WebGL2 MSAA-resolve depth flicker glitches!
    const rt = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      samples: 0,
    });
    this.composer = new EffectComposer(this.renderer, rt);
    this.renderPass = new RenderPass(this.labSet.scene, this.camera);

    const initGtao = computeGtaoConfig('lab');
    this.gtaoPass = wrapPassOpaqueOnly(new GTAOPass(this.labSet.scene, this.camera, w, h));
    this.gtaoPass.updateGtaoMaterial({
      radius: initGtao.radius,
      samples: this.isSoftwareGl ? 8 : initGtao.samples,
      distanceExponent: initGtao.distanceExponent,
      thickness: initGtao.thickness,
      scale: initGtao.scale,
    });
    this.gtaoPass.updatePdMaterial({
      lumaPhi: 10,
      depthPhi: 2,
      normalPhi: 3,
      radius: this.isSoftwareGl ? 3 : 4,
      radiusExponent: 2,
      rings: this.isSoftwareGl ? 1 : 2,
      samples: this.isSoftwareGl ? 6 : 10,
    });
    this.gtaoPass.output = GTAOPass.OUTPUT.Default;
    this.gtaoPass.blendIntensity = initGtao.blendIntensity;

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, w >> 1), Math.max(1, h >> 1)),
      0.14,
      0.36,
      1.24
    );

    this.bokehPass = wrapPassOpaqueOnly(
      new BokehPass(this.labSet.scene, this.camera, {
        focus: 4.8,
        aperture: 0.00028,
        maxblur: 0.0048,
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
    const gtaoScale = this.isSoftwareGl ? 0.65 : 0.75;
    this.gtaoPass.setSize(Math.max(1, Math.round(w * gtaoScale)), Math.max(1, Math.round(h * gtaoScale)));

    // Set initial hero camera in Future Gadget Lab
    this.snapCameraToPreset(SCENES[0].presets[0]);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // Deterministic inspection hook for automated visual verification
    (window as unknown as Record<string, unknown>).__SG_STUDIO__ = {
      selectScene: (id: SetKind) => this.selectScene(id),
      selectPreset: (id: string, instant = false) => this.selectPreset(id, instant),
      setLabMood: (m: LabMoodId) => this.setLabMood(m),
      setMeterMode: (m: MeterModeId) => this.setMeterMode(m),
      setMeterBackdrop: (b: MeterBackdropId) => this.setMeterBackdrop(b),
      setBlackHoleOverdrive: (on: boolean) => this.setBlackHoleOverdrive(on),
      triggerWorldlineShift: () => this.triggerWorldlineShift(),
      setAkibaMood: (m: AkibaMoodId) => this.setAkibaMood(m),
      setAkibaDivergenceHud: (on: boolean) => this.setAkibaDivergenceHud(on),
      setCrossSectionMode: (m: CrossSectionModeId) => this.setCrossSectionMode(m),
      setShrineMood: (m: ShrineMoodId) => this.setShrineMood(m),
      setSubwayMode: (m: SubwayModeId) => this.setSubwayMode(m),
      setHallwayMood: (m: HallwayMoodId) => this.setHallwayMood(m),
      setInkEnabled: (on: boolean) => this.setInkEnabled(on),
      setDofEnabled: (on: boolean) => this.setDofEnabled(on),
      resetView: () => this.resetView(),
      waitForAiMaterials: () => waitForAiMaterials(),
      getState: () => this.buildSnapshot(),
    };

    this.renderFrame(0);
    this.emitNow();
    this.lastWallMs = performance.now();
    this.scheduleNext();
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

  private ensureSceneSet(id: SetKind) {
    switch (id) {
      case 'lab':
        return;
      case 'meter':
        if (!this.meterSet) {
          this.meterSet = createMeterSet(this.envMap);
          setInkVisible(this.meterSet.scene, this.inkEnabled);
        }
        return;
      case 'blackhole':
        if (!this.blackHoleSet) {
          this.blackHoleSet = createBlackHoleSet(this.getDarkEnv('cosmic'));
          setInkVisible(this.blackHoleSet.scene, this.inkEnabled);
        }
        return;
      case 'worldline':
        if (!this.worldLineSet) {
          this.worldLineSet = createWorldLineSet();
          setInkVisible(this.worldLineSet.scene, this.inkEnabled);
        }
        return;
      case 'akihabara':
        if (!this.akihabaraSet) {
          this.akihabaraSet = createAkihabaraSet(this.getSkyEnv('afternoon'));
          setInkVisible(this.akihabaraSet.scene, this.inkEnabled);
        }
        return;
      case 'crosssection':
        if (!this.crossSectionSet) {
          this.crossSectionSet = createCrossSectionSet(this.envMap);
          setInkVisible(this.crossSectionSet.scene, this.inkEnabled);
        }
        return;
      case 'shrine':
        if (!this.shrineSet) {
          this.shrineSet = createShrineSet(this.getSkyEnv('afternoon'));
          setInkVisible(this.shrineSet.scene, this.inkEnabled);
        }
        return;
      case 'subway':
        if (!this.subwaySet) {
          this.subwaySet = createSubwaySet(this.getDarkEnv('night'));
          setInkVisible(this.subwaySet.scene, this.inkEnabled);
        }
        return;
      case 'hallway':
        if (!this.hallwaySet) {
          this.hallwaySet = createHallwaySet(this.getDarkEnv('night'));
          setInkVisible(this.hallwaySet.scene, this.inkEnabled);
        }
        return;
    }
  }

  private getActiveScene(): THREE.Scene {
    this.ensureSceneSet(this.sceneId);
    switch (this.sceneId) {
      case 'lab':
        return this.labSet.scene;
      case 'meter':
        return this.meterSet!.scene;
      case 'blackhole':
        return this.blackHoleSet!.scene;
      case 'worldline':
        return this.worldLineSet!.scene;
      case 'akihabara':
        return this.akihabaraSet!.scene;
      case 'crosssection':
        return this.crossSectionSet!.scene;
      case 'shrine':
        return this.shrineSet!.scene;
      case 'subway':
        return this.subwaySet!.scene;
      case 'hallway':
        return this.hallwaySet!.scene;
    }
  }

  private applyInkVisibility(enabled: boolean) {
    setInkVisible(this.labSet.scene, enabled);
    if (this.meterSet) setInkVisible(this.meterSet.scene, enabled);
    if (this.blackHoleSet) setInkVisible(this.blackHoleSet.scene, enabled);
    if (this.worldLineSet) setInkVisible(this.worldLineSet.scene, enabled);
    if (this.akihabaraSet) setInkVisible(this.akihabaraSet.scene, enabled);
    if (this.crossSectionSet) setInkVisible(this.crossSectionSet.scene, enabled);
    if (this.shrineSet) setInkVisible(this.shrineSet.scene, enabled);
    if (this.subwaySet) setInkVisible(this.subwaySet.scene, enabled);
    if (this.hallwaySet) setInkVisible(this.hallwaySet.scene, enabled);
  }

  private snapCameraToPreset(preset: CameraPreset) {
    this.glide = null;
    this.isOrbitDragging = false;
    this.camera.position.set(...preset.pos);
    this.controls.target.set(...preset.target);
    this.camera.fov = preset.fov;
    this.camera.updateProjectionMatrix();
    // Temporarily disable damping during snap so residual OrbitControls velocity never pulls camera off-target!
    this.controls.enableDamping = false;
    this.controls.update();
    this.controls.enableDamping = true;
  }

  private glideToPreset(preset: CameraPreset) {
    this.isOrbitDragging = false;
    this.glide = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(...preset.pos),
      startTarget: this.controls.target.clone(),
      endTarget: new THREE.Vector3(...preset.target),
      startFov: this.camera.fov,
      endFov: preset.fov,
      elapsed: 0,
      duration: 0.48,
    };
  }

  private handleResize() {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1));
    const gtaoScale = this.isSoftwareGl ? 0.65 : 0.75;
    this.gtaoPass.setSize(Math.max(1, Math.round(w * gtaoScale)), Math.max(1, Math.round(h * gtaoScale)));
    this.renderFrame(0);
  }

  public selectScene(id: SetKind) {
    const item = getSceneById(id);
    this.sceneId = item.id;
    this.isOrbitDragging = false;
    this.glide = null;
    this.ensureSceneSet(item.id);
    const firstPreset = item.presets[0];
    this.presetId = firstPreset.id;
    if (item.id === 'lab' && firstPreset.recommendedLabMood) {
      this.labMood = firstPreset.recommendedLabMood;
    }
    this.steinerPulse = 0;
    this.snapCameraToPreset(firstPreset);
    this.emitNow();
    this.renderFrame(0);
  }

  public selectPreset(presetId: string, instant = false) {
    const item = getSceneById(this.sceneId);
    const preset = item.presets.find((p) => p.id === presetId) ?? item.presets[0];
    this.presetId = preset.id;
    if (this.sceneId === 'lab' && preset.recommendedLabMood) {
      this.labMood = preset.recommendedLabMood;
    }
    if (this.sceneId === 'hallway' && (preset.id === 'hall-fire' || preset.id === 'hall-taser')) {
      this.hallwayMood = 'loophole';
    }
    // Inside narrow Radio Kaikan corridor, snap cleanly if crossing the steel fire doors so camera never clips through door panels!
    const forceSnap = instant || this.sceneId === 'hallway';
    if (forceSnap) {
      this.snapCameraToPreset(preset);
    } else {
      this.glideToPreset(preset);
    }
    this.emitNow();
    this.renderFrame(0);
  }

  public resetView() {
    const item = getSceneById(this.sceneId);
    const preset = item.presets.find((p) => p.id === this.presetId) ?? item.presets[0];
    this.glideToPreset(preset);
    this.emitNow();
  }

  public setLabMood(mood: LabMoodId) {
    const wasBeta = this.labMood === 'worldlineB';
    this.labMood = mood;
    if (mood === 'worldlineB' && !wasBeta) {
      this.steinerPulse = 1.0;
    }
    this.renderFrame(0);
    this.emitNow();
  }

  public setMeterMode(mode: MeterModeId) {
    this.meterMode = mode;
    this.renderFrame(0);
    this.emitNow();
  }

  public setMeterBackdrop(backdrop: MeterBackdropId) {
    this.meterBackdrop = backdrop;
    this.renderFrame(0);
    this.emitNow();
  }

  public setBlackHoleOverdrive(on: boolean) {
    this.blackHoleOverdrive = on;
    this.renderFrame(0);
    this.emitNow();
  }

  public triggerWorldlineShift() {
    this.ensureSceneSet('worldline');
    this.worldLineSet!.triggerShift();
    this.worldlineShiftCount += 1;
    this.renderFrame(0);
    this.emitNow();
  }

  public setAkibaMood(mood: AkibaMoodId) {
    this.akibaMood = mood;
    this.renderFrame(0);
    this.emitNow();
  }

  public setAkibaDivergenceHud(on: boolean) {
    this.akibaDivergenceHud = on;
    this.emitNow();
  }

  public setCrossSectionMode(mode: CrossSectionModeId) {
    this.crossSectionMode = mode;
    this.renderFrame(0);
    this.emitNow();
  }

  public setShrineMood(mood: ShrineMoodId) {
    this.shrineMood = mood;
    this.renderFrame(0);
    this.emitNow();
  }

  public setSubwayMode(mode: SubwayModeId) {
    this.subwayMode = mode;
    this.renderFrame(0);
    this.emitNow();
  }

  public setHallwayMood(mood: HallwayMoodId) {
    this.hallwayMood = mood;
    this.renderFrame(0);
    this.emitNow();
  }

  public setInkEnabled(on: boolean) {
    this.inkEnabled = on;
    this.applyInkVisibility(on);
    this.renderFrame(0);
    this.emitNow();
  }

  public setDofEnabled(on: boolean) {
    this.dofEnabled = on;
    this.renderFrame(0);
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
    };
  }

  private emitNow() {
    this.lastEmitMs = performance.now();
    this.onUpdate(this.buildSnapshot());
  }

  private renderFrame(dt: number) {
    if (this.disposed) return;

    // Smooth cancelable camera glide (never let damped OrbitControls fight active glide!)
    if (this.glide) {
      this.glide.elapsed += Math.max(dt, 0.016);
      const t = Math.min(1, this.glide.elapsed / this.glide.duration);
      const e = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(this.glide.startPos, this.glide.endPos, e);
      this.controls.target.lerpVectors(this.glide.startTarget, this.glide.endTarget, e);
      this.camera.fov = this.glide.startFov + (this.glide.endFov - this.glide.startFov) * e;
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(this.controls.target);
      if (t >= 1) {
        this.glide = null;
        this.controls.enableDamping = false;
        this.controls.update();
        this.controls.enableDamping = true;
      }
    } else {
      this.controls.update();
    }

    if (this.steinerPulse > 0) {
      this.steinerPulse = Math.max(0, this.steinerPulse - dt * 1.15);
    }

    this.ensureSceneSet(this.sceneId);

    switch (this.sceneId) {
      case 'lab':
        this.labSet.update(this.labMood, this.elapsed);
        this.bloomPass.strength =
          this.labMood === 'ignition' || this.labMood === 'surge' || this.labMood === 'raid' ? 0.24 : 0.12;
        this.bloomPass.radius = 0.35;
        this.bloomPass.threshold =
          this.labMood === 'ignition' || this.labMood === 'surge' || this.labMood === 'raid' ? 1.06 : 1.32;
        break;
      case 'meter': {
        this.meterSet!.scene.environment =
          this.meterBackdrop === 'sunrise' ? this.getSkyEnv('sunrise') : this.envMap;
        this.meterSet!.update(this.meterMode, this.elapsed, this.meterBackdrop);
        this.bloomPass.strength = this.meterBackdrop === 'sunrise' ? 0.1 : 0.12;
        this.bloomPass.radius = 0.3;
        this.bloomPass.threshold = this.meterBackdrop === 'sunrise' ? 1.3 : 1.26;
        break;
      }
      case 'blackhole':
        this.blackHoleSet!.scene.environment = this.getDarkEnv('cosmic');
        this.blackHoleSet!.scene.environmentIntensity = 0.18;
        this.blackHoleSet!.update(this.elapsed, this.blackHoleOverdrive);
        this.bloomPass.strength = this.blackHoleOverdrive ? 0.28 : 0.21;
        this.bloomPass.radius = 0.38;
        this.bloomPass.threshold = 1.24;
        break;
      case 'worldline':
        this.worldLineSet!.update(this.elapsed, dt);
        this.bloomPass.strength = 0.16;
        this.bloomPass.radius = 0.34;
        this.bloomPass.threshold = 1.24;
        break;
      case 'akihabara': {
        const akibaEnvPreset: SkyEnvPreset =
          this.akibaMood === 'wwiii' ? 'wwiii' : this.akibaMood === 'twilight' ? 'dusk' : 'afternoon';
        this.akihabaraSet!.scene.environment = this.getSkyEnv(akibaEnvPreset);
        this.akihabaraSet!.scene.environmentIntensity = this.akibaMood === 'afternoon' ? 0.72 : 0.62;
        this.akihabaraSet!.update(this.akibaMood, this.elapsed);
        this.bloomPass.strength = this.akibaMood === 'afternoon' ? 0.12 : 0.22;
        this.bloomPass.radius = 0.36;
        this.bloomPass.threshold = 1.18;
        break;
      }
      case 'crosssection':
        this.crossSectionSet!.update(this.crossSectionMode, this.elapsed);
        this.bloomPass.strength = this.crossSectionMode === 'active' ? 0.16 : 0.1;
        this.bloomPass.radius = 0.34;
        this.bloomPass.threshold = 1.26;
        break;
      case 'shrine': {
        this.shrineSet!.scene.environment = this.getSkyEnv(
          this.shrineMood === 'rewind' ? 'dusk' : 'afternoon'
        );
        this.shrineSet!.scene.environmentIntensity = this.shrineMood === 'rewind' ? 0.42 : 0.62;
        this.shrineSet!.update(this.shrineMood, this.elapsed);
        this.bloomPass.strength = this.shrineMood === 'rewind' ? 0.18 : 0.11;
        this.bloomPass.radius = 0.34;
        this.bloomPass.threshold = this.shrineMood === 'rewind' ? 1.18 : 1.3;
        break;
      }
      case 'subway':
        this.subwaySet!.scene.environment = this.getDarkEnv('night');
        this.subwaySet!.scene.environmentIntensity = 0.22;
        this.subwaySet!.update(this.subwayMode, this.elapsed);
        this.bloomPass.strength = this.subwayMode === 'flash' ? 0.22 : 0.13;
        this.bloomPass.radius = 0.32;
        this.bloomPass.threshold = 1.32;
        break;
      case 'hallway':
        this.hallwaySet!.scene.environment = this.getDarkEnv('night');
        this.hallwaySet!.scene.environmentIntensity = 0.24;
        this.hallwaySet!.update(this.hallwayMood, this.elapsed);
        this.bloomPass.strength = this.hallwayMood === 'loophole' ? 0.18 : 0.12;
        this.bloomPass.radius = 0.34;
        this.bloomPass.threshold = 1.28;
        break;
    }

    const activeScene = this.getActiveScene();
    this.renderPass.scene = activeScene;
    this.gtaoPass.scene = activeScene;
    this.bokehPass.scene = activeScene;

    // 0. Tighten camera near/far clip planes per scene/preset for maximum 24-bit depth precision (zero Z-fighting!)
    const clip = computeCameraClipPlanes(this.sceneId, this.presetId);
    if (this.camera.near !== clip.near || this.camera.far !== clip.far) {
      this.camera.near = clip.near;
      this.camera.far = clip.far;
      this.camera.updateProjectionMatrix();
    }

    // 1. Update scene-calibrated Ground-Truth Ambient Occlusion (GTAOPass)
    if (this.lastGtaoSceneId !== this.sceneId) {
      this.lastGtaoSceneId = this.sceneId;
      const gtaoCfg = computeGtaoConfig(this.sceneId);
      this.gtaoPass.enabled = gtaoCfg.enabled;
      if (gtaoCfg.enabled) {
        this.gtaoPass.blendIntensity = gtaoCfg.blendIntensity;
        this.gtaoPass.updateGtaoMaterial({
          radius: gtaoCfg.radius,
          distanceExponent: gtaoCfg.distanceExponent,
          thickness: gtaoCfg.thickness,
          scale: gtaoCfg.scale,
        });
      }
    }

    // 2. Dynamic Depth of Field (BokehPass): tracks camera-to-target distance, pauses during orbit drag/glides
    const focusDist = this.camera.position.distanceTo(this.controls.target);
    const dofCfg = computeCinematicDofConfig({
      sceneId: this.sceneId,
      presetId: this.presetId,
      focusDistance: focusDist,
      userEnabled: this.dofEnabled,
      isInteracting: this.isOrbitDragging || this.glide !== null,
    });
    this.bokehPass.enabled = dofCfg.enabled;
    if (dofCfg.enabled) {
      const u = this.bokehPass.uniforms as Record<string, { value: number }>;
      u.focus.value = dofCfg.focus;
      u.aperture.value = dofCfg.aperture;
      u.maxblur.value = dofCfg.maxblur;
      if (u.nearClip) u.nearClip.value = this.camera.near;
      if (u.farClip) u.farClip.value = this.camera.far;
    }

    // 3. Animate Filmic Grade fine grain seed cleanly every frame
    this.filmicPass.uniforms.uTime.value = this.elapsed;

    this.composer.render();
  }

  private afterDraw(fn: () => void) {
    if (!this.isSoftwareGl) {
      this.rafId = requestAnimationFrame(fn);
      return;
    }
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      this.timerId = window.setTimeout(fn, 280);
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
        this.timerId = window.setTimeout(poll, 24);
      } else {
        gl.deleteSync(sync);
        this.timerId = window.setTimeout(fn, 280);
      }
    };
    this.timerId = window.setTimeout(poll, 24);
  }

  private scheduleNext() {
    this.afterDraw(() => {
      if (this.disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0, (now - this.lastWallMs) / 1000));
      this.lastWallMs = now;
      this.elapsed += dt;

      const hadPulse = this.steinerPulse > 0;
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
