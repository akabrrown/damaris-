'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Silent, cookieless page-view beacon for public routes.
 * Sends only the pathname — never sets cookies or stores personal data.
 */
export function PageViewBeacon() {
  const pathname = usePathname();
  const lastSentRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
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
