import React from 'react';
import Link from 'next/link';
import { Post } from '@/lib/types';
import { calculateReadingTime } from '@/lib/reading-time';
import { getPiecePath } from '@/lib/routing';
import { ArrowUpRight, Calendar } from 'lucide-react';
import { BotanicalSprig } from './botanical-art';

interface EntryRowProps {
  post: Post;
  showKindLabel?: boolean;
}

export function EntryRow({ post, showKindLabel = true }: EntryRowProps) {
  const href = getPiecePath(post.kind, post.slug);

  const formattedDate = post.published_at
    ? new Date(post.published_at)
        .toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
        .toUpperCase()
    : '';

  const readingTime =
    post.kind === 'story' || post.kind === 'reflection'
      ? calculateReadingTime(post.body_md)
      : null;

  /* Decorative Quote Card matching Page 4 of Website.pdf */
  if (post.kind === 'quote') {
    return (
      <article className="relative my-10 sm:my-12 group">
        <Link
          href={href}
          className="relative block rounded-[28px] border-[2.5px] border-[#9B8E78] bg-paper px-6 sm:px-10 py-10 sm:py-12 text-center transition-all duration-300 hover:border-moss hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-14px_rgba(35,39,32,0.18)] focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4"
        >
          {/* Oversized Opening Quote breaking the border */}
          <span
            aria-hidden="true"
            className="absolute -top-6 left-7 sm:left-9 bg-paper px-2.5 font-serif text-6xl sm:text-7xl leading-none text-[#9B8E78] group-hover:text-moss transition-colors select-none"
          >
            &ldquo;
          </span>

          {post.title?.trim() && (
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink mb-4">
              {post.title}
            </h2>
          )}

          <blockquote className="font-serif text-xl sm:text-2xl text-ink leading-relaxed max-w-[46ch] mx-auto">
            {post.body_md}
          </blockquote>

          <div className="mt-6 text-base sm:text-lg font-serif text-ink/85">
            &ndash; {post.attribution || 'Caroline Damaris Donkor'}
          </div>

          {formattedDate && (
            <time
              dateTime={post.published_at || ''}
              className="block mt-2 text-[11px] uppercase tracking-wider text-muted font-sans"
            >
              {formattedDate}
            </time>
          )}

          {/* Oversized Closing Quote breaking the border */}
          <span
            aria-hidden="true"
            className="absolute -bottom-8 right-7 sm:right-9 bg-paper px-2.5 font-serif text-6xl sm:text-7xl leading-none text-[#9B8E78] group-hover:text-moss transition-colors select-none"
          >
            &rdquo;
          </span>
        </Link>
      </article>
    );
  }

  /* Poems, Stories, Reflections */
  return (
    <article className="editorial-card my-5 rounded-2xl border border-line bg-[#F6F2E8] overflow-hidden group shadow-[0_2px_10px_-6px_rgba(35,39,32,0.08)]">
      <Link
        href={href}
        className="block p-5 sm:p-7 focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-[-2px] rounded-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted uppercase tracking-wider mb-3 font-medium">
          <div className="flex items-center gap-2">
            {showKindLabel && (
              <span className="px-2.5 py-0.5 rounded-full bg-sage text-ink text-[10px] tracking-widest font-sans font-semibold">
                {post.kind === 'story' ? 'Story' : post.kind}
              </span>
            )}
            {readingTime && <span>{readingTime} min read</span>}
          </div>
          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 text-[11px]">
              <Calendar className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
              <time dateTime={post.published_at || ''}>{formattedDate}</time>
            </span>
          )}
        </div>

        <div className="flex gap-5 items-start justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-ink group-hover:text-moss transition-colors">
              {post.title}
            </h2>
            {post.kind === 'poem' ? (
              <p className="font-serif italic text-lg text-ink/85 leading-relaxed whitespace-pre-line mt-2 line-clamp-3">
                &ldquo;
                {post.excerpt || post.body_md.trim().split('\n').slice(0, 3).join('\n')}
                &rdquo;
              </p>
            ) : (
              post.excerpt && (
                <p className="font-serif italic text-lg text-ink/85 leading-relaxed mt-2 line-clamp-2">
                  {post.excerpt}
                </p>
              )
            )}
          </div>

          <div className="w-20 h-20 sm:w-28 sm:h-24 shrink-0 rounded-xl overflow-hidden border border-line/70 bg-[#EFEBE0] flex items-center justify-center">
            {post.featured_image_path ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={post.featured_image_path}
                alt={post.featured_image_alt || post.title || 'Piece artwork'}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            ) : (
              <BotanicalSprig className="w-14 h-14 text-ink/50" />
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-line/60 flex items-center justify-between text-xs uppercase tracking-wider font-sans font-medium">
          <span className="inline-flex items-center gap-1 text-[#7A5238] group-hover:text-ink transition-colors">
            Read
            <ArrowUpRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>
    </article>
  );
}
