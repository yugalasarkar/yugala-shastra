import { ReportButton } from './FeedbackDialog';
import { useEffect, useState } from 'react';
import { ArrowRight, Bookmark, Share2, Sun } from 'lucide-react';
import { SanskritVerse } from './SavedVerses';
import { followLink, libraryPath } from '../utils/readingLocation';
import type { LibraryLocation } from '../utils/readingLocation';

import type { SavedVerse, VerseReference } from '../utils/savedVerses';
import { SAMPLE_GITA_DATA, getAdhyayasForKhanda } from '../data/shastraData';

function today() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
}

export function DailyShloka({ onOpen, saved, onBookmark, onReport, onShare }: {
  onOpen: (location: LibraryLocation) => void;
  saved: Record<string, SavedVerse>;
  onBookmark: (verse: VerseReference) => void;
  onReport: (verse: VerseReference) => void;
  onShare: (verse: VerseReference) => void;
}) {
  const [verses, setVerses] = useState<Array<{ chapter_number: number; verse_number: number; text: string; transliteration: string }>>([]);
  const [day, setDay] = useState(today);
  useEffect(() => {
    let active = true;
    import('../data/gita.json').then(({ default: data }) => { if (active) setVerses(data); });
    const timer = window.setInterval(() => setDay(today()), 60_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  if (!verses.length) return null;
  // Mix the civil day so adjacent dates sample different parts of the book.
  const hash = Math.imul(day ^ (day >>> 16), 0x45d9f3b);
  const mixed = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  const verse = verses[((mixed ^ (mixed >>> 16)) >>> 0) % verses.length];
  const location = { bookId: 'bhagavad-gita', khandaId: 1, chapter: verse.chapter_number, verse: String(verse.verse_number) };
  const section = SAMPLE_GITA_DATA.khandas[0];
  const chapter = getAdhyayasForKhanda(section, location.bookId).find((item) => item.id === location.chapter);
  const reference = { ...location, granthaTitle: SAMPLE_GITA_DATA.title, khandaName: section.name,
    adhyayaTitle: chapter?.sanskritTitle ?? '', shloka: verse.text, transliteration: verse.transliteration };
  const starred = Boolean(saved[libraryPath(location)]?.starred);

  return <aside className="daily-shloka" aria-labelledby="daily-shloka-title">
    <div className="daily-heading">
      <Sun size={22} aria-hidden="true" /><h2 id="daily-shloka-title">Daily Śloka</h2>
      <span>Bhagavad Gītā · {verse.chapter_number}.{verse.verse_number}</span>
    </div>
    <SanskritVerse verse={{ shloka: verse.text, transliteration: verse.transliteration }} />
    <p className="verse-iast" lang="sa-Latn">{verse.transliteration}</p>
    <div className="daily-actions">
      <ReportButton onClick={() => onReport(reference)} />
      <button className="action-secondary" aria-pressed={starred} onClick={() => onBookmark(reference)}>
        <Bookmark size={16} fill={starred ? 'currentColor' : 'none'} /> {starred ? 'Saved' : 'Save verse'}
      </button>
      <button className="action-secondary" onClick={() => onShare(reference)}><Share2 size={16} /> Share card</button>
    </div>
    <a className="verse-permalink" href={libraryPath(location)} onClick={(event) => followLink(event, () => onOpen(location))}>
      Read this śloka <ArrowRight size={16} />
    </a>
  </aside>;
}
