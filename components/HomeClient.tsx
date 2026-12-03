'use client';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import Gallery from '@/components/Gallery';
import AuthUI from '@/components/AuthUI';

export default function HomeClient() {
  const { t } = useI18n();
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* ===== HEADER FLOTANTE ===== */}
            {/* ===== HERO ===== */}
      <section data-hero-compacto="true" className="relative overflow-hidden border-b border-slate-800/80">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-[1600px] items-center gap-8 px-4 pb-8 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:pb-10 lg:pt-12 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-cyan-300">
              {t('home.badge')}
            </span>
            <h1 className="mt-3 max-w-3xl text-3xl font-black leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-5xl">
              {t('home.title1')}{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">
                {t('home.title2')}
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              {t('home.subtitle')}
            </p>
            <div data-cta-piramide="true" className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-5 sm:flex sm:flex-wrap sm:items-center">
            <Link
              href="/studio"
              className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-3 text-[13px] font-black text-[#04101f] shadow-lg shadow-cyan-500/25 transition hover:brightness-110 active:scale-[0.99] sm:col-span-1 sm:py-2.5"
            >
              <span aria-hidden="true">✂️</span> {t('home.ctaStudio')}
            </Link>
            <Link
              href="/conversor"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-3 text-[12.5px] font-bold text-white transition hover:border-cyan-400 hover:text-cyan-300 active:scale-[0.99] sm:px-5 sm:py-2.5 sm:text-[13px]"
            >
              <span aria-hidden="true">🔄</span>
              <span className="sm:hidden">{t('home.ctaConverterShort')}</span>
              <span className="hidden sm:inline">{t('home.ctaConverter')}</span>
            </Link>
            <Link
              href="/plus"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/10 px-3 py-3 text-[12.5px] font-bold text-violet-200 transition hover:bg-violet-500/20 active:scale-[0.99] sm:px-5 sm:py-2.5 sm:text-[13px]"
            >
              <span aria-hidden="true">⚡</span>
              <span className="sm:hidden">{t('home.ctaPlusShort')}</span>
              <span className="hidden sm:inline">{t('home.ctaPlus')}</span>
            </Link>
          </div>
          </div>
          <div className="relative hidden lg:block">
            <img
              src="/hero/hero-art.webp"
              alt=""
              aria-hidden="true"
              loading="eager"
              fetchPriority="high"
              draggable={false}
              className="pointer-events-none ml-auto w-full max-w-[420px] select-none drop-shadow-[0_0_45px_rgba(139,92,246,0.35)]"
            />
          </div>
        </div>
      </section>

      {/* ===== GALERÍA DE CLIPS ===== */}
      <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
        <div className="block">
          {/* COLUMNA IZQUIERDA: Galería */}
          <section id="gallery">
            <Gallery />
          </section>

</div>
      </div>

      {/* ===== FOOTER PROMO ===== */}
      <section className="border-t border-slate-800">
        <div className="bg-gradient-to-r from-cyan-500/10 via-violet-500/10 to-cyan-500/10 py-10">
          <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 px-6 text-center md:flex-row md:text-left">
            <div>
              <h3 className="text-2xl font-black text-white">
                Descargá clips en{' '}
                <span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">
                  1080p y 4K
                </span>
              </h3>
              <p className="mt-1 text-slate-400">Con Clipedia Plus, sin límites.</p>
            </div>
            <Link
              href="/plus"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 font-bold text-black transition-transform hover:scale-105"
            >
              Activar Clipedia Plus →
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FOOTER LEGAL ===== */}
      <footer className="border-t border-slate-800 py-8 text-center">
        <div className="mb-4 flex justify-center gap-6 text-sm text-slate-500">
          <Link href="/plus" className="hover:text-cyan-400 transition-colors">Clipedia Plus</Link>
          <Link href="/terms" className="hover:text-cyan-400 transition-colors">Términos</Link>
          <Link href="/privacy" className="hover:text-cyan-400 transition-colors">Privacidad</Link>
        </div>
        <p className="text-xs text-slate-600">
          © {new Date().getFullYear()} Clipedia. Todos los derechos reservados.{' '}
          Contacto: soporte@clipedia.net
        </p>
      </footer>
    </main>
  );
}