import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PwaInstallPrompt } from '@/components/pwa-install-prompt';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('PwaInstallPrompt', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.useRealTimers();
  });

  it('stays hidden initially, appears after delay on beforeinstallprompt, and remembers dismissal', () => {
    act(() => {
      root.render(<PwaInstallPrompt />);
    });

    const event = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
    };
    event.prompt = vi.fn().mockResolvedValue(undefined);
    event.userChoice = Promise.resolve({ outcome: 'dismissed' });

    act(() => {
      window.dispatchEvent(event);
    });

    expect(container.textContent).not.toContain('Keep this close');

    act(() => {
      vi.advanceTimersByTime(12_000);
    });

    expect(container.textContent).toContain('Keep this close');
    expect(container.textContent).toContain('Install app');

    const notNowBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Not now')
    );
    expect(notNowBtn).toBeTruthy();

    act(() => {
      notNowBtn?.click();
    });

    expect(container.textContent).not.toContain('Keep this close');
    expect(window.localStorage.getItem('cdd_pwa_prompt_dismissed_at')).toBeTruthy();
  });

  it('stays hidden if dismissed within the last 14 days', () => {
    window.localStorage.setItem('cdd_pwa_prompt_dismissed_at', String(Date.now()));

    act(() => {
      root.render(<PwaInstallPrompt />);
    });

    const event = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
    };
    event.prompt = vi.fn().mockResolvedValue(undefined);
    event.userChoice = Promise.resolve({ outcome: 'accepted' });

    act(() => {
      window.dispatchEvent(event);
      vi.advanceTimersByTime(15_000);
    });

    expect(container.textContent).not.toContain('Keep this close');
  });
});
