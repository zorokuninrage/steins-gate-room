// WorldDirector: Rick's Clips-style C1 continuous camera fly-through choreography across
// the unified 1.2km Akihabara worldScene. Uses Ken Perlin's C2-smooth quintic smootherstep(t)
// and CatmullRomCurve3 splines with zero artificial drift/shake, automated cutaway wall timing,
// 2-frame CRT whiteout flash for Lab <-> Black Hole, multi-hop BFS bridging, and continuous City Tour.
import * as THREE from 'three';
import { getSceneById, type CameraPreset, type SceneId } from './scenes';
import { isDimensionalZone, type Vec3Tuple } from './worldCoords';

export interface CameraPose {
  pos: Vec3Tuple;
  target: Vec3Tuple;
  fov: number;
}

export interface FlightSample {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  progress: number;
  done: boolean;
  activeLegFrom: SceneId;
  activeLegTo: SceneId;
  /** True when the Braun Building +Z facade & Lab +Z wall should peel open */
  braunCutawayOpen: boolean;
  /** True when Radio Kaikan 8F exterior window cutaway should peel open */
  radioKaikanCutawayOpen: boolean;
  /** 0..1 CRT whiteout flash intensity (reserved for special portal effects) */
  crtFlash: number;
  /** Zones currently active along the flight so interior groups stay visible during entry/exit */
  visibleZones: SceneId[];
}

export interface FlightLegSpec {
  from: SceneId;
  to: SceneId;
  toPresetId?: string;
  duration: number;
  posWaypoints: Vec3Tuple[];
  targetWaypoints: Vec3Tuple[];
  startFov: number;
  endFov: number;
  braunCutaway: boolean;
  radioKaikanCutaway: boolean;
  crtFlashWindow: [number, number] | null;
}

export interface FlightPlan {
  legs: FlightLegSpec[];
  totalDuration: number;
  finalSceneId: SceneId;
  finalPresetId: string;
  isTour: boolean;
}

/** Quintic C2-smooth easing (zero 1st and 2nd derivatives at endpoints -> Rick's Clips glide). */
export function smootherstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * Dimensional zones (Divergence Meter, 36-Byte Crush, World Lines) live in another dimension
 * completely isolated from Akihabara and MUST always transition via instant Cut.
 */
export function requiresCutTransition(from: SceneId, to: SceneId): boolean {
  if (from === to) return false;
  return isDimensionalZone(from) || isDimensionalZone(to);
}

/** Direct adjacency graph of the 5 physical Akihabara road-corridor C1 camera bridges. */
const BRIDGE_GRAPH: Record<SceneId, SceneId[]> = {
  lab: ['crosssection', 'akihabara'],
  crosssection: ['lab'],
  akihabara: ['lab', 'hallway', 'subway', 'shrine'],
  hallway: ['akihabara'],
  subway: ['akihabara'],
  shrine: ['akihabara'],
  // Other-dimension zones have zero physical flight bridges (Cut-only)
  meter: [],
  blackhole: [],
  worldline: [],
};

/** Finds shortest physical Akihabara zone-hop path via BFS (dimensional zones return direct [from, to]). */
export function findZonePath(from: SceneId, to: SceneId): SceneId[] {
  if (from === to) return [from];
  if (requiresCutTransition(from, to)) return [from, to];
  const queue: SceneId[][] = [[from]];
  const visited = new Set<SceneId>([from]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const last = path[path.length - 1];
    for (const next of BRIDGE_GRAPH[last] ?? []) {
      if (visited.has(next)) continue;
      const nextPath = [...path, next];
      if (next === to) return nextPath;
      visited.add(next);
      queue.push(nextPath);
    }
  }
  return [from, to];
}

function getPresetOrFirst(zoneId: SceneId, presetId?: string): CameraPreset {
  const catalog = getSceneById(zoneId);
  if (presetId) {
    const found = catalog.presets.find((p) => p.id === presetId);
    if (found) return found;
  }
  return catalog.presets[0];
}

interface BridgeMidpoints {
  duration: number;
  posMid: Vec3Tuple[];
  targetMid: Vec3Tuple[];
  braunCutaway?: boolean;
  radioKaikanCutaway?: boolean;
  crtFlashWindow?: [number, number];
}

/**
 * Exact authored midpoints for all 8 forward C1 camera flight bridges.
 * Reverse legs automatically mirror posMid & targetMid so every bridge is C1 bidirectional.
 */
