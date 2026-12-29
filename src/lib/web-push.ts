import webpush from 'web-push';
import { createAdminClient } from '@/lib/supabase/admin';
import { getEnv } from '@/lib/env';
import { logger } from '@/lib/logger';

export interface WebPushPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
  icon?: string;
  badge?: string;
}

export interface WebPushDispatchResult {
  configured: boolean;
  total: number;
  sent: number;
  failed: number;
  removed: number;
}

/**
 * Normalizes a VAPID subject string so `mailto: <user@host>` becomes `mailto:user@host`.
 */
export function normalizeVapidSubject(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  const mailtoMatch = trimmed.match(/^mailto:\s*<?([^>\s]+)>?$/i);
  if (mailtoMatch) {
    return `mailto:${mailtoMatch[1]}`;
  }
  return trimmed;
}

/**
 * Ensures push click URLs are safe relative paths on this origin.
 */
export function sanitizePushUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '/';
  const trimmed = raw.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return '/';
}

export function isWebPushConfigured(): boolean {
  const env = getEnv();
  const publicKey = env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = env.VAPID_PRIVATE_KEY?.trim();
  const subject = normalizeVapidSubject(env.VAPID_SUBJECT);

  return Boolean(
    publicKey &&
      privateKey &&
      subject &&
      (subject.startsWith('mailto:') || subject.startsWith('https://'))
  );
}

let vapidConfiguredFor: string | null = null;

function ensureVapidConfigured(): boolean {
  const env = getEnv();
  const publicKey = env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || '';
  const privateKey = env.VAPID_PRIVATE_KEY?.trim() || '';
  const subject = normalizeVapidSubject(env.VAPID_SUBJECT);

  if (!publicKey || !privateKey || !subject) {
    return false;
  }

  const fingerprint = `${subject}:${publicKey}`;
  if (vapidConfiguredFor !== fingerprint) {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    vapidConfiguredFor = fingerprint;
  }

  return true;
}

export async function getPushSubscriptionCount(): Promise<number> {
  try {
    const supabase = createAdminClient();
    const { count, error } = await supabase
      .from('push_subscriptions')
      .select('id', { count: 'exact', head: true });
    if (error) return 0;
    return count ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Sends a Web Push notification to all active browser subscriptions.
 * Automatically deletes expired/revoked endpoints (HTTP 404 / 410).
 */
export async function sendPushNotificationToAll(
  payload: WebPushPayload
): Promise<WebPushDispatchResult> {
  if (!ensureVapidConfigured()) {
    return { configured: false, total: 0, sent: 0, failed: 0, removed: 0 };
  }

  const supabase = createAdminClient();
  const { data: subscriptions, error } = await supabase
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth');

  if (error) {
    logger.error('WebPush', 'Failed to load push subscriptions', { error: error.message });
    return { configured: true, total: 0, sent: 0, failed: 0, removed: 0 };
  }

  if (!subscriptions || subscriptions.length === 0) {
    return { configured: true, total: 0, sent: 0, failed: 0, removed: 0 };
  }

  const safePayload = JSON.stringify({
    title: payload.title.slice(0, 120),
    body: payload.body.slice(0, 240),
    url: sanitizePushUrl(payload.url),
    tag: payload.tag || 'new-writing',
    icon: payload.icon || '/icons/icon-192.png',
    badge: payload.badge || '/icons/icon-192.png',
  });

  let sent = 0;
  let failed = 0;
  const expiredIds: string[] = [];
  const BATCH_SIZE = 25;

  for (let i = 0; i < subscriptions.length; i += BATCH_SIZE) {
    const batch = subscriptions.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map((sub) =>
        webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          safePayload,
          { TTL: 60 * 60 * 24 }
        )
      )
    );

    results.forEach((result, idx) => {
      if (result.status === 'fulfilled') {
        sent++;
        return;
      }

      const err = result.reason as { statusCode?: number; message?: string };
      if (err?.statusCode === 404 || err?.statusCode === 410) {
        expiredIds.push(batch[idx].id);
      } else {
        failed++;
        logger.warn('WebPush', 'Failed to deliver push notification', {
          statusCode: err?.statusCode,
          message: err?.message,
        });
      }
    });
  }

  if (expiredIds.length > 0) {
    const { error: deleteErr } = await supabase
      .from('push_subscriptions')
      .delete()
      .in('id', expiredIds);
    if (deleteErr) {
      logger.warn('WebPush', 'Failed to clean up expired push subscriptions', {
        error: deleteErr.message,
      });
    }
  }

  return {
    configured: true,
    total: subscriptions.length,
    sent,
    failed,
    removed: expiredIds.length,
  };
}
