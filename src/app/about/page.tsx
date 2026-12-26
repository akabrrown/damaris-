import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { getSiteSettings } from '@/lib/queries';
import { sanitizeMarkdown } from '@/lib/content-renderer';
import { SubscribeForm } from '@/components/subscribe-form';
import { RevealOnScroll } from '@/components/motion-primitives';
import { resolveAuthorName } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'About the Author',
  description: 'Biography, background, and contact details for Caroline Damaris Donkor.',
  alternates: { canonical: '/about' },
};

export const revalidate = 300;

const DEFAULT_ABOUT_PARAGRAPHS = [
  "I'm a writer who explores identity, womanhood, grief, love, and the quiet weight of everyday life.",
  'I am drawn to the things that often go unnoticed — the little details, complicated feelings, passing thoughts and stories that stay with us.',
  'This is a space for my poetry, fiction, reflections and other explorations.',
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
  const contactEmail = settings?.contact_email || 'carolinedamaris22@gmail.com';
  const socialLinks = settings?.social_links || [];

  return (
    <article className="max-w-[900px] mx-auto py-2 sm:py-6">
      {/* Back Link (Website.pdf Page 3) */}
      <div className="mb-8">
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

        {/* Writer's Portrait (Right Column — Website.pdf Page 3) */}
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
          helper="Subscribe to get new writings, reflections and more."
        />
      </RevealOnScroll>

      {/* Centered Contact Heading (Website.pdf Page 3) */}
      <div className="pt-6 text-center space-y-1.5">
        <h2 className="font-serif text-2xl sm:text-3xl text-ink font-normal">
          Contact:
        </h2>
        <a
          href={`mailto:${contactEmail}`}
          className="text-sm sm:text-base text-moss hover:text-ink underline underline-offset-4 transition-colors"
        >
          {contactEmail}
        </a>
      </div>
    </article>
  );
}
