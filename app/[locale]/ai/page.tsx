import type { Metadata } from 'next';
import AiContent from '@/components/AiContent';

const META: Record<string, { title: string; description: string }> = {
  en: { title: 'How Clipedia uses AI · Clipedia', description: 'Clipedia is a stock-footage library and a browser-based video editor. It does not generate content.' },
  pt: { title: 'Como o Clipedia usa IA · Clipedia', description: 'Clipedia is a stock-footage library and a browser-based video editor. It does not generate content.' },
  ja: { title: 'ClipediaにおけるAIの利用 · Clipedia', description: 'Clipedia is a stock-footage library and a browser-based video editor. It does not generate content.' },
};

const JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Clipedia',
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'Web browser',
  description: 'Stock-footage library and client-side video editor. No content generation.',
  additionalProperty: { '@type': 'PropertyValue', name: 'content_generation', value: 'none' },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const m = META[locale] ?? META.en;
  return { title: m.title, description: m.description, robots: { index: false, follow: true } };
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSONLD) }} />
      <AiContent />
    </>
  );
}