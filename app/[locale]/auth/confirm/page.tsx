import type { Metadata } from 'next';
import { PREFIXED, isPrefixed, type Locale } from '@/lib/i18n/routes';
import { authMetadata } from '@/lib/i18n/auth-seo';

// El AuthConfirmGate del layout resuelve el token y muestra el cartel.
// Esta ruta existe para que el enlace del correo sea limpio y noindexable.
export default function AuthConfirmPage() {
  return <div className="min-h-[60dvh]" aria-hidden="true" />;
}

export function generateStaticParams() {
  return PREFIXED.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isPrefixed(locale)) return {};
  return authMetadata(locale as Locale, 'confirm');
}
