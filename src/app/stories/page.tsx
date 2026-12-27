import React from 'react';
import { Metadata } from 'next';
import { SectionIndex } from '@/components/section-index';

export const metadata: Metadata = {
  title: 'Short Stories',
  description: 'Short fiction by Caroline Damaris Donkor — stories about people, moments, and the things left unsaid.',
  alternates: { canonical: '/stories' },
};

export const revalidate = 60;

interface PageProps {
  searchParams: Promise<{ cursor?: string }>;
}

export default async function StoriesPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <SectionIndex
      kind="story"
      title="Short Stories"
      cursor={params.cursor}
    />
  );
}
