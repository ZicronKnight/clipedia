'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import PlusCheckoutButton from '@/components/PlusCheckoutButton';

/* ═══════════════════════════════════════════════════════════════
   CHECKOUT · pegá acá las URLs reales cuando conectes la pasarela.
   Vacías = activación manual por email (beta privada), sin callejones.
   ═══════════════════════════════════════════════════════════════ */
const CHECKOUT = { mensual: '', anual: '' };
const MAIL = 'soporte@clipedia.net';

const PRICE_MONTH = 4.99;
const PRICE_YEAR = 39.99;
const YEAR_TOTAL_IF_MONTHLY = PRICE_MONTH * 12;
const YEAR_SAVING = YEAR_TOTAL_IF_MONTHLY - PRICE_YEAR;
const YEAR_PER_MONTH = PRICE_YEAR / 12;
const YEAR_SAVING_PCT = Math.round((YEAR_SAVING / YEAR_TOTAL_IF_MONTHLY) * 100);

const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(' ');
const usd = (n: number) => n.toFixed(2);

/* Matriz por CLAVES: los textos se resuelven con t() en el render */
type Cell = boolean | string;
const MATRIX: { g: string; hue: string; rows: { l: string; free: Cell; plus: Cell; note?: string }[] }[] = [
  {
    g: 'g1', hue: '#22d3ee',
    rows: [
      { l: 'g1r1', free: 'v.unlPl', plus: 'v.unlPl' },
      { l: 'g1r2', free: 'v.d3', plus: 'v.unlPl' },
      { l: 'g1r3', free: false, plus: 'v.unlPl' },
      { l: 'g1r4', free: true, plus: true },
      { l: 'g1r5', free: true, plus: true },
    ],
  },
  {
    g: 'g2', hue: '#8b5cf6',
    rows: [
      { l: 'g2r1', free: 'v.unl', plus: 'v.unl' },
      { l: 'g2r2', free: 'v.d1', plus: 'v.unl' },
      { l: 'g2r3', free: false, plus: true },
      { l: 'g2r4', free: true, plus: true },
      { l: 'g2r5', free: true, plus: true },
      { l: 'g2r6', free: false, plus: true, note: 'g2r6note' },
      { l: 'g2r7', free: 'v.tiny', plus: 'v.all' },
    ],
  },
  {
    g: 'g3', hue: '#34d399',
    rows: [
      { l: 'g3r1', free: true, plus: true },
      { l: 'g3r2', free: true, plus: true },
      { l: 'g3r3', free: false, plus: true },
      { l: 'g3r4', free: false, plus: true },
    ],
  },
  {
    g: 'g4', hue: '#fbbf24',
    rows: [
      { l: 'g4r1', free: true, plus: true },
      { l: 'g4r2', free: true, plus: true },
      { l: 'g4r3', free: 'v.adsFree', plus: 'v.adsNone' },
      { l: 'g4r4', free: 'v.supC', plus: 'v.supP' },
      { l: 'g4r5', free: false, plus: true },
    ],
  },
];
const LIMITED = new Set(['v.d3', 'v.d1', 'v.tiny', 'v.supC', 'v.adsFree']);

