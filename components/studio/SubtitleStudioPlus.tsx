
'use client';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StudioBrandTitle } from './StudioBrandTitle';
import { SUBTITLE_STUDIO_LOGO } from '@/lib/creator-tool-logos';
import { FONT_STACKS, FONT_GROUPS, fontLabelOf } from './clipediaFonts';
import {
  SUB_IN_KEYS, SUB_OUT_KEYS, SUB_EMPH_KEYS, SUB_IN_LABELS, SUB_OUT_LABELS, SUB_EMPH_LABELS,
  subAnimOffsets, subEmphasisOffsets, type SubAnimIn, type SubAnimOut, type SubEmphasis,
} from './subtitleMotion';

export type SubtitleStudioFont = string;
export type SubtitleStudioMode = 'static' | 'karaoke-color' | 'karaoke-box' | 'single-word';
export type SubtitleStudioEffect = SubEmphasis;
export type SubtitleStudioStyle = {
  font: SubtitleStudioFont; size: number; bold: boolean; color: string; outline?: boolean; shadow?: boolean;
  shadowColor?: string; shadowOpacity?: number; shadowX?: number; shadowY?: number;
  subStyle?: SubtitleStudioMode; highlightColor?: string;
  subtitleEffect?: SubtitleStudioEffect; subtitleEffectDur?: number;
  animIn?: SubAnimIn; animInDur?: number; animOut?: SubAnimOut; animOutDur?: number;
  fadeIn?: number; fadeOut?: number;
};
export type SubtitleStudioTarget = SubtitleStudioStyle & { id: string; text: string };
type Preset = { id: string; name: string; description: string; patch: SubtitleStudioStyle; plus?: boolean };

const BASE: SubtitleStudioStyle = {
  font: 'anton', size: 54, bold: true, color: '#ffffff', outline: true, shadow: true,
  shadowColor: '#000000', shadowOpacity: 0.8, shadowX: 2, shadowY: 3,
  subStyle: 'karaoke-color', highlightColor: '#facc15',
  subtitleEffect: 'none', subtitleEffectDur: 0.8,
  animIn: 'none', animInDur: 0.5, animOut: 'none', animOutDur: 0.5, fadeIn: 0, fadeOut: 0,
};
const P = (id: string, name: string, description: string, patch: Partial<SubtitleStudioStyle>, plus = false): Preset =>
  ({ id, name, description, patch: { ...BASE, ...patch }, plus });

const PRESETS: Preset[] = [
  P('impacto', 'Impacto', 'Golpe de escala y karaoke amarillo.', { font: 'anton', size: 64, highlightColor: '#facc15', animIn: 'pop-bounce', subtitleEffect: 'bounce', animOut: 'pop-down', animOutDur: 0.4 }),
  P('caja-social', 'Caja Social', 'Sube desde abajo, palabra en caja cian.', { font: 'poppins', size: 48, outline: false, subStyle: 'karaoke-box', highlightColor: '#67e8f9', shadowOpacity: 0.55, shadowX: 0, animIn: 'from-bottom', animInDur: 0.45, animOut: 'to-bottom', animOutDur: 0.35 }),
  P('neon-voltio', 'Neón Voltio', 'Enciende como un tubo de neón.', { font: 'unbounded', size: 50, color: '#e0f2fe', highlightColor: '#67e8f9', shadowColor: '#8b5cf6', shadowOpacity: 1, shadowX: 0, shadowY: 0, animIn: 'neon-in', animInDur: 0.7, subtitleEffect: 'flicker', animOut: 'neon-out' }, true),
  P('cine-sereno', 'Cine Sereno', 'Serif que se asienta sin ruido.', { font: 'cormorantgaramond', size: 46, bold: false, outline: false, subStyle: 'static', shadowOpacity: 0.9, shadowX: 1, animIn: 'zoom-out', animInDur: 0.9, fadeOut: 0.4 }),
  P('palabra-pop', 'Palabra Pop', 'Una palabra protagonista, elástica.', { font: 'abrilfatface', size: 58, subStyle: 'single-word', highlightColor: '#c4b5fd', shadowColor: '#7c3aed', shadowOpacity: 0.9, shadowX: 0, animIn: 'pop-elastic', animInDur: 0.6, animOut: 'zoom-out', animOutDur: 0.4 }, true),
  P('gamer-hud', 'Gamer HUD', 'Entra por izquierda, sale por derecha.', { font: 'rajdhani', size: 56, color: '#f8fafc', highlightColor: '#a3e635', shadowColor: '#06b6d4', shadowOpacity: 0.95, shadowX: 0, shadowY: 0, animIn: 'from-left', animInDur: 0.35, animOut: 'to-right', animOutDur: 0.35 }, true),
  P('podcast-claro', 'Podcast Claro', 'Legible, sin movimiento que distraiga.', { font: 'barlow', size: 46, highlightColor: '#fb923c', shadowOpacity: 0.7, shadowX: 1 }),
  P('minimo', 'Mínimo', 'Crece apenas y se queda.', { font: 'outfit', size: 42, bold: false, outline: false, subStyle: 'static', shadowOpacity: 0.85, shadowX: 0, animIn: 'zoom-in', animInDur: 0.6 }),
  P('retro-ochenta', 'Retro Ochenta', 'Vaivén magenta con parpadeo.', { font: 'exo2', size: 54, color: '#f5d0fe', highlightColor: '#22d3ee', shadowColor: '#d946ef', shadowOpacity: 1, shadowX: 0, shadowY: 0, animIn: 'swing-in', animInDur: 0.8, subtitleEffect: 'flicker', animOut: 'neon-out' }, true),
  P('brasa', 'Brasa', 'Cae con pique y rebota encendida.', { font: 'bebasneue', size: 62, color: '#fff7ed', highlightColor: '#fb923c', shadowColor: '#ea580c', shadowOpacity: 1, shadowX: 0, shadowY: 1, animIn: 'drop-bounce', animInDur: 0.7, subtitleEffect: 'bounce', animOut: 'bounce-out-bottom' }, true),
  P('hielo', 'Hielo', 'Caja cian que flota y sube al salir.', { font: 'sora', size: 52, color: '#ecfeff', subStyle: 'karaoke-box', highlightColor: '#67e8f9', shadowColor: '#0891b2', shadowOpacity: 0.95, shadowX: 0, shadowY: 0, animIn: 'zoom-in', subtitleEffect: 'float', animOut: 'to-top', animOutDur: 0.4 }, true),
  P('vineta', 'Viñeta', 'Sacudida de cómic, palabra por palabra.', { font: 'archivoblack', size: 58, color: '#fef08a', subStyle: 'single-word', highlightColor: '#f97316', shadowColor: '#7f1d1d', shadowOpacity: 0.95, shadowX: 3, shadowY: 4, animIn: 'shake-in', animOut: 'shake-out', animOutDur: 0.4 }, true),
  P('terminal', 'Terminal', 'Se escribe sola, como consola.', { font: 'spacemono', size: 44, color: '#bbf7d0', subStyle: 'static', highlightColor: '#4ade80', shadowColor: '#16a34a', shadowOpacity: 1, shadowX: 0, shadowY: 0, subtitleEffect: 'typewriter', subtitleEffectDur: 1.1 }, true),
  P('caramelo', 'Caramelo', 'Pop rosa que flota y cae.', { font: 'nunito', size: 54, color: '#fff1f2', subStyle: 'karaoke-box', highlightColor: '#f9a8d4', shadowColor: '#db2777', shadowOpacity: 0.9, shadowX: 0, animIn: 'pop-bounce', subtitleEffect: 'float', animOut: 'pop-down', animOutDur: 0.4 }, true),
  P('rotulo', 'Rótulo', 'Entra por derecha, sale por izquierda.', { font: 'barlowcondensed', size: 48, outline: false, subStyle: 'karaoke-box', highlightColor: '#dc2626', shadowColor: '#020617', shadowOpacity: 0.95, shadowX: 1, animIn: 'from-right', animInDur: 0.3, animOut: 'to-left', animOutDur: 0.3 }, true),
  P('editorial', 'Editorial', 'Serif de documental, sin adornos.', { font: 'playfairdisplay', size: 46, bold: false, outline: false, subStyle: 'static', color: '#fff7ed', highlightColor: '#fbbf24', shadowOpacity: 0.9, shadowX: 0, fadeOut: 0.35 }, true),
  P('manuscrito', 'Manuscrito', 'Caligrafía que respira flotando.', { font: 'greatvibes', size: 62, bold: false, outline: false, subStyle: 'static', color: '#fff1f2', shadowOpacity: 0.6, shadowX: 0, animIn: 'zoom-out', animInDur: 0.8, subtitleEffect: 'float' }),
  P('maquina', 'Máquina', 'Papel antiguo, letra por letra.', { font: 'specialelite', size: 48, subStyle: 'static', color: '#fef9c3', outline: false, shadowColor: '#78350f', shadowOpacity: 0.8, shadowX: 2, subtitleEffect: 'typewriter', subtitleEffectDur: 1.2 }),
  P('titular', 'Titular', 'Baja desde arriba como un zócalo.', { font: 'leaguespartan', size: 56, highlightColor: '#fbbf24', animIn: 'from-top', animInDur: 0.4, animOut: 'to-bottom', animOutDur: 0.35 }),
  P('pulso', 'Pulso', 'Late al entrar y se aleja al salir.', { font: 'montserrat', size: 52, highlightColor: '#f472b6', shadowColor: '#db2777', shadowOpacity: 0.85, shadowX: 0, shadowY: 0, animIn: 'pulse-in', animInDur: 0.9, animOut: 'zoom-out', animOutDur: 0.45 }, true),
  P('sismo', 'Sismo', 'Temblor de entrada y de salida.', { font: 'oswald', size: 54, highlightColor: '#f87171', shadowColor: '#b91c1c', shadowOpacity: 0.9, animIn: 'shake-in', animInDur: 0.6, subtitleEffect: 'bounce', animOut: 'shake-out' }, true),
  P('cristal', 'Cristal', 'Crece al entrar y al salir.', { font: 'inter', size: 44, subStyle: 'karaoke-box', highlightColor: '#38bdf8', outline: false, shadowOpacity: 0.6, shadowX: 0, animIn: 'zoom-in', animOut: 'zoom-in', animOutDur: 0.4 }),
  P('poster', 'Póster', 'Slab que cae y rebota hacia arriba.', { font: 'alfaslabone', size: 58, subStyle: 'single-word', highlightColor: '#f59e0b', shadowColor: '#78350f', shadowOpacity: 0.9, shadowX: 2, animIn: 'drop-bounce', animInDur: 0.7, animOut: 'bounce-out-top' }, true),
  P('susurro', 'Susurro', 'Apenas flota, para lectura larga.', { font: 'librebaskerville', size: 42, bold: false, outline: false, subStyle: 'static', shadowOpacity: 0.7, shadowX: 0, subtitleEffect: 'float' }),
];

