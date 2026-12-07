import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createPageMetadata, validatePageLocale, localizedUrl, LANGUAGE_TAGS, SITE_ORIGIN, serializeJsonLd } from '@/lib/seo';
import AIControlPage from './AIControlPage';

type PageProps = {params: Promise<{locale:string}>};

export async function generateMetadata({params}:PageProps) {
  return createPageMetadata(validatePageLocale((await params).locale), '/products/ai-control');
}

export default async function Page({params}:PageProps) {
  const locale = validatePageLocale((await params).locale);
  setRequestLocale(locale);
  const [seo, product] = await Promise.all([
    getTranslations({locale,namespace:'Seo.aiControl'}),
    getTranslations({locale,namespace:'AIControl'}),
  ]);
  const features = product.raw('features') as Record<string, unknown>;
  const featureNames = Object.values(features)
    .filter((feature): feature is {title:string} =>
      typeof feature === 'object' && feature !== null && 'title' in feature &&
      typeof feature.title === 'string' && feature.title.trim().length > 0)
    .map(feature => feature.title);
  const productSchema = {
    '@context':'https://schema.org',
    '@type':'SoftwareApplication',
    '@id':`${localizedUrl(locale,'/products/ai-control')}#application`,
    name:'AI Control',
    url:localizedUrl(locale,'/products/ai-control'),
    inLanguage:LANGUAGE_TAGS[locale],
    applicationCategory:'BusinessApplication',
    applicationSubCategory:'Audit Management System',
    operatingSystem:'Web Browser',
    provider:{'@type':'Organization','@id':`${SITE_ORIGIN}/#organization`,name:'Evoliq s.r.o.',url:SITE_ORIGIN},
    description:seo('description'),
    featureList:featureNames,
    screenshot:`${SITE_ORIGIN}/audit-plan.png`,
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(productSchema)}} /><AIControlPage /></>;
}
