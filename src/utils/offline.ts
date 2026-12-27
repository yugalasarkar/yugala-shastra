import { chapterIllustration } from '../data/artwork';
import type { LibraryLocation } from "./readingLocation";
import { isKalisantaranaYajurvedaSection, isRgvedaSamhitaSection, libraryPath } from "./readingLocation";
export interface OfflineChapter {
  path: string;
  title: string;
  bytes: number;
  savedAt: string;
  resources: string[];
}
const cacheName = "yugala-chapters-v1";
const indexPath = "/__offline_chapters__";
export async function offlineChapters(): Promise<OfflineChapter[]> {
  const cache = await caches.open(cacheName);
  const response = await cache.match(indexPath);
  return response ? response.json() : [];
}
export function chapterResources(l: LibraryLocation) {
  const path = libraryPath({ ...l, verse: undefined });
  const image = chapterIllustration(l);
  const art = image?.src.startsWith('/chapter-art/') ? [image.src] : [];
  if (l.bookId === "mahabharata" || l.bookId === "ramayana" || l.bookId === "harivamsa-purana" || l.bookId === "srimad-bhagavatam" || l.bookId === "devi-bhagavatam" || l.bookId === "shiva-purana" || l.bookId === "linga-purana" || l.bookId === "markandeya-purana" || l.bookId === "agni-purana" || l.bookId === "skanda-purana" || l.bookId === "brahmavaivarta-purana" || l.bookId === "narada-purana" || l.bookId === "garga-samhita" || l.bookId === "brahma-samhita" || l.bookId === "gita-govinda" || l.bookId === "lalita-madhava" || l.bookId === "madhava-mahotsava" || l.bookId === "padma-purana" || l.bookId === "visnu-purana" || l.bookId === "vishnudharma" || l.bookId === "brahma-purana" || l.bookId === "matsya-purana" || l.bookId === "brahmanda-purana" || l.bookId === "vayu-purana" || l.bookId === "ananga-manjari-samputika" || l.bookId === "caitanya-caritamrta" || l.bookId === "kalisantaranopanisad" || l.bookId === "katha-up" || isKalisantaranaYajurvedaSection(l.bookId, l.khandaId) || isRgvedaSamhitaSection(l.bookId, l.khandaId)) {
    const folder =
      l.bookId === "mahabharata"
        ? "mahabharata/parva_"
        : l.bookId === "ramayana"
        ? "ramayana/khanda_"
        : l.bookId === "harivamsa-purana"
        ? "mahabharata/harivamsha_"
        : l.bookId === "brahmavaivarta-purana"
        ? "brahmavaivarta/khanda_"
        : l.bookId === "narada-purana"
        ? "naradapurana/khanda_"
        : l.bookId === "garga-samhita"
        ? "garga/khanda_"
        : l.bookId === "brahma-samhita"
        ? "brahma_samhita/khanda_"
        : l.bookId === "gita-govinda"
        ? "gita_govinda/khanda_"
        : l.bookId === "lalita-madhava"
        ? "lalita_madhava/khanda_"
        : l.bookId === "madhava-mahotsava"
        ? "madhava_mahotsava/khanda_"
        : l.bookId === "padma-purana"
        ? "padma/khanda_"
        : l.bookId === "visnu-purana"
        ? "vishnupurana/khanda_"
        : l.bookId === "vishnudharma"
        ? "vishnudharma/khanda_"
        : l.bookId === "brahma-purana"
        ? "brahma_purana/khanda_"
        : l.bookId === "matsya-purana"
        ? "matsya_purana/khanda_"
        : l.bookId === "brahmanda-purana"
        ? "brahmanda_purana/khanda_"
        : l.bookId === "devi-bhagavatam"
        ? "devi_bhagavatam/khanda_"
        : l.bookId === "shiva-purana"
        ? "shiva_purana/khanda_"
        : l.bookId === "linga-purana"
        ? "linga_purana/khanda_"
        : l.bookId === "markandeya-purana"
        ? "markandeya_purana/khanda_"
        : l.bookId === "agni-purana"
        ? "agni_purana/khanda_"
        : l.bookId === "skanda-purana"
        ? "skanda_purana/khanda_"
        : l.bookId === "vayu-purana"
        ? "vayu_purana/khanda_"
        : l.bookId === "ananga-manjari-samputika"
        ? "ananga_manjari/khanda_"
        : l.bookId === "caitanya-caritamrta"
        ? "caitanya_caritamrta/khanda_"
        : (l.bookId === "rgveda" || l.bookId === "rgveda-sakala")
        ? "rgveda/khanda_"
        : l.bookId === "katha-up"
        ? "katha/khanda_"
        : (l.bookId === "kalisantaranopanisad" || l.bookId === "yajurveda")
        ? "kalisantaranopanisad/khanda_"
        : "bhagavatam/skandha_";
    const sectionNum = l.bookId === "yajurveda" ? 1 : l.khandaId;
    return [
      path,
      ...art,
      `/data/${folder}${sectionNum}/adhyaya_${l.chapter}.json`,
      `/data/${folder}${sectionNum}_summary.json`,
    ];
  }
  return [path, ...art];
}
export async function chapterDownload(l: LibraryLocation) {
  const resources = chapterResources(l);
  const responses = await Promise.all(
    resources.map(async (path) => {
      const r = await fetch(path, { cache: "reload" });
      if (!r.ok) throw new Error("The chapter could not be downloaded.");
      return { path, body: await r.blob(), headers: r.headers };
    }),
  );
  const shell = await fetch("/offline-shell.json").then((r) => r.json());
  return {
    responses,
    bytes: responses.reduce((sum, r) => sum + r.body.size, 0),
    shellBytes: shell.bytes as number,
  };
}
export async function saveOfflineChapter(
  l: LibraryLocation,
  title: string,
  download: Awaited<ReturnType<typeof chapterDownload>>,
) {
  await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
  await Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error("Reader installation timed out.")),
        45000,
      ),
    ),
  ]);
  const update = async () => {
    const path = libraryPath({ ...l, verse: undefined });
    const cache = await caches.open(cacheName);
    // Write the index only after every chapter response has been committed.
    for (const r of download.responses)
      await cache.put(r.path, new Response(r.body, { headers: r.headers }));
    const records = (await offlineChapters()).filter((r) => r.path !== path);
    const record = {
      path,
      title,
      bytes: download.bytes,
      savedAt: new Date().toISOString(),
      resources: download.responses.map((r) => r.path),
    };
    records.push(record);
    await cache.put(
      indexPath,
      new Response(JSON.stringify(records), {
        headers: { "Content-Type": "application/json" },
      }),
    );
    return records;
  };
  return navigator.locks
    ? navigator.locks.request("yugala-offline-index", update)
    : update();
}
export async function removeOfflineChapter(path: string) {
  const update = async () => {
    const cache = await caches.open(cacheName);
    const records = await offlineChapters();
    const remaining = records.filter((r) => r.path !== path);
    const record = records.find((r) => r.path === path);
    for (const resource of record?.resources ?? [])
      if (!remaining.some((r) => r.resources.includes(resource)))
        await cache.delete(resource);
    await cache.put(
      indexPath,
      new Response(JSON.stringify(remaining), {
        headers: { "Content-Type": "application/json" },
      }),
    );
    return remaining;
  };
  return navigator.locks
    ? navigator.locks.request("yugala-offline-index", update)
    : update();
}
