import type { Metadata } from 'next';
import ConverterFaq from '@/components/ConverterFaq';
import { buildMetadata } from '@/lib/i18n/routes';
import Converter from '@/components/Converter';

export const metadata = buildMetadata('es', 'conversor');export default function ConversorPage() {
  return (
    <main className="min-h-screen bg-[#050b18] text-slate-200">
      <Converter />
      <ConverterFaq />
    </main>
  );
}
