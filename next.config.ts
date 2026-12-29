import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async headers() {
    const isProduction = process.env.NODE_ENV === 'production';
    const scriptSrc = isProduction
      ? "script-src 'self' 'unsafe-inline'"
      : "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://vercel.live";
    const styleSrc = isProduction
      ? "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com"
      : "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://vercel.live";
    const imgSrc = isProduction
      ? "img-src 'self' blob: data: https://*.supabase.co"
      : "img-src 'self' blob: data: https://*.supabase.co https://vercel.live https://vercel.com";
    const fontSrc = isProduction
      ? "font-src 'self' https://fonts.gstatic.com"
      : "font-src 'self' https://fonts.gstatic.com https://vercel.live";
    const connectSrc = isProduction
      ? "connect-src 'self' https://*.supabase.co https://qstash.upstash.io https://*.upstash.io"
      : "connect-src 'self' https://*.supabase.co https://qstash.upstash.io https://*.upstash.io https://vercel.live https://*.pusher.com wss://*.pusher.com";
    const frameSrc = isProduction ? "frame-src 'none'" : "frame-src 'self' https://vercel.live";
    const frameAncestors = isProduction ? "frame-ancestors 'self'" : "frame-ancestors 'self' https://vercel.live";

    const cspHeader = `
      default-src 'self';
      ${scriptSrc};
      ${styleSrc};
      ${imgSrc};
      ${fontSrc};
      ${connectSrc};
      ${frameSrc};
      ${frameAncestors};
      form-action 'self';
      base-uri 'self';
      object-src 'none';
      ${isProduction ? 'upgrade-insecure-requests;' : ''}
    `.replace(/\s{2,}/g, ' ').trim();

    const securityHeaders = [
      { key: 'Content-Security-Policy', value: cspHeader },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
      { key: 'X-DNS-Prefetch-Control', value: 'off' },
      { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
    ];

    return [
      {
        source: '/((?!_next/static|_next/image|favicon.ico).*)',
        headers: securityHeaders,
      },
      {
        source: '/(admin|api|auth|subscribe|offline)(.*)',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive',
          },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:path*.(svg|png|jpg|jpeg|webp|avif|ico|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/feed.xml',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=300, stale-while-revalidate=600',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/poem', destination: '/poetry', permanent: true },
      { source: '/poem/:slug*', destination: '/poetry/:slug*', permanent: true },
      { source: '/quote', destination: '/quotes', permanent: true },
      { source: '/quote/:slug*', destination: '/quotes/:slug*', permanent: true },
      { source: '/story', destination: '/stories', permanent: true },
      { source: '/story/:slug*', destination: '/stories/:slug*', permanent: true },
      { source: '/reflection', destination: '/reflections', permanent: true },
      { source: '/reflection/:slug*', destination: '/reflections/:slug*', permanent: true },
      { source: '/book', destination: '/books', permanent: true },
      { source: '/book/:slug*', destination: '/books/:slug*', permanent: true },
    ];
  },
};

export default nextConfig;
