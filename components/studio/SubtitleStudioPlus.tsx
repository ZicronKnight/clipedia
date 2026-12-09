'use client';
import React, { useEffect, useRef, useState } from 'react';
import { StudioBrandTitle } from './StudioBrandTitle';
import { SUBTITLE_STUDIO_LOGO } from '@/lib/creator-tool-logos';

export type SubtitleStudioFont = 'sans' | 'serif' | 'mono' | 'roboto' | 'playfair' | 'montserrat' | 'opensans' | 'lato' | 'oswald' | 'raleway' | 'poppins' | 'merriweather' | 'nunito';
export type SubtitleStudioMode = 'static' | 'karaoke-color' | 'karaoke-box' | 'single-word';
export type SubtitleStudioEffect = 'none' | 'typewriter' | 'bounce' | 'float' | 'flicker' | 'rise';
export type SubtitleStudioStyle = {
  font: SubtitleStudioFont; size: number; bold: boolean; color: string; outline?: boolean; shadow?: boolean;
  shadowColor?: string; shadowOpacity?: number; shadowX?: number; shadowY?: number;
  subStyle?: SubtitleStudioMode; highlightColor?: string;
  subtitleEffect?: SubtitleStudioEffect; subtitleEffectDur?: number;
};
export type SubtitleStudioTarget = SubtitleStudioStyle & { id: string; text: string };

const FONT_STACKS: Record<SubtitleStudioFont, string> = {
  sans: '"Roboto", sans-serif', serif: '"Merriweather", serif', mono: '"Source Code Pro", monospace',
  roboto: '"Roboto", sans-serif', playfair: '"Playfair Display", serif', montserrat: '"Montserrat", sans-serif',
  opensans: '"Open Sans", sans-serif', lato: '"Lato", sans-serif', oswald: '"Oswald", sans-serif',
  raleway: '"Raleway", sans-serif', poppins: '"Poppins", sans-serif', merriweather: '"Merriweather", serif', nunito: '"Nunito", sans-serif',
};
type SubtitleStudioPreset = { id: string; name: string; description: string; patch: SubtitleStudioStyle; plus?: boolean };

