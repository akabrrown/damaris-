'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'cdd_pwa_prompt_dismissed_at';
const INSTALLED_KEY = 'cdd_pwa_installed';
const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const SHOW_DELAY_MS = 12_000; // 12 seconds so readers settle in first

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const iosStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return Boolean(mq || iosStandalone);
}

function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|OPiOS|EdgiOS/.test(ua);
  return isIos && isSafari;
}

function wasRecentlyDismissed(): boolean {
  try {
    if (window.localStorage.getItem(INSTALLED_KEY) === '1') return true;
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return false;
    return Date.now() - ts < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export function PwaInstallPrompt() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [visible, setVisible] = useState(false);

  const isExcludedRoute =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/subscribe') ||
    pathname?.startsWith('/offline');

  useEffect(() => {
    if (typeof window === 'undefined' || isExcludedRoute) return;
    if (isStandaloneMode() || wasRecentlyDismissed()) return;

    let timer: ReturnType<typeof setTimeout> | null = null;

    const scheduleShow = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        if (!isStandaloneMode() && !wasRecentlyDismissed()) {
          setVisible(true);
        }
      }, SHOW_DELAY_MS);
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowIosHint(false);
      scheduleShow();
    };

    const handleAppInstalled = () => {
      try {
        window.localStorage.setItem(INSTALLED_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }
      setVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    if (isIosSafari()) {
      setShowIosHint(true);
      scheduleShow();
    }

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isExcludedRoute]);

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore storage restrictions
    }
    setVisible(false);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        try {
          window.localStorage.setItem(INSTALLED_KEY, '1');
        } catch {
          // Ignore storage restrictions
        }
      } else {
        try {
          window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
        } catch {
          // Ignore storage restrictions
        }
      }
    } catch {
      // Ignore dismissed or aborted prompt
    } finally {
      setDeferredPrompt(null);
      setVisible(false);
    }
  };

  if (!visible || isExcludedRoute || (!deferredPrompt && !showIosHint)) {
    return null;
  }

  return (
    <aside
      role="dialog"
      aria-live="polite"
      aria-label="Add site to home screen for alerts"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[360px] z-40 rounded-2xl border border-line bg-paper/95 backdrop-blur-sm px-5 py-4 shadow-[0_12px_32px_-12px_rgba(35,39,32,0.22)] animate-[panelFadeIn_0.35s_ease-out]"
    >
      <div className="flex items-start gap-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-monogram.png"
          alt=""
          aria-hidden="true"
          width={36}
          height={50}
          className="h-11 w-auto shrink-0 object-contain opacity-90 mt-0.5"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-serif text-lg text-ink font-normal leading-snug">
              Keep this close
            </h2>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss"
              className="p-1 -mt-1 -mr-1 text-muted hover:text-ink rounded-md cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <p className="text-xs sm:text-sm text-ink/80 leading-relaxed mt-1">
            {showIosHint ? (
              <>
                Tap <Share className="inline w-3.5 h-3.5 mx-0.5 -mt-0.5 text-moss" aria-hidden="true" />
                <strong>Share</strong>, then <strong>Add to Home Screen</strong> to get alerts when new writing goes up.
              </>
            ) : (
              'Add this site to your home screen so new poems, stories, and notes can reach you as soon as they go up.'
            )}
          </p>

          <div className="flex items-center gap-3 mt-3.5">
            {showIosHint ? (
              <button
                type="button"
                onClick={dismiss}
                className="btn-tactile px-4 py-1.5 rounded-full bg-ink hover:bg-ink/90 text-paper text-xs font-medium cursor-pointer"
              >
                Got it
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleInstall}
                  className="btn-tactile inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-ink hover:bg-ink/90 text-paper text-xs font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Install app</span>
                </button>
                <button
                  type="button"
                  onClick={dismiss}
                  className="text-xs text-muted hover:text-ink cursor-pointer transition-colors"
                >
                  Not now
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
