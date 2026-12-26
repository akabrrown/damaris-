import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getEnv } from '@/lib/env';
import { verifySvixSignature } from '@/lib/svix';

interface ResendWebhookData {
  id?: string;
  to?: string[];
  type?: string;
}

interface ResendWebhookEvent {
  id?: string;
  type?: string;
  data?: ResendWebhookData;
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const env = getEnv();
  const webhookSecret = env.RESEND_WEBHOOK_SECRET;
  const hasRealSecret = Boolean(webhookSecret && !webhookSecret.includes('dummy'));

  if (hasRealSecret) {
    if (!verifySvixSignature(rawBody, req.headers, webhookSecret)) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Webhook signing secret is not configured' },
      { status: 503 }
    );
  }

  let eventPayload: ResendWebhookEvent = {};
  try {
    eventPayload = JSON.parse(rawBody) as ResendWebhookEvent;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const eventType = eventPayload.type || '';
  const eventId = eventPayload.id || eventPayload.data?.id || crypto.randomUUID();
  const recipientEmail = eventPayload.data?.to?.[0];

  const supabase = createAdminClient();

  let subscriberId: string | null = null;
  if (recipientEmail) {
    const { data: subscriber } = await supabase
      .from('subscribers')
      .select('id')
      .eq('email', recipientEmail)
      .maybeSingle();

    if (subscriber) subscriberId = subscriber.id;
  }

  // Idempotently insert into email_events
  const { error: eventErr } = await supabase.from('email_events').insert({
    provider_event_id: eventId,
    type: eventType,
    subscriber_id: subscriberId,
    payload: eventPayload,
  });

  if (eventErr && eventErr.code === '23505') {
    return NextResponse.json({ message: 'Event already processed' }, { status: 200 });
  }

  // Update subscriber status if bounced or complained (FR-NTF-03)
  if (subscriberId) {
    if (eventType.includes('bounced')) {
      await supabase.from('subscribers').update({ status: 'bounced' }).eq('id', subscriberId);
    } else if (eventType.includes('complained')) {
      await supabase.from('subscribers').update({ status: 'complained' }).eq('id', subscriberId);
    }
  }

  return NextResponse.json({ received: true });
}