function getDirectBridgeMidpoints(
  a: SceneId,
  b: SceneId,
  destPresetId?: string
): { forward: boolean; spec: BridgeMidpoints } {
  const key = `${a}->${b}`;
  const revKey = `${b}->${a}`;

  const table: Record<string, BridgeMidpoints> = {
    // 1. Lab <-> CrossSection: pull south out through +Z facade while peeling Braun cutaway walls
    'lab->crosssection': {
      duration: 2.6,
      posMid: [
        [-101.6, 4.4, -269.2],
        [-100.8, 3.85, -264.8],
      ],
      targetMid: [
        [-101.0, 3.6, -274.8],
        [-100.3, 3.1, -274.5],
      ],
      braunCutaway: true,
    },

    // 2. Lab <-> Akihabara: exit Lab -X window -> sweep right down Junk Street beneath power lines
    //    -> turn east along Mid Cross-Street (Z=-169) -> cruise down Chuo-dori canyon past Sofmap, SEGA,
    //    traffic signals, taxis, and underneath the green Chuo-Sobu steel viaduct past Radio Kaikan!
    'lab->akihabara': {
      duration: 5.8,
      posMid: [
        [-107.6, 4.6, -274.0],
        [-79.0, 6.2, -242.0],
        [-79.0, 6.4, -172.0],
        [-38.0, 7.2, -169.0],
        [-2.0, 7.5, -132.0],
        [-1.5, 6.8, -42.0],
        [-3.5, 11.5, 86.0],
      ],
      targetMid: [
        [-112.0, 4.2, -262.0],
        [-79.0, 4.6, -182.0],
        [-34.0, 6.0, -169.0],
        [-2.0, 7.2, -125.0],
        [0.0, 7.4, -36.0],
        [10.0, 12.5, 38.0],
        [12.0, 16.5, 24.0],
      ],
    },

    // 3. Akihabara <-> Hallway: cruise up Chuo-dori past taxis & crosswalk -> crane up Radio Kaikan past crashed FG204 -> open 8F cutaway
    'akihabara->hallway': {
      duration: 4.4,
      posMid: [
        [2.0, 8.5, 112.0],
        [10.0, 22.0, 82.0],
        [24.0, 35.0, 68.0],
        [36.8, 30.8, 67.8],
      ],
      targetMid: [
        [24.0, 18.0, 56.0],
        [34.0, 28.0, 50.0],
        [38.0, 32.0, 46.0],
        [38.0, 29.1, 52.0],
      ],
      radioKaikanCutaway: true,
    },

    // 4. Akihabara <-> Subway: glide down Chuo-dori -> turn down SERN Alley OR swoop across Electric Town Plaza into Hibiya Exit 3 kiosk
    'akihabara->subway':
      destPresetId === 'sub-alley'
        ? {
            duration: 3.2,
            posMid: [
              [-1.0, 5.4, 62.0],
              [12.0, 3.6, 20.0],
              [22.0, 2.4, 17.5],
            ],
            targetMid: [
              [14.0, 3.2, 22.0],
              [28.0, 2.0, 17.2],
              [33.5, 1.2, 17.0],
            ],
          }
        : {
            duration: 4.8,
            posMid: [
              [4.0, 7.5, 86.0],
              [78.0, 11.5, 76.0],
              [154.0, 9.5, 88.0],
              [184.0, 4.8, 95.5],
              [181.2, -6.4, 104.5],
            ],
            targetMid: [
              [62.0, 8.5, 68.0],
              [138.0, 7.0, 82.0],
              [182.0, 3.5, 94.0],
              [183.0, -3.5, 100.5],
              [180.4, -10.5, 108.5],
            ],
          },

    // 5. Akihabara <-> Shrine: skim down Chuo-dori onto Manseibashi Bridge -> sweep east above shimmering Kanda River & 1912 red-brick arches -> descend into -4.5m courtyard
    'akihabara->shrine': {
      duration: 4.8,
      posMid: [
        [-2.0, 8.2, 165.0],
        [14.0, 8.5, 214.0],
        [98.0, 9.5, 222.0],
        [174.0, 9.2, 232.0],
        [192.0, 8.0, 266.0],
      ],
      targetMid: [
        [18.0, 5.0, 210.0],
        [92.0, 6.0, 216.0],
        [170.0, 5.5, 230.0],
        [204.0, 1.5, 272.0],
        [208.5, -1.8, 280.0],
      ],
    },
  };

  if (table[key]) {
    return { forward: true, spec: table[key] };
  }
  if (table[revKey]) {
    const rev = table[revKey];
    return {
      forward: false,
      spec: {
        ...rev,
        posMid: [...rev.posMid].reverse(),
        targetMid: [...rev.targetMid].reverse(),
      },
    };
  }
  // Safe fallback straight spline for any direct hop
  return {
    forward: true,
    spec: {
      duration: 2.4,
      posMid: [],
      targetMid: [],
    },
  };
}

