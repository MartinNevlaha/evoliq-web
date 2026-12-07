import { setRequestLocale } from 'next-intl/server';
import { createPageMetadata, validatePageLocale } from '@/lib/seo';
import NavBar from '@/components/sections/NavBar';
import Hero from '@/components/sections/Hero';
import Services from '@/components/sections/Services';
import Contact from '@/components/sections/Contact';
import { Products } from '@/components/sections/Products';
import { About } from '@/components/sections/About';
import { Footer } from '@/components/sections/Footer';
import CookieConsent from '@/components/common/CookieConsent';

type PageProps = {params: Promise<{locale:string}>};

export async function generateMetadata({params}: PageProps) {
  return createPageMetadata(validatePageLocale((await params).locale), '');
}

export default async function Page({params}:PageProps){
  setRequestLocale(validatePageLocale((await params).locale));
  
  return (
    <>
      <div className="min-h-dvh bg-white dark:bg-neutral-950 text-black dark:text-white">
        <NavBar/>
        <Hero/>
        <Products/>
        <Services/>
        <About/>
        <Contact/>
        <Footer/>
        <CookieConsent/>
      </div>
    </>
  );
}
