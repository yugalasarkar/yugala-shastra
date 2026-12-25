import harivamshaParvas from '../data/harivamsha-parvas.json';
import type { MouseEvent } from 'react';

export interface ReadingPosition {
  khandaId: number;
  chapter: number;
  verse?: string | number;
}

export interface LibraryLocation {
  bookId: string;
  khandaId?: number;
  chapter?: number;
  verse?: string | number;
}

export function readLibraryHash(hash: string): LibraryLocation | undefined {
  const match = /^#read\/([a-z0-9-]+)(?:\/([1-9]\d*)(?:\/([1-9]\d*)(?:\/([^/#]+))?)?)?$/.exec(hash);
  if (!match) return;
  const [, bookId, khanda, chapter, encodedVerse] = match;
  const coordinate = (value?: string) => value === undefined ? undefined : Number(value);
  if ([khanda, chapter].some((value) => value !== undefined && !Number.isSafeInteger(Number(value)))) return;
  try {
    const verse = encodedVerse === undefined ? undefined : decodeURIComponent(encodedVerse);
    return { bookId, khandaId: coordinate(khanda), chapter: coordinate(chapter), verse };
  } catch {
    return undefined;
  }
}

export const libraryOrigin = 'https://book.yugala.org';
export const dharaId = 'radha-tattvatita-dhara';
export const vayuId = 'vayu-purana';
export const lakshmiId = 'lakshmi-tantram';
export const naradaId = 'naradiya-samhita';
export const harivamshaId = 'harivamsa-purana';
export const meeraId = 'meera-sudha-sindhu';
export const bp1Id = 'meera-brihat-padavali-1';
export const bp2Id = 'meera-brihat-padavali-2';
export const MEERA_VIBHAGA_COUNTS = [162, 81, 117, 93, 41, 65, 65, 378, 96, 16, 22, 24, 47, 33, 38, 34];
export const BP1_SATAKA_COUNTS = [100, 100, 100, 100, 100, 100, 63];
export const BP2_PART_COUNTS = [100, 100, 15];

const MIRABAI_SECTION_COUNTS: Record<string, readonly number[]> = {
  [meeraId]: MEERA_VIBHAGA_COUNTS,
  [bp1Id]: BP1_SATAKA_COUNTS,
  [bp2Id]: BP2_PART_COUNTS,
};

export function isMirabaiCollection(bookId?: string): boolean {
  return Boolean(bookId && bookId in MIRABAI_SECTION_COUNTS);
}

export function mirabaiGlobalToLocation(bookId: string, globalPada: number): { chapter: number; verse: string } | undefined {
  const counts = MIRABAI_SECTION_COUNTS[bookId];
  if (!counts || !Number.isInteger(globalPada) || globalPada < 1) return;
  let rem = globalPada;
  for (let i = 0; i < counts.length; i++) {
    const count = counts[i];
    if (rem <= count) return { chapter: i + 1, verse: String(rem) };
    rem -= count;
  }
  return;
}

export function mirabaiLocationToGlobal(bookId: string, chapter?: number, verse?: string | number): number | undefined {
  const counts = MIRABAI_SECTION_COUNTS[bookId];
  if (!counts || !chapter || verse === undefined) return;
  const local = Number(String(verse).split('~')[0]);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > counts.length) return;
  if (!Number.isInteger(local) || local < 1 || local > counts[chapter - 1]) return;
  let offset = 0;
  for (let i = 0; i < chapter - 1; i++) offset += counts[i];
  return offset + local;
}

export function meeraGlobalToLocation(globalPada: number): { chapter: number; verse: string } | undefined {
  return mirabaiGlobalToLocation(meeraId, globalPada);
}

export function meeraLocationToGlobal(chapter?: number, verse?: string | number): number | undefined {
  return mirabaiLocationToGlobal(meeraId, chapter, verse);
}

export function meeraPadaSlug(globalPada: number): string {
  return 'pada-' + String(globalPada).padStart(4, '0');
}
export const harivamshaIndexPath = '/mahabharata#harivamsha';
export const harivamshaPath = '/mahabharata/harivamsha';
const gita = 'bhagavad-gita';

