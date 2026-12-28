import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site-config';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/auth/', '/subscribe/', '/offline/', '/*?*'],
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
