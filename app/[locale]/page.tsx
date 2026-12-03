import type { Metadata } from 'next';
import { buildMetadata, PREFIXED, isPrefixed, type Locale } from '@/lib/i18n/routes';
import HomeClient from '@/components/HomeClient';

export default function Page() {
  return <HomeClient />;
}

export function generateStaticParams() {
  return PREFIXED.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isPrefixed(locale)) return {};
  return buildMetadata(locale as Locale, 'home');
}
