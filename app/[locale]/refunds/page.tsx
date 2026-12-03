import type { Metadata } from 'next';
import RefundsContent from '@/components/RefundsContent';
import { isPrefixed, type Locale } from '@/lib/i18n/routes';
const T: Record<string, string> = { en: 'Refund Policy · Clipedia', pt: 'Política de Reembolsos · Clipedia', ja: '返金ポリシー · Clipedia' };
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: T[locale] || T.en };
}
export default function Page() { return <RefundsContent />; }