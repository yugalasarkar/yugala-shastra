import { manjariWork } from './manjariWorks';
import registry from './chapter-art.json';
import { libraryPath, type LibraryLocation } from '../utils/readingLocation';

export interface Artwork {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}
const illustrations: Record<string, Artwork> = registry;

export function chapterIllustration(location: LibraryLocation) {
  const art = illustrations[libraryPath({ ...location, verse: undefined })];
  return art ?? (location.khandaId === 1 && location.chapter === 1 ? manjariWork(location.bookId)?.cover : undefined);
}

// The same small engraved marks are used on the page and on the exported card.
const lotus = 'M32 33C23 26 23 17 32 6C41 17 41 26 32 33ZM31 33C19 34 11 26 9 15C20 16 27 22 31 33ZM33 33C45 34 53 26 55 15C44 16 37 22 33 33ZM28 35C18 38 9 34 3 27C11 26 17 28 22 31M36 35C46 38 55 34 61 27C53 26 47 28 42 31M20 39Q32 35 44 39';
const wheel = 'M32 4a17 17 0 1 1 0 34a17 17 0 1 1 0-34ZM32 9a12 12 0 1 1 0 24a12 12 0 1 1 0-24ZM32 17a4 4 0 1 1 0 8a4 4 0 1 1 0-8ZM32 9v8m0 8v8M20 21h8m8 0h8M23 12l6 6m6 6l6 6M41 12l-6 6m-6 6l-6 6M2 21h9m42 0h9';
const conch = 'M13 29C7 18 15 7 26 6C38 4 48 11 48 22C48 29 53 31 58 33L54 38C45 35 40 33 33 34C24 36 17 35 13 29ZM18 27C11 19 21 9 31 12C40 14 43 22 40 27M22 24C18 18 25 14 30 17C35 19 34 25 30 26C26 27 24 24 25 22M36 30Q44 29 49 34';
export function bookImprint(bookId?: string) {
  if (bookId === 'mahabharata' || bookId === 'harivamsa-purana') return { path: wheel, ink: '#383c56' };
  if (bookId === 'vayu-purana') return {
    path: 'M5 14h33c12 0 11-11 4-11-3 0-5 2-5 5M2 22h50c12 0 12 13 3 13-4 0-6-3-5-5M11 30h24c9 0 9 10 2 10-3 0-4-2-4-4',
    ink: '#773729',
  };
  if (bookId === 'lakshmi-tantram') return { path: lotus, ink: '#7c1c20' };
  if (bookId === 'srimad-bhagavatam') return { path: conch, ink: '#722d42' };
  if (bookId === 'devi-bhagavatam') return { path: lotus, ink: '#8b1e2d' };
  if (bookId === 'shiva-purana') return { path: wheel, ink: '#1d3557' };
  if (bookId === 'linga-purana') return { path: lotus, ink: '#7c4a12' };
  if (bookId === 'markandeya-purana') return { path: lotus, ink: '#7f1d1d' };
  if (bookId === 'agni-purana') return { path: wheel, ink: '#9a3412' };
  if (bookId === 'skanda-purana') return { path: wheel, ink: '#1e3a5f' };
  if (bookId === 'brahmavaivarta-purana') return { path: lotus, ink: '#8f2d56' };
  if (bookId === 'brahma-purana') return { path: lotus, ink: '#8a5a1b' };
  if (bookId === 'matsya-purana') return { path: conch, ink: '#17385f' };
  if (bookId === 'brahmanda-purana') return { path: lotus, ink: '#7c5514' };
  if (bookId === 'narada-purana') return { path: conch, ink: '#841f27' };
  if (bookId === 'garga-samhita') return { path: lotus, ink: '#8d1925' };
  return { path: lotus, ink: '#243f58' };
}
