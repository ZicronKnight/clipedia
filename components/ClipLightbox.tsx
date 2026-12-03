'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { createPortal } from 'react-dom';
import DownloadButton from './DownloadButton';

export type Clip = {
  id: string;
  title: string;
  slug: string;
  pack: string;
  keywords: string[];
  preview_path: string;
  free_path: string | null;
  hd_path: string | null;
  uhd_path: string | null;
  duration_s: number | null;
  orientation: string | null;
  created_at: string;
};

export const CDN_BASE = 'https://cdn.clipedia.net';
export const PACK_TITLES: Record<string, string> = {
  pack1: 'Tech & Abstract',
  pack2: 'Mystery & Documentary',
  pack3: 'Business & Finance',
  pack4: 'Sci-Fi & Fantasy',
  pack5: 'Aesthetic & Lo-Fi',
};
export const PACK_ORDER = ['pack1', 'pack2', 'pack3', 'pack4', 'pack5'];

function cdnUrl(p?: string | null) {
  if (!p) return '';
  const s = String(p).trim();
  if (/^https?:\/\//i.test(s)) return s;
  // "r2:pack5/x.mp4" -> "pack5/x.mp4". El marcador de proveedor no es parte de la key.
  const key = s.replace(/^[a-z0-9_-]+:/i, '').replace(/^\/+/, '');
  return CDN_BASE + '/' + key.replace(/ /g, '%20');
}
export function previewUrl(clip: Clip) {
  if (!clip.preview_path) return '';
  return cdnUrl(clip.preview_path);
}
export function norm(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
export type Orient = 'horizontal' | 'vertical' | 'cuadrado';
export function orientationOf(clip: Clip): Orient {
  const o = norm(clip.orientation || '');
  if (/vert|portrait|retrato|9.?16/.test(o)) return 'vertical';
  if (/square|cuadrad|1.?1/.test(o)) return 'cuadrado';
  return 'horizontal';
}
export function aspectOf(o: Orient) {
  return o === 'vertical' ? '9 / 16' : o === 'cuadrado' ? '1 / 1' : '16 / 9';
}
export function fmtDur(s: number | null) {
  if (!s || !Number.isFinite(s)) return '—';
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  return m > 0 ? `${m}:${String(r).padStart(2, '0')}` : `0:${String(r).padStart(2, '0')}`;
}

const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(' ');

export default function ClipLightbox({
  clip, index, total, onClose, onPrev, onNext, onKeyword,
}: {
  clip: Clip;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onKeyword: (k: string) => void;
}) {
  const { t } = useI18n();
  const vRef = useRef<HTMLVideoElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);
  const [muted, setMuted] = useState(true);
  const [loop, setLoop] = useState(true);
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [vp, setVp] = useState({ w: 0, h: 0 });

  const orient = orientationOf(clip);
  const src = previewUrl(clip);

  useEffect(() => { setMounted(true); }, []);

  /* Viewport REAL: clientWidth ignora el desborde horizontal de la página,
     que en móvil ensancha el layout viewport y rompe vw / inset-0 / porcentajes. */
  useLayoutEffect(() => {
    const measure = () => {
      const w = document.documentElement.clientWidth || window.innerWidth;
      const h = Math.round(window.visualViewport?.height || window.innerHeight);
      setVp((p) => (p.w === w && Math.abs(p.h - h) < 2 ? p : { w, h }));
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    window.visualViewport?.addEventListener('resize', measure);
    window.visualViewport?.addEventListener('scroll', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
      window.visualViewport?.removeEventListener('resize', measure);
      window.visualViewport?.removeEventListener('scroll', measure);
    };
  }, []);

  /* Congelar el documento colapsa el ensanchamiento y bloquea el scroll del fondo */
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = { ho: html.style.overflow, hw: html.style.width, bo: body.style.overflow };
    html.style.overflow = 'hidden';
    html.style.width = '100%';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev.ho;
      html.style.width = prev.hw;
      body.style.overflow = prev.bo;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); onPrev(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); onNext(); }
      else if (e.key === ' ') {
        e.preventDefault();
        const v = vRef.current; if (!v) return;
        if (v.paused) void v.play().catch(() => {}); else v.pause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    setCur(0); setDur(0); setReady(false); setPlaying(true); setCopied(false);
    const v = vRef.current;
    if (v) { v.currentTime = 0; void v.play().catch(() => {}); }
  }, [clip.id]);

  const toggle = useCallback(() => {
    const v = vRef.current; if (!v) return;
    if (v.paused) void v.play().catch(() => {}); else v.pause();
  }, []);

  const share = async () => {
    const url = `${location.origin}${location.pathname}?clip=${encodeURIComponent(clip.slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(t('lightbox.copyPrompt'), url);
    }
  };

  const full = () => {
    const el = boxRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void el.requestFullscreen?.().catch(() => {});
  };

  const pct = dur > 0 ? (cur / dur) * 100 : 0;
  const isMobile = vp.w > 0 && vp.w < 640;
  const videoMax = vp.h > 0
    ? Math.round(vp.h * (isMobile ? (orient === 'vertical' ? 0.46 : 0.34) : (orient === 'vertical' ? 0.66 : 0.62)))
    : 320;

  const scrimStyle: React.CSSProperties = {
    left: 0, top: 0,
    width: vp.w || '100%',
    height: vp.h || '100%',
  };

  const panelStyle: React.CSSProperties = isMobile
    ? {
        left: 0, top: 0,
        width: vp.w || '100%',
        height: vp.h || '100%',
        borderRadius: 0,
        background: 'linear-gradient(#070d1a,#050a14) padding-box, linear-gradient(135deg,#22d3ee,#8b5cf6,#ec4899) border-box',
        animation: 'clSheet 220ms cubic-bezier(.16,1,.3,1)',
      }
    : {
        left: Math.max(0, Math.round(((vp.w || 0) - Math.min(1180, Math.max(320, (vp.w || 0) - 32))) / 2)),
        top: Math.max(0, Math.round(((vp.h || 0) - Math.min(vp.h ? vp.h - 32 : 720, vp.h ? vp.h - 32 : 720)) / 2)),
        width: Math.min(1180, Math.max(320, (vp.w || 0) - 32)),
        maxHeight: Math.max(320, (vp.h || 0) - 32),
        borderRadius: 16,
        background: 'linear-gradient(#070d1a,#050a14) padding-box, linear-gradient(135deg,#22d3ee,#8b5cf6,#ec4899) border-box',
        animation: 'clIn 200ms cubic-bezier(.16,1,.3,1)',
      };

  if (!mounted || vp.w === 0) return null;

  return createPortal(
    <>
      <style>{`
        .cl-scroll::-webkit-scrollbar{width:8px;height:8px}
        .cl-scroll::-webkit-scrollbar-track{background:#0a1020;border-radius:8px}
        .cl-scroll::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#22d3ee,#8b5cf6);border-radius:8px}
        .cl-scroll::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,#67e8f9,#a78bfa)}
        .cl-scroll{scrollbar-width:thin;scrollbar-color:#8b5cf6 #0a1020}
        @keyframes clIn{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}
        @keyframes clSheet{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
      `}</style>

      <div className="fixed z-[300] bg-black/90 backdrop-blur-md" style={scrimStyle} onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={clip.title}
        onClick={(e) => e.stopPropagation()}
        className="fixed z-[301] flex flex-col overflow-hidden border-2 border-transparent shadow-2xl"
        style={panelStyle}
      >
        {/* CABECERA · siempre visible, el cierre nunca queda fuera de pantalla */}
        <div className="flex shrink-0 items-center gap-2 border-b border-slate-800 px-3 py-2.5">
          <span className="shrink-0 rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
            {index + 1} / {total}
          </span>
          <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-white sm:text-[15px]">{clip.title}</p>
          <button
            type="button" onClick={share}
            title={t('lightbox.share')}
            className={cx('hidden h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-bold transition sm:flex',
              copied ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400 hover:text-cyan-200')}
          >
            {copied ? t('lightbox.linkCopied') : '🔗 ' + t('lightbox.share')}
          </button>
          <button
            type="button" onClick={onClose} aria-label={t('lightbox.close')}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-[13px] font-black text-slate-300 transition hover:border-rose-400 hover:text-rose-300 active:scale-95"
          >✕</button>
        </div>

        <div className={cx('cl-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain', !isMobile && 'lg:flex lg:overflow-hidden')}>
          {/* REPRODUCTOR */}
          <div className={cx('flex min-w-0 flex-col bg-black', !isMobile && 'lg:flex-1')}>
            <div ref={boxRef} className="relative flex w-full items-center justify-center bg-black">
              <video
                ref={vRef}
                key={clip.id}
                src={src}
                autoPlay loop={loop} muted={muted} playsInline
                preload="auto"
                controlsList="nodownload noremoteplayback"
                disablePictureInPicture
                onContextMenu={(e) => e.preventDefault()}
                onLoadedMetadata={(e) => { setDur(e.currentTarget.duration || 0); setReady(true); }}
                onTimeUpdate={(e) => setCur(e.currentTarget.currentTime)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onClick={toggle}
                className="block w-full cursor-pointer object-contain"
                style={{ maxHeight: videoMax }}
              />
              {!ready && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="h-7 w-7 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
                </div>
              )}
              {total > 1 && (
                <>
                  <button type="button" onClick={onPrev} aria-label={t('lightbox.prev')}
                    className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur transition hover:border-cyan-400 hover:bg-black/80 active:scale-90">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m15 18-6-6 6-6" /></svg>
                  </button>
                  <button type="button" onClick={onNext} aria-label={t('lightbox.next')}
                    className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur transition hover:border-cyan-400 hover:bg-black/80 active:scale-90">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m9 18 6-6-6-6" /></svg>
                  </button>
                </>
              )}
            </div>

            {/* CONTROLES · las tres capas comparten centro exacto */}
            <div className="flex shrink-0 items-center gap-2 border-t border-slate-800 bg-[#070d1a] px-3 py-2.5">
              <button type="button" onClick={toggle} aria-label={playing ? t('lightbox.pause') : t('lightbox.play')}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/50 bg-cyan-500/15 text-cyan-200 transition hover:bg-cyan-500/30 active:scale-90">
                {playing
                  ? <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>
                  : <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-4 w-4"><path d="M8 5v14l11-7z" /></svg>}
              </button>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-400">{fmtDur(cur)}</span>
              <div className="group relative flex h-5 min-w-0 flex-1 items-center">
                <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-slate-700" />
                <div className="pointer-events-none absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500" style={{ width: pct + '%' }} />
                <div className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#04101f] bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.9)] transition-transform group-hover:scale-110" style={{ left: pct + '%' }} />
                <input
                  type="range" min={0} max={Math.max(dur, 0.1)} step={0.05} value={cur}
                  onChange={(ev) => { const v = vRef.current; if (v) { v.currentTime = Number(ev.target.value); setCur(Number(ev.target.value)); } }}
                  className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0"
                  aria-label={t('lightbox.progress')}
                />
              </div>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-500">{fmtDur(dur || clip.duration_s)}</span>
              <button type="button" onClick={() => { const v = vRef.current; const n = !muted; setMuted(n); if (v) v.muted = n; }}
                title={muted ? t('lightbox.unmute') : t('lightbox.mute')}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-[13px] transition hover:border-cyan-400">
                {muted ? '🔇' : '🔊'}
              </button>
              <button type="button" onClick={() => { const v = vRef.current; const n = !loop; setLoop(n); if (v) v.loop = n; }}
                title={loop ? t('lightbox.loopOn') : t('lightbox.loopOnce')}
                className={cx('hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-[13px] transition sm:flex',
                  loop ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200' : 'border-slate-700 bg-slate-900 text-slate-400')}>
                🔁
              </button>
              <button type="button" onClick={full} title={t('lightbox.fullscreen')}
                className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200 sm:flex">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-3.5 w-3.5"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" /></svg>
              </button>
            </div>
            <p className="shrink-0 bg-[#070d1a] px-3 pb-2 text-[10px] leading-snug text-slate-500">
              {t('lightbox.previewNote')}
            </p>
          </div>

          {/* DESCARGAS + METADATA */}
          <aside
            className={cx('w-full shrink-0 space-y-4 border-t border-slate-800 p-4', !isMobile && 'lg:w-[330px] lg:overflow-y-auto lg:border-l lg:border-t-0 cl-scroll')}
            style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
          >
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-cyan-300">{t('lightbox.download')}</p>
              <div className="mt-2">
                <DownloadButton
                  clipId={clip.id}
                  clipTitle={clip.slug}
                  freePath={clip.free_path}
                  hdPath={clip.hd_path}
                  uhdPath={clip.uhd_path}
                />
              </div>
            </div>

            <div className="space-y-1.5 border-t border-slate-800 pt-3 text-[11px]">
              <div className="flex justify-between gap-3">
                <span className="shrink-0 text-slate-500">{t('lightbox.collection')}</span>
                <span className="min-w-0 truncate text-right font-bold text-slate-200">{t('packs.' + clip.pack)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="shrink-0 text-slate-500">{t('lightbox.duration')}</span>
                <span className="font-mono font-bold text-slate-200">{fmtDur(clip.duration_s)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="shrink-0 text-slate-500">{t('lightbox.format')}</span>
                <span className="font-bold capitalize text-slate-200">{orient === 'horizontal' ? t('gallery.horizontal') : orient === 'vertical' ? t('gallery.vertical') : t('gallery.square')}</span>
              </div>
            </div>

            {clip.keywords?.length > 0 && (
              <div className="border-t border-slate-800 pt-3">
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-500">{t('lightbox.keywords')}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {clip.keywords.slice(0, 14).map((k) => (
                    <button key={k} type="button" onClick={() => onKeyword(k)}
                      className="rounded-full border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-[10px] font-semibold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">
                      {k}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2 border-t border-slate-800 pt-3">
              <button type="button" onClick={share}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-[11px] font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200 sm:hidden">
                {copied ? t('lightbox.linkCopied') : t('lightbox.shareClip')}
              </button>
              <a href="/studio"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-2.5 text-center text-[11px] font-black text-[#04101f] transition hover:brightness-110">
                {t('lightbox.editCta')}
              </a>
              <p className="text-center text-[9px] leading-relaxed text-slate-600">
                {t('lightbox.royaltyFree')}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>,
    document.body
  );
}