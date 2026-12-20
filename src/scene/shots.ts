// Pure timeline, shot metadata, and camera choreography for all 10 shots of the Steins;Gate Production Breakdown PDF.
// Zero characters anywhere: every shot frames the detailed painted 3D environment & hero props.
import type { CamFrame, V3 } from '../kit/cameraCheck';

export type ShotId = '1A' | '1B' | '1C' | '2A' | '2B' | '3A' | '3B' | '4A' | '4B' | '5A';
export type SetKind =
  | 'lab'
  | 'meter'
  | 'blackhole'
  | 'worldline'
  | 'akihabara'
  | 'crosssection'
  | 'shrine'
  | 'subway'
  | 'hallway';

export interface ShotSpec {
  id: ShotId;
  sceneNumber: number;
  sceneTitle: string;
  title: string;
  start: number; // seconds
  end: number;   // seconds
  set: SetKind;
  cameraLabel: string;
  lightingTemp: string;
  primarySource: string;
  mood: string;
  narration: string;
  stagingNote: string;
}

export const TOTAL_DURATION = 85; // 1:25
export const FPS = 30;
export const TOTAL_FRAMES = TOTAL_DURATION * FPS;

export const SHOTS: ShotSpec[] = [
  {
    id: '1A',
    sceneNumber: 1,
    sceneTitle: 'Scene 1: The Hook',
    title: 'Lab Window & Desk',
    start: 0,
    end: 6,
    set: 'lab',
    cameraLabel: 'Slight low angle (5° up), slow push-in toward venetian blinds & desk',
    lightingTemp: '3800K warm / 5600K fill',
    primarySource: 'Rear-right window (golden hour sun)',
    mood: 'Dramatic, mysterious, high contrast',
    narration:
      "In Steins;Gate, Okabe Rintarou doesn't use a DeLorean or a magic portal to travel through time.",
    stagingNote:
      'Character-free Future Gadget Lab corner: cluttered bookshelves on the left, silver flip phone & open lab notebook on the desk, draped white lab coat on chair, partially open venetian blinds pouring 3800K golden-hour sunbeams across cool 5600K interior shadows.',
  },
  {
    id: '1B',
    sceneNumber: 1,
    sceneTitle: 'Scene 1: The Hook',
    title: 'The PhoneWave Ignition',
    start: 6,
    end: 11,
    set: 'lab',
    cameraLabel: 'Tight close-up on microwave door, eye-level, slight surge micro-shake',
    lightingTemp: '8000K electric cyan',
    primarySource: 'Internal microwave electrical arcs',
    mood: 'Volatile, sci-fi energy, dark room',
    narration:
      "He uses a modified microwave—and it actually follows a strict set of rules.",
    stagingNote:
      'PhoneWave (Future Gadget #8) centered on the wooden table with silver flip phone duct-taped to its right panel via exposed copper wires; bananas spinning counter-clockwise inside the glass door as intense 8000K cyan electrical arcs erupt across tangled cables and a cooling fan.',
  },
  {
    id: '1C',
    sceneNumber: 1,
    sceneTitle: 'Scene 1: The Hook',
    title: 'Divergence Meter Flash',
    start: 11,
    end: 15,
    set: 'meter',
    cameraLabel: 'Extreme close-up macro glide across glass Nixie tubes, quick whip entry',
    lightingTemp: '2200K deep amber',
    primarySource: 'Self-illuminated Nixie filaments',
    mood: 'Analog, retro-tech, isolated focus',
    narration: "Here's how it works.",
    stagingNote:
      'Eight cylindrical glass Nixie tubes mounted on a weathered brushed-metal enclosure with brass toggle switches; glowing 2200K amber filaments rapidly cycle through digits against a dark slate lab interior.',
  },
  {
    id: '2A',
    sceneNumber: 2,
    sceneTitle: 'Scene 2: Stage 1 — The D-Mail',
    title: 'The Lab Setup',
    start: 15,
    end: 24,
    set: 'lab',
    cameraLabel: 'Medium wide shot (10° elevated), slow lateral dolly left to right',
    lightingTemp: '5000K / 6500K cool',
    primarySource: 'Overhead fluorescent + CRT monitor',
    mood: 'Grounded, cluttered, utilitarian',
    narration:
      "First, Okabe and his lab accidentally turn a microwave and a cell phone into the 'PhoneWave.' By creating a microscopic black hole, it compresses text messages—called D-Mails—and sends them into the past.",
    stagingNote:
      'Full Future Gadget Lab sweep: foreground keyboard, open notebook & Dr. Pepper can; PhoneWave wired dead-center to Daru’s glowing 6500K CRT monitor & retro twin-tower PC; worn beige couch, wood-paneled sticky-note wall, and oscillating standing fan in the background.',
  },
  {
    id: '2B',
    sceneNumber: 2,
    sceneTitle: 'Scene 2: Stage 1 — The D-Mail',
    title: 'Data Compression & Black Hole',
    start: 24,
    end: 35,
    set: 'blackhole',
    cameraLabel: 'Stylized macro-to-abstract zoom tracking text stream into singularity',
    lightingTemp: '8000K cyan / 2800K amber',
    primarySource: 'Singularity halo + amber data packets',
    mood: 'Abstract, high-tech contrast',
    narration:
      "You can't send a human body through it, just 36 bytes of data. Yet even one tiny text can completely rewrite history.",
    stagingNote:
      'Glowing amber "D-MAIL // 36 BYTES" characters lift off the flip phone screen and dissolve into geometric light packets diving into a violet-black Kerr singularity ringed by an 8000K electric cyan accretion halo over a gravity-warped spacetime grid and backward-running timeline bar.',
  },
  {
    id: '3A',
    sceneNumber: 3,
    sceneTitle: 'Scene 3: Stage 2 — The Time Leap Machine',
    title: 'Time Leap Upgrade',
    start: 35,
    end: 44,
    set: 'lab',
    cameraLabel: 'Medium shot, eye-level, slow gliding push across workbench',
    lightingTemp: '5200K daylight / LED accents',
    primarySource: 'Clean overhead daylight key + PhoneWave LEDs',
    mood: 'Clinical precision, focused engineering',
    narration:
      "Later, Kurisu upgrades the microwave into the Time Leap Machine. Instead of sending a text, it scans Okabe's brain, compresses his memories into data...",
    stagingNote:
      'Upgraded Time Leap headset (modified VR visor/headband with copper temple nodes & red/black braided cables plugged into the PhoneWave side port) framed against the lab whiteboard dense with neuroscience & Kerr black hole equations.',
  },
  {
    id: '3B',
    sceneNumber: 3,
    sceneTitle: 'Scene 3: Stage 2 — The Time Leap Machine',
    title: 'The Memory Transfer',
    start: 44,
    end: 55,
    set: 'lab',
    cameraLabel: 'Tight push-in on Time Leap rig, bright flash-cut to warm afternoon desk',
    lightingTemp: '7500K surge → 4000K warm',
    primarySource: 'Cyan power surge → natural golden afternoon window',
    mood: 'Intense electrical climax → jarring calm shift',
    narration:
      "...and beams them into his past self's phone—up to 48 hours earlier. His body stays behind, but his mind wakes up in the past.",
    stagingNote:
      'Time Leap headset mounted on the lab chair rig with thick cables snaking to the PhoneWave; 7500K white-cyan light pulses violently with radial light streaks, then snaps via bright flash-cut into tranquil 4000K afternoon light over the ringing silver flip phone.',
  },
  {
    id: '4A',
    sceneNumber: 4,
    sceneTitle: 'Scene 4: Reading Steiner & World Lines',
    title: 'The World Line Rope',
    start: 55,
    end: 65,
    set: 'worldline',
    cameraLabel: 'Wide abstract tracking glide along diagonal bundle of glowing threads',
    lightingTemp: '2600K gold / 6500K slate-blue',
    primarySource: 'Self-illuminated glowing strands',
    mood: 'Cosmic, ethereal, awe-inspiring',
    narration:
      "Whenever the past changes, the universe shifts to a new 'World Line,' and everyone's memories are overwritten to match the new reality—except Okabe.",
    stagingNote:
      'Over a hundred translucent glowing slate-blue threads bundled like a frayed rope from bottom-left to top-right in deep void space; one intense 2600K golden active thread pulses, then mid-shot fires a bright spark upward to ignite the adjacent World Line.',
  },
  {
    id: '4B',
    sceneNumber: 4,
    sceneTitle: 'Scene 4: Reading Steiner & World Lines',
    title: 'Reading Steiner Shift',
    start: 65,
    end: 75,
    set: 'lab',
    cameraLabel: 'Dolly-zoom / vertigo effect: camera pushes in while FOV widens sharply',
    lightingTemp: '3500K warm → 6800K overcast',
    primarySource: 'Abrupt worldline lighting flip across lab interior',
    mood: 'Disorienting, psychological, uncanny',
    narration:
      'His unique ability, Reading Steiner, lets him remember every previous timeline.',
    stagingNote:
      'Character-free Future Gadget Lab undergoes a vertigo dolly-zoom and reality warp ripple: mid-shot the warm 3500K afternoon room snaps abruptly to cool 6800K overcast slate-blue as couch cushions, fan position, posters, and whiteboard notes rearrange into an alternate worldline.',
  },
  {
    id: '5A',
    sceneNumber: 5,
    sceneTitle: 'Scene 5: Outro — Akihabara & Divergence',
    title: 'Akihabara Skyline & Divergence',
    start: 75,
    end: 85,
    set: 'akihabara',
    cameraLabel: 'Low hero angle (10° up), slow pull-back revealing skyline & Radio Kaikan',
    lightingTemp: '4200K late-afternoon sun / 6500K sky',
    primarySource: 'High-contrast golden sun + blue sky bounce',
    mood: 'Epic, bittersweet, resolute',
    narration:
      "That's what makes Steins;Gate so intense: Okabe isn't just jumping through time—he's carrying the memories of every world he left behind.",
    stagingNote:
      'Empty Akihabara pedestrian overpass with yellow tactile paving, dense overhead power lines and utility poles, iconic retro-Showa Radio Kaikan building and glowing electronics billboards under towering painted summer cumulonimbus clouds; Divergence Meter locks to 1.048596 in the final 3 seconds.',
  },
];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smoothstep = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

