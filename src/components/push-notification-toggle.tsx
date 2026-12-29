'use client';

import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Loader2 } from 'lucide-react';

type PushState = 'checking' | 'unsupported' | 'unconfigured' | 'denied' | 'idle' | 'subscribed';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

interface PushNotificationToggleProps {
  compact?: boolean;
}

export function PushNotificationToggle({ compact = false }: PushNotificationToggleProps) {
  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || '';
  const [state, setState] = useState<PushState>('checking');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;

    async function inspect() {
      if (!vapidPublicKey) {
        if (active) setState('unconfigured');
        return;
      }

      if (
        typeof window === 'undefined' ||
        !('serviceWorker' in navigator) ||
        !('PushManager' in window) ||
        !('Notification' in window)
      ) {
        if (active) setState('unsupported');
        return;
      }

      if (Notification.permission === 'denied') {
        if (active) setState('denied');
        return;
      }

      try {
        const registration = await navigator.serviceWorker.getRegistration('/sw.js');
        const reg = registration || (await navigator.serviceWorker.ready);
        const existing = await reg.pushManager.getSubscription();
        if (active) setState(existing ? 'subscribed' : 'idle');
      } catch {
        if (active) setState('idle');
      }
    }

    inspect();
    return () => {
      active = false;
    };
  }, [vapidPublicKey]);

  if (state === 'checking' || state === 'unconfigured' || state === 'unsupported') {
    return null;
  }

  const handleToggle = async () => {
    setBusy(true);
    setFeedback('');

    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;

      if (state === 'subscribed') {
        const existing = await registration.pushManager.getSubscription();
        if (existing) {
          const endpoint = existing.endpoint;
          await existing.unsubscribe();
          await fetch('/api/push/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ endpoint }),
          });
        }
        setState('idle');
        setFeedback('Browser alerts turned off.');
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission === 'denied') {
        setState('denied');
        setFeedback('Alerts are blocked in your browser settings.');
        return;
      }
      if (permission !== 'granted') {
        setFeedback('Permission was dismissed.');
        return;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });

      const json = subscription.toJSON();
      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        await subscription.unsubscribe().catch(() => undefined);
        throw new Error(data.error || 'Could not enable alerts.');
      }

      setState('subscribed');
      setFeedback('Alerts enabled. You’ll be notified when something new is published.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (state === 'denied') {
    return (
      <p className="text-xs text-muted mt-2">
        Browser alerts are blocked. Enable notifications in your browser site settings to receive them.
      </p>
    );
  }

  return (
    <div className={compact ? 'mt-3 flex flex-wrap items-center gap-2.5' : 'mt-4'}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy}
        className={`btn-tactile inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors ${
          state === 'subscribed'
            ? 'border-moss bg-moss text-paper hover:bg-moss/90'
            : 'border-ink/25 bg-paper text-ink hover:border-moss hover:text-moss'
        }`}
      >
        {busy ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
        ) : state === 'subscribed' ? (
          <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Bell className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        <span>{state === 'subscribed' ? 'Alerts on · Turn off' : 'Get browser alerts'}</span>
      </button>
      {feedback && (
        <span role="status" className="text-xs text-ink/75">
          {feedback}
        </span>
      )}
    </div>
  );
}
