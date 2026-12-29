import React from 'react';
import { Metadata } from 'next';
import { SectionIndex } from '@/components/section-index';
import { getSiteSettings } from '@/lib/queries';
import { getCategoryByKind } from '@/lib/categories';

export const revalidate = 1800;
interface PageProps { searchParams: Promise<{ cursor?: string }>; }

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings().catch(() => null);
  const cat = getCategoryByKind(settings, 'reflection');
  const title = cat?.label || 'Reflections';
  const description = cat?.description || 'Personal essays and reflections by Caroline Damaris Donkor on life, faith, growth, and the everyday.';
  return { title, description, alternates: { canonical: '/reflections' } };
}

export default async function ReflectionsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const settings = await getSiteSettings().catch(() => null);
  const cat = getCategoryByKind(settings, 'reflection');
  return <SectionIndex kind="reflection" title={cat?.label || 'Reflections'} description={cat?.description || undefined} cursor={params.cursor} />;
}