function outlineShadows(on?: boolean, px = 2): string[] {
  if (!on) return [];
  const d = Math.max(1, Math.round(px / 2));
  return [px + 'px 0 0 #000', '-' + px + 'px 0 0 #000', '0 ' + px + 'px 0 #000', '0 -' + px + 'px 0 #000',
    d + 'px ' + d + 'px 0 #000', '-' + d + 'px -' + d + 'px 0 #000', d + 'px -' + d + 'px 0 #000', '-' + d + 'px ' + d + 'px 0 #000'];
}
function shadowCss(s: SubtitleStudioStyle): string {
  const parts = outlineShadows(s.outline);
  if (s.shadow) {
    const c = s.shadowColor || '#000000';
    const o = Math.min(1, Math.max(0.05, s.shadowOpacity ?? 0.8));
    const x = s.shadowX ?? 2, y = s.shadowY ?? 3;
    const rgba = (a: number) => {
      const h = c.replace('#', '');
      const v = h.length === 3 ? h.split('').map((k) => k + k).join('') : h;
      const n = parseInt(v, 16) || 0;
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
    };
    parts.push(x + 'px ' + y + 'px 2px ' + rgba(o * 0.42), x + 'px ' + y + 'px 5px ' + rgba(o * 0.34),
      x + 'px ' + y + 'px 9px ' + rgba(o * 0.26), x + 'px ' + y + 'px 14px ' + rgba(o * 0.19),
      x + 'px ' + y + 'px 20px ' + rgba(o * 0.13), x + 'px ' + y + 'px 28px ' + rgba(o * 0.08));
  } else parts.push('0 2px 10px rgba(0,0,0,0.85)');
  return parts.join(', ');
}

const CSS = `.ss-scroll{scrollbar-width:thin;scrollbar-color:#a855f7 #0b1020;overscroll-behavior:contain;scrollbar-gutter:stable}
.ss-scroll::-webkit-scrollbar{width:10px;height:10px}
.ss-scroll::-webkit-scrollbar-track{background:#0b1020;border-radius:99px;border:1px solid rgba(148,163,184,.10)}
.ss-scroll::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#22d3ee,#a855f7,#f472b6);border-radius:99px;border:2px solid #0b1020}
.ss-scroll::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,#67e8f9,#c4b5fd,#f9a8d4)}
.ss-range{-webkit-appearance:none;appearance:none;height:6px;border-radius:99px;background:linear-gradient(90deg,#1e1b4b,#3b1d5e);outline:none;cursor:pointer}
.ss-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:50%;background:linear-gradient(135deg,#22d3ee,#f472b6);border:2px solid #05070f;box-shadow:0 0 10px rgba(168,85,247,.65);cursor:grab}
.ss-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:linear-gradient(135deg,#22d3ee,#f472b6);border:2px solid #05070f}
.ss-color{-webkit-appearance:none;appearance:none;border:none;padding:0;background:transparent;cursor:pointer}
.ss-color::-webkit-color-swatch-wrapper{padding:0}
.ss-color::-webkit-color-swatch{border:2px solid rgba(255,255,255,.16);border-radius:8px}
.ss-color::-moz-color-swatch{border:2px solid rgba(255,255,255,.16);border-radius:8px}
.ss-art-text{transition:transform .28s cubic-bezier(.2,1.3,.4,1)}
.ss-card:hover .ss-art-text{transform:scale(1.09)}
@media (pointer:coarse){.ss-input{font-size:16px!important}.ss-range::-webkit-slider-thumb{width:20px;height:20px}}`;

