import type { Metadata } from 'next';
import BillingContent from '@/components/BillingContent';
const T: Record<string, string> = { en: 'Your account · Clipedia', pt: 'Sua conta · Clipedia', ja: 'アカウント · Clipedia' };
// 中文: sentencia aparte; el objeto de arriba queda intacto.
T.zh = "你的账号 · Clipedia";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: T[locale] || T.en, robots: { index: false, follow: false } };
}
export default function Page() { return <BillingContent />; }