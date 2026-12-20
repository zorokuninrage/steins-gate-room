import type { SceneId } from './scenes';

export type Vec3Tuple = [number, number, number];

export const DIMENSIONAL_ZONES: ReadonlySet<SceneId> = new Set<SceneId>([
  'meter',
  'blackhole',
  'worldline',
]);

export function isDimensionalZone(id: SceneId): boolean {
  return DIMENSIONAL_ZONES.has(id);
}

/**
 * Exact 1.2km x 1.2km Akihabara One-World coordinate anchors (1 unit = 1 meter).
 * Physical Akihabara zones share Y=0 street datum; dimensional zones (meter, blackhole, worldline)
 * reside in isolated off-world pockets accessed strictly via instant Cut.
 * +X East, -X West, +Y Up, -Z North, +Z South.
 */
export const WORLD_ANCHORS = {
  /** Braun Building (X[-112,-88], Z[-284,-264]), 1F floor at Y = 0.00 */
  braun1F: [-102, 0, -274] as Vec3Tuple,
  /** Future Gadget Lab Room 201 stacked directly above 1F at Y = +3.08 */
  braun2F: [-102, 3.08, -274] as Vec3Tuple,
  /** Divergence Meter isolated in its own Other-Dimension studio pocket (Cut-only) */
  meter: [0, -320, 0] as Vec3Tuple,
  /** AkihabaraSet shifted Y + 5.4 so ROAD_Y (-5.4) sits flush at street level Y = 0.00 */
  akihabara: [0, 5.4, 0] as Vec3Tuple,
  /** Radio Kaikan 2010 8F Hallway inside X[+16,+64], Z[+24,+72] at Y = +28.0 */
  hallway: [38, 28.0, 56] as Vec3Tuple,
  /** Yanabayashi Shrine shifted Y - 4.5 at X[+184,+234], Z[+258,+304] (walls flush at Y=0.0) */
  shrine: [209, -4.5, 281] as Vec3Tuple,
  /** Underground Hibiya Subway (H16) at X[+140,+220], Z[+70,+150], Y = -12.0 */
  subway: [180, -12.0, 110] as Vec3Tuple,
  /** SERN Back Alley split out of SubwayWatchSet at street level Y = 0.0 inside X[+14,+126], Z[+14,+20] */
  sernAlley: [32, 0.0, 17.0] as Vec3Tuple,
  /** Kerr Black Hole isolated Other-Dimension matte-black void pocket (Cut-only) */
  blackhole: [0, -160, 0] as Vec3Tuple,
  /** World Line Rope isolated Other-Dimension Attractor Field space (Cut-only) */
  worldline: [0, 240, 0] as Vec3Tuple,
} as const;

/**
 * Exact collision-free road, river, bridge, and landmark bounds from blueprint.
 */
export const CITY_BOUNDS = {
  walkableHalf: 600,
  skylineInnerR: 650,
  skylineOuterR: 1800,
  chuoDoriX: [-14, 14] as const,
  junkStreetX: [-84, -74] as const,
  tashiroDoriX: [-158, -148] as const,
  eastStationBlvdX: [168, 188] as const,
  kuramaebashiZ: [-450, -420] as const,
  midCrossZ: [-176, -162] as const,
  sernAlleyZ: [14, 20] as const,
  kandaRiverZ: [200, 238] as const,
  kandaWaterY: -3.8,
  kandaBedY: -5.5,
  yanagiharaZ: [240, 254] as const,
  yamanoteX: [130, 168] as const,
  yamanoteRailY: 7.0,
  chuoSobuZ: [-42, -20] as const,
  chuoSobuRailY: 16.0,
  radioKaikan: { xMin: 16, xMax: 64, zMin: 24, zMax: 72, height: 38.0 },
  udx: { xMin: 42, xMax: 126, zMin: -290, zMax: -180, height: 99.5 },
  akibaBridgeDeck: { xMin: 112, xMax: 130, zMin: -162, zMax: -62, y: 6.0 },
  segaSouth: { xMin: -48, xMax: -16, zMin: 28, zMax: 62, height: 34.0 },
  segaNorth: { xMin: -48, xMax: -16, zMin: -130, zMax: -96, height: 36.0 },
  sofmap: { xMin: -48, xMax: -16, zMin: -246, zMax: -206, height: 32.0 },
  yodobashi: { xMin: 188, xMax: 308, zMin: -120, zMax: 60, height: 48.0 },
  maachEcute: { xMin: 16, xMax: 126, zMin: 168, zMax: 196, height: 11.5 },
  horinPark: { xMin: -142, xMax: -108, zMin: -252, zMax: -214 },
  mayQueen: { xMin: -142, xMax: -118, zMin: -392, zMax: -372, height: 16.0 },
  coinLockers: { xMin: 128, xMax: 148, zMin: 74, zMax: 86, height: 4.8 },
  subwayKiosk: { xMin: 176, xMax: 192, zMin: 88, zMax: 104, height: 4.2 },
  braunBldg: { xMin: -112, xMax: -88, zMin: -284, zMax: -264, roofY: 9.5 },
  shrine: { xMin: 184, xMax: 234, zMin: 258, zMax: 304 },
  cloudDeckY: 150.0,
} as const;

export function getZoneAnchor(zoneId: SceneId): Vec3Tuple {
  switch (zoneId) {
    case 'lab':
      return WORLD_ANCHORS.braun2F;
    case 'crosssection':
      return WORLD_ANCHORS.braun1F;
    case 'meter':
      return WORLD_ANCHORS.meter;
    case 'akihabara':
      return WORLD_ANCHORS.akihabara;
    case 'hallway':
      return WORLD_ANCHORS.hallway;
    case 'shrine':
      return WORLD_ANCHORS.shrine;
    case 'subway':
      return WORLD_ANCHORS.subway;
    case 'blackhole':
      return WORLD_ANCHORS.blackhole;
    case 'worldline':
      return WORLD_ANCHORS.worldline;
  }
}

export function localToWorld(zoneId: SceneId, local: Vec3Tuple): Vec3Tuple {
  const a = getZoneAnchor(zoneId);
  return [
    Number((a[0] + local[0]).toFixed(3)),
    Number((a[1] + local[1]).toFixed(3)),
    Number((a[2] + local[2]).toFixed(3)),
  ];
}

/**
 * SERN Back Alley local coordinates (originally x around -6.8, z in [-11, +6])
 * are centered at local (-6.8, 0, 0), rotated -90° around Y so local -Z points +X (East along SERN Alley),
 * then placed at WORLD_ANCHORS.sernAlley (32, 0, 17).
 * Rotation -PI/2 around Y maps (dx, dy, dz) -> (-dz, dy, dx).
 */
export function sernAlleyLocalToWorld(local: Vec3Tuple): Vec3Tuple {
  const dx = local[0] - -6.8;
  const dy = local[1];
  const dz = local[2];
  const a = WORLD_ANCHORS.sernAlley;
  return [
    Number((a[0] - dz).toFixed(3)),
    Number((a[1] + dy).toFixed(3)),
    Number((a[2] + dx).toFixed(3)),
  ];
}
