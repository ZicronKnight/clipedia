'use client';
import React, { useEffect, useSyncExternalStore } from 'react';
import { useI18n } from '@/lib/i18n';

// ── Preferencia global, persistida ──────────────────────────────────────────
const KEY = 'clipedia:envelopes';
let enabled = true;
let hydrated = false;
const subs = new Set<() => void>();
const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };
const snapshot = () => enabled;
function emit() { subs.forEach((f) => f()); }
export function setEnvelopes(v: boolean) {
  enabled = v;
  try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {}
  emit();
}
export function useEnvelopes(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => true);
}

const TXT: Record<string, { short: string; label: string; tip: string }> = {
  es: { short: 'Envolventes', label: 'Fades y animaciones', tip: 'Mostrar u ocultar las rampas de fade y las franjas de animación en V1, V2, imagen y texto' },
  en: { short: 'Envelopes', label: 'Fades & animations', tip: 'Show or hide fade ramps and animation bands on V1, V2, image and text' },
  pt: { short: 'Envelopes', label: 'Fades e animações', tip: 'Mostrar ou ocultar as rampas de fade e as faixas de animação em V1, V2, imagem e texto' },
  ja: { short: 'エンベロープ', label: 'フェードとアニメ', tip: 'V1・V2・画像・テキストのフェードランプとアニメ帯の表示を切り替えます' },
  zh: { short: '包络线', label: '淡入淡出与动画', tip: '在 V1、V2、图片与文字上显示或隐藏淡变斜坡与动画条' },
};

export function EnvelopeToggle() {
  const { locale } = useI18n();
  const lang = (locale || 'es').split('-')[0];
  const L = TXT[lang] ?? TXT.es;
  const on = useEnvelopes();
  useEffect(() => {
    if (hydrated) return;
    hydrated = true;
    try { if (localStorage.getItem(KEY) === '0') { enabled = false; emit(); } } catch {}
  }, []);
  return (
    <button type="button" onClick={() => setEnvelopes(!on)} title={L.tip} aria-pressed={on}
      className="group inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-bold transition"
      style={{
        borderColor: on ? 'rgba(192,132,252,.5)' : 'rgba(148,163,184,.22)',
        background: on ? 'linear-gradient(180deg,rgba(168,85,247,.18),rgba(168,85,247,.05))' : 'rgba(148,163,184,.05)',
        color: on ? '#e9d5ff' : '#94a3b8',
      }}>
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 20 11 6h4l6 14" />
        <path d="M3 20h18" opacity={on ? 0.9 : 0.35} />
      </svg>
      <span className="hidden sm:inline">{L.label}</span>
      <span className="sm:hidden">{L.short}</span>
      <span className="ml-0.5 h-1.5 w-1.5 rounded-full transition"
        style={{ background: on ? '#c084fc' : '#475569', boxShadow: on ? '0 0 8px rgba(192,132,252,.9)' : 'none' }} />
    </button>
  );
}

// ── Qué se dibuja ───────────────────────────────────────────────────────────
type Item = {
  start?: number; end?: number;
  fadeIn?: number; fadeOut?: number;
  animIn?: string; animInDur?: number;
  animOut?: string; animOutDur?: number;
  transition?: { type?: string; duration?: number } | null;
};
const ACCENT: Record<string, string> = {
  clip: '#22d3ee',
  video: '#c084fc',
  image: '#34d399',
  text: '#f472b6',
};
const INK = '#07030f';
const num = (v: unknown, d = 0) => (typeof v === 'number' && isFinite(v) ? v : d);

function zoomish(k: string) { return /zoom|scale|pop|grow|shrink/i.test(k); }

function Chevrons({ out, className }: { out: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {out ? <><path d="M13 6 7 12l6 6" /><path d="M19 6l-6 6 6 6" opacity={0.55} /></>
           : <><path d="M11 6l6 6-6 6" /><path d="M5 6l6 6-6 6" opacity={0.55} /></>}
    </svg>
  );
}
function ZoomGlyph({ out, className }: { out: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {out ? <><path d="M9 4H4v5" /><path d="M4 4l6 6" /><path d="M15 20h5v-5" /><path d="M20 20l-6-6" /></>
           : <><path d="M4 9V4h5" /><path d="M10 10 4 4" /><path d="M20 15v5h-5" /><path d="M14 14l6 6" /></>}
    </svg>
  );
}
function XfadeGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M2 5.5 11 12l-9 6.5z" />
      <path d="M22 5.5 13 12l9 6.5z" opacity={0.62} />
    </svg>
  );
}

