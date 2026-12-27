import React from 'react';
import { Metadata } from 'next';
import { SectionIndex } from '@/components/section-index';

export const metadata: Metadata = {
  title: 'Poetry',
  description: 'Poems by Caroline Damaris Donkor — verses on love, loss, faith, and the feelings we carry quietly.',
  alternates: { canonical: '/poetry' },
};

export const revalidate = 60;

interface PageProps {
  searchParams: Promise<{ cursor?: string }>;
}

export default async function PoetryPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <SectionIndex
      kind="poem"
      title="Poetry"
      cursor={params.cursor}
    />
  );
}
