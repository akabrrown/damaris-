import type { Metadata } from 'next';
import { Newsreader, Hanken_Grotesk } from 'next/font/google';
import './globals.css';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';
import { PageViewBeacon } from '@/components/page-view-beacon';
import { JsonLd } from '@/components/json-ld';
import { getSiteSettings } from '@/lib/queries';
import { resolveAuthorName } from '@/lib/site-config';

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

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: '%s | Caroline Damaris Donkor',
    default: 'Caroline Damaris Donkor — I give the unsaid a language of its own',
  },
  description:
    'A quiet, text-first home for the poetry, short stories, reflections, quotes, and books of Ghanaian writer Caroline Damaris Donkor.',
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
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': [{ url: '/feed.xml', title: 'Caroline Damaris Donkor — RSS Feed' }],
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Caroline Damaris Donkor',
    title: 'Caroline Damaris Donkor — I give the unsaid a language of its own',
    description:
      'Poetry, short stories, reflections, quotes, and books by Ghanaian writer Caroline Damaris Donkor.',
    images: [
      {
        url: '/api/og?title=All%20Writings',
        width: 1200,
        height: 630,
        alt: 'Caroline Damaris Donkor — All Writings',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Caroline Damaris Donkor',
    description:
      'Poetry, short stories, reflections, quotes, and books by Ghanaian writer Caroline Damaris Donkor.',
    creator: '@carolinedonkor',
    images: ['/api/og?title=All%20Writings'],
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
  icons: {
    icon: '/images/logo-monogram.png',
    shortcut: '/images/logo-monogram.png',
    apple: '/images/logo-monogram.png',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings().catch(() => null);
  const authorName = resolveAuthorName(settings?.author_name);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: authorName,
        description:
          'Poetry, short stories, reflections, quotes, and books by Ghanaian writer Caroline Damaris Donkor.',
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
        <PageViewBeacon />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-sage focus:text-ink focus:border focus:border-ink"
        >
          Skip to content
        </a>
        <PublicHeader authorName={authorName} />
        <main id="main-content" className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12">
          {children}
        </main>
        <PublicFooter authorName={authorName} />
      </body>
    </html>
  );
}
