// Legacy visual-order spellings in the edition. Apply only these observed clusters.
export function devanagariDisplay(text) {
  return text.replaceAll('श्िच', 'श्चि').replaceAll('क्ित', 'क्ति')
    .replaceAll('श्िव', 'श्वि').replaceAll('त्ित्र', 'त्त्रि');
}

// The reader prints the verse reference separately. Only a terminal reference is redundant.
export function normalizeShastricPunctuation(text) {
  return devanagariDisplay(text).trim()
    .replace(/[।॥|]+\s*[\d०-९]+(?:[.।\-–][\d०-९]+)*\s*[।॥|]+\s*$/u, '॥')
    .replace(/।।/g, '॥')
    .replace(/([।॥])\s*(?=[^\s।॥\d०-९])/gu, '$1\n')
    .replace(/\n[ \t]*\n+/g, '\n');
}

/** Separate a source's speaker heading from the spoken verse for display. */
export function splitSpeakerLine(text, transliteration) {
  const heading = /^\s*[\p{Script=Devanagari}\p{Mark}\u200c\u200d \t]{1,72}?(?:उवाच|[ुो]वाच|ऊचुः|ूचुः)(?:[ \t]*[।॥:—–]+)?/u.exec(text)?.[0];
  if (!heading) return;

  const remainder = text.slice(heading.length);
  const gap = /^\s*/.exec(remainder)?.[0] ?? '';
  const verse = remainder.slice(gap.length);
  if (!verse) return;

  const firstIastLine = transliteration?.trim().split('\n', 1)[0] ?? '';
  const iastHasSpeaker = /(?:uvāch?a|ūch?uḥ)[\s।॥:—–.|]*$/iu.test(firstIastLine);
  if (!gap.includes('\n') && !iastHasSpeaker) return;

  return { heading, gap, verse };
}
