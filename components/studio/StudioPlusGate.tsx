'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { STUDIO_GATE_COPY, STUDIO_GATE_UI, type StudioGateKey } from '@/lib/i18n/studio-gate';
import { CREATOR_TOOL_LOGOS, SUBTITLE_STUDIO_LOGO } from '@/lib/creator-tool-logos';

const PREVIEWS: Record<StudioGateKey, string> = {
  "subtitle": "/previews/SubtitleStudio_Preview.mp4",
  "title": "/previews/TitleStudio_Preview.mp4",
  "opening": "/previews/OpeningStudio_Preview.mp4"
};
const LOGOS = CREATOR_TOOL_LOGOS as Record<string, string>;
const TOOL_LOGOS: Record<StudioGateKey, string> = {
  subtitle: SUBTITLE_STUDIO_LOGO,
  title: LOGOS['title'],
  opening: LOGOS['opening'],
};

const ACCENT: Record<StudioGateKey, { hi: string; lo: string; word: string; glow: string; soft: string }> = {
  subtitle: { hi: '#c084fc', lo: '#7c3aed', word: '#c4b5fd', glow: 'rgba(168,85,247,0.50)', soft: 'rgba(168,85,247,0.16)' },
  title:    { hi: '#22d3ee', lo: '#0284c7', word: '#67e8f9', glow: 'rgba(34,211,238,0.44)', soft: 'rgba(34,211,238,0.14)' },
  opening:  { hi: '#fbbf24', lo: '#ea580c', word: '#fcd34d', glow: 'rgba(251,191,36,0.40)', soft: 'rgba(251,191,36,0.14)' },
};
const MARK: Record<StudioGateKey, string[]> = {
  subtitle: ['M3 5.5h18v13H3z', 'M7 11h4', 'M7 14.5h7', 'M15 11h2'],
  title: ['M5 6.5V4.5h14v2', 'M12 4.5v15', 'M9 19.5h6'],
  opening: ['M3 5h18v14H3z', 'M7 5v14', 'M17 5v14', 'M3 12h18'],
};
const FEATURE_ICONS: Record<StudioGateKey, string[]> = {
  subtitle: ['layers', 'type', 'sparkles', 'wave'],
  title: ['layers', 'type', 'sparkles', 'palette'],
  opening: ['layers', 'type', 'play', 'palette'],
};
const PATHS: Record<string, string[]> = {
  layers: ['M12 3 3 7.5l9 4.5 9-4.5L12 3Z', 'm3 12 9 4.5L21 12', 'm3 16.5 9 4.5 9-4.5'],
  type: ['M4 7.5V5h16v2.5', 'M12 5v14', 'M9 19h6'],
  sparkles: ['M12 3l1.7 4.5L18 9.2l-4.3 1.7L12 15.4l-1.7-4.5L6 9.2l4.3-1.7L12 3Z', 'M18.3 15.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z'],
  palette: ['M12 3a9 9 0 1 0 0 18c1.1 0 1.9-.8 1.9-1.8 0-1.6 1.1-2.2 2.3-2.2H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z', 'M7.6 12.6h.01', 'M9.6 8.6h.01', 'M14.4 8.6h.01'],
  wave: ['M4 12h1.4', 'M8 8.2v7.6', 'M12 5v14', 'M16 8.2v7.6', 'M19.6 12H21'],
  play: ['M8 5.4v13.2L19 12 8 5.4Z'],
  crown: ['M4.5 17.6h15', 'M4.5 17.6 3.2 7.2l5 3.6L12 4.6l3.8 6.2 5-3.6-1.3 10.4Z'],
  close: ['M6.5 6.5l11 11', 'M17.5 6.5l-11 11'],
};
function Ico({ n, className, filled }: { n: string; className?: string; filled?: boolean }) {
  const d = PATHS[n] || PATHS.sparkles;
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filled ? 0 : 1.8}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {d.map((p, i) => <path key={i} d={p} />)}
    </svg>
  );
}
function ToolMark({ tool, className }: { tool: StudioGateKey; className?: string }) {
  const [bad, setBad] = useState(false);
  const src = TOOL_LOGOS[tool];
  if (!src || bad) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        {MARK[tool].map((p, i) => <path key={i} d={p} />)}
      </svg>
    );
  }
  return <img src={src} alt="" aria-hidden="true" draggable={false} className={className} onError={() => setBad(true)} />;
}
const GATE_CSS = [
  '.sg-scroll{scrollbar-width:thin;scrollbar-color:#8b5cf6 rgba(255,255,255,.05)}',
  '.sg-scroll::-webkit-scrollbar{width:10px;height:10px}',
  '.sg-scroll::-webkit-scrollbar-track{background:rgba(255,255,255,.04);border-radius:999px}',
  '.sg-scroll::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#22d3ee,#a855f7);border-radius:999px;border:2px solid rgba(8,10,24,.92)}',
  '.sg-scroll::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,#67e8f9,#c084fc)}',
  '@keyframes sgAurora{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(4%,-5%,0) scale(1.16)}}',
  '@keyframes sgIn{from{opacity:0;transform:translateY(18px) scale(.972)}to{opacity:1;transform:none}}',
  '@keyframes sgSheen{0%{background-position:-140% 0}100%{background-position:240% 0}}',
  '@keyframes sgStreak{0%,100%{opacity:.45}50%{opacity:1}}',
  '.sg-aurora{animation:sgAurora 16s ease-in-out infinite}',
  '.sg-in{animation:sgIn .38s cubic-bezier(.2,.8,.25,1) both}',
  '.sg-sheen{background-image:linear-gradient(100deg,transparent 22%,rgba(255,255,255,.12) 46%,transparent 70%);background-size:220% 100%;animation:sgSheen 2.8s linear infinite}',
  '.sg-streak{animation:sgStreak 5.5s ease-in-out infinite}',
  '@media (prefers-reduced-motion:reduce){.sg-aurora,.sg-sheen,.sg-in,.sg-streak{animation:none}}',
].join('\n');

