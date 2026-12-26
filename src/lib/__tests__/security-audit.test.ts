import crypto from 'crypto';
import { describe, it, expect } from 'vitest';
import { verifySvixSignature } from '@/lib/svix';
import { escapeCsvCell } from '@/lib/csv';
import { DEFAULT_AUTHOR_NAME, resolveAuthorName } from '@/lib/site-config';
import { checkCommentRateLimit } from '@/lib/rate-limit';

function signSvix(body: string, msgId: string, timestamp: string, secretRaw: string): string {
  const clean = secretRaw.startsWith('whsec_') ? secretRaw.slice(6) : secretRaw;
  const key = Buffer.from(clean, 'base64');
  const sig = crypto
    .createHmac('sha256', key)
    .update(`${msgId}.${timestamp}.${body}`)
    .digest('base64');
  return `v1,${sig}`;
}

describe('Svix Webhook Signature Verification (Resend)', () => {
  const rawSecretBytes = crypto.randomBytes(24).toString('base64');
  const secret = `whsec_${rawSecretBytes}`;
  const body = JSON.stringify({ id: 'evt_1', type: 'email.bounced', data: { to: ['a@b.com'] } });
  const now = 1_700_000_000;

  it('accepts a valid signature within the replay window', () => {
    const ts = String(now - 30);
    const sig = signSvix(body, 'msg_123', ts, secret);
    const headers = new Headers({
      'svix-id': 'msg_123',
      'svix-timestamp': ts,
      'svix-signature': sig,
    });

    expect(verifySvixSignature(body, headers, secret, now)).toBe(true);
  });

  it('accepts a valid signature in a rotated multi-signature header', () => {
    const ts = String(now);
    const valid = signSvix(body, 'msg_rot', ts, secret);
    const headers = new Headers({
      'svix-id': 'msg_rot',
      'svix-timestamp': ts,
      'svix-signature': `v1,invalidoldsig== ${valid}`,
    });

    expect(verifySvixSignature(body, headers, secret, now)).toBe(true);
  });

  it('rejects a tampered body', () => {
    const ts = String(now);
    const sig = signSvix(body, 'msg_123', ts, secret);
    const headers = new Headers({
      'svix-id': 'msg_123',
      'svix-timestamp': ts,
      'svix-signature': sig,
    });

    expect(verifySvixSignature(`${body} `, headers, secret, now)).toBe(false);
  });

  it('rejects an expired timestamp beyond 5 minutes', () => {
    const ts = String(now - 301);
    const sig = signSvix(body, 'msg_old', ts, secret);
    const headers = new Headers({
      'svix-id': 'msg_old',
      'svix-timestamp': ts,
      'svix-signature': sig,
    });

    expect(verifySvixSignature(body, headers, secret, now)).toBe(false);
  });

  it('rejects missing signature headers', () => {
    const headers = new Headers({ 'svix-id': 'msg_123' });
    expect(verifySvixSignature(body, headers, secret, now)).toBe(false);
  });
});

describe('CSV Formula Injection Neutralization', () => {
  it('neutralizes formula prefixes (=, +, -, @, tab, CR)', () => {
    expect(escapeCsvCell('=CMD|"/c calc"!A0')).toBe('"\'=CMD|""/c calc""!A0"');
    expect(escapeCsvCell('+1+1')).toBe('"\'+1+1"');
    expect(escapeCsvCell('-2+3')).toBe('"\'-2+3"');
    expect(escapeCsvCell('@SUM(A1:A2)')).toBe('"\'@SUM(A1:A2)"');
    expect(escapeCsvCell('\tmalicious')).toBe('"\'\tmalicious"');
    expect(escapeCsvCell('\rmalicious')).toBe('"\'\rmalicious"');
  });

  it('escapes embedded quotes and handles nulls cleanly', () => {
    expect(escapeCsvCell('reader "one"')).toBe('"reader ""one"""');
    expect(escapeCsvCell(null)).toBe('""');
    expect(escapeCsvCell(undefined)).toBe('""');
    expect(escapeCsvCell('normal@example.com')).toBe('"normal@example.com"');
  });
});

describe('Site Config Author Name Resolver', () => {
  it('falls back for empty, null, or legacy placeholder values', () => {
    expect(resolveAuthorName(null)).toBe(DEFAULT_AUTHOR_NAME);
    expect(resolveAuthorName('')).toBe(DEFAULT_AUTHOR_NAME);
    expect(resolveAuthorName('   ')).toBe(DEFAULT_AUTHOR_NAME);
    expect(resolveAuthorName('[Author Name]')).toBe(DEFAULT_AUTHOR_NAME);
    expect(resolveAuthorName('Custom Author')).toBe('Custom Author');
  });
});

describe('Comment Rate Limiter', () => {
  it('allows up to 10 comments per IP and blocks the 11th', async () => {
    const ip = `test-ip-${crypto.randomUUID()}`;
    for (let i = 0; i < 10; i++) {
      const res = await checkCommentRateLimit(ip);
      expect(res.success).toBe(true);
    }
    const blocked = await checkCommentRateLimit(ip);
    expect(blocked.success).toBe(false);
  });
});
