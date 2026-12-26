import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Book } from '@/lib/types';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const statusLabels: Record<string, string> = {
    available: 'Available Now',
    in_progress: 'In Progress',
    upcoming: 'Upcoming',
  };

  return (
    <article className="editorial-card group flex flex-col h-full rounded-2xl border border-line bg-[#F6F2E8] p-4 sm:p-5 shadow-[0_2px_10px_-6px_rgba(35,39,32,0.08)]">
      <Link
        href={`/books/${book.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4 rounded-xl mb-4 flex-1"
      >
        {/* Book Cover or Fallback */}
        <div className="relative aspect-[2/3] w-full rounded-xl bg-sage/25 border border-line/70 overflow-hidden mb-4 flex items-center justify-center p-4 text-center">
          {book.cover_path ? (
            <Image
              src={book.cover_path}
              alt={book.cover_alt || `Book cover for ${book.title}`}
              fill
              loading="lazy"
              className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-4">
              <span className="font-serif text-lg sm:text-xl text-ink font-normal">
                {book.title}
              </span>
              {book.subtitle && (
                <span className="text-xs text-muted mt-2">{book.subtitle}</span>
              )}
            </div>
          )}
        </div>

        {/* Status Pill */}
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-sage text-ink text-[10px] font-sans font-semibold uppercase tracking-widest mb-2">
          {statusLabels[book.progress] || book.progress}
        </span>

        {/* Title */}
        <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink group-hover:text-moss transition-colors leading-snug">
          {book.title}
        </h2>

        {/* Synopsis snippet */}
        <p className="font-serif italic text-sm sm:text-base text-ink/80 mt-2 line-clamp-3 leading-relaxed">
          {book.synopsis_md}
        </p>
      </Link>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-line/60 flex items-center justify-between gap-2 text-sm">
        <Link
          href={`/books/${book.slug}`}
          className="inline-flex items-center gap-1 text-[#7A5238] hover:text-ink font-medium min-h-[44px] transition-colors"
        >
          <span>Details &amp; Excerpt</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>

        {book.progress === 'available' && book.purchase_url && (
          <a
            href={book.purchase_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-tactile px-3.5 py-1.5 rounded-lg bg-ink hover:bg-ink/90 text-paper text-xs font-medium inline-flex items-center min-h-[36px]"
          >
            Buy / Read
          </a>
        )}
      </div>
    </article>
  );
}
