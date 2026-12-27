'use client';

import React from 'react';
import Link from 'next/link';
import { WifiOff, RefreshCw } from 'lucide-react';

export default function OfflinePage() {
  return (
    <div className="max-w-[560px] mx-auto py-16 sm:py-24 text-center space-y-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo-monogram.png"
        alt="Caroline Damaris Donkor"
        width={56}
        height={78}
        className="h-20 w-auto mx-auto object-contain mix-blend-multiply contrast-125 opacity-90"
      />

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-soft text-moss text-xs font-medium uppercase tracking-wider">
        <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Offline</span>
      </div>

      <h1 className="font-serif text-3xl sm:text-4xl text-ink font-normal tracking-tight">
        You are currently offline.
      </h1>

      <p className="font-serif italic text-lg text-muted leading-relaxed">
        Any poems, stories, or reflections you have already visited remain available in your browser.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-ink text-paper text-sm font-medium cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Try again</span>
        </button>
        <Link
          href="/"
          className="btn-tactile px-5 py-2.5 rounded-lg border border-line bg-paper text-ink text-sm font-medium hover:bg-paper-deep"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
