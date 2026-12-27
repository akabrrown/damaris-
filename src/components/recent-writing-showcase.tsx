'use client';

import React, { useState, useMemo, useRef, useLayoutEffect, useEffect } from 'react';
import Link from 'next/link';
import { Post, PostKind } from '@/lib/types';
import { calculateReadingTime } from '@/lib/reading-time';
import { getPiecePath } from '@/lib/routing';
import { ArrowRight, ArrowUpRight, Calendar } from 'lucide-react';
import { BotanicalSprig } from './botanical-art';
import { RevealOnScroll } from './motion-primitives';

interface RecentWritingShowcaseProps {
  posts: Post[];
}

type FilterKind = 'all' | PostKind;

const KIND_METADATA: Record<
  PostKind,
  { label: string; singular: string; plural: string }
> = {
  poem: { label: 'Poetry', singular: 'poem', plural: 'poems' },
  story: { label: 'Stories', singular: 'story', plural: 'stories' },
  reflection: { label: 'Reflections', singular: 'reflection', plural: 'reflections' },
  quote: { label: 'Quotes', singular: 'quote', plural: 'quotes' },
};

const FILTER_TABS: { key: FilterKind; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'poem', label: 'Poetry' },
  { key: 'story', label: 'Stories' },
  { key: 'reflection', label: 'Reflections' },
  { key: 'quote', label: 'Quotes' },
];

