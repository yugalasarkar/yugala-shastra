import catalog from './manjari-works/catalog.json';
import { dharaId } from '../utils/readingLocation';

export const manjariWorks = catalog;
export const manjariWork = (bookId?: string) => manjariWorks.find(work => work.id === bookId);
export const preservesSource = (bookId: string) => bookId === dharaId || bookId === 'rgveda' || bookId === 'rgveda-sakala' || Boolean(manjariWork(bookId));

export async function loadManjariText(bookId: string) {
  if (bookId === 'rupa-manjari-pada') return (await import('./manjari-works/rupa-manjari-pada.json')).default;
  if (bookId === 'champaka-manjari-padamala') return (await import('./manjari-works/champaka-manjari-padamala.json')).default;
  return undefined;
}