export function isKalisantaranaYajurvedaSection(bookId?: string, khandaId?: number): boolean {
  return bookId === 'yajurveda' && khandaId === 8;
}

export function isRgvedaSamhitaSection(bookId?: string, khandaId?: number): boolean {
  return (bookId === 'rgveda-sakala' || bookId === 'rgveda') && khandaId === 1;
}

export function libraryPath({ bookId, khandaId, chapter, verse }: LibraryLocation): string {
  if (isMirabaiCollection(bookId) && chapter !== undefined && verse !== undefined) {
    const globalPada = mirabaiLocationToGlobal(bookId, chapter, verse);
    if (globalPada !== undefined) return `/${bookId}/${meeraPadaSlug(globalPada)}`;
  }
  if (bookId === harivamshaId) {
    const parva = harivamshaParvas.find((part) => part.id === khandaId);
    return parva
      ? harivamshaPath + '/' + [parva.slug, chapter, verse].filter((part) => part !== undefined).map(encodeURIComponent).join('/')
      : harivamshaIndexPath;
  }
  const section = bookId === gita
    ? (chapter === undefined && khandaId !== undefined ? ['section', khandaId] : [])
    : [khandaId];
  return '/' + [bookId, ...section, chapter, verse]
    .filter((part) => part !== undefined).map(encodeURIComponent).join('/');
}

const parvas = ['adi', 'sabha', 'aranya', 'virata', 'udyoga', 'bhisma', 'drona', 'karna', 'salya', 'sauptika', 'stri', 'santi', 'anusasana', 'asvamedhika', 'asramavasika', 'mausala', 'mahaprasthanika', 'svargarohana'];

