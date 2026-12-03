import type { Metadata } from 'next';
import ConverterFaq from '@/components/ConverterFaq';
import { buildMetadata, PREFIXED, isPrefixed, type Locale } from '@/lib/i18n/routes';
import Converter from '@/components/Converter';

export default function ConversorPage() {
  return (
    <main className="min-h-screen bg-[#050b18] text-slate-200">
      <Converter />
      <ConverterFaq />
    </main>
  );
}

export function generateStaticParams() {
  return PREFIXED.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isPrefixed(locale)) return {};
  return buildMetadata(locale as Locale, 'conversor');
}
