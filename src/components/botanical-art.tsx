import Image from 'next/image';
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
 * Uses the client-provided botanical shadow photograph with subtle GPU scroll parallax
 * and a soft warm left scrim so serif copy stays crisp across every viewport.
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
      className="relative overflow-hidden rounded-2xl border border-line/80 min-h-[200px] sm:min-h-[260px] md:min-h-[300px] flex items-center bg-[#C9BEB0]"
    >
      {/* Parallax Botanical Photograph Layer */}
      <ParallaxLayer speed={0.14} className="absolute inset-0 pointer-events-none">
        <Image
          src="/images/hero-botanical.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 1200px, 1600px"
          width={1600}
          height={900}
          className="absolute inset-0 w-full h-full object-cover object-right sm:object-center"
          style={{ objectPosition: 'right' }}
        />

        {/* Subtle warm left scrim for rock-solid serif text contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(240,233,223,0.78) 0%, rgba(232,223,210,0.48) 44%, rgba(232,223,210,0) 76%)',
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
        <div className="mt-4 w-20 h-[2px] bg-ink/45 hero-rule" aria-hidden="true" />
      </div>
    </section>
  );
}
