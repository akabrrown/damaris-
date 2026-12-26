import { MetadataRoute } from 'next';
import { getEnv } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  const env = getEnv();
  const siteUrl = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/auth/', '/subscribe/', '/*?*'],
      },
      {
        userAgent: [
          'GPTBot',
          'Bytespider',
          'CCBot',
          'PerplexityBot',
          'Amazonbot',
          'meta-externalagent',
        ],
        disallow: '/',
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
