import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { getPublishedBooks } from '@/lib/queries';
import { BookCard } from '@/components/book-card';
import { RevealOnScroll } from '@/components/motion-primitives';

export const metadata: Metadata = {
  title: 'Books',
  description: 'Books published and in progress by Caroline Damaris Donkor.',
  alternates: { canonical: '/books' },
};

export const revalidate = 60;

export default async function BooksPage() {
  const books = await getPublishedBooks();

  return (
    <div className="py-2 sm:py-6">
      <div className="mb-6">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors py-1"
        >
          <ArrowLeft
            className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          <span>Back</span>
        </Link>
      </div>

      {/* Header */}
      <RevealOnScroll>
        <header className="mb-10 sm:mb-12 max-w-[760px]">
          <span className="inline-block px-3 py-1 rounded-full bg-sage text-ink text-[11px] uppercase tracking-widest font-sans font-semibold mb-3">
            Library
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-ink font-normal tracking-tight">
            Books
          </h1>
        </header>
      </RevealOnScroll>

      {/* Grid of Books */}
      {books.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {books.map((book, idx) => (
            <RevealOnScroll key={book.id} delay={Math.min(idx * 65, 260)}>
              <BookCard book={book} />
            </RevealOnScroll>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-2xl border border-dashed border-line bg-paper-deep/30 my-8">
          <p className="font-serif italic text-xl text-muted">
            No published books yet. Works are currently in progress.
          </p>
        </div>
      )}
    </div>
  );
}
