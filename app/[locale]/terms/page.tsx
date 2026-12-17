import type { Metadata } from 'next';
import TermsContent from '@/components/TermsContent';

const META: Record<string, { title: string; description: string }> = {
  en: { title: 'Terms and Conditions · Clipedia', description: 'Clipedia Terms and Conditions: royalty-free content license, plans, renewal, cancellation and liability.' },
  pt: { title: 'Termos e Condições · Clipedia', description: 'Termos e Condições do Clipedia: licença de conteúdo royalty-free, planos, renovação, cancelamento e responsabilidade.' },
  ja: { title: '利用規約 · Clipedia', description: 'Clipedia利用規約:ロイヤルティーフリーコンテンツのライセンス、プラン、更新、キャンセル、責任。' },
};
// 中文: sentencia aparte; el objeto de arriba queda intacto.
META.zh = { title: "条款与条件 · Clipedia", description: "Clipedia 条款与条件：免版税内容许可、套餐、续费、取消与责任。" };


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const m = META[locale] ?? META.en;
  return { title: m.title, description: m.description };
}

export default function Page() {
  return <TermsContent />;
}