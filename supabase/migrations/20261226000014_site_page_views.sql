-- 014: Privacy-first anonymous site page views (zero cookies, zero PII, zero raw IPs)

create table if not exists site_page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null check (length(path) <= 240 and path like '/%'),
  visitor_hash text not null check (length(visitor_hash) = 32),
  viewed_at timestamptz not null default now()
);

create index if not exists site_page_views_viewed_at_idx on site_page_views (viewed_at desc);
create index if not exists site_page_views_path_idx on site_page_views (path);

alter table site_page_views enable row level security;

-- Only authenticated site admins can read visitor analytics
drop policy if exists "Admins can read site page views" on site_page_views;
create policy "Admins can read site page views"
  on site_page_views
  for select
  using (is_admin());

-- Writes happen strictly server-side via service_role in /api/analytics/view