const SUBTITLE_STUDIO_PRESETS: SubtitleStudioPreset[] = [
  { id: 'impact', name: 'Impact', description: 'Texto contundente con karaoke amarillo.', patch: { font: 'oswald', size: 60, bold: true, color: '#ffffff', outline: true, shadow: true, shadowColor: '#000000', shadowOpacity: 0.8, shadowX: 2, shadowY: 3, subStyle: 'karaoke-color', highlightColor: '#facc15' } },
  { id: 'social-box', name: 'Social Box', description: 'Palabra activa en una caja de color.', patch: { font: 'poppins', size: 48, bold: true, color: '#ffffff', outline: false, shadow: true, shadowColor: '#000000', shadowOpacity: 0.55, shadowX: 0, shadowY: 3, subStyle: 'karaoke-box', highlightColor: '#67e8f9' } },
  { id: 'neon', name: 'Neon', description: 'Brillo violeta y cian para destacar.', patch: { font: 'montserrat', size: 54, bold: true, color: '#e0f2fe', outline: true, shadow: true, shadowColor: '#8b5cf6', shadowOpacity: 1, shadowX: 0, shadowY: 0, subStyle: 'karaoke-color', highlightColor: '#67e8f9' }, plus: true },
  { id: 'cinematic', name: 'Cinematic', description: 'Elegante, limpio y discreto.', patch: { font: 'merriweather', size: 42, bold: false, color: '#ffffff', outline: false, shadow: true, shadowColor: '#000000', shadowOpacity: 0.9, shadowX: 1, shadowY: 2, subStyle: 'static', highlightColor: '#facc15' } },
  { id: 'pop-words', name: 'Pop Words', description: 'Una palabra protagonista por vez.', patch: { font: 'poppins', size: 62, bold: true, color: '#ffffff', outline: true, shadow: true, shadowColor: '#7c3aed', shadowOpacity: 0.9, shadowX: 0, shadowY: 2, subStyle: 'single-word', highlightColor: '#c4b5fd' }, plus: true },
  { id: 'gamer', name: 'Gamer', description: 'Contraste fuerte para streams y gaming.', patch: { font: 'oswald', size: 58, bold: true, color: '#f8fafc', outline: true, shadow: true, shadowColor: '#06b6d4', shadowOpacity: 0.95, shadowX: 0, shadowY: 0, subStyle: 'karaoke-color', highlightColor: '#a3e635' }, plus: true },
  { id: 'podcast', name: 'Podcast', description: 'Legible y equilibrado para entrevistas.', patch: { font: 'opensans', size: 46, bold: true, color: '#ffffff', outline: true, shadow: true, shadowColor: '#000000', shadowOpacity: 0.7, shadowX: 1, shadowY: 2, subStyle: 'karaoke-color', highlightColor: '#fb923c' } },
  { id: 'minimal', name: 'Minimal', description: 'Subtítulos sencillos y modernos.', patch: { font: 'raleway', size: 42, bold: false, color: '#ffffff', outline: false, shadow: true, shadowColor: '#000000', shadowOpacity: 0.85, shadowX: 0, shadowY: 2, subStyle: 'static', highlightColor: '#facc15' } },
  { id: 'retro-80', name: 'Retro 80s', description: 'Violeta eléctrico con brillo de neón.', patch: { font: 'oswald', size: 58, bold: true, color: '#f5d0fe', outline: true, shadow: true, shadowColor: '#d946ef', shadowOpacity: 1, shadowX: 0, shadowY: 0, subStyle: 'karaoke-color', highlightColor: '#22d3ee' }, plus: true },
  { id: 'fire', name: 'Fire', description: 'Naranja intenso y palabras encendidas.', patch: { font: 'montserrat', size: 56, bold: true, color: '#fff7ed', outline: true, shadow: true, shadowColor: '#ea580c', shadowOpacity: 1, shadowX: 0, shadowY: 1, subStyle: 'karaoke-color', highlightColor: '#fb923c' }, plus: true },
  { id: 'ice', name: 'Ice', description: 'Frío, brillante y con contraste limpio.', patch: { font: 'poppins', size: 54, bold: true, color: '#ecfeff', outline: true, shadow: true, shadowColor: '#0891b2', shadowOpacity: 0.95, shadowX: 0, shadowY: 0, subStyle: 'karaoke-box', highlightColor: '#67e8f9' }, plus: true },
  { id: 'comic', name: 'Cómic', description: 'Tipografía pesada con acento amarillo.', patch: { font: 'oswald', size: 64, bold: true, color: '#fef08a', outline: true, shadow: true, shadowColor: '#7f1d1d', shadowOpacity: 0.95, shadowX: 3, shadowY: 4, subStyle: 'single-word', highlightColor: '#f97316' }, plus: true },
  { id: 'matrix', name: 'Matrix', description: 'Terminal verde para gaming y tecnología.', patch: { font: 'mono', size: 46, bold: true, color: '#bbf7d0', outline: true, shadow: true, shadowColor: '#16a34a', shadowOpacity: 1, shadowX: 0, shadowY: 0, subStyle: 'karaoke-color', highlightColor: '#4ade80' }, plus: true },
  { id: 'candy', name: 'Candy', description: 'Rosa pastel y violeta, estilo pop.', patch: { font: 'nunito', size: 56, bold: true, color: '#fff1f2', outline: true, shadow: true, shadowColor: '#db2777', shadowOpacity: 0.9, shadowX: 0, shadowY: 3, subStyle: 'karaoke-box', highlightColor: '#f9a8d4' }, plus: true },
  { id: 'broadcast', name: 'Broadcast', description: 'Rótulo de noticias, compacto y potente.', patch: { font: 'opensans', size: 44, bold: true, color: '#ffffff', outline: false, shadow: true, shadowColor: '#020617', shadowOpacity: 0.95, shadowX: 1, shadowY: 2, subStyle: 'karaoke-box', highlightColor: '#dc2626' }, plus: true },
  { id: 'editorial', name: 'Editorial', description: 'Serif elegante para documentales.', patch: { font: 'playfair', size: 48, bold: false, color: '#fff7ed', outline: false, shadow: true, shadowColor: '#000000', shadowOpacity: 0.9, shadowX: 0, shadowY: 2, subStyle: 'static', highlightColor: '#fbbf24' }, plus: true },
];

