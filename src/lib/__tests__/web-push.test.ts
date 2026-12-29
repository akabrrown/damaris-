import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockSetVapidDetails = vi.fn();
const mockSendNotification = vi.fn();

vi.mock('web-push', () => ({
  default: {
    setVapidDetails: (...args: unknown[]) => mockSetVapidDetails(...args),
    sendNotification: (...args: unknown[]) => mockSendNotification(...args),
  },
}));

const mockSelect = vi.fn();
const mockUpsert = vi.fn();
const mockDelete = vi.fn();
const mockIn = vi.fn();
const mockEq = vi.fn();

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({
    from: () => ({
      select: mockSelect,
      upsert: mockUpsert,
      delete: mockDelete,
    }),
  }),
}));

const mockEnv = {
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: 'BHBhRJKacjTgyfvfKlL2MKgu33ALWl-qCR9-DEN-Ykodn8H6zV3k1eHupHaFbH8lex-ioFBgye4zpt7FTTTwivE',
  VAPID_PRIVATE_KEY: 'private_key_test_value_123456',
  VAPID_SUBJECT: 'mailto: <carolinedamaris22@gmail.com>',
  UPSTASH_REDIS_REST_URL: 'https://dummy.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'dummy_redis_token',
};

vi.mock('@/lib/env', () => ({
  getEnv: () => mockEnv,
}));

import {
  normalizeVapidSubject,
  sanitizePushUrl,
  isWebPushConfigured,
  sendPushNotificationToAll,
} from '@/lib/web-push';
import { POST as subscribePOST } from '@/app/api/push/subscribe/route';
import { POST as unsubscribePOST } from '@/app/api/push/unsubscribe/route';
import { NextRequest } from 'next/server';

describe('web-push helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEnv.NEXT_PUBLIC_VAPID_PUBLIC_KEY =
      'BHBhRJKacjTgyfvfKlL2MKgu33ALWl-qCR9-DEN-Ykodn8H6zV3k1eHupHaFbH8lex-ioFBgye4zpt7FTTTwivE';
    mockEnv.VAPID_PRIVATE_KEY = 'private_key_test_value_123456';
    mockEnv.VAPID_SUBJECT = 'mailto: <carolinedamaris22@gmail.com>';
    mockDelete.mockReturnValue({ in: mockIn, eq: mockEq });
    mockIn.mockResolvedValue({ error: null });
    mockEq.mockResolvedValue({ error: null });
    mockUpsert.mockResolvedValue({ error: null });
  });

  it('normalizes mailto subjects with spaces and angle brackets', () => {
    expect(normalizeVapidSubject('mailto: <carolinedamaris22@gmail.com>')).toBe(
      'mailto:carolinedamaris22@gmail.com'
    );
    expect(normalizeVapidSubject('mailto:user@example.com')).toBe('mailto:user@example.com');
    expect(normalizeVapidSubject('https://carolinedamaris.com')).toBe(
      'https://carolinedamaris.com'
    );
    expect(normalizeVapidSubject('')).toBe('');
  });

  it('sanitizes notification click URLs to relative paths only', () => {
    expect(sanitizePushUrl('/poetry/rain')).toBe('/poetry/rain');
    expect(sanitizePushUrl('//evil.example.com/phish')).toBe('/');
    expect(sanitizePushUrl('https://evil.example.com')).toBe('/');
    expect(sanitizePushUrl('javascript:alert(1)')).toBe('/');
    expect(sanitizePushUrl(undefined)).toBe('/');
  });

  it('detects VAPID configuration accurately', () => {
    expect(isWebPushConfigured()).toBe(true);
    mockEnv.VAPID_PRIVATE_KEY = '';
    expect(isWebPushConfigured()).toBe(false);
  });

  it('sends notifications, removes 410 expired rows, and keeps 500 errors', async () => {
    mockSelect.mockResolvedValue({
      data: [
        { id: '1', endpoint: 'https://push.example/1', p256dh: 'p1_valid_key', auth: 'auth_1' },
        { id: '2', endpoint: 'https://push.example/2', p256dh: 'p2_valid_key', auth: 'auth_2' },
        { id: '3', endpoint: 'https://push.example/3', p256dh: 'p3_valid_key', auth: 'auth_3' },
      ],
      error: null,
    });

    mockSendNotification
      .mockResolvedValueOnce({ statusCode: 201 })
      .mockRejectedValueOnce({ statusCode: 410, message: 'Gone' })
      .mockRejectedValueOnce({ statusCode: 500, message: 'Server error' });

    const res = await sendPushNotificationToAll({
      title: 'New Poem',
      body: 'Read it now',
      url: '/poetry/new-poem',
    });

    expect(mockSetVapidDetails).toHaveBeenCalledWith(
      'mailto:carolinedamaris22@gmail.com',
      mockEnv.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      mockEnv.VAPID_PRIVATE_KEY
    );
    expect(res).toEqual({
      configured: true,
      total: 3,
      sent: 1,
      failed: 1,
      removed: 1,
    });
    expect(mockIn).toHaveBeenCalledWith('id', ['2']);
  });
});

describe('push API routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEnv.NEXT_PUBLIC_VAPID_PUBLIC_KEY =
      'BHBhRJKacjTgyfvfKlL2MKgu33ALWl-qCR9-DEN-Ykodn8H6zV3k1eHupHaFbH8lex-ioFBgye4zpt7FTTTwivE';
    mockEnv.VAPID_PRIVATE_KEY = 'private_key_test_value_123456';
    mockEnv.VAPID_SUBJECT = 'mailto:carolinedamaris22@gmail.com';
    mockUpsert.mockResolvedValue({ error: null });
    mockDelete.mockReturnValue({ eq: mockEq });
    mockEq.mockResolvedValue({ error: null });
  });

  it('POST /api/push/subscribe rejects non-HTTPS endpoint', async () => {
    const req = new NextRequest('http://localhost/api/push/subscribe', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.1' },
      body: JSON.stringify({
        endpoint: 'http://insecure.example/push',
        keys: { p256dh: 'valid_p256dh_key_value', auth: 'valid_auth_key' },
      }),
    });

    const res = await subscribePOST(req);
    expect(res.status).toBe(400);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('POST /api/push/subscribe upserts valid subscription', async () => {
    const req = new NextRequest('http://localhost/api/push/subscribe', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.2' },
      body: JSON.stringify({
        endpoint: 'https://fcm.googleapis.com/fcm/send/abc123',
        keys: { p256dh: 'valid_p256dh_key_value', auth: 'valid_auth_key' },
      }),
    });

    const res = await subscribePOST(req);
    expect(res.status).toBe(201);
    expect(mockUpsert).toHaveBeenCalledTimes(1);
  });

  it('POST /api/push/unsubscribe deletes matching endpoint', async () => {
    const req = new NextRequest('http://localhost/api/push/unsubscribe', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.3' },
      body: JSON.stringify({
        endpoint: 'https://fcm.googleapis.com/fcm/send/abc123',
      }),
    });

    const res = await unsubscribePOST(req);
    expect(res.status).toBe(200);
    expect(mockEq).toHaveBeenCalledWith('endpoint', 'https://fcm.googleapis.com/fcm/send/abc123');
  });
});
