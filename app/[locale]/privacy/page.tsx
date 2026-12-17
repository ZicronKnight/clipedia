import type { Metadata } from 'next';
import PrivacyContent from '@/components/PrivacyContent';

const META: Record<string, { title: string; description: string }> = {
  en: { title: 'Privacy Policy · Clipedia', description: 'Clipedia Privacy Policy: what data we collect, how we use it, and why your files never leave your browser.' },
  pt: { title: 'Política de Privacidade · Clipedia', description: 'Política de Privacidade do Clipedia: quais dados coletamos, como os usamos e por que seus arquivos nunca saem do seu navegador.' },
  ja: { title: 'プライバシーポリシー · Clipedia', description: 'Clipediaプライバシーポリシー:収集するデータ、利用目的、そしてあなたのファイルがブラウザの外に出ない理由。' },
};
// 中文: sentencia aparte; el objeto de arriba queda intacto.
META.zh = { title: "隐私政策 · Clipedia", description: "Clipedia 隐私政策：我们收集哪些数据、如何使用，以及为什么你的文件永不离开浏览器。" };


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const m = META[locale] ?? META.en;
  return { title: m.title, description: m.description };
}

export default function Page() {
  return <PrivacyContent />;
}