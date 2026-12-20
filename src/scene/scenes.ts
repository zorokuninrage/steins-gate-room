// Pure Scene Explorer catalog: 9 richly detailed, character-free Steins;Gate 3D environments
// covering every scene and shot from both Production Breakdowns (including "The Microwave That Started World War Three").
import type { V3 } from '../kit/cameraCheck';
import type { SetKind } from './shots';

export type LabMoodId = 'golden' | 'ignition' | 'fluorescent' | 'surge' | 'worldlineB' | 'raid';
export type MeterModeId = 'steinsgate' | 'alpha' | 'beta' | 'cycling';
export type MeterBackdropId = 'dark' | 'sunrise';
export type AkibaMoodId = 'afternoon' | 'twilight' | 'wwiii';
export type CrossSectionModeId = 'active' | 'standby';
export type ShrineMoodId = 'daylight' | 'rewind';
export type SubwayModeId = 'jammed' | 'ticking' | 'flash';
export type HallwayMoodId = 'cold' | 'loophole';

export interface CameraPreset {
  id: string;
  label: string;
  pos: V3;
  target: V3;
  fov: number;
  recommendedLabMood?: LabMoodId;
}

export interface SceneCatalogItem {
  id: SetKind;
  number: string;
  name: string;
  shortName: string;
  location: string;
  pdfRef: string;
  lightingSummary: string;
  description: string;
  presets: CameraPreset[];
}

