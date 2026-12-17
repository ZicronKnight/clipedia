import type { Metadata } from 'next';
import { buildMetadata, PREFIXED, isPrefixed, type Locale } from '@/lib/i18n/routes';
import Link from 'next/link';
import Studio from '@/components/studio/Studio';

export default function StudioPage() {
  return (
    <main className="flex min-h-dvh flex-col bg-slate-950 text-white">
      <header className="hidden lg:block z-40 shrink-0 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-3">
          <Link href="/" className="flex items-center gap-2">
            <img src="/logo/monogram-studio.png" alt="Clipedia Studio" className="h-8 w-8 object-contain" />
            <span className="font-bold">Clipedia <span className="text-cyan-400">Studio</span></span>
          </Link>
        </div>
      </header>
      <div className="min-h-0 flex-1">
        <Studio />
      </div>
    </main>
  );
}
export function generateStaticParams() {
  return PREFIXED.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isPrefixed(locale)) return {};
  return buildMetadata(locale as Locale, 'studio');
}
