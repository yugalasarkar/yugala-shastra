import { manjariWorks } from '../data/manjariWorks';
import { devanagariDisplay } from './versePresentation.mjs';
import { dharaId, lakshmiId, naradaId, vayuId } from './readingLocation';
import type { Adhyaya } from '../types';

export function searchKey(text: string) {
  return devanagariDisplay(text).toLowerCase().normalize('NFD')
    .replace(/([a-z])\p{M}+/gu, '$1')
    .replace(/sh/g, 's')
    .replace(/[०-९]/g, (digit) => String('०१२३४५६७८९'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/\s+/g, ' ').trim();
}

export function matchesChapter(chapter: Adhyaya, query: string) {
  return [chapter.title, chapter.sanskritTitle, chapter.englishTitle, chapter.summary, String(chapter.id)]
    .some((field) => field && searchKey(field).includes(query));
}

export const fullTextBooks = new Set(['bhagavad-gita', 'mahabharata', 'ramayana', 'harivamsa-purana', 'srimad-bhagavatam', 'devi-bhagavatam', 'shiva-purana', 'linga-purana', 'markandeya-purana', 'agni-purana', 'skanda-purana', 'brahmavaivarta-purana', 'narada-purana', 'garga-samhita', 'brahma-samhita', 'gita-govinda', 'lalita-madhava', 'madhava-mahotsava', 'meera-sudha-sindhu', 'meera-brihat-padavali-1', 'meera-brihat-padavali-2', 'padma-purana', 'visnu-purana', 'vishnudharma', 'brahma-purana', 'matsya-purana', 'brahmanda-purana', 'vayu-purana', 'ananga-manjari-samputika', 'caitanya-caritamrta', 'kalisantaranopanisad', 'rgveda-sakala', 'isavasya-up', 'katha-up', 'upadesamrta']);

export const searchableBooks = new Set([...fullTextBooks, vayuId, lakshmiId, naradaId, dharaId, ...manjariWorks.map(work => work.id)]);
