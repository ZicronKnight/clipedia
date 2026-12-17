'use client';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LocaleLink as Link } from '@/lib/i18n';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';
import LocalePicker from './LocalePicker';
import { useI18n } from '@/lib/i18n';
import { usePlan, shrinkAvatar, msUntilReset, fmtCountdown, limitFor, type QuotaKind } from '@/lib/plan';

const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(' ');

const NAV_ITEMS: { href: string; key: string; exact: boolean; viewBox: string; paths: string[] }[] = [
  {
    href: '/', key: 'nav.clips', exact: true, viewBox: '0 0 24 24',
    paths: [
      'M4 8H2v12c0 1.103.897 2 2 2h12v-2H4V8z',
      'M20 2H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-9 12V6l7 4-7 4z',
    ],
  },
  {
    href: '/studio', key: 'nav.studio', exact: false, viewBox: '0 0 128 128',
    paths: [
      'm 21.96875,16.9375 -3.9375,14.71875 65.53125,17.5625 -66.375,0 0,61.84375 91.96875,0 0,-61.84375 -0.59375,0 2.25,-8.46875 -88.84375,-23.8125 z m 7.1875,5.34375 7.5,2 -2.09375,8.40625 -7.4375,-2 2.03125,-8.40625 z m 12.53125,3.34375 7.46875,2 -2.0625,8.40625 -7.5,-2 2.09375,-8.40625 z m 12.5,3.375 7.5,2 -2.09375,8.375 -7.46875,-2 L 54.1875,29 z m 12.53125,3.34375 7.4375,2 -2.03125,8.40625 -7.5,-2 2.09375,-8.40625 z m 12.5,3.34375 7.46875,2 -2.0625,8.40625 -7.5,-2 2.09375,-8.40625 z m 20.96875,8.03125 c 1.61263,0 2.9375,1.29362 2.9375,2.90625 0,1.61263 -1.32487,2.90625 -2.9375,2.90625 -1.61263,0 -2.90625,-1.29362 -2.90625,-2.90625 0,-1.61263 1.29362,-2.90625 2.90625,-2.90625 z M 25.5,55.75 l 7.75,0 4.75,11.3125 -7.71875,0 L 25.5,55.75 z m 12.96875,0 7.71875,0 4.78125,11.3125 -7.75,0 -4.75,-11.3125 z m 12.9375,0 7.75,0 4.75,11.3125 -7.71875,0 L 51.40625,55.75 z m 12.96875,0 7.71875,0 4.78125,11.3125 -7.75,0 -4.75,-11.3125 z m 12.9375,0 7.75,0 4.75,11.3125 -7.75,0 -4.75,-11.3125 z M 25.5,79.03125 l 64.3125,0 0,5.96875 -64.3125,0 0,-5.96875 z m 0,16.09375 64.3125,0 0,5.9375 -64.3125,0 0,-5.9375 z',
    ],
  },
  {
    href: '/conversor', key: 'nav.converter', exact: false, viewBox: '0 0 358.25 358.25',
    paths: [
      'M160.051,52.124l-35.291,6.213c-2.888,0.509-5.076,2.281-5.852,4.741c-0.775,2.459,0,5.166,2.074,7.24l2.916,2.917l-23.094,23.094c-3.51,3.509-3.51,9.219,0,12.728l11.348,11.348c1.696,1.697,3.956,2.632,6.363,2.632c2.408,0,4.668-0.936,6.363-2.632l23.096-23.096l2.918,2.918c1.959,1.96,3.969,2.371,5.31,2.371c2.782,0,5.925-1.9,6.673-6.148l6.214-35.289c0.422-2.403-0.171-4.776-1.627-6.511C165.731,52.588,162.917,51.619,160.051,52.124z',
      'M251.214,256.138c-1.696-1.697-3.956-2.632-6.363-2.632s-4.667,0.935-6.363,2.632l-23.096,23.094l-2.919-2.917c-1.958-1.959-3.968-2.37-5.309-2.37c-2.782,0-5.925,1.9-6.673,6.148l-6.212,35.286c-0.424,2.403,0.169,4.777,1.625,6.513c1.42,1.691,3.561,2.662,5.873,2.662c0,0,0,0,0.001,0c0.506,0,1.023-0.046,1.537-0.137l35.288-6.212c2.89-0.508,5.078-2.28,5.854-4.74c0.776-2.46,0.002-5.167-2.073-7.241l-2.916-2.917l23.092-23.093c1.697-1.697,2.633-3.957,2.633-6.365c0-2.407-0.935-4.667-2.632-6.363L251.214,256.138z',
      'M141.586,196.525l-55.859-46.263c-4.907-4.039-13.035-7.085-18.906-7.085H14.417C6.602,143.178,0,149.865,0,157.78c0,0,0.1,185.026,0.1,185.997c0,7.17,4.974,12.177,12.095,12.177c4.441,0,123.952,0.118,123.952,0.118h0.001c7.776,0,14.102-6.42,14.102-14.31V215.05C150.25,208.553,146.524,200.588,141.586,196.525z M81.25,201.369v-38.374l49.395,42.183H85.206C83.469,205.178,81.25,203.042,81.25,201.369z M66.82,144.178c0.001,0,0.001,0,0.001,0S66.821,144.178,66.82,144.178L66.82,144.178z M149.25,215.05l0-0.004L149.25,215.05L149.25,215.05z',
      'M349.587,55.985l-55.86-46.493c-4.31-3.546-12.4-7.315-18.906-7.315h-52.403C214.602,2.178,208,8.97,208,17.01c0,0,0.1,185.142,0.1,186.112c0,8.032,6.084,12.234,12.095,12.234c4.391,0,122.758,0.145,123.952,0.146h0.001c7.776,0,14.103-6.406,14.103-14.281V74.51C358.25,68.013,354.524,60.048,349.587,55.985z M289.25,60.828V22.446l49.385,41.731h-45.429C291.516,64.178,289.25,62.522,289.25,60.828z M274.82,3.178c0.001,0,0.002,0,0.003,0C274.822,3.178,274.821,3.178,274.82,3.178L274.82,3.178z M357.25,201.222c0,0.002,0,0.004,0,0.004S357.25,201.224,357.25,201.222L357.25,201.222z',
    ],
  },
  {
    href: '/plus', key: 'nav.plus', exact: false, viewBox: '0 0 32 32',
    paths: [
      'M2.016 28q0 0.832 0.576 1.44t1.408 0.576h14.016v-0.352q-1.792-0.608-2.912-2.176t-1.088-3.488q0-2.016 1.184-3.584t3.072-2.112q0.384-1.216 1.216-2.176t2.016-1.504q0.512-1.376 0.512-2.624v-1.984q0-3.328-2.368-5.664t-5.632-2.336-5.664 2.336-2.336 5.664v1.984q0 2.112 1.024 3.904t2.784 2.912q-1.504 0.544-2.912 1.504t-2.496 2.144-1.76 2.624-0.64 2.912zM18.016 24q0 0.832 0.576 1.44t1.408 0.576h2.016v1.984q0 0.864 0.576 1.44t1.408 0.576 1.408-0.576 0.608-1.44v-1.984h1.984q0.832 0 1.408-0.576t0.608-1.44-0.608-1.408-1.408-0.576h-1.984v-2.016q0-0.832-0.608-1.408t-1.408-0.576-1.408 0.576-0.576 1.408v2.016h-2.016q-0.832 0-1.408 0.576t-0.576 1.408z',
    ],
  },
];

