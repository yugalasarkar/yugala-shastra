/**
 * Shastric Punctuation & Verse Numerals Normalizer
 * Enforces authentic Sanskrit metrics (Danda rules) across all rendered verses:
 * - End of first half (Pādas a & b): single Danda ( ।)
 * - End of second half (Pādas c & d): double Danda with Devanagari verse numeral ( ॥ १ ॥)
 * - Avoids double Dandas at the end of both lines.
 */

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toDevanagariNumeral(num: number | string | undefined | null): string {
  if (num === undefined || num === null || num === '') return '१';
  const str = String(num);
  return str
    .split('')
    .map((digit) => {
      const idx = parseInt(digit, 10);
      return !isNaN(idx) ? DEVANAGARI_DIGITS[idx] : digit;
    })
    .join('');
}

export { normalizeShastricPunctuation } from './versePresentation.mjs';

/**
 * Normalizes IAST transliteration to match the shastric metrics:
 */
export function normalizeTranslitPunctuation(rawTranslit: string, verseNum: number = 1): string {
  if (!rawTranslit) return '';

  const lines = rawTranslit
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return '';

  const cleanLineEnding = (line: string): string => {
    return line.replace(/[\s|।॥0-9\-—]+$/, '').trim();
  };

  if (lines.length === 2) {
    const firstHalf = cleanLineEnding(lines[0]);
    const secondHalf = cleanLineEnding(lines[1]);
    return `${firstHalf} |\n${secondHalf} || ${verseNum || 1} ||`;
  }

  if (lines.length === 3) {
    const introRaw = lines[0].replace(/[\s|]+$/, '').trim();
    const isSpeaker = /(?:uvāca|ūcuḥ|—|:)/i.test(lines[0]);
    const intro = isSpeaker
      ? introRaw.endsWith('—') ? introRaw : `${introRaw} —`
      : `${introRaw} |`;

    const firstHalf = cleanLineEnding(lines[1]);
    const secondHalf = cleanLineEnding(lines[2]);
    return `${intro}\n${firstHalf} |\n${secondHalf} || ${verseNum || 1} ||`;
  }

  if (lines.length === 1) {
    const half = cleanLineEnding(lines[0]);
    return `${half} || ${verseNum || 1} ||`;
  }

  const introLines = lines.slice(0, lines.length - 2);
  const firstHalf = cleanLineEnding(lines[lines.length - 2]);
  const secondHalf = cleanLineEnding(lines[lines.length - 1]);

  return [
    ...introLines,
    `${firstHalf} |`,
    `${secondHalf} || ${verseNum || 1} ||`
  ].join('\n');
}

export { splitSpeakerLine } from './versePresentation.mjs';
