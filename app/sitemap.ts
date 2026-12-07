import { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { SITE_ROUTES, languageAlternates, localizedUrl } from '@/lib/seo';
 
export default function sitemap(): MetadataRoute.Sitemap {
  // Omit lastModified unless a reliable content modification date is maintained.
  return SITE_ROUTES.flatMap(route =>
    routing.locales.map(locale => ({
      url: localizedUrl(locale, route),
      alternates: {languages: languageAlternates(route)},
      changeFrequency: 'weekly' as const,
      priority: route === '' ? 1 : 0.9,
    }))
  );
}
