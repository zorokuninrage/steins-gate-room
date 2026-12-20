// Ported from cartoon-shorts-kit (checkers/camera_check.ts)
// Validates every shot's camera trajectory without rendering: zero NaN, continuous motion, safe FOV and roll bounds.
export type V3 = [number, number, number];
export type CamFrame = { pos: V3; target: V3; fov: number; roll?: number };

export type CameraLimits = {
  maxCuts: number;
  jumpMetres: number;
  jumpDegrees: number;
  stillPx: number;
  maxStillPct: number;
  maxRoll: number;
  maxRollStep: number;
  maxFov: number;
};

export const CAMERA_DEFAULTS: CameraLimits = {
  maxCuts: 12,
  jumpMetres: 3,
  jumpDegrees: 20,
  stillPx: 0.35,
  maxStillPct: 12,
  maxRoll: 18,
  maxRollStep: 2.5,
  maxFov: 112,
};

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const dir = (t: CamFrame): V3 => {
  const d = sub(t.target, t.pos);
  const l = len(d) || 1;
  return [d[0] / l, d[1] / l, d[2] / l];
};
const ang = (a: V3, b: V3) =>
  (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;

export function screenMotion(a: CamFrame, b: CamFrame, height = 1920) {
  const pxDeg = height / b.fov;
  const turn = ang(dir(a), dir(b)) * pxDeg;
  const d = len(sub(b.target, b.pos));
  const v = dir(b);
  const p = sub(b.pos, a.pos);
  const fr = p[0] * v[0] + p[1] * v[1] + p[2] * v[2];
  const per = len([p[0] - fr * v[0], p[1] - fr * v[1], p[2] - fr * v[2]]);
  const lateral = (per / Math.max(0.25, d)) * (180 / Math.PI) * pxDeg * 0.5;
  const zoom = (Math.abs(b.fov - a.fov) / b.fov + Math.abs(fr) / Math.max(0.25, d)) * (height / 4);
  return turn + lateral + zoom;
}

export function checkCamera(spec: {
  frames: number;
  height?: number;
  shot: (F: number) => CamFrame;
  cuts?: number[];
  limits?: Partial<CameraLimits>;
}): { lines: string[]; pass: boolean; stillPct: number; fovRange: [number, number]; maxRoll: number } {
  const L = { ...CAMERA_DEFAULTS, ...spec.limits };
  const N = spec.frames;
  const H = spec.height ?? 1920;
  const cuts = spec.cuts ?? [];
  const T: CamFrame[] = [];
  for (let F = 0; F <= N; F++) T.push(spec.shot(F));

  const out: string[] = [];
  const verdicts: boolean[] = [];
  const record = (s: string, pass: boolean) => {
    out.push(`${s} -> ${pass ? 'PASS' : 'FAIL'}`);
    verdicts.push(pass);
  };

  const nan = T.findIndex((t) => ![...t.pos, ...t.target, t.fov, t.roll ?? 0].every(Number.isFinite));
  record(`NaN: ${nan < 0 ? 'none' : `at f${nan}`}`, nan < 0);
  if (nan >= 0) {
    return { lines: out, pass: false, stillPct: 100, fovRange: [0, 0], maxRoll: 0 };
  }

  const jumps: number[] = [];
  for (let F = 1; F < N; F++) {
    const a = T[F - 1];
    const b = T[F];
    if (len(sub(b.pos, a.pos)) > L.jumpMetres || ang(dir(a), dir(b)) > L.jumpDegrees) {
      jumps.push(F);
    }
  }
  const same = jumps.length === cuts.length && jumps.every((f) => cuts.includes(f));
  record(`CUTS: ${jumps.length} measured, ${cuts.length} declared`, jumps.length <= L.maxCuts && same);

  const px: number[] = [];
  for (let F = 1; F < N; F++) {
    if (!jumps.includes(F)) px.push(screenMotion(T[F - 1], T[F], H));
  }
  const still = px.filter((x) => x < L.stillPx).length;
  const stillPct = (100 * still) / Math.max(1, px.length);
  record(`STILL: ${stillPct.toFixed(1)}% < ${L.stillPx} px/f (limit ${L.maxStillPct}%)`, stillPct <= L.maxStillPct);

  let maxRoll = 0;
  let dMax = 0;
  for (let F = 0; F < N; F++) {
    const r = T[F].roll ?? 0;
    maxRoll = Math.max(maxRoll, Math.abs(r));
    if (F && !jumps.includes(F)) {
      dMax = Math.max(dMax, Math.abs(r - (T[F - 1].roll ?? 0)));
    }
  }
  record(`ROLL: max ${maxRoll.toFixed(1)} deg (<= ${L.maxRoll})`, maxRoll <= L.maxRoll && dMax <= L.maxRollStep);

  const fovMax = Math.max(...T.slice(0, N).map((t) => t.fov));
  const fovMin = Math.min(...T.slice(0, N).map((t) => t.fov));
  record(`FIELD: ${fovMin.toFixed(1)}-${fovMax.toFixed(1)} deg (<= ${L.maxFov})`, fovMax <= L.maxFov + 0.01);

  return { lines: out, pass: verdicts.every(Boolean), stillPct, fovRange: [fovMin, fovMax], maxRoll };
}
