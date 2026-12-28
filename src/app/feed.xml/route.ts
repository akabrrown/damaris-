import { NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/server';
import { getPiecePath } from '@/lib/routing';
import { getSiteUrl, resolveAuthorName } from '@/lib/site-config';
import { stripAlignmentMarkup } from '@/lib/content-renderer';

export const revalidate = 300; // 5 minutes cache

function escapeCdata(value: string): string {
  return value.replaceAll(']]>', ']]]]><![CDATA[>');
}

export async function GET() {
  const siteUrl = getSiteUrl();

  let posts: Array<{
    id: string;
    kind: string;
    slug: string;
    title: string | null;
    body_md: string;
    excerpt: string | null;
    published_at: string | null;
  }> = [];
  let settings: { site_title: string | null; tagline: string | null; author_name: string | null } | null = null;

  try {
    const supabase = createPublicClient();
    const [{ data: postsData }, { data: settingsData }] = await Promise.all([
      supabase
        .from('posts')
        .select('id, kind, slug, title, body_md, excerpt, published_at')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(30),
      supabase
        .from('site_settings')
        .select('site_title, tagline, author_name')
        .eq('id', 1)
        .single(),
    ]);

    posts = postsData || [];
    settings = settingsData;
  } catch (err) {
    console.error('[Feed] Failed to fetch feed data:', err);
  }

  const siteTitle = settings?.site_title || 'Caroline Damaris Donkor';
  const authorName = resolveAuthorName(settings?.author_name);
  const tagline = settings?.tagline || 'I give the unsaid a language of its own';

  const latestDate =
    posts.length > 0 && posts[0].published_at
      ? new Date(posts[0].published_at).toUTCString()
      : new Date().toUTCString();

  const rssItems = posts
    .map((post) => {
      const postUrl = `${siteUrl}${getPiecePath(post.kind, post.slug)}`;
      const pubDate = post.published_at
        ? new Date(post.published_at).toUTCString()
        : latestDate;
      const cleanBody = stripAlignmentMarkup(post.body_md || '');
      const title = post.title || cleanBody.slice(0, 50);
      const description = post.excerpt || cleanBody.slice(0, 300);

      return `
    <item>
      <title><![CDATA[${escapeCdata(title)}]]></title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${post.kind}</category>
      <description><![CDATA[${escapeCdata(description)}]]></description>
      <author>${escapeCdata(authorName)}</author>
    </item>`.trim();
    })
    .join('\n    ');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title><![CDATA[${escapeCdata(siteTitle)}]]></title>
    <link>${siteUrl}</link>
    <description><![CDATA[${escapeCdata(tagline)}]]></description>
    <language>en</language>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${latestDate}</lastBuildDate>
    ${rssItems}
  </channel>
</rss>`.trim();

  return new NextResponse(rssXml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
