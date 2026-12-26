import crypto from 'crypto';

export const SVIX_TOLERANCE_SECONDS = 300; // 5-minute replay window

/**
 * Verifies a Svix/Resend webhook signature using constant-time HMAC-SHA256 comparison
 * and timestamp replay protection.
 */
export function verifySvixSignature(
  rawBody: string,
  headers: Pick<Headers, 'get'>,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): boolean {
  const svixId = headers.get('svix-id');
  const svixTimestamp = headers.get('svix-timestamp');
  const svixSignature = headers.get('svix-signature');

  if (!svixId || !svixTimestamp || !svixSignature || !secret) return false;

  const ts = Number(svixTimestamp);
  if (!Number.isFinite(ts)) return false;

  if (Math.abs(nowSeconds - ts) > SVIX_TOLERANCE_SECONDS) return false;

  const cleanSecret = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  const secretBytes = Buffer.from(cleanSecret, 'base64');
  const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`;
  const expected = crypto
    .createHmac('sha256', secretBytes)
    .update(signedContent)
    .digest('base64');
  const expectedBuf = Buffer.from(expected, 'utf8');

  const candidates = svixSignature
    .split(' ')
    .map((part) => {
      const commaIdx = part.indexOf(',');
      return commaIdx >= 0 ? part.slice(commaIdx + 1) : '';
    })
    .filter((sig) => sig.length > 0);

  for (const sig of candidates) {
    const sigBuf = Buffer.from(sig, 'utf8');
    if (sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return true;
    }
  }

  return false;
}
