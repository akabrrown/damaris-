import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getEnv } from '@/lib/env';
import { checkAnalyticsRateLimit } from '@/lib/rate-limit';

const BOT_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|lighthouse|gtmetrix|headless|curl|wget|python-requests|go-http-client|facebookexternalhit|twitterbot|whatsapp|telegrambot/i;

const VALID_PATH_PATTERN = /^\/[a-zA-Z0-9\-_/.]{0,200}$/;

// Bounded in-memory deduplication window so rapid refreshes don't flood Postgres
const DEDUPE_TTL_MS = 30_000;
const MAX_DEDUPE_ENTRIES = 5000;
const recentViews = new Map<string, number>();

function isDuplicateView(key: string): boolean {
  const now = Date.now();
  const seenAt = recentViews.get(key);
  if (seenAt && now - seenAt < DEDUPE_TTL_MS) {
    return true;
  }

  if (recentViews.size >= MAX_DEDUPE_ENTRIES) {
    for (const [k, ts] of recentViews) {
      if (now - ts >= DEDUPE_TTL_MS) recentViews.delete(k);
    }
    if (recentViews.size >= MAX_DEDUPE_ENTRIES) {
      const oldest = recentViews.keys().next().value;
      if (oldest) recentViews.delete(oldest);
    }
  }

  recentViews.set(key, now);
  return false;
}

function isExcludedPath(path: string): boolean {
  return (
    path.startsWith('/admin') ||
    path.startsWith('/api') ||
    path.startsWith('/auth') ||
    path.startsWith('/subscribe') ||
    path.startsWith('/_next')
  );
}

export async function POST(req: NextRequest) {
  const userAgent = req.headers.get('user-agent') || '';
  if (!userAgent || BOT_PATTERN.test(userAgent)) {
    return new NextResponse(null, { status: 204 });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '0.0.0.0';
  const rateCheck = await checkAnalyticsRateLimit(ip);
  if (!rateCheck.success) {
    return new NextResponse(null, { status: 204 });
  }

  let path = '';
  try {
    const body = await req.json();
    path = typeof body?.path === 'string' ? body.path.trim() : '';
  } catch {
    return new NextResponse(null, { status: 204 });
  }

  if (!path || !VALID_PATH_PATTERN.test(path) || isExcludedPath(path)) {
    return new NextResponse(null, { status: 204 });
  }

  const normalizedPath = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
  const today = new Date().toISOString().slice(0, 10);
  const env = getEnv();
  const salt = env.UNSUBSCRIBE_HMAC_SECRET || 'daily-salt';

  // One-way anonymous daily hash (never stores raw IP or sets any cookie)
  const visitorHash = crypto
    .createHash('sha256')
    .update(`${ip}|${userAgent}|${today}|${salt}`)
    .digest('hex')
    .slice(0, 32);

  if (isDuplicateView(`${visitorHash}:${normalizedPath}`)) {
    return new NextResponse(null, { status: 204 });
  }

  try {
    const supabase = createAdminClient();
    await supabase.from('site_page_views').insert({
      path: normalizedPath,
      visitor_hash: visitorHash,
    });
  } catch {
    // Non-blocking: never interrupt reader navigation if migration isn't applied yet
  }

  return new NextResponse(null, { status: 204 });
}