export function RecentWritingShowcase({ posts }: RecentWritingShowcaseProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKind>('all');
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tabListRef = useRef<HTMLDivElement>(null);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'all') return posts;
    return posts.filter((p) => p.kind === activeFilter);
  }, [posts, activeFilter]);

  const counts = useMemo(
    () => ({
      all: posts.length,
      poem: posts.filter((p) => p.kind === 'poem').length,
      story: posts.filter((p) => p.kind === 'story').length,
      reflection: posts.filter((p) => p.kind === 'reflection').length,
      quote: posts.filter((p) => p.kind === 'quote').length,
    }),
    [posts]
  );

  // Measure active tab to drive sliding olive pill indicator
  const measureActiveTab = () => {
    const activeBtn = tabRefs.current[activeFilter];
    const listEl = tabListRef.current;
    if (!activeBtn || !listEl) return;
    const listRect = listEl.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    if (btnRect.width === 0) return;
    setPillStyle({
      left: btnRect.left - listRect.left + listEl.scrollLeft,
      width: btnRect.width,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    measureActiveTab();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter, posts.length]);

  useEffect(() => {
    window.addEventListener('resize', measureActiveTab);
    return () => window.removeEventListener('resize', measureActiveTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter]);

  const [leadPiece, ...gridPieces] = filteredPosts;

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr)
        .toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
        .toUpperCase();
    } catch {
      return '';
    }
  };

  const viewAllHref =
    activeFilter === 'all'
      ? '/writings'
      : activeFilter === 'poem'
      ? '/poetry'
      : activeFilter === 'story'
      ? '/stories'
      : activeFilter === 'reflection'
      ? '/reflections'
      : '/quotes';

  return (
    <section aria-labelledby="recent-heading" className="space-y-8 sm:space-y-10">
      <h2 id="recent-heading" className="sr-only">
        Writing
      </h2>

      {/* Filter Bar with Sliding Olive Pill Indicator (Website.pdf Page 1) */}
      <div className="flex items-center gap-4 border-b border-line pb-4">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Filter writing by kind"
          className="relative flex items-center overflow-x-auto no-scrollbar gap-1 sm:gap-2 py-0.5"
        >
          {/* Animated sliding background pill */}
          {pillStyle.ready && (
            <span
              aria-hidden="true"
              className="absolute top-0.5 bottom-0.5 rounded-full bg-moss/85 shadow-xs pointer-events-none transition-all duration-300"
              style={{
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                width: `${pillStyle.width}px`,
                transitionTimingFunction: 'cubic-bezier(0.34, 1.32, 0.64, 1)',
              }}
            />
          )}

          {FILTER_TABS.map((tab, index) => {
            const isSelected = activeFilter === tab.key;
            const count = counts[tab.key];

            return (
              <React.Fragment key={tab.key}>
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-px bg-line/90 shrink-0"
                  />
                )}
                <button
                  ref={(el) => {
                    tabRefs.current[tab.key] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`relative z-10 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-sans whitespace-nowrap cursor-pointer transition-colors duration-200 active:scale-95 ${
                    isSelected
                      ? pillStyle.ready
                        ? 'text-paper font-semibold'
                        : 'bg-moss/85 text-paper font-semibold'
                      : 'text-ink/80 hover:text-ink font-medium'
                  }`}
                >
                  {tab.label}{' '}
                  <span className="text-[11px] opacity-80">({count})</span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Filtered Content Panel */}
      <div key={activeFilter} className="panel-swap space-y-10 sm:space-y-12">
        {filteredPosts.length === 0 ? (
          <div className="py-20 text-center rounded-2xl border border-dashed border-line bg-paper-deep/40 px-6">
            <BotanicalSprig className="w-16 h-16 mx-auto text-muted/45 mb-4" />
            <p className="font-serif italic text-xl text-muted">
              {activeFilter === 'all'
                ? 'Nothing here yet. The first piece is on its way.'
                : `No ${KIND_METADATA[activeFilter].plural} published yet. The next piece is taking shape.`}
            </p>
            {activeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="btn-tactile mt-5 px-5 py-2 rounded-full border border-ink/30 bg-paper hover:bg-sage-soft text-xs uppercase tracking-wider text-ink cursor-pointer"
              >
                View all writing
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Featured Piece Card — wears its own category container */}
            {leadPiece && (
              <RevealOnScroll>
                {leadPiece.kind === 'quote' ? (
                  <article className="relative my-4 group">
                    <Link
                      href={getPiecePath(leadPiece.kind, leadPiece.slug)}
                      className="relative block rounded-[28px] border-[2.5px] border-[#9B8E78] bg-paper px-6 sm:px-12 py-12 sm:py-16 text-center transition-all duration-300 hover:border-moss hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-14px_rgba(35,39,32,0.18)] focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -top-7 left-7 sm:left-10 bg-paper px-3 font-serif text-7xl sm:text-8xl leading-none text-[#9B8E78] group-hover:text-moss transition-colors select-none"
                      >
                        &ldquo;
                      </span>

                      <span className="inline-block px-3 py-1 rounded-full bg-[#CFCAB9] text-ink text-[10px] font-sans font-semibold tracking-widest uppercase mb-5">
                        Featured quote
                      </span>

                      {leadPiece.title?.trim() && (
                        <h3 className="font-serif text-2xl sm:text-3xl font-medium text-ink mb-4">
                          {leadPiece.title}
                        </h3>
                      )}

                      <blockquote className="font-serif text-2xl sm:text-3xl md:text-4xl text-ink leading-relaxed max-w-[38ch] mx-auto">
                        {leadPiece.body_md}
                      </blockquote>

                      <div className="mt-6 text-base font-serif text-ink/85">
                        &ndash; {leadPiece.attribution || 'Caroline Damaris Donkor'}
                      </div>

                      <div className="mt-5 pt-4 border-t border-line/60 flex items-center justify-center gap-4 text-xs text-muted uppercase tracking-wider">
                        <time dateTime={leadPiece.published_at || ''}>{formatDate(leadPiece.published_at)}</time>
                        <span className="inline-flex items-center gap-1 text-[#7A5238] group-hover:text-ink font-medium">
                          Read
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className="absolute -bottom-9 right-7 sm:right-10 bg-paper px-3 font-serif text-7xl sm:text-8xl leading-none text-[#9B8E78] group-hover:text-moss transition-colors select-none"
                      >
                        &rdquo;
                      </span>
                    </Link>
                  </article>
                ) : (
                  <article
                    className={`editorial-card rounded-2xl border p-5 sm:p-8 md:p-10 shadow-[0_2px_12px_-6px_rgba(35,39,32,0.08)] group ${
                      leadPiece.kind === 'poem'
                        ? 'border-line border-l-[4px] border-l-sage bg-[#F6F2E8]'
                        : leadPiece.kind === 'reflection'
                        ? 'border-moss/25 border-t-[3.5px] border-t-moss/70 bg-sage-soft/50'
                        : 'border-ink/15 bg-paper shadow-[0_4px_18px_-10px_rgba(35,39,32,0.16)]'
                    }`}
                  >
                    <Link
                      href={getPiecePath(leadPiece.kind, leadPiece.slug)}
                      className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4 rounded-xl"
                    >
                      {/* Left Copy Column */}
                      <div className="md:col-span-6 space-y-4">
                        <span
                          className={`inline-block px-3 py-1 text-[10px] sm:text-[11px] font-sans font-semibold tracking-widest uppercase ${
                            leadPiece.kind === 'poem'
                              ? 'rounded-full bg-paper border border-sage text-moss'
                              : leadPiece.kind === 'reflection'
                              ? 'rounded-full bg-moss text-paper'
                              : 'rounded-sm bg-ink text-paper'
                          }`}
                        >
                          Featured {KIND_METADATA[leadPiece.kind].singular}
                        </span>

                        <h3 className="font-serif text-3xl sm:text-4xl text-ink font-normal leading-[1.14] tracking-tight group-hover:text-moss transition-colors duration-200">
                          {leadPiece.title || 'Untitled'}
                        </h3>

                        <p
                          className={`text-lg sm:text-xl leading-relaxed line-clamp-3 ${
                            leadPiece.kind === 'poem'
                              ? 'font-serif italic text-ink/85 pl-4 border-l border-sage/80 whitespace-pre-line'
                              : leadPiece.kind === 'reflection'
                              ? 'font-serif italic text-ink/85'
                              : 'font-sans text-base sm:text-lg text-ink/80'
                          }`}
                        >
                          {leadPiece.kind === 'poem'
                            ? leadPiece.excerpt || leadPiece.body_md.slice(0, 180)
                            : `“${leadPiece.excerpt || leadPiece.body_md.slice(0, 180)}…”`}
                        </p>

                        <div className="flex items-center gap-2 text-xs text-muted uppercase tracking-wider font-medium pt-1">
                          <Calendar className="w-3.5 h-3.5 text-muted/80" aria-hidden="true" />
                          <time dateTime={leadPiece.published_at || ''}>
                            {formatDate(leadPiece.published_at)}
                          </time>
                          {(leadPiece.kind === 'story' || leadPiece.kind === 'reflection') && (
                            <>
                              <span aria-hidden="true">&middot;</span>
                              <span>{calculateReadingTime(leadPiece.body_md)} min read</span>
                            </>
                          )}
                        </div>

                        <div className="pt-2 border-t border-line/60">
                          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7A5238] group-hover:text-ink transition-colors">
                            Read the {KIND_METADATA[leadPiece.kind].singular}
                            <ArrowRight
                              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </div>

                      {/* Right Artwork Column */}
                      <div className="md:col-span-6">
                        <div className="w-full aspect-[16/10] rounded-xl overflow-hidden border border-line/70 bg-paper-deep flex items-center justify-center">
                          {leadPiece.featured_image_path ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={leadPiece.featured_image_path}
                              alt={leadPiece.featured_image_alt || leadPiece.title || 'Featured piece artwork'}
                              loading="eager"
                              decoding="async"
                              fetchPriority="high"
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            />
                          ) : (
                            <div className="w-full h-full bg-[#EFEBE0] flex items-center justify-center p-8">
                              <BotanicalSprig className="w-28 h-28 sm:w-32 sm:h-32 text-ink/55 transition-transform duration-700 ease-out group-hover:scale-105 group-hover:-rotate-3" />
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>
                  </article>
                )}
              </RevealOnScroll>
            )}

            {/* Latest Writings 3-Column Grid (Website.pdf Page 1) */}
            {gridPieces.length > 0 && (
              <div className="space-y-5">
                <div className="flex items-baseline justify-between gap-4">
                  {activeFilter === 'all' ? (
                    <h3 className="font-serif text-2xl sm:text-3xl text-ink font-normal tracking-tight">
                      Latest Writings
                    </h3>
                  ) : (
                    <span />
                  )}
                  <Link
                    href={viewAllHref}
                    className="group inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#7A5238] hover:text-ink transition-colors"
                  >
                    <span>View all</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {gridPieces.map((piece, idx) => {
                    const href = getPiecePath(piece.kind, piece.slug);
                    const readingTime =
                      piece.kind === 'story' || piece.kind === 'reflection'
                        ? calculateReadingTime(piece.body_md)
                        : null;

                    return (
                      <RevealOnScroll key={piece.id} delay={Math.min(idx * 65, 320)}>
                        {piece.kind === 'quote' ? (
                          <article className="relative h-full group pt-2 pb-2">
                            <Link
                              href={href}
                              className="relative flex flex-col justify-between h-full rounded-[24px] border-[2px] border-[#9B8E78] bg-paper px-6 py-9 text-center transition-all duration-300 hover:border-moss hover:-translate-y-0.5 hover:shadow-[0_10px_26px_-14px_rgba(35,39,32,0.18)] focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-2"
                            >
                              <span
                                aria-hidden="true"
                                className="absolute -top-5 left-5 bg-paper px-2 font-serif text-5xl leading-none text-[#9B8E78] group-hover:text-moss transition-colors select-none"
                              >
                                &ldquo;
                              </span>

                              <div className="flex-1 flex flex-col justify-center">
                                {piece.title?.trim() && (
                                  <h4 className="font-serif text-lg font-medium text-ink mb-2">
                                    {piece.title}
                                  </h4>
                                )}
                                <blockquote className="font-serif text-lg text-ink leading-relaxed line-clamp-5">
                                  {piece.body_md}
                                </blockquote>
                                <span className="mt-4 text-sm font-serif text-ink/80">
                                  &ndash; {piece.attribution || 'Caroline Damaris Donkor'}
                                </span>
                              </div>

                              <div className="mt-5 pt-3 border-t border-line/60 flex items-center justify-between text-[11px] font-medium">
                                <span className="inline-flex items-center gap-1 text-[#7A5238] group-hover:text-ink transition-colors">
                                  Read
                                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                                </span>
                                <time dateTime={piece.published_at || ''} className="text-muted uppercase tracking-wider">
                                  {formatDate(piece.published_at)}
                                </time>
                              </div>

                              <span
                                aria-hidden="true"
                                className="absolute -bottom-6 right-5 bg-paper px-2 font-serif text-5xl leading-none text-[#9B8E78] group-hover:text-moss transition-colors select-none"
                              >
                                &rdquo;
                              </span>
                            </Link>
                          </article>
                        ) : (
                          <article
                            className={`editorial-card h-full rounded-2xl border overflow-hidden flex flex-col group ${
                              piece.kind === 'poem'
                                ? 'border-line border-l-[4px] border-l-sage bg-[#F6F2E8] shadow-[0_2px_10px_-6px_rgba(35,39,32,0.08)]'
                                : piece.kind === 'reflection'
                                ? 'border-moss/25 border-t-[3.5px] border-t-moss/70 bg-sage-soft/50 shadow-[0_2px_12px_-6px_rgba(35,39,32,0.09)]'
                                : 'border-ink/15 bg-paper shadow-[0_3px_14px_-8px_rgba(35,39,32,0.14)]'
                            }`}
                          >
                            <Link
                              href={href}
                              className="flex flex-col h-full focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-[-2px] rounded-2xl"
                            >
                              {/* Top Thumbnail / Botanical Fallback */}
                              <div className="p-2.5 pb-0">
                                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-line/60 bg-[#EFEBE0] flex items-center justify-center">
                                  {piece.featured_image_path ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                      src={piece.featured_image_path}
                                      alt={piece.featured_image_alt || piece.title || 'Artwork preview'}
                                      loading="lazy"
                                      decoding="async"
                                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                                    />
                                  ) : (
                                    <BotanicalSprig className="w-20 h-20 text-ink/55 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-rotate-2" />
                                  )}
                                </div>
                              </div>

                              {/* Body */}
                              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between gap-2 mb-3">
                                    <span
                                      className={`inline-block px-2.5 py-0.5 text-[10px] font-sans font-semibold tracking-widest uppercase ${
                                        piece.kind === 'poem'
                                          ? 'rounded-full bg-paper border border-sage text-moss'
                                          : piece.kind === 'reflection'
                                          ? 'rounded-full bg-moss text-paper'
                                          : 'rounded-sm bg-ink text-paper'
                                      }`}
                                    >
                                      {piece.kind === 'story' ? 'Story' : piece.kind}
                                    </span>
                                    <time
                                      dateTime={piece.published_at || ''}
                                      className="text-[11px] text-muted uppercase tracking-wider font-medium"
                                    >
                                      {formatDate(piece.published_at)}
                                    </time>
                                  </div>

                                  <h4 className="font-serif text-xl sm:text-2xl text-ink font-medium leading-snug mb-2 group-hover:text-moss transition-colors">
                                    {piece.title || 'Untitled'}
                                  </h4>

                                  {piece.kind === 'poem' ? (
                                    <p className="font-serif italic text-base text-ink/85 leading-relaxed whitespace-pre-line line-clamp-3 pl-3 border-l border-sage/80">
                                      {piece.excerpt ||
                                        piece.body_md.split('\n').slice(0, 3).join('\n')}
                                    </p>
                                  ) : piece.kind === 'reflection' ? (
                                    <p className="font-serif italic text-base text-ink/85 leading-relaxed line-clamp-3">
                                      &ldquo;{piece.excerpt || piece.body_md.slice(0, 140)}&rdquo;
                                    </p>
                                  ) : (
                                    <p className="font-sans text-sm text-ink/80 leading-relaxed line-clamp-3">
                                      {piece.excerpt || piece.body_md.slice(0, 140)}
                                    </p>
                                  )}
                                </div>

                                {/* Card Footer */}
                                <div className="mt-4 pt-3 border-t border-line/60 flex items-center justify-between text-xs font-medium">
                                  <span className="inline-flex items-center gap-1 text-[#7A5238] group-hover:text-ink transition-colors">
                                    Read
                                    <ArrowUpRight
                                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                      aria-hidden="true"
                                    />
                                  </span>
                                  {readingTime && (
                                    <span className="text-muted text-[11px]">
                                      {readingTime} min read
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>
                          </article>
                        )}
                      </RevealOnScroll>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