export function SubtitleStudioModal({ isPlus, selectedSubtitle, previewVideoUrl, previewVideoTime, onClose, onApply }: {
  isPlus: boolean;
  selectedSubtitle: SubtitleStudioTarget | null;
  previewVideoUrl?: string;
  previewVideoTime?: number;
  onClose: () => void;
  onApply: (scope: 'clip' | 'track', style: SubtitleStudioStyle) => void;
}) {
  const baseStyle: SubtitleStudioStyle = {
    font: selectedSubtitle?.font || 'sans', size: selectedSubtitle?.size || 52,
    bold: selectedSubtitle?.bold ?? true, color: selectedSubtitle?.color || '#ffffff',
    outline: selectedSubtitle?.outline ?? true, shadow: selectedSubtitle?.shadow ?? true,
    shadowColor: selectedSubtitle?.shadowColor || '#000000', shadowOpacity: selectedSubtitle?.shadowOpacity ?? 0.8,
    shadowX: selectedSubtitle?.shadowX ?? 2, shadowY: selectedSubtitle?.shadowY ?? 3,
    subStyle: selectedSubtitle?.subStyle || 'karaoke-color', highlightColor: selectedSubtitle?.highlightColor || '#facc15',
    subtitleEffect: selectedSubtitle?.subtitleEffect || 'none', subtitleEffectDur: selectedSubtitle?.subtitleEffectDur ?? 0.8,
  };
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const [activeId, setActiveId] = useState(selectedSubtitle ? 'current' : 'impact');
  const [style, setStyle] = useState<SubtitleStudioStyle>(selectedSubtitle ? baseStyle : { ...SUBTITLE_STUDIO_PRESETS[0].patch });
  const [customName, setCustomName] = useState('Mi estilo');
  const [customPresets, setCustomPresets] = useState<SubtitleStudioPreset[]>(() => {
    try { return JSON.parse(localStorage.getItem('clipedia-subtitle-studio-presets') || '[]'); } catch { return []; }
  });
  const [showSaved, setShowSaved] = useState(false);
  const allPresets = [...SUBTITLE_STUDIO_PRESETS, ...customPresets];
  useEffect(() => {
    const el = previewVideoRef.current;
    if (!el || !previewVideoUrl) return;
    const seek = () => { try { el.currentTime = Math.max(0, previewVideoTime || 0); } catch {} el.play().catch(() => {}); };
    if (el.readyState >= 1) seek(); else el.addEventListener('loadedmetadata', seek, { once: true });
    return () => el.removeEventListener('loadedmetadata', seek);
  }, [previewVideoUrl, previewVideoTime]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const choosePreset = (preset: SubtitleStudioPreset) => { setActiveId(preset.id); setStyle({ ...preset.patch }); };
  const savePreset = () => {
    const name = customName.trim() || `Mi estilo ${customPresets.length + 1}`;
    const preset: SubtitleStudioPreset = { id: `custom-${Date.now()}`, name, description: 'Estilo personalizado', patch: { ...style } };
    const next = [...customPresets, preset];
    setCustomPresets(next); setActiveId(preset.id); setShowSaved(true);
    try { localStorage.setItem('clipedia-subtitle-studio-presets', JSON.stringify(next)); } catch { /* almacenamiento local opcional */ }
  };
  const previewShadow = style.shadow
    ? `0 0 5px ${style.shadowColor || '#000000'}, 0 0 13px ${style.shadowColor || '#000000'}, ${style.shadowX ?? 2}px ${style.shadowY ?? 3}px 5px rgba(0,0,0,${style.shadowOpacity ?? 0.8})`
    : '0 2px 8px rgba(0,0,0,.85)';
  const previewTextStyle: React.CSSProperties = {
    fontFamily: FONT_STACKS[style.font] || 'Arial', fontSize: `clamp(20px, ${Math.max(30, style.size)}px, 56px)`,
    fontWeight: style.bold ? 800 : 400, color: style.color,
    WebkitTextStroke: style.outline ? '1.5px #000000' : '0px transparent', textShadow: previewShadow,
  };
  const isKaraoke = style.subStyle === 'karaoke-color' || style.subStyle === 'karaoke-box';
  const effectAnimation: React.CSSProperties = style.subtitleEffect === 'typewriter'
    ? { display: 'inline-block', whiteSpace: 'nowrap', overflow: 'hidden', clipPath: 'inset(0 0 0 0)', animation: `subtitleTypewriter ${Math.max(0.35, style.subtitleEffectDur || 0.8)}s steps(18,end) infinite alternate` }
    : style.subtitleEffect === 'bounce' ? { animation: `subtitleBounce ${Math.max(0.35, style.subtitleEffectDur || 0.8)}s ease-out 1 both` }
    : style.subtitleEffect === 'float' ? { animation: 'subtitleFloat 1.8s ease-in-out infinite' }
    : style.subtitleEffect === 'flicker' ? { animation: 'subtitleFlicker 1.2s linear infinite' }
    : style.subtitleEffect === 'rise' ? { animation: `subtitleRise ${Math.max(0.35, style.subtitleEffectDur || 0.8)}s ease-out 1 both` } : {};
  if (!isPlus) return (
    <div className="fixed inset-0 z-[310] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md" onClick={onClose}>
      <div className="w-[min(92vw,28rem)] rounded-2xl border border-violet-400/40 bg-slate-950 p-6 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center"><img src={SUBTITLE_STUDIO_LOGO} alt="" aria-hidden="true" draggable={false} className="h-16 w-16 object-contain drop-shadow-[0_4px_18px_rgba(139,92,246,0.45)]" /></div>
        <h2 className="text-xl font-black"><StudioBrandTitle name="Subtitle" /></h2>
        <p className="mt-2 text-sm text-slate-400">Desbloqueá estilos profesionales, efectos visuales y presets personalizados para tus subtítulos.</p>
        <a href="/plus" className="mt-5 block w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110">✦ Ver Clipedia Plus</a>
<button onClick={onClose} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-bold text-slate-200 transition hover:border-slate-500">Seguir con los estilos gratis</button>
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 z-[310] flex items-center justify-center bg-black/80 p-2 backdrop-blur-md sm:p-4" onClick={onClose}>
      <div className="flex max-h-[96vh] w-[min(96vw,76rem)] flex-col overflow-hidden rounded-2xl border border-violet-400/30 bg-[#080d19] shadow-2xl shadow-violet-950/40" onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-gradient-to-r from-slate-950 via-[#11152a] to-[#11102b] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#060b16]"><img src={SUBTITLE_STUDIO_LOGO} alt="" aria-hidden="true" draggable={false} className="h-9 w-9 object-contain drop-shadow-[0_2px_10px_rgba(139,92,246,0.4)]" /></div>
            <div><div className="flex items-center gap-2"><h2 className="text-base font-black sm:text-lg"><StudioBrandTitle name="Subtitle" /></h2><span className="rounded-full border border-violet-400/40 bg-violet-500/15 px-2 py-0.5 text-[9px] font-black tracking-wider text-violet-200">PLUS</span></div><p className="text-[10px] text-slate-400 sm:text-xs">Diseñá el estilo visual de tus subtítulos.</p></div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white" title="Cerrar">✕</button>
        </div>
        <style>{`@keyframes subtitleTypewriter{0%{clip-path:inset(0 100% 0 0)}100%{clip-path:inset(0 0 0 0)}}@keyframes subtitleBounce{0%,100%{transform:translateY(0)}18%{transform:translateY(-18px)}38%{transform:translateY(0)}58%{transform:translateY(-8px)}76%{transform:translateY(0)}}@keyframes subtitleFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}@keyframes subtitleFlicker{0%,100%{opacity:1}45%{opacity:.72}52%{opacity:.95}58%{opacity:.62}65%{opacity:1}}@keyframes subtitleRise{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:translateY(0)}}`}</style>
        <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1.15fr)_minmax(0,.85fr)] overflow-hidden lg:grid-cols-[minmax(0,1.05fr)_minmax(19rem,.95fr)] lg:grid-rows-1">
          <section className="flex min-h-0 flex-col gap-2 overflow-y-auto border-b border-slate-800 p-3 sm:p-4 lg:overflow-hidden lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between"><h3 className="text-xs font-black uppercase tracking-wider text-slate-300">Vista previa en vivo</h3><span className="text-[10px] text-cyan-300">Preview de estilo</span></div>
            <div className="relative flex h-[150px] min-h-[150px] shrink-0 items-center justify-center overflow-hidden sm:h-[190px] sm:min-h-[190px] rounded-xl border border-slate-700/80 bg-[radial-gradient(ellipse_at_center,_#26334b_0%,_#101827_55%,_#080d19_100%)] p-4">
              {previewVideoUrl ? <video ref={previewVideoRef} src={previewVideoUrl} muted playsInline loop className="absolute inset-0 h-full w-full object-cover opacity-75" /> : <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)', backgroundSize: '28px 28px' }} />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/20" />
              <div className="relative z-10 max-w-full text-center" style={{ ...previewTextStyle, ...effectAnimation }}>
                {style.subStyle === 'single-word' ? '¡INCREÍBLE!' : isKaraoke ? <span className="inline-flex flex-wrap items-center justify-center gap-[0.24em]"><span>Esto</span><span>se</span><span style={style.subStyle === 'karaoke-box' ? { color: '#111827', background: style.highlightColor, borderRadius: 5, padding: '0 .18em', WebkitTextStroke: '0px transparent', textShadow: 'none' } : { color: style.highlightColor }}>ve</span><span>genial</span></span> : 'Esto se ve genial'}
              </div>
              <div className="absolute bottom-2 right-3 z-10 rounded bg-black/45 px-2 py-1 text-[9px] font-semibold text-slate-300">{previewVideoUrl ? 'VIDEO DEL PROYECTO' : 'MUESTRA DE ESTILO'}</div>
            </div>
            <p className="text-[10px] leading-relaxed text-slate-500">La vista previa reproduce el efecto especial. Las animaciones de entrada/salida siguen siendo independientes.</p>
            {selectedSubtitle ? <p className="truncate rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3 py-2 text-[10px] text-cyan-200">Clip seleccionado: {selectedSubtitle.text}</p> : <p className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-[10px] text-amber-200">Seleccioná un subtítulo en la timeline para poder aplicar el estilo.</p>}
            <div className="shrink-0">
            <div className="border-t border-slate-800 pt-3">
              <div className="mb-2 flex items-center justify-between"><h3 className="text-xs font-black uppercase tracking-wider text-slate-300">Personalizar</h3><span className="text-[9px] text-slate-500">Cambios en vivo</span></div>
              <label className="mb-2 block text-[10px] font-semibold text-slate-400">Tipografía<select value={style.font} onChange={(e) => setStyle((v) => ({ ...v, font: e.target.value as SubtitleStudioFont }))} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs text-white">{(['sans','serif','mono','roboto','playfair','montserrat','opensans','lato','oswald','raleway','poppins','merriweather','nunito'] as SubtitleStudioFont[]).map((f) => <option key={f} value={f}>{f}</option>)}</select></label>
              <label className="mb-2 block text-[10px] font-semibold text-slate-400">Tamaño: {style.size}px<input type="range" min="24" max="100" step="1" value={style.size} onChange={(e) => setStyle((v) => ({ ...v, size: Number(e.target.value) }))} className="mt-1 w-full accent-violet-400" /></label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-2 text-[10px] text-slate-300">Texto <input type="color" value={style.color} onChange={(e) => setStyle((v) => ({ ...v, color: e.target.value }))} className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent" /></label>
                <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-2 text-[10px] text-slate-300">Resaltado <input type="color" value={style.highlightColor || '#facc15'} onChange={(e) => setStyle((v) => ({ ...v, highlightColor: e.target.value }))} className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent" /></label>
              </div>
              <label className="mt-2 block text-[10px] font-semibold text-slate-400">Modo de subtítulo<select value={style.subStyle || 'static'} onChange={(e) => setStyle((v) => ({ ...v, subStyle: e.target.value as SubtitleStudioMode }))} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs text-white"><option value="static">Texto estático</option><option value="karaoke-color">Karaoke con color</option><option value="karaoke-box">Karaoke con caja</option><option value="single-word">Una palabra a la vez</option></select></label>
              <label className="mt-2 block text-[10px] font-semibold text-violet-200">Efecto especial · exclusivo Plus<select value={style.subtitleEffect || 'none'} onChange={(e) => setStyle((v) => ({ ...v, subtitleEffect: e.target.value as SubtitleStudioEffect, ...(e.target.value === 'typewriter' ? { subStyle: 'static' as SubtitleStudioMode } : {}) }))} className="mt-1 w-full rounded-lg border border-violet-500/30 bg-slate-900 px-2 py-2 text-xs text-white"><option value="none">Sin efecto especial</option><option value="typewriter">⌨ Máquina de escribir</option><option value="bounce">↕ Rebote elástico</option><option value="float">〰 Flotación suave</option><option value="flicker">✦ Parpadeo luminoso</option><option value="rise">↑ Aparición ascendente</option></select></label>
              {['bounce','rise','typewriter'].includes(style.subtitleEffect || 'none') && <label className="mt-2 block text-[10px] font-semibold text-slate-400">Duración del efecto: {(style.subtitleEffectDur ?? 0.8).toFixed(1)}s<input type="range" min="0.3" max="2" step="0.1" value={style.subtitleEffectDur ?? 0.8} onChange={(e) => setStyle((v) => ({ ...v, subtitleEffectDur: Number(e.target.value) }))} className="mt-1 w-full accent-violet-400" /></label>}
              <div className="mt-2 grid grid-cols-3 gap-2">
                <label className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-2 text-[10px] text-slate-300"><input type="checkbox" checked={!!style.bold} onChange={(e) => setStyle((v) => ({ ...v, bold: e.target.checked }))} className="accent-violet-400"/>Negrita</label>
                <label className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-2 text-[10px] text-slate-300"><input type="checkbox" checked={!!style.outline} onChange={(e) => setStyle((v) => ({ ...v, outline: e.target.checked }))} className="accent-violet-400"/>Contorno</label>
                <label className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-2 text-[10px] text-slate-300"><input type="checkbox" checked={!!style.shadow} onChange={(e) => setStyle((v) => ({ ...v, shadow: e.target.checked }))} className="accent-violet-400"/>Sombra</label>
              </div>
              {style.shadow && <label className="mt-2 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-2 text-[10px] text-slate-300">Color de sombra / brillo <input type="color" value={style.shadowColor || '#000000'} onChange={(e) => setStyle((v) => ({ ...v, shadowColor: e.target.value }))} className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent" /></label>}
            </div>
            </div>
          </section>
          <section className="flex min-h-0 flex-col gap-3 p-3 sm:p-4">
            <div className="flex shrink-0 items-center justify-between"><h3 className="text-xs font-black uppercase tracking-wider text-slate-300">Estilos</h3><span className="text-[10px] text-slate-500">{allPresets.length} estilos</span></div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
              {allPresets.map((preset) => {
                const locked = !!preset.plus && !isPlus;
                const active = activeId === preset.id;
                return <button key={preset.id} disabled={locked} onClick={() => choosePreset(preset)} className={`rounded-xl border p-2 text-left transition ${active ? 'border-violet-400 bg-violet-500/15 ring-1 ring-violet-400/40' : 'border-slate-700 bg-slate-900/70 hover:border-slate-500'} ${locked ? 'cursor-not-allowed opacity-50' : ''}`}>
                  <div className="mb-1.5 flex h-10 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-slate-800 to-slate-950"><span style={{ fontFamily: FONT_STACKS[preset.patch.font] || 'Arial', color: preset.patch.color, fontWeight: preset.patch.bold ? 900 : 400, fontSize: 18, WebkitTextStroke: preset.patch.outline ? '1px #000' : '0', textShadow: preset.patch.shadow ? `0 0 7px ${preset.patch.shadowColor}` : 'none' }}>{preset.id === 'pop-words' ? 'POP!' : preset.name.toUpperCase()}</span></div>
                  <div className="flex items-center justify-between gap-1"><span className="text-[11px] font-bold text-white">{preset.name}</span>{preset.plus && <span className="text-[9px] text-violet-300">✦ PLUS</span>}</div><p className="mt-0.5 text-[9px] leading-snug text-slate-500">{preset.description}</p>
                </button>;
              })}
            </div>
            </div>
            <div className="shrink-0 border-t border-slate-800 pt-3">
              <div className="flex gap-2"><input value={customName} onChange={(e) => setCustomName(e.target.value)} maxLength={24} placeholder="Nombre del preset" className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-violet-400"/><button onClick={savePreset} className="shrink-0 rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 py-2 text-[10px] font-bold text-violet-200 hover:bg-violet-500/25">＋ Guardar preset</button></div>
              {showSaved && <p className="mt-1 text-[10px] text-emerald-300">✓ Preset guardado en este navegador.</p>}
            </div>
            <div className="mt-auto grid grid-cols-2 gap-2 border-t border-slate-800 pt-3">
              <button disabled={!selectedSubtitle} onClick={() => { onApply('clip', style); onClose(); }} className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-3 py-2.5 text-[11px] font-black text-cyan-200 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40">Aplicar al clip</button>
              <button disabled={!selectedSubtitle} onClick={() => { onApply('track', style); onClose(); }} className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-2.5 text-[11px] font-black text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">Aplicar a toda la pista</button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
