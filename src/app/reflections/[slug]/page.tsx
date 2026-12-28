import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { Calendar } from 'lucide-react';
import { getPostBySlug, getAdjacentPosts, getPostComments } from '@/lib/queries';
import { extractTextAlignment, sanitizeMarkdown, stripAlignmentMarkup } from '@/lib/content-renderer';
import { calculateReadingTime } from '@/lib/reading-time';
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
  const post = await getPostBySlug('reflection', slug);
  if (!post) return { title: 'Reflection Not Found' };

  const title = post.title || 'Reflection';
  const cleanBody = stripAlignmentMarkup(post.body_md);
  const description = post.excerpt || cleanBody.slice(0, 155);
  const canonicalUrl = resolveAbsoluteUrl(`/reflections/${post.slug}`);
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

export default async function ReflectionDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug('reflection', slug);

  if (!post) {
    notFound();
  }

  const [{ prev, next }, comments] = await Promise.all([
    getAdjacentPosts('reflection', post),
    getPostComments(post.id),
  ]);
  const readingTime = calculateReadingTime(post.body_md);
  const { alignment } = extractTextAlignment(post.body_md);
  const cleanBody = stripAlignmentMarkup(post.body_md);
  const bodyHtml = sanitizeMarkdown(post.body_md);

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
          headline: post.title || 'Reflection',
          description: post.excerpt || cleanBody.slice(0, 155),
          datePublished: post.published_at || post.created_at,
          dateModified: post.updated_at,
          author: { '@type': 'Person', name: 'Caroline Damaris Donkor' },
          articleSection: 'Reflections',
          ...(post.featured_image_path ? { image: post.featured_image_path } : {}),
        }}
      />
      {/* Top Bar: Smart Back + Share */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <BackButton fallbackHref="/" label="Back" />
        <ShareButton title={post.title || 'Reflection'} excerpt={post.excerpt || undefined} />
      </div>

      {/* Full-width Rounded Cover Image Banner */}
      {post.featured_image_path && (
        <figure className="mb-8 hero-enter">
          <div className="w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden border border-line bg-paper-deep shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.featured_image_path}
              alt={post.featured_image_alt || post.title || 'Reflection featured artwork'}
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

      {/* Header */}
      <RevealOnScroll>
        <header className="mb-8 p-6 sm:p-8 rounded-2xl border border-moss/25 border-t-[3.5px] border-t-moss/70 bg-sage-soft/45">
          <span className="inline-block px-3 py-1 rounded-full bg-[#CFCAB9] text-ink text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-widest mb-4">
            Reflection
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-ink font-normal leading-tight tracking-tight">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wider text-muted font-medium mt-4">
            <Calendar className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
            <time dateTime={post.published_at || ''}>{formattedDate}</time>
            <span aria-hidden="true">&middot;</span>
            <span>{readingTime} min read</span>
          </div>
          {post.excerpt && (
            <p className="font-serif italic text-xl text-ink/85 mt-4 leading-relaxed">
              &ldquo;{post.excerpt}&rdquo;
            </p>
          )}
        </header>
      </RevealOnScroll>

      {/* Prose Body */}
      <RevealOnScroll delay={80}>
        <div
          className="prose-reading leading-relaxed max-w-[62ch]"
          style={alignment ? { textAlign: alignment } : undefined}
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />
      </RevealOnScroll>

      {/* Prev / Next Navigation */}
      <PrevNextNav prev={prev} next={next} sectionLabel="reflections" />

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
