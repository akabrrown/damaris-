import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { SettingsEditor } from '@/components/settings-editor';
import { SiteSettings } from '@/lib/types';

type PublishedPostOption = {
  id: string;
  title: string | null;
  kind: string;
  slug: string;
  published_at: string | null;
  status: string;
};

export default async function AdminAboutSettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/admin/login');

  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) redirect('/admin/login');

  const [{ data: settings }, { data: posts }] = await Promise.all([
    supabase.from('site_settings').select('*').eq('id', 1).single(),
    supabase
      .from('posts')
      .select('id, title, kind, slug, published_at, status')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(200),
  ]);

  const defaultSettings: SiteSettings = (settings as SiteSettings) || ({
    id: 1,
    site_title: 'Carolinedamaris',
    tagline: 'I give the unsaid a language of its own',
    author_name: 'Caroline Damaris Donkor',
    about_md: 'Caroline Damaris Donkor is a Ghanaian writer whose work explores identity, womanhood, grief, becoming, love, and the quiet weight of everyday life. Through her writing, she gives language to the emotions and experiences often left unspoken, inviting readers to pause, reflect, and find meaning in what is deeply felt.',
    about_photo_path: null,
    about_photo_alt: null,
    contact_email: 'carolinedamaris22@gmail.com',
    social_links: [],
    featured_post_id: null,
    category_config: [
      { kind: 'poem', label: 'Poetry', singular: 'Poem', slug: 'poetry', description: 'Poems and verses.', show_in_nav: true, sort_order: 1 },
      { kind: 'story', label: 'Stories', singular: 'Story', slug: 'stories', description: 'Short fiction and narratives.', show_in_nav: true, sort_order: 2 },
      { kind: 'reflection', label: 'Reflections', singular: 'Reflection', slug: 'reflections', description: 'Personal essays and notes.', show_in_nav: true, sort_order: 3 },
      { kind: 'quote', label: 'Quotes', singular: 'Quote', slug: 'quotes', description: 'Lines and fragments to remember.', show_in_nav: true, sort_order: 4 },
    ],
    updated_at: new Date().toISOString(),
  } as unknown as SiteSettings);

  return (
    <div>
      <h1 className="font-serif text-3xl text-ink font-normal tracking-tight mb-6">
        About &amp; Site Settings
      </h1>
      <SettingsEditor initialSettings={defaultSettings} publishedPosts={(posts || []) as PublishedPostOption[]} />
    </div>
  );
}
