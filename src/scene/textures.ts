// High-resolution procedural CanvasTextures for Steins;Gate environments & props.
// Zero external image URLs — crisp painted-anime detail, legible markings, sRGB color space.
import * as THREE from 'three';

function makeTex(canvas: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

/** Lab whiteboard matching the FUTURE GADGET LABORATORY reference image (branching divergence tree + Kerr orbits + equations) */
export function createWhiteboardTex(variant: 'alpha' | 'beta' = 'alpha'): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  // Warm matte off-white whiteboard surface with faint erased dry-erase ghosting
  g.fillStyle = variant === 'alpha' ? '#ecebe4' : '#e4edf4';
  g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(130,135,140,0.08)';
  g.fillRect(36, 70, 420, 210);
  g.fillRect(540, 120, 410, 260);

  // Header centered: FUTURE GADGET LABORATORY
  g.fillStyle = '#1f232a';
  g.font = 'bold 31px "Plus Jakarta Sans", sans-serif';
  g.textAlign = 'center';
  g.fillText(
    variant === 'alpha' ? 'FUTURE GADGET LABORATORY' : 'FUTURE GADGET LABORATORY [BETA]',
    W * 0.5,
    54
  );
  g.strokeStyle = '#303642';
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(W * 0.27, 68);
  g.lineTo(W * 0.73, 68);
  g.stroke();

  g.textAlign = 'left';

  // Left: "Divergence Line" branching worldline arrows (Start -> branches -> Divergence)
  g.fillStyle = '#252b34';
  g.font = 'italic bold 22px Georgia, serif';
  g.fillText('Divergence Line', 54, 118);
  g.font = '15px "IBM Plex Mono", monospace';
  g.fillStyle = '#3c4350';
  g.fillText('- attractor field convergence', 58, 144);
  g.fillText('- D-Mail / 36B timeline shift', 58, 166);

  const drawArrow = (x1: number, y1: number, x2: number, y2: number, col = '#262c36', lw = 2.6) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    const ang = Math.atan2(y2 - y1, x2 - x1);
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - 11 * Math.cos(ang - 0.45), y2 - 11 * Math.sin(ang - 0.45));
    g.moveTo(x2, y2);
    g.lineTo(x2 - 11 * Math.cos(ang + 0.45), y2 - 11 * Math.sin(ang + 0.45));
    g.stroke();
  };

  g.fillStyle = '#1e242c';
  g.font = 'bold 20px "IBM Plex Mono", monospace';
  g.fillText('Start', 44, 272);
  drawArrow(116, 265, 198, 265);
  // Node circles & branching lines
  const drawNode = (x: number, y: number) => {
    g.fillStyle = '#ecebe4';
    g.strokeStyle = '#242a34';
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(x, y, 8, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  };
  drawArrow(208, 260, 295, 195);
  drawArrow(208, 265, 298, 255);
  drawArrow(208, 270, 292, 338);
  drawArrow(308, 255, 392, 255, variant === 'alpha' ? '#a63428' : '#15659e', 3.4);
  drawArrow(304, 338, 390, 355);
  drawNode(203, 265);
  drawNode(300, 195);
  drawNode(302, 255);
  drawNode(296, 338);

  // Encircled "Divergence" oval
  g.strokeStyle = '#242a34';
  g.lineWidth = 2.6;
  g.beginPath();
  g.ellipse(455, 256, 62, 26, 0, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#1f252e';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('Divergence', 402, 262);
  g.font = '15px "IBM Plex Mono", monospace';
  g.fillText('Alpha 0.571', 318, 194);
  g.fillText('Beta  1.130', 316, 332);
  g.fillText('(Foundation)', 415, 304);

  // Bottom-left physics equations
  g.fillStyle = '#202630';
  g.font = 'italic 22px Georgia, serif';
  g.fillText('V₁ = (∂fx / ∂t²) cos x · γ∇²', 120, 412);
  g.fillText(
    variant === 'alpha' ? 't_shift = -48.0h   div = 0.571046%' : 't_shift = -48.0h   div = 1.048596%',
    120,
    452
  );

  // Right: Kerr singularity orbital ellipses & time-loop equations
  g.save();
  g.translate(705, 178);
  g.strokeStyle = '#262c36';
  g.lineWidth = 2.6;
  g.beginPath();
  g.ellipse(0, 0, 118, 34, 0, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.ellipse(0, 0, 74, 20, 0, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#242a34';
  g.beginPath();
  g.arc(0, 0, 7, 0, Math.PI * 2);
  g.fill();
  g.setLineDash([6, 5]);
  g.beginPath();
  g.moveTo(-132, 0);
  g.lineTo(132, 0);
  g.moveTo(0, -48);
  g.lineTo(0, 48);
  g.stroke();
  g.setLineDash([]);
  g.restore();

  g.fillStyle = '#222832';
  g.font = 'bold 19px "IBM Plex Mono", monospace';
  g.fillText('Kerr Metric: ds² = -(1 - 2Mr/Σ)dt²', 562, 260);
  g.font = '18px Georgia, serif';
  g.fillText('= (1 / 2π) · C_ss · db²   [36B D-Mail]', 602, 294);

  // Lower-right closed timelike loop diagram
  g.strokeStyle = '#262c36';
  g.lineWidth = 2.4;
  g.beginPath();
  g.ellipse(696, 368, 92, 26, 0, 0, Math.PI * 2);
  g.stroke();
  drawArrow(604, 368, 796, 368, '#262c36', 2.2);
  g.fillStyle = '#222832';
  g.font = '16px "IBM Plex Mono", monospace';
  g.fillText('r(t)     EV      Flux', 610, 412);
  g.font = 'italic 20px Georgia, serif';
  g.fillText('Σ y · f(v) = F_r(a, p)', 612, 456);

  // Small red & black marker magnets pinned on far right edge like reference
  g.fillStyle = '#b9342a';
  g.fillRect(928, 390, 12, 54);
  g.fillStyle = '#2a303a';
  g.fillRect(952, 396, 12, 48);

  return makeTex(c);
}

/** Glowing 6500K CRT computer monitor terminal screen */
export function createCrtScreenTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  const bg = g.createRadialGradient(W * 0.5, H * 0.5, 20, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, '#103445');
  bg.addColorStop(1, '#06141d');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  g.strokeStyle = '#38d7f5';
  g.lineWidth = 3;
  g.strokeRect(18, 18, W - 36, H - 36);

  g.fillStyle = '#79f2ff';
  g.font = 'bold 22px "IBM Plex Mono", monospace';
  g.fillText('FUTURE GADGET LAB // X68K', 34, 54);
  g.fillStyle = '#4ad6b8';
  g.font = '17px "IBM Plex Mono", monospace';
  const lines = [
    '> CONNECT: SERN_LHC_RELAY [OK]',
    '> IBN-5100 DECRYPT: ACTIVE',
    '> PHONEWAVE (#8) STATUS: ARMED',
    '> RING SINGULARITY: 4.82e-18 m',
    '> PACKET SIZE: 36 BYTES (D-MAIL)',
    '> TIMER: 120#  [COUNTER-CW]',
    '> DIVERGENCE EST: 0.571046%',
  ];
  lines.forEach((ln, idx) => {
    g.fillStyle = idx === 2 || idx === 6 ? '#ffbd59' : '#6ef0ff';
    g.fillText(ln, 34, 96 + idx * 32);
  });

  // Mini waveform bar at bottom
  g.strokeStyle = '#4ef2ff';
  g.lineWidth = 2.5;
  g.beginPath();
  for (let x = 34; x < W - 34; x += 6) {
    const y = 326 + Math.sin(x * 0.065) * 16 * Math.cos(x * 0.018);
    if (x === 34) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();

  // CRT horizontal scanlines
  g.fillStyle = 'rgba(0, 12, 20, 0.22)';
  for (let y = 0; y < H; y += 4) {
    g.fillRect(0, y, W, 2);
  }

  return makeTex(c);
}

/** Retro PhoneWave microwave keypad & glowing 120# LED display */
export function createMicrowavePanelTex(): THREE.CanvasTexture {
  const W = 256;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#33363f';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#1b1d24';
  g.lineWidth = 6;
  g.strokeRect(4, 4, W - 8, H - 8);

  // Digital 7-segment display
  g.fillStyle = '#0d1a16';
  g.fillRect(24, 30, W - 48, 76);
  g.strokeStyle = '#5a6270';
  g.lineWidth = 3;
  g.strokeRect(24, 30, W - 48, 76);
  g.fillStyle = '#47ff9c';
  g.font = 'bold 46px "IBM Plex Mono", monospace';
  g.fillText('120#', 54, 84);

  // Label badge
  g.fillStyle = '#d9d0be';
  g.font = 'bold 16px "IBM Plex Mono", monospace';
  g.fillText('PHONEWAVE (#8)', 44, 134);

  // Keypad buttons 3x4
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  for (let i = 0; i < keys.length; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 28 + col * 68;
    const y = 158 + row * 56;
    g.fillStyle = '#535866';
    g.fillRect(x, y, 56, 44);
    g.strokeStyle = '#22242c';
    g.lineWidth = 3;
    g.strokeRect(x, y, 56, 44);
    g.fillStyle = '#f2ede0';
    g.font = 'bold 22px "IBM Plex Mono", monospace';
    g.fillText(keys[i], x + 21, y + 30);
  }

  // Start / Stop buttons
  g.fillStyle = '#2d9e64';
  g.fillRect(28, 404, 94, 52);
  g.fillStyle = '#c43b31';
  g.fillRect(134, 404, 94, 52);
  g.fillStyle = '#ffffff';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('START', 46, 436);
  g.fillText('STOP', 158, 436);

  return makeTex(c);
}

/** Iconic red Dr. Pepper ("Dk. Pepper") soda can wrap */
export function createDrPepperCanTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#8b172c';
  g.fillRect(0, 0, W, H);
  // Subtle diagonal stripe
  g.fillStyle = '#a81e36';
  g.fillRect(0, 32, W, 192);
  g.fillStyle = '#6b0f20';
  g.fillRect(0, 0, W, 24);
  g.fillRect(0, H - 24, W, 24);

  // Cream emblem banner
  for (const cx of [140, 396]) {
    g.save();
    g.translate(cx, 128);
    g.rotate(-0.14);
    g.fillStyle = '#f7efe3';
    g.beginPath();
    g.ellipse(0, 0, 92, 42, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#2c0b14';
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = '#7e1226';
    g.font = 'bold 34px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('Dk.Pepper', 0, 11);
    g.restore();
  }

  return makeTex(c);
}

/** Open lined lab notebook with hand-drawn microwave & Kerr notes */
export function createNotebookTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#f5eedc';
  g.fillRect(0, 0, W, H);
  // Center spine crease
  const sp = g.createLinearGradient(W / 2 - 18, 0, W / 2 + 18, 0);
  sp.addColorStop(0, 'rgba(60,45,30,0)');
  sp.addColorStop(0.5, 'rgba(55,40,25,0.34)');
  sp.addColorStop(1, 'rgba(60,45,30,0)');
  g.fillStyle = sp;
  g.fillRect(W / 2 - 18, 0, 36, H);

  // Ruled lines
  g.strokeStyle = 'rgba(110, 145, 190, 0.32)';
  g.lineWidth = 1.5;
  for (let y = 42; y < H - 20; y += 22) {
    g.beginPath();
    g.moveTo(20, y);
    g.lineTo(W / 2 - 14, y);
    g.moveTo(W / 2 + 14, y);
    g.lineTo(W - 20, y);
    g.stroke();
  }

  // Left page: D-Mail log
  g.fillStyle = '#282633';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('EXP #008: D-MAIL', 28, 36);
  g.font = '15px "IBM Plex Mono", monospace';
  g.fillText('120# -> -120 hrs?', 28, 82);
  g.fillText('Gel-bana state!', 28, 126);
  g.fillText('36 bytes MAX', 28, 170);
  g.strokeStyle = '#b93b2a';
  g.lineWidth = 3;
  g.strokeRect(32, 200, 178, 118);
  g.strokeRect(48, 218, 96, 82);
  g.fillStyle = '#b93b2a';
  g.fillText('PHONEWAVE', 54, 344);

  // Right page: worldline sketch
  g.fillStyle = '#1e3c6b';
  g.font = 'bold 17px "IBM Plex Mono", monospace';
  g.fillText('DIVERGENCE LOG', 284, 36);
  g.strokeStyle = '#1e3c6b';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(286, 120);
  g.bezierCurveTo(350, 96, 410, 152, 480, 110);
  g.stroke();
  g.strokeStyle = '#d96b1f';
  g.beginPath();
  g.moveTo(286, 170);
  g.bezierCurveTo(350, 145, 410, 195, 480, 150);
  g.stroke();
  g.fillStyle = '#282633';
  g.font = '15px "IBM Plex Mono", monospace';
  g.fillText('0.571024%', 288, 232);
  g.fillText('0.571046%', 288, 258);
  g.fillText('1.048596% ???', 288, 286);

  return makeTex(c);
}

/** Wall poster & pinned sticky-note board for the Future Gadget Lab */
export function createLabPosterTex(variant: 'alpha' | 'beta' = 'alpha'): THREE.CanvasTexture {
  const W = 512;
  const H = 640;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = variant === 'alpha' ? '#e7d6b4' : '#cbd9e4';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#2b242c';
  g.lineWidth = 10;
  g.strokeRect(12, 12, W - 24, H - 24);

  // Retro anime/sci-fi geometric graphic poster
  g.fillStyle = variant === 'alpha' ? '#c9492f' : '#28649e';
  g.fillRect(36, 36, W - 72, 230);
  g.fillStyle = variant === 'alpha' ? '#ffca57' : '#89e4ff';
  g.beginPath();
  g.arc(W / 2, 150, 74, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#23161c';
  g.lineWidth = 5;
  g.stroke();

  g.fillStyle = '#23161c';
  g.font = 'bold 42px "Chakra Petch", sans-serif';
  g.textAlign = 'center';
  g.fillText(variant === 'alpha' ? 'FUTURE GADGET' : 'AKIBA RADIO', W / 2, 336);
  g.font = 'bold 28px "IBM Plex Mono", monospace';
  g.fillText(variant === 'alpha' ? 'LABORATORY // #008' : 'WORLDLINE SHIFT', W / 2, 384);

  // Pinned sticky notes on bottom half
  const notes = [
    { x: 52, y: 430, w: 120, h: 120, col: '#ffe26a', txt: 'BUY\nBANANAS' },
    { x: 196, y: 446, w: 120, h: 120, col: '#ff9fa3', txt: 'PAY RENT\nMR.BRAUN' },
    { x: 340, y: 422, w: 120, h: 120, col: '#99ecff', txt: 'IBN 5100\nCHECK!' },
  ];
  g.textAlign = 'left';
  for (const n of notes) {
    g.fillStyle = n.col;
    g.fillRect(n.x, n.y, n.w, n.h);
    g.strokeStyle = '#2d262b';
    g.lineWidth = 3;
    g.strokeRect(n.x, n.y, n.w, n.h);
    g.fillStyle = '#221c22';
    g.font = 'bold 17px "IBM Plex Mono", monospace';
    n.txt.split('\n').forEach((line, i) => g.fillText(line, n.x + 12, n.y + 42 + i * 26));
  }

  return makeTex(c);
}

/** Oscilloscope CRT face for the cluttered lab bookshelf */
export function createOscilloscopeTex(): THREE.CanvasTexture {
  const W = 256;
  const H = 192;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#0c241d';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(72, 224, 155, 0.25)';
  g.lineWidth = 1.5;
  for (let x = 0; x <= W; x += 32) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  for (let y = 0; y <= H; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  g.strokeStyle = '#5bffb3';
  g.lineWidth = 4;
  g.beginPath();
  for (let x = 0; x <= W; x += 4) {
    const y = H / 2 + Math.sin(x * 0.085) * 46;
    if (x === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();

  return makeTex(c);
}

const nixieCache = new Map<string, THREE.CanvasTexture>();

/** Crisp high-contrast glowing 2200K IN-14 Nixie tube filament digit texture with dark smoked cathode backing */
export function createNixieDigitTex(char: string): THREE.CanvasTexture {
  const hit = nixieCache.get(char);
  if (hit) return hit;

  const W = 256;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, W, H);

  // Dark smoked-tube internal capsule mask so neon digits stay 100% razor-sharp even in bright Sunrise Sky!
  const maskGrad = g.createRadialGradient(W / 2, H / 2, 24, W / 2, H / 2, W * 0.56);
  maskGrad.addColorStop(0, 'rgba(20, 8, 3, 0.88)');
  maskGrad.addColorStop(0.68, 'rgba(18, 7, 3, 0.72)');
  maskGrad.addColorStop(1, 'rgba(18, 7, 3, 0.0)');
  g.fillStyle = maskGrad;
  g.fillRect(0, 0, W, H);

  // Authentic fine hexagonal/mesh anode grid & unlit stacked metal cathode silhouettes behind the lit digit
  g.strokeStyle = 'rgba(72, 42, 24, 0.42)';
  g.lineWidth = 1.6;
  for (let y = 38; y < H - 38; y += 16) {
    g.beginPath();
    g.moveTo(36, y);
    g.lineTo(W - 36, y);
    g.stroke();
  }
  for (let x = 44; x < W - 40; x += 20) {
    g.beginPath();
    g.moveTo(x, 38);
    g.lineTo(x, H - 38);
    g.stroke();
  }

  // Faint unlit metal ghost digits ('8', '0') stacked behind the active neon cathode like real IN-14 tubes
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '600 228px "IBM Plex Mono", monospace';
  g.strokeStyle = 'rgba(84, 52, 34, 0.34)';
  g.lineWidth = 3.5;
  g.strokeText('8', W / 2 + 2, H * 0.54 + 2);
  g.strokeText('3', W / 2 - 2, H * 0.54 - 2);

  // Controlled rich orange-red neon plasma glow (tight radius so digit strokes stay razor sharp!)
  const cy = char === '.' ? H * 0.72 : H * 0.54;
  const halo = g.createRadialGradient(W / 2, cy, 10, W / 2, cy, 108);
  halo.addColorStop(0, 'rgba(255, 86, 8, 0.52)');
  halo.addColorStop(0.5, 'rgba(255, 58, 0, 0.22)');
  halo.addColorStop(1, 'rgba(255, 40, 0, 0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, W, H);

  const fontSize = char === '.' ? 236 : 244;
  g.font = `600 ${fontSize}px "IBM Plex Mono", monospace`;

  // Pass 1: Deep saturated neon-red/orange outer plasma sheath
  g.lineJoin = 'round';
  g.shadowColor = '#ff3800';
  g.shadowBlur = 24;
  g.strokeStyle = '#ff4d00';
  g.lineWidth = 16;
  g.strokeText(char, W / 2, cy);

  // Pass 2: Bright glowing 2200K tangerine body
  g.shadowColor = '#ff7b00';
  g.shadowBlur = 10;
  g.fillStyle = '#ff8b1c';
  g.fillText(char, W / 2, cy);

  // Pass 3: Razor-thin incandescent golden-cream filament core wire (high legibility!)
  g.shadowColor = '#ffd068';
  g.shadowBlur = 4;
  g.strokeStyle = '#fff0c2';
  g.lineWidth = 4.2;
  g.strokeText(char, W / 2, cy);

  const tex = makeTex(c);
  nixieCache.set(char, tex);
  return tex;
}

/** Crisp emissive Akihabara billboard signage (horizontal or vertical) */
export function createBillboardTex(opts: {
  title: string;
  sub?: string;
  bg: string;
  fg: string;
  accent: string;
  vertical?: boolean;
}): THREE.CanvasTexture {
  const W = opts.vertical ? 256 : 512;
  const H = opts.vertical ? 768 : 220;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = opts.bg;
  g.fillRect(0, 0, W, H);
  // High-contrast border frame
  g.strokeStyle = opts.accent;
  g.lineWidth = 14;
  g.strokeRect(10, 10, W - 20, H - 20);
  g.strokeStyle = '#1b141a';
  g.lineWidth = 6;
  g.strokeRect(3, 3, W - 6, H - 6);

  if (opts.vertical) {
    // Top accent bar
    g.fillStyle = opts.accent;
    g.fillRect(22, 22, W - 44, 72);
    g.fillStyle = '#141218';
    g.font = 'bold 34px "Chakra Petch", sans-serif';
    g.textAlign = 'center';
    g.fillText(opts.sub ?? 'AKIBA', W / 2, 70, W - 56);

    // Stacked vertical letters
    g.fillStyle = opts.fg;
    const chars = opts.title.split('');
    const step = Math.min(72, (H - 150) / Math.max(1, chars.length));
    g.font = `bold ${Math.round(step * 0.85)}px "Chakra Petch", sans-serif`;
    chars.forEach((ch, idx) => {
      g.fillText(ch, W / 2, 162 + idx * step, W - 56);
    });
  } else {
    g.fillStyle = opts.accent;
    g.fillRect(24, 24, 22, H - 48);
    g.fillStyle = opts.fg;
    g.font = 'bold 58px "Chakra Petch", sans-serif';
    g.textAlign = 'center';
    g.fillText(opts.title, W / 2 + 16, H * 0.54, W - 100);
    if (opts.sub) {
      g.fillStyle = opts.accent;
      g.font = 'bold 24px "IBM Plex Mono", monospace';
      g.fillText(opts.sub, W / 2 + 16, H * 0.81, W - 100);
    }
  }

  return makeTex(c);
}

/** Yellow Japanese tactile paving blocks for Akihabara pedestrian overpass */
export function createTactilePavingTex(): THREE.CanvasTexture {
  const W = 256;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#f2c438';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#8a6814';
  g.lineWidth = 6;
  g.strokeRect(3, 3, W - 6, H - 6);

  // Raised directional ribs
  for (let i = 0; i < 4; i++) {
    const x = 28 + i * 60;
    g.fillStyle = '#ffe06b';
    g.fillRect(x, 18, 24, H - 36);
    g.fillStyle = '#b88b19';
    g.fillRect(x + 20, 22, 6, H - 40);
  }

  const tex = makeTex(c, true);
  tex.repeat.set(1, 22);
  return tex;
}

/** Crisp floating glowing text sprite texture (for Shot 2B D-MAIL & Shot 4A divergence numbers) */
export function createTextSpriteTex(
  text: string,
  color = '#ffba52',
  glow = '#ff6e1a',
  width = 512,
  height = 128
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, width, height);

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `bold ${Math.round(height * 0.44)}px "IBM Plex Mono", monospace`;
  g.shadowColor = glow;
  g.shadowBlur = 22;
  g.fillStyle = glow;
  g.fillText(text, width / 2, height / 2);
  g.shadowBlur = 8;
  g.fillStyle = color;
  g.fillText(text, width / 2, height / 2);

  return makeTex(c);
}

/** Future Gadget Lab corkboard covered in Akihabara maps, SERN clippings & red conspiracy strings */
export function createCorkboardTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#9c6e44';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 600; i++) {
    const x = (i * 97) % W;
    const y = (i * 53) % H;
    g.fillStyle = i % 2 === 0 ? 'rgba(65,38,18,0.22)' : 'rgba(210,165,112,0.18)';
    g.fillRect(x, y, 4 + (i % 5), 3 + (i % 4));
  }

  const docs = [
    { x: 26, y: 28, w: 148, h: 118, col: '#ece6d8', title: 'AKIHABARA MAP', sub: 'RADIKAN / SERN' },
    { x: 204, y: 36, w: 132, h: 108, col: '#e8eff5', title: 'IBN 5100', sub: 'PROPRIETARY CODE' },
    { x: 356, y: 24, w: 128, h: 140, col: '#f5eedc', title: 'SERN LEAK', sub: 'Z-PROGRAM #4' },
    { x: 54, y: 186, w: 136, h: 156, col: '#ffdf6e', title: 'LAB MEM #001', sub: 'EL PSY KONGROO' },
    { x: 224, y: 194, w: 144, h: 126, col: '#f2e8da', title: 'J. TITOR 2036', sub: 'WORLDLINES' },
    { x: 386, y: 202, w: 98, h: 110, col: '#ffb8b8', title: 'RENT DUE!', sub: 'MR. BRAUN' },
  ];
  for (const d of docs) {
    g.fillStyle = 'rgba(25,14,6,0.28)';
    g.fillRect(d.x + 5, d.y + 6, d.w, d.h);
    g.fillStyle = d.col;
    g.fillRect(d.x, d.y, d.w, d.h);
    g.strokeStyle = '#3c342e';
    g.lineWidth = 2;
    g.strokeRect(d.x, d.y, d.w, d.h);
    g.fillStyle = '#1f2430';
    g.font = 'bold 14px "IBM Plex Mono", monospace';
    g.fillText(d.title, d.x + 10, d.y + 28);
    g.fillStyle = '#4c5261';
    g.font = '12px "IBM Plex Mono", monospace';
    g.fillText(d.sub, d.x + 10, d.y + 52);
    g.fillStyle = 'rgba(40,45,58,0.35)';
    for (let l = 0; l < 4; l++) {
      g.fillRect(d.x + 10, d.y + 66 + l * 12, d.w - 24 - (l % 2) * 18, 4);
    }
  }

  const pins: [number, number][] = [
    [98, 40],
    [268, 46],
    [418, 36],
    [296, 206],
    [122, 198],
  ];
  g.strokeStyle = '#d12c26';
  g.lineWidth = 3;
  g.beginPath();
  pins.forEach(([px, py], i) => {
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  });
  g.lineTo(pins[0][0], pins[0][1]);
  g.stroke();

  for (const [px, py] of pins) {
    g.fillStyle = '#e6332a';
    g.beginPath();
    g.arc(px, py, 6, 0, Math.PI * 2);
    g.fill();
  }

  return makeTex(c);
}

/** Stenciled cardboard box texture ("FUTURE GADGETS #1-#7") */
export function createCardboardBoxTex(label = 'FUTURE GADGETS #1-#7'): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#b89060';
  g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(72,48,22,0.12)';
  for (let y = 0; y < H; y += 6) {
    g.fillRect(0, y, W, 2);
  }
  g.fillStyle = '#d8bc8e';
  g.fillRect(0, 0, W, 38);
  g.strokeStyle = '#5e4324';
  g.lineWidth = 3;
  g.strokeRect(18, 56, W - 36, H - 76);

  g.fillStyle = '#2d2116';
  g.font = 'bold 30px "IBM Plex Mono", monospace';
  g.textAlign = 'center';
  g.fillText(label, W / 2, 134);
  g.font = 'bold 20px "IBM Plex Mono", monospace';
  g.fillStyle = '#8c2820';
  g.fillText('FRAGILE // AKIBA LABO 201', W / 2, 182);

  return makeTex(c);
}

/** Round Japanese apartment wall clock face matching reference image */
export function createWallClockTex(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d')!;

  g.fillStyle = '#ece9df';
  g.fillRect(0, 0, S, S);
  g.strokeStyle = '#2e3138';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(S / 2, S / 2, S / 2 - 6, 0, Math.PI * 2);
  g.stroke();

  g.fillStyle = '#23262e';
  g.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = ((n - 3) / 12) * Math.PI * 2;
    g.fillText(String(n), S / 2 + Math.cos(a) * 90, S / 2 + Math.sin(a) * 90);
  }
  // Minute hand pointing to 12, hour hand pointing to ~4 (matching reference!)
  g.strokeStyle = '#202229';
  g.lineCap = 'round';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(S / 2, S / 2);
  g.lineTo(S / 2, S / 2 - 76);
  g.stroke();
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(S / 2, S / 2);
  g.lineTo(S / 2 + 46, S / 2 + 28);
  g.stroke();
  g.fillStyle = '#202229';
  g.beginPath();
  g.arc(S / 2, S / 2, 7, 0, Math.PI * 2);
  g.fill();

  return makeTex(c);
}

/** Starry Saturn space wall calendar ("Newpon") matching reference left-of-whiteboard placement */
export function createSpaceCalendarTex(): THREE.CanvasTexture {
  const W = 256;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#f2eee3';
  g.fillRect(0, 0, W, H);
  // Top space illustration
  const grad = g.createLinearGradient(0, 0, 0, 210);
  grad.addColorStop(0, '#1d2d4e');
  grad.addColorStop(1, '#3b5785');
  g.fillStyle = grad;
  g.fillRect(10, 10, W - 20, 200);

  // Stars
  g.fillStyle = '#fff5cc';
  for (let i = 0; i < 38; i++) {
    const sx = 18 + ((i * 53) % (W - 36));
    const sy = 18 + ((i * 37) % 180);
    g.fillRect(sx, sy, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
  }
  // Saturn + golden ring
  g.save();
  g.translate(W * 0.5, 118);
  g.strokeStyle = '#f0cc75';
  g.lineWidth = 9;
  g.beginPath();
  g.ellipse(0, 0, 74, 20, -0.24, 0, Math.PI * 2);
  g.stroke();
  const pGrad = g.createRadialGradient(-10, -10, 6, 0, 0, 36);
  pGrad.addColorStop(0, '#ffe29c');
  pGrad.addColorStop(0.65, '#d69748');
  pGrad.addColorStop(1, '#8c5328');
  g.fillStyle = pGrad;
  g.beginPath();
  g.arc(0, 0, 36, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.fillStyle = '#f5f2e6';
  g.font = 'italic bold 28px Georgia, serif';
  g.fillText('Newpon', 22, 46);

  // Monthly date grid (1-31)
  g.strokeStyle = '#80848d';
  g.lineWidth = 1.4;
  g.strokeRect(14, 224, W - 28, 144);
  g.fillStyle = '#252932';
  g.font = 'bold 14px "IBM Plex Mono", monospace';
  g.textAlign = 'center';
  const cols = 7;
  const rows = 5;
  const cw = (W - 28) / cols;
  const rh = 144 / rows;
  let day = 1;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      if (r === 0 && col < 1) continue;
      if (day > 31) break;
      g.fillStyle = col === 0 ? '#b9362b' : col === 6 ? '#2a5a99' : '#252932';
      g.fillText(String(day), 14 + col * cw + cw * 0.5, 224 + r * rh + rh * 0.65);
      day++;
    }
  }

  return makeTex(c);
}

/** Woven pale sage-beige tatami mat inset for the low wooden coffee table top */
export function createTatamiTopTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#c5c79e';
  g.fillRect(0, 0, W, H);
  // Fine horizontal woven rush texture
  for (let y = 0; y < H; y += 3) {
    g.fillStyle = y % 6 === 0 ? 'rgba(92,98,66,0.16)' : 'rgba(242,240,210,0.18)';
    g.fillRect(0, y, W, 1.5);
  }
  for (let x = 0; x < W; x += 28) {
    g.fillStyle = 'rgba(85,90,62,0.08)';
    g.fillRect(x, 0, 2, H);
  }
  // Woven cloth tatami trim border
  g.strokeStyle = '#6c7a56';
  g.lineWidth = 14;
  g.strokeRect(7, 7, W - 14, H - 14);

  return makeTex(c);
}

