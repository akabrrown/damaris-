import React from 'react';
import { Metadata } from 'next';
import { SectionIndex } from '@/components/section-index';
import { getSiteSettings } from '@/lib/queries';
import { getCategoryByKind } from '@/lib/categories';

export const revalidate = 1800;
interface PageProps { searchParams: Promise<{ cursor?: string }>; }

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings().catch(() => null);
  const cat = getCategoryByKind(settings, 'story');
  const title = cat?.label || 'Short Stories';
  const description = cat?.description || 'Short fiction by Caroline Damaris Donkor — stories about people, moments, and the things left unsaid.';
  return { title, description, alternates: { canonical: '/stories' } };
}

export default async function StoriesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const settings = await getSiteSettings().catch(() => null);
  const cat = getCategoryByKind(settings, 'story');
  return <SectionIndex kind="story" title={cat?.label || 'Short Stories'} description={cat?.description || undefined} cursor={params.cursor} />;
}