export function shotAtTime(seconds: number): { shot: ShotSpec; index: number; localTime: number; u: number } {
  const t = Math.max(0, Math.min(TOTAL_DURATION - 1e-4, seconds));
  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    if (t >= s.start && t < s.end) {
      const localTime = t - s.start;
      return { shot: s, index: i, localTime, u: clamp01(localTime / (s.end - s.start)) };
    }
  }
  const last = SHOTS[SHOTS.length - 1];
  return { shot: last, index: SHOTS.length - 1, localTime: last.end - last.start, u: 1 };
}

export function getShotById(id: ShotId): ShotSpec {
  return SHOTS.find((s) => s.id === id) ?? SHOTS[0];
}

/** Deterministic state for Shot 3B (Memory Transfer surge -> bright flash-cut -> calm afternoon past) */
export function memoryTransferState(u: number): {
  surge: number;
  flash: number;
  isPast: boolean;
} {
  const isPast = u >= 0.56;
  const surge = isPast ? 0 : smoothstep(u / 0.52);
  // Sharp white-cyan flash centered at u = 0.56
  const dist = Math.abs(u - 0.56);
  const flash = dist < 0.08 ? Math.pow(1 - dist / 0.08, 1.8) : 0;
  return { surge, flash, isPast };
}

/** Deterministic state for Shot 4B (Reading Steiner dolly-zoom + chromatic ripple + worldline flip) */
export function readingSteinerState(u: number): {
  warpIntensity: number;
  worldlineB: boolean;
  shiftBlend: number;
} {
  const center = 0.5;
  const dist = Math.abs(u - center);
  const warpIntensity = dist < 0.16 ? Math.pow(Math.cos((dist / 0.16) * (Math.PI / 2)), 1.6) : 0;
  const worldlineB = u >= center;
  const shiftBlend = smoothstep((u - 0.44) / 0.12);
  return { warpIntensity, worldlineB, shiftBlend };
}

