import { CategoryConfigItem, SiteSettings } from './types';
import { DEFAULT_CATEGORY_CONFIG } from './queries';

export type { CategoryConfigItem };

export function getCategoryConfig(settings: SiteSettings | null | undefined): CategoryConfigItem[] {
  const raw = settings?.category_config;
  const items = Array.isArray(raw) && raw.length > 0 ? raw : (DEFAULT_CATEGORY_CONFIG as unknown as CategoryConfigItem[]);
  return [...items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export function getNavCategories(settings: SiteSettings | null | undefined): CategoryConfigItem[] {
  return getCategoryConfig(settings).filter((c) => c.show_in_nav);
}

export function getCategoryByKind(settings: SiteSettings | null | undefined, kind: string): CategoryConfigItem | undefined {
  return getCategoryConfig(settings).find((c) => c.kind === kind);
}

export function getCategoryBySlug(settings: SiteSettings | null | undefined, slug: string): CategoryConfigItem | undefined {
  return getCategoryConfig(settings).find((c) => c.slug === slug);
}
