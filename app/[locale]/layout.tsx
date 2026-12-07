import type { Metadata, Viewport } from "next";
import "../globals.css";
import {NextIntlClientProvider} from 'next-intl';
import {getMessages} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import { SITE_ORIGIN, BRAND_IMAGE, validatePageLocale, serializeJsonLd } from '@/lib/seo';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' }
  ],
};

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  const validLocale = validatePageLocale(locale);
  const messages = await getMessages({locale: validLocale});
  const metadata = messages.Metadata as {title:string;description:string};
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: {default:metadata.title,template:'%s | Evoliq s.r.o.'},
    description: metadata.description,
    authors:[{name:'Evoliq s.r.o.'}],creator:'Evoliq s.r.o.',publisher:'Evoliq s.r.o.',
    robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-video-preview':-1,'max-image-preview':'large','max-snippet':-1}},
    verification:{google:process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || 's-ASQ9Xk8RyL781u85FtENLjytCgHR8nQ6wXCjRPArQ'},
    category:'technology',
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  
  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }
 
  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: 'Evoliq s.r.o.',
    url: SITE_ORIGIN,
    logo: BRAND_IMAGE,
    description: (messages as any).Metadata.description,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'CZ',
    },
    sameAs: [
      'https://www.linkedin.com/company/evoliq',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      availableLanguage: ['cs', 'en', 'sk'],
    },
  };

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
             __html: `(function(){try{const s=localStorage.getItem('theme');const m=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.classList.add((s||m)==='dark'?'dark':'');}catch(e){}})();`
          }}
        />
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
