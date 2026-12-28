import React from 'react';
import Link from 'next/link';
import { Post } from '@/lib/types';
import { calculateReadingTime } from '@/lib/reading-time';
import { getPiecePath } from '@/lib/routing';
import { ArrowUpRight, Calendar, Clock } from 'lucide-react';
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

  /* 1. QUOTE — Epigraph Pull-Quote Frame (Website.pdf Page 4) */
  if (post.kind === 'quote') {
    return (
      <article className="relative my-10 sm:my-12 group">
        <Link
          href={href}
          className="relative block rounded-[28px] border-[2.5px] border-[#9B8E78] bg-paper px-6 sm:px-10 py-10 sm:py-12 text-center transition-all duration-300 hover:border-moss hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-14px_rgba(35,39,32,0.18)] focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4"
        >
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

          <blockquote className="font-serif text-xl sm:text-2xl text-ink leading-relaxed max-w-[46ch] mx-auto whitespace-pre-line">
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

  /* 2. POETRY — Chapbook / Broadsheet Folio (left sage stanza rule + verse cadence) */
  if (post.kind === 'poem') {
    const versePreview = post.excerpt || post.body_md.trim().split('\n').slice(0, 4).join('\n');

    return (
      <article className="editorial-card my-6 rounded-2xl border border-line border-l-[4px] border-l-sage bg-[#F6F2E8] overflow-hidden group shadow-[0_2px_10px_-6px_rgba(35,39,32,0.08)]">
        <Link
          href={href}
          className="block p-5 sm:p-8 focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-[-2px] rounded-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted uppercase tracking-wider mb-4 font-medium">
            {showKindLabel ? (
              <span className="px-2.5 py-0.5 rounded-full bg-paper border border-sage text-moss text-[10px] tracking-widest font-sans font-semibold">
                Poetry
              </span>
            ) : (
              <span className="text-[10px] tracking-[0.2em] text-moss font-sans font-semibold">
                Verse
              </span>
            )}
            {formattedDate && (
              <span className="inline-flex items-center gap-1.5 text-[11px]">
                <Calendar className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                <time dateTime={post.published_at || ''}>{formattedDate}</time>
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-5 sm:gap-7 items-start justify-between">
            <div className="flex-1 min-w-0">
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-ink group-hover:text-moss transition-colors leading-tight">
                {post.title}
              </h2>
              <div className="mt-3 pl-4 border-l border-sage/80">
                <p className="font-serif italic text-lg sm:text-[1.18rem] text-ink/85 leading-[1.65] whitespace-pre-line line-clamp-4 m-0">
                  {versePreview}
                </p>
              </div>
            </div>

            {post.featured_image_path && (
              <div className="w-full sm:w-28 h-36 sm:h-28 shrink-0 rounded-xl overflow-hidden border border-line/70 bg-paper-deep">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.featured_image_path}
                  alt={post.featured_image_alt || post.title || 'Poem artwork'}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-line/60 flex items-center justify-between text-xs uppercase tracking-wider font-sans font-medium">
            <span className="inline-flex items-center gap-1 text-[#7A5238] group-hover:text-ink transition-colors">
              Read poem
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </span>
            <span aria-hidden="true" className="text-sage text-sm leading-none">&#10022;</span>
          </div>
        </Link>
      </article>
    );
  }

  /* 3. REFLECTION — Journal / Stationery Essay Note (warm sage tint + moss top bar) */
  if (post.kind === 'reflection') {
    return (
      <article className="editorial-card my-6 rounded-2xl border border-moss/25 border-t-[3.5px] border-t-moss/70 bg-sage-soft/50 overflow-hidden group shadow-[0_2px_12px_-6px_rgba(35,39,32,0.09)]">
        <Link
          href={href}
          className="block p-5 sm:p-7 focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-[-2px] rounded-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted uppercase tracking-wider mb-3 font-medium">
            <div className="flex items-center gap-2">
              {showKindLabel && (
                <span className="px-2.5 py-0.5 rounded-full bg-moss text-paper text-[10px] tracking-widest font-sans font-semibold">
                  Reflection
                </span>
              )}
              {readingTime && (
                <span className="inline-flex items-center gap-1 text-[11px] text-ink/75">
                  <Clock className="w-3 h-3 opacity-75" aria-hidden="true" />
                  {readingTime} min read
                </span>
              )}
            </div>
            {formattedDate && (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-ink/75">
                <Calendar className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                <time dateTime={post.published_at || ''}>{formattedDate}</time>
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-5 items-start justify-between">
            <div className="flex-1 min-w-0">
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-ink group-hover:text-moss transition-colors leading-snug">
                {post.title}
              </h2>
              {post.excerpt && (
                <p className="font-serif italic text-base sm:text-lg text-ink/85 leading-relaxed mt-2.5 line-clamp-3">
                  &ldquo;{post.excerpt}&rdquo;
                </p>
              )}
            </div>

            {post.featured_image_path && (
              <div className="w-full sm:w-32 h-36 sm:h-24 shrink-0 rounded-xl overflow-hidden border border-moss/20 bg-paper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.featured_image_path}
                  alt={post.featured_image_alt || post.title || 'Reflection artwork'}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-moss/20 flex items-center justify-between text-xs uppercase tracking-wider font-sans font-medium">
            <span className="inline-flex items-center gap-1 text-moss group-hover:text-ink transition-colors">
              Read reflection
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </article>
    );
  }

  /* 4. SHORT STORY — Magazine Fiction Feature Card (crisp elevated paper + prominent image frame) */
  return (
    <article className="editorial-card my-6 rounded-2xl border border-ink/15 bg-paper overflow-hidden group shadow-[0_3px_14px_-8px_rgba(35,39,32,0.14)]">
      <Link
        href={href}
        className="grid grid-cols-1 sm:grid-cols-12 focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-[-2px] rounded-2xl"
      >
        <div className="sm:col-span-4 bg-[#EFEBE0] overflow-hidden min-h-[160px] flex items-center justify-center border-b sm:border-b-0 sm:border-r border-line/70">
          {post.featured_image_path ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={post.featured_image_path}
              alt={post.featured_image_alt || post.title || 'Story artwork'}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <BotanicalSprig className="w-20 h-20 text-ink/50" />
          )}
        </div>

        <div className="sm:col-span-8 p-5 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted uppercase tracking-wider mb-3 font-medium">
              <div className="flex items-center gap-2">
                {showKindLabel && (
                  <span className="px-2.5 py-0.5 rounded-sm bg-ink text-paper text-[10px] tracking-widest font-sans font-semibold">
                    Story
                  </span>
                )}
                {readingTime && (
                  <span className="inline-flex items-center gap-1 text-[11px]">
                    <Clock className="w-3 h-3 opacity-75" aria-hidden="true" />
                    {readingTime} min read
                  </span>
                )}
              </div>
              {formattedDate && (
                <time dateTime={post.published_at || ''} className="text-[11px]">
                  {formattedDate}
                </time>
              )}
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-ink group-hover:text-moss transition-colors leading-snug">
              {post.title}
            </h2>
            {post.excerpt && (
              <p className="text-sm sm:text-base text-ink/80 leading-relaxed mt-2 line-clamp-2 font-sans">
                {post.excerpt}
              </p>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-line/70 flex items-center justify-between text-xs uppercase tracking-wider font-sans font-medium">
            <span className="inline-flex items-center gap-1 text-[#7A5238] group-hover:text-ink transition-colors">
              Read story
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
