/**
 * @file markdown.ts
 * @description Tiny, dependency-free Markdown → HTML renderer for the project dossiers.
 * It supports only what the ingested READMEs use (headings, lists, quotes, bold,
 * italics, inline code, http(s) links). All input is HTML-escaped first, so the
 * output is safe to assign to `innerHTML`.
 */

/** Escapes the five characters that matter in HTML text and attribute values. */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Renders inline formatting. Code spans are lifted out first so `*` inside them is left alone. */
function renderInline(text: string): string {
  const codeSpans: string[] = [];
  let out = escapeHtml(text).replace(/`([^`]+)`/g, (_m, code: string) => {
    codeSpans.push(`<code>${code}</code>`);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });
  out = out
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
    );
  return out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => codeSpans[Number(i)]);
}

/**
 * Converts Markdown source into safe HTML.
 * @param source - Raw Markdown text.
 * @returns HTML string.
 */
export function renderMarkdown(source: string): string {
  const html: string[] = [];
  let paragraph: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const flushParagraph = (): void => {
    if (paragraph.length) html.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
    paragraph = [];
  };
  const closeList = (): void => {
    if (listType) html.push(`</${listType}>`);
    listType = null;
  };

  for (const line of source.split('\n')) {
    const trimmed = line.trim();
    const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    const bullet = /^[-*]\s+(.*)$/.exec(trimmed);
    const numbered = /^\d+\.\s+(.*)$/.exec(trimmed);
    const quote = /^>\s?(.*)$/.exec(trimmed);

    if (!trimmed) { flushParagraph(); closeList(); continue; }
    if (heading) {
      flushParagraph(); closeList();
      html.push(`<h${heading[1].length}>${renderInline(heading[2])}</h${heading[1].length}>`);
    } else if (bullet || numbered) {
      flushParagraph();
      const wanted = bullet ? 'ul' : 'ol';
      if (listType !== wanted) { closeList(); html.push(`<${wanted}>`); listType = wanted; }
      html.push(`<li>${renderInline((bullet ?? numbered)?.[1] ?? '')}</li>`);
    } else if (quote) {
      flushParagraph(); closeList();
      html.push(`<blockquote>${renderInline(quote[1])}</blockquote>`);
    } else {
      closeList();
      paragraph.push(trimmed);
    }
  }
  flushParagraph();
  closeList();
  return html.join('\n');
}

