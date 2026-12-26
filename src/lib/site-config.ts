export const DEFAULT_AUTHOR_NAME = 'Caroline Damaris Donkor';

/**
 * Resolves the display author name, filtering out legacy placeholder values.
 */
export function resolveAuthorName(value?: string | null): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === '[Author Name]') {
    return DEFAULT_AUTHOR_NAME;
  }
  return trimmed;
}
