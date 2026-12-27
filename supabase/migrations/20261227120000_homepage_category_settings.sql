-- Homepage featured story + dynamic category config (Option A)
-- Adds:
--   - site_settings.featured_post_id: manually selected featured post (nullable)
--   - site_settings.category_config: JSONB array of category display config
-- Keeps existing post_kind enum/routes intact (URLs preserved).

alter table public.site_settings
  add column if not exists featured_post_id uuid references public.posts(id) on delete set null;

alter table public.site_settings
  add column if not exists category_config jsonb not null default '[
    {"kind":"poem","label":"Poetry","singular":"Poem","slug":"poetry","description":"Poems and verses.","show_in_nav":true,"sort_order":1},
    {"kind":"story","label":"Stories","singular":"Story","slug":"stories","description":"Short fiction and narratives.","show_in_nav":true,"sort_order":2},
    {"kind":"reflection","label":"Reflections","singular":"Reflection","slug":"reflections","description":"Personal essays and notes.","show_in_nav":true,"sort_order":3},
    {"kind":"quote","label":"Quotes","singular":"Quote","slug":"quotes","description":"Lines and fragments to remember.","show_in_nav":true,"sort_order":4}
  ]'::jsonb;

comment on column public.site_settings.featured_post_id is 'Manually selected post shown as the Featured Story on the homepage. Does not auto-change on publish.';
comment on column public.site_settings.category_config is 'Admin-managed display config for writing categories (labels, nav visibility, order, descriptions). Kind/slug remain tied to post_kind for URL/SEO stability.';
