import React from 'react';
import { Metadata } from 'next';
import { SectionIndex } from '@/components/section-index';
import { getSiteSettings } from '@/lib/queries';
import { getCategoryByKind } from '@/lib/categories';

export const revalidate = 1800;
interface PageProps { searchParams: Promise<{ cursor?: string }>; }

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings().catch(() => null);
  const cat = getCategoryByKind(settings, 'quote');
  const title = cat?.label || 'Quotes';
  const description = cat?.description || 'Short quotes and lines by Caroline Damaris Donkor — little reminders to hold onto.';
  return { title, description, alternates: { canonical: '/quotes' } };
}

export default async function QuotesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const settings = await getSiteSettings().catch(() => null);
  const cat = getCategoryByKind(settings, 'quote');
  return <SectionIndex kind="quote" title={cat?.label || 'Quotes'} description={cat?.description || undefined} cursor={params.cursor} />;
}