function NavIcon({ item, className }: { item: { viewBox: string; paths: string[] }; className?: string }) {
  return (
    <svg viewBox={item.viewBox} fill="currentColor" className={className} aria-hidden="true">
      {item.paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

function Ring({ value, max, size = 26, stroke = 3 }: { value: number; max: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const hue = pct === 0 ? '#fb7185' : pct <= 0.4 ? '#fbbf24' : '#22d3ee';
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0 -rotate-90" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1e293b" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={hue} strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
        style={{ transition: 'stroke-dashoffset 420ms cubic-bezier(.16,1,.3,1), stroke 300ms' }} />
    </svg>
  );
}

function Meter({ kind, label, used, plan }: { kind: QuotaKind; label: string; used: number; plan: 'free' | 'plus' }) {
  const { t } = useI18n();
  const max = limitFor(kind);
  const left = Math.max(0, max - used);
  const plus = plan === 'plus';
  const note = plus
    ? t('header.allUnlocked')
    : left === 0
      ? t('header.spentToday')
      : t('header.leftToday', { n: left, max });
  return (
    <div className="rounded-xl border border-[#1c3350] bg-[#08142a]/80 p-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">{label}</span>
        {plus ? (
          <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text font-mono text-[11px] font-black text-transparent">
            {t('header.unlimited')}
          </span>
        ) : (
          <span className={cx('font-mono text-[11px] font-black', left === 0 ? 'text-rose-300' : left <= 1 ? 'text-amber-300' : 'text-cyan-300')}>
            {used}<span className="text-slate-600">/{max}</span>
          </span>
        )}
      </div>
      <div className="mt-2 flex gap-1">
        {Array.from({ length: max }).map((_, i) => {
          const spent = !plus && i < used;
          return (
            <span key={i} className={cx('h-1.5 flex-1 rounded-full transition-all duration-300',
              plus ? 'bg-gradient-to-r from-violet-400 to-fuchsia-400'
                : spent ? 'bg-slate-700'
                  : 'bg-gradient-to-r from-cyan-400 to-sky-400 shadow-[0_0_6px_rgba(34,211,238,0.5)]')} />
          );
        })}
      </div>
      <p className="mt-1.5 text-[9.5px] leading-tight text-slate-500">{note}</p>
    </div>
  );
}

export default function SiteHeader() {
  const pathname = usePathname() || '/';
  const plan = usePlan();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [countdown, setCountdown] = useState('—');
  const [mounted, setMounted] = useState(false);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const fileRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const navBtnRef = useRef<HTMLButtonElement>(null);
  const navPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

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

  useEffect(() => {
    setCountdown(fmtCountdown(msUntilReset()));
    const id = window.setInterval(() => setCountdown(fmtCountdown(msUntilReset())), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => { setOpen(false); setMobileNav(false); }, [pathname]);

  useEffect(() => {
    if (!open) return;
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
  }, [open]);

  useEffect(() => {
    if (!open && !mobileNav) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setMobileNav(false); } };
    const onDown = (e: Event) => {
      const n = e.target as Node | null;
      if (!n) return;
      if (panelRef.current?.contains(n)) return;
      if (btnRef.current?.contains(n)) return;
      if (navPanelRef.current?.contains(n)) return;
      if (navBtnRef.current?.contains(n)) return;
      setOpen(false);
      setMobileNav(false);
    };
    window.addEventListener('keydown', onKey);
    if (typeof window.PointerEvent === 'function') {
      document.addEventListener('pointerdown', onDown);
      return () => {
        window.removeEventListener('keydown', onKey);
        document.removeEventListener('pointerdown', onDown);
      };
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open, mobileNav]);

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(null), 2600); };

  const pickAvatar = useCallback(async (f: File | null) => {
    if (!f) return;
    if (!plan.userId) { flash(t('header.needLoginPhoto')); return; }
    if (!f.type.startsWith('image/')) { flash(t('header.pickImage')); return; }
    setUploading(true);
    try {
      const url = await shrinkAvatar(f, 256);
      await plan.saveAvatar(url);
      flash(t('header.photoUpdated'));
    } catch {
      flash(t('header.photoFailed'));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }, [plan, t]);

  const isActive = (n: typeof NAV_ITEMS[number]) => (n.exact ? pathname === n.href : pathname.startsWith(n.href));
  const initials = plan.name.trim().slice(0, 2).toUpperCase() || 'CL';
  const isPlus = plan.plan === 'plus';
  const dlLeft = plan.remaining('download');
  const dlMax = limitFor('download');
  const exMax = limitFor('export');
  const isMobile = vp.w > 0 && vp.w < 640;

  const avatarNode = (size: number) => (
    <span className={cx('relative flex shrink-0 items-center justify-center overflow-hidden rounded-full',
      isPlus ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500' : 'bg-gradient-to-br from-cyan-500 to-sky-600')}
      style={{ width: size, height: size }}>
      {plan.avatar
        ? <img src={plan.avatar} alt="" className="h-full w-full object-cover" draggable={false} />
        : <span className="font-black text-[#04101f]" style={{ fontSize: size * 0.38 }}>{plan.userId ? initials : '?'}</span>}
    </span>
  );

  const skin = 'linear-gradient(#070f1f,#050a16) padding-box, linear-gradient(135deg,#22d3ee,#8b5cf6,#ec4899) border-box';

  const panelStyle: React.CSSProperties = isMobile
    ? {
        left: 0, right: 'auto', top: 'auto', bottom: 0,
        width: vp.w, maxWidth: vp.w,
        maxHeight: Math.max(320, Math.round(vp.h * 0.86)),
        borderRadius: '22px 22px 0 0',
        background: skin,
        animation: 'chSheetUp 240ms cubic-bezier(.16,1,.3,1)',
      }
    : {
        right: 16, left: 'auto', top: 64, bottom: 'auto',
        width: 352, maxWidth: Math.max(260, vp.w - 32),
        maxHeight: Math.max(320, vp.h - 84),
        borderRadius: 16,
        background: skin,
        animation: 'chPop 190ms cubic-bezier(.16,1,.3,1)',
      };

  const quickLinks = [
    { href: '/studio', t: t('header.quickEditor'), s: t('header.quickEditorSub'), c: '#22d3ee' },
    { href: '/conversor', t: t('header.quickConverter'), s: t('header.quickConverterSub'), c: '#34d399' },
    { href: '/', t: t('header.quickLibrary'), s: t('header.quickLibrarySub'), c: '#a78bfa' },
    { href: '/account', t: isPlus ? t('header.quickPlan') : t('header.quickUpgrade'), s: isPlus ? t('header.quickPlanSub') : t('header.quickUpgradeSub', { price: '4.99' }), c: '#f472b6' },
  ];

  const profilePanel = (
    <>
      <div
        className="fixed z-[95] bg-black/70 backdrop-blur-[3px]"
        style={{ left: 0, top: 0, width: vp.w || '100%', height: vp.h || '100%' }}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-label={t('header.profileMenu')}
        className="fixed z-[96] flex flex-col overflow-hidden border-2 border-transparent shadow-2xl"
        style={panelStyle}
      >
        {isMobile && (
          <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-1 pt-2.5">
            <span className="h-1 w-10 rounded-full bg-slate-600" />
            <button type="button" onClick={() => setOpen(false)} aria-label={t('header.close')}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#254269] bg-[#0b1a30] text-[12px] font-black text-slate-300 transition active:scale-95">✕</button>
          </div>
        )}

        <div className="ch-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
          <div className="relative overflow-hidden border-b border-[#16283f] p-4">
            <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-violet-500/15 blur-2xl" />
            <div className="relative flex items-center gap-3">
              <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
                title={plan.userId ? t('header.changePhotoTip') : t('header.needLoginPhoto')}
                className="group relative shrink-0 rounded-full disabled:opacity-60">
                <span className={cx('block rounded-full p-[2.5px]', isPlus ? 'bg-gradient-to-br from-violet-400 via-fuchsia-400 to-amber-300' : 'bg-gradient-to-br from-cyan-400 to-sky-500')}>
                  <span className="block rounded-full bg-[#070f1f] p-[2px]">{avatarNode(56)}</span>
                </span>
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/65 opacity-0 transition group-hover:opacity-100">
                  {uploading
                    ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
                    : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5 text-white"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.2" /></svg>}
                </span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-black text-white">{plan.userId ? plan.name : t('header.guest')}</p>
                <p className="text-[11px] leading-snug text-slate-500">{plan.email || t('header.noSession')}</p>
                <span className={cx('mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.12em]',
                  isPlus ? 'text-white' : 'border border-slate-600 bg-slate-800/70 text-slate-300')}
                  style={isPlus ? { background: 'linear-gradient(90deg,#8b5cf6,#ec4899,#8b5cf6)', backgroundSize: '200% 100%', animation: 'chShine 3s linear infinite' } : undefined}>
                  {isPlus ? '✦ ' + t('header.plusPlan') : t('header.freePlan')}
                </span>
              </div>
            </div>
            {plan.userId && (
              <div className="relative mt-3 flex gap-1.5">
                <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
                  className="flex-1 rounded-lg border border-[#254269] bg-[#0b1a30] py-1.5 text-[10.5px] font-bold text-slate-200 transition hover:border-cyan-400 hover:text-cyan-200 disabled:opacity-50">
                  📷 {t('header.changePhoto')}
                </button>
                {plan.avatar && (
                  <button type="button" onClick={() => { void plan.saveAvatar(null); flash(t('header.photoRemoved')); }}
                    className="rounded-lg border border-[#254269] bg-[#0b1a30] px-2.5 py-1.5 text-[10.5px] font-bold text-slate-400 transition hover:border-rose-400 hover:text-rose-300">
                    {t('header.removePhoto')}
                  </button>
                )}
              </div>
            )}
          </div>

          {plan.userId ? (
            <div className="space-y-2 border-b border-[#16283f] p-3.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-cyan-300">{t('header.todayQuota')}</span>
                {!isPlus && <span className="font-mono text-[9.5px] text-slate-500">↻ {countdown}</span>}
              </div>
              <Meter kind="download" label={t('header.downloads1080p')} used={plan.used.download} plan={plan.plan} />
              <Meter kind="export" label={t('header.exports1080p')} used={plan.used.export} plan={plan.plan} />
              <div className="flex items-center justify-between rounded-xl border border-[#1c3350] bg-[#08142a]/80 px-2.5 py-2">
                <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 text-slate-500"><rect x="2" y="4" width="20" height="14" rx="2" /><path d="M8 21h8" /></svg>
                  {t('header.uhd4k')}
                </span>
                {isPlus
                  ? <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text font-mono text-[11px] font-black text-transparent">{t('header.unlimited')}</span>
                  : <span className="flex items-center gap-1 text-[10px] font-bold text-amber-300">🔒 {t('header.onlyPlus')}</span>}
              </div>
              <p className="px-0.5 text-[9.5px] leading-relaxed text-slate-600">{t('header.quotaNote')}</p>
            </div>
          ) : (
            <div className="border-b border-[#16283f] p-3.5">
              <p className="text-[11.5px] leading-relaxed text-slate-400">
                {t('header.anonPitch', { d: dlMax, e: exMax })}
              </p>
              <div className="mt-2.5 flex gap-2">
                <Link href="/login" className="min-w-0 flex-1 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 py-2.5 text-center text-[11.5px] font-black text-[#04101f] transition hover:brightness-110">{t('header.signIn')}</Link>
                <Link href="/signup" className="min-w-0 flex-1 rounded-xl border border-[#254269] bg-[#0b1a30] py-2.5 text-center text-[11.5px] font-bold text-slate-200 transition hover:border-cyan-400">{t('header.signUp')}</Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 border-b border-[#16283f] p-3.5">
            {quickLinks.map((q) => (
              <Link key={q.href + q.t} href={q.href}
                className="group min-w-0 rounded-xl border border-[#1c3350] bg-[#0a1729]/70 p-2.5 transition hover:border-cyan-400/50 hover:bg-[#0d1e36]">
                <span className="block h-1 w-6 rounded-full transition-all group-hover:w-10" style={{ background: q.c }} />
                <span className="mt-1.5 block truncate text-[12px] font-black text-white">{q.t}</span>
                <span className="block truncate text-[9.5px] text-slate-500">{q.s}</span>
              </Link>
            ))}
          </div>

          <div className="space-y-2 p-3.5">
            {plan.beta && (
              <p className="rounded-xl border border-cyan-500/25 bg-cyan-500/5 px-2.5 py-2 text-[10px] font-semibold leading-relaxed text-cyan-200">
                {t('header.betaNote')}
              </p>
            )}
            {!isPlus && plan.userId && (
              <Link href="/plus"
                className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-center text-[12px] font-black text-white shadow-lg shadow-violet-950/40 transition hover:brightness-110"
                style={{ background: 'linear-gradient(90deg,#8b5cf6,#ec4899)' }}>
                {t('header.upgradeCta')}
              </Link>
            )}
            {plan.userId ? (
              <button type="button" onClick={() => { void plan.signOut(); setOpen(false); flash(t('header.sessionClosed')); }}
                className="w-full rounded-xl border border-[#254269] bg-[#0b1a30] py-2.5 text-[11.5px] font-bold text-slate-400 transition hover:border-rose-400/60 hover:text-rose-300">
                {t('header.signOut')}
              </button>
            ) : (
              <p className="text-center text-[9.5px] leading-relaxed text-slate-600">{t('header.privacyFoot')}</p>
            )}
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{`
        .ch-scroll::-webkit-scrollbar{width:8px}
        .ch-scroll::-webkit-scrollbar-track{background:#08142a;border-radius:8px}
        .ch-scroll::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#22d3ee,#8b5cf6);border-radius:8px}
        .ch-scroll::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,#67e8f9,#a78bfa)}
        .ch-scroll{scrollbar-width:thin;scrollbar-color:#8b5cf6 #08142a}
        @keyframes chPop{from{opacity:0;transform:translateY(-8px) scale(.98)}to{opacity:1;transform:none}}
        @keyframes chSheetUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
        @keyframes chSlide{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}
        @keyframes chShine{0%{background-position:0% 50%}100%{background-position:200% 50%}}
      `}</style>

      <input ref={fileRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => void pickAvatar(e.target.files?.[0] ?? null)} />

      <header className="sticky top-0 z-[90] h-[57px] w-full border-b border-[#16283f] bg-[#050b18]/95 backdrop-blur-xl">
        <div data-halos-clip="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-20 -top-16 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="absolute -right-16 -top-20 h-40 w-40 rounded-full bg-fuchsia-500/10 blur-3xl" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

        <div className="relative mx-auto flex h-full max-w-[1600px] items-center gap-2 px-3 sm:gap-3 sm:px-5">
          <Link href="/" className="group flex min-w-0 shrink-0 items-center gap-2.5" aria-label="Clipedia">
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
              <span className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400/35 to-fuchsia-500/35 blur-md" />
              <img src="/logo/monogram.png" alt="Clipedia" draggable={false} className="relative h-9 w-9 rounded-xl object-contain transition duration-200 group-hover:scale-105" />
            </span>
            <span className="hidden text-[17px] font-black tracking-tight text-white sm:block">
              Clip<span className="bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">edia</span>
            </span>
          </Link>

          <nav className="ml-2 hidden items-center gap-0.5 md:flex">
            {NAV_ITEMS.map((n) => {
              const on = isActive(n);
              return (
                <Link key={n.href} href={n.href}
                  className={cx('relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-bold transition',
                    on ? 'text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100')}>
                  <NavIcon item={n} className={cx('h-4 w-4', on ? 'text-cyan-300' : 'text-slate-500')} />
                  {t(n.key)}
                  {on && <span className="absolute inset-x-2 -bottom-[9px] h-[2px] rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500" />}
                </Link>
              );
            })}
          </nav>

          <div className="min-w-0 flex-1" />

          {plan.userId && (
            <button type="button" onClick={() => { setOpen((v) => !v); setMobileNav(false); }}
              title={isPlus ? t('header.plusUnlimitedTip') : t('header.leftDownloadsTip', { n: dlLeft === Infinity ? '∞' : dlLeft })}
              className="hidden h-9 shrink-0 items-center gap-2 rounded-xl border border-[#223f63] bg-[#0a1729]/80 px-2.5 transition hover:border-cyan-400/60 sm:flex">
              {isPlus ? (
                <>
                  <span className="text-[13px] leading-none">✦</span>
                  <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-[11px] font-black text-transparent">{t('header.unlimited')}</span>
                </>
              ) : (
                <>
                  <Ring value={dlLeft} max={dlMax} />
                  <span className="font-mono text-[11px] font-black text-slate-200">
                    {dlLeft}<span className="text-slate-600">/{dlMax}</span>
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">1080p</span>
                </>
              )}
            </button>
          )}

          <LocalePicker />

          <button ref={btnRef} type="button"
            onClick={() => { setOpen((v) => !v); setMobileNav(false); }}
            aria-label={t('header.profileMenu')} aria-expanded={open}
            className={cx('relative flex h-9 shrink-0 items-center gap-2 rounded-xl border px-1.5 transition active:scale-95',
              open ? 'border-cyan-400 bg-cyan-500/10' : 'border-[#223f63] bg-[#0a1729]/80 hover:border-cyan-400/60')}>
            <span className={cx('rounded-full p-[2px]', isPlus ? 'bg-gradient-to-br from-violet-400 to-fuchsia-500' : 'bg-gradient-to-br from-cyan-400 to-sky-500')}>
              <span className="block rounded-full bg-[#050b18] p-[1px]">{avatarNode(26)}</span>
            </span>
            <span className={cx('hidden rounded-md px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider lg:block',
              isPlus ? 'bg-gradient-to-r from-violet-500/25 to-fuchsia-500/25 text-fuchsia-200' : 'bg-slate-700/50 text-slate-300')}>
              {isPlus ? 'Plus' : 'Free'}
            </span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
              className={cx('h-3.5 w-3.5 text-slate-400 transition-transform', open && 'rotate-180')}><path d="m6 9 6 6 6-6" /></svg>
          </button>

          <button ref={navBtnRef} type="button"
            onClick={() => { setMobileNav((v) => !v); setOpen(false); }}
            aria-label={t('header.navMenu')} aria-expanded={mobileNav}
            className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 md:hidden',
              mobileNav ? 'border-cyan-400 bg-cyan-500/10 text-cyan-200' : 'border-[#223f63] bg-[#0a1729]/80 text-slate-300')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-4 w-4">
              {mobileNav ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>

        {mobileNav && (
          <div ref={navPanelRef}
            className="absolute inset-x-0 top-full border-b border-[#16283f] bg-[#050b18] shadow-[0_18px_40px_rgba(0,0,0,0.85)] md:hidden"
            style={{ animation: 'chSlide 180ms cubic-bezier(.16,1,.3,1)' }}>
            <nav className="mx-auto grid max-w-[1600px] grid-cols-2 gap-2 px-3 py-3">
              {NAV_ITEMS.map((n) => {
                const on = isActive(n);
                return (
                  <Link key={n.href} href={n.href}
                    onClick={() => setMobileNav(false)}
                    className={cx('flex min-w-0 items-center gap-2 rounded-xl border px-3 py-3 text-[13px] font-bold transition active:scale-[0.98]',
                      on ? 'border-cyan-400 bg-cyan-500/25 text-white' : 'border-[#254269] bg-[#0b1a30] text-slate-200')}>
                    <NavIcon item={n} className={cx('h-[18px] w-[18px] shrink-0', on ? 'text-cyan-300' : 'text-slate-400')} />
                    <span className="truncate">{t(n.key)}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {mounted && open && vp.w > 0 && createPortal(profilePanel, document.body)}

      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-[72px] z-[120] w-[min(92vw,26rem)] -translate-x-1/2 rounded-xl border border-cyan-400/40 bg-[#062033]/95 px-4 py-2 text-center text-[12px] font-bold text-cyan-200 shadow-2xl backdrop-blur">
          {toast}
        </div>
      )}
    </>
  );
}