import React from 'react';

/**
 * Safely embeds Schema.org JSON-LD structured data for search engines.
 * Escapes `<` to `\u003c` so dynamic titles/excerpts can never break out of the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const safeJson = JSON.stringify(data).replaceAll('<', '\\u003c');
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
