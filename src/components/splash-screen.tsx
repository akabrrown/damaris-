'use client';

import React, { useEffect, useState } from 'react';

const SPLASH_KEY = 'cdd_splash_shown_v1';

/**
 * Premium literary opening splash screen using Caroline's oval monogram logo.
 * - Plays once per browser tab session so repeat page loads feel instant.
 * - Respects prefers-reduced-motion (skips immediately).
 * - Unmounts completely after exit so it never blocks pointer events or scrolling.
 */
export function SplashScreen() {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'exiting' | 'done'>('idle');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let alreadyShown = false;
    try {
      alreadyShown = sessionStorage.getItem(SPLASH_KEY) === '1';
    } catch {
      alreadyShown = false;
    }

    if (reduced || alreadyShown) {
      setPhase('done');
      return;
    }

    try {
      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // Ignore storage failures in private browsing
    }

    setPhase('playing');
    document.body.style.overflow = 'hidden';

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
      document.body.style.overflow = '';
    }, 1500);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 2120);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = '';
    };
  }, []);

  if (phase === 'idle' || phase === 'done') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`splash-overlay fixed inset-0 z-[100] flex items-center justify-center bg-paper overflow-hidden ${
        phase === 'exiting' ? 'splash-exit' : ''
      }`}
    >
      {/* Subtle warm radial corner aura */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(230,233,215,0.62) 0%, rgba(250,248,242,0) 64%)',
        }}
      />

      {/* Delicate inset literary frame */}
      <div className="pointer-events-none absolute inset-5 sm:inset-8 rounded-2xl border border-sage/60 splash-frame" />

      {/* Centerpiece */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* Monogram with expanding delicate halo ring */}
        <div className="relative flex items-center justify-center mb-6">
          <svg
            viewBox="0 0 180 220"
            className="absolute w-36 h-44 sm:w-44 sm:h-52 text-sage/85 splash-ring"
            fill="none"
          >
            <ellipse
              cx="90"
              cy="110"
              rx="78"
              ry="98"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="560"
              strokeDashoffset="560"
              className="splash-ring-path"
            />
          </svg>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-monogram.png"
            alt=""
            width={110}
            height={154}
            decoding="async"
            fetchPriority="high"
            className="splash-monogram h-28 sm:h-36 w-auto object-contain mix-blend-multiply contrast-125"
          />
        </div>

        {/* Author Wordmark */}
        <p className="splash-title font-serif text-2xl sm:text-4xl text-ink tracking-tight font-normal m-0">
          Caroline Damaris Donkor
        </p>

        {/* Drawing hairline rule */}
        <div className="splash-rule my-3.5 h-[1.5px] w-24 bg-moss/60" />

        {/* Italic tagline */}
        <p className="splash-tagline font-serif italic text-base sm:text-lg text-muted m-0">
          I give the unsaid a language of its own.
        </p>
      </div>
    </div>
  );
}
