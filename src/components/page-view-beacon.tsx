'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

declare global {
  interface Window {
    __siteNavDepth?: number;
  }
}

/**
 * Silent, cookieless page-view beacon for public routes.
 * Also tracks in-tab same-origin navigation depth for <BackButton />.
 */
export function PageViewBeacon() {
  const pathname = usePathname();
  const lastSentRef = useRef<string | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!pathname) return;

    // Increment internal navigation depth on client-side route transitions after initial load
    if (mountedRef.current) {
      window.__siteNavDepth = (window.__siteNavDepth ?? 0) + 1;
    } else {
      mountedRef.current = true;
      window.__siteNavDepth = window.__siteNavDepth ?? 0;
    }

    if (
      pathname.startsWith('/admin') ||
      pathname.startsWith('/auth') ||
      pathname.startsWith('/subscribe')
    ) {
      return;
    }

    if (lastSentRef.current === pathname) return;
    lastSentRef.current = pathname;

    const payload = JSON.stringify({ path: pathname });

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/analytics/view', blob);
      } else {
        fetch('/api/analytics/view', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Ignore network errors silently
    }
  }, [pathname]);

  return null;
}
