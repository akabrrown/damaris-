import type { Metadata, Viewport } from 'next';
import { Newsreader, Hanken_Grotesk } from 'next/font/google';
import './globals.css';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';
import { PageViewBeacon } from '@/components/page-view-beacon';
import { SplashScreen } from '@/components/splash-screen';
import { PwaRegister } from '@/components/pwa-register';
import { PwaInstallPrompt } from '@/components/pwa-install-prompt';
import { JsonLd } from '@/components/json-ld';
import { getSiteSettings } from '@/lib/queries';
import { getCategoryConfig } from '@/lib/categories';
import { getSiteUrl, resolveAbsoluteUrl, resolveAuthorName } from '@/lib/site-config';

const newsreader = Newsreader({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-newsreader',
  style: ['normal', 'italic'],
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-hanken',
});

const SITE_URL = getSiteUrl();
const DEFAULT_OG_IMAGE = resolveAbsoluteUrl('/images/og-default.png');
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const viewport: Viewport = {
  themeColor: '#FAF8F2',
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: '/manifest.webmanifest',
  title: {
    template: '%s | Caroline Damaris Donkor',
    default: 'Caroline Damaris Donkor - Giving the unsaid a voice',
  },
  description:
    'Poetry, short stories, reflections, and quotes by Ghanaian writer Caroline Damaris Donkor - honest words for the things we feel but rarely say.',
  keywords: [
    'Caroline Damaris Donkor',
    'Ghanaian writer',
    'poetry',
    'short stories',
    'reflections',
    'literary essays',
    'quotes',
    'contemporary African literature',
  ],
  authors: [{ name: 'Caroline Damaris Donkor', url: `${SITE_URL}/about` }],
  creator: 'Caroline Damaris Donkor',
  applicationName: 'Caroline Damaris Donkor',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Caroline',
  },
  alternates: {
    types: {
      'application/rss+xml': [{ url: `${SITE_URL}/feed.xml`, title: 'Caroline Damaris Donkor - RSS Feed' }],
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Caroline Damaris Donkor',
    title: 'Caroline Damaris Donkor - Giving the unsaid a voice',
    description:
      'Poetry, short stories, reflections, and quotes by Ghanaian writer Caroline Damaris Donkor - honest words for the things we feel but rarely say.',
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        secureUrl: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'Caroline Damaris Donkor - Giving the unsaid a voice',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Caroline Damaris Donkor - Giving the unsaid a voice',
    description:
      'Poetry, short stories, reflections, and quotes by Ghanaian writer Caroline Damaris Donkor - honest words for the things we feel but rarely say.',
    creator: '@carolinedonkor',
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  ...(GOOGLE_SITE_VERIFICATION ? { verification: { google: GOOGLE_SITE_VERIFICATION } } : {}),
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/icons/icon-192.png',
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings().catch(() => null);
  const authorName = resolveAuthorName(settings?.author_name);
  const categoryConfig = getCategoryConfig(settings);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: authorName,
        description:
          'Poetry, short stories, reflections, and quotes by Ghanaian writer Caroline Damaris Donkor - honest words for the things we feel but rarely say.',
        inLanguage: 'en',
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#author`,
        name: authorName,
        url: `${SITE_URL}/about`,
        image: `${SITE_URL}/images/caroline-portrait.jpg`,
        jobTitle: 'Writer & Poet',
        nationality: 'Ghanaian',
        sameAs: [
          'https://www.instagram.com/damaris__caroline',
          'https://x.com/carolinedonkor',
          'https://medium.com/@carolinedamaris22',
        ],
      },
    ],
  };

  return (
    <html lang="en" className={`${newsreader.variable} ${hankenGrotesk.variable}`}>
      <head>
        {SUPABASE_URL && (
          <>
            <link rel="preconnect" href={SUPABASE_URL} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={SUPABASE_URL} />
          </>
        )}
      </head>
      <body className="bg-paper text-ink min-h-screen flex flex-col font-sans selection:bg-sage-soft selection:text-ink">
        <JsonLd data={structuredData} />
        <SplashScreen />
        <PwaRegister />
        <PwaInstallPrompt />
        <PageViewBeacon />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-sage focus:text-ink focus:border focus:border-ink"
        >
          Skip to content
        </a>
        <PublicHeader authorName={authorName} categories={categoryConfig} />
        <main id="main-content" className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12">
          {children}
        </main>
        <PublicFooter authorName={authorName} />
      </body>
    </html>
  );
}
