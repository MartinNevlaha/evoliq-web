import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';

export const SITE_ORIGIN = 'https://www.evoliq.cz';
export const SITE_ROUTES = ['', '/services', '/products/ai-control', '/products/ai-control/case-study', '/labs', '/labs/unflatten-w'] as const;
export type SiteLocale = (typeof routing.locales)[number];
export type SiteRoute = (typeof SITE_ROUTES)[number];
export const LANGUAGE_TAGS: Record<SiteLocale, string> = {cs:'cs-CZ',sk:'sk-SK',en:'en-US'};
export const OG_LOCALES: Record<SiteLocale, string> = {cs:'cs_CZ',sk:'sk_SK',en:'en_US'};
export const BRAND_IMAGE = `${SITE_ORIGIN}/logo-evoliq-dark.png`;

export function validatePageLocale(locale: string): SiteLocale {
  if (!hasLocale(routing.locales, locale)) notFound();
  return locale;
}

export function localizedUrl(locale: SiteLocale, route: SiteRoute) {
  return `${SITE_ORIGIN}/${locale}${route}`;
}

export function languageAlternates(route: SiteRoute) {
  return {
    ...Object.fromEntries(routing.locales.map(locale => [LANGUAGE_TAGS[locale], localizedUrl(locale, route)])),
    'x-default': localizedUrl(routing.defaultLocale, route),
  };
}

export function pageAlternates(locale: SiteLocale, route: SiteRoute) {
  return {canonical: localizedUrl(locale, route), languages: languageAlternates(route)};
}

type StandardRoute = Exclude<SiteRoute, '/labs' | '/labs/unflatten-w'>;
const namespaces = {'':'Metadata','/services':'Seo.services','/products/ai-control':'Seo.aiControl','/products/ai-control/case-study':'Seo.caseStudy'} as const;

export async function createPageMetadata(locale: SiteLocale, route: StandardRoute): Promise<Metadata> {
  const [t, common] = await Promise.all([getTranslations({locale,namespace:namespaces[route]}), getTranslations({locale,namespace:'Seo'})]);
  const title = t('title');
  const description = t('description');
  const image = {url:BRAND_IMAGE,width:1024,height:1024,alt:common('imageAlt'),type:'image/png'};
  return {
    title:{absolute:title}, description,
    alternates:pageAlternates(locale,route),
    openGraph:{title,description,url:localizedUrl(locale,route),type:route.endsWith('/case-study')?'article':'website',siteName:'Evoliq s.r.o.',locale:OG_LOCALES[locale],alternateLocale:routing.locales.filter(l=>l!==locale).map(l=>OG_LOCALES[l]),images:[image]},
    twitter:{card:'summary_large_image',title,description,images:[{url:BRAND_IMAGE,alt:common('imageAlt')}]},
  };
}

export function serializeJsonLd(value: Record<string, unknown>) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
