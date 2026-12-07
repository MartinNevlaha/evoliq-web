import { setRequestLocale } from 'next-intl/server';
import { createPageMetadata, validatePageLocale } from '@/lib/seo';
import ServicesPage from './ServicesPage';

type PageProps = {params: Promise<{locale:string}>};

export async function generateMetadata({params}:PageProps) {
  return createPageMetadata(validatePageLocale((await params).locale), '/services');
}

export default async function Page({params}:PageProps) {
  setRequestLocale(validatePageLocale((await params).locale));
  return <ServicesPage />;
}
