import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkPushRateLimit } from '@/lib/rate-limit';
import { isWebPushConfigured } from '@/lib/web-push';

const subscribeSchema = z.object({
  endpoint: z
    .string()
    .url('Invalid push endpoint URL.')
    .max(2048)
    .refine((val) => val.startsWith('https://'), 'Push endpoint must use HTTPS.'),
  keys: z.object({
    p256dh: z.string().min(10).max(512),
    auth: z.string().min(6).max(256),
  }),
});

export async function POST(req: NextRequest) {
  if (!isWebPushConfigured()) {
    return NextResponse.json(
      { error: 'Push notifications are not configured on this server.' },
      { status: 503 }
    );
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
  const rateCheck = await checkPushRateLimit(ip);
  if (!rateCheck.success) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again in a few minutes.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid push subscription details.', errors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const userAgent = (req.headers.get('user-agent') || '').slice(0, 300) || null;
  const supabase = createAdminClient();

  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
      user_agent: userAgent,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'endpoint' }
  );

  if (error) {
    return NextResponse.json(
      { error: 'Could not save your alert preference. Please try again.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
