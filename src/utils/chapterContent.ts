import {
  CANON_GRANTHAS,
  HARIVAMSHA,
  getVersesForAdhyaya,
} from "../data/shastraData";
import { isKalisantaranaYajurvedaSection, isRgvedaSamhitaSection, type LibraryLocation } from "./readingLocation";
import type { VerseReference } from "./savedVerses";
import type { Verse } from "../types";

export const libraryBooks = [
  ...Object.values(CANON_GRANTHAS).flat(),
  HARIVAMSHA,
];
export async function chapterVerses(
  location: LibraryLocation,
  signal?: AbortSignal,
): Promise<Verse[]> {
  const { bookId, khandaId = 1, chapter = 1 } = location;
  if (bookId !== "mahabharata" && bookId !== "ramayana" && bookId !== "harivamsa-purana" && bookId !== "srimad-bhagavatam" && bookId !== "devi-bhagavatam" && bookId !== "shiva-purana" && bookId !== "linga-purana" && bookId !== "markandeya-purana" && bookId !== "agni-purana" && bookId !== "skanda-purana" && bookId !== "brahmavaivarta-purana" && bookId !== "narada-purana" && bookId !== "garga-samhita" && bookId !== "brahma-samhita" && bookId !== "gita-govinda" && bookId !== "lalita-madhava" && bookId !== "madhava-mahotsava" && bookId !== "meera-sudha-sindhu" && bookId !== "meera-brihat-padavali-1" && bookId !== "meera-brihat-padavali-2" && bookId !== "padma-purana" && bookId !== "visnu-purana" && bookId !== "vishnudharma" && bookId !== "brahma-purana" && bookId !== "matsya-purana" && bookId !== "brahmanda-purana" && bookId !== "vayu-purana" && bookId !== "ananga-manjari-samputika" && bookId !== "caitanya-caritamrta" && bookId !== "kalisantaranopanisad" && bookId !== "katha-up" && !isKalisantaranaYajurvedaSection(bookId, khandaId) && !isRgvedaSamhitaSection(bookId, khandaId))
    return getVersesForAdhyaya(bookId, khandaId, chapter);
  const folder =
    bookId === "mahabharata"
      ? `mahabharata/parva_${khandaId}`
      : bookId === "ramayana"
      ? `ramayana/khanda_${khandaId}`
      : bookId === "harivamsa-purana"
      ? `mahabharata/harivamsha_${khandaId}`
      : bookId === "brahmavaivarta-purana"
      ? `brahmavaivarta/khanda_${khandaId}`
      : bookId === "narada-purana"
      ? `naradapurana/khanda_${khandaId}`
      : bookId === "garga-samhita"
      ? `garga/khanda_${khandaId}`
      : bookId === "brahma-samhita"
      ? `brahma_samhita/khanda_1`
      : bookId === "gita-govinda"
      ? `gita_govinda/khanda_1`
      : bookId === "lalita-madhava"
      ? `lalita_madhava/khanda_1`
      : bookId === "madhava-mahotsava"
      ? `madhava_mahotsava/khanda_1`
      : bookId === "meera-sudha-sindhu"
      ? `meera_sudha_sindhu/khanda_1`
      : bookId === "meera-brihat-padavali-1"
      ? `meera_brihat_padavali_1/khanda_1`
      : bookId === "meera-brihat-padavali-2"
      ? `meera_brihat_padavali_2/khanda_1`
      : bookId === "padma-purana"
      ? `padma/khanda_${khandaId}`
      : bookId === "visnu-purana"
      ? `vishnupurana/khanda_${khandaId}`
      : bookId === "vishnudharma"
      ? `vishnudharma/khanda_${khandaId}`
      : bookId === "brahma-purana"
      ? `brahma_purana/khanda_${khandaId}`
      : bookId === "matsya-purana"
      ? `matsya_purana/khanda_${khandaId}`
      : bookId === "brahmanda-purana"
      ? `brahmanda_purana/khanda_${khandaId}`
      : bookId === "devi-bhagavatam"
      ? `devi_bhagavatam/khanda_${khandaId}`
      : bookId === "shiva-purana"
      ? `shiva_purana/khanda_${khandaId}`
      : bookId === "linga-purana"
      ? `linga_purana/khanda_${khandaId}`
      : bookId === "markandeya-purana"
      ? `markandeya_purana/khanda_${khandaId}`
      : bookId === "agni-purana"
      ? `agni_purana/khanda_${khandaId}`
      : bookId === "skanda-purana"
      ? `skanda_purana/khanda_${khandaId}`
      : bookId === "vayu-purana"
      ? `vayu_purana/khanda_${khandaId}`
      : bookId === "ananga-manjari-samputika"
      ? `ananga_manjari/khanda_${khandaId}`
      : bookId === "caitanya-caritamrta"
      ? `caitanya_caritamrta/khanda_${khandaId}`
      : (bookId === "rgveda" || bookId === "rgveda-sakala")
      ? `rgveda/khanda_1`
      : bookId === "katha-up"
      ? `katha/khanda_${khandaId}`
      : (bookId === "kalisantaranopanisad" || bookId === "yajurveda")
      ? `kalisantaranopanisad/khanda_1`
      : `bhagavatam/skandha_${khandaId}`;
  const response = await fetch(`/data/${folder}/adhyaya_${chapter}.json`, {
    signal,
  });
  if (!response.ok) throw new Error("Chapter unavailable.");
  const data = await response.json();
  return (data.verses ?? []).map(
    (row: Record<string, unknown>, index: number) => ({
      num: row.verse_number ?? row.verse ?? index + 1,
      label: typeof row.label === "string" ? row.label : undefined,
      shloka: row.sanskrit ?? row.text ?? "",
      bengali: typeof row.bengali === "string" ? row.bengali : undefined,
      transliteration: row.transliteration,
      anvaya: "",
    }),
  );
}
export async function loadVerse(
  location: LibraryLocation,
  signal?: AbortSignal,
): Promise<VerseReference> {
  const book = libraryBooks.find((b) => b.id === location.bookId);
  const section = book?.khandas.find((p) => p.id === location.khandaId);
  if (!book || !section || !location.chapter || !location.verse)
    throw new Error("Enter a full verse reference.");
  const rows = await chapterVerses(location, signal);
  const occurrences = new Map<string, number>();
  const verse = rows.find((row, index) => {
    const label = String(row.num ?? index + 1);
    const count = (occurrences.get(label) ?? 0) + 1;
    occurrences.set(label, count);
    return (count > 1 ? label + "~" + count : label) === String(location.verse);
  });
  if (!verse?.shloka) throw new Error("This verse has no published text.");
  return {
    ...location,
    khandaId: section.id,
    chapter: location.chapter,
    verse: String(location.verse),
    verseLabel: verse.label ?? String(verse.num),
    granthaTitle: book.title,
    khandaName: section.name,
    adhyayaTitle: "Chapter " + location.chapter,
    shloka: verse.shloka,
    transliteration: verse.transliteration,
  };
}
