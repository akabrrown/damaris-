import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { RevealOnScroll } from '@/components/motion-primitives';

export const metadata: Metadata = {
  title: 'Privacy Notice',
  description: 'How we collect, use, and protect your personal data.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <article className="max-w-[700px] mx-auto py-2 sm:py-6">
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

      <RevealOnScroll>
        <header className="mb-8 pb-6 border-b border-line">
          <span className="inline-block px-3 py-1 rounded-full bg-sage text-ink text-[11px] uppercase tracking-widest font-sans font-semibold mb-3">
            Legal
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-ink font-normal tracking-tight">
            Privacy Notice
          </h1>
        </header>
      </RevealOnScroll>

      <div className="prose-reading space-y-6 text-base sm:text-lg leading-relaxed max-w-[62ch]">
        <p>
          This website is a quiet, personal space for writing. We collect the bare minimum amount of personal data required to run email updates and reader reflections.
        </p>

        <h2 className="font-serif text-xl sm:text-2xl text-ink font-normal mt-8 mb-4">
          1. What data we collect
        </h2>
        <p>
          When you subscribe by email, we collect your <strong>email address</strong> and the timestamps of your subscription request and confirmation. When you voluntarily leave a comment or reflection on a piece, we collect the <strong>display name</strong> you choose to share, your comment text, and an <strong>optional email address</strong> (kept private for moderation only and never shown publicly). We do not collect phone numbers, home addresses, or payment details.
        </p>

        <h2 className="font-serif text-xl sm:text-2xl text-ink font-normal mt-8 mb-4">
          2. How your data is used
        </h2>
        <p>
          Your subscriber email address is used solely to deliver notifications when a new poem, short story, reflection, quote, or book is published. Comment data is used only to display your reflection alongside the piece and prevent spam. We never sell, rent, trade, or share your personal data with advertisers.
        </p>

        <h2 className="font-serif text-xl sm:text-2xl text-ink font-normal mt-8 mb-4">
          3. Double opt-in and consent
        </h2>
        <p>
          We operate a strict double opt-in procedure for email updates. Entering an email in the subscribe box sends a single confirmation message containing a link. You will only receive publication emails after clicking to confirm. Unconfirmed requests expire automatically.
        </p>

        <h2 className="font-serif text-xl sm:text-2xl text-ink font-normal mt-8 mb-4">
          4. Unsubscribing and erasure
        </h2>
        <p>
          Every email we send contains a working, one-click <strong>Unsubscribe</strong> link. You can unsubscribe at any moment without needing an account or password. If you would like your subscriber record or comment permanently erased from our database, please contact the author and it will be deleted promptly.
        </p>

        <h2 className="font-serif text-xl sm:text-2xl text-ink font-normal mt-8 mb-4">
          5. Cookies and analytics
        </h2>
        <p>
          Public readers receive <strong>zero tracking cookies</strong>, advertising beacons, or third-party profiling scripts, so we do not display cookie consent pop-ups. Strictly necessary <code>HttpOnly</code> session cookies are set only when the site administrator signs in to the private admin studio.
        </p>

        <h2 className="font-serif text-xl sm:text-2xl text-ink font-normal mt-8 mb-4">
          6. Legal compliance
        </h2>
        <p>
          This notice is prepared in accordance with the Ghana Data Protection Act, 2012 (Act 843) and international data privacy principles.
        </p>

        <div className="pt-8 border-t border-line text-sm text-muted">
          <p>
            Last updated: December 2026. For questions regarding data protection or to request record removal, please reach out directly to Caroline Damaris Donkor at{' '}
            <a href="mailto:carolinedamaris22@gmail.com" className="text-moss underline underline-offset-2">
              carolinedamaris22@gmail.com
            </a>{' '}
            or via the{' '}
            <Link href="/about" className="text-moss underline underline-offset-2">
              About page
            </Link>.
          </p>
        </div>
      </div>
    </article>
  );
}
