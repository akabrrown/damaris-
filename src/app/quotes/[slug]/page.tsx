import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getPostBySlug, getAdjacentPosts, getSiteSettings, getPostComments } from '@/lib/queries';
import { BackButton } from '@/components/back-button';
import { PrevNextNav } from '@/components/prev-next-nav';
import { ShareButton } from '@/components/share-button';
import { SubscribeForm } from '@/components/subscribe-form';
import { CommentsSection } from '@/components/comments-section';
import { RevealOnScroll } from '@/components/motion-primitives';
import { resolveAbsoluteUrl } from '@/lib/site-config';
import { JsonLd } from '@/components/json-ld';
import { extractTextAlignment, stripAlignmentMarkup } from '@/lib/content-renderer';

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug('quote', slug);
  if (!post) return { title: 'Quote Not Found' };

  const cleanBody = stripAlignmentMarkup(post.body_md);
  const customTitle = post.title?.trim();
  const title = customTitle || `Quote: "${cleanBody.slice(0, 50)}${cleanBody.length > 50 ? '…' : ''}"`;
  const description = cleanBody.slice(0, 160);
  const canonicalUrl = resolveAbsoluteUrl(`/quotes/${post.slug}`);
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
      images: [
        {
          url: ogImage,
          secureUrl: ogImage,
          width: 1200,
          height: 630,
          alt: title,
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

export default async function QuoteDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPostBySlug('quote', slug),
    getSiteSettings(),
  ]);

  if (!post) {
    notFound();
  }

  const [{ prev, next }, comments] = await Promise.all([
    getAdjacentPosts('quote', post),
    getPostComments(post.id),
  ]);

  const formattedDate = post.published_at
    ? new Date(post.published_at)
        .toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        })
        .toUpperCase()
    : '';

  const authorName =
    post.attribution ||
    (settings?.author_name && settings.author_name !== '[Author Name]'
      ? settings.author_name
      : 'Caroline Damaris Donkor');
  const { alignment } = extractTextAlignment(post.body_md);
  const cleanBody = stripAlignmentMarkup(post.body_md);

  const canonicalUrl = resolveAbsoluteUrl(`/quotes/${post.slug}`);

  return (
    <article className="max-w-[700px] mx-auto py-2 sm:py-6">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: post.title?.trim() || `Quote by ${authorName}`,
          text: cleanBody,
          author: { '@type': 'Person', name: authorName },
          datePublished: post.published_at || post.created_at,
          dateModified: post.updated_at,
          url: canonicalUrl,
        }}
      />
      {/* Top Bar: Smart Back + Share */}
      <div className="flex items-center justify-between gap-4 mb-10">
        <BackButton fallbackHref="/quotes" label="Back" />
        <ShareButton title={`Quote: "${cleanBody.slice(0, 60)}"`} excerpt={cleanBody} />
      </div>

      {/* Decorative Quote Card (Website.pdf Page 4) */}
      <RevealOnScroll>
        <div className="relative rounded-[28px] border-[2.5px] border-[#9B8E78] bg-paper px-6 sm:px-12 py-14 sm:py-16 text-center my-8">
          <span
            aria-hidden="true"
            className="absolute -top-7 left-7 sm:left-10 bg-paper px-3 font-serif text-7xl sm:text-8xl leading-none text-[#9B8E78] select-none"
          >
            &ldquo;
          </span>

          <span className="inline-block px-3 py-1 rounded-full bg-[#CFCAB9] text-ink text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-widest mb-6">
            Quote
          </span>

          {post.title?.trim() && (
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-ink mb-6">
              {post.title}
            </h1>
          )}

          <blockquote className={`font-serif text-2xl sm:text-3xl md:text-4xl text-ink leading-relaxed font-normal max-w-[36ch] mx-auto whitespace-pre-line ${alignment ? '' : ''}`} style={alignment ? { textAlign: alignment } : undefined}>
            {cleanBody}
          </blockquote>

          <div className="mt-8 text-lg sm:text-xl font-serif text-ink/85">
            &ndash; {authorName}
          </div>

          {formattedDate && (
            <time
              dateTime={post.published_at || ''}
              className="block mt-2 text-xs uppercase tracking-wider text-muted font-sans"
            >
              {formattedDate}
            </time>
          )}

          <span
            aria-hidden="true"
            className="absolute -bottom-9 right-7 sm:right-10 bg-paper px-3 font-serif text-7xl sm:text-8xl leading-none text-[#9B8E78] select-none"
          >
            &rdquo;
          </span>
        </div>
      </RevealOnScroll>

      {/* Prev / Next Navigation */}
      <PrevNextNav prev={prev} next={next} sectionLabel="quotes" />

      {/* Keep Reading Subscribe Banner */}
      <RevealOnScroll>
        <SubscribeForm
          layout="banner"
          heading="Keep Reading"
          helper="Leave your email and I'll let you know when something new is here."
        />
      </RevealOnScroll>

      {/* Reader Comments Section */}
      <CommentsSection
        postId={post.id}
        allowComments={post.allow_comments ?? true}
        initialComments={comments}
      />
    </article>
  );
}
