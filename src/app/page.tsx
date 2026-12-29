import React from 'react';
import type { Metadata } from 'next';
import { getFeaturedPost, getRecentPostsList, getSiteSettings } from '@/lib/queries';
import { AllWritingsHero } from '@/components/botanical-art';
import { FeaturedWritingSection, LatestWritingSection } from '@/components/home-writing-sections';

export const revalidate = 1800;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const settings = await getSiteSettings();
  const [featuredPost, recentPosts] = await Promise.all([
    getFeaturedPost(settings?.featured_post_id),
    getRecentPostsList(4),
  ]);

  // Latest Writing shows only the 2 most recently published write-ups.
  // Exclude the manually featured write-up to avoid duplication.
  const latestPosts = recentPosts
    .filter((post) => post.id !== featuredPost?.id)
    .slice(0, 2);

  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Editorial Botanical Hero Banner (Website.pdf Page 1) */}
      <AllWritingsHero
        title="All Writings"
        subtitle="Poems, stories, reflections, and quotes."
      />

      {/* Manually selected Featured Writing (independent, does not auto-rotate) */}
      <FeaturedWritingSection post={featuredPost} />

      {/* Latest Writing: only the 2 most recently published */}
      <LatestWritingSection posts={latestPosts} />
    </div>
  );
}
