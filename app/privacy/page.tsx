import type { Metadata } from 'next';
import PrivacyContent from '@/components/PrivacyContent';

export const metadata: Metadata = {
  title: 'Política de Privacidad · Clipedia',
  description: 'Política de Privacidad de Clipedia: qué datos recolectamos, cómo los usamos, y por qué tus archivos nunca salen de tu navegador.',
};

export default function Page() {
  return <PrivacyContent />;
}