import React from 'react';
import { getRecentPosts } from '@/lib/queries';
import { AllWritingsHero } from '@/components/botanical-art';
import { RecentWritingShowcase } from '@/components/recent-writing-showcase';

export const revalidate = 60;

export default async function HomePage() {
  const recentPosts = await getRecentPosts(12);

  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Editorial Botanical Hero Banner (Website.pdf Page 1) */}
      <AllWritingsHero
        title="All Writings"
        subtitle="Poems, stories, reflections, and quotes."
      />

      {/* Category Filter Tabs + Featured Piece + Latest Writings Grid */}
      <RecentWritingShowcase posts={recentPosts} />
    </div>
  );
}
