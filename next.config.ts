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
    return [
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
