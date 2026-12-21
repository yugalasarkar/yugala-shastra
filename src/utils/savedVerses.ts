import { chapterIllustration } from '../data/artwork';
import { preservesSource } from '../data/manjariWorks';
import { searchableBooks } from './search';
import { devanagariDisplay } from './versePresentation.mjs';
import { harivamshaId, libraryPath, verseUrl } from './readingLocation';
import { toDevanagariNumeral } from './shastraFormatter';
import type { VerseCardOptions } from './verseCardGenerator';

export interface VerseReference {
  bookId: string;
  khandaId: number;
  chapter: number;
  verse: string;
  verseLabel?: string;
  granthaTitle: string;
  khandaName: string;
  adhyayaTitle: string;
  shloka: string;
  bengali?: string;
  transliteration?: string;
}

export interface SavedVerse extends VerseReference {
  starred: boolean;
  note: string;
  updatedAt: string;
}

export const savedVersesKey = 'yugala-saved-verses';

export function readSavedVerses(): Record<string, SavedVerse> {
  try {
    const records = JSON.parse(localStorage.getItem(savedVersesKey) ?? '{}');
    if (records && typeof records === 'object' && !Array.isArray(records)) {
      for (const [key, verse] of Object.entries(records as Record<string, SavedVerse>)) {
        if (typeof verse?.shloka !== 'string' || typeof verse.note !== 'string' || typeof verse.updatedAt !== 'string') {
          delete records[key];
          continue;
        }
        if (!preservesSource(verse.bookId)) verse.shloka = devanagariDisplay(verse.shloka);
        if (verse.bookId === harivamshaId && key.startsWith('/' + harivamshaId + '/')) {
          const path = libraryPath(verse);
          if (!records[path] || records[path].updatedAt < verse.updatedAt) records[path] = verse;
          delete records[key];
        }
      }
      return records;
    }
  } catch {
    // Reading and sharing remain available without storage.
  }
  return {};
}

export function cardForVerse(verse: VerseReference): VerseCardOptions {
  const { bookId, khandaId, chapter, verse: number, granthaTitle, khandaName, adhyayaTitle, shloka, transliteration } = verse;
  const label = verse.verseLabel ?? number;
  const chapterRef = (bookId === 'bhagavad-gita' ? '' : khandaId + '.') + chapter;
  return {
    bookId, illustration: chapterIllustration(verse), shloka, transliteration, granthaTitle, khandaName, adhyayaTitle,
    verseNum: toDevanagariNumeral(verse.verseLabel ?? number),
    reference: (searchableBooks.has(bookId) ? '' : 'Selected verses · ') +
      chapterRef + (/^[\d०-९]/.test(label) ? '.' : ' · ') + label,
    sourceUrl: verseUrl(bookId, khandaId, chapter, number),
  };
}

export function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportSavedVerses(verses: SavedVerse[]) {
  const records = verses.map((verse) => ({
    ...verse, shloka: preservesSource(verse.bookId) ? verse.shloka : devanagariDisplay(verse.shloka),
    sourceUrl: verseUrl(verse.bookId, verse.khandaId, verse.chapter, verse.verse),
  }));
  downloadFile(
    new Blob([JSON.stringify({ version: 1, verses: records }, null, 2)], { type: 'application/json' }),
    'yugala-saved-verses.json',
  );
}
