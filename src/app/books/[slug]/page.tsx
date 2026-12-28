import React from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Metadata } from 'next';
import { getBookBySlug } from '@/lib/queries';
import { sanitizeMarkdown } from '@/lib/content-renderer';
import { BackButton } from '@/components/back-button';
import { ShareButton } from '@/components/share-button';
import { SubscribeForm } from '@/components/subscribe-form';
import { RevealOnScroll } from '@/components/motion-primitives';
import { JsonLd } from '@/components/json-ld';
import { resolveAbsoluteUrl } from '@/lib/site-config';
import { stripAlignmentMarkup } from '@/lib/content-renderer';

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) return { title: 'Book Not Found' };

  const cleanSynopsis = stripAlignmentMarkup(book.synopsis_md || '');
  const description = book.subtitle || cleanSynopsis.slice(0, 155);
  const canonicalUrl = resolveAbsoluteUrl(`/books/${book.slug}`);
  const ogImage = resolveAbsoluteUrl(book.cover_path || '/images/og-default.png');

  return {
    title: book.title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'book',
      title: book.title,
      description,
      url: canonicalUrl,
      siteName: 'Caroline Damaris Donkor',
      images: [
        {
          url: ogImage,
          secureUrl: ogImage,
          width: 1200,
          height: 630,
          alt: book.cover_alt || `Book cover for ${book.title}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: book.title,
      description,
      images: [ogImage],
    },
  };
}

export default async function BookDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);

  if (!book) {
    notFound();
  }

  const cleanSynopsis = stripAlignmentMarkup(book.synopsis_md || '');
  const synopsisHtml = sanitizeMarkdown(book.synopsis_md);
  const excerptHtml = book.excerpt_md ? sanitizeMarkdown(book.excerpt_md) : null;

  const statusLabels: Record<string, string> = {
    available: 'Available Now',
    in_progress: 'In Progress',
    upcoming: 'Upcoming',
  };

  return (
    <article className="max-w-[880px] mx-auto py-2 sm:py-6">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Book',
          name: book.title,
          description: book.subtitle || cleanSynopsis.slice(0, 155),
          author: { '@type': 'Person', name: 'Caroline Damaris Donkor' },
          ...(book.cover_path ? { image: book.cover_path } : {}),
          ...(book.release_date ? { datePublished: book.release_date } : {}),
        }}
      />

      {/* Top Bar: Smart Back + Share */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <BackButton fallbackHref="/books" label="Back" />
        <ShareButton title={book.title} excerpt={book.subtitle || undefined} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
        {/* Book Cover Column */}
        <RevealOnScroll className="md:col-span-5">
          <div className="relative aspect-[2/3] w-full max-w-[340px] mx-auto md:mx-0 rounded-2xl border border-line bg-paper-deep overflow-hidden shadow-[0_8px_28px_-14px_rgba(35,39,32,0.22)]">
            {book.cover_path ? (
              <Image
                src={book.cover_path}
                alt={book.cover_alt || `Book cover for ${book.title}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 340px"
                priority
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center h-full">
                <span className="font-serif text-2xl text-ink font-normal">{book.title}</span>
                {book.subtitle && <span className="text-sm text-muted mt-2">{book.subtitle}</span>}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3 max-w-[340px] mx-auto md:mx-0">
            {book.progress === 'available' && book.purchase_url ? (
              <a
                href={book.purchase_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-tactile w-full py-3 rounded-xl bg-ink hover:bg-ink/90 text-paper font-medium text-center text-base inline-block"
              >
                Buy or Read Online &rarr;
              </a>
            ) : (
              <div className="p-3 rounded-xl bg-paper-deep border border-line text-xs text-muted text-center uppercase tracking-wider">
                {book.progress === 'upcoming' && book.release_date
                  ? `Expected: ${book.release_date}`
                  : statusLabels[book.progress] || book.progress}
              </div>
            )}
          </div>
        </RevealOnScroll>

        {/* Book Details Column */}
        <RevealOnScroll delay={80} className="md:col-span-7">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-block px-3 py-1 rounded-full bg-sage text-ink text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-widest">
              {statusLabels[book.progress] || book.progress}
            </span>
            {book.release_date && (
              <span className="text-xs uppercase tracking-wider text-muted font-medium">
                {book.release_date}
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl text-ink font-normal tracking-tight leading-tight">
            {book.title}
          </h1>

          {book.subtitle && (
            <p className="font-serif italic text-xl text-muted mt-2">
              {book.subtitle}
            </p>
          )}

          {/* Synopsis */}
          <div className="mt-8 pt-6 border-t border-line">
            <h2 className="text-xs uppercase tracking-wider text-muted font-semibold mb-4">
              Synopsis
            </h2>
            <div
              className="prose-reading text-base sm:text-lg leading-relaxed"
              dangerouslySetInnerHTML={{ __html: synopsisHtml }}
            />
          </div>

          {/* Excerpt */}
          {excerptHtml && (
            <div className="mt-10 pt-6 border-t border-line">
              <h2 className="text-xs uppercase tracking-wider text-muted font-semibold mb-4">
                Excerpt
              </h2>
              <div
                className="prose-reading text-base sm:text-lg leading-relaxed bg-[#F6F2E8] rounded-2xl p-6 border border-line"
                dangerouslySetInnerHTML={{ __html: excerptHtml }}
              />
            </div>
          )}
        </RevealOnScroll>
      </div>

      {/* Keep Reading Subscribe Banner */}
      <RevealOnScroll>
        <SubscribeForm
          layout="banner"
          heading="Keep Reading"
          helper="Subscribe to hear when new books, editions, and chapters are announced."
        />
      </RevealOnScroll>
    </article>
  );
}
