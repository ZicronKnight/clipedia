import type { Metadata } from 'next';
import TermsContent from '@/components/TermsContent';

export const metadata: Metadata = {
  title: 'Términos y Condiciones · Clipedia',
  description: 'Términos y Condiciones de Clipedia: licencia de contenido royalty-free, planes, renovación, cancelación y responsabilidad.',
};

export default function Page() {
  return <TermsContent />;
}