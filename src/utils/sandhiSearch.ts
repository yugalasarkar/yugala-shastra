import { searchKey } from './search';

const ASCII_FUSION: Record<string, string[]> = {
  u: ['o'],
  i: ['e'],
  e: ['ai'],
  a: ["'a"],
};

const DEVA_FUSION: Record<string, string[]> = {
  'अ': ['ा', 'ऽ'],
  'आ': ['ा'],
  'इ': ['े', 'ी', '्य'],
  'ई': ['े', 'ी'],
  'उ': ['ो', 'ू', '्व'],
  'ऊ': ['ो', 'ू'],
  'ऋ': ['र्'],
  'ए': ['ै'],
  'ऐ': ['ै'],
  'ओ': ['ौ'],
};

const DEVA_A_JOIN: Record<string, string> = {
  'अ': 'ा', 'आ': 'ा', 'इ': 'े', 'ई': 'े', 'उ': 'ो', 'ऊ': 'ो', 'ऋ': 'र्', 'ए': 'ै', 'ऐ': 'ै', 'ओ': 'ौ',
};
const DEVA_MATRAS = new Set('ािीुूृॄॢेैोौ्');

/**
 * Generate Sandhi-joined and vowel-fused query variants for client-side single-book search.
 */
export function sandhiQueryVariants(rawQuery: string): string[] {
  const base = searchKey(rawQuery);
  if (!base) return [];
  const out = new Set<string>([base]);
  const words = base.split(' ').filter(Boolean);
  const rawWords = rawQuery.trim().split(/\s+/).filter(Boolean);

  if (words.length === 1) {
    const w = words[0];
    // Initial-vowel fusion stems (e.g. udakam -> odakam, isa -> esa)
    if (w.length >= 3 && ASCII_FUSION[w[0]]) {
      for (const rep of ASCII_FUSION[w[0]]) {
        out.add(rep + w.slice(1));
      }
    }
    const rw = rawWords[0];
    if (rw && rw.length >= 3 && DEVA_FUSION[rw[0]]) {
      const rest = rw.slice(1).replace(/[ःं]$/, '');
      if (rest.length >= 2) {
        for (const rep of DEVA_FUSION[rw[0]]) {
          out.add(searchKey(rep + rest));
        }
      }
    }
    // Reverse Avagraha split (so'manyata -> sah amanyata / so amanyata)
    if (w.includes("'")) {
      out.add(w.replace(/'/g, ' a'));
      out.add(w.replace(/o'/g, 'ah a'));
    }
  } else if (words.length === 2) {
    const [w1, w2] = words;
    // Basic Latin vowel sandhi joins
    if (/[aā]$/.test(w1)) {
      const stem = w1.slice(0, -1);
      if (/^[a]/.test(w2)) out.add(stem + 'a' + w2.slice(1));
      if (/^[i]/.test(w2)) out.add(stem + 'e' + w2.slice(1));
      if (/^[u]/.test(w2)) out.add(stem + 'o' + w2.slice(1));
      if (/^[e]/.test(w2)) out.add(stem + 'ai' + w2.slice(1));
      if (/^[o]/.test(w2)) out.add(stem + 'au' + w2.slice(1));
    }
    if (w1.endsWith('t') && /^[aeiou]/.test(w2)) {
      out.add(w1.slice(0, -1) + 'd' + w2);
    }
    // Devanagari pair joins
    const [r1, r2] = rawWords;
    if (r1 && r2 && DEVA_A_JOIN[r2[0]]) {
      const last = r1[r1.length - 1];
      if (!DEVA_MATRAS.has(last) && last !== 'ः') {
        out.add(searchKey(r1 + DEVA_A_JOIN[r2[0]] + r2.slice(1)));
      } else if (last === 'ा') {
        out.add(searchKey(r1.slice(0, -1) + DEVA_A_JOIN[r2[0]] + r2.slice(1)));
      }
    }
    if (r1?.endsWith('ः') && r2?.startsWith('अ')) {
      out.add(searchKey(r1.slice(0, -1) + 'ोऽ' + r2.slice(1)));
    }
  }

  return [...out].filter((v) => v.length >= 2);
}