/** Pure camera choreography for each of the 10 shots. Continuously moving, zero NaN, safe FOV & roll. */
export function shotCamAt(id: ShotId, uRaw: number): CamFrame {
  const u = clamp01(uRaw);
  const e = u * (1.12 - 0.12 * u);

  switch (id) {
    case '1A': {
      // Slight low angle (5° up), slow push-in toward bookshelves, desk phone & sunlit venetian blinds
      const pos = lerp3([-1.35, 1.24, 1.85], [-0.45, 1.32, 0.88], e);
      pos[0] += Math.sin(u * Math.PI) * 0.12;
      const target = lerp3([0.75, 1.46, -1.75], [0.95, 1.52, -1.85], e);
      return { pos, target, fov: lerp(54, 46, e), roll: 0.9 * Math.sin(u * Math.PI) };
    }
    case '1B': {
      // Tight close-up angled slightly right so BOTH the spinning bananas + cyan arcs AND the duct-taped silver flip phone + copper wires shine clearly
      const surge = smoothstep(u);
      const shakeX = Math.sin(u * 52) * 0.012 * surge;
      const shakeY = Math.cos(u * 67) * 0.009 * surge;
      const pos = lerp3([0.46, 1.09, 1.14], [0.32, 1.06, 0.92], e);
      pos[0] += shakeX;
      pos[1] += shakeY;
      const target: V3 = [0.06 + shakeX * 0.4, 1.01 + shakeY * 0.4, 0.02];
      return { pos, target, fov: lerp(46, 42, e), roll: Math.sin(u * 38) * 1.1 * surge };
    }
    case '1C': {
      // Extreme close-up across the 8 glass Nixie tubes; rapid whip-settle entry into smooth macro glide
      const whip = Math.pow(1 - smoothstep(u / 0.14), 2);
      const pos = lerp3([-0.24, 0.25, 0.68], [0.22, 0.23, 0.56], e);
      pos[0] -= whip * 0.55;
      const target = lerp3([-0.08, 0.18, 0.0], [0.08, 0.17, 0.0], e);
      return { pos, target, fov: lerp(42, 36, e), roll: -2.4 * whip + 0.6 * Math.sin(u * Math.PI) };
    }
    case '2A': {
      // Medium wide shot, 10° elevated angle, slow lateral dolly left -> right across entire Future Gadget Lab
      const pos = lerp3([-1.95, 1.72, 2.38], [1.65, 1.66, 2.28], e);
      pos[2] += Math.sin(u * Math.PI) * 0.22;
      const target = lerp3([-0.45, 1.02, -0.35], [0.35, 1.04, -0.45], e);
      return { pos, target, fov: lerp(62, 58, e), roll: -0.6 * Math.sin(u * Math.PI) };
    }
    case '2B': {
      // Stylized macro-to-abstract zoom diving from flip phone screen into spinning Kerr black hole
      const pos = lerp3([-2.1, 0.85, 4.4], [0.28, 0.35, 2.45], smoothstep(u));
      pos[1] += Math.sin(u * Math.PI) * 0.28;
      const target = lerp3([-0.55, 0.12, 0.0], [0.0, 0.02, 0.0], smoothstep(u));
      return { pos, target, fov: lerp(54, 68, e), roll: lerp(-2.5, 1.5, e) };
    }
    case '3A': {
      // Medium shot, eye-level, steady glide across Time Leap headset, PhoneWave & physics whiteboard
      const pos = lerp3([-0.92, 1.18, 1.64], [0.24, 1.24, 1.32], e);
      const target = lerp3([-0.38, 1.02, -0.15], [0.22, 1.26, -1.25], e);
      return { pos, target, fov: lerp(52, 47, e), roll: 0.4 * Math.sin(u * Math.PI) };
    }
    case '3B': {
      // Close-up on Time Leap headset rig during cyan surge -> flash-cut to warm afternoon desk & flip phone
      const { isPast, surge } = memoryTransferState(u);
      if (!isPast) {
        const localU = u / 0.56;
        const pos = lerp3([-0.95, 1.25, 1.28], [-0.55, 1.12, 0.92], smoothstep(localU));
        pos[0] += Math.sin(localU * 48) * 0.015 * surge;
        pos[1] += Math.cos(localU * 57) * 0.012 * surge;
        const target = lerp3([-0.42, 1.02, 0.06], [-0.42, 0.98, 0.06], localU);
        return { pos, target, fov: lerp(48, 66, smoothstep(localU)), roll: Math.sin(localU * 35) * 1.4 * surge };
      }
      const postU = (u - 0.56) / 0.44;
      const pos = lerp3([0.55, 1.26, 1.18], [0.25, 1.18, 0.92], smoothstep(postU));
      const target = lerp3([0.38, 0.94, 0.02], [0.42, 0.93, 0.0], smoothstep(postU));
      return { pos, target, fov: lerp(50, 44, smoothstep(postU)), roll: 0 };
    }
    case '4A': {
      // Wide abstract tracking shot gliding along diagonal bundle of glowing World Line threads
      const pos = lerp3([-3.2, -1.1, 4.9], [2.4, 0.95, 3.6], e);
      pos[2] += Math.sin(u * Math.PI) * 0.45;
      const target = lerp3([-0.9, -0.35, 0.0], [0.85, 0.4, 0.0], e);
      return { pos, target, fov: lerp(58, 52, e), roll: lerp(-5.0, -2.0, e) };
    }
    case '4B': {
      // Dolly-zoom / vertigo effect: camera pushes forward while FOV widens simultaneously!
      const zCurve = smoothstep(u);
      const pos = lerp3([0.1, 1.38, 2.55], [0.0, 1.32, 0.95], zCurve);
      const target: V3 = [0.0, 1.22, -1.65];
      const fov = lerp(42, 86, zCurve);
      const { warpIntensity } = readingSteinerState(u);
      return { pos, target, fov, roll: warpIntensity * 3.8 * Math.sin(u * 24) };
    }
    case '5A': {
      // Low hero angle (10°+ up), slow pull-back along Akihabara overpass revealing Radio Kaikan, power lines & towering summer cumulonimbus clouds
      const pos = lerp3([-0.35, 1.25, 5.2], [-1.1, 1.58, 11.4], e);
      pos[0] += Math.sin(u * Math.PI) * 0.3;
      const target = lerp3([1.4, 5.1, -11.0], [1.1, 6.4, -13.5], e);
      return { pos, target, fov: lerp(60, 68, e), roll: 0.7 * Math.sin(u * Math.PI) };
    }
  }
}

export function formatTimecode(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}
