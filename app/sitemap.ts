import type { MetadataRoute } from 'next';
import { LOCALES, absoluteUrl, PAGE_PATH, type PageKey } from '@/lib/i18n/routes';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.keys(PAGE_PATH) as PageKey[];
  const now = new Date();
  const priority: Record<PageKey, number> = { home: 1, plus: 0.9, studio: 0.8, conversor: 0.8 };
  const out: MetadataRoute.Sitemap = [];
  for (const page of pages) {
    for (const locale of LOCALES) {
      out.push({
        url: absoluteUrl(locale, page),
        lastModified: now,
        changeFrequency: page === 'home' ? 'daily' : 'weekly',
        priority: priority[page],
        alternates: {
          languages: Object.fromEntries(LOCALES.map((l) => [l, absoluteUrl(l, page)])),
        },
      });
    }
  }
  return out;
}