/**
 * Builds a single-leg or multi-hop continuous C1 FlightPlan from the current live camera pose
 * to any destination zone + preset.
 */
export function buildFlightPlan(params: {
  fromSceneId: SceneId;
  fromPose: CameraPose;
  toSceneId: SceneId;
  toPresetId?: string;
  isTour?: boolean;
}): FlightPlan {
  const destPreset = getPresetOrFirst(params.toSceneId, params.toPresetId);

  // Same-zone smooth preset glide (no multi-hop)
  if (params.fromSceneId === params.toSceneId) {
    const dist = Math.hypot(
      destPreset.pos[0] - params.fromPose.pos[0],
      destPreset.pos[1] - params.fromPose.pos[1],
      destPreset.pos[2] - params.fromPose.pos[2]
    );
    const dur = Math.max(0.55, Math.min(2.4, 0.45 + dist * 0.014));
    const leg: FlightLegSpec = {
      from: params.fromSceneId,
      to: params.toSceneId,
      toPresetId: destPreset.id,
      duration: dur,
      posWaypoints: [params.fromPose.pos, destPreset.pos],
      targetWaypoints: [params.fromPose.target, destPreset.target],
      startFov: params.fromPose.fov,
      endFov: destPreset.fov,
      braunCutaway: params.toSceneId === 'crosssection',
      radioKaikanCutaway: params.toSceneId === 'hallway',
      crtFlashWindow: null,
    };
    return {
      legs: [leg],
      totalDuration: dur,
      finalSceneId: params.toSceneId,
      finalPresetId: destPreset.id,
      isTour: Boolean(params.isTour),
    };
  }

  const hopPath = findZonePath(params.fromSceneId, params.toSceneId);
  const legs: FlightLegSpec[] = [];
  let cursorPose: CameraPose = params.fromPose;

  for (let i = 0; i < hopPath.length - 1; i++) {
    const legFrom = hopPath[i];
    const legTo = hopPath[i + 1];
    const isFinalLeg = i === hopPath.length - 2;
    const legDestPreset = isFinalLeg
      ? destPreset
      : getPresetOrFirst(legTo, legTo === 'akihabara' ? 'city-overview' : undefined);

    const { spec } = getDirectBridgeMidpoints(legFrom, legTo, legDestPreset.id);
    // Keep multi-hop trips brisk (~22% faster per intermediate leg)
    const speedFactor = hopPath.length > 2 ? 0.8 : 1.0;
    const duration = Number((spec.duration * speedFactor).toFixed(3));

    legs.push({
      from: legFrom,
      to: legTo,
      toPresetId: legDestPreset.id,
      duration,
      posWaypoints: [cursorPose.pos, ...spec.posMid, legDestPreset.pos],
      targetWaypoints: [cursorPose.target, ...spec.targetMid, legDestPreset.target],
      startFov: cursorPose.fov,
      endFov: legDestPreset.fov,
      braunCutaway: Boolean(spec.braunCutaway || legTo === 'crosssection' || legFrom === 'crosssection'),
      radioKaikanCutaway: Boolean(spec.radioKaikanCutaway || legTo === 'hallway' || legFrom === 'hallway'),
      crtFlashWindow: spec.crtFlashWindow ?? null,
    });

    cursorPose = {
      pos: legDestPreset.pos,
      target: legDestPreset.target,
      fov: legDestPreset.fov,
    };
  }

  const totalDuration = legs.reduce((acc, l) => acc + l.duration, 0);
  return {
    legs,
    totalDuration,
    finalSceneId: params.toSceneId,
    finalPresetId: destPreset.id,
    isTour: Boolean(params.isTour),
  };
}

/**
 * Builds the continuous one-take "City Tour" sequence visiting all 6 physical Akihabara landmarks
 * in one unbroken street-corridor C1 camera flight (dimensional Cut-only zones are excluded):
 * Lab -> Cross-Section -> Junk St / Chuo-dori Panorama -> Radio Kaikan 8F Hallway -> Subway Platform ->
 * Yanabayashi Shrine -> Akihabara Panorama.
 */
export function buildCityTourPlan(fromSceneId: SceneId, fromPose: CameraPose): FlightPlan {
  const stops: { zone: SceneId; presetId: string }[] = [
    { zone: 'lab', presetId: 'lab-overview' },
    { zone: 'crosssection', presetId: 'cs-full' },
    { zone: 'akihabara', presetId: 'city-chuo-street' },
    { zone: 'hallway', presetId: 'hall-wide' },
    { zone: 'subway', presetId: 'sub-platform' },
    { zone: 'shrine', presetId: 'shrine-courtyard' },
    { zone: 'akihabara', presetId: 'city-overview' },
  ];

  // If starting from a Cut-only other dimension, begin cleanly at Lab's physical overview pose
  const startFromDimensional = isDimensionalZone(fromSceneId);
  const startPreset = getPresetOrFirst('lab', 'lab-overview');
  const startIndex = fromSceneId === 'lab' || startFromDimensional ? 1 : 0;
  const allLegs: FlightLegSpec[] = [];
  let curZone: SceneId = startFromDimensional ? 'lab' : fromSceneId;
  let curPose: CameraPose = startFromDimensional
    ? { pos: startPreset.pos, target: startPreset.target, fov: startPreset.fov }
    : fromPose;

  for (let i = startIndex; i < stops.length; i++) {
    const stop = stops[i];
    const sub = buildFlightPlan({
      fromSceneId: curZone,
      fromPose: curPose,
      toSceneId: stop.zone,
      toPresetId: stop.presetId,
      isTour: true,
    });
    allLegs.push(...sub.legs);
    const p = getPresetOrFirst(stop.zone, stop.presetId);
    curZone = stop.zone;
    curPose = { pos: p.pos, target: p.target, fov: p.fov };
  }

  return {
    legs: allLegs,
    totalDuration: allLegs.reduce((acc, l) => acc + l.duration, 0),
    finalSceneId: 'akihabara',
    finalPresetId: 'city-overview',
    isTour: true,
  };
}

interface CompiledLeg {
  spec: FlightLegSpec;
  posCurve: THREE.CatmullRomCurve3;
  targetCurve: THREE.CatmullRomCurve3;
  startTime: number;
  endTime: number;
}

/**
 * Stateful, allocation-free per-frame sampler for an active FlightPlan.
 */
export class WorldFlightRunner {
  public readonly plan: FlightPlan;
  private compiled: CompiledLeg[];
  private elapsed = 0;
  private scratchPos = new THREE.Vector3();
  private scratchTarget = new THREE.Vector3();

  constructor(plan: FlightPlan) {
    this.plan = plan;
    let cursor = 0;
    this.compiled = plan.legs.map((spec) => {
      const posPts = spec.posWaypoints.map((v) => new THREE.Vector3(v[0], v[1], v[2]));
      const tgtPts = spec.targetWaypoints.map((v) => new THREE.Vector3(v[0], v[1], v[2]));
      const posCurve = new THREE.CatmullRomCurve3(posPts, false, 'centripetal', 0.5);
      const targetCurve = new THREE.CatmullRomCurve3(tgtPts, false, 'centripetal', 0.5);
      const startTime = cursor;
      cursor += spec.duration;
      return { spec, posCurve, targetCurve, startTime, endTime: cursor };
    });
  }

  public advance(dt: number): FlightSample {
    this.elapsed = Math.min(this.plan.totalDuration, this.elapsed + Math.max(0, dt));
    return this.sampleAt(this.elapsed);
  }

