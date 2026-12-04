import type { Metadata } from 'next';
import PrivacyContent from '@/components/PrivacyContent';

const META: Record<string, { title: string; description: string }> = {
  en: { title: 'Privacy Policy · Clipedia', description: 'Clipedia Privacy Policy: what data we collect, how we use it, and why your files never leave your browser.' },
  pt: { title: 'Política de Privacidade · Clipedia', description: 'Política de Privacidade do Clipedia: quais dados coletamos, como os usamos e por que seus arquivos nunca saem do seu navegador.' },
  ja: { title: 'プライバシーポリシー · Clipedia', description: 'Clipediaプライバシーポリシー:収集するデータ、利用目的、そしてあなたのファイルがブラウザの外に出ない理由。' },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const m = META[locale] ?? META.en;
  return { title: m.title, description: m.description };
}

export default function Page() {
  return <PrivacyContent />;
}