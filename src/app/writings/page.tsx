import React from 'react';
import { Metadata } from 'next';
import { getRecentPosts } from '@/lib/queries';
import { EntryRow } from '@/components/entry-row';
import { BackButton } from '@/components/back-button';
import { RevealOnScroll } from '@/components/motion-primitives';

export const metadata: Metadata = {
  title: 'All Writings',
  description: 'Browse all poems, short stories, reflections, and quotes by Caroline Damaris Donkor in one place.',
  alternates: { canonical: '/writings' },
};

export const revalidate = 60;

export default async function AllWritingsPage() {
  const posts = await getRecentPosts(100);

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

      {posts.length > 0 ? (
        <div>
          {posts.map((post, idx) => (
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
    </div>
  );
}
