import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { getPaginatedPublishedPostsList } from '@/lib/queries';
import { EntryRow } from '@/components/entry-row';
import { BackButton } from '@/components/back-button';
import { RevealOnScroll } from '@/components/motion-primitives';

export const metadata: Metadata = {
  title: 'All Writings',
  description: 'Browse all poems, short stories, reflections, and quotes by Caroline Damaris Donkor in one place.',
  alternates: { canonical: '/writings' },
};

export const revalidate = 1800;

interface PageProps {
  searchParams: Promise<{ cursor?: string }>;
}

export default async function AllWritingsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { items, nextCursor } = await getPaginatedPublishedPostsList(params.cursor, 12);

  return (
    <div className="max-w-[760px] mx-auto py-2 sm:py-6">
      <div className="mb-6">
        <BackButton fallbackHref="/" label="Back" />
      </div>

      <RevealOnScroll>
        <header className="mb-8 sm:mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-sage text-ink text-[11px] uppercase tracking-widest font-sans font-semibold mb-3">
            Complete Archive
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-ink font-normal tracking-tight">
            All Writings
          </h1>
          <p className="font-serif italic text-lg sm:text-xl text-muted mt-2 leading-relaxed">
            Every published poem, story, reflection, and quote — newest first.
          </p>
        </header>
      </RevealOnScroll>

      {items.length > 0 ? (
        <div>
          {items.map((post, idx) => (
            <RevealOnScroll key={post.id} delay={Math.min(idx * 45, 220)}>
              <EntryRow post={post} showKindLabel={true} />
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

      <nav aria-label="Pagination" className="mt-12 pt-6 border-t border-line flex items-center justify-between">
        <div>
          {params.cursor ? (
            <Link href="/writings" className="group text-sm font-medium text-moss hover:text-ink underline underline-offset-4 min-h-[44px] inline-flex items-center gap-1">
              <span className="transition-transform duration-200 group-hover:-translate-x-1">&larr;</span> Newest pieces
            </Link>
          ) : (
            <span className="text-xs text-muted/60 uppercase tracking-wider">Viewing newest</span>
          )}
        </div>
        <div>
          {nextCursor ? (
            <Link href={`/writings?cursor=${encodeURIComponent(nextCursor)}`} className="group text-sm font-medium text-moss hover:text-ink underline underline-offset-4 min-h-[44px] inline-flex items-center gap-1">
              Older pieces <span className="transition-transform duration-200 group-hover:translate-x-1">&rarr;</span>
            </Link>
          ) : (
            items.length > 0 && <span className="text-xs text-muted/60 uppercase tracking-wider">End of list</span>
          )}
        </div>
      </nav>
    </div>
  );
}
