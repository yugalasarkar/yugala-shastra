import { writeFileSync } from "node:fs";
import {
  CANON_GRANTHAS,
  HARIVAMSHA,
  getVersesForAdhyaya,
} from "../src/data/shastraData";
import { manjariWork } from "../src/data/manjariWorks";
import dhara from "../src/data/radha-dhara/book.json";
import { dharaId, libraryPath } from "../src/utils/readingLocation";
import { referenceBookName } from "../src/utils/verseReference";
const rows: object[] = [];
for (const book of [...Object.values(CANON_GRANTHAS).flat(), HARIVAMSHA]) {
  const name = referenceBookName(book);
  rows.push({
    url: "https://book.yugala.org" + libraryPath({ bookId: book.id }),
    title: name,
    text: book.title + " " + book.desc,
    kind: "book",
    book: name,
  });
  if (book.id === dharaId) {
    rows.push({
      url: "https://book.yugala.org" + libraryPath({ bookId: book.id, khandaId: dhara.section.id }),
      title: dhara.section.name + " · " + name,
      text: dhara.section.title + " · " + dhara.shlokasPerSection.toLocaleString('en-US') + " ślokas per Mallikā Dālā",
      kind: "book",
      book: name,
    });
    continue;
  }
  if (manjariWork(book.id) || ["bhagavad-gita", "mahabharata", "ramayana", "srimad-bhagavatam", "devi-bhagavatam", "shiva-purana", "linga-purana", "markandeya-purana", "agni-purana", "brahmavaivarta-purana", "narada-purana", "garga-samhita", "brahma-samhita", "gita-govinda", "lalita-madhava", "madhava-mahotsava", "meera-sudha-sindhu", "meera-brihat-padavali-1", "meera-brihat-padavali-2", "padma-purana", "visnu-purana", "vishnudharma", "brahma-purana", "matsya-purana", "brahmanda-purana", "naradiya-samhita", "vayu-purana", "lakshmi-tantram", "ananga-manjari-samputika", "caitanya-caritamrta", "kalisantaranopanisad", "katha-up", "isavasya-up"].includes(book.id))
    continue;
  // These collections currently expose selected verses. Index their entry chapter once.
  const part = book.khandas[0];
  if (!part) continue;
  const chapter = (part.startAdhyayaOffset ?? 0) + 1;
  const verses = await getVersesForAdhyaya(book.id, part.id, chapter);
  verses.forEach((v) =>
    rows.push({
      url:
        "https://book.yugala.org" +
        libraryPath({
          bookId: book.id,
          khandaId: part.id,
          chapter,
          verse: String(v.num),
        }),
      title: name + " " + part.id + "." + chapter + "." + v.num,
      text: v.shloka + "\n" + (v.transliteration ?? ""),
      kind: "verse",
      book: name,
    }),
  );
}
writeFileSync("public/library-catalog.json", JSON.stringify(rows));