function useIsMobile() {
  const [m, setM] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 1024 : false));
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const fn = () => setM(mq.matches);
    fn();
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return m;
}
function IcoStar({ className = 'h-4 w-4' }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8L12 3Z" /></svg>;
}
function IcoSliders({ className = 'h-4 w-4' }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M4 6h8M16 6h4M4 12h2M10 12h10M4 18h7M15 18h5" /><circle cx="14" cy="6" r="2" /><circle cx="8" cy="12" r="2" /><circle cx="13" cy="18" r="2" /></svg>;
}
function Row({ label, value, children }: { label: string; value?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <span className="truncate">{label}</span>
        {value !== undefined && <span className="shrink-0 rounded-md bg-violet-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-200">{value}</span>}
      </span>
      {children}
    </label>
  );
}
function Slide({ label, value, min, max, step = 1, onChange, fmt }: { label: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void; fmt?: (n: number) => string }) {
  return <Row label={label} value={fmt ? fmt(value) : String(value)}><input type="range" className="ss-range w-full" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} /></Row>;
}
function Sel({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <Row label={label}>
      <div className="relative">
        <select value={value} onChange={(e) => onChange(e.target.value)} className="ss-input w-full appearance-none rounded-xl border border-slate-700/70 bg-[#0d1428] py-2.5 pl-3 pr-9 text-[12px] text-white outline-none transition focus:border-fuchsia-400/70">{children}</select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">▾</span>
      </div>
    </Row>
  );
}
function IconToggle({ on, onClick, title, children }: { on: boolean; onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button type="button" title={title} aria-pressed={on} onClick={onClick}
      className={'flex h-10 min-w-0 flex-1 items-center justify-center rounded-xl border text-[13px] font-black transition ' + (on ? 'border-cyan-400/70 bg-cyan-400/15 text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,.25)]' : 'border-slate-700/60 bg-[#0d1428] text-slate-400 hover:border-slate-500 hover:text-slate-200')}>
      {children}
    </button>
  );
}
function Swatch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="min-w-0 flex-1">
      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</span>
      <div className="flex items-center gap-2 rounded-xl border border-slate-700/70 bg-[#0d1428] p-1.5">
        <input type="color" className="ss-color h-8 w-10 shrink-0" value={value} onChange={(e) => onChange(e.target.value)} />
        <span className="min-w-0 truncate font-mono text-[10px] uppercase text-slate-300">{value}</span>
      </div>
    </div>
  );
}
function PresetArt({ id }: { id: string }) {
  const bg = (g: string, extra?: React.ReactNode) => (<><span className="absolute inset-0" style={{ background: g }} />{extra}</>);
  switch (id) {
    case 'retro-ochenta': return bg('linear-gradient(180deg,#2b0b3f,#5b1160 45%,#12061f)',
      <span className="absolute inset-x-0 bottom-0 h-1/2" style={{ backgroundImage: 'linear-gradient(rgba(34,211,238,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(217,70,239,.45) 1px,transparent 1px)', backgroundSize: '14px 9px', transform: 'perspective(60px) rotateX(52deg)', transformOrigin: 'bottom' }} />);
    case 'brasa': return bg('radial-gradient(ellipse at 50% 120%,#7c2d12,#1c0a05 70%)',
      <>{[12, 34, 58, 76, 88].map((l, i) => <span key={i} className="absolute rounded-full" style={{ left: l + '%', bottom: (6 + i * 7) + '%', width: 3, height: 3, background: i % 2 ? '#fb923c' : '#fbbf24', boxShadow: '0 0 6px #ea580c' }} />)}</>);
    case 'hielo': return bg('linear-gradient(140deg,#0e7490,#67e8f9 45%,#0c4a6e)',
      <span className="absolute inset-0 opacity-60" style={{ backgroundImage: 'repeating-linear-gradient(58deg,rgba(255,255,255,.35) 0 2px,transparent 2px 9px)' }} />);
    case 'vineta': return bg('radial-gradient(circle,#fef9c3,#fde68a 55%,#f59e0b)',
      <span className="absolute inset-0 opacity-40" style={{ backgroundImage: 'repeating-conic-gradient(from 0deg at 50% 50%,#78350f 0deg 3deg,transparent 3deg 12deg)' }} />);
    case 'terminal': return bg('linear-gradient(180deg,#031a0c,#052e16)',
      <span className="absolute inset-0 opacity-50" style={{ backgroundImage: 'repeating-linear-gradient(180deg,rgba(74,222,128,.3) 0 1px,transparent 1px 4px)' }} />);
    case 'neon-voltio': return bg('radial-gradient(ellipse at 50% 60%,#3b0764,#0b0618 75%)',
      <span className="absolute inset-x-3 top-1/2 h-px" style={{ background: '#22d3ee', boxShadow: '0 0 10px #22d3ee' }} />);
    case 'gamer-hud': return bg('linear-gradient(160deg,#0b1220,#1e1b4b)',
      <><span className="absolute left-1.5 top-1.5 h-3 w-3 border-l-2 border-t-2" style={{ borderColor: '#a3e635' }} /><span className="absolute bottom-1.5 right-1.5 h-3 w-3 border-b-2 border-r-2" style={{ borderColor: '#f472b6' }} /></>);
    case 'caramelo': return bg('linear-gradient(150deg,#831843,#f9a8d4 120%)');
    case 'rotulo': return bg('linear-gradient(180deg,#0f172a,#1e293b)', <span className="absolute inset-x-0 bottom-0 h-2.5" style={{ background: '#dc2626' }} />);
    case 'cine-sereno': case 'editorial': return bg('linear-gradient(180deg,#1c1917,#0c0a09)',
      <><span className="absolute inset-x-0 top-0 h-1.5 bg-black" /><span className="absolute inset-x-0 bottom-0 h-1.5 bg-black" /></>);
    case 'maquina': return bg('linear-gradient(180deg,#d6d3d1,#a8a29e)',
      <span className="absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-linear-gradient(180deg,#78350f 0 1px,transparent 1px 6px)' }} />);
    case 'sismo': return bg('linear-gradient(180deg,#450a0a,#1c0505)');
    case 'pulso': return bg('radial-gradient(circle,#831843,#12061a 75%)');
    case 'cristal': return bg('linear-gradient(140deg,#0c4a6e,#38bdf8 130%)');
    case 'poster': return bg('linear-gradient(180deg,#78350f,#1c1207)');
    case 'manuscrito': return bg('radial-gradient(ellipse at 50% 60%,#9d174d,#1a0713 80%)');
    case 'titular': return bg('linear-gradient(180deg,#111827,#0b1020)', <span className="absolute inset-x-0 top-0 h-2" style={{ background: '#fbbf24' }} />);
    case 'palabra-pop': return bg('radial-gradient(circle,#6d28d9,#1e1b4b 75%)');
    case 'impacto': return bg('radial-gradient(ellipse at 50% 40%,#3f3f46,#0a0a0a 80%)');
    default: return bg('linear-gradient(160deg,#1e293b,#0b1020)');
  }
}

export function SubtitleStudioModal({ isPlus, selectedSubtitle, previewVideoUrl, previewVideoTime, onClose, onApply }: {
  isPlus: boolean;
  selectedSubtitle: SubtitleStudioTarget | null;
  previewVideoUrl?: string;
  previewVideoTime?: number;
  onClose: () => void;
  onApply: (scope: 'clip' | 'track', style: SubtitleStudioStyle) => void;
}) {
  const mobile = useIsMobile();
  const [style, setStyle] = useState<SubtitleStudioStyle>(() => (selectedSubtitle ? { ...BASE, ...selectedSubtitle } : { ...PRESETS[0].patch }));
  const [activeId, setActiveId] = useState(selectedSubtitle ? 'current' : PRESETS[0].id);
  const [sample, setSample] = useState(selectedSubtitle?.text || 'Tu texto aquí');
  const [dur, setDur] = useState(3);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [loop, setLoop] = useState(true);
  const [mtab, setMtab] = useState<'estilos' | 'personalizar'>('estilos');
  const [customName, setCustomName] = useState('Mi estilo');
  const [saved, setSaved] = useState(false);
  const [stageH, setStageH] = useState(236);
  const [custom, setCustom] = useState<Preset[]>(() => {
    try { return JSON.parse(localStorage.getItem('clipedia-subtitle-studio-presets') || '[]'); } catch { return []; }
  });

  const tRef = useRef(0); const playRef = useRef(true); const loopRef = useRef(true); const durRef = useRef(3);
  const rafRef = useRef(0); const lastRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<0 | 1 | 2>(0);

  useEffect(() => { playRef.current = playing; }, [playing]);
  useEffect(() => { loopRef.current = loop; }, [loop]);
  useEffect(() => { durRef.current = dur; }, [dur]);

  const up = useCallback((patch: Partial<SubtitleStudioStyle>) => { setStyle((s) => ({ ...s, ...patch })); setActiveId('custom'); }, []);
  const restart = useCallback(() => { tRef.current = 0; setT(0); setPlaying(true); }, []);
  const seekTo = useCallback((v: number) => { const c = Math.max(0, Math.min(durRef.current, v)); tRef.current = c; setT(c); }, []);

  useEffect(() => {
    if (document.getElementById('ss-style')) return;
    const el = document.createElement('style'); el.id = 'ss-style'; el.textContent = CSS; document.head.appendChild(el);
  }, []);
  // El escenario desktop es flexible: medimos su alto real para que la muestra
  // y el movimiento escalen con el cuadro en vez de quedar en un tamaño fijo.
  useEffect(() => {
    const el = stageBoxRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.contentRect.height ?? 0;
      if (h > 0) setStageH(h);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [mobile, isPlus]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape') onClose();
      if (e.code === 'Space') { e.preventDefault(); setPlaying((p) => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !previewVideoUrl) return;
    const seek = () => { try { el.currentTime = Math.max(0, previewVideoTime || 0); } catch {} el.play().catch(() => {}); };
    if (el.readyState >= 1) seek(); else el.addEventListener('loadedmetadata', seek, { once: true });
    return () => el.removeEventListener('loadedmetadata', seek);
  }, [previewVideoUrl, previewVideoTime, mobile]);
  useEffect(() => {
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastRef.current) / 1000);
      lastRef.current = now;
      if (playRef.current) {
        tRef.current += dt;
        if (tRef.current >= durRef.current) {
          if (loopRef.current) tRef.current %= durRef.current;
          else { tRef.current = durRef.current; playRef.current = false; setPlaying(false); }
        }
        setT(tRef.current);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const REF_W = 1920, REF_H = 1080;
  const words = useMemo(() => sample.trim().split(/\s+/).filter(Boolean), [sample]);
  const inD = Math.max(0.05, style.animInDur ?? 0.5);
  const outD = Math.max(0.05, style.animOutDur ?? 0.5);
  const holdS = Math.min(inD, dur);
  const holdE = Math.max(holdS, dur - outD);
  const an = subAnimOffsets({ animIn: style.animIn, animInDur: inD, animOut: style.animOut, animOutDur: outD, start: 0, end: dur }, t, REF_W, REF_H);
  const em = subEmphasisOffsets(style.subtitleEffect, style.subtitleEffectDur, 0, t, REF_H);
  let alpha = an.alphaMul * em.alpha;
  if ((style.fadeIn ?? 0) > 0 && t < (style.fadeIn ?? 0)) alpha *= t / (style.fadeIn ?? 1);
  if ((style.fadeOut ?? 0) > 0 && t > dur - (style.fadeOut ?? 0)) alpha *= Math.max(0, (dur - t) / (style.fadeOut ?? 1));
  const K = stageH / REF_H;
  const mode = style.subStyle || 'static';
  const span = Math.max(0.001, holdE - holdS);
  const activeIdx = mode === 'static' || !words.length ? -1 : Math.min(words.length - 1, Math.max(0, Math.floor(((t - holdS) / span) * words.length)));
  const twP = style.subtitleEffect === 'typewriter' ? Math.min(1, t / Math.max(0.1, style.subtitleEffectDur ?? 0.8)) : 1;
  const shown = mode === 'static' && style.subtitleEffect === 'typewriter' ? sample.slice(0, Math.max(1, Math.ceil(twP * sample.length))) : sample;
  const shadow = shadowCss(style);
  const hi = style.highlightColor || '#facc15';
  const fontPx = Math.max(17, Math.min(140, style.size * stageH / 480));
  const pct = (v: number) => (v / dur) * 100;
  const all = [...PRESETS, ...custom];

  const apply = (scope: 'clip' | 'track') => { onApply(scope, style); onClose(); };
  const savePreset = () => {
    const name = customName.trim() || 'Mi estilo ' + (custom.length + 1);
    const p: Preset = { id: 'custom-' + Date.now(), name, description: 'Estilo personalizado', patch: { ...style } };
    const next = [...custom, p];
    setCustom(next); setActiveId(p.id); setSaved(true);
    try { localStorage.setItem('clipedia-subtitle-studio-presets', JSON.stringify(next)); } catch {}
  };
  const randomize = () => {
    const r = Math.random;
    const pool = PRESETS.filter((p) => !p.plus || isPlus);
    const base = pool[Math.floor(r() * pool.length)].patch;
    setStyle({ ...base,
      animIn: SUB_IN_KEYS[Math.floor(r() * SUB_IN_KEYS.length)],
      animOut: SUB_OUT_KEYS[Math.floor(r() * SUB_OUT_KEYS.length)],
      subtitleEffect: SUB_EMPH_KEYS[Math.floor(r() * SUB_EMPH_KEYS.length)],
      highlightColor: ['#facc15', '#67e8f9', '#a3e635', '#f472b6', '#fb923c', '#c4b5fd'][Math.floor(r() * 6)] });
    setActiveId('custom'); restart();
  };
  const resetStyle = () => {
    setStyle(selectedSubtitle ? { ...BASE, ...selectedSubtitle } : { ...PRESETS[0].patch });
    setActiveId(selectedSubtitle ? 'current' : PRESETS[0].id);
    restart();
  };
  const phaseMove = (e: React.PointerEvent) => {
    const box = phaseRef.current;
    if (!box || !dragRef.current) return;
    const r = box.getBoundingClientRect();
    const at = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width))) * dur;
    if (dragRef.current === 1) up({ animInDur: Math.max(0.1, Math.min(at, dur - outD - 0.2)) });
    else up({ animOutDur: Math.max(0.1, Math.min(dur - at, dur - inD - 0.2)) });
  };
  const scrubAt = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    seekTo(((e.clientX - r.left) / Math.max(1, r.width)) * dur);
  };

  const liveText = (
    <div className="relative z-10 max-w-[94%] text-center" style={{ transform: 'translate(' + (an.dx * K).toFixed(2) + 'px,' + ((an.dy + em.dy) * K).toFixed(2) + 'px) scale(' + an.f.toFixed(4) + ')', opacity: Math.max(0, Math.min(1, alpha)) }}>
      {mode === 'single-word' && words.length ? (
        <p className="whitespace-nowrap" style={{ fontFamily: FONT_STACKS[style.font] || 'Arial', fontSize: fontPx * 1.28, fontWeight: 900, color: hi, textShadow: shadow }}>{words[activeIdx >= 0 ? activeIdx : 0]}</p>
      ) : mode === 'static' || !words.length ? (
        <p className="whitespace-pre-wrap" style={{ fontFamily: FONT_STACKS[style.font] || 'Arial', fontSize: fontPx, fontWeight: style.bold ? 800 : 400, color: style.color, textShadow: shadow }}>{shown}</p>
      ) : (
        <p className="flex flex-wrap items-center justify-center gap-[0.26em]" style={{ fontFamily: FONT_STACKS[style.font] || 'Arial', fontSize: fontPx, fontWeight: style.bold ? 800 : 400 }}>
          {words.map((w, i) => {
            const act = i === activeIdx;
            return <span key={i} style={mode === 'karaoke-box'
              ? { color: act ? '#0f1419' : style.color, background: act ? hi : 'transparent', padding: act ? '0.04em 0.22em' : '0', borderRadius: '0.2em', textShadow: act ? 'none' : shadow, transform: act ? 'scale(1.08)' : 'scale(1)', display: 'inline-block' }
              : { color: act ? hi : style.color, textShadow: shadow, transform: act ? 'scale(1.12)' : 'scale(1)', display: 'inline-block' }}>{w}</span>;
          })}
        </p>
      )}
    </div>
  );

  const stageInner = (
    <>
      {previewVideoUrl
        ? <video ref={videoRef} src={previewVideoUrl} muted playsInline loop className="absolute inset-0 h-full w-full object-cover opacity-70" />
        : <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)', backgroundSize: '32px 32px' }} />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25" />
      {liveText}
    </>
  );

  const scrubBar = (
    <div className="relative h-7 min-w-0 flex-1 cursor-pointer" style={{ touchAction: 'none' }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); scrubAt(e); }}
      onPointerMove={(e) => { if (e.buttons === 1) scrubAt(e); }}>
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/20">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500" style={{ width: pct(t) + '%' }} />
      </div>
      <div className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-[#070b16] bg-white shadow-[0_0_10px_rgba(217,70,239,.8)]" style={{ left: 'calc(' + pct(t) + '% - 8px)' }} />
    </div>
  );

  const phaseBar = (
    <div className="shrink-0">
      <div className="mb-1 flex justify-between font-mono text-[9px] text-slate-500">
        <span>0.0s</span><span>{holdS.toFixed(1)}s</span><span>{holdE.toFixed(1)}s</span><span>{dur.toFixed(1)}s</span>
      </div>
      <div ref={phaseRef} className="relative h-9 select-none overflow-hidden rounded-xl border border-slate-700/60 bg-[#0b1020]" style={{ touchAction: 'none' }}
        onPointerMove={phaseMove} onPointerUp={() => { dragRef.current = 0; }} onPointerCancel={() => { dragRef.current = 0; }}>
        <div className="absolute inset-y-0 left-0 flex items-center justify-center overflow-hidden" style={{ width: pct(holdS) + '%', background: 'linear-gradient(90deg,#0891b2,#22d3ee)' }}>
          <span className="truncate px-1 text-[9px] font-black text-[#04212b]">Entrada {inD.toFixed(1)}s</span>
        </div>
        <div className="absolute inset-y-0 flex items-center justify-center overflow-hidden" style={{ left: pct(holdS) + '%', width: pct(holdE - holdS) + '%', background: 'linear-gradient(90deg,#7c3aed,#a855f7)' }}>
          <span className="truncate px-1 text-[9px] font-black text-[#170a2b]">Sostén {Math.max(0, holdE - holdS).toFixed(1)}s</span>
        </div>
        <div className="absolute inset-y-0 right-0 flex items-center justify-center overflow-hidden" style={{ width: pct(dur - holdE) + '%', background: 'linear-gradient(90deg,#f472b6,#fb7185)' }}>
          <span className="truncate px-1 text-[9px] font-black text-[#2b0713]">Salida {outD.toFixed(1)}s</span>
        </div>
        {[1, 2].map((h) => (
          <div key={h} role="separator" aria-label={h === 1 ? 'Fin de la entrada' : 'Inicio de la salida'}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); dragRef.current = h as 1 | 2; setPlaying(false); }}
            className="absolute inset-y-0 z-10 flex w-5 -translate-x-1/2 cursor-ew-resize items-center justify-center"
            style={{ left: pct(h === 1 ? holdS : holdE) + '%' }}>
            <span className="h-full w-[3px] rounded-full bg-white/90 shadow-[0_0_8px_rgba(255,255,255,.6)]" />
          </div>
        ))}
        <div className="pointer-events-none absolute inset-y-0 z-20 w-px bg-white" style={{ left: pct(t) + '%' }} />
      </div>
    </div>
  );

  const sampleCard = (
    <div className="shrink-0 rounded-xl border border-slate-700/60 bg-[#0a1020]/70 p-2.5">
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-[9px] font-bold uppercase tracking-wider text-slate-500">Muestra</span>
        <input value={sample} onChange={(e) => setSample(e.target.value)} aria-label="Texto de muestra" placeholder="Escribí una línea real…"
          className="ss-input min-w-0 flex-1 rounded-lg border border-slate-700/70 bg-[#0d1428] px-2.5 py-2 text-[12px] text-white outline-none transition focus:border-fuchsia-400/70" />
        <button type="button" disabled={!selectedSubtitle} title="Usar el texto del subtítulo seleccionado"
          onClick={() => { if (selectedSubtitle?.text) { setSample(selectedSubtitle.text); restart(); } }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-400/40 bg-violet-500/10 text-violet-200 transition hover:bg-violet-500/25 disabled:opacity-35">✦</button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Duración del preview</span>
        <div className="flex items-center gap-1.5">
          <button onClick={() => { const n = Math.max(1, +(dur - 0.5).toFixed(1)); setDur(n); if (tRef.current > n) seekTo(0); }} className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-[#0d1428] text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">−</button>
          <span className="w-12 text-center font-mono text-[12px] font-black text-cyan-300">{dur.toFixed(1)}s</span>
          <button onClick={() => setDur(Math.min(8, +(dur + 0.5).toFixed(1)))} className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-[#0d1428] text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">+</button>
        </div>
      </div>
    </div>
  );

  const personalizar = (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-200">Personalizar</h3>
        <div className="flex gap-1">
          <button onClick={randomize} title="Variación aleatoria" className="rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-fuchsia-200 transition hover:border-fuchsia-400">🎲</button>
          <button onClick={resetStyle} title="Restaurar" className="rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-cyan-200 transition hover:border-cyan-400">⟲</button>
        </div>
      </div>
      <Sel label="Tipografía" value={style.font} onChange={(v) => up({ font: v })}>
        {!FONT_GROUPS.some((g) => g.keys.includes(style.font)) && <option value={style.font}>{fontLabelOf(style.font)} (heredada)</option>}
        {FONT_GROUPS.map((g) => <optgroup key={g.id} label={g.label}>{g.keys.map((k) => <option key={k} value={k}>{fontLabelOf(k)}</option>)}</optgroup>)}
      </Sel>
      <Slide label="Tamaño" value={style.size} min={24} max={110} onChange={(n) => up({ size: n })} fmt={(n) => n + 'px'} />
      <div className="flex gap-1.5">
        <IconToggle on={!!style.bold} onClick={() => up({ bold: !style.bold })} title="Negrita">B</IconToggle>
        <IconToggle on={!!style.outline} onClick={() => up({ outline: !style.outline })} title="Contorno">O</IconToggle>
        <IconToggle on={!!style.shadow} onClick={() => up({ shadow: !style.shadow })} title="Sombra / brillo">✦</IconToggle>
        <IconToggle on={mode === 'karaoke-box'} onClick={() => up({ subStyle: mode === 'karaoke-box' ? 'karaoke-color' : 'karaoke-box' })} title="Karaoke con caja">▭</IconToggle>
        <IconToggle on={mode === 'single-word'} onClick={() => up({ subStyle: mode === 'single-word' ? 'karaoke-color' : 'single-word' })} title="Una palabra a la vez">◉</IconToggle>
      </div>
      <div className="flex gap-2">
        <Swatch label="Texto" value={style.color} onChange={(v) => up({ color: v })} />
        <Swatch label="Resaltado" value={hi} onChange={(v) => up({ highlightColor: v })} />
      </div>
      <Sel label="Modo de subtítulo" value={mode} onChange={(v) => up({ subStyle: v as SubtitleStudioMode })}>
        <option value="static">Texto estático</option>
        <option value="karaoke-color">Karaoke con color</option>
        <option value="karaoke-box">Karaoke con caja</option>
        <option value="single-word">Una palabra a la vez</option>
      </Sel>
      <div className="flex items-center gap-2 pt-1">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-violet-500/40 to-transparent" />
        <span className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">Animación</span>
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-violet-500/40 to-transparent" />
      </div>
      <div className="space-y-2 rounded-2xl border border-cyan-500/25 bg-cyan-500/[0.05] p-2.5">
        <Sel label="Entrada" value={style.animIn || 'none'} onChange={(v) => { up({ animIn: v as SubAnimIn }); restart(); }}>
          {SUB_IN_KEYS.map((k) => <option key={k} value={k}>{SUB_IN_LABELS[k]}</option>)}
        </Sel>
        <Slide label="Duración" value={inD} min={0.1} max={2} step={0.1} onChange={(n) => up({ animInDur: n })} fmt={(n) => n.toFixed(1) + 's'} />
      </div>
      <div className="space-y-2 rounded-2xl border border-violet-500/25 bg-violet-500/[0.05] p-2.5">
        <Sel label="Énfasis" value={style.subtitleEffect || 'none'} onChange={(v) => { up({ subtitleEffect: v as SubEmphasis, ...(v === 'typewriter' ? { subStyle: 'static' as SubtitleStudioMode } : {}) }); restart(); }}>
          {SUB_EMPH_KEYS.map((k) => <option key={k} value={k}>{SUB_EMPH_LABELS[k]}</option>)}
        </Sel>
        <Slide label="Duración" value={style.subtitleEffectDur ?? 0.8} min={0.3} max={2.5} step={0.1} onChange={(n) => up({ subtitleEffectDur: n })} fmt={(n) => n.toFixed(1) + 's'} />
      </div>
      <div className="space-y-2 rounded-2xl border border-fuchsia-500/25 bg-fuchsia-500/[0.05] p-2.5">
        <Sel label="Salida" value={style.animOut || 'none'} onChange={(v) => { up({ animOut: v as SubAnimOut }); restart(); }}>
          {SUB_OUT_KEYS.map((k) => <option key={k} value={k}>{SUB_OUT_LABELS[k]}</option>)}
        </Sel>
        <Slide label="Duración" value={outD} min={0.1} max={2} step={0.1} onChange={(n) => up({ animOutDur: n })} fmt={(n) => n.toFixed(1) + 's'} />
      </div>
      {style.shadow && (
        <div className="space-y-2 rounded-2xl border border-slate-600/30 bg-slate-400/[0.05] p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-300">Sombra / brillo</span>
            <button onClick={() => up({ shadowX: 0, shadowY: 0 })} className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 text-[9px] font-bold text-cyan-200 transition hover:bg-cyan-500/25">Glow</button>
          </div>
          <Swatch label="Color" value={style.shadowColor || '#000000'} onChange={(v) => up({ shadowColor: v })} />
          <Slide label="Intensidad" value={style.shadowOpacity ?? 0.8} min={0.1} max={1} step={0.05} onChange={(n) => up({ shadowOpacity: n })} fmt={(n) => Math.round(n * 100) + '%'} />
          <div className="grid grid-cols-2 gap-2">
            <Slide label="Pos X" value={style.shadowX ?? 2} min={-25} max={25} onChange={(n) => up({ shadowX: n })} fmt={(n) => n + 'px'} />
            <Slide label="Pos Y" value={style.shadowY ?? 3} min={-25} max={25} onChange={(n) => up({ shadowY: n })} fmt={(n) => n + 'px'} />
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Slide label="Fade in" value={style.fadeIn ?? 0} min={0} max={1.5} step={0.1} onChange={(n) => up({ fadeIn: n })} fmt={(n) => n.toFixed(1) + 's'} />
        <Slide label="Fade out" value={style.fadeOut ?? 0} min={0} max={1.5} step={0.1} onChange={(n) => up({ fadeOut: n })} fmt={(n) => n.toFixed(1) + 's'} />
      </div>
    </div>
  );

  const presetGrid = (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
      {all.map((p) => {
        const locked = !!p.plus && !isPlus;
        const act = activeId === p.id;
        return (
          <button key={p.id} disabled={locked} onClick={() => { setActiveId(p.id); setStyle({ ...p.patch }); restart(); }}
            className={'ss-card overflow-hidden rounded-2xl border text-left transition ' + (act ? 'border-fuchsia-400 shadow-[0_0_18px_rgba(217,70,239,.3)]' : 'border-slate-700/60 hover:border-violet-400/70') + (locked ? ' cursor-not-allowed opacity-45' : '')}>
            <span className="relative block h-14 overflow-hidden">
              <PresetArt id={p.id} />
              <span className="absolute inset-0 flex items-center justify-center px-1">
                <span className="ss-art-text truncate" style={{ fontFamily: FONT_STACKS[p.patch.font] || 'Arial', color: p.patch.color, fontWeight: p.patch.bold ? 900 : 400, fontSize: 17, textShadow: shadowCss(p.patch) }}>{p.name.toUpperCase()}</span>
              </span>
              {p.plus && <span className="absolute right-1 top-1 rounded bg-violet-500/85 px-1 py-0.5 text-[7px] font-black text-white">PLUS</span>}
            </span>
            <span className="block bg-[#0b1226] px-2 py-2">
              <span className="block truncate text-[11px] font-bold text-white">{p.name}</span>
              <span className="mt-0.5 block truncate text-[9px] text-slate-500">{p.description}</span>
              <span className="mt-1.5 flex gap-1 text-[8px] font-black">
                <span className={'rounded px-1 ' + ((p.patch.animIn || 'none') === 'none' ? 'bg-slate-700/50 text-slate-500' : 'bg-cyan-500/20 text-cyan-300')}>IN</span>
                <span className={'rounded px-1 ' + ((p.patch.subtitleEffect || 'none') === 'none' ? 'bg-slate-700/50 text-slate-500' : 'bg-violet-500/20 text-violet-300')}>FX</span>
                <span className={'rounded px-1 ' + ((p.patch.animOut || 'none') === 'none' ? 'bg-slate-700/50 text-slate-500' : 'bg-fuchsia-500/20 text-fuchsia-300')}>OUT</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );

  const saveRow = (
    <div className="space-y-1">
      <div className="flex gap-2">
        <input value={customName} onChange={(e) => setCustomName(e.target.value)} maxLength={24} placeholder="Nombre del preset"
          className="ss-input min-w-0 flex-1 rounded-xl border border-slate-700 bg-[#0d1428] px-3 py-2 text-[11px] text-white outline-none focus:border-fuchsia-400" />
        <button onClick={savePreset} className="shrink-0 rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-2 text-[10px] font-black text-fuchsia-200 transition hover:bg-fuchsia-500/25">＋ Guardar</button>
      </div>
      {saved && <p className="text-[10px] text-emerald-300">✓ Preset guardado en este navegador.</p>}
    </div>
  );

  const applyButtons = (
    <div className="grid grid-cols-2 gap-2">
      <button disabled={!selectedSubtitle} onClick={() => apply('clip')}
        className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-3 py-2.5 text-[11px] font-black text-cyan-200 transition hover:bg-cyan-500/20 active:scale-[0.98] disabled:opacity-40">Aplicar al clip</button>
      <button disabled={!selectedSubtitle} onClick={() => apply('track')}
        className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-2.5 text-[11px] font-black text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] disabled:opacity-40">Aplicar a toda la pista</button>
    </div>
  );

  const clipHint = selectedSubtitle
    ? <p className="shrink-0 truncate rounded-xl border border-cyan-500/20 bg-cyan-500/5 px-3 py-2 text-[10px] text-cyan-200">Clip: {selectedSubtitle.text}</p>
    : <p className="shrink-0 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-[10px] text-amber-200">Seleccioná un subtítulo en la timeline para poder aplicar el estilo.</p>;

  const brand = (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#060b16]">
        <img src={SUBTITLE_STUDIO_LOGO} alt="" aria-hidden="true" draggable={false} className="h-8 w-8 object-contain" />
      </span>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="truncate text-[15px] font-black leading-tight"><StudioBrandTitle name="Subtitle" /></h2>
          <span className="shrink-0 rounded-full border border-violet-400/40 bg-violet-500/15 px-2 py-0.5 text-[9px] font-black text-violet-200">PLUS</span>
        </div>
        <p className="truncate text-[10px] leading-tight text-slate-400">Personalizá y dale vida a tus subtítulos.</p>
      </div>
    </div>
  );

  if (!isPlus) return (
    <div className="fixed inset-0 z-[310] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md" onClick={onClose}>
      <div className="w-[min(92vw,28rem)] rounded-2xl border border-violet-400/40 bg-slate-950 p-6 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <img src={SUBTITLE_STUDIO_LOGO} alt="" aria-hidden="true" className="mx-auto mb-3 h-16 w-16 object-contain" />
        <h2 className="text-xl font-black"><StudioBrandTitle name="Subtitle" /></h2>
        <p className="mt-2 text-sm text-slate-400">Desbloqueá estilos profesionales, movimiento por capas y presets propios para tus subtítulos.</p>
        <a href="/plus" className="mt-5 block w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-black text-white shadow-lg transition hover:brightness-110">✦ Ver Clipedia Plus</a>
        <button onClick={onClose} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-bold text-slate-200 transition hover:border-slate-500">Seguir con los estilos gratis</button>
      </div>
    </div>
  );

  if (mobile) return (
    <div data-ss-mobile="true" className="fixed inset-0 z-[310] flex flex-col overflow-hidden bg-[#070b16] text-slate-100" style={{ fontFamily: '"Manrope","Montserrat",sans-serif' }}>
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-gradient-to-r from-[#0a0f1f] via-[#141033] to-[#0d1226] px-3 py-2.5">
        {brand}
        <button onClick={onClose} title="Cerrar" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-600/70 bg-[#0d1428] text-slate-300 transition active:scale-95">✕</button>
      </header>
      <div className="shrink-0 px-3 pt-2.5">
        <div ref={stageBoxRef} className="relative flex h-[28dvh] max-h-[236px] min-h-[158px] items-center justify-center overflow-hidden rounded-2xl border border-slate-700/70 bg-[radial-gradient(ellipse_at_center,#233250_0%,#101827_55%,#070b16_100%)]">
          {stageInner}
          <span className="pointer-events-none absolute right-2.5 top-2 z-10 rounded-md bg-black/55 px-2 py-0.5 text-[8.5px] font-bold tracking-wide text-slate-300">{previewVideoUrl ? 'VIDEO DEL PROYECTO' : 'MUESTRA DE ESTILO'}</span>
          <div className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-2 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-2.5 pb-2 pt-6">
            <button onClick={() => setPlaying((p) => !p)} title="Reproducir / pausar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-[11px] text-white shadow-lg transition active:scale-95">{playing ? '❚❚' : '▶'}</button>
            <button onClick={restart} title="Volver al inicio"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-black/40 text-[11px] text-cyan-200 transition active:scale-95">⟲</button>
            <button onClick={() => setLoop((v) => !v)} title="Repetir en bucle"
              className={'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-[11px] transition active:scale-95 ' + (loop ? 'border-fuchsia-400/70 bg-fuchsia-500/25 text-fuchsia-100' : 'border-white/25 bg-black/40 text-slate-400')}>🔁</button>
            {scrubBar}
            <span className="shrink-0 font-mono text-[10px] tabular-nums text-cyan-200">{t.toFixed(1)}s</span>
          </div>
        </div>
      </div>
      <div className="shrink-0 px-3 pt-2.5">{phaseBar}</div>
      <div className="shrink-0 px-3 pt-2">{sampleCard}</div>
      <div className="grid shrink-0 grid-cols-2 gap-1.5 px-3 pt-2.5">
        {([['estilos', 'Estilos'], ['personalizar', 'Personalizar']] as ['estilos' | 'personalizar', string][]).map(([id, label]) => (
          <button key={id} onClick={() => setMtab(id)}
            className={'flex min-w-0 items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 transition ' + (mtab === id ? 'border-fuchsia-400/60 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_4px_16px_rgba(217,70,239,.35)]' : 'border-slate-700/60 bg-[#0d1428] text-slate-300')}>
            {id === 'estilos' ? <IcoStar /> : <IcoSliders />}
            <span className="min-w-0 truncate text-[11.5px] font-bold">{label}</span>
          </button>
        ))}
      </div>
      <div className="ss-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2.5">
        {mtab === 'estilos' ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-200">Estilos</h3>
              <span className="text-[10px] text-slate-500">{all.length} presets</span>
            </div>
            {presetGrid}
            <div className="border-t border-white/10 pt-2.5">{saveRow}</div>
          </div>
        ) : personalizar}
      </div>
      <footer className="shrink-0 border-t border-white/10 bg-[#080d1c] px-3 py-2.5" style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
        {!selectedSubtitle && (
          <p className="mb-2 truncate rounded-lg border border-amber-500/25 bg-amber-500/[0.07] px-2.5 py-1.5 text-[9.5px] text-amber-200">Seleccioná un subtítulo en la timeline para poder aplicar.</p>
        )}
        {applyButtons}
      </footer>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[310] flex items-center justify-center bg-black/85 backdrop-blur-md sm:p-4" onClick={onClose} style={{ fontFamily: '"Manrope","Montserrat",sans-serif' }}>
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#070b16] text-slate-100 shadow-2xl shadow-violet-950/50 sm:h-[min(94dvh,900px)] sm:w-[min(97vw,88rem)] sm:rounded-2xl sm:border sm:border-violet-400/30" onClick={(e) => e.stopPropagation()}>
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#0a0f1f] via-[#141033] to-[#0d1226] px-4 py-3">
          {brand}
          <button onClick={onClose} title="Cerrar (Esc)" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-600/70 bg-[#0d1428] text-slate-300 transition hover:border-slate-400 hover:text-white active:scale-95">✕</button>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)_minmax(0,0.8fr)] overflow-hidden">
          <section className="flex min-h-0 flex-col gap-2.5 border-r border-white/10 p-3.5">
            <div ref={stageBoxRef} className="relative flex min-h-[220px] flex-1 items-center justify-center overflow-hidden rounded-2xl border border-slate-700/70 bg-[radial-gradient(ellipse_at_center,#233250_0%,#101827_55%,#070b16_100%)]">
              {stageInner}
              <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-md bg-black/55 px-2 py-1 text-[9px] font-bold tracking-wide text-slate-300">{previewVideoUrl ? 'VIDEO DEL PROYECTO' : 'MUESTRA DE ESTILO'}</span>
              <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-md bg-black/45 px-2 py-1 font-mono text-[9px] font-bold text-cyan-200">{Math.round(stageH)}px · {style.size}px</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button onClick={() => setPlaying((p) => !p)} title="Reproducir / pausar (Espacio)"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-[13px] text-white shadow-[0_6px_18px_rgba(139,92,246,.45)] transition active:scale-95">{playing ? '❚❚' : '▶'}</button>
              <button onClick={() => setLoop((v) => !v)} title="Repetir en bucle"
                className={'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-[13px] transition ' + (loop ? 'border-fuchsia-400/60 bg-fuchsia-500/15 text-fuchsia-200' : 'border-slate-700 bg-[#0d1428] text-slate-500')}>🔁</button>
              <button onClick={restart} title="Volver al inicio" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#0d1428] text-[12px] text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">⏮</button>
              <button onClick={() => { seekTo(dur); setPlaying(false); }} title="Ir al final" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#0d1428] text-[12px] text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">⏭</button>
              {scrubBar}
              <span className="shrink-0 font-mono text-[11px] tabular-nums"><span className="font-bold text-cyan-300">{t.toFixed(2)}s</span><span className="text-slate-500"> / {dur.toFixed(2)}s</span></span>
            </div>
            {phaseBar}
            <p className="shrink-0 text-[9.5px] leading-relaxed text-slate-400">Arrastrá las dos barras blancas para cambiar cuánto dura la entrada y la salida.</p>
            {sampleCard}
            {clipHint}
            <div className="shrink-0">{applyButtons}</div>
          </section>
          <section className="ss-scroll min-h-0 overflow-y-auto border-r border-white/10 p-3.5">{personalizar}</section>
          <section className="flex min-h-0 flex-col gap-2.5 p-3.5">
            <div className="flex shrink-0 items-center justify-between">
              <h3 className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-200">Estilos</h3>
              <span className="text-[10px] text-slate-500">{all.length} presets</span>
            </div>
            <div className="ss-scroll min-h-0 flex-1 overflow-y-auto">{presetGrid}</div>
            <div className="shrink-0 border-t border-white/10 pt-2.5">{saveRow}</div>
          </section>
        </div>
      </div>
    </div>
  );
}
export default SubtitleStudioModal;