function Band({ w, dur, kind, out, accent, xfade }: { w: number; dur: number; kind: string; out: boolean; accent: string; xfade?: boolean }) {
  const showText = w >= 42;
  const Glyph = xfade ? XfadeGlyph : (zoomish(kind) ? ZoomGlyph : Chevrons);
  const solid = 'linear-gradient(' + (out ? '270deg' : '90deg') + ',' + accent + ' 0%,' + accent + 'f2 52%,' + accent + 'b3 100%)';
  const hatch = 'repeating-linear-gradient(135deg,rgba(0,0,0,.13) 0 4px,rgba(255,255,255,.05) 4px 8px)';
  return (
    <div className="pointer-events-none absolute top-0 flex h-[18px] items-center"
      style={{
        width: w,
        [out ? 'right' : 'left']: 0,
        flexDirection: out ? 'row-reverse' : 'row',
        gap: 4,
        paddingInline: 4,
        color: INK,
        backgroundImage: hatch + ',' + solid,
        [out ? 'borderRight' : 'borderLeft']: '2px solid rgba(255,255,255,.85)',
        borderTopLeftRadius: out ? 0 : 6,
        borderTopRightRadius: out ? 6 : 0,
        boxShadow: '0 3px 12px ' + accent + '73, inset 0 -1px 0 rgba(0,0,0,.3)',
      } as React.CSSProperties}>
      <Glyph out={out} className="h-[11px] w-[11px] shrink-0" />
      {showText && (
        <span className="truncate text-[9px] font-black leading-none tabular-nums" style={{ color: INK }}>
          {dur.toFixed(1)}s
        </span>
      )}
      <span className="absolute top-0 h-[22px] w-[2px] rounded-full"
        style={{ [out ? 'left' : 'right']: 0, background: accent, boxShadow: '0 0 8px ' + accent } as React.CSSProperties} />
    </div>
  );
}

function Envelope({ item, pps, family, span, xfadeDur }: { item: Item; pps: number; family: string; span?: number; xfadeDur?: number }) {
  const on = useEnvelopes();
  if (!on || !item || !(pps > 0)) return null;
  // V1 no tiene start/end: su duración real llega por span.
  const raw = span !== undefined ? span : num(item.end) - num(item.start);
  const len = isFinite(raw) ? Math.max(0, raw) : 0;
  const W = len * pps;
  if (!(W > 8)) return null;

  const accent = ACCENT[family] ?? '#c084fc';
  const half = W / 2;
  const fwL = Math.min(half, Math.max(0, num(item.fadeIn)) * pps);
  const fwR = Math.min(half, Math.max(0, num(item.fadeOut)) * pps);
  const ai = item.animIn && item.animIn !== 'none' ? item.animIn : '';
  const ao = item.animOut && item.animOut !== 'none' ? item.animOut : '';
  const awL = ai ? Math.min(half, Math.max(0, num(item.animInDur, 0.5)) * pps) : 0;
  const awR = ao ? Math.min(half, Math.max(0, num(item.animOutDur, 0.5)) * pps) : 0;
  const trRaw = xfadeDur !== undefined
    ? xfadeDur
    : (item.transition?.type && item.transition.type !== 'none' ? num(item.transition.duration) : 0);
  const trD = Math.max(0, num(trRaw));
  const xfW = trD > 0 ? Math.min(half, trD * pps) : 0;
  const compact = W < 40;

  const ramps: React.ReactNode[] = [];
  if (fwL >= 5) {
    ramps.push(<polygon key="fl" points={'0,0 ' + fwL + ',0 0,100'} fill="rgba(3,6,14,0.58)" />);
    ramps.push(<line key="flL" x1={0} y1={100} x2={fwL} y2={0} stroke="rgba(255,255,255,0.88)" strokeWidth={1.6} vectorEffect="non-scaling-stroke" strokeLinecap="round" />);
  }
  if (fwR >= 5) {
    ramps.push(<polygon key="fr" points={(W - fwR) + ',0 ' + W + ',0 ' + W + ',100'} fill="rgba(3,6,14,0.58)" />);
    ramps.push(<line key="frL" x1={W - fwR} y1={0} x2={W} y2={100} stroke="rgba(255,255,255,0.88)" strokeWidth={1.6} vectorEffect="non-scaling-stroke" strokeLinecap="round" />);
  }

  return (
    <span className="pointer-events-none absolute inset-0 block overflow-hidden" style={{ zIndex: 6 }} aria-hidden="true">
      {ramps.length > 0 && (
        <svg className="absolute inset-0 h-full w-full" width={W} viewBox={'0 0 ' + W + ' 100'} preserveAspectRatio="none">
          {ramps}
        </svg>
      )}
      {fwL >= 12 && <span className="absolute h-[5px] w-[5px] rounded-[2px] bg-white/90" style={{ left: fwL - 2.5, top: 0 }} />}
      {fwR >= 12 && <span className="absolute h-[5px] w-[5px] rounded-[2px] bg-white/90" style={{ left: W - fwR - 2.5, top: 0 }} />}
      {!compact && awL >= 12 && <Band w={awL} dur={num(item.animInDur, 0.5)} kind={ai} out={false} accent={accent} />}
      {!compact && xfW >= 12 && <Band w={xfW} dur={trD} kind="xfade" out accent={accent} xfade />}
      {!compact && xfW < 12 && awR >= 12 && <Band w={awR} dur={num(item.animOutDur, 0.5)} kind={ao} out accent={accent} />}
    </span>
  );
}

export default React.memo(Envelope);
