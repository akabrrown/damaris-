export const DEFAULT_AUTHOR_NAME = 'Caroline Damaris Donkor';

/**
 * Resolves the display author name, filtering out legacy placeholder values.
 */
export function resolveAuthorName(value?: string | null): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === '[Author Name]') {
    return DEFAULT_AUTHOR_NAME;
  }
  return trimmed;
}

/**
 * Resolves the canonical public origin for metadata, OG images, sitemap, robots, and RSS.
 * Falls back cleanly through Vercel system env vars so production never emits localhost URLs.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit && !explicit.includes('localhost')) {
    // Production must emit HTTPS so sitemap, canonical, robots, and OG URLs
    // match the protocol Google and social crawlers fetch over.
    return explicit.replace(/\/$/, '').replace(/^http:\/\//i, 'https://');
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
  }

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    return `https://${vercelPreview.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
  }

  return (explicit || 'http://localhost:3000').replace(/\/$/, '');
}

/**
 * Ensures any relative or protocol-less image/page URL becomes an absolute URL
 * required by WhatsApp, X, Facebook, and LinkedIn crawlers.
 */
export function resolveAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = getSiteUrl();
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${normalized}`;
}
