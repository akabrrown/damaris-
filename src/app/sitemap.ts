import { MetadataRoute } from 'next';
import { createPublicClient } from '@/lib/supabase/server';
import { getEnv } from '@/lib/env';
import { getPiecePath } from '@/lib/routing';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const env = getEnv();
  const baseUrl = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/writings`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/poetry`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/stories`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/reflections`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/quotes`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/books`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/privacy`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
  ];

  try {
    const supabase = createPublicClient();
    const [{ data: posts }, { data: books }] = await Promise.all([
      supabase.from('posts').select('kind, slug, updated_at').eq('status', 'published'),
      supabase.from('books').select('slug, updated_at').eq('status', 'published'),
    ]);

    const postRoutes: MetadataRoute.Sitemap = (posts || []).map((post) => ({
      url: `${baseUrl}${getPiecePath(post.kind, post.slug)}`,
      lastModified: new Date(post.updated_at),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

    const bookRoutes: MetadataRoute.Sitemap = (books || []).map((book) => ({
      url: `${baseUrl}/books/${book.slug}`,
      lastModified: new Date(book.updated_at),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

    return [...staticRoutes, ...postRoutes, ...bookRoutes];
  } catch (err) {
    console.error('[Sitemap] Failed to fetch dynamic routes:', err);
    return staticRoutes;
  }
}
