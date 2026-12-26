import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { getPostBySlug, getAdjacentPosts, getSiteSettings, getPostComments } from '@/lib/queries';
import { PrevNextNav } from '@/components/prev-next-nav';
import { ShareButton } from '@/components/share-button';
import { SubscribeForm } from '@/components/subscribe-form';
import { CommentsSection } from '@/components/comments-section';
import { RevealOnScroll } from '@/components/motion-primitives';

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug('quote', slug);
  if (!post) return { title: 'Quote Not Found' };

  const customTitle = post.title?.trim();
  const title = customTitle || `Quote: "${post.body_md.slice(0, 50)}${post.body_md.length > 50 ? '…' : ''}"`;
  const description = post.body_md.slice(0, 160);
  const ogImage = `/api/og?title=${encodeURIComponent(customTitle || post.body_md.slice(0, 75))}&kind=quote`;

  return {
    title,
    description,
    alternates: { canonical: `/quotes/${post.slug}` },
    openGraph: {
      type: 'article',
      title,
      description,
      url: `/quotes/${post.slug}`,
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at,
      images: [{ url: ogImage, alt: title }],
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

  return (
    <article className="max-w-[700px] mx-auto py-2 sm:py-6">
      {/* Top Bar: Back + Share */}
      <div className="flex items-center justify-between gap-4 mb-10">
        <Link
          href="/quotes"
          className="group inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors py-1"
        >
          <ArrowLeft
            className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          <span>Back</span>
        </Link>
        <ShareButton title={`Quote: "${post.body_md.slice(0, 60)}"`} excerpt={post.body_md} />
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

          {post.title?.trim() && (
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-ink mb-6">
              {post.title}
            </h1>
          )}

          <blockquote className="font-serif text-2xl sm:text-3xl md:text-4xl text-ink leading-relaxed font-normal max-w-[36ch] mx-auto">
            {post.body_md}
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
          helper="Subscribe to get new writings, reflections and more."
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
