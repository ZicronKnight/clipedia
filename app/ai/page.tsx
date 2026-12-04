import type { Metadata } from 'next';
import AiContent from '@/components/AiContent';

export const metadata: Metadata = {
  title: 'Cómo usa Clipedia la IA · Clipedia',
  description: 'Clipedia is a stock-footage library and a browser-based video editor. It does not generate content.',
  robots: { index: false, follow: true },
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

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSONLD) }} />
      <AiContent />
    </>
  );
}