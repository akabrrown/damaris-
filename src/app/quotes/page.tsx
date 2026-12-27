import React from 'react';
import { Metadata } from 'next';
import { SectionIndex } from '@/components/section-index';

export const metadata: Metadata = {
  title: 'Quotes',
  description: 'Short quotes and lines by Caroline Damaris Donkor — little reminders to hold onto.',
  alternates: { canonical: '/quotes' },
};

export const revalidate = 60;

interface PageProps {
  searchParams: Promise<{ cursor?: string }>;
}

export default async function QuotesPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <SectionIndex
      kind="quote"
      title="Quotes"
      cursor={params.cursor}
    />
  );
}
