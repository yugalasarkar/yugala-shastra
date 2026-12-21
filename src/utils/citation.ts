import type { Grantha, Khanda } from '../types';
import { devanagariDisplay } from './versePresentation.mjs';
import { harivamshaId } from './readingLocation';
import type { VerseReference } from './savedVerses';

export interface AcademicCitations {
  chicago: string;
  mla: string;
  bibtex: string;
  verifiedQuote: string;
  sha256: string;
  locator: string;
}

export async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return '';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return '0x' + [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function buildAcademicCitations(
  grantha: Grantha,
  khanda: Khanda,
  chapterId: number,
  reference: VerseReference,
  url: string,
  literal: boolean,
  satyaProof?: string,
): Promise<AcademicCitations> {
  const num = reference.verseLabel ?? reference.verse;
  const locator = /^[\d०-९]/.test(num) ? `verse ${num}` : num;
  const deva = literal ? reference.shloka : devanagariDisplay(reference.shloka);
  const author = grantha.author || 'Traditional Sanskrit Canon';
  const workTitle = grantha.id === harivamshaId ? `श्रीमन्महाभारतम् · ${khanda.name}` : grantha.title;
  const khandaLabel = grantha.khandas.length > 1 ? `, ${khanda.name}` : '';
  const accessDate = new Date().toISOString().slice(0, 10);
  const verseSha = await sha256Hex(deva + (reference.transliteration ? '\n' + reference.transliteration : ''));
  const proofNote = satyaProof ? ` Mantra/Satya Proof: ${satyaProof}.` : '';

  const chicago = `${author}. ${workTitle}${khandaLabel}, Chapter ${chapterId}, ${locator}. Yugala Shastra Sanskrit Library (${url}).${verseSha ? ` Verse SHA-256: ${verseSha}.` : ''}${proofNote}`;

  const mla = `${author}. "${workTitle}."${khandaLabel ? ` ${khanda.name},` : ''} Ch. ${chapterId}, ${locator}, Yugala Shastra, ${url}. Accessed ${accessDate}.`;

  const slugKey = `${grantha.id.replace(/[^a-z0-9]/gi, '_')}_c${chapterId}_v${String(reference.verse).replace(/[^a-z0-9]/gi, '_')}`;
  const bibtex = `@misc{yugala_${slugKey},
  author       = {${author}},
  title        = {${workTitle}${khandaLabel}, Chapter ${chapterId}, ${locator}},
  howpublished = {Yugala Shastra Sanskrit Scripture Library},
  url          = {${url}},
  urldate      = {${accessDate}},
  note         = {${verseSha ? `SHA-256: ${verseSha}` : 'Pure Sanskrit text'}${satyaProof ? `; Mantra Attestation: ${satyaProof}` : ''}}
}`;

  const verifiedQuote = [
    deva,
    reference.transliteration,
    `— ${chicago}`,
  ].filter(Boolean).join('\n\n');

  return { chicago, mla, bibtex, verifiedQuote, sha256: verseSha, locator };
}
