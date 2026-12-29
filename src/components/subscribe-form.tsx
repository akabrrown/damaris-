'use client';

import React, { useState, useTransition } from 'react';
import { BookOpen } from 'lucide-react';
import { PushNotificationToggle } from './push-notification-toggle';

interface SubscribeFormProps {
  layout?: 'panel' | 'compact' | 'banner';
  heading?: string;
  helper?: string;
}

export function SubscribeForm({
  layout = 'panel',
  heading = 'New writing, by email.',
  helper = 'Leave your email and Iâ€™ll let you know when something new is here. No noise, and you can unsubscribe anytime.',
}: SubscribeFormProps) {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('That email address doesnâ€™t look quite right. Could you check it?');
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, website: honeypot }),
        });

        const data = await res.json().catch(() => ({}));

        if (res.status === 429) {
          setStatus('error');
          setMessage('That was a few too many tries. Please wait a moment, then try again.');
          return;
        }

        if (!res.ok) {
          setStatus('error');
          setMessage(
            data.detail ||
              "Something didn't go through, and your email wasn't saved. Please try again."
          );
          return;
        }

        setStatus('success');
        setMessage(
          "Almost there. Check your inbox for a confirmation link. If you don't see it in a few minutes, have a look in spam."
        );
        setEmail('');
      } catch {
        setStatus('error');
        setMessage("Couldn't connect right now. Please check your internet and try again.");
      }
    });
  };

  if (layout === 'banner') {
    return (
      <section
        aria-label={heading || 'Keep Reading'}
        className="w-full rounded-2xl bg-sage/65 border border-line px-5 sm:px-8 py-5 sm:py-6 my-10"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <BookOpen
              className="w-7 h-7 sm:w-8 sm:h-8 text-ink/85 shrink-0 stroke-[1.5]"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-serif text-xl sm:text-2xl text-ink font-medium leading-tight">
                {heading || 'Keep Reading'}
              </h3>
              <p className="text-xs sm:text-sm text-ink/75 mt-0.5 leading-snug">
                {helper || 'Subscribe to get new writings, reflections and more.'}
              </p>
            </div>
          </div>

          <div className="w-full md:w-auto md:min-w-[340px]">
            {status === 'success' ? (
              <div
                role="status"
                className="px-4 py-2.5 rounded-lg bg-paper border border-ink/20 text-ink text-xs sm:text-sm"
              >
                {message}
              </div>
            ) : (
              <form
                action="/api/subscribe"
                method="POST"
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row gap-2"
                noValidate
              >
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website-banner">Website</label>
                  <input
                    type="text"
                    id="website-banner"
                    name="website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>
                <label htmlFor="subscribe-email-banner" className="sr-only">
                  Email address
                </label>
                <input
                  type="email"
                  id="subscribe-email-banner"
                  name="email"
                  required
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  disabled={isPending}
                  className="flex-1 px-4 py-2.5 bg-paper border border-ink/15 text-ink placeholder:text-muted/80 text-sm rounded-lg focus:outline-2 focus:outline-moss"
                  aria-describedby={status === 'error' ? 'subscribe-error-banner' : undefined}
                />
                <button
                  type="submit"
                  disabled={isPending}
                  className="btn-tactile px-5 py-2.5 bg-ink hover:bg-ink/90 text-paper font-medium text-sm rounded-lg cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {isPending ? 'Sending...' : 'Subscribe'}
                </button>
              </form>
            )}
            {status === 'error' && (
              <p
                id="subscribe-error-banner"
                role="alert"
                className="mt-1.5 text-xs text-alert font-medium"
              >
                {message}
              </p>
            )}
            <PushNotificationToggle compact />
          </div>
        </div>
      </section>
    );
  }

  const isPanel = layout === 'panel';

  return (
    <div
      className={
        isPanel
          ? 'bg-sage/35 border border-line rounded-2xl p-6 sm:p-8 my-8'
          : 'pt-6 border-t border-line my-6'
      }
    >
      {heading && (
        <h3 className="font-serif text-xl sm:text-2xl text-ink font-normal mb-2">
          {heading}
        </h3>
      )}
      {helper && <p className="text-sm text-muted mb-4 max-w-xl">{helper}</p>}

      {status === 'success' ? (
        <div
          role="status"
          className="p-4 rounded-xl bg-sage-soft border border-line text-ink text-sm leading-relaxed"
        >
          {message}
        </div>
      ) : (
        <form
          action="/api/subscribe"
          method="POST"
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-2 max-w-lg"
          noValidate
        >
          {/* Honeypot field (threat T1 / T2) */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              type="text"
              id="website"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="flex-1">
            <label htmlFor="subscribe-email" className="sr-only">
              Email address
            </label>
            <input
              type="email"
              id="subscribe-email"
              name="email"
              required
              placeholder="Your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              disabled={isPending}
              className="w-full px-4 py-3 bg-paper border border-ink/80 text-ink placeholder:text-muted/75 text-base rounded-lg focus:outline-2 focus:outline-moss"
              aria-describedby={status === 'error' ? 'subscribe-error' : undefined}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="btn-tactile px-6 py-3 bg-ink hover:bg-ink/90 text-paper font-medium text-base rounded-lg cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isPending ? 'Sending...' : 'Subscribe'}
          </button>
        </form>
      )}

      {status === 'error' && (
        <p id="subscribe-error" role="alert" className="mt-2 text-sm text-alert">
          {message}
        </p>
      )}

      <p className="mt-3 text-xs text-muted">
        <a href="/privacy" className="text-moss underline underline-offset-2">
          Privacy Notice
        </a>{' '}
        &middot; No spam, ever.
      </p>
      <PushNotificationToggle />
    </div>
  );
}