  public sampleAt(timeSec: number): FlightSample {
    const clampedT = Math.max(0, Math.min(this.plan.totalDuration, timeSec));
    const done = clampedT >= this.plan.totalDuration - 1e-5;

    let leg = this.compiled[this.compiled.length - 1];
    for (let i = 0; i < this.compiled.length; i++) {
      if (clampedT <= this.compiled[i].endTime || i === this.compiled.length - 1) {
        leg = this.compiled[i];
        break;
      }
    }

    const rawU = leg.spec.duration > 0 ? (clampedT - leg.startTime) / leg.spec.duration : 1;
    const u = Math.max(0, Math.min(1, rawU));
    const eased = smootherstep(u);

    // Special case: Lab <-> BlackHole uses a hard teleport jump at the CRT whiteout flash midpoint (u = 0.5)
    // so the camera dives cleanly into PhoneWave #8, flashes white for 2 frames, and emerges at Y = -160m!
    let crtFlash = 0;
    if (leg.spec.crtFlashWindow) {
      const [fStart, fEnd] = leg.spec.crtFlashWindow;
      if (u >= fStart && u <= fEnd) {
        const mid = (fStart + fEnd) * 0.5;
        const half = Math.max(0.005, (fEnd - fStart) * 0.5);
        crtFlash = Math.max(0, 1 - Math.abs(u - mid) / half);
      }

      const ptsPos = leg.spec.posWaypoints;
      const ptsTgt = leg.spec.targetWaypoints;
      if (u < 0.5) {
        const subU = smootherstep(u / 0.5);
        const p0 = ptsPos[0];
        const p1 = ptsPos[1] ?? ptsPos[0];
        const p2 = ptsPos[2] ?? p1;
        const t0 = ptsTgt[0];
        const t1 = ptsTgt[1] ?? ptsTgt[0];
        // Quadratic Bezier dive into PhoneWave #8 (or out of BlackHole)
        const inv = 1 - subU;
        this.scratchPos.set(
          inv * inv * p0[0] + 2 * inv * subU * p1[0] + subU * subU * p2[0],
          inv * inv * p0[1] + 2 * inv * subU * p1[1] + subU * subU * p2[1],
          inv * inv * p0[2] + 2 * inv * subU * p1[2] + subU * subU * p2[2]
        );
        this.scratchTarget.set(
          THREE.MathUtils.lerp(t0[0], t1[0], subU),
          THREE.MathUtils.lerp(t0[1], t1[1], subU),
          THREE.MathUtils.lerp(t0[2], t1[2], subU)
        );
      } else {
        const subU = smootherstep((u - 0.5) / 0.5);
        const pStart = ptsPos[ptsPos.length - 2] ?? ptsPos[0];
        const pEnd = ptsPos[ptsPos.length - 1];
        const tStart = ptsTgt[ptsTgt.length - 2] ?? ptsTgt[0];
        const tEnd = ptsTgt[ptsTgt.length - 1];
        this.scratchPos.set(
          THREE.MathUtils.lerp(pStart[0], pEnd[0], subU),
          THREE.MathUtils.lerp(pStart[1], pEnd[1], subU),
          THREE.MathUtils.lerp(pStart[2], pEnd[2], subU)
        );
        this.scratchTarget.set(
          THREE.MathUtils.lerp(tStart[0], tEnd[0], subU),
          THREE.MathUtils.lerp(tStart[1], tEnd[1], subU),
          THREE.MathUtils.lerp(tStart[2], tEnd[2], subU)
        );
      }
    } else {
      leg.posCurve.getPoint(eased, this.scratchPos);
      leg.targetCurve.getPoint(eased, this.scratchTarget);
    }

    const fov = THREE.MathUtils.lerp(leg.spec.startFov, leg.spec.endFov, eased);

    // Automatically open cutaway walls when entering or leaving CrossSection / Hallway
    const braunCutawayOpen =
      leg.spec.braunCutaway &&
      ((leg.spec.to === 'crosssection' && u > 0.12) ||
        (leg.spec.from === 'crosssection' && u < 0.88));
    const radioKaikanCutawayOpen =
      leg.spec.radioKaikanCutaway &&
      ((leg.spec.to === 'hallway' && u > 0.35) || (leg.spec.from === 'hallway' && u < 0.65));

    const visibleZones: SceneId[] = [leg.spec.from, leg.spec.to];
    if (visibleZones.includes('crosssection') && !visibleZones.includes('lab')) {
      visibleZones.push('lab');
    }

    return {
      pos: this.scratchPos.clone(),
      target: this.scratchTarget.clone(),
      fov,
      progress: this.plan.totalDuration > 0 ? clampedT / this.plan.totalDuration : 1,
      done,
      activeLegFrom: leg.spec.from,
      activeLegTo: leg.spec.to,
      braunCutawayOpen,
      radioKaikanCutawayOpen,
      crtFlash,
      visibleZones,
    };
  }
}
