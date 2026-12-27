import React from 'react';
import { Metadata } from 'next';
import { SectionIndex } from '@/components/section-index';

export const metadata: Metadata = {
  title: 'Reflections',
  description: 'Personal essays and reflections by Caroline Damaris Donkor on life, faith, growth, and the everyday.',
  alternates: { canonical: '/reflections' },
};

export const revalidate = 60;

interface PageProps {
  searchParams: Promise<{ cursor?: string }>;
}

export default async function ReflectionsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <SectionIndex
      kind="reflection"
      title="Reflections"
      cursor={params.cursor}
    />
  );
}