export function readLibraryPath(path: string): LibraryLocation | undefined {
  if (path === '/') return { bookId: gita };
  const withoutSlash = path.replace(/\/$/, '');
  if (withoutSlash === harivamshaPath) return { bookId: harivamshaId };
  if (withoutSlash.startsWith(harivamshaPath + '/')) {
    const [slug, ...location] = withoutSlash.slice(harivamshaPath.length + 1).split('/');
    const parva = harivamshaParvas.find((part) => part.slug === slug);
    if (!parva || location.length > 2) return;
    return readLibraryHash(['#read', harivamshaId, parva.id, ...location].join('/'));
  }

  const [name, ...parts] = path.replace(/^\/|\/$/g, '').split('/');
  const rawBookId = name === 'gita' ? gita : name === 'bhagavatam' ? 'srimad-bhagavatam' : (name === 'devibhagavatam' || name === 'devi-bhagavata' || name === 'srimad-devi-bhagavatam' || name === 'devibhagavatapurana' || name === 'dbp') ? 'devi-bhagavatam' : (name === 'shiva' || name === 'siva' || name === 'shivapurana' || name === 'sivapurana' || name === 'shiva-mahapurana' || name === 'siva-mahapuranam' || name === 'shivamahapuranam') ? 'shiva-purana' : (name === 'linga' || name === 'lingapurana' || name === 'linga-puranam' || name === 'lingamahapuranam' || name === 'sri-linga-purana') ? 'linga-purana' : (name === 'markandeya' || name === 'markandeyapurana' || name === 'markandeya-puranam' || name === 'markandeyamahapuranam' || name === 'sri-markandeya-purana' || name === 'durgasaptashati' || name === 'durga-saptashati' || name === 'devimahatmyam') ? 'markandeya-purana' : (name === 'agni' || name === 'agnipurana' || name === 'agni-puranam' || name === 'agnimahapuranam' || name === 'sri-agni-purana' || name === 'agneya' || name === 'agneyapurana') ? 'agni-purana' : (name === 'valmiki' || name === 'valmiki-ramayana' || name === 'ramayan' || name === 'shrimad-valmiki-ramayana') ? 'ramayana' : name === 'brahmavaivarta' ? 'brahmavaivarta-purana' : (name === 'narada' || name === 'naradiya') ? 'narada-purana' : (name === 'garga' || name === 'gargasamhita') ? 'garga-samhita' : (name === 'brahma' || name === 'brahmasamhita' || name === 'brahma-samhita') ? 'brahma-samhita' : (name === 'gitagovinda' || name === 'gita-govinda' || name === 'jayadeva') ? 'gita-govinda' : (name === 'madhava' || name === 'madhavamahotsava' || name === 'madhava-mahotsavam' || name === 'shri-madhava-mahotsava') ? 'madhava-mahotsava' : (name === 'lalita' || name === 'lalitamadhava' || name === 'lalita-madhava-natakam' || name === 'shri-lalita-madhava') ? 'lalita-madhava' : (name === 'meera' || name === 'mirabai' || name === 'meerasudhasindhu' || name === 'meera-sudha-sindhu') ? meeraId : (name === 'meera-brihat-padavali-1' || name === 'brihat-padavali-1' || name === 'meera-bp1' || name === 'mirabai-part-1') ? bp1Id : (name === 'meera-brihat-padavali-2' || name === 'brihat-padavali-2' || name === 'meera-bp2' || name === 'mirabai-part-2') ? bp2Id : (name === 'padma' || name === 'padmapurana') ? 'padma-purana' : (name === 'vishnu' || name === 'vishnupurana' || name === 'visnu' || name === 'visnupurana') ? 'visnu-purana' : (name === 'vishnudharmah' || name === 'visnudharma') ? 'vishnudharma' : (name === 'brahmapurana' || name === 'brahma-puranam' || name === 'adibrahma' || name === 'adi-brahma') ? 'brahma-purana' : (name === 'matsya' || name === 'matsyapurana' || name === 'matsya-puranam' || name === 'matsyamahapuranam') ? 'matsya-purana' : (name === 'brahmanda' || name === 'brahmandapurana' || name === 'brahmanda-puranam' || name === 'brahmandamahapuranam') ? 'brahmanda-purana' : name === 'narada-pancharatra' ? naradaId : (name === 'isopanisad' || name === 'isavasya' || name === 'isavasyopanisad' || name === 'iso') ? 'isavasya-up' : (name === 'katha' || name === 'kathopanisad' || name === 'kathopanishad' || name === 'katha-upanisad' || name === 'katha-up') ? 'katha-up' : (name === 'upadesamrtam' || name === 'noi') ? 'upadesamrta' : (name === 'caitanya' || name === 'caitanyacaritamrta' || name === 'chaitanya-charitamrita' || name === 'cc') ? 'caitanya-caritamrta' : name;
  const bookId = rawBookId === 'rgveda' && parts.length >= 2 && parts[0] === '1' ? 'rgveda-sakala' : rawBookId;
  if (!parts.length) return { bookId };
  if (isMirabaiCollection(bookId) && parts.length === 1) {
    const padaMatch = /^pada-0*([1-9]\d*)$/i.exec(parts[0]);
    if (padaMatch) {
      const loc = mirabaiGlobalToLocation(bookId, Number(padaMatch[1]));
      return loc ? { bookId, khandaId: 1, chapter: loc.chapter, verse: loc.verse } : undefined;
    }
  }
  const [section, chapter, verse] = parts;
  if (bookId === gita) {
    if (section === 'section') {
      return parts.length === 2 ? readLibraryHash('#read/' + gita + '/' + chapter) : undefined;
    }
    if (parts.length > 2) return;
    return readLibraryHash(['#read', gita, '1', section.replace(/^chapter-/, ''), chapter].filter(Boolean).join('/'));
  }
  if (parts.length > 3) return;
  const parva = bookId === 'mahabharata' && section.endsWith('-parva')
    ? String(parvas.indexOf(section.slice(0, -6)) + 1) : section.replace(/^canto-/, '');
  return readLibraryHash(['#read', bookId, parva, chapter?.replace(/^chapter-/, ''), verse].filter(Boolean).join('/'));
}

export function followLink(event: MouseEvent<HTMLAnchorElement>, open: () => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  open();
}

export function verseUrl(bookId: string, khandaId: number, chapter: number, verse: string): string {
  return new URL(libraryPath({ bookId, khandaId, chapter, verse }), libraryOrigin).href;
}
