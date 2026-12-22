import type { ReactNode } from 'react';

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Safely wrap matching Sanskrit/IAST surface forms in <mark> without dangerouslySetInnerHTML.
 */
export function renderHighlightedText(text: string, terms?: string[]): ReactNode {
  const clean = (terms ?? []).map((t) => t.trim()).filter((t) => t.length >= 2);
  if (!clean.length || !text) return text;
  const unique = [...new Set(clean)].sort((a, b) => b.length - a.length).slice(0, 18);
  const regex = new RegExp(`(${unique.map(escapeRegExp).join('|')})`, 'giu');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark className="search-mark" key={idx}>
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