export const SCENES: SceneCatalogItem[] = [
  {
    id: 'lab',
    number: '01',
    name: 'Future Gadget Lab — Room 201',
    shortName: 'Gadget Lab',
    location: '2F above Braun Tube Workshop, Akihabara',
    pdfRef: 'Shots 1A–4B · SERN Raid 4A',
    lightingSummary: '3800K golden · 8000K cyan arcs · 5000K fluor · 6800K SERN Raid',
    description:
      'Authentic two-room Future Gadget Lab (Room 201): aged Showa plaster walls, concrete ceiling beams, left venetian-blind window, recessed genkan entryway (opening to a stark 5200K hallway backlight during SERN Raid mood with overturned coffee mug), clock, Newpon calendar, FUTURE GADGET LABORATORY whiteboard, moss-green sofa, tatami coffee table, counter & vintage fridge, Braun 21" CRT TV, Mayuri’s sunhat crafting table, and partition curtain opening into the back Development Room with PhoneWave (#8), Time Leap rig, IBN 5100, and Daru’s dual-CRT desk.',
    presets: [
      {
        id: 'lab-overview',
        label: 'Reference View',
        pos: [-1.18, 1.46, 2.78],
        target: [0.32, 1.14, -1.68],
        fov: 58,
        recommendedLabMood: 'golden',
      },
      {
        id: 'lab-raid',
        label: 'Doorway Raid',
        pos: [1.05, 1.15, 1.12],
        target: [-1.42, 0.88, -2.35],
        fov: 54,
        recommendedLabMood: 'raid',
      },
      {
        id: 'lab-tv-wall',
        label: 'TV & Media Wall',
        pos: [-0.25, 1.46, -0.85],
        target: [-0.1, 1.06, 3.25],
        fov: 58,
        recommendedLabMood: 'golden',
      },
      {
        id: 'lab-devroom',
        label: 'Dev Room',
        pos: [3.65, 1.56, 1.75],
        target: [5.35, 1.02, -0.78],
        fov: 52,
        recommendedLabMood: 'fluorescent',
      },
      {
        id: 'lab-phonewave',
        label: 'PhoneWave (#8)',
        pos: [4.22, 1.12, -0.22],
        target: [5.26, 0.98, -0.26],
        fov: 42,
        recommendedLabMood: 'ignition',
      },
      {
        id: 'lab-timeleap',
        label: 'Time Leap Rig',
        pos: [4.12, 1.22, 0.72],
        target: [5.22, 0.98, 0.08],
        fov: 45,
        recommendedLabMood: 'fluorescent',
      },
      {
        id: 'lab-daru',
        label: "Daru's Desk",
        pos: [4.62, 1.42, -0.75],
        target: [5.22, 1.08, -2.42],
        fov: 48,
        recommendedLabMood: 'fluorescent',
      },
    ],
  },
  {
    id: 'meter',
    number: '02',
    name: 'Divergence Meter (1.048596)',
    shortName: 'Divergence Meter',
    location: 'Future Gadget Lab Workbench · Macro',
    pdfRef: 'Shots 1C & 7B',
    lightingSummary: '2200K glowing Nixie filaments · Dark Lab or 3800K Golden Sunrise',
    description:
      'Macro studio view of the eight-tube glass Nixie Divergence Meter mounted on weathered brushed gunmetal steel with brass toggle switches, internal anode mesh, coiled braided power lead, spare unlit tube, and toggleable Golden Morning Sunrise sky backdrop with drifting dust motes (Shot 7B).',
    presets: [
      {
        id: 'meter-hero',
        label: 'Hero Macro',
        pos: [0.18, 0.25, 0.68],
        target: [0.0, 0.16, 0.0],
        fov: 38,
      },
      {
        id: 'meter-angle',
        label: 'Three-Quarter',
        pos: [-0.52, 0.34, 0.56],
        target: [0.02, 0.15, 0.0],
        fov: 40,
      },
      {
        id: 'meter-tubes',
        label: 'Tube Close-Up',
        pos: [0.06, 0.2, 0.36],
        target: [-0.04, 0.17, 0.0],
        fov: 34,
      },
    ],
  },
  {
    id: 'blackhole',
    number: '03',
    name: 'Kerr Black Hole & 36-Byte Crush',
    shortName: '36-Byte Crush',
    location: 'Microscopic Ring Singularity · LHC Relay',
    pdfRef: 'Shots 2B & 4B',
    lightingSummary: '8500K cyan-white photon ring · 2800K amber 36B / 3.24 TB stream',
    description:
      'Relativistic Kerr singularity with custom turbulent plasma accretion disk shader, gravitationally-lensed vertical Einstein halo, backward-spinning analog wall clock, glowing 00:01 digital timer (1 sec = 1 hour), funnel-warped spacetime coordinate grid, and Overdrive 3.24 TB → 36 BYTES (-48 HRS) collider surge.',
    presets: [
      {
        id: 'bh-hero',
        label: 'Gargantua & Fabric',
        pos: [-0.38, 0.92, 5.15],
        target: [-0.15, -0.04, 0.0],
        fov: 50,
      },
      {
        id: 'bh-timer',
        label: '00:01 & Clock',
        pos: [-2.15, 0.65, 2.55],
        target: [-2.15, 0.35, 0.15],
        fov: 46,
      },
      {
        id: 'bh-horizon',
        label: 'Event Horizon',
        pos: [1.35, 0.55, 2.25],
        target: [0.0, 0.02, 0.0],
        fov: 48,
      },
      {
        id: 'bh-top',
        label: 'Gravity Well',
        pos: [0.0, 3.85, 2.65],
        target: [0.0, -0.35, 0.0],
        fov: 52,
      },
    ],
  },
  {
    id: 'worldline',
    number: '04',
    name: 'The World Line Rope',
    shortName: 'World Lines',
    location: 'Attractor Field Void Space',
    pdfRef: 'Shot 4A',
    lightingSummary: '2600K blazing golden active strand · 6500K slate-blue inactive fibers',
    description:
      'Over 170 luminous fiber-optic World Line strands woven diagonally through deep cosmic space. Trigger a World Line shift to watch an energetic golden spark leap across the bundle, dimming the old timeline and igniting a new reality.',
    presets: [
      {
        id: 'wl-wide',
        label: 'Diagonal Bundle',
        pos: [-1.45, -0.45, 4.85],
        target: [0.0, 0.05, 0.0],
        fov: 52,
      },
      {
        id: 'wl-spark',
        label: 'Shift Nexus',
        pos: [0.65, 0.35, 2.45],
        target: [0.15, 0.12, 0.0],
        fov: 46,
      },
      {
        id: 'wl-along',
        label: 'Along Strands',
        pos: [-5.8, -1.85, 1.95],
        target: [1.5, 0.55, 0.0],
        fov: 54,
      },
    ],
  },
  {
    id: 'akihabara',
    number: '05',
    name: 'Akihabara Skyline & WWIII Horizon',
    shortName: 'Akihabara',
    location: 'Chuo-dori Avenue & JR Viaduct, Akihabara',
    pdfRef: 'Shots 1B, 3B & 5A',
    lightingSummary: '4200K afternoon sun · Electric dusk · 6800K Erased + 2400K WWIII fireline',
    description:
      'Expanded photorealistic Akihabara city block (~240m × 160m): multi-lane Chuo-dori asphalt avenue with Japanese road markings, zebra crosswalks, traffic gantries & sidewalks, 24+ photographic Tokyo commercial towers, 1962 Radio Kaikan, concrete JR Chuo-Sobu railway viaduct with catenary wires & 5-car E231 commuter train, and neon billboards that snap off into grey office blocks under the WWIII fireline.',
    presets: [
      {
        id: 'akiba-hero',
        label: 'Overpass Hero',
        pos: [-0.45, 1.52, 7.8],
        target: [1.35, 5.4, -14.5],
        fov: 58,
      },
      {
        id: 'akiba-street',
        label: 'Chuo-dori Street',
        pos: [-8.5, 4.8, 12.5],
        target: [2.5, 4.2, -24.0],
        fov: 56,
      },
      {
        id: 'akiba-rk',
        label: 'Radio Kaikan',
        pos: [-2.2, 2.8, 3.2],
        target: [15.5, 9.2, -24.0],
        fov: 50,
      },
      {
        id: 'akiba-aerial',
        label: 'Skyline Overview',
        pos: [-16.5, 14.5, 22.0],
        target: [4.0, 5.2, -22.0],
        fov: 54,
      },
    ],
  },
  {
    id: 'crosssection',
    number: '06',
    name: 'Braun CRT → Lab Cross-Section',
    shortName: 'CRT Cutaway',
    location: '1F Braun Tube Workshop / 2F Room 201 Cutaway',
    pdfRef: 'Shot 2A',
    lightingSummary: '3000K workshop tungsten · 7000K 42" CRT electron beam · 8500K singularity',
    description:
      'Exact 1:1 architectural cutaway pairing the authentic 2F Future Gadget Lab (Room 201 — moss-green sofa, tatami table, fridge, whiteboard, genkan & Dev Room PhoneWave #8) directly above Mr. Braun’s anime-accurate 1F Braun Tube Workshop filled with stacked vintage CRTs and the 42-inch tube TV aligned vertically beneath the microwave.',
    presets: [
      {
        id: 'cs-full',
        label: 'Lab + 1F Cutaway',
        pos: [1.85, 3.18, 11.45],
        target: [1.85, 2.75, -0.5],
        fov: 50,
      },
      {
        id: 'cs-1f',
        label: '1F 42" CRT Shop',
        pos: [3.35, 1.45, 4.35],
        target: [4.95, 1.15, -0.35],
        fov: 48,
      },
      {
        id: 'cs-2f',
        label: '2F Room 201 Lounge',
        pos: [-0.95, 4.52, 3.55],
        target: [0.32, 4.22, -1.65],
        fov: 56,
      },
      {
        id: 'cs-dev',
        label: '2F Dev Room',
        pos: [3.55, 4.55, 2.55],
        target: [5.26, 3.92, -0.45],
        fov: 48,
      },
    ],
  },
  {
    id: 'shrine',
    number: '07',
    name: 'Yanabayashi Shrine & Domino Props',
    shortName: 'Yanabayashi',
    location: 'Yanabayashi Shrine Courtyard (Site SG-004), Akihabara',
    pdfRef: 'Shots 3A & 6A Beat 1',
    lightingSummary: '5500K crisp afternoon sunlight · 5600K desaturated Rewind twilight',
    description:
      'Master Environment Blueprint reconstruction of Yanabayashi Shrine: sunken ±0.00m raked-gravel courtyard enclosed by 4.50m concrete retaining walls, elevated Tokyo streets & apartments, West descending stone stairs + stone Torii gate, Chozuya water pavilion, Main Hall (Haiden) with curved Kawara roof, crossed Chigi/Katsuogi & twin Stone Tanuki guardians, East Shrine Office, SE vermilion Tanuki Sub-Shrine, and Domino Props bench.',
    presets: [
      {
        id: 'shrine-courtyard',
        label: 'Courtyard Wide',
        pos: [-8.2, 6.4, 10.8],
        target: [0.6, 2.25, -1.8],
        fov: 55,
      },
      {
        id: 'shrine-haiden',
        label: 'Main Hall Front',
        pos: [0.0, 2.35, 8.85],
        target: [0.0, 3.05, -3.8],
        fov: 52,
      },
      {
        id: 'shrine-entrance',
        label: 'Entrance Stairs',
        pos: [-10.15, 5.85, -2.2],
        target: [-6.4, 1.55, 7.6],
        fov: 54,
      },
      {
        id: 'shrine-subshrine',
        label: 'Tanuki Sub-Shrine',
        pos: [1.45, 2.55, 10.1],
        target: [6.4, 1.35, 7.15],
        fov: 48,
      },
      {
        id: 'shrine-props',
        label: 'Lottery & Pager',
        pos: [-4.25, 1.38, 8.55],
        target: [-3.35, 0.72, 6.95],
        fov: 38,
      },
    ],
  },
  {
    id: 'subway',
    number: '08',
    name: 'Subway Platform, Watch & SERN Alley',
    shortName: 'Subway & Watch',
    location: 'Tokyo Night Station & Back Alley',
    pdfRef: 'Shots 3B, 5A & 5B',
    lightingSummary: '5400K green station fluorescents · 4500K train beams · 5800K SERN alley lamp',
    description:
      'Nocturnal Death Loop diorama combining a cold flickering Tokyo subway platform with yellow tactile safety lines, detailed 3-car stainless-steel Tokyo Metro commuter train, a macro open silver pocket watch with visible ticking/jammed brass clockwork gears, and an adjacent wet brick back alley isolating the 1975 IBN 5100 beneath a shadowy SERN wall emblem.',
    presets: [
      {
        id: 'sub-watch',
        label: 'Stopped Watch',
        pos: [0.13, 1.32, 0.94],
        target: [0.0, 1.03, 0.12],
        fov: 38,
      },
      {
        id: 'sub-platform',
        label: 'Subway Platform',
        pos: [-0.62, 1.66, 6.45],
        target: [1.65, 1.24, -5.5],
        fov: 54,
      },
      {
        id: 'sub-train',
        label: 'Subway Train',
        pos: [1.38, 1.52, 6.2],
        target: [4.35, 0.92, -4.6],
        fov: 50,
      },
      {
        id: 'sub-alley',
        label: 'SERN Alley (IBN)',
        pos: [-6.15, 1.48, 3.65],
        target: [-6.65, 0.92, -1.2],
        fov: 46,
      },
    ],
  },
  {
    id: 'hallway',
    number: '09',
    name: 'Radio Kaikan 8F Hallway — The Loophole',
    shortName: 'Radio Hallway',
    location: '8th Floor Corridor, Akihabara Radio Kaikan',
    pdfRef: 'Shots 6B & 7A',
    lightingSummary: '6200K harsh rear frosted window · 8500K taser arc · 2400K burning thesis firelight',
    description:
      'Character-free narrow institutional 8F Radio Kaikan hallway framed by heavy metal fire doors and a tall frosted rear glass window reflecting distant 2500K burning-city crimson light across clearcoat-reflective grey floor tiles. Props stage Day One & The Loophole: red metal briefcase, scattered Time Machine Thesis pages, snapping electric taser, and a brushed-steel lighter igniting the thesis folder.',
    presets: [
      {
        id: 'hall-wide',
        label: 'Corridor Wide',
        pos: [0.04, 1.42, 6.05],
        target: [0.0, 1.05, -4.5],
        fov: 50,
      },
      {
        id: 'hall-fire',
        label: 'Burning Thesis',
        pos: [-0.48, 0.72, 1.28],
        target: [0.16, 0.16, -0.34],
        fov: 42,
      },
      {
        id: 'hall-taser',
        label: 'Taser & Briefcase',
        pos: [0.58, 0.78, 2.22],
        target: [-0.24, 0.14, 0.68],
        fov: 44,
      },
    ],
  },
];

export function getSceneById(id: SetKind): SceneCatalogItem {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}