export default function StudioPlusGate({ tool, onClose }: { tool: StudioGateKey; onClose: () => void }) {
  const { locale } = useI18n();
  const router = useRouter();
  const lang = (locale || 'es').split('-')[0];
  const C = STUDIO_GATE_COPY[tool][lang] ?? STUDIO_GATE_COPY[tool].es;
  const U = STUDIO_GATE_UI[lang] ?? STUDIO_GATE_UI.es;
  const A = ACCENT[tool];
  const vref = useRef<HTMLVideoElement>(null);
  const boxref = useRef<HTMLDivElement>(null);
  const [broken, setBroken] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', onKey, true);
    const t = window.setTimeout(() => boxref.current?.focus(), 40);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey, true); window.clearTimeout(t); };
  }, [onClose]);

  useEffect(() => {
    setBroken(false); setReady(false);
    const v = vref.current;
    if (!v) return;
    v.muted = true;
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }, [tool]);

  const goPlus = useCallback(() => {
    const pre = lang === 'es' ? '' : '/' + lang;
    onClose();
    router.push(pre + '/plus');
  }, [lang, onClose, router]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={C.lead + ' ' + U.brand}>
      <style>{GATE_CSS}</style>
      <div className="absolute inset-0 bg-[#03050e]/88 backdrop-blur-md" onClick={onClose} />
      <div ref={boxref} tabIndex={-1}
        className="sg-in sg-scroll relative max-h-[94dvh] w-full max-w-[1060px] overflow-y-auto rounded-[28px] outline-none"
        style={{
          background: 'linear-gradient(158deg,#0c1026 0%,#0a0d1f 46%,#100a22 100%) padding-box, linear-gradient(140deg,' + A.hi + '77,#8b5cf6aa 46%,#22d3ee66) border-box',
          border: '1.5px solid transparent',
          boxShadow: '0 44px 130px -34px ' + A.glow + ', 0 0 0 1px rgba(255,255,255,.04), 0 30px 90px rgba(0,0,0,.72)',
        }}>
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]">
          <div className="sg-aurora absolute -bottom-40 -left-24 h-[22rem] w-[30rem] rounded-full blur-[110px]" style={{ background: A.glow }} />
          <div className="sg-aurora absolute -right-28 -top-32 h-80 w-80 rounded-full blur-[100px]" style={{ background: 'rgba(124,58,237,.34)', animationDelay: '-6s' }} />
          <div className="sg-aurora absolute bottom-1/3 right-1/4 h-56 w-72 rounded-full blur-[95px]" style={{ background: 'rgba(34,211,238,.16)', animationDelay: '-11s' }} />
        </div>

        <button onClick={onClose} aria-label={U.close}
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-2xl border border-white/14 bg-white/[0.05] text-slate-200 backdrop-blur transition hover:border-white/30 hover:bg-white/12 hover:text-white">
          <Ico n="close" className="h-4 w-4" />
        </button>

        {/* cabecera: logo real + nombre + PLUS */}
        <div className="relative flex items-center justify-center gap-4 px-16 pt-7 sm:gap-6 sm:pt-8">
          <span className="sg-streak hidden h-px flex-1 sm:block" style={{ background: 'linear-gradient(90deg,transparent,' + A.hi + '55 55%,' + A.hi + ')' }} />
          <div className="flex shrink-0 items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border sm:h-[60px] sm:w-[60px]"
              style={{ borderColor: A.hi + '55', background: 'linear-gradient(155deg,' + A.soft + ',rgba(255,255,255,.02))', boxShadow: '0 10px 30px -12px ' + A.glow }}>
              <ToolMark key={tool} tool={tool} className="h-9 w-9 object-contain sm:h-10 sm:w-10" />
            </span>
            <h2 className="whitespace-nowrap text-[24px] font-black leading-none tracking-tight text-white sm:text-[30px]">
              {C.a} <span style={{ color: A.word }}>{C.b}</span>
            </h2>
            <span className="rounded-full border border-violet-300/45 bg-violet-500/15 px-3 py-1 text-[10px] font-black tracking-[0.14em] text-violet-100">{U.plus}</span>
          </div>
          <span className="sg-streak hidden h-px flex-1 sm:block" style={{ background: 'linear-gradient(270deg,transparent,' + A.hi + '55 55%,' + A.hi + ')', animationDelay: '-2.7s' }} />
        </div>

        {/* preview a todo el alto de la columna + texto con features chicos */}
        <div className="relative grid items-stretch gap-6 px-5 pt-6 sm:px-8 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,1fr)] lg:gap-8 lg:pt-7">
          <div className="aspect-video w-full overflow-hidden rounded-[22px] p-[1.6px] lg:aspect-auto lg:min-h-[340px]"
            style={{ background: 'linear-gradient(145deg,' + A.hi + 'cc,#8b5cf688 52%,' + A.hi + '33)', boxShadow: '0 30px 80px -28px ' + A.glow }}>
            <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-[#05070f]">
              {!broken ? (
                <video ref={vref} src={PREVIEWS[tool]} className="absolute inset-0 h-full w-full object-cover"
                  autoPlay muted loop playsInline preload="auto" disablePictureInPicture
                  onLoadedMetadata={() => setReady(true)}
                  onCanPlay={() => setReady(true)}
                  onError={() => setBroken(true)} />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3"
                  style={{ background: 'radial-gradient(120% 100% at 30% 0%,' + A.soft + ',#05070f 72%)' }}>
                  <div className="sg-sheen absolute inset-0" />
                  <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl border"
                    style={{ borderColor: A.hi + '55', background: A.soft }}>
                    <ToolMark key={'fb-' + tool} tool={tool} className="h-9 w-9 object-contain" />
                  </span>
                  <p className="relative px-6 text-center text-[11.5px] font-semibold text-slate-400">{U.fallback}</p>
                </div>
              )}
              {!ready && !broken && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#05070f]">
                  <div className="sg-sheen absolute inset-0" />
                  <p className="relative text-[11.5px] font-semibold text-slate-400">{U.loading}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="text-[28px] font-black leading-[1.12] tracking-tight text-white sm:text-[34px]">
              {C.lead}{' '}
              <span style={{ backgroundImage: 'linear-gradient(96deg,#c084fc,#818cf8 42%,#22d3ee)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{U.brand}</span>
            </h3>
            <p className="mt-4 text-[14px] leading-relaxed text-slate-300/85 sm:text-[15px]">{C.body}</p>
            <p className="mt-3.5 text-[14.5px] font-black leading-snug sm:text-[16px]" style={{ color: '#fbbf24' }}>{C.punch}</p>

            <div className="mt-6 grid grid-cols-4 gap-2.5">
              {C.f.map((label, i) => (
                <div key={i} className="group flex flex-col items-center gap-2 text-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border transition duration-300 group-hover:-translate-y-0.5"
                    style={{ borderColor: A.hi + '40', background: 'linear-gradient(160deg,' + A.soft + ',rgba(255,255,255,.02))', color: A.hi, boxShadow: '0 10px 24px -16px ' + A.glow }}>
                    <Ico n={FEATURE_ICONS[tool][i]} className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-semibold leading-tight text-slate-300/85">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* acciones */}
        <div className="relative flex flex-col gap-4 px-5 pb-7 pt-6 sm:grid sm:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] sm:px-8 sm:pb-8">
          <div className="order-2 flex flex-col items-center gap-2.5 sm:order-none">
            <button onClick={onClose}
              className="w-full rounded-2xl border border-white/14 bg-white/[0.035] py-[17px] text-[15.5px] font-black text-slate-100 transition hover:border-white/28 hover:bg-white/[0.08] hover:text-white">
              {U.later}
            </button>
            <p className="text-[11.5px] text-slate-400">{U.free}</p>
          </div>
          <button onClick={goPlus}
            className="group order-1 flex w-full items-center justify-center gap-3 rounded-2xl py-[17px] text-[16px] font-black text-white transition hover:brightness-110 sm:order-none sm:self-start"
            style={{ backgroundImage: 'linear-gradient(96deg,#d946ef,#8b5cf6 44%,#22d3ee)', boxShadow: '0 20px 50px -16px rgba(168,85,247,.9)' }}>
            <Ico n="crown" filled className="h-5 w-5 transition duration-300 group-hover:scale-110" />
            {U.discover}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
