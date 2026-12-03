'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { createClient } from '@/lib/supabase';
import ClipLightbox, {
  Clip, PACK_TITLES, PACK_ORDER, previewUrl, norm, orientationOf, aspectOf, fmtDur, Orient,
} from './ClipLightbox';

type SortKey = 'recientes' | 'duracion' | 'az';
type OrientFilter = 'todos' | Orient;
const SUGERENCIAS = ['neon', 'rain', 'night', 'macro', 'cozy', 'space'];
const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(' ');

/* ══════════ TARJETA: el video ES la tarjeta ══════════ */
function ClipCard({ clip, onOpen, registerVideo }: {
  clip: Clip;
  onOpen: () => void;
  registerVideo: (id: string, el: HTMLVideoElement | null) => void;
}) {
  const vRef = useRef<HTMLVideoElement>(null);
  const [ratio, setRatio] = useState(aspectOf(orientationOf(clip)));
  const orient = orientationOf(clip);

  return (
    <button
      type="button"
      onClick={onOpen}
      data-clip-card={clip.id}
      className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl bg-slate-900 text-left ring-1 ring-white/5 transition duration-300 hover:ring-2 hover:ring-cyan-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:mb-4"
      title={clip.title}
    >
      <div className="relative w-full" style={{ aspectRatio: ratio }}>
        <video
          ref={(el) => { vRef.current = el; registerVideo(clip.id, el); }}
          src={`${previewUrl(clip)}#t=0.5`}
          muted loop playsInline preload="metadata"
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            if (v.videoWidth && v.videoHeight) setRatio(`${v.videoWidth} / ${v.videoHeight}`);
          }}
          onMouseEnter={(e) => { void e.currentTarget.play().catch(() => {}); }}
          onMouseLeave={(e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 0.5; }}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />

        {/* Duración + orientación, siempre visibles */}
        <span className="pointer-events-none absolute right-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
          {fmtDur(clip.duration_s)}
        </span>
        {orient === 'vertical' && (
          <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-cyan-300 backdrop-blur-sm">
            9:16
          </span>
        )}

        {/* Overlay: en touch siempre visible, en desktop aparece al hover */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pb-2.5 pt-8 transition-opacity duration-300 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
          <p className="truncate text-[12px] font-bold text-white drop-shadow">{clip.title}</p>
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-[10px] text-slate-300">
              {clip.keywords?.slice(0, 3).join(' · ') || PACK_TITLES[clip.pack] || clip.pack}
            </p>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-[#04101f]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default function Gallery() {
  const { t } = useI18n();
  const [clips, setClips] = useState<Clip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [activePack, setActivePack] = useState('todos');
  const [orient, setOrient] = useState<OrientFilter>('todos');
  const [sort, setSort] = useState<SortKey>('recientes');
  const [openId, setOpenId] = useState<string | null>(null);
  const supabase = createClient();

  const videosRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const registerVideo = useCallback((id: string, el: HTMLVideoElement | null) => {
    if (el) videosRef.current.set(id, el);
    else videosRef.current.delete(id);
  }, []);

  /* ══════════ CARGA ══════════ */
  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('clips').select('*').eq('is_published', true)
        .order('created_at', { ascending: false });
      if (error) { console.error('Error Supabase:', error); setError(error.message); }
      else if (data) setClips(data as Clip[]);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ══════════ ENLACE PROFUNDO ?clip=slug ══════════ */
  useEffect(() => {
    if (loading || !clips.length) return;
    const slug = new URLSearchParams(window.location.search).get('clip');
    if (!slug) return;
    const found = clips.find((c) => c.slug === slug);
    if (found) setOpenId(found.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, clips]);

  const openClip = useCallback((c: Clip) => {
    setOpenId(c.id);
    const u = new URL(window.location.href);
    u.searchParams.set('clip', c.slug);
    window.history.replaceState(null, '', u.toString());
  }, []);

  const closeClip = useCallback(() => {
    setOpenId(null);
    const u = new URL(window.location.href);
    u.searchParams.delete('clip');
    window.history.replaceState(null, '', u.toString());
  }, []);

  /* ══════════ FILTROS ══════════ */
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of clips) m[c.pack] = (m[c.pack] || 0) + 1;
    return m;
  }, [clips]);

  const orientCounts = useMemo(() => {
    const m: Record<string, number> = { horizontal: 0, vertical: 0, cuadrado: 0 };
    for (const c of clips) m[orientationOf(c)]++;
    return m;
  }, [clips]);

  const filtered = useMemo(() => {
    const q = norm(query.trim());
    let list = clips;
    if (activePack !== 'todos') list = list.filter((c) => c.pack === activePack);
    if (orient !== 'todos') list = list.filter((c) => orientationOf(c) === orient);
    if (q) {
      list = list.filter((c) =>
        norm([c.title, c.slug, (c.keywords || []).join(' '), t('packs.' + c.pack)].join(' ')).includes(q)
      );
    }
    const s = [...list];
    if (sort === 'duracion') s.sort((a, b) => (b.duration_s ?? 0) - (a.duration_s ?? 0));
    else if (sort === 'az') s.sort((a, b) => a.title.localeCompare(b.title));
    else s.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
    return s;
  }, [clips, query, activePack, orient, sort]);

  const isFiltering = query.trim() !== '' || activePack !== 'todos' || orient !== 'todos';

  /* ══════════ MÓVIL: un solo video vivo a la vez ══════════ */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(hover: hover)').matches) return; // desktop usa hover
    if (openId) { videosRef.current.forEach((v) => v.pause()); return; }
    const io = new IntersectionObserver(
      (entries) => {
        let best: IntersectionObserverEntry | null = null;
        for (const e of entries) if (e.isIntersecting && (!best || e.intersectionRatio > best.intersectionRatio)) best = e;
        const bestId = best ? (best.target as HTMLElement).dataset.clipCard : null;
        videosRef.current.forEach((v, id) => {
          if (id === bestId) { void v.play().catch(() => {}); }
          else if (!v.paused) { v.pause(); }
        });
      },
      { threshold: [0.35, 0.6, 0.85] }
    );
    const t = window.setTimeout(() => {
      document.querySelectorAll('[data-clip-card]').forEach((el) => io.observe(el));
    }, 350);
    return () => { window.clearTimeout(t); io.disconnect(); };
  }, [filtered, openId]);

  const openIndex = openId ? filtered.findIndex((c) => c.id === openId) : -1;
  const openClipObj = openId ? clips.find((c) => c.id === openId) ?? null : null;
  const navList = openIndex >= 0 ? filtered : clips;
  const navIndex = openClipObj ? navList.findIndex((c) => c.id === openClipObj.id) : -1;

  const step = useCallback((dir: -1 | 1) => {
    if (!openClipObj || navList.length === 0) return;
    const i = navList.findIndex((c) => c.id === openClipObj.id);
    const next = navList[(i + dir + navList.length) % navList.length];
    if (next) openClip(next);
  }, [openClipObj, navList, openClip]);

  const chip = (active: boolean) => cx(
    'shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-bold transition',
    active
      ? 'bg-gradient-to-r from-cyan-400 to-violet-500 text-[#04101f] shadow-[0_0_14px_rgba(34,211,238,0.3)]'
      : 'border border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-400 hover:text-cyan-200'
  );

  if (loading) {
    return (
      <div className="columns-1 gap-3 sm:columns-2 sm:gap-4 lg:columns-3 xl:columns-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="mb-3 break-inside-avoid animate-pulse rounded-xl bg-slate-800/60 sm:mb-4"
            style={{ aspectRatio: i % 4 === 1 ? '9 / 16' : '16 / 9' }} />
        ))}
      </div>
    );
  }

  return (
    <div className="w-full">
      <style>{`.gal-nobar::-webkit-scrollbar{display:none}.gal-nobar{-ms-overflow-style:none;scrollbar-width:none}`}</style>

      {/* ══════════ BARRA STICKY DE BÚSQUEDA + FILTROS ══════════ */}
      <div className="sticky top-0 z-40 -mx-4 mb-4 border-b border-slate-800/80 bg-[#050b18]/92 px-4 pb-2.5 pt-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('gallery.searchPlaceholder')}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900/80 pl-10 pr-9 text-[13px] text-slate-100 placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25"
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label={t('gallery.clearSearch')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded px-1 text-[13px] font-bold text-slate-500 transition hover:text-white">✕</button>
            )}
          </div>
          <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
            <label data-orient-select="true" title={t('gallery.aspect')} className="flex h-11 min-w-0 flex-1 flex-col justify-center rounded-xl border border-slate-700 bg-slate-900/70 px-2.5 sm:hidden">
              <span className="text-[8px] font-black uppercase leading-none tracking-[0.12em] text-slate-500">{t('gallery.aspect')}</span>
              <select
                value={orient}
                onChange={(e) => setOrient(e.target.value as OrientFilter)}
                aria-label={t('gallery.aspect')}
                className="mt-1 w-full appearance-none bg-transparent text-[12px] font-bold leading-none text-cyan-200 outline-none"
              >
                <option value="todos">{t('gallery.allF')}</option>
                <option value="horizontal">{t('gallery.horizontal')} · 16:9</option>
                <option value="vertical">{t('gallery.vertical')} · 9:16</option>
                <option value="cuadrado">{t('gallery.square')} · 1:1</option>
              </select>
            </label>
            <div className="gal-nobar hidden min-w-0 items-center gap-1 overflow-x-auto rounded-xl border border-slate-700 bg-slate-900/70 p-1 sm:flex sm:flex-none">
              {([
                ['todos', t('gallery.all')],
                ['horizontal', '▭ ' + t('gallery.horizontal')],
                ['vertical', '▯ ' + t('gallery.vertical')],
                ['cuadrado', '◻ ' + t('gallery.square')],
              ] as [OrientFilter, string][]).map(([k, label]) => (
                <button key={k} onClick={() => setOrient(k)}
                  title={k === 'todos' ? 'Todas las orientaciones' : `${orientCounts[k] ?? 0} clips`}
                  className={cx('shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition',
                    orient === k ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/50' : 'text-slate-400 hover:text-slate-200')}>
                  {label}
                </button>
              ))}
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label={t('gallery.sortLabel')}
              className="h-11 shrink-0 rounded-xl border border-slate-700 bg-slate-900/80 px-2.5 text-[12px] font-semibold text-slate-300 outline-none transition focus:border-cyan-400">
              <option value="recientes">{t('gallery.sortRecent')}</option>
              <option value="duracion">{t('gallery.sortLongest')}</option>
              <option value="az">{t('gallery.sortAZ')}</option>
            </select>
          </div>
        </div>

        {/* Chips de colecciones */}
        <div className="gal-nobar mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5">
          <button onClick={() => setActivePack('todos')} className={chip(activePack === 'todos')}>
            Todos <span className="opacity-70">{clips.length}</span>
          </button>
          {PACK_ORDER.filter((p) => counts[p]).map((p) => (
            <button key={p} onClick={() => setActivePack(activePack === p ? 'todos' : p)} className={chip(activePack === p)}>
              {t('packs.' + p)} <span className="opacity-70">{counts[p]}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-rose-500/30 bg-rose-950/40 p-3 text-center text-[12px] text-rose-300">
          {t('gallery.supabaseError')} {error}
        </p>
      )}

      {/* ══════════ RESULTADO ══════════ */}
      {clips.length === 0 ? (
        <p className="py-16 text-center text-slate-400">{t('gallery.empty')}</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-12 text-center">
          <p className="text-4xl">🥐</p>
          <p className="mt-3 font-bold text-white">
            {t('gallery.noResults')}{query.trim() ? ` para “${query.trim()}”` : ' ' + t('gallery.withFilters')}
          </p>
          <p className="mt-1 text-[12px] text-slate-400">{t('gallery.tryThese')}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SUGERENCIAS.map((s) => (
              <button key={s} onClick={() => { setQuery(s); setActivePack('todos'); setOrient('todos'); }} className={chip(false)}>{s}</button>
            ))}
          </div>
          {isFiltering && (
            <button onClick={() => { setQuery(''); setActivePack('todos'); setOrient('todos'); }}
              className="mt-5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-[12px] font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">
              {t('gallery.clearFilters')}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-baseline justify-between gap-3 px-0.5">
            <h2 className="min-w-0 truncate text-[15px] font-bold text-white sm:text-[17px]">
              {query.trim()
                ? <>{t('gallery.resultsFor')} <span className="text-cyan-400">“{query.trim()}”</span></>
                : activePack !== 'todos'
                  ? t('packs.' + activePack)
                  : orient !== 'todos'
                    ? `Clips ${orient === 'vertical' ? 'verticales' : orient === 'cuadrado' ? 'cuadrados' : 'horizontales'}`
                    : t('gallery.allClips')}
            </h2>
            <span className="shrink-0 font-mono text-[11px] text-slate-500">
              {filtered.length} {filtered.length === 1 ? t('gallery.clip') : t('gallery.clips')}
            </span>
          </div>

          {/* Masonry por columnas CSS: cada clip conserva su aspecto real */}
          <div className="columns-1 gap-3 sm:columns-2 sm:gap-4 lg:columns-3 xl:columns-4">
            {filtered.map((c) => (
              <ClipCard key={c.id} clip={c} onOpen={() => openClip(c)} registerVideo={registerVideo} />
            ))}
          </div>
        </>
      )}

      {openClipObj && (
        <ClipLightbox
          clip={openClipObj}
          index={navIndex >= 0 ? navIndex : 0}
          total={navList.length || 1}
          onClose={closeClip}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          onKeyword={(k) => { setQuery(k); setActivePack('todos'); setOrient('todos'); closeClip(); }}
        />
      )}
    </div>
  );
}