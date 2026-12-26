import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PostKind } from '@/lib/schemas';
import { getPostsByKind } from '@/lib/queries';
import { getSectionPath } from '@/lib/routing';
import { EntryRow } from './entry-row';
import { RevealOnScroll } from './motion-primitives';

interface SectionIndexProps {
  kind: PostKind;
  title: string;
  description?: string;
  cursor?: string;
}

export async function SectionIndex({ kind, title, description, cursor }: SectionIndexProps) {
  const { items, nextCursor } = await getPostsByKind(kind, cursor);
  const basePath = getSectionPath(kind);

  return (
    <div className="max-w-[760px] mx-auto py-2 sm:py-6">
      {/* Back Link (Website.pdf Page 4) */}
      <div className="mb-6">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors py-1"
        >
          <ArrowLeft
            className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          <span>Back</span>
        </Link>
      </div>

      {/* Section Header */}
      <RevealOnScroll>
        <header className="mb-8 sm:mb-10">
          {kind === 'quote' ? (
            <span className="inline-block px-4 py-1.5 rounded-full bg-sage text-ink text-sm font-sans font-medium mb-3">
              {title}
            </span>
          ) : (
            <>
              <span className="inline-block px-3 py-1 rounded-full bg-sage text-ink text-[11px] uppercase tracking-widest font-sans font-semibold mb-3">
                Collection
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl text-ink font-normal tracking-tight">
                {title}
              </h1>
            </>
          )}
          {kind === 'quote' && <h1 className="sr-only">{title}</h1>}
          {description && (
            <p className="font-serif italic text-lg sm:text-xl text-muted font-normal mt-2 leading-relaxed">
              {description}
            </p>
          )}
        </header>
      </RevealOnScroll>

      {/* List of Pieces */}
      {items.length > 0 ? (
        <div className={kind === 'quote' ? 'space-y-4' : ''}>
          {items.map((post, idx) => (
            <RevealOnScroll key={post.id} delay={Math.min(idx * 55, 250)}>
              <EntryRow post={post} showKindLabel={false} />
            </RevealOnScroll>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-2xl border border-dashed border-line bg-paper-deep/30 my-8">
          <p className="font-serif italic text-xl text-muted">
            Nothing here yet. The first piece is on its way.
          </p>
        </div>
      )}

      {/* Pager: Older / Newer text links */}
      <nav
        aria-label="Pagination"
        className="mt-12 pt-6 border-t border-line flex items-center justify-between"
      >
        <div>
          {cursor ? (
            <Link
              href={basePath}
              className="group text-sm font-medium text-moss hover:text-ink underline underline-offset-4 min-h-[44px] inline-flex items-center gap-1"
            >
              <span className="transition-transform duration-200 group-hover:-translate-x-1">&larr;</span> Newest pieces
            </Link>
          ) : (
            <span className="text-xs text-muted/60 uppercase tracking-wider">Viewing newest</span>
          )}
        </div>

        <div>
          {nextCursor ? (
            <Link
              href={`${basePath}?cursor=${encodeURIComponent(nextCursor)}`}
              className="group text-sm font-medium text-moss hover:text-ink underline underline-offset-4 min-h-[44px] inline-flex items-center gap-1"
            >
              Older pieces <span className="transition-transform duration-200 group-hover:translate-x-1">&rarr;</span>
            </Link>
          ) : (
            items.length > 0 && (
              <span className="text-xs text-muted/60 uppercase tracking-wider">End of list</span>
            )
          )}
        </div>
      </nav>
    </div>
  );
}
