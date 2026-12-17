'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { localizedPath } from '@/lib/i18n/routes';
import { LOCALES, LOCALE_META, useI18n, type Locale } from '@/lib/i18n';

const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(' ');

function FlagBase({ locale, className }: { locale: Locale; className?: string }) {
  const common = { viewBox: '0 0 60 30', className, 'aria-hidden': true as const, focusable: 'false' as const };
  if (locale === 'es') {
    return (
      <svg {...common}>
        <rect width="60" height="30" fill="#C60B1E" />
        <rect y="7.5" width="60" height="15" fill="#FFC400" />
      </svg>
    );
  }
  if (locale === 'en') {
    return (
      <svg {...common}>
        <rect width="60" height="30" fill="#012169" />
        <path d="M0 0 60 30M60 0 0 30" stroke="#fff" strokeWidth="6" />
        <path d="M0 0 60 30M60 0 0 30" stroke="#C8102E" strokeWidth="2.5" />
        <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
        <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
      </svg>
    );
  }
  if (locale === 'pt') {
    return (
      <svg {...common}>
        <rect width="60" height="30" fill="#DA291C" />
        <rect width="24" height="30" fill="#046A38" />
        <circle cx="24" cy="15" r="7.5" fill="#FFE900" stroke="#fff" strokeWidth="1.2" />
        <circle cx="24" cy="15" r="4" fill="#DA291C" stroke="#fff" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect width="60" height="30" fill="#fff" />
      <circle cx="30" cy="15" r="9" fill="#BC002D" />
    </svg>
  );
}

export default function LocalePicker() {
  const { locale, setLocale, t } = useI18n();
  const router = useRouter();
  const pathname = usePathname() || '/';
  const go = (l: Locale) => { setLocale(l); router.push(localizedPath(pathname, l)); };
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setCursor(Math.max(0, LOCALES.indexOf(locale)));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); btnRef.current?.focus(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => (c + 1) % LOCALES.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => (c - 1 + LOCALES.length) % LOCALES.length); }
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go(LOCALES[cursor]);
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onDown = (e: Event) => {
      const n = e.target as Node | null;
      if (n && wrapRef.current?.contains(n)) return;
      setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, cursor, locale, setLocale]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${cursor}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, cursor]);

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <style>{`
        .loc-scroll::-webkit-scrollbar{width:7px}
        .loc-scroll::-webkit-scrollbar-track{background:#08142a;border-radius:7px}
        .loc-scroll::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#22d3ee,#8b5cf6);border-radius:7px}
        .loc-scroll::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,#67e8f9,#a78bfa)}
        .loc-scroll{scrollbar-width:thin;scrollbar-color:#8b5cf6 #08142a}
        @keyframes locPop{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:none}}
      `}</style>

      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t('header.chooseLanguage')}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={t('header.language')}
        className={cx(
          'flex h-9 items-center gap-1.5 rounded-xl border px-2 transition active:scale-95',
          open ? 'border-cyan-400 bg-cyan-500/10' : 'border-[#223f63] bg-[#0a1729]/80 hover:border-cyan-400/60'
        )}
      >
        <span className="flex h-4 w-6 shrink-0 overflow-hidden rounded-[3px] ring-1 ring-white/20">
          <Flag locale={locale} className="h-full w-full" />
        </span>
        <span className="font-mono text-[10px] font-black tracking-wider text-slate-200">
          {LOCALE_META[locale].code}
        </span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
          className={cx('h-3 w-3 text-slate-400 transition-transform', open && 'rotate-180')}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          ref={listRef}
          role="listbox"
          aria-label={t('header.chooseLanguage')}
          className="loc-scroll absolute right-0 top-full z-[97] mt-2 max-h-[min(60vh,17rem)] w-[13.5rem] overflow-y-auto rounded-2xl border-2 border-transparent p-1.5 shadow-2xl"
          style={{
            background: 'linear-gradient(#070f1f,#050a16) padding-box, linear-gradient(135deg,#22d3ee,#8b5cf6,#ec4899) border-box',
            animation: 'locPop 170ms cubic-bezier(.16,1,.3,1)',
          }}
        >
          <p className="px-2 pb-1.5 pt-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">
            {t('header.language')}
          </p>
          {LOCALES.map((l, i) => {
            const active = l === locale;
            return (
              <button
                key={l}
                data-idx={i}
                type="button"
                role="option"
                aria-selected={active}
                onMouseEnter={() => setCursor(i)}
                onClick={() => { go(l); setOpen(false); btnRef.current?.focus(); }}
                className={cx(
                  'flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition',
                  active ? 'bg-gradient-to-r from-cyan-500/20 to-violet-500/15 ring-1 ring-cyan-400/45'
                    : cursor === i ? 'bg-white/[0.06]' : 'hover:bg-white/[0.05]'
                )}
              >
                <span className="flex h-4 w-6 shrink-0 overflow-hidden rounded-[3px] ring-1 ring-white/20">
                  <Flag locale={l} className="h-full w-full" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cx('block truncate text-[12.5px] font-bold', active ? 'text-white' : 'text-slate-200')}>
                    {LOCALE_META[l].native}
                  </span>
                  <span className="block truncate text-[9.5px] text-slate-500">{LOCALE_META[l].english}</span>
                </span>
                {active && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"
                    className="h-3.5 w-3.5 shrink-0 text-cyan-300">
                    <path d="m4 12.5 5.5 5.5L20 6.5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
// Bandera de China: el Flag original no tenía caso zh y caía al fallback.
// SVG oficial con las 4 estrellas rotadas hacia la mayor, sin <use> ni ids
// duplicados (el picker renderiza varias banderas a la vez).
export function Flag({ locale, className }: { locale: Locale; className?: string }) {
  if (locale === 'zh') {
    const star = 'm0-30 17.634 54.27-46.166-33.54h57.064l-46.166 33.54Z';
    const m = 'matrix(3 0 0 3 150 150)';
    return (
      <svg viewBox="0 0 900 600" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <path fill="#EE1C25" d="M0 0h900v600H0" />
        <g fill="#FF0">
          <path transform={m} d={star} />
          <path transform="rotate(23.036 2.784 766.082)" d={star} />
          <path transform="rotate(45.87 38.201 485.396)" d={star} />
          <path transform="rotate(69.945 29.892 362.328)" d={star} />
          <path transform="rotate(20.66 -590.66 957.955)" d={star} />
        </g>
      </svg>
    );
  }
  return <FlagBase locale={locale} className={className} />;
}
