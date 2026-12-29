'use client';

import React, { useState, useTransition } from 'react';
import { Bell, Loader2, Send } from 'lucide-react';
import { sendTestPushAction } from '@/lib/actions/notification-actions';

interface AdminPushTestCardProps {
  configured: boolean;
  subscriberCount: number;
}

export function AdminPushTestCard({ configured, subscriberCount }: AdminPushTestCardProps) {
  const [isPending, startTransition] = useTransition();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const handleSendTest = () => {
    setStatusMessage(null);
    setIsError(false);

    startTransition(async () => {
      try {
        const res = await sendTestPushAction();
        if (!res.configured) {
          setIsError(true);
          setStatusMessage('VAPID keys are not configured.');
          return;
        }
        setStatusMessage(
          `Test push finished: ${res.sent} sent, ${res.failed} failed, ${res.removed} expired removed (${res.total} total).`
        );
      } catch (err) {
        setIsError(true);
        setStatusMessage(err instanceof Error ? err.message : 'Failed to send test push.');
      }
    });
  };

  return (
    <div className="border border-line bg-paper p-6 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-moss" aria-hidden="true" />
          <h2 className="font-serif text-xl text-ink font-normal">Browser Push Alerts</h2>
          <span
            className={`text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full border ${
              configured
                ? 'bg-sage-soft border-moss/30 text-moss'
                : 'bg-paper-deep border-line text-muted'
            }`}
          >
            {configured ? 'Configured' : 'Not Configured'}
          </span>
        </div>
        <p className="text-sm text-muted">
          {subscriberCount} active {subscriberCount === 1 ? 'browser subscription' : 'browser subscriptions'}. New published pieces trigger alerts automatically.
        </p>
        {statusMessage && (
          <p role="status" className={`text-xs pt-1 ${isError ? 'text-alert' : 'text-moss'}`}>
            {statusMessage}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleSendTest}
        disabled={isPending || !configured}
        className="btn-tactile inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-ink hover:bg-ink/90 text-paper text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="w-4 h-4" aria-hidden="true" />
        )}
        <span>{isPending ? 'Sending...' : 'Send test alert'}</span>
      </button>
    </div>
  );
}
