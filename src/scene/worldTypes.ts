import type * as THREE from 'three';
import type { SceneId } from './scenes';

export type CityMoodId = 'afternoon' | 'golden' | 'twilight' | 'wwiii';
export type TransitionMode = 'fly' | 'cut';

export interface ZoneAtmosphere {
  fogColor: string;
  fogNear: number;
  fogFar: number;
  skyTint?: string;
  keyColor: string;
  keyIntensity: number;
  keyOffset: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  shadowSpan: number;
  exposure?: number;
}

export interface WorldZone {
  id: SceneId;
  group: THREE.Group;
  anchor: THREE.Vector3;
  localLights: THREE.Light[];
  cutawayWalls?: THREE.Object3D[];
  interiorGroup?: THREE.Object3D;
  cullRadius?: number;
  atmosphere: ZoneAtmosphere;
}
