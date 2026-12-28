import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

export type TextAlignment = 'left' | 'center' | 'right' | 'justify';

export function extractTextAlignment(markdown: string): { alignment: TextAlignment | null; content: string } {
  if (!markdown) return { alignment: null, content: '' };

  // Detect alignment from the first align wrapper anywhere in the body.
  const alignMatch = markdown.match(/<div\s+align="(left|center|right|justify)"\s*>/i);
  if (!alignMatch) {
    return { alignment: null, content: markdown };
  }
  const alignment = alignMatch[1].toLowerCase() as TextAlignment;

  // Strip every align wrapper (opening and its balanced closing tag) while keeping
  // inner content intact. Handles both fully-wrapped and partially-wrapped bodies
  // (legacy selection-based alignment), so the alignment applies to the whole write-up.
  let depth = 0;
  const cleaned = markdown.replace(
    /<div\s+align="(left|center|right|justify)"\s*>|<\/div>/gi,
    (tag) => {
      if (/^<div/i.test(tag)) {
        depth += 1;
        return '';
      }
      if (depth > 0) {
        depth -= 1;
        return '';
      }
      return tag; // keep unrelated closing tags
    }
  );

  return { alignment, content: cleaned.trim() };
}

export function stripAlignmentMarkup(markdown: string): string {
  return extractTextAlignment(markdown).content;
}

/**
 * Parses poem / verse text into structured stanzas and lines.
 * Preserves line breaks, blank-line stanzas, and leading space indentation (FR-READ-02).
 * Extra blank lines between stanzas are preserved as spacer stanzas.
 */
export function renderVerse(text: string): string[][] {
  if (!text) return [];

  const { content } = extractTextAlignment(text);
  const normalized = content.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const stanzas: string[][] = [];
  let current: string[] = [];
  let pendingBlankLines = 0;
  let hasSeenStanza = false;

  const flush = () => {
    if (current.length > 0 && current.some((l) => l.trim().length > 0)) {
      stanzas.push(current);
      hasSeenStanza = true;
    }
    current = [];
  };

  for (const line of lines) {
    if (line.trim() === '') {
      if (current.some((l) => l.trim().length > 0)) {
        flush();
        pendingBlankLines = 1; // first blank line = stanza separator
      } else if (hasSeenStanza) {
        pendingBlankLines += 1;
      }
      // leading blank lines before first stanza are ignored
    } else {
      if (hasSeenStanza && pendingBlankLines > 1) {
        // Extra blank lines beyond the single stanza separator => preserve as spacers
        const extra = pendingBlankLines - 1;
        for (let i = 0; i < extra; i++) {
          stanzas.push(['']);
        }
      }
      pendingBlankLines = 0;
      current.push(line);
    }
  }
  flush();

  return stanzas;
}

/**
 * Renders a single verse line with inline markdown formatting (italics, bold, links, code)
 * while preserving leading space indentation for poetry (FR-READ-02) and ensuring XSS safety.
 */
export function renderVerseLineHtml(line: string): string {
  if (!line || !line.trim()) return '&nbsp;';

  // Count and preserve leading spaces as non-breaking spaces for indenting verses
  const leadingSpacesMatch = line.match(/^( +)/);
  const leadingSpaces = leadingSpacesMatch ? '&nbsp;'.repeat(leadingSpacesMatch[1].length) : '';
  const trimmed = line.trimStart();

  const inlineHtml = marked.parseInline(trimmed, { async: false }) as string;

  const sanitized = sanitizeHtml(inlineHtml, {
    allowedTags: ['b', 'i', 'strong', 'em', 'strike', 's', 'a', 'span', 'code', 'div'],
    allowedAttributes: {
      a: ['href', 'target', 'rel', 'title'],
      span: ['class', 'style'],
      div: ['align', 'class', 'style'],
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/i],
      },
    },
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href || '';
        const isExternal = href.startsWith('http://') || href.startsWith('https://');
        return {
          tagName: 'a',
          attribs: {
            ...attribs,
            ...(isExternal ? { rel: 'noopener noreferrer' } : {}),
          },
        };
      },
    },
  });

  return `${leadingSpaces}${sanitized}`;
}

function preserveExtraBlankLines(markdown: string): string {
  // Preserve intentional extra blank lines outside fenced code blocks.
  const parts = markdown.split(/(```[\s\S]*?```)/g);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part; // fenced code block
      return part.replace(/\n{3,}/g, (match) => {
        const extra = match.length - 2;
        return '\n\n' + '&nbsp;\n\n'.repeat(Math.max(0, extra - 1));
      });
    })
    .join('');
}

/**
 * Parses markdown to HTML and strictly sanitizes it.
 * Strips dangerous tags (script, iframe, style, object) and forces rel="noopener noreferrer" on links.
 */
export function sanitizeMarkdown(markdown: string): string {
  if (!markdown) return '';
  const { content } = extractTextAlignment(markdown);

  const rawHtml = marked.parse(preserveExtraBlankLines(content), { async: false, breaks: true, gfm: true }) as string;

  return sanitizeHtml(rawHtml, {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'p', 'a', 'ul', 'ol',
      'nl', 'li', 'b', 'i', 'strong', 'em', 'strike', 'code', 'hr', 'br', 'pre',
      'div', 'span'
    ],
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel', 'title'],
      code: ['class'],
      div: ['align', 'class', 'style'],
      p: ['align', 'class', 'style'],
      span: ['class', 'style'],
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/i],
      },
    },
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href || '';
        const isExternal = href.startsWith('http://') || href.startsWith('https://');
        return {
          tagName: 'a',
          attribs: {
            ...attribs,
            ...(isExternal ? { rel: 'noopener noreferrer' } : {}),
          },
        };
      },
    },
  });
}
