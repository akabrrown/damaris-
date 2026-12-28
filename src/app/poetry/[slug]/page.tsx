import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { Calendar } from 'lucide-react';
import { getPostBySlug, getAdjacentPosts, getPostComments } from '@/lib/queries';
import { extractTextAlignment, renderVerse, renderVerseLineHtml, stripAlignmentMarkup } from '@/lib/content-renderer';
import { BackButton } from '@/components/back-button';
import { PrevNextNav } from '@/components/prev-next-nav';
import { ShareButton } from '@/components/share-button';
import { SubscribeForm } from '@/components/subscribe-form';
import { CommentsSection } from '@/components/comments-section';
import { RevealOnScroll } from '@/components/motion-primitives';
import { JsonLd } from '@/components/json-ld';
import { resolveAbsoluteUrl } from '@/lib/site-config';

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug('poem', slug);
  if (!post) return { title: 'Poem Not Found' };

  const title = post.title || 'Poem';
  const cleanBody = stripAlignmentMarkup(post.body_md);
  const description = post.excerpt || cleanBody.slice(0, 155);
  const canonicalUrl = resolveAbsoluteUrl(`/poetry/${post.slug}`);
  const ogImage = resolveAbsoluteUrl(post.featured_image_path || '/images/og-default.png');

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'article',
      title,
      description,
      url: canonicalUrl,
      siteName: 'Caroline Damaris Donkor',
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at,
      authors: ['Caroline Damaris Donkor'],
      images: [
        {
          url: ogImage,
          secureUrl: ogImage,
          width: 1200,
          height: 630,
          alt: post.featured_image_alt || title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function PoemDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug('poem', slug);

  if (!post) {
    notFound();
  }

  const [{ prev, next }, comments] = await Promise.all([
    getAdjacentPosts('poem', post),
    getPostComments(post.id),
  ]);
  const { alignment } = extractTextAlignment(post.body_md);
  const cleanBody = stripAlignmentMarkup(post.body_md);
  const stanzas = renderVerse(post.body_md);

  const formattedDate = post.published_at
    ? new Date(post.published_at)
        .toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        })
        .toUpperCase()
    : '';

  return (
    <article className="max-w-[720px] mx-auto py-2 sm:py-6">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title || 'Poem',
          description: post.excerpt || cleanBody.slice(0, 155),
          datePublished: post.published_at || post.created_at,
          dateModified: post.updated_at,
          author: { '@type': 'Person', name: 'Caroline Damaris Donkor' },
          articleSection: 'Poetry',
          ...(post.featured_image_path ? { image: post.featured_image_path } : {}),
        }}
      />
      {/* Top Bar: Smart Back + Share */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <BackButton fallbackHref="/" label="Back" />
        <ShareButton title={post.title || 'Poem'} excerpt={post.excerpt || undefined} />
      </div>

      {/* Full-width Rounded Cover Image Banner (when available) */}
      {post.featured_image_path && (
        <figure className="mb-8 hero-enter">
          <div className="w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden border border-line bg-paper-deep shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.featured_image_path}
              alt={post.featured_image_alt || post.title || 'Poem artwork'}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
          {post.featured_image_caption && (
            <figcaption className="text-xs text-muted font-sans italic text-center mt-2">
              {post.featured_image_caption}
            </figcaption>
          )}
        </figure>
      )}

      {/* Poem Header */}
      <RevealOnScroll>
        <header className="mb-8 pb-6 border-b border-line">
          <span className="inline-block px-3 py-1 rounded-full bg-[#CFCAB9] text-ink text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-widest mb-4">
            Poetry
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-ink font-normal leading-tight tracking-tight">
            {post.title}
          </h1>
          {formattedDate && (
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted font-medium mt-4">
              <Calendar className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
              <time dateTime={post.published_at || ''}>{formattedDate}</time>
            </div>
          )}
        </header>
      </RevealOnScroll>

      {/* Verse body preserving stanzas, breaks, and indentations (FR-READ-02) */}
      <RevealOnScroll delay={80}>
        <div className={`poem-block text-ink space-y-6 sm:space-y-8 my-8 max-w-[40ch] pl-5 sm:pl-7 border-l-[3px] border-sage ${alignment ? '' : 'text-left'}`} style={alignment ? { textAlign: alignment } : undefined}>
          {stanzas.map((stanza, sIdx) => (
            <p key={sIdx} className="m-0">
              {stanza.map((line, lIdx) => (
                <span
                  key={lIdx}
                  className="poem-line block"
                  dangerouslySetInnerHTML={{ __html: renderVerseLineHtml(line) }}
                />
              ))}
            </p>
          ))}
        </div>
      </RevealOnScroll>

      {/* Prev / Next Navigation */}
      <PrevNextNav prev={prev} next={next} sectionLabel="poems" />

      {/* Keep Reading Subscribe Banner (Website.pdf Page 2) */}
      <RevealOnScroll>
        <SubscribeForm
          layout="banner"
          heading="Keep Reading"
          helper="Leave your email and I'll let you know when something new is here."
        />
      </RevealOnScroll>

      {/* Comments / Reflections Section */}
      <CommentsSection
        postId={post.id}
        allowComments={post.allow_comments ?? true}
        initialComments={comments}
      />
    </article>
  );
}
