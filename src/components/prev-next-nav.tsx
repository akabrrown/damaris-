import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getPiecePath } from '@/lib/routing';

interface NavItem {
  title: string | null;
  slug: string;
  kind: string;
}

interface PrevNextNavProps {
  prev: NavItem | null;
  next: NavItem | null;
  sectionLabel: string;
}

export function PrevNextNav({ prev, next, sectionLabel }: PrevNextNavProps) {
  if (!prev && !next) return null;

  const getHref = (item: NavItem) => getPiecePath(item.kind, item.slug);

  return (
    <nav
      aria-label={`More ${sectionLabel}`}
      className="mt-12 pt-6 border-t border-line flex items-center justify-between gap-4"
    >
      <div className="min-w-0">
        {prev ? (
          <Link
            href={getHref(prev)}
            className="group inline-flex flex-col items-start focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4 rounded-sm"
          >
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7A5238] group-hover:text-ink transition-colors">
              <ArrowLeft
                className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
                aria-hidden="true"
              />
              <span>Previous Piece</span>
            </span>
            <span className="font-serif text-sm text-muted group-hover:text-ink transition-colors mt-0.5 line-clamp-1">
              {prev.title?.trim() || (prev.kind === 'quote' ? 'Previous quote' : 'Untitled')}
            </span>
          </Link>
        ) : (
          <span className="text-xs text-muted/60 uppercase tracking-wider">First in {sectionLabel}</span>
        )}
      </div>

      <div className="min-w-0 text-right">
        {next ? (
          <Link
            href={getHref(next)}
            className="group inline-flex flex-col items-end focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4 rounded-sm"
          >
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7A5238] group-hover:text-ink transition-colors">
              <span>Next Piece</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
            <span className="font-serif text-sm text-muted group-hover:text-ink transition-colors mt-0.5 line-clamp-1">
              {next.title?.trim() || (next.kind === 'quote' ? 'Next quote' : 'Untitled')}
            </span>
          </Link>
        ) : (
          <span className="text-xs text-muted/60 uppercase tracking-wider">Latest piece</span>
        )}
      </div>
    </nav>
  );
}
