import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { getRecentPosts } from '@/lib/queries';
import { EntryRow } from '@/components/entry-row';
import { RevealOnScroll } from '@/components/motion-primitives';

export const metadata: Metadata = {
  title: 'All Writings',
  description: 'Every published poem, short story, reflection, and quote by Caroline Damaris Donkor.',
  alternates: { canonical: '/writings' },
};

export const revalidate = 60;

export default async function AllWritingsPage() {
  const posts = await getRecentPosts(100);

  return (
    <div className="max-w-[760px] mx-auto py-2 sm:py-6">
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
