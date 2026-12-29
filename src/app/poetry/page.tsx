import React from 'react';
import { Metadata } from 'next';
import { SectionIndex } from '@/components/section-index';
import { getSiteSettings } from '@/lib/queries';
import { getCategoryByKind } from '@/lib/categories';

export const revalidate = 1800;

interface PageProps {
  searchParams: Promise<{ cursor?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings().catch(() => null);
  const cat = getCategoryByKind(settings, 'poem');
  const title = cat?.label || 'Poetry';
  const description = cat?.description || 'Poems by Caroline Damaris Donkor — verses on love, loss, faith, and the feelings we carry quietly.';
  return { title, description, alternates: { canonical: '/poetry' } };
}

export default async function PoetryPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const settings = await getSiteSettings().catch(() => null);
  const cat = getCategoryByKind(settings, 'poem');
  return <SectionIndex kind="poem" title={cat?.label || 'Poetry'} description={cat?.description || undefined} cursor={params.cursor} />;
}
