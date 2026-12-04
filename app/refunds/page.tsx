import type { Metadata } from 'next';
import RefundsContent from '@/components/RefundsContent';
export const metadata: Metadata = { title: 'Política de reembolsos · Clipedia', description: 'Garantía de devolución de 7 días, sin preguntas ni condiciones.' };
export default function Page() { return <RefundsContent />; }