import { manjariWork } from '../data/manjariWorks';
import { useEffect, useRef, useState } from 'react';
import type { Grantha, Khanda } from '../types';
import { devanagariDisplay } from '../utils/versePresentation.mjs';
import { followLink, libraryPath, dharaId, lakshmiId, vayuId, type LibraryLocation } from '../utils/readingLocation';
import { searchKey } from '../utils/search';
import { sandhiQueryVariants } from '../utils/sandhiSearch';

type Row = [chapter: number, verse: string, sanskrit: string, iast: string, label?: string, aliases?: string];
interface Match { location: LibraryLocation; reference: string; excerpt: string; latin: boolean; viaSandhi?: boolean }

export function VerseSearch({ book, section, onNavigate }: {
  book: Grantha;
  section?: Khanda;
  onNavigate: (location: LibraryLocation) => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Match[]>([]);
  const [status, setStatus] = useState('');
  const controller = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => controller.current?.abort(), []);

  async function search() {
    controller.current?.abort();
    const term = searchKey(query);
    const variants = sandhiQueryVariants(query);
    setResults([]);
    if (!term) { setStatus('Enter a word or phrase.'); return; }
    const run = new AbortController();
    controller.current = run;
    const matches: Match[] = [];
    const gita = book.id === 'bhagavad-gita';
    const parts = gita ? [1] : section ? [section.id] : book.khandas.map((part) => part.id);
    try {
      for (const part of parts) {
        setStatus(gita ? 'Searching the Gītā…' : `Searching section ${part}…`);
        let rows: Row[];
        if (gita) {
          const { default: verses } = await import('../data/gita.json');
          rows = verses.map((v) => [v.chapter_number, String(v.verse_number), v.text, v.transliteration]);
        } else {
          const response = await fetch(`/verse-search/${book.id}/${part}.json`, { signal: run.signal });
          if (!response.ok) throw new Error();
          rows = await response.json();
        }
        if (run.signal.aborted) return;
        for (const [chapter, verse, sa, iast, label, aliases] of rows) {
          if (gita && section) {
            const start = (section.startAdhyayaOffset ?? 0) + 1;
            if (chapter < start || chapter >= start + section.totalAdhyayas) continue;
          }
          const kSa = searchKey(sa);
          const kIast = searchKey(iast);
          const kAliases = aliases ? searchKey(aliases) : '';
          const exactSa = kSa.includes(term);
          const exactIast = kIast.includes(term) || (kAliases ? kAliases.includes(term) : false);
          const sandhiHit = !exactSa && !exactIast && variants.some((v) => kSa.includes(v) || kIast.includes(v) || (kAliases ? kAliases.includes(v) : false));
          if (!exactSa && !exactIast && !sandhiHit) continue;
          const latin = !exactSa && !(sandhiHit && variants.some((v) => kSa.includes(v)));
          const location = { bookId: book.id, khandaId: part, chapter, verse };
          matches.push({ location, reference: (gita ? '' : part + '.') + chapter + (label ? ' · ' + label : '.' + verse), excerpt: latin ? iast : devanagariDisplay(sa), latin, viaSandhi: sandhiHit });
          if (matches.length === 40) break;
        }
        if (matches.length === 40) break;
      }
      setResults(matches);
      setStatus(matches.length === 40 ? 'Showing the first 40 matching verses.' : matches.length + ' matching verses.');
    } catch {
      if (!run.signal.aborted) setStatus('The verse index could not be loaded. Please try again.');
    }
  }

  return <details className="verse-search" onToggle={(event) => {
    if (!event.currentTarget.open) { controller.current?.abort(); setStatus(''); }
  }}>
    <summary>Search verse text</summary>
    <form onSubmit={(event) => { event.preventDefault(); void search(); }}>
      <input type="search" aria-label="Sanskrit or IAST phrase" placeholder={book.id === vayuId || book.id === lakshmiId || book.id === dharaId || manjariWork(book.id) ? "Devanāgarī phrase" : "Sanskrit or IAST phrase"} value={query}
        onChange={(event) => { controller.current?.abort(); setStatus(''); setResults([]); setQuery(event.target.value); }} />
      <button className="action-secondary">Search</button>
    </form>
    <p role="status">{status}</p>
    {results.length > 0 && <ol>{results.map((match) => {
      const path = libraryPath(match.location);
      return <li key={path}>
        <a href={path} onClick={(event) => followLink(event, () => onNavigate(match.location))}>
          <strong>{match.reference}</strong> {match.viaSandhi && <span className="sandhi-badge">Sandhi</span>} <span lang={match.latin ? 'sa-Latn' : 'sa'}>{match.excerpt}</span>
        </a>
      </li>;
    })}</ol>}
  </details>;
}
