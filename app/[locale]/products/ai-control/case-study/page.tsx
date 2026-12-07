import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createPageMetadata, validatePageLocale, localizedUrl, LANGUAGE_TAGS, SITE_ORIGIN, BRAND_IMAGE, serializeJsonLd } from '@/lib/seo';
import CaseStudyPage from './CaseStudyPage';

type PageProps = {params: Promise<{locale:string}>};

export async function generateMetadata({params}:PageProps) {
  return createPageMetadata(validatePageLocale((await params).locale), '/products/ai-control/case-study');
}

export default async function Page({params}:PageProps) {
  const locale = validatePageLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({locale,namespace:'Seo.caseStudy'});
  const url = localizedUrl(locale,'/products/ai-control/case-study');
  const schema = {
    '@context':'https://schema.org','@type':'Article','@id':`${url}#article`,
    url,headline:t('title'),description:t('description'),inLanguage:LANGUAGE_TAGS[locale],image:BRAND_IMAGE,
    author:{'@type':'Organization','@id':`${SITE_ORIGIN}/#organization`,name:'Evoliq s.r.o.'},
    publisher:{'@type':'Organization','@id':`${SITE_ORIGIN}/#organization`,name:'Evoliq s.r.o.',logo:{'@type':'ImageObject',url:BRAND_IMAGE}},
    mainEntityOfPage:{'@type':'WebPage','@id':url},
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(schema)}} /><CaseStudyPage /></>;
}
