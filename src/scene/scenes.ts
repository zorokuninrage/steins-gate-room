// Pure Scene Explorer catalog: 9 richly detailed, character-free Steins;Gate 3D environments
// unified inside ONE continuous 1.2km x 1.2km full-scale Akihabara Tokyo worldScene (1 unit = 1 meter).
import type { V3 } from '../kit/cameraCheck';
import type { SetKind } from './shots';
import { localToWorld, sernAlleyLocalToWorld } from './worldCoords';

export type SceneId = SetKind;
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

const w = (zoneId: SceneId, local: V3): V3 => localToWorld(zoneId, local);

export const SCENES: SceneCatalogItem[] = [
  {
    id: 'lab',
    number: '01',
    name: 'Future Gadget Lab — Room 201',
    shortName: 'Gadget Lab',
    location: 'Braun Building 2F · West Junk Street, Akihabara',
    pdfRef: 'Shots 1A–4B · SERN Raid 4A',
    lightingSummary: '3800K golden · 8000K cyan arcs · 5000K fluor · 6800K SERN Raid',
    description:
      'Authentic two-room Future Gadget Lab (Room 201) stacked physically on 2F (Y=+3.08m) above the Braun Tube Workshop on West Junk Street. Its open -X venetian-blind window looks directly out onto Junk Street and Horin Park inside the continuous 1.2km Akihabara city.',
    presets: [
      {
        id: 'lab-overview',
        label: 'Reference View',
        pos: w('lab', [-1.18, 1.46, 2.78]),
        target: w('lab', [0.32, 1.14, -1.68]),
        fov: 58,
        recommendedLabMood: 'golden',
      },
      {
        id: 'lab-raid',
        label: 'Doorway Raid',
        pos: w('lab', [1.05, 1.15, 1.12]),
        target: w('lab', [-1.42, 0.88, -2.35]),
        fov: 54,
        recommendedLabMood: 'raid',
      },
      {
        id: 'lab-tv-wall',
        label: 'TV & Media Wall',
        pos: w('lab', [-0.25, 1.46, -0.85]),
        target: w('lab', [-0.1, 1.06, 3.25]),
        fov: 58,
        recommendedLabMood: 'golden',
      },
      {
        id: 'lab-devroom',
        label: 'Dev Room',
        pos: w('lab', [3.65, 1.56, 1.75]),
        target: w('lab', [5.35, 1.02, -0.78]),
        fov: 52,
        recommendedLabMood: 'fluorescent',
      },
      {
        id: 'lab-phonewave',
        label: 'PhoneWave (#8)',
        pos: w('lab', [4.22, 1.12, -0.22]),
        target: w('lab', [5.26, 0.98, -0.26]),
        fov: 42,
        recommendedLabMood: 'ignition',
      },
      {
        id: 'lab-timeleap',
        label: 'Time Leap Rig',
        pos: w('lab', [4.12, 1.22, 0.72]),
        target: w('lab', [5.22, 0.98, 0.08]),
        fov: 45,
        recommendedLabMood: 'fluorescent',
      },
      {
        id: 'lab-daru',
        label: "Daru's Desk",
        pos: w('lab', [4.62, 1.42, -0.75]),
        target: w('lab', [5.22, 1.08, -2.42]),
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
    location: 'Other Dimension · Isolated Nixie Studio (Cut Only)',
    pdfRef: 'Shots 1C & 7B',
    lightingSummary: '2200K glowing Nixie filaments · Dark Lab or 3800K Golden Sunrise',
    description:
      'Isolated in its own other-dimension macro studio reached strictly by instant Cut. Features the eight-tube glass Nixie Divergence Meter with brass toggle switches, coiled braided power lead, spare unlit tube, and Dark Studio / Golden Sunrise backdrops.',
    presets: [
      {
        id: 'meter-hero',
        label: 'Hero Macro',
        pos: w('meter', [0.18, 0.25, 0.68]),
        target: w('meter', [0.0, 0.16, 0.0]),
        fov: 38,
      },
      {
        id: 'meter-angle',
        label: 'Three-Quarter',
        pos: w('meter', [-0.52, 0.34, 0.56]),
        target: w('meter', [0.02, 0.15, 0.0]),
        fov: 40,
      },
      {
        id: 'meter-tubes',
        label: 'Tube Close-Up',
        pos: w('meter', [0.06, 0.2, 0.36]),
        target: w('meter', [-0.04, 0.17, 0.0]),
        fov: 34,
      },
    ],
  },
  {
    id: 'blackhole',
    number: '03',
    name: 'Kerr Black Hole & 36-Byte Crush',
    shortName: '36-Byte Crush',
    location: 'Other Dimension · Kerr Singularity Void (Cut Only)',
    pdfRef: 'Shots 2B & 4B',
    lightingSummary: '8500K photon ring · 2800K amber 36B / 3.24 TB stream',
    description:
      'Isolated in its own other-dimension matte-black singularity void reached strictly by instant Cut, featuring turbulent plasma accretion shaders, gravitationally-lensed Einstein halo, backward-spinning brass clock, 00:01 digital timer, warped spacetime grid, and Overdrive surge.',
    presets: [
      {
        id: 'bh-hero',
        label: 'Gargantua & Fabric',
        pos: w('blackhole', [-0.38, 0.92, 5.15]),
        target: w('blackhole', [-0.15, -0.04, 0.0]),
        fov: 50,
      },
      {
        id: 'bh-timer',
        label: '00:01 & Clock',
        pos: w('blackhole', [-2.15, 0.65, 2.55]),
        target: w('blackhole', [-2.15, 0.35, 0.15]),
        fov: 46,
      },
      {
        id: 'bh-horizon',
        label: 'Event Horizon',
        pos: w('blackhole', [1.35, 0.55, 2.25]),
        target: w('blackhole', [0.0, 0.02, 0.0]),
        fov: 48,
      },
      {
        id: 'bh-top',
        label: 'Gravity Well',
        pos: w('blackhole', [0.0, 3.85, 2.65]),
        target: w('blackhole', [0.0, -0.35, 0.0]),
        fov: 52,
      },
    ],
  },
  {
    id: 'worldline',
    number: '04',
    name: 'The World Line Rope',
    shortName: 'World Lines',
    location: 'Other Dimension · Attractor Field Space (Cut Only)',
    pdfRef: 'Shot 4A',
    lightingSummary: '2600K blazing golden active strand · 6500K slate-blue inactive fibers',
    description:
      'Isolated in its own other-dimension Attractor Field void reached strictly by instant Cut. Over 185 luminous fiber-optic World Line strands shimmer in deep space—trigger a World Line shift to ignite a new golden timeline.',
    presets: [
      {
        id: 'wl-wide',
        label: 'Diagonal Bundle',
        pos: w('worldline', [-1.45, -0.45, 4.85]),
        target: w('worldline', [0.0, 0.05, 0.0]),
        fov: 52,
      },
      {
        id: 'wl-spark',
        label: 'Shift Nexus',
        pos: w('worldline', [0.65, 0.35, 2.45]),
        target: w('worldline', [0.15, 0.12, 0.0]),
        fov: 46,
      },
      {
        id: 'wl-along',
        label: 'Along Strands',
        pos: w('worldline', [-5.8, -1.85, 1.95]),
        target: w('worldline', [1.5, 0.55, 0.0]),
        fov: 54,
      },
    ],
  },
  {
    id: 'akihabara',
    number: '05',
    name: 'Akihabara 1.2km Full City & WWIII Horizon',
    shortName: 'Akihabara',
    location: 'Chuo-dori · Double-Deck JR Viaduct · Radio Kaikan · Kanda River',
    pdfRef: 'Shots 1B, 3B & 5A',
    lightingSummary: 'Afternoon sun · Golden hour · Twilight neon bloom · WWIII fireline',
    description:
      'Continuous 1.2km × 1.2km real-scale Akihabara Tokyo district: Chuo-dori neon canyon with dual crimson SEGA towers & Sofmap, perpendicular double-deck JR Yamanote (green) + Chuo-Sobu (yellow) trains, 8-story Radio Kaikan with crashed FG204 Time Machine, 99.5m Akihabara UDX, Kanda River + 1912 red-brick mAAch ecute arches, and full Tokyo horizon skyline.',
    presets: [
      {
        id: 'city-overview',
        label: 'City Panorama',
        pos: [-10.0, 26.0, 254.0],
        target: [8.0, 17.0, 20.0],
        fov: 50,
      },
      {
        id: 'city-chuo-street',
        label: 'Chuo Neon Canyon',
        pos: [-3.8, 3.2, 92.0],
        target: [2.0, 15.5, -36.0],
        fov: 56,
      },
      {
        id: 'city-rooftops',
        label: 'Rooftop Skyline',
        pos: [-96.0, 52.0, -92.0],
        target: [38.0, 24.0, -18.0],
        fov: 52,
      },
      {
        id: 'akiba-hero',
        label: 'Overpass Hero',
        pos: w('akihabara', [-0.45, 1.52, 7.8]),
        target: w('akihabara', [1.35, 5.4, -14.5]),
        fov: 58,
      },
      {
        id: 'akiba-street',
        label: 'Chuo-dori Street',
        pos: w('akihabara', [-8.5, 4.8, 12.5]),
        target: w('akihabara', [2.5, 4.2, -24.0]),
        fov: 56,
      },
      {
        id: 'akiba-rk',
        label: 'Radio Kaikan + FG204',
        pos: [-8.5, 16.5, 114.0],
        target: [34.0, 26.5, 46.0],
        fov: 50,
      },
      {
        id: 'akiba-rk-blueprint',
        label: 'Radio Kaikan Blueprint',
        pos: [40.0, 22.5, 148.0],
        target: [40.0, 23.5, 72.0],
        fov: 50,
      },
      {
        id: 'akiba-rk-rooftop',
        label: 'Radio Kaikan Roof',
        pos: [17.0, 47.2, 29.0],
        target: [41.5, 40.5, 60.5],
        fov: 55,
      },
      {
        id: 'akiba-aerial',
        label: 'District Aerial',
        pos: [-138.0, 118.0, 242.0],
        target: [28.0, 12.0, -40.0],
        fov: 54,
      },
    ],
  },
  {
    id: 'crosssection',
    number: '06',
    name: 'Braun CRT → Lab Cross-Section',
    shortName: 'CRT Cutaway',
    location: '1F Braun Tube Workshop / 2F Room 201 · West Junk St',
    pdfRef: 'Shot 2A',
    lightingSummary: '3000K workshop tungsten · 7000K 42" CRT electron beam · 8500K singularity',
    description:
      'True stacked 1:1 architectural cutaway inside the unified Braun Building: peels away the +Z facade to reveal the real 2F Future Gadget Lab (Room 201) directly above Mr. Braun’s 1F Braun Tube Workshop with the 42" CRT dead-aligned beneath PhoneWave #8.',
    presets: [
      {
        id: 'cs-full',
        label: 'Lab + 1F Cutaway',
        pos: w('crosssection', [1.85, 3.18, 11.45]),
        target: w('crosssection', [1.85, 2.75, -0.5]),
        fov: 50,
      },
      {
        id: 'cs-1f',
        label: '1F 42" CRT Shop',
        pos: w('crosssection', [3.35, 1.45, 4.35]),
        target: w('crosssection', [4.95, 1.15, -0.35]),
        fov: 48,
      },
      {
        id: 'cs-2f',
        label: '2F Room 201 Lounge',
        pos: w('crosssection', [-0.95, 4.52, 3.55]),
        target: w('crosssection', [0.32, 4.22, -1.65]),
        fov: 56,
      },
      {
        id: 'cs-dev',
        label: '2F Dev Room',
        pos: w('crosssection', [3.55, 4.55, 2.55]),
        target: w('crosssection', [5.26, 3.92, -0.45]),
        fov: 48,
      },
    ],
  },
  {
    id: 'shrine',
    number: '07',
    name: 'Yanabayashi Shrine & Domino Props',
    shortName: 'Yanabayashi',
    location: 'South of Kanda River · Sunken Courtyard (Y = -4.5m)',
    pdfRef: 'Shots 3A & 6A Beat 1',
    lightingSummary: '5500K crisp afternoon sunlight · 5600K desaturated Rewind twilight',
    description:
      'Authentic Yanabayashi Shrine embedded flush south of Kanda River and Yanagihara-dori: 4.50m retaining walls meet Akihabara street level at Y=0.00m while the raked-gravel courtyard, Haiden Main Hall, Stone Tanuki, Chozuya, and Domino Props bench sit naturally sunken at Y=-4.5m.',
    presets: [
      {
        id: 'shrine-courtyard',
        label: 'Courtyard Wide',
        pos: w('shrine', [-8.2, 6.4, 10.8]),
        target: w('shrine', [0.6, 2.25, -1.8]),
        fov: 55,
      },
      {
        id: 'shrine-haiden',
        label: 'Main Hall Front',
        pos: w('shrine', [0.0, 2.35, 8.85]),
        target: w('shrine', [0.0, 3.05, -3.8]),
        fov: 52,
      },
      {
        id: 'shrine-entrance',
        label: 'Entrance Stairs',
        pos: w('shrine', [-10.15, 5.85, -2.2]),
        target: w('shrine', [-6.4, 1.55, 7.6]),
        fov: 54,
      },
      {
        id: 'shrine-subshrine',
        label: 'Tanuki Sub-Shrine',
        pos: w('shrine', [1.45, 2.55, 10.1]),
        target: w('shrine', [6.4, 1.35, 7.15]),
        fov: 48,
      },
      {
        id: 'shrine-props',
        label: 'Lottery & Pager',
        pos: w('shrine', [-4.25, 1.38, 8.55]),
        target: w('shrine', [-3.35, 0.72, 6.95]),
        fov: 38,
      },
    ],
  },
  {
    id: 'subway',
    number: '08',
    name: 'Hibiya Subway (Y=-12m), Watch & SERN Alley',
    shortName: 'Subway & Watch',
    location: 'Underground Hibiya Platform (H16) & Street-Level SERN Back Alley',
    pdfRef: 'Shots 3B, 5A & 5B',
    lightingSummary: '5400K green station fluorescents · 4500K train beams · 5800K SERN alley lamp',
    description:
      'Split across two physically accurate Akihabara elevations: the underground Hibiya Line subway platform (Y=-12.0m) with a 3-car commuter train and macro open-heart pocket watch connected to the surface stairwell kiosk, plus the wet dark-brick SERN Back Alley & 1975 IBN 5100 at street level (Y=0.00m).',
    presets: [
      {
        id: 'sub-watch',
        label: 'Stopped Watch',
        pos: w('subway', [0.13, 1.32, 0.94]),
        target: w('subway', [0.0, 1.03, 0.12]),
        fov: 38,
      },
      {
        id: 'sub-platform',
        label: 'Subway Platform',
        pos: w('subway', [-0.62, 1.66, 6.45]),
        target: w('subway', [1.65, 1.24, -5.5]),
        fov: 54,
      },
      {
        id: 'sub-train',
        label: 'Subway Train',
        pos: w('subway', [1.38, 1.52, 6.2]),
        target: w('subway', [4.35, 0.92, -4.6]),
        fov: 50,
      },
      {
        id: 'sub-alley',
        label: 'SERN Alley (IBN)',
        pos: sernAlleyLocalToWorld([-6.15, 1.48, 3.65]),
        target: sernAlleyLocalToWorld([-6.65, 0.92, -1.2]),
        fov: 46,
      },
    ],
  },
  {
    id: 'hallway',
    number: '09',
    name: 'Radio Kaikan 8F Hallway — The Loophole',
    shortName: 'Radio Hallway',
    location: '8th Floor Corridor inside Radio Kaikan (Y = +28.0m)',
    pdfRef: 'Shots 6B & 7A',
    lightingSummary: '6200K harsh rear frosted window · 8500K taser arc · 2400K burning thesis firelight',
    description:
      'Institutional 8F Radio Kaikan corridor physically nested inside the 8-story yellow/blue Radio Kaikan tower at Y=+28.0m behind a cutaway exterior window, staging the red briefcase, scattered Time Machine Thesis pages, snapping electric taser, and burning lighter.',
    presets: [
      {
        id: 'hall-wide',
        label: 'Corridor Wide',
        pos: w('hallway', [0.04, 1.42, 6.05]),
        target: w('hallway', [0.0, 1.05, -4.5]),
        fov: 50,
      },
      {
        id: 'hall-fire',
        label: 'Burning Thesis',
        pos: w('hallway', [-0.48, 0.72, 1.28]),
        target: w('hallway', [0.16, 0.16, -0.34]),
        fov: 42,
      },
      {
        id: 'hall-taser',
        label: 'Taser & Briefcase',
        pos: w('hallway', [0.58, 0.78, 2.22]),
        target: w('hallway', [-0.24, 0.14, 0.68]),
        fov: 44,
      },
    ],
  },
];

export function getSceneById(id: SetKind): SceneCatalogItem {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}