function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.setAttribute('data-in', '')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { (en.target as HTMLElement).setAttribute('data-in', ''); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

function Mark({ kind, hue = '#34d399' }: { kind: 'yes' | 'no'; hue?: string }) {
  return kind === 'yes' ? (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style={{ background: hue + '22', color: hue }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3"><path d="m4 12.5 5.5 5.5L20 6.5" /></svg>
    </span>
  ) : (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="h-2.5 w-2.5"><path d="M18 6 6 18M6 6l12 12" /></svg>
    </span>
  );
}

export default function PlusPricing() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(0);
  const [logoOk, setLogoOk] = useState(true);
  const [shieldOk, setShieldOk] = useState(true);
  useReveal();

  const ctaHref = (plan: 'mensual' | 'anual') =>
    CHECKOUT[plan] ||
    `mailto:${MAIL}?subject=${encodeURIComponent(`Quiero Clipedia Plus ${plan} (beta privada)`)}&body=${encodeURIComponent(`Hola! Quiero activar Plus ${plan}.\n\nPlan: ${plan === 'anual' ? `Anual — USD ${usd(PRICE_YEAR)}/año` : `Mensual — USD ${usd(PRICE_MONTH)}/mes`}\nEmail de mi cuenta: `)}`;

  const subtleIcon = (kind: 'check' | 'shield') => {
    const paths = {
      check: <path d="m5 12 4 4L19 6" />,
      shield: <path d="M12 3 19 6v5c0 4.5-3 7.5-7 10-4-2.5-7-5.5-7-10V6l7-3Z" />,
    };
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">{paths[kind]}</svg>;
  };

  const Value = ({ v, tone }: { v: Cell; tone: 'free' | 'plus' }) => {
    if (v === true) return <Mark kind="yes" hue={tone === 'plus' ? '#a78bfa' : '#34d399'} />;
    if (v === false) return <Mark kind="no" />;
    return (
      <span className={cx('text-[12px] font-bold leading-tight',
        tone === 'plus' ? 'text-violet-200' : LIMITED.has(v) ? 'text-amber-300' : 'text-emerald-300')}>
        {t('plus.cmp.' + v)}
      </span>
    );
  };

  const freeCards = [1, 2, 3, 4].map((n) => ({ t: t(`plus.free.c${n}t`), d: t(`plus.free.c${n}d`) }));
  const ffCards = [1, 2, 3, 4, 5, 6].map((n) => ({
    t: t(`plus.ff.c${n}t`), d: t(`plus.ff.c${n}d`),
    h: ['text-emerald-300', 'text-pink-300', 'text-violet-300', 'text-amber-200', 'text-cyan-200', 'text-sky-200'][n - 1],
  }));
  const plusFeatures = [1, 2, 3, 4, 5, 6].map((n) => t(`plus.feat.f${n}`));
  const faq = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ q: t(`plus.faq.q${n}`), a: t(`plus.faq.a${n}`) }));

  return (
    <div className="relative isolate overflow-hidden bg-[#070914] text-slate-100">
      <style>{`@keyframes shieldGlow{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.09)}} @keyframes pricingEnter{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}} [data-reveal]{opacity:0;transform:translateY(16px);transition:opacity .65s cubic-bezier(.2,.8,.2,1),transform .65s cubic-bezier(.2,.8,.2,1),border-color .25s ease,background-color .25s ease} [data-reveal][data-in]{opacity:1;transform:translateY(0)} .pricing-scroll{scrollbar-width:thin;scrollbar-color:#514b79 #111326} .pricing-scroll::-webkit-scrollbar{height:8px;width:8px} .pricing-scroll::-webkit-scrollbar-track{background:#111326;border-radius:10px} .pricing-scroll::-webkit-scrollbar-thumb{background:#514b79;border-radius:10px} .pricing-scroll::-webkit-scrollbar-thumb:hover{background:#6b62a0}`}</style>

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(99,102,241,.13),transparent_48%)]" />
        <div className="absolute -left-48 top-[34rem] h-[30rem] w-[30rem] rounded-full bg-cyan-500/[0.06] blur-[130px]" />
        <div className="absolute -right-48 top-[62rem] h-[34rem] w-[34rem] rounded-full bg-violet-500/[0.08] blur-[140px]" />
      </div>

      {/* ══════════ HERO ══════════ */}
      <section className="mx-auto max-w-[1120px] px-5 pb-12 pt-12 text-center sm:px-7 sm:pt-16">
        <div className="relative mx-auto mb-9 flex h-20 w-full items-center justify-center sm:h-28" style={{ animation: 'pricingEnter .6s ease both' }}>
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-[min(92vw,560px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,.24),rgba(34,211,238,.09)_46%,transparent_72%)] blur-2xl" />
          {logoOk ? (
            <img src="/logo/lockup-plus.png" alt="Clipedia Plus" draggable={false} onError={() => setLogoOk(false)}
              className="relative h-32 w-auto max-w-[min(88vw,640px)] select-none object-contain sm:h-32" />
          ) : (
            <span className="relative text-3xl font-semibold tracking-[-.035em] text-white sm:text-5xl">
              Clipedia{' '}
              <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Plus</span>
            </span>
          )}
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-violet-300" style={{ animation: 'pricingEnter .6s ease .06s both' }}>{t('plus.hero.eyebrow')}</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-.045em] text-white sm:text-5xl" style={{ animation: 'pricingEnter .6s ease .12s both' }}>{t('plus.hero.title')}</h1>
        <p className="mx-auto mt-4 max-w-[590px] text-[15px] leading-7 text-slate-400 sm:text-base" style={{ animation: 'pricingEnter .6s ease .18s both' }}>
          {t('plus.hero.subtitle')}
        </p>
        <p className="mt-7 text-[11px] text-slate-500" style={{ animation: 'pricingEnter .6s ease .24s both' }}>
          {t('plus.hero.from')} <span className="text-slate-300">{t('plus.hero.price', { price: usd(PRICE_MONTH) })}</span> · {t('plus.hero.saving', { pct: YEAR_SAVING_PCT })}
        </p>
      </section>

      {/* ══════════ TARJETAS ══════════ */}
      <section className="mx-auto max-w-[1120px] px-5 pb-20 sm:px-7">
        <div className="grid items-stretch gap-4 lg:grid-cols-3">
          <article data-reveal className="flex flex-col rounded-[20px] border border-white/[0.11] bg-[#0a0c18]/75 p-6 sm:p-7">
            <p className="text-[13px] font-medium text-slate-300">{t('plus.free.name')}</p>
            <h2 className="mt-3 text-[21px] font-semibold tracking-tight text-white">{t('plus.free.title')}</h2>
            <p className="mt-2 min-h-10 text-[12px] leading-5 text-slate-500">{t('plus.free.desc')}</p>
            <p className="mt-6 flex items-baseline gap-2"><span className="text-[38px] font-semibold tracking-[-.05em] text-white">USD 0</span><span className="text-[11px] text-slate-500">{t('plus.free.per')}</span></p>
            <div className="my-6 h-px bg-white/[0.09]" />
            <ul className="flex-1 space-y-4">
              {freeCards.map((f) => (
                <li key={f.t} className="flex gap-3 text-[12px] leading-5">
                  <span className="mt-0.5 text-emerald-300">{subtleIcon('check')}</span>
                  <span><strong className="font-medium text-slate-200">{f.t}</strong><span className="mt-0.5 block text-[11px] leading-5 text-slate-500">{f.d}</span></span>
                </li>
              ))}
            </ul>
            <Link href="/signup" className="mt-7 block rounded-full border border-white/[0.14] bg-white/[0.055] px-4 py-3 text-center text-[12px] font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/[0.09]">{t('plus.free.cta')}</Link>
            <p className="mt-3 text-center text-[10px] text-slate-500">{t('plus.free.foot')}</p>
          </article>

          <article data-reveal className="relative flex flex-col rounded-[20px] border border-violet-400/45 bg-[linear-gradient(155deg,rgba(29,27,58,.96),rgba(13,15,31,.98)_58%)] p-6 shadow-[0_18px_70px_rgba(73,59,160,.13)] sm:p-7">
            <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/70 to-transparent" />
            <span className="absolute right-6 top-6 rounded-full border border-violet-300/20 bg-violet-400/10 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[.12em] text-violet-200">{t('plus.year.badge')}</span>
            <p className="text-[13px] font-medium text-violet-200">{t('plus.year.brand')}</p>
            <h2 className="mt-3 text-[21px] font-semibold tracking-tight text-white">{t('plus.year.title')}</h2>
            <p className="mt-2 min-h-10 text-[12px] leading-5 text-slate-400">{t('plus.year.desc')}</p>
            <p className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1"><span className="text-[38px] font-semibold tracking-[-.05em] text-white">USD {usd(PRICE_YEAR)}</span><span className="text-[11px] text-slate-400">{t('plus.year.per')}</span></p>
            <p className="mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-full border border-violet-300/25 bg-violet-400/10 px-2.5 py-1 text-[11px] font-medium text-violet-100">
              <span className="text-violet-300">≡</span> {t('plus.year.equiv', { price: usd(YEAR_PER_MONTH) })}
            </p>
            <div className="mt-4 overflow-hidden rounded-xl border border-emerald-300/25 bg-[linear-gradient(120deg,rgba(16,185,129,.16),rgba(16,185,129,.03))] p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-emerald-300">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="M3 7l6 6 4-4 8 8" /><path d="M21 11v6h-6" /></svg>
                    {t('plus.year.save')}
                  </p>
                  <p className="mt-1.5 font-mono text-[27px] font-semibold leading-none tracking-[-.03em] text-emerald-200">USD {usd(YEAR_SAVING)}</p>
                </div>
                <span className="shrink-0 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">−{YEAR_SAVING_PCT}%</span>
              </div>
            </div>
            <div className="my-6 h-px bg-white/[0.1]" />
            <p className="mb-4 text-[11px] text-slate-400">{t('plus.year.more')}</p>
            <ul className="flex-1 space-y-3.5">
              {plusFeatures.map((f) => <li key={f} className="flex items-center gap-3 text-[12px] text-slate-200"><span className="text-violet-300">{subtleIcon('check')}</span>{f}</li>)}
            </ul>
            <PlusCheckoutButton plan="anual" className="mt-7 block rounded-full bg-gradient-to-r from-[#6256d9] to-[#5146c8] px-4 py-3 text-center text-[12px] font-semibold text-white shadow-[0_5px_22px_rgba(81,70,200,.24)] transition hover:brightness-110">{t('plus.year.cta')}</PlusCheckoutButton>
            <p className="mt-3 text-center text-[10px] text-slate-500">{t('plus.year.foot', { price: usd(PRICE_YEAR), saving: usd(YEAR_SAVING) })}</p>
          </article>

          <article data-reveal className="flex flex-col rounded-[20px] border border-white/[0.11] bg-[#0a0c18]/75 p-6 sm:p-7">
            <p className="text-[13px] font-medium text-slate-300">{t('plus.month.brand')}</p>
            <h2 className="mt-3 text-[21px] font-semibold tracking-tight text-white">{t('plus.month.title')}</h2>
            <p className="mt-2 min-h-10 text-[12px] leading-5 text-slate-500">{t('plus.month.desc')}</p>
            <p className="mt-6 flex items-baseline gap-2"><span className="text-[38px] font-semibold tracking-[-.05em] text-white">USD {usd(PRICE_MONTH)}</span><span className="text-[11px] text-slate-500">{t('plus.month.per')}</span></p>
            <p className="mt-2.5 text-[11px] text-slate-500">{t('plus.month.yearIf', { price: usd(YEAR_TOTAL_IF_MONTHLY) })}</p>
            <div className="my-6 h-px bg-white/[0.09]" />
            <p className="mb-4 text-[11px] text-slate-500">{t('plus.month.more')}</p>
            <ul className="flex-1 space-y-3.5">
              {plusFeatures.map((f) => <li key={f} className="flex items-center gap-3 text-[12px] text-slate-300"><span className="text-violet-300">{subtleIcon('check')}</span>{f}</li>)}
            </ul>
            <PlusCheckoutButton plan="mensual" className="mt-7 block rounded-full border border-violet-300/30 bg-violet-400/[0.08] px-4 py-3 text-center text-[12px] font-medium text-violet-100 transition hover:border-violet-300/55 hover:bg-violet-400/[0.14]">{t('plus.month.cta')}</PlusCheckoutButton>
            <p className="mt-3 text-center text-[10px] text-slate-500">{t('plus.month.foot')}</p>
          </article>
        </div>

        {!CHECKOUT.mensual && !CHECKOUT.anual && (
          <p data-reveal className="mx-auto mt-6 max-w-3xl rounded-xl border border-white/[0.09] bg-white/[0.025] px-4 py-3 text-center text-[11px] leading-5 text-slate-400">
            <span className="font-semibold text-slate-200">{t('plus.beta.bold')}</span> {t('plus.beta.body')}
          </p>
        )}
      </section>

      {/* ══════════ PRIVACIDAD ══════════ */}
      <section data-reveal className="mx-auto max-w-[980px] px-5 pb-20 sm:px-7">
        <div className="relative overflow-hidden rounded-[20px] border border-cyan-300/15 bg-[linear-gradient(110deg,rgba(13,30,46,.9),rgba(19,17,42,.9))] px-6 py-8 sm:flex sm:items-center sm:gap-9 sm:px-9">
          <div data-escudo-grande="true" className="relative mb-7 flex shrink-0 items-center justify-center sm:mb-0">
            <div className="pointer-events-none absolute h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,.34),rgba(139,92,246,.20)_46%,transparent_72%)] blur-2xl" style={{ animation: 'shieldGlow 5.5s ease-in-out infinite' }} />
            <div className="pointer-events-none absolute h-24 w-24 rounded-full bg-cyan-400/20 blur-xl" />
            {shieldOk ? (
              <img src="/logo/shield.svg" alt="" aria-hidden="true" draggable={false} onError={() => setShieldOk(false)}
                className="relative h-24 w-24 select-none object-contain drop-shadow-[0_0_26px_rgba(34,211,238,0.5)] sm:h-28 sm:w-28" />
            ) : (
              <span className="relative text-cyan-300 [&>svg]:h-24 [&>svg]:w-24 sm:[&>svg]:h-28 sm:[&>svg]:w-28">{subtleIcon('shield')}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-cyan-200/80">{t('plus.privacy.eyebrow')}</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">{t('plus.privacy.title')}</h2>
            <p className="mt-2 max-w-2xl text-[12px] leading-6 text-slate-400">{t('plus.privacy.desc')}</p>
          </div>
          <span className="mt-5 shrink-0 text-[11px] font-medium text-cyan-200 sm:mt-0">{t('plus.privacy.tag')}</span>
        </div>
      </section>

      {/* ══════════ COMPARATIVA ══════════ */}
      <section className="mx-auto max-w-[1120px] px-5 pb-20 sm:px-7">
        <div data-reveal className="mb-7 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-violet-300">{t('plus.cmp.eyebrow')}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{t('plus.cmp.title')}</h2>
          <p className="mx-auto mt-2 max-w-xl text-[12px] leading-6 text-slate-400">{t('plus.cmp.desc')}</p>
        </div>
        <div data-reveal className="overflow-hidden rounded-[18px] border border-white/[0.1] bg-[#0a0c18]/80">
          <div className="pricing-scroll overflow-x-auto">
            <div className="min-w-[610px]">
              <div className="sticky top-0 z-20 grid grid-cols-[minmax(0,1fr)_130px_140px] gap-3 border-b border-white/[0.14] bg-[#0e1120] px-5 py-4 shadow-[0_6px_16px_rgba(4,6,14,0.75)] sm:grid-cols-[minmax(0,1fr)_160px_170px]">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{t('plus.cmp.colFn')}</span>
                <span className="text-center text-[11px] font-semibold text-slate-300">{t('plus.cmp.colFree')}</span>
                <span className="text-center text-[11px] font-semibold text-violet-200">{t('plus.cmp.colPlus')}</span>
              </div>
              {MATRIX.map((g) => (
                <div key={g.g}>
                  <div className="relative z-10 flex items-center gap-2 border-b border-white/[0.08] bg-[#0a0d18] px-5 py-3">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: g.hue, boxShadow: '0 0 8px ' + g.hue + '88' }} />
                    <span className="text-[10px] font-semibold uppercase tracking-[.15em]" style={{ color: g.hue }}>{t('plus.cmp.' + g.g)}</span>
                  </div>
                  {g.rows.map((r, i) => (
                    <div key={r.l} className={cx('grid grid-cols-[minmax(0,1fr)_130px_140px] items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.02] sm:grid-cols-[minmax(0,1fr)_160px_170px]', i % 2 === 1 && 'bg-white/[0.012]')}>
                      <div>
                        <p className="text-[12px] leading-5 text-slate-300">{t('plus.cmp.' + r.l)}</p>
                        {r.note && <p className="mt-0.5 text-[10px] leading-4 text-slate-500">{t('plus.cmp.' + r.note)}</p>}
                      </div>
                      <div className="flex justify-center"><Value v={r.free} tone="free" /></div>
                      <div className="flex justify-center"><Value v={r.plus} tone="plus" /></div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <p data-reveal className="mt-3 text-center text-[10px] text-slate-500">{t('plus.cmp.foot')}</p>
      </section>

      {/* ══════════ GRATIS PARA SIEMPRE ══════════ */}
      <section className="border-y border-white/[0.07] bg-white/[0.018] py-16">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-7">
          <div data-reveal className="mb-8 max-w-2xl">
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-emerald-300">{t('plus.ff.eyebrow')}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{t('plus.ff.title')}</h2>
            <p className="mt-2 text-[12px] leading-6 text-slate-400">{t('plus.ff.desc')}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ffCards.map((c) => (
              <article key={c.t} data-reveal className="rounded-[16px] border border-white/[0.08] bg-[#0b0d19]/70 p-5 transition hover:border-white/[0.16] hover:bg-[#101323]">
                <span className={cx('text-[11px] font-semibold uppercase tracking-[.12em]', c.h)}>{t('plus.ff.badge')}</span>
                <h3 className="mt-3 text-[13px] font-semibold text-slate-100">{c.t}</h3>
                <p className="mt-1.5 text-[11px] leading-5 text-slate-500">{c.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ FAQ ══════════ */}
      <section className="mx-auto max-w-[850px] px-5 py-20 sm:px-7">
        <div data-reveal className="mb-8 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-violet-300">{t('plus.faq.eyebrow')}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{t('plus.faq.title')}</h2>
        </div>
        <div className="space-y-2">
          {faq.map((f, i) => {
            const on = open === i;
            return (
              <div key={f.q} data-reveal className={cx('overflow-hidden rounded-[14px] border transition-colors', on ? 'border-violet-300/25 bg-violet-400/[0.045]' : 'border-white/[0.08] bg-white/[0.02]')}>
                <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
                  <span className="text-[12px] font-medium text-slate-200">{f.q}</span>
                  <span className={cx('text-lg leading-none text-slate-500 transition-transform', on && 'rotate-45 text-violet-200')}>+</span>
                </button>
                <div className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]" style={{ gridTemplateRows: on ? '1fr' : '0fr' }}>
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-[11.5px] leading-6 text-slate-400">{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ══════════ CTA FINAL ══════════ */}
      <section className="border-t border-white/[0.08] bg-[radial-gradient(ellipse_at_50%_100%,rgba(99,102,241,.13),transparent_65%)]">
        <div className="mx-auto flex max-w-[1050px] flex-col items-center gap-6 px-5 py-16 text-center sm:px-7 md:flex-row md:justify-between md:text-left">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{t('plus.cta.title')}</h2>
            <p className="mt-2 text-[12px] text-slate-400">{t('plus.cta.desc')}</p>
          </div>
          <div className="flex flex-wrap items-stretch justify-center gap-2">
            <PlusCheckoutButton plan="anual" className="rounded-full bg-[#5b50cf] px-5 py-2.5 text-center text-[11px] font-semibold text-white transition hover:bg-[#6a5fe0]">
              <span className="block">{t('plus.cta.year', { price: usd(PRICE_YEAR) })}</span>
              <span className="mt-0.5 block text-[10px] font-medium text-emerald-200">{t('plus.cta.yearSave', { saving: usd(YEAR_SAVING) })}</span>
            </PlusCheckoutButton>
            <PlusCheckoutButton plan="mensual" className="flex items-center rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-[11px] font-medium text-slate-200 transition hover:bg-white/[0.08]">{t('plus.cta.month')}</PlusCheckoutButton>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.07] py-8 text-center">
        <div className="mb-3 flex flex-wrap justify-center gap-x-6 gap-y-2 px-4 text-[11px] text-slate-500">
          {[['/', t('nav.clips')], ['/studio', t('nav.studio')], ['/conversor', t('nav.converter')], ['/terms', t('plus.footer.terms')], ['/privacy', t('plus.footer.privacy')], ['/refunds', t('refunds.nav')]].map(([h, l]) => (
            <Link key={h} href={h} className="transition-colors hover:text-slate-200">{l}</Link>
          ))}
        </div>
        <p className="px-4 text-[10px] text-slate-500">© {new Date().getFullYear()} Clipedia · {MAIL}</p>
      </footer>
    </div>
  );
}