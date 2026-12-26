import React from 'react';
import Link from 'next/link';
import { getRecentPosts } from '@/lib/queries';
import { AllWritingsHero } from '@/components/botanical-art';
import { RecentWritingShowcase } from '@/components/recent-writing-showcase';
import { RevealOnScroll } from '@/components/motion-primitives';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const recentPosts = await getRecentPosts(12);

  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Editorial Botanical Hero Banner (Website.pdf Page 1) */}
      <AllWritingsHero
        title="All Writings"
        subtitle="Poems, stories, reflections and more..."
      />

      {/* Category Filter Tabs + Featured Piece + Latest Writings Grid */}
      <RecentWritingShowcase posts={recentPosts} />

      {/* Explore by Section Links */}
      <RevealOnScroll>
        <section aria-labelledby="sections-heading" className="pt-8 border-t border-line">
          <h2 id="sections-heading" className="text-xs uppercase tracking-wider text-muted font-semibold mb-5">
            Explore by section
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {[
              { label: 'Poetry', href: '/poetry' },
              { label: 'Stories', href: '/stories' },
              { label: 'Reflections', href: '/reflections' },
              { label: 'Quotes', href: '/quotes' },
              { label: 'Books', href: '/books' },
            ].map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="btn-tactile p-4 rounded-xl border border-line bg-paper hover:bg-sage-soft/60 hover:border-moss/50 text-ink block text-center"
              >
                <span className="font-serif text-lg block">{section.label}</span>
              </Link>
            ))}
          </div>
        </section>
      </RevealOnScroll>
    </div>
  );
}
