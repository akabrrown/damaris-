import React from 'react';
import { ParallaxLayer } from './motion-primitives';

/**
 * Minimal botanical leaf-sprig line illustration used as a refined visual fallback
 * on text-only writing cards (matches Page 1, Card 3 of Website.pdf).
 */
export function BotanicalSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M36 96C44 76 62 52 84 26"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Upper bud */}
      <path
        d="M84 26C86 19 92 16 95 16C94 21 90 26 84 26Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Right leaves */}
      <path
        d="M73 39C81 36 89 37 94 40C88 45 80 46 73 39Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M61 54C70 52 78 54 83 58C76 62 67 62 61 54Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M50 70C59 68 68 70 72 75C65 79 56 78 50 70Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Left leaves */}
      <path
        d="M70 43C61 39 56 32 55 25C62 28 68 35 70 43Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M58 58C49 54 43 47 42 40C49 43 55 50 58 58Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M46 74C37 70 31 64 30 56C37 59 43 66 46 74Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Editorial botanical shadow hero banner ("All Writings") matching Page 1 of Website.pdf.
 * Uses pure CSS warm plaster gradients + subtle SVG botanical shadow silhouettes + parallax drift
 * for instant 0ms rendering and zero external image dependency failures.
 */
export function AllWritingsHero({
  title = 'All Writings',
  subtitle = 'Poems, stories, reflections and more...',
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <section
      aria-label={title}
      className="relative overflow-hidden rounded-2xl border border-line/80 min-h-[200px] sm:min-h-[250px] md:min-h-[280px] flex items-center bg-[#DDD4C8]"
    >
      {/* Parallax Botanical Shadow Layer */}
      <ParallaxLayer speed={0.14} className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 78% 35%, #EFE9DF 0%, #DFD6CA 42%, #C9BEB0 78%, #B5AA9C 100%)',
          }}
        />
        {/* Dappled window leaf shadows */}
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.28]"
          aria-hidden="true"
        >
          <defs>
            <filter id="soft-shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>
          <g filter="url(#soft-shadow)" fill="#6C6256">
            <path d="M-40 30 Q140 60 220 190 Q100 170 -20 110 Z" />
            <path d="M100 -20 Q210 120 310 210 Q180 210 80 120 Z" />
            <path d="M260 -10 Q380 90 460 240 Q340 200 240 100 Z" />
            <path d="M180 210 Q310 230 410 380 Q270 350 150 260 Z" />
            <path d="M470 40 Q560 120 620 260 Q510 220 440 120 Z" />
            <ellipse cx="640" cy="310" rx="130" ry="38" transform="rotate(-24 640 310)" />
            <ellipse cx="380" cy="110" rx="95" ry="26" transform="rotate(28 380 110)" />
          </g>
        </svg>

        {/* Graceful baby's breath / gypsophila blossoms on the right */}
        <svg
          viewBox="0 0 560 360"
          className="absolute right-0 bottom-0 h-full w-auto max-w-[65%] opacity-90"
          aria-hidden="true"
        >
          <g stroke="#5F564A" strokeWidth="1.6" fill="none" strokeLinecap="round">
            <path d="M510 370 Q450 260 390 190 Q340 130 270 92" />
            <path d="M450 260 Q485 205 520 140" />
            <path d="M420 225 Q350 215 290 225" />
            <path d="M390 190 Q395 125 415 72" />
            <path d="M345 142 Q315 95 312 48" />
            <path d="M465 280 Q415 268 355 290" />
            <path d="M490 310 Q525 270 550 235" />
            <path d="M402 150 Q452 132 486 104" />
            <path d="M330 165 Q285 150 248 162" />
          </g>
          {/* Delicate blossom clusters */}
          {[
            [270, 92, 6.5], [260, 82, 4.5], [282, 84, 5], [268, 104, 4.2],
            [312, 48, 6], [302, 56, 4.5], [322, 54, 4.5], [314, 38, 4],
            [415, 72, 6.5], [404, 64, 4.5], [428, 66, 5], [412, 84, 4],
            [345, 142, 5.5], [334, 134, 4], [358, 136, 4.2],
            [390, 190, 6], [378, 180, 4.5], [402, 182, 4.5],
            [290, 225, 6], [280, 214, 4.5], [302, 218, 4.5], [292, 236, 4],
            [355, 290, 5.5], [344, 282, 4], [366, 284, 4.2],
            [520, 140, 6.5], [508, 130, 5], [532, 132, 4.5], [520, 152, 4],
            [486, 104, 6], [474, 96, 4.5], [498, 96, 4.5],
            [452, 132, 5], [462, 122, 3.8],
            [248, 162, 5.5], [238, 154, 4], [258, 155, 4.2],
            [442, 178, 5], [434, 170, 3.8],
            [474, 215, 5.5], [464, 206, 4], [486, 208, 4.2],
            [420, 240, 4.5], [432, 232, 3.5],
            [550, 235, 5.5], [540, 228, 4],
            [372, 108, 4.5], [362, 98, 3.6], [382, 100, 3.8],
            [328, 198, 4.2], [318, 190, 3.5],
            [495, 172, 4.8], [505, 162, 3.8],
            [396, 258, 4.8], [408, 250, 3.5],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill="#FAF8F2" opacity="0.96" />
              <circle cx={cx} cy={cy} r={r * 0.34} fill="#D8C89E" opacity="0.72" />
            </g>
          ))}
        </svg>

        {/* Subtle warm left scrim for rock-solid serif text contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(224,215,204,0.88) 0%, rgba(224,215,204,0.58) 46%, rgba(224,215,204,0) 78%)',
          }}
        />
      </ParallaxLayer>

      {/* Foreground Copy */}
      <div className="relative z-10 px-6 sm:px-10 md:px-14 py-10 sm:py-14 max-w-[540px] hero-enter">
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-ink font-normal tracking-tight leading-[1.08]">
          {title}
        </h1>
        <p className="font-serif italic text-lg sm:text-2xl text-ink/85 mt-3 leading-snug">
          {subtitle}
        </p>
        <div className="mt-4 w-20 h-[2px] bg-ink/40 hero-rule" aria-hidden="true" />
      </div>
    </section>
  );
}
