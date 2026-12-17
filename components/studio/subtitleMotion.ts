
// Movimiento de subtítulos: UNA sola tabla numérica que consumen el preview
// de Subtitle Studio y la captura de miniatura. Las expresiones FFmpeg de
// Studio.tsx (animExprFF) implementan exactamente estas mismas curvas.
export type SubAnimIn = 'none' | 'pop-bounce' | 'bounce-bottom' | 'bounce-top' | 'bounce-left' | 'bounce-right'
  | 'drop-bounce' | 'shake-in' | 'swing-in' | 'neon-in' | 'from-left' | 'from-right' | 'from-top' | 'from-bottom'
  | 'zoom-in' | 'zoom-out' | 'pop-elastic' | 'pulse-in';
export type SubAnimOut = 'none' | 'pop-down' | 'bounce-out-bottom' | 'bounce-out-top' | 'bounce-out-left'
  | 'bounce-out-right' | 'shake-out' | 'neon-out' | 'to-left' | 'to-right' | 'to-top' | 'to-bottom' | 'zoom-in' | 'zoom-out';
export type SubEmphasis = 'none' | 'typewriter' | 'bounce' | 'float' | 'flicker' | 'rise';

export const SUB_IN_LABELS: Record<SubAnimIn, string> = {
  'none': 'Sin entrada', 'pop-bounce': '💥 Pop con rebote', 'bounce-bottom': '🏀 Rebote desde abajo',
  'bounce-top': '🏀 Rebote desde arriba', 'bounce-left': '🏀 Rebote desde izquierda', 'bounce-right': '🏀 Rebote desde derecha',
  'drop-bounce': '🪨 Caída con pique', 'shake-in': '📳 Sacudida', 'swing-in': '🌊 Vaivén',
  'neon-in': '⚡ Encendido neón', 'from-left': '↩️ Desde izquierda', 'from-right': '↪️ Desde derecha',
  'from-top': '⬇️ Desde arriba', 'from-bottom': '⬆️ Desde abajo', 'zoom-in': '🔍 Zoom creciendo',
  'zoom-out': '🔭 Zoom encogiendo', 'pop-elastic': '🎈 Zoom elástico', 'pulse-in': '💓 Latido',
};
export const SUB_OUT_LABELS: Record<SubAnimOut, string> = {
  'none': 'Sin salida', 'pop-down': '💥 Caída rápida', 'bounce-out-bottom': '🏀 Rebote hacia abajo',
  'bounce-out-top': '🏀 Rebote hacia arriba', 'bounce-out-left': '🏀 Rebote a izquierda', 'bounce-out-right': '🏀 Rebote a derecha',
  'shake-out': '📳 Sacudida final', 'neon-out': '⚡ Apagado neón', 'to-left': '⬅️ Sale a izquierda',
  'to-right': '➡️ Sale a derecha', 'to-top': '⬆️ Sale hacia arriba', 'to-bottom': '⬇️ Sale hacia abajo',
  'zoom-in': '🔍 Crece al salir', 'zoom-out': '🔭 Encoge al salir',
};
export const SUB_EMPH_LABELS: Record<SubEmphasis, string> = {
  'none': 'Sin énfasis', 'typewriter': '⌨️ Máquina de escribir', 'bounce': '↕️ Rebote elástico',
  'float': '〰️ Flotación', 'flicker': '✦ Parpadeo', 'rise': '↑️ Aparición ascendente',
};
export const SUB_IN_KEYS = Object.keys(SUB_IN_LABELS) as SubAnimIn[];
export const SUB_OUT_KEYS = Object.keys(SUB_OUT_LABELS) as SubAnimOut[];
export const SUB_EMPH_KEYS = Object.keys(SUB_EMPH_LABELS) as SubEmphasis[];

const cl = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

