import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar } from 'lucide-react';
import { Post } from '@/lib/types';
import { getPiecePath } from '@/lib/routing';
import { calculateReadingTime } from '@/lib/reading-time';
import { BotanicalSprig } from './botanical-art';
import { EntryRow } from './entry-row';
import { RevealOnScroll } from './motion-primitives';
import { stripAlignmentMarkup } from '@/lib/content-renderer';

const KIND_LABEL: Record<string, string> = {
  poem: 'Poem',
  story: 'Short story',
  reflection: 'Reflection',
  quote: 'Quote',
};

function formatDate(dateStr?: string | null) {
  if (!dateStr) return '';
  try {
    return new Date(dateStr)
      .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      .toUpperCase();
  } catch {
    return '';
  }
}

export function FeaturedWritingSection({ post }: { post: Post | null }) {
  if (!post) return null;

  const href = getPiecePath(post.kind, post.slug);
  const readingTime =
    post.kind === 'story' || post.kind === 'reflection' ? calculateReadingTime(post.body_md) : null;
  const kindLabel = KIND_LABEL[post.kind] || 'Writing';
  const cleanBody = stripAlignmentMarkup(post.body_md || '');
  const excerpt =
    post.excerpt ||
    (post.kind === 'quote'
      ? cleanBody
      : cleanBody.replace(/\s+/g, ' ').trim().slice(0, 180));

  return (
    <section aria-labelledby="featured-writing-heading" className="space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-ink text-paper text-[10px] sm:text-[11px] font-sans font-semibold tracking-widest uppercase mb-3">
            Featured writing
          </span>
          <h2 id="featured-writing-heading" className="font-serif text-2xl sm:text-3xl text-ink font-normal tracking-tight">
            A piece to begin with
          </h2>
        </div>
      </div>

      <RevealOnScroll>
        <article className="editorial-card rounded-2xl border border-ink/15 bg-paper p-5 sm:p-8 md:p-10 shadow-[0_4px_18px_-10px_rgba(35,39,32,0.16)] group">
          <Link
            href={href}
            className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4 rounded-xl"
          >
            <div className="md:col-span-6 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-sage-soft text-moss border border-moss/20 text-[10px] sm:text-[11px] font-sans font-semibold tracking-widest uppercase">
                {kindLabel}
              </span>

              <h3 className="font-serif text-3xl sm:text-4xl text-ink font-normal leading-[1.14] tracking-tight group-hover:text-moss transition-colors duration-200">
                {post.title || (post.kind === 'quote' ? 'A quote' : 'Untitled')}
              </h3>

              <p className={`text-lg sm:text-xl leading-relaxed line-clamp-3 whitespace-pre-line ${post.kind === 'poem' ? 'font-serif italic text-ink/85 pl-4 border-l border-sage/80' : 'font-serif italic text-ink/85'}`}>
                {post.kind === 'quote' ? `“${excerpt}”` : excerpt}
              </p>

              <div className="flex items-center gap-2 text-xs text-muted uppercase tracking-wider font-medium pt-1">
                <Calendar className="w-3.5 h-3.5 text-muted/80" aria-hidden="true" />
                <time dateTime={post.published_at || ''}>{formatDate(post.published_at)}</time>
                {readingTime && (
                  <>
                    <span aria-hidden="true">&middot;</span>
                    <span>{readingTime} min read</span>
                  </>
                )}
              </div>

              <div className="pt-2 border-t border-line/60">
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7A5238] group-hover:text-ink transition-colors">
                  Read this piece
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="md:col-span-6">
              <div className="w-full aspect-[16/10] rounded-xl overflow-hidden border border-line/70 bg-paper-deep flex items-center justify-center">
                {post.featured_image_path ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.featured_image_path}
                    alt={post.featured_image_alt || post.title || 'Featured writing artwork'}
                    loading="eager"
                    decoding="async"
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
      </RevealOnScroll>
    </section>
  );
}

export function LatestWritingSection({ posts }: { posts: Post[] }) {
  return (
    <section aria-labelledby="latest-writing-heading" className="space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="latest-writing-heading" className="font-serif text-2xl sm:text-3xl text-ink font-normal tracking-tight">
          Latest Writing
        </h2>
        <Link
          href="/writings"
          className="group inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#7A5238] hover:text-ink transition-colors"
        >
          <span>View all writing</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </div>

      {posts.length > 0 ? (
        <div>
          {posts.map((post, idx) => (
            <RevealOnScroll key={post.id} delay={Math.min(idx * 65, 160)}>
              <EntryRow post={post} showKindLabel={true} />
            </RevealOnScroll>
          ))}
        </div>
      ) : (
        <div className="py-14 text-center rounded-2xl border border-dashed border-line bg-paper-deep/30">
          <p className="font-serif italic text-xl text-muted">Nothing here yet. The first piece is on its way.</p>
        </div>
      )}
    </section>
  );
}
