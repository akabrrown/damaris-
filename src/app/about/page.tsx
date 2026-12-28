import React from 'react';
import { Metadata } from 'next';
import { getSiteSettings } from '@/lib/queries';
import { sanitizeMarkdown } from '@/lib/content-renderer';
import { BackButton } from '@/components/back-button';
import { SubscribeForm } from '@/components/subscribe-form';
import { RevealOnScroll } from '@/components/motion-primitives';
import { resolveAuthorName, resolveAbsoluteUrl } from '@/lib/site-config';
import { JsonLd } from '@/components/json-ld';

export const metadata: Metadata = {
  title: 'About Caroline',
  description: 'Meet Caroline Damaris Donkor â€” a Ghanaian writer exploring identity, womanhood, grief, love, and the quiet weight of everyday life.',
  alternates: { canonical: '/about' },
};

export const revalidate = 300;

const DEFAULT_ABOUT_PARAGRAPHS = [
  "I'm a writer drawn to identity, womanhood, grief, love, and the quiet weight of everyday life.",
  'I notice the small things people often carry in silence â€” the little details, tangled feelings, passing thoughts, and stories that stay with us.',
  'This is where I share my poetry, fiction, reflections, and the words I find along the way.',
];

export default async function AboutPage() {
  const settings = await getSiteSettings();

  const authorName = resolveAuthorName(settings?.author_name);

  const dbAbout = settings?.about_md?.trim() || '';
  const hasCustomBio =
    dbAbout.length > 0 &&
    !dbAbout.startsWith('Welcome to my personal corner');

  const aboutHtml = hasCustomBio ? sanitizeMarkdown(dbAbout) : '';
  const photoPath = settings?.about_photo_path || '/images/caroline-portrait.jpg';
  const photoAlt = settings?.about_photo_alt || `Portrait of ${authorName}`;
  const socialLinks = settings?.social_links || [];

  return (
    <article className="max-w-[900px] mx-auto py-2 sm:py-6">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          name: `About ${authorName}`,
          url: resolveAbsoluteUrl('/about'),
          mainEntity: {
            '@type': 'Person',
            name: authorName,
            image: resolveAbsoluteUrl(photoPath),
            jobTitle: 'Writer & Poet',
            nationality: 'Ghanaian',
          },
        }}
      />
      {/* Back Link */}
      <div className="mb-8">
        <BackButton fallbackHref="/" label="Back" />
      </div>

      <RevealOnScroll>
        <h1 className="font-sans text-xl sm:text-2xl font-bold uppercase tracking-[0.06em] text-ink mb-8">
          A little about me
        </h1>
      </RevealOnScroll>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start mb-12">
        {/* Bio Text (Left Column) */}
        <RevealOnScroll className="md:col-span-6 space-y-6 order-2 md:order-1">
          {hasCustomBio ? (
            <div
              className="prose-reading leading-relaxed"
              dangerouslySetInnerHTML={{ __html: aboutHtml }}
            />
          ) : (
            <div className="prose-reading space-y-6 text-lg sm:text-[1.22rem] leading-[1.7] text-ink">
              {DEFAULT_ABOUT_PARAGRAPHS.map((paragraph, i) => (
                <p key={i} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
          )}

          {socialLinks.length > 0 && (
            <div className="pt-4 border-t border-line">
              <span className="text-xs uppercase tracking-wider text-muted block mb-2">
                Follow &amp; Connect
              </span>
              <ul className="flex flex-wrap gap-4 list-none p-0 m-0">
                {socialLinks.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-moss hover:text-ink underline underline-offset-4 min-h-[44px] inline-flex items-center"
                    >
                      {link.label} &rarr;
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </RevealOnScroll>

        {/* Writer's Portrait (Right Column â€” Website.pdf Page 3) */}
        <RevealOnScroll delay={120} className="md:col-span-6 order-1 md:order-2">
          <div className="relative aspect-[4/5] w-full max-w-[380px] mx-auto md:ml-auto md:mr-0 rounded-2xl overflow-hidden border border-line bg-paper-deep shadow-[0_8px_28px_-14px_rgba(35,39,32,0.22)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoPath}
              alt={photoAlt}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.02]"
            />
          </div>
        </RevealOnScroll>
      </div>

      {/* Inline "Keep Reading" Subscribe Banner (Website.pdf Page 3) */}
      <RevealOnScroll>
        <SubscribeForm
          layout="banner"
          heading="Keep Reading"
          helper="Leave your email and I'll let you know when something new is here."
        />
      </RevealOnScroll>
    </article>
  );
}