export type SubMotionCfg = {
  animIn?: SubAnimIn; animInDur?: number; animOut?: SubAnimOut; animOutDur?: number;
  start: number; end: number;
};
export function subAnimOffsets(a: SubMotionCfg, t: number, refW: number, refH: number) {
  const smooth = (p: number) => p * p * (3 - 2 * p);
  const di = Math.max(0.05, a.animInDur ?? 0.5);
  const doo = Math.max(0.05, a.animOutDur ?? 0.5);
  const pi = cl((t - a.start) / di, 0, 1);
  const po = cl((t - (a.end - doo)) / doo, 0, 1);
  const ei = a.animIn && a.animIn !== 'none' ? smooth(pi) : 1;
  const eo = a.animOut && a.animOut !== 'none' ? smooth(po) : 0;
  const springIn = Math.cos(pi * 7.85398) * (1 - pi) * (1 - pi);
  const dropIn = Math.abs(Math.cos(pi * 7.85398)) * (1 - pi) * (1 - pi);
  const backOut = po * po * (2.6 * po - 1.6);
  let dx = 0, dy = 0, f = 1, alphaMul = 1;
  const vin = 1 - ei;
  if (a.animIn === 'from-left') dx -= refW * vin;
  if (a.animIn === 'from-right') dx += refW * vin;
  if (a.animIn === 'from-top') dy -= refH * vin;
  if (a.animIn === 'from-bottom') dy += refH * vin;
  if (a.animIn === 'bounce-left') dx -= refW * 0.55 * springIn;
  if (a.animIn === 'bounce-right') dx += refW * 0.55 * springIn;
  if (a.animIn === 'bounce-top') dy -= refH * 0.55 * springIn;
  if (a.animIn === 'bounce-bottom') dy += refH * 0.55 * springIn;
  if (a.animIn === 'pop-bounce') { dy += refH * 0.065 * springIn; if (pi < 0.25) alphaMul *= pi / 0.25; }
  if (a.animIn === 'drop-bounce') dy -= refH * 0.48 * dropIn;
  if (a.animIn === 'shake-in' && pi < 1) {
    const damp = (1 - pi) * (1 - pi);
    dx += Math.sin((t - a.start) * 55) * (refW * 0.032) * damp;
    dy += Math.cos((t - a.start) * 42) * (refH * 0.018) * damp;
  }
  if (a.animIn === 'swing-in' && pi < 1) {
    const damp = (1 - pi) * (1 - pi);
    dx += Math.sin(pi * 12.56637) * (refW * 0.12) * damp;
    dy -= refH * 0.18 * (1 - ei);
  }
  if (a.animIn === 'neon-in' && pi < 1) alphaMul *= Math.sin(pi * 37.699) >= 0 ? 1 : 0.15;
  if (a.animIn === 'zoom-in') f *= 0.6 + 0.4 * ei;
  if (a.animIn === 'zoom-out') f *= 1.3 - 0.3 * ei;
  if (a.animIn === 'pop-elastic') f *= 1 - 0.75 * springIn;
  if (a.animIn === 'pulse-in' && pi < 1) f *= 1 + 0.18 * Math.sin(pi * 12.56637) * (1 - pi);
  if (a.animOut === 'to-left') dx -= refW * eo;
  if (a.animOut === 'to-right') dx += refW * eo;
  if (a.animOut === 'to-top') dy -= refH * eo;
  if (a.animOut === 'to-bottom') dy += refH * eo;
  if (a.animOut === 'bounce-out-left') dx -= refW * 0.6 * backOut;
  if (a.animOut === 'bounce-out-right') dx += refW * 0.6 * backOut;
  if (a.animOut === 'bounce-out-top') dy -= refH * 0.6 * backOut;
  if (a.animOut === 'bounce-out-bottom') dy += refH * 0.6 * backOut;
  if (a.animOut === 'pop-down') { dy += refH * 0.08 * backOut; if (po > 0.65) alphaMul *= Math.max(0, (1 - po) / 0.35); }
  if (a.animOut === 'shake-out' && po > 0) {
    const gain = po * po;
    dx += Math.sin((t - a.start) * 55) * (refW * 0.032) * gain;
    dy += Math.cos((t - a.start) * 42) * (refH * 0.018) * gain;
  }
  if (a.animOut === 'neon-out' && po > 0) alphaMul *= Math.sin(po * 37.699) >= 0 ? (1 - po * 0.5) : 0.1;
  if (a.animOut === 'zoom-out') f *= 1 - 0.4 * eo;
  if (a.animOut === 'zoom-in') f *= 1 + 0.3 * eo;
  return { dx, dy, f, alphaMul: cl(alphaMul, 0, 1) };
}
export function subEmphasisOffsets(effect: SubEmphasis | undefined, dur: number | undefined, start: number, t: number, refH: number) {
  const local = Math.max(0, t - start);
  const d = Math.max(0.18, dur ?? 0.8);
  switch (effect) {
    case 'bounce': { const p = cl(local / d, 0, 1); return { dy: -Math.abs(Math.sin(p * Math.PI * 3)) * (refH * 0.018) * (1 - p), alpha: 1 }; }
    case 'float': return { dy: Math.sin(local * 4.2) * (refH * 0.006), alpha: 1 };
    case 'flicker': return { dy: 0, alpha: 0.78 + 0.22 * Math.abs(Math.sin(local * 18)) };
    case 'rise': { const p = cl(local / d, 0, 1); const e = p * p * (3 - 2 * p); return { dy: (1 - e) * (refH * 0.035), alpha: e }; }
    default: return { dy: 0, alpha: 1 };
  }
}
