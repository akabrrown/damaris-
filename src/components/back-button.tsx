'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  fallbackHref?: string;
  label?: string;
  className?: string;
}

declare global {
  interface Window {
    __siteNavDepth?: number;
  }
}

/**
 * Smart history-aware Back button:
 * - If the reader navigated from another page inside this site, steps backward via router.back().
 * - If they landed directly from outside (e.g. WhatsApp, Instagram, Google), safely navigates to fallbackHref
 *   instead of kicking them off the website.
 */
export function BackButton({
  fallbackHref = '/',
  label = 'Back',
  className = '',
}: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window === 'undefined') {
      router.push(fallbackHref);
      return;
    }

    const internalDepth = window.__siteNavDepth ?? 0;
    const sameOriginReferrer =
      document.referrer.length > 0 && document.referrer.startsWith(window.location.origin);

    if (internalDepth > 0 || sameOriginReferrer) {
      window.__siteNavDepth = Math.max(0, internalDepth - 1);
      router.back();
    } else {
      router.push(fallbackHref);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`group inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4 rounded-sm ${className}`}
    >
      <ArrowLeft
        className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
        aria-hidden="true"
      />
      <span>{label}</span>
    </button>
  );
}
