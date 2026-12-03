import { notFound } from 'next/navigation';
import { I18nProvider } from '@/lib/i18n';
import { isPrefixed, PREFIXED, type Locale } from '@/lib/i18n/routes';

export function generateStaticParams() {
  return PREFIXED.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isPrefixed(locale)) notFound();
  return <I18nProvider locale={locale as Locale}>{children}</I18nProvider>;
}
