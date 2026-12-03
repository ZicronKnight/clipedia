import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/i18n/routes';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/login', '/signup'] }],
    sitemap: SITE + '/sitemap.xml',
  };
}