/** Weathered kraft cardboard box with packing tape seam & handwritten note matching reference */
export function createPlainCardboardTex(note = ''): THREE.CanvasTexture {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#bc9a6c';
  g.fillRect(0, 0, W, H);
  // Subtle corrugated kraft grain & scuff shading
  for (let y = 0; y < H; y += 6) {
    g.fillStyle = y % 12 === 0 ? 'rgba(92,66,36,0.08)' : 'rgba(235,212,174,0.06)';
    g.fillRect(0, y, W, 2);
  }
  // Darker bottom wear & corner edge shading
  const shade = g.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, 'rgba(65,45,22,0.12)');
  shade.addColorStop(0.5, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(65,45,22,0.2)');
  g.fillStyle = shade;
  g.fillRect(0, 0, W, H);

  // Kraft packing tape strip across top seam
  g.fillStyle = '#cfaf7e';
  g.fillRect(0, 0, W, 52);
  g.strokeStyle = 'rgba(92,68,42,0.45)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, 52);
  g.lineTo(W, 52);
  g.stroke();

  // Shipping label & up arrows
  g.fillStyle = '#ebe4d3';
  g.fillRect(32, 84, 130, 86);
  g.fillStyle = '#3a342c';
  g.fillRect(44, 102, 92, 6);
  g.fillRect(44, 118, 72, 5);
  g.fillRect(44, 134, 104, 5);
  g.fillRect(44, 148, 56, 5);

  if (note) {
    g.fillStyle = '#3a2c1e';
    g.font = 'italic bold 42px Georgia, serif';
    g.fillText(note, 188, 286);
  }

  // Upward arrows in corner
  g.strokeStyle = '#3c2e20';
  g.lineWidth = 5;
  for (const ax of [392, 434]) {
    g.beginPath();
    g.moveTo(ax, 152);
    g.lineTo(ax, 102);
    g.lineTo(ax - 12, 118);
    g.moveTo(ax, 102);
    g.lineTo(ax + 12, 118);
    g.stroke();
  }
  g.strokeRect(10, 10, W - 20, H - 20);

  return makeTex(c);
}

/** Warm orange/red Japanese snack chips bag print */
export function createSnackBagTex(): THREE.CanvasTexture {
  const W = 256;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#d97828';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#c43a24';
  g.fillRect(0, 0, W, 54);
  g.fillRect(0, H - 40, W, 40);
  g.fillStyle = '#fff0b8';
  g.beginPath();
  g.ellipse(W * 0.5, H * 0.54, 78, 48, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#b8281c';
  g.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  g.textAlign = 'center';
  g.fillText('CHIPS', W * 0.5, H * 0.58);
  return makeTex(c);
}

/** 4:3 CRT TV broadcast screen: Akihabara Radio Kaikan breaking news report with scanlines */
export function createBraunTvScreenTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  // Late-afternoon news camera sky & Radio Kaikan skyline silhouette
  const sky = g.createLinearGradient(0, 0, 0, H - 78);
  sky.addColorStop(0, '#3a689e');
  sky.addColorStop(0.65, '#8bb5d9');
  sky.addColorStop(1, '#e6d7b8');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);

  // Stylized Radio Kaikan building facade & satellite embedded in roof
  g.fillStyle = '#3b4352';
  g.fillRect(158, 96, 198, 218);
  g.fillStyle = '#525c6e';
  for (let r = 0; r < 6; r++) {
    g.fillRect(172, 114 + r * 28, 170, 14);
  }
  // Yellow Radio Kaikan sign bar
  g.fillStyle = '#ebbc3d';
  g.fillRect(166, 98, 182, 16);

  // Embedded metallic satellite hull sticking out of roof + smoke plume
  g.fillStyle = 'rgba(218, 224, 232, 0.55)';
  g.beginPath();
  g.arc(246, 86, 46, 0, Math.PI * 2);
  g.arc(294, 62, 34, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.translate(254, 102);
  g.rotate(-0.42);
  g.fillStyle = '#7e8896';
  g.fillRect(-34, -22, 68, 44);
  g.fillStyle = '#4a5360';
  g.fillRect(-48, -8, 18, 16);
  g.fillRect(30, -8, 18, 16);
  g.restore();

  // Police tape / rooftop edge foreground
  g.fillStyle = '#252b36';
  g.fillRect(0, 266, W, 44);

  // Top-left LIVE bug + top-right CH-08 indicator
  g.fillStyle = '#c92d26';
  g.fillRect(20, 18, 86, 30);
  g.fillStyle = '#ffffff';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('LIVE', 40, 39);
  g.fillStyle = 'rgba(18, 24, 34, 0.72)';
  g.fillRect(W - 114, 18, 94, 30);
  g.fillStyle = '#78f0c8';
  g.fillText('CH-08', W - 98, 39);

  // Lower-third broadcast news chyron banner
  g.fillStyle = '#142038';
  g.fillRect(0, H - 84, W, 84);
  g.fillStyle = '#d4362a';
  g.fillRect(0, H - 84, W, 10);
  g.fillStyle = '#ffe382';
  g.font = 'bold 21px "Plus Jakarta Sans", sans-serif';
  g.fillText('BREAKING: AKIHABARA RADIO KAIKAN', 20, H - 46);
  g.fillStyle = '#dce6f5';
  g.font = '15px "IBM Plex Mono", monospace';
  g.fillText('UNIDENTIFIED OBJECT CRASHES INTO 8F ROOF', 20, H - 18);

  // Subtle CRT scanlines + vignette
  g.fillStyle = 'rgba(8, 14, 24, 0.16)';
  for (let y = 0; y < H; y += 4) {
    g.fillRect(0, y, W, 1.5);
  }

  return makeTex(c);
}

/** Retro Akihabara game & electronics wall poster ("RAI-NET ACCESS BATTLERS") */
export function createRainetPosterTex(): THREE.CanvasTexture {
  const W = 384;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#1b263b';
  g.fillRect(0, 0, W, H);
  // Diagonal sunburst rays
  g.fillStyle = '#c94034';
  g.beginPath();
  g.moveTo(0, 160);
  g.lineTo(W, 80);
  g.lineTo(W, 320);
  g.lineTo(0, 380);
  g.closePath();
  g.fill();

  // Golden emblem ring
  g.strokeStyle = '#f2c14e';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(W / 2, 224, 96, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#f2ebd9';
  g.beginPath();
  g.arc(W / 2, 224, 62, 0, Math.PI * 2);
  g.fill();
  // Cute geometric Upa badge silhouette inside emblem
  g.fillStyle = '#3d8f7e';
  g.beginPath();
  g.arc(W / 2, 228, 38, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1b263b';
  g.fillRect(W / 2 - 16, 220, 8, 8);
  g.fillRect(W / 2 + 8, 220, 8, 8);

  g.fillStyle = '#f7f2e4';
  g.font = 'bold 42px "Chakra Petch", sans-serif';
  g.textAlign = 'center';
  g.fillText('RAI-NET', W / 2, 74);
  g.fillStyle = '#f2c14e';
  g.font = 'bold 22px "IBM Plex Mono", monospace';
  g.fillText('ACCESS BATTLERS', W / 2, 108);

  g.fillStyle = '#f7f2e4';
  g.font = 'bold 24px "Chakra Petch", sans-serif';
  g.fillText('AKIHABARA CUP 2010', W / 2, 434);
  g.fillStyle = '#9ec7e6';
  g.font = '16px "IBM Plex Mono", monospace';
  g.fillText('MAYQUEEN+NYAN2 SPONSOR', W / 2, 472);

  g.strokeStyle = '#f2ebd9';
  g.lineWidth = 10;
  g.strokeRect(8, 8, W - 16, H - 16);

  return makeTex(c);
}

/** Weathered vintage cream-enamel refrigerator surface with subtle edge scuffs & Showa patina */
export function createWeatheredEnamelTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#ece5ce';
  g.fillRect(0, 0, W, H);

  // Subtle warm aging gradient darker toward bottom & corners
  const vGrad = g.createLinearGradient(0, 0, 0, H);
  vGrad.addColorStop(0, 'rgba(255,250,235,0.22)');
  vGrad.addColorStop(0.75, 'rgba(190,170,130,0.06)');
  vGrad.addColorStop(1, 'rgba(135,112,78,0.28)');
  g.fillStyle = vGrad;
  g.fillRect(0, 0, W, H);

  // Edge yellowing & faint rust/scuff flecks along bottom & left seam
  for (let i = 0; i < 160; i++) {
    const x = ((i * 73) % W);
    const y = i < 90 ? H - 12 - ((i * 19) % 72) : ((i * 61) % H);
    const sz = 2 + (i % 6);
    g.fillStyle = i % 3 === 0 ? 'rgba(138, 96, 58, 0.16)' : 'rgba(95, 82, 64, 0.08)';
    g.fillRect(x, y, sz, sz * 0.7);
  }
  // Subtle enamel panel border shadow
  g.strokeStyle = 'rgba(125, 108, 82, 0.22)';
  g.lineWidth = 10;
  g.strokeRect(5, 5, W - 10, H - 10);

  return makeTex(c);
}

/** Crisp handwritten memo / receipt texture for pinned refrigerator notes */
export function createPaperMemoTex(bg = '#f6f0dc', title = 'LABO MEMO'): THREE.CanvasTexture {
  const W = 192;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(70, 62, 50, 0.24)';
  g.lineWidth = 3;
  g.strokeRect(4, 4, W - 8, H - 8);

  g.fillStyle = '#332f2a';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText(title, 16, 46);
  g.fillStyle = '#686258';
  for (let i = 0; i < 6; i++) {
    g.fillRect(16, 68 + i * 24, 118 + ((i * 37) % 44), 5);
  }
  g.strokeStyle = '#c43e2d';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(138, 206, 22, 0, Math.PI * 2);
  g.stroke();

  return makeTex(c);
}

/** Transparent hairline Showa plaster crack & aged moisture-stain decal for walls */
export function createPlasterCrackTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, W, H);

  // Faint sepia water/age stain cloud
  const stain = g.createRadialGradient(256, 220, 20, 256, 220, 210);
  stain.addColorStop(0, 'rgba(98, 82, 58, 0.16)');
  stain.addColorStop(0.6, 'rgba(105, 90, 68, 0.08)');
  stain.addColorStop(1, 'rgba(105, 90, 68, 0)');
  g.fillStyle = stain;
  g.fillRect(0, 0, W, H);

  // Branching hairline wall cracks
  g.strokeStyle = 'rgba(66, 56, 44, 0.44)';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(240, 26);
  g.lineTo(256, 118);
  g.lineTo(234, 210);
  g.lineTo(262, 312);
  g.lineTo(248, 430);
  g.stroke();

  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(256, 118);
  g.lineTo(318, 174);
  g.lineTo(352, 232);
  g.moveTo(234, 210);
  g.lineTo(176, 262);
  g.lineTo(154, 326);
  g.stroke();

  return makeTex(c);
}

/** Feathered golden afternoon window sunlight patch with faint venetian-blind slat bars for floorboards */
export function createSunFloorPoolTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, W, H);

  // Soft golden rectangular window light falloff
  const rad = g.createRadialGradient(W * 0.36, H * 0.5, 24, W * 0.46, H * 0.5, W * 0.54);
  rad.addColorStop(0, 'rgba(255, 226, 168, 0.72)');
  rad.addColorStop(0.55, 'rgba(255, 212, 138, 0.34)');
  rad.addColorStop(1, 'rgba(255, 198, 118, 0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, W, H);

  // Soft diagonal window mullion & venetian blind shadow bands
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = 'rgba(0, 0, 0, 0.42)';
  g.fillRect(0, H * 0.48, W, 18); // center mullion shadow
  g.fillStyle = 'rgba(0, 0, 0, 0.22)';
  for (let x = 24; x < W * 0.58; x += 38) {
    g.fillRect(x, 0, 10, H);
  }

  return makeTex(c);
}

/** Soft linear dark ambient-occlusion strip for wall-floor & wall-ceiling corners */
export function createCornerAoTex(): THREE.CanvasTexture {
  const W = 64;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(18, 14, 12, 0.48)');
  grad.addColorStop(0.35, 'rgba(18, 14, 12, 0.16)');
  grad.addColorStop(1, 'rgba(18, 14, 12, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  return makeTex(c);
}

/** Bright 7000K cool-blue CRT static & scanline noise for Mr. Braun's massive 42-inch tube TV (Shot 2A) */
export function createCrtStaticTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  const grad = g.createRadialGradient(W * 0.5, H * 0.5, 22, W * 0.5, H * 0.5, W * 0.68);
  grad.addColorStop(0, '#c6f2ff');
  grad.addColorStop(0.5, '#54b8f2');
  grad.addColorStop(1, '#1b4a78');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // Crisp analog TV static snow & interference horizontal bands
  for (let i = 0; i < 3200; i++) {
    const x = (i * 197 + (i % 13) * 29) % W;
    const y = (i * 131 + (i % 7) * 19) % H;
    const lum = i % 3 === 0 ? 255 : i % 3 === 1 ? 185 : 92;
    g.fillStyle = `rgba(${lum}, ${Math.min(255, lum + 24)}, 255, ${0.18 + (i % 5) * 0.08})`;
    g.fillRect(x, y, 4 + (i % 8), 2);
  }
  // Horizontal raster sync bars & scanlines
  g.fillStyle = 'rgba(235, 252, 255, 0.34)';
  g.fillRect(0, 92, W, 16);
  g.fillRect(0, 248, W, 10);
  g.fillStyle = 'rgba(8, 22, 42, 0.24)';
  for (let y = 0; y < H; y += 4) {
    g.fillRect(0, y, W, 1.8);
  }
  g.fillStyle = 'rgba(220, 248, 255, 0.85)';
  g.font = 'bold 24px "IBM Plex Mono", monospace';
  g.fillText('CH-42  BRAUN 42" CRT', 26, 44);
  g.fillText('NO SIGNAL // LIFTER ACTIVE', 26, H - 26);

  return makeTex(c);
}

/** Sterile grey concrete corporate office facade for Akihabara WWIII / Erased reality swap (Shots 1B & 3B) */
export function createOfficeFacadeTex(): THREE.CanvasTexture {
  const W = 256;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#6c737d';
  g.fillRect(0, 0, W, H);
  // Concrete precast panel seams
  g.strokeStyle = '#535a64';
  g.lineWidth = 3;
  for (let y = 0; y <= H; y += 64) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  // Uniform cold grey-blue sterile office window grid
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 3; col++) {
      const wx = 20 + col * 76;
      const wy = 14 + row * 64;
      g.fillStyle = '#333d4a';
      g.fillRect(wx, wy, 60, 36);
      g.fillStyle = 'rgba(130, 152, 178, 0.22)';
      g.fillRect(wx + 4, wy + 4, 52, 10);
      g.strokeStyle = '#48505c';
      g.lineWidth = 2;
      g.strokeRect(wx, wy, 60, 36);
    }
  }
  return makeTex(c);
}

/** Japanese Loto 6 lottery ticket with one circled winning digit off by '1' (Shot 3A) */
export function createLotteryTicketTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#f5eedc';
  g.fillRect(0, 0, W, H);
  // Top crimson & gold LOTO 6 banner
  g.fillStyle = '#b9342c';
  g.fillRect(10, 10, W - 20, 52);
  g.fillStyle = '#ffdf88';
  g.font = 'bold 30px "Chakra Petch", sans-serif';
  g.fillText('LOTO 6 // AKIHABARA NO.502', 26, 46);

  // Subtle dashed ticket perforations
  g.strokeStyle = '#827768';
  g.lineWidth = 2;
  g.setLineDash([6, 5]);
  g.strokeRect(12, 74, W - 24, H - 88);
  g.setLineDash([]);

  g.fillStyle = '#2d2824';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('TICKET:  02  12  19  28  32  41', 34, 120);
  g.fillStyle = '#524b42';
  g.fillText('DRAWN :  02  12  19  28  32  40', 34, 158);

  // Hand-drawn red ink circle around the digit off by 1 ("41" vs "40")
  g.strokeStyle = '#d42c24';
  g.lineWidth = 5;
  g.beginPath();
  g.ellipse(414, 114, 28, 22, -0.1, 0, Math.PI * 2);
  g.stroke();

  g.fillStyle = '#b9342c';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('3RD PRIZE — OFF BY ONE DIGIT!', 34, 212);

  return makeTex(c);
}

/** 1990s backlit green LCD retro pager display (Shot 3A — Luka's D-Mail) */
export function createPagerScreenTex(): THREE.CanvasTexture {
  const W = 256;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#7cd48c';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#214529';
  g.lineWidth = 6;
  g.strokeRect(4, 4, W - 8, H - 8);

  g.fillStyle = '#122918';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('NEW MSG [1992]', 18, 34);
  g.font = 'bold 26px "IBM Plex Mono", monospace';
  g.fillText('EAT VEGGIES', 18, 76);
  g.font = 'bold 16px "IBM Plex Mono", monospace';
  g.fillText('MEAT -> NO  36B', 18, 106);

  return makeTex(c);
}

/** Flip phone LCD screen displaying 'DELETE / UNDO' (Shot 6A Beat 1 — Reverse Rewind) */
export function createDeleteUndoPhoneTex(): THREE.CanvasTexture {
  const W = 256;
  const H = 320;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#132234');
  grad.addColorStop(1, '#09121d');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  g.fillStyle = '#38bdf8';
  g.fillRect(0, 0, W, 38);
  g.fillStyle = '#08111c';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('D-MAIL REWIND', 18, 25);

  g.strokeStyle = '#f43f5e';
  g.lineWidth = 4;
  g.strokeRect(18, 72, W - 36, 128);
  g.fillStyle = '#fb7185';
  g.font = 'bold 28px "IBM Plex Mono", monospace';
  g.textAlign = 'center';
  g.fillText('DELETE /', W / 2, 124);
  g.fillStyle = '#ffe4e6';
  g.fillText('UNDO', W / 2, 168);

  g.fillStyle = '#94a3b8';
  g.font = 'bold 16px "IBM Plex Mono", monospace';
  g.fillText('RESTORE DAY ONE', W / 2, 244);
  g.fillStyle = '#38bdf8';
  g.fillText('[EXEC: SEND]', W / 2, 286);

  return makeTex(c);
}

/** Ghostly shadowy corporate SERN emblem projected onto dark alley brick wall (Shot 3B IBN 5100 Beat) */
export function createSernEmblemTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, W, H);

  // Overlapping accelerator ring emblem + stark corporate SERN typography
  g.strokeStyle = 'rgba(130, 178, 224, 0.36)';
  g.lineWidth = 7;
  g.beginPath();
  g.arc(106, 128, 58, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(138, 114, 42, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(58, 174);
  g.lineTo(188, 74);
  g.stroke();

  g.fillStyle = 'rgba(162, 204, 242, 0.42)';
  g.font = 'bold 92px "Chakra Petch", sans-serif';
  g.fillText('SERN', 202, 152);
  g.fillStyle = 'rgba(130, 172, 212, 0.34)';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('LHC // Z-PROGRAM ARCHIVE', 206, 186);

  return makeTex(c);
}

/** Kurisu Makise's Time Machine Thesis paper page with physics diagrams (Shots 6B & 7A) */
export function createThesisPageTex(scorched = false): THREE.CanvasTexture {
  const W = 384;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = scorched ? '#ece0c6' : '#f4f1e8';
  g.fillRect(0, 0, W, H);

  g.fillStyle = '#1f242c';
  g.font = 'bold 20px Georgia, serif';
  g.textAlign = 'center';
  g.fillText('TIME MACHINE THESIS', W / 2, 54);
  g.font = 'italic 14px Georgia, serif';
  g.fillStyle = '#404856';
  g.fillText('K. Makise — Viktor Chondria Univ.', W / 2, 80);

  g.strokeStyle = '#333b48';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(34, 96);
  g.lineTo(W - 34, 96);
  g.stroke();

  // Spacetime light-cone diagram
  g.strokeStyle = '#243448';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(96, 128);
  g.lineTo(288, 256);
  g.moveTo(288, 128);
  g.lineTo(96, 256);
  g.stroke();
  g.beginPath();
  g.ellipse(192, 128, 96, 18, 0, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.ellipse(192, 256, 96, 18, 0, 0, Math.PI * 2);
  g.stroke();

  // Dense printed body paragraphs & equations
  g.fillStyle = '#333944';
  g.textAlign = 'left';
  g.font = '13px "IBM Plex Mono", monospace';
  g.fillText('ds² = -(1 - 2Mr/Σ)dt² + (Σ/Δ)dr²', 34, 304);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = 'rgba(38, 44, 54, 0.55)';
    g.fillRect(34, 326 + i * 19, W - 68 - ((i * 29) % 52), 6);
  }

  if (scorched) {
    const burn = g.createRadialGradient(W - 24, H - 24, 14, W - 24, H - 24, 175);
    burn.addColorStop(0, 'rgba(20, 12, 8, 0.96)');
    burn.addColorStop(0.45, 'rgba(92, 34, 12, 0.72)');
    burn.addColorStop(0.72, 'rgba(218, 98, 22, 0.36)');
    burn.addColorStop(1, 'rgba(218, 98, 22, 0)');
    g.fillStyle = burn;
    g.fillRect(0, 0, W, H);
  }

  return makeTex(c);
}

/** Glowing 00:01 digital microwave timer insert display (Shot 2B) */
export function createDigitalTimerTex(digits = '00:01'): THREE.CanvasTexture {
  const W = 512;
  const H = 192;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#091512';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#3b4a54';
  g.lineWidth = 8;
  g.strokeRect(4, 4, W - 8, H - 8);

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 104px "IBM Plex Mono", monospace';
  g.shadowColor = '#22ff99';
  g.shadowBlur = 24;
  g.fillStyle = '#56ffb3';
  g.fillText(digits, W / 2, H * 0.56);
  g.shadowBlur = 0;
  g.fillStyle = '#8ef5c8';
  g.font = 'bold 18px "IBM Plex Mono", monospace';
  g.fillText('1 SEC = -1 HOUR // PHONEWAVE (#8)', W / 2, 26);

  return makeTex(c);
}

/** Etched aluminum & blackened-brass Divergence Meter front chassis nameplate */
export function createMeterNameplateTex(): THREE.CanvasTexture {
  const W = 768;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#1b1d22';
  g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 2) {
    g.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    g.fillRect(0, y, W, 1);
  }
  g.strokeStyle = '#9c8658';
  g.lineWidth = 4;
  g.strokeRect(8, 8, W - 16, H - 16);

  g.fillStyle = '#d8c59e';
  g.textAlign = 'center';
  g.font = 'bold 26px "IBM Plex Mono", monospace';
  g.fillText('DIVERGENCE METER  ·  MODEL FG-204 MK-I', W / 2, 52);
  g.fillStyle = '#9ea6b2';
  g.font = '18px "IBM Plex Mono", monospace';
  g.fillText('ATTRACTOR FIELD SENSOR // IN-14 NIXIE ARRAY // CAL: 1.048596%', W / 2, 92);

  return makeTex(c);
}

/** High-resolution antique silver & enamel skeleton pocket watch chapter ring with Roman numerals (Shot 5B) */
export function createPocketWatchDialTex(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d')!;
  const cx = S / 2;
  const cy = S / 2;
  g.clearRect(0, 0, S, S);

  // Outer antique ivory-enamel chapter ring leaving center open for 3D brass clockwork gears
  g.save();
  g.beginPath();
  g.arc(cx, cy, 488, 0, Math.PI * 2);
  g.arc(cx, cy, 318, 0, Math.PI * 2, true);
  g.fillStyle = '#e5dfd2';
  g.fill('evenodd');

  const rad = g.createRadialGradient(cx, cy, 318, cx, cy, 488);
  rad.addColorStop(0, 'rgba(60, 48, 34, 0.28)');
  rad.addColorStop(0.5, 'rgba(255, 250, 240, 0.0)');
  rad.addColorStop(1, 'rgba(42, 34, 26, 0.36)');
  g.fillStyle = rad;
  g.fill('evenodd');
  g.restore();

  g.strokeStyle = '#9a7438';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(cx, cy, 322, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = '#22252b';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(cx, cy, 472, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, 448, 0, Math.PI * 2);
  g.stroke();

  for (let m = 0; m < 60; m++) {
    const a = (m / 60) * Math.PI * 2 - Math.PI / 2;
    const isFive = m % 5 === 0;
    g.strokeStyle = '#1b1e24';
    g.lineWidth = isFive ? 6 : 2.5;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 448, cy + Math.sin(a) * 448);
    g.lineTo(cx + Math.cos(a) * 472, cy + Math.sin(a) * 472);
    g.stroke();
  }

  const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  g.fillStyle = '#191c22';
  g.font = 'bold 58px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    const rx = cx + Math.cos(a) * 388;
    const ry = cy + Math.sin(a) * 388;
    g.save();
    g.translate(rx, ry);
    g.rotate(a + Math.PI / 2);
    g.fillText(romans[h], 0, 0);
    g.restore();
  }

  return makeTex(c);
}

/** Glowing Japanese green institutional EXIT / 非常口 corridor sign (Radio Kaikan 8F Hallway) */
export function createExitSignTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 192;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#0f8a48';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#e8fff0';
  g.lineWidth = 10;
  g.strokeRect(10, 10, W - 20, H - 20);

  g.fillStyle = '#f2fff6';
  g.fillRect(42, 32, 92, 128);
  g.fillStyle = '#0f8a48';
  g.beginPath();
  g.arc(92, 62, 12, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = '#0f8a48';
  g.beginPath();
  g.moveTo(88, 76);
  g.lineTo(82, 110);
  g.lineTo(62, 138);
  g.moveTo(82, 110);
  g.lineTo(108, 136);
  g.moveTo(85, 86);
  g.lineTo(114, 96);
  g.moveTo(85, 86);
  g.lineTo(64, 98);
  g.stroke();

  g.fillStyle = '#f2fff6';
  g.font = 'bold 58px "Plus Jakarta Sans", sans-serif';
  g.textAlign = 'left';
  g.fillText('非常口', 162, 94);
  g.font = 'bold 34px "IBM Plex Mono", monospace';
  g.fillText('EXIT // 8F STAIRS', 164, 144);

  return makeTex(c);
}

/** Tokyo Subway illuminated platform station sign ("AKIHABARA / 秋葉原") */
export function createSubwaySignTex(): THREE.CanvasTexture {
  const W = 768;
  const H = 220;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#edf1f4';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#18885e';
  g.fillRect(0, 146, W, 38);
  g.fillStyle = '#ffffff';
  g.font = 'bold 22px "IBM Plex Mono", monospace';
  g.textAlign = 'left';
  g.fillText('<< KANDA', 24, 173);
  g.textAlign = 'right';
  g.fillText('OKACHIMACHI >>', W - 24, 173);

  g.fillStyle = '#182028';
  g.textAlign = 'center';
  g.font = 'bold 64px "Plus Jakarta Sans", sans-serif';
  g.fillText('秋葉原', W / 2, 74);
  g.font = 'bold 34px "IBM Plex Mono", monospace';
  g.fillText('AKIHABARA  (H-16)', W / 2, 124);

  return makeTex(c);
}

/** Traditional Japanese wooden Ema votive prayer plaque rack texture for Yanabayashi Shrine */
export function createEmaPlaqueTex(): THREE.CanvasTexture {
  const W = 512;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#3d2c1e';
  g.fillRect(0, 0, W, H);
  for (let r = 0; r < 3; r++) {
    const ry = 36 + r * 116;
    g.fillStyle = '#2a1d13';
    g.fillRect(0, ry - 12, W, 10);
    for (let k = 0; k < 6; k++) {
      const px = 14 + k * 82 + ((r * 7 + k * 3) % 7);
      const py = ry + ((k * 5) % 9);
      g.fillStyle = k % 2 === 0 ? '#dfc08b' : '#d2ae76';
      g.beginPath();
      g.moveTo(px + 34, py);
      g.lineTo(px + 68, py + 16);
      g.lineTo(px + 68, py + 84);
      g.lineTo(px, py + 84);
      g.lineTo(px, py + 16);
      g.closePath();
      g.fill();
      g.strokeStyle = '#6b4c2d';
      g.lineWidth = 2;
      g.stroke();
      g.strokeStyle = '#c43428';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(px + 34, py + 4);
      g.lineTo(px + 34, ry - 8);
      g.stroke();
      g.fillStyle = '#2b2420';
      g.fillRect(px + 46, py + 24, 5, 44);
      g.fillRect(px + 30, py + 28, 4, 38);
      g.fillRect(px + 16, py + 32, 4, 30);
    }
  }
  return makeTex(c);
}

/** Crisp Japanese red-and-white institutional Fire Door warning decal (防火戸 / FIRE DOOR) */
export function createFireDoorSignTex(): THREE.CanvasTexture {
  const W = 256;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#f2f0ea';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#c4221d';
  g.lineWidth = 10;
  g.strokeRect(6, 6, W - 12, H - 12);
  g.fillStyle = '#c4221d';
  g.fillRect(12, 12, W - 24, 56);
  g.fillStyle = '#ffffff';
  g.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
  g.textAlign = 'center';
  g.fillText('防火戸', W / 2, 52);
  g.fillStyle = '#1f232b';
  g.font = 'bold 20px "IBM Plex Mono", monospace';
  g.fillText('FIRE DOOR // KEEP CLEAR', W / 2, 102);

  return makeTex(c);
}

/** Brushed aluminum & dark slate Japanese office room number plaque (e.g., 8F-A / 会議室) */
export function createRoomPlaqueTex(code: string, sub = 'RADIO KAIKAN 8F'): THREE.CanvasTexture {
  const W = 256;
  const H = 140;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#252c36';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#aab4c2';
  g.lineWidth = 8;
  g.strokeRect(5, 5, W - 10, H - 10);
  g.fillStyle = '#4070a8';
  g.fillRect(10, 10, 18, H - 20);
  g.fillStyle = '#eef2f6';
  g.font = 'bold 46px "IBM Plex Mono", monospace';
  g.textAlign = 'left';
  g.fillText(code, 42, 72);
  g.fillStyle = '#9aa8ba';
  g.font = 'bold 17px "IBM Plex Mono", monospace';
  g.fillText(sub, 42, 112);

  return makeTex(c);
}

/** Crisp amber/green LED front destination display for Tokyo Metro & JR Sobu commuter trains */
export function createTrainDestTex(
  jpText = '秋葉原',
  enText = 'AKIHABARA',
  accent = '#ffaa38'
): THREE.CanvasTexture {
  const W = 512;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  g.fillStyle = '#090b0f';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#2b323d';
  g.lineWidth = 6;
  g.strokeRect(4, 4, W - 8, H - 8);

  // Subtle LED dot matrix texture
  g.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 10; y < H - 10; y += 6) {
    for (let x = 10; x < W - 10; x += 6) {
      g.fillRect(x, y, 2, 2);
    }
  }

  g.fillStyle = '#22c55e';
  g.fillRect(20, 24, 118, 80);
  g.fillStyle = '#07140b';
  g.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  g.textAlign = 'center';
  g.fillText('各駅停車', 79, 64);
  g.font = 'bold 16px "IBM Plex Mono", monospace';
  g.fillText('LOCAL', 79, 92);

  g.shadowColor = accent;
  g.shadowBlur = 12;
  g.fillStyle = accent;
  g.font = 'bold 54px "Plus Jakarta Sans", sans-serif';
  g.fillText(jpText, 326, 66);
  g.shadowBlur = 0;
  g.fillStyle = '#ffe5b0';
  g.font = 'bold 22px "IBM Plex Mono", monospace';
  g.fillText(enText, 326, 106);

  return makeTex(c);
}





