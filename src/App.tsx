import { useState, useMemo, useEffect, useCallback, lazy, Suspense } from 'react';
import { ViewLevel, CanonTierId, Grantha, Khanda, Adhyaya, Verse } from './types';
import { 
  CANON_TIERS, 
  SAMPLE_PADMA_DATA, 
  SAMPLE_GITA_DATA, 
  CANON_GRANTHAS,
  HARIVAMSHA, 
  getAdhyayasForKhanda, 
  getVersesForAdhyaya,
  hasSectionChapter,
} from './data/shastraData';
import { BookOpenCheck, Newspaper, Search, WifiOff } from 'lucide-react';
import { LibraryEntrance } from './components/LibraryEntrance';
import { Header } from './components/Header';
import { GranthaView } from './components/GranthaView';
import { KhandaView } from './components/KhandaView';
import { ReaderView } from './components/ReaderView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { toggleDrone } from './utils/audioDrone';
import { followLink, harivamshaId, harivamshaIndexPath, isKalisantaranaYajurvedaSection, isRgvedaSamhitaSection, dharaId, meeraId, bp1Id, bp2Id, isMirabaiCollection, libraryOrigin, libraryPath, readLibraryHash, readLibraryPath } from './utils/readingLocation';
import type { LibraryLocation, ReadingPosition } from './utils/readingLocation';
import { preservesSource } from './data/manjariWorks';
import { fullTextBooks as indexedBooks, searchableBooks } from './utils/search';
import { readTheme, themeKey } from './utils/readingTheme';
import { savedVersesKey, readSavedVerses } from './utils/savedVerses';
import type { SavedVerse, VerseReference } from './utils/savedVerses';
import { NoteDialog, SavedVersesDialog } from './components/SavedVerses';
import { devanagariDisplay } from './utils/versePresentation.mjs';
import { FeedbackDialog } from './components/FeedbackDialog';
import { VerseLookup } from './components/VerseLookup';
import { readNotebooks, notebooksKey } from './utils/notebooks';
import { GlobalSearch } from './components/GlobalSearch';
import { RadhaIndex } from './components/RadhaIndex';
import { StudyDesk } from './components/StudyDesk';
import { OfflineLibrary } from './components/OfflineLibrary';
import { LibraryUpdates } from './components/LibraryUpdates';
import { DailyShloka } from './components/DailyShloka';
import { StotramView } from './components/StotramView';
import './stotram-library.css';
const VerseCardModal = lazy(async () => {
  const module = await import('./components/VerseCardModal');
  return { default: module.VerseCardModal };
});

const books = [...Object.values(CANON_GRANTHAS).flat(), HARIVAMSHA];

const sectionStart = (khanda: Khanda) => (khanda.startAdhyayaOffset ?? 0) + 1;

function gitaHistoryState(location: LibraryLocation) {
  return location.bookId === 'bhagavad-gita' && location.chapter
    ? { gitaSection: location.khandaId ?? 1 } : null;
}

export default function App() {
  const [theme, setTheme] = useState(readTheme);
  const [notebooks, setNotebooks] = useState(readNotebooks);
  const [workspace, setWorkspace] = useState<'search' | 'study' | 'offline' | 'updates' | 'radha'>();
  const [stotramRoute, setStotramRoute] = useState<{ active: boolean; slug?: string; group?: string }>(() => {
    if (typeof window === 'undefined') return { active: false };
    const p = window.location.pathname.replace(/\/+$/, '');
    if (p === '/stotram' || p.startsWith('/stotram/')) {
      const slug = p.slice('/stotram'.length).replace(/^\/+/, '') || undefined;
      const group = new URLSearchParams(window.location.search).get('group') || undefined;
      return { active: true, slug, group };
    }
    return { active: false };
  });
  const syncStotramFromUrl = useCallback(() => {
    const p = window.location.pathname.replace(/\/+$/, '');
    if (p === '/stotram' || p.startsWith('/stotram/')) {
      const slug = p.slice('/stotram'.length).replace(/^\/+/, '') || undefined;
      const group = new URLSearchParams(window.location.search).get('group') || undefined;
      setStotramRoute({ active: true, slug, group });
      return true;
    }
    setStotramRoute({ active: false });
    return false;
  }, []);
  const openStotram = useCallback((path = '/stotram') => {
    setWorkspace(undefined);
    window.history.pushState(null, '', path);
    syncStotramFromUrl();
    window.scrollTo({ top: 0 });
  }, [syncStotramFromUrl]);
  const [studyVerse, setStudyVerse] = useState<VerseReference>();
  useEffect(() => {
    try { localStorage.setItem(notebooksKey, JSON.stringify(notebooks)); }
    catch { setStorageWarning(true); }
  }, [notebooks]);
  useEffect(() => {
    if (new URLSearchParams(location.search).has('q')) setWorkspace('search');
    if (location.pathname.replace(/\/$/, '') === '/radha-index') {
      setWorkspace('radha');
      document.title = 'Śrī Rādhā Rānī · Verified Citation Index | Yugala Shastra';
    }
    const onPop = () => {
      if (syncStotramFromUrl()) return;
      if (location.pathname.replace(/\/$/, '') === '/radha-index') setWorkspace('radha');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [syncStotramFromUrl]);
  const [savedVerses, setSavedVerses] = useState(readSavedVerses);
  const [savedOpen, setSavedOpen] = useState(false);
  const [report, setReport] = useState<VerseReference>();
  const [activeNote, setActiveNote] = useState<VerseReference>();
  const [activeCard, setActiveCard] = useState<VerseReference>();
  const [storageWarning, setStorageWarning] = useState(false);
  const [droneUnavailable, setDroneUnavailable] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(themeKey, theme); } catch { /* Keep the current theme visible. */ }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(savedVersesKey, JSON.stringify(savedVerses));
    } catch {
      setStorageWarning(true);
    }
  }, [savedVerses]);

  function updateSavedVerse(verse: VerseReference, changes: Partial<Pick<SavedVerse, 'starred' | 'note'>>) {
    const key = libraryPath(verse);
    const updatedAt = new Date().toISOString();
    setSavedVerses((records) => {
      const updated = { ...records };
      const previous = records[key] ?? { starred: false, note: '' };
      const next = { ...previous, ...verse, shloka: preservesSource(verse.bookId) ? verse.shloka : devanagariDisplay(verse.shloka), ...changes, updatedAt };
      if (next.starred || next.note || notebooks.some(n => n.paths.includes(key))) updated[key] = next;
      else delete updated[key];
      return updated;
    });
  }

  function toggleBookmark(verse: VerseReference) {
    updateSavedVerse(verse, { starred: !savedVerses[libraryPath(verse)]?.starred });
  }

  const [activeTier, setActiveTier] = useState<CanonTierId>('itihasa');
  const [viewLevel, setViewLevel] = useState<ViewLevel>('grantha'); // 'grantha' | 'khanda' | 'reader'
  
  // Selected Grantha (default to Bhagavad Gita as featured attested text)
  const initialGrantha = SAMPLE_GITA_DATA || SAMPLE_PADMA_DATA;
  const [selectedGrantha, setSelectedGrantha] = useState<Grantha>(initialGrantha);
  
  // Selected Khanda (default to first Khanda of Gita)
  const [selectedKhanda, setSelectedKhanda] = useState<Khanda>(
    (initialGrantha.khandas && initialGrantha.khandas[0]) || SAMPLE_PADMA_DATA.khandas[3]
  );
  
  // Selected Chapter (default Adhyāya 1)
  const [selectedAdhyaya, setSelectedAdhyaya] = useState<number>(1);
  const [targetVerse, setTargetVerse] = useState<string>();
  const [readingVisit, setReadingVisit] = useState(0);

  // Tanpura meditative chanting drone
  const [isDronePlaying, setIsDronePlaying] = useState<boolean>(false);
  const [readingPositions, setReadingPositions] = useState<Record<string, ReadingPosition>>(() => {
    try {
      return JSON.parse(localStorage.getItem('yugala-reading-positions') || '{}') || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('yugala-reading-positions', JSON.stringify(readingPositions));
    } catch {
      // Reading remains available when browser storage is disabled.
    }
  }, [readingPositions]);

  // Available granthas in active tier
  const currentTierGranthas = useMemo(() => {
    return CANON_GRANTHAS[activeTier] || [SAMPLE_PADMA_DATA];
  }, [activeTier]);

  const activeTierInfo = useMemo(() => {
    return CANON_TIERS.find((t) => t.id === activeTier);
  }, [activeTier]);

  // Dynamic adhyayas & verses
  const [loadedAdhyayas, setLoadedAdhyayas] = useState<Adhyaya[]>([]);
  const [loadedChapter, setLoadedChapter] = useState<{ key: string; verses: Verse[] }>();
  const chapterKey = `${selectedGrantha.id}/${selectedKhanda.id}/${selectedAdhyaya}`;
  const isLoadingVerses = loadedChapter?.key !== chapterKey;
  const loadedVerses = isLoadingVerses ? undefined : loadedChapter?.verses;

  // Load Adhyāyas for current Khanda
  useEffect(() => {
    if (!selectedKhanda) {
      setLoadedAdhyayas([]);
      return;
    }

    let current = true;
    setLoadedAdhyayas([]);
    if (selectedGrantha?.id === 'mahabharata' || selectedGrantha?.id === harivamshaId) {
      const parvaId = selectedKhanda.id || 1;
      const prefix = selectedGrantha.id === harivamshaId ? 'harivamsha_' : 'parva_';
      fetch(`/data/mahabharata/${prefix}${parvaId}_summary.json`)
        .then((res) => {
          if (!res.ok) throw new Error('Summary fetch failed');
          return res.json();
        })
        .then((data) => {
          if (!current) return;
          if (data && Array.isArray(data.chapters) && data.chapters.length > 0) {
            setLoadedAdhyayas(
              data.chapters.map((ch: any) => ({
                id: ch.id,
                title: ch.title === 'अध्यायः 00' ? `अध्यायः ${ch.id}` : ch.title || `अध्यायः ${ch.id}`,
                englishTitle: ch.englishTitle || '',
                verseCount: ch.verseCount || 0,
                summary: ch.summary || `${ch.verseCount || 0} श्लोकाः`,
                sanskritTitle: ch.title === 'अध्यायः 00' ? `अध्यायः ${ch.id}` : ch.title
              }))
            );
          } else {
            setLoadedAdhyayas(getAdhyayasForKhanda(selectedKhanda, selectedGrantha?.id));
          }
        })
        .catch(() => {
          if (!current) return;
          setLoadedAdhyayas(getAdhyayasForKhanda(selectedKhanda, selectedGrantha?.id));
        });
    } else if (selectedGrantha?.id === 'srimad-bhagavatam' || selectedGrantha?.id === 'devi-bhagavatam' || selectedGrantha?.id === 'shiva-purana' || selectedGrantha?.id === 'linga-purana' || selectedGrantha?.id === 'markandeya-purana' || selectedGrantha?.id === 'agni-purana' || selectedGrantha?.id === 'skanda-purana' || selectedGrantha?.id === 'ramayana' || selectedGrantha?.id === 'brahmavaivarta-purana' || selectedGrantha?.id === 'narada-purana' || selectedGrantha?.id === 'garga-samhita' || selectedGrantha?.id === 'brahma-samhita' || selectedGrantha?.id === 'gita-govinda' || selectedGrantha?.id === 'lalita-madhava' || selectedGrantha?.id === 'madhava-mahotsava' || isMirabaiCollection(selectedGrantha?.id) || selectedGrantha?.id === 'padma-purana' || selectedGrantha?.id === 'visnu-purana' || selectedGrantha?.id === 'vishnudharma' || selectedGrantha?.id === 'brahma-purana' || selectedGrantha?.id === 'matsya-purana' || selectedGrantha?.id === 'brahmanda-purana' || selectedGrantha?.id === 'vayu-purana' || selectedGrantha?.id === 'ananga-manjari-samputika' || selectedGrantha?.id === 'caitanya-caritamrta' || selectedGrantha?.id === 'kalisantaranopanisad' || selectedGrantha?.id === 'isavasya-up' || selectedGrantha?.id === 'katha-up' || selectedGrantha?.id === 'upadesamrta' || isKalisantaranaYajurvedaSection(selectedGrantha?.id, selectedKhanda.id) || isRgvedaSamhitaSection(selectedGrantha?.id, selectedKhanda.id)) {
      const partId = selectedKhanda.id || 1;
      const summaryUrl = selectedGrantha.id === 'srimad-bhagavatam'
        ? `/data/bhagavatam/skandha_${partId}_summary.json`
        : selectedGrantha.id === 'ramayana'
        ? `/data/ramayana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'brahmavaivarta-purana'
        ? `/data/brahmavaivarta/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'narada-purana'
        ? `/data/naradapurana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'garga-samhita'
        ? `/data/garga/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'brahma-samhita'
        ? `/data/brahma_samhita/khanda_1_summary.json`
        : selectedGrantha.id === 'gita-govinda'
        ? `/data/gita_govinda/khanda_1_summary.json`
        : selectedGrantha.id === 'lalita-madhava'
        ? `/data/lalita_madhava/khanda_1_summary.json`
        : selectedGrantha.id === 'madhava-mahotsava'
        ? `/data/madhava_mahotsava/khanda_1_summary.json`
        : selectedGrantha.id === meeraId
        ? `/data/meera_sudha_sindhu/khanda_1_summary.json`
        : selectedGrantha.id === bp1Id
        ? `/data/meera_brihat_padavali_1/khanda_1_summary.json`
        : selectedGrantha.id === bp2Id
        ? `/data/meera_brihat_padavali_2/khanda_1_summary.json`
        : selectedGrantha.id === 'padma-purana'
        ? `/data/padma/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'visnu-purana'
        ? `/data/vishnupurana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'ananga-manjari-samputika'
        ? `/data/ananga_manjari/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'caitanya-caritamrta'
        ? `/data/caitanya_caritamrta/khanda_${partId}_summary.json`
        : (selectedGrantha.id === 'rgveda' || selectedGrantha.id === 'rgveda-sakala')
        ? `/data/rgveda/khanda_1_summary.json`
        : selectedGrantha.id === 'isavasya-up'
        ? `/data/isavasya/khanda_1_summary.json`
        : selectedGrantha.id === 'katha-up'
        ? `/data/katha/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'upadesamrta'
        ? `/data/upadesamrta/khanda_1_summary.json`
        : (selectedGrantha.id === 'kalisantaranopanisad' || selectedGrantha.id === 'yajurveda')
        ? `/data/kalisantaranopanisad/khanda_1_summary.json`
        : selectedGrantha.id === 'brahma-purana'
        ? `/data/brahma_purana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'matsya-purana'
        ? `/data/matsya_purana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'brahmanda-purana'
        ? `/data/brahmanda_purana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'devi-bhagavatam'
        ? `/data/devi_bhagavatam/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'shiva-purana'
        ? `/data/shiva_purana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'linga-purana'
        ? `/data/linga_purana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'markandeya-purana'
        ? `/data/markandeya_purana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'agni-purana'
        ? `/data/agni_purana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'skanda-purana'
        ? `/data/skanda_purana/khanda_${partId}_summary.json`
        : selectedGrantha.id === 'vayu-purana'
        ? `/data/vayu_purana/khanda_${partId}_summary.json`
        : `/data/vishnudharma/khanda_${partId}_summary.json`;
      fetch(summaryUrl)
        .then((res) => {
          if (!res.ok) throw new Error('Summary fetch failed');
          return res.json();
        })
        .then((data) => {
          if (!current) return;
          if (data && Array.isArray(data.adhyayas) && data.adhyayas.length > 0) {
            setLoadedAdhyayas(
              data.adhyayas.map((a: any) => ({
                id: a.adhyaya,
                title: a.title,
                englishTitle: a.titleIast,
                verseCount: a.totalVerses,
                summary: a.summary || `${a.titleIast} • ${a.totalVerses} श्लोकाः`,
                sanskritTitle: a.title,
                sourceHeading: a.sourceHeading,
                sourceClosing: a.sourceClosing,
              }))
            );
          } else {
            setLoadedAdhyayas(getAdhyayasForKhanda(selectedKhanda, selectedGrantha?.id));
          }
        })
        .catch(() => {
          if (!current) return;
          setLoadedAdhyayas(getAdhyayasForKhanda(selectedKhanda, selectedGrantha?.id));
        });
    } else {
      setLoadedAdhyayas(getAdhyayasForKhanda(selectedKhanda, selectedGrantha?.id));
    }
    return () => {
      current = false;
    };
  }, [selectedGrantha?.id, selectedKhanda]);

  useEffect(() => {
    if (viewLevel !== 'reader') return;
    let current = true;
    const book = selectedGrantha.id;
    const part = selectedKhanda.id;

    async function loadVerses(): Promise<Verse[]> {
      if (book !== 'mahabharata' && book !== 'ramayana' && book !== harivamshaId && book !== 'srimad-bhagavatam' && book !== 'devi-bhagavatam' && book !== 'shiva-purana' && book !== 'linga-purana' && book !== 'markandeya-purana' && book !== 'agni-purana' && book !== 'skanda-purana' && book !== 'brahmavaivarta-purana' && book !== 'narada-purana' && book !== 'garga-samhita' && book !== 'brahma-samhita' && book !== 'gita-govinda' && book !== 'lalita-madhava' && book !== 'madhava-mahotsava' && !isMirabaiCollection(book) && book !== 'padma-purana' && book !== 'visnu-purana' && book !== 'vishnudharma' && book !== 'brahma-purana' && book !== 'matsya-purana' && book !== 'brahmanda-purana' && book !== 'vayu-purana' && book !== 'ananga-manjari-samputika' && book !== 'caitanya-caritamrta' && book !== 'kalisantaranopanisad' && book !== 'isavasya-up' && book !== 'katha-up' && book !== 'upadesamrta' && !isKalisantaranaYajurvedaSection(book, part) && !isRgvedaSamhitaSection(book, part)) {
        return getVersesForAdhyaya(book, part, selectedAdhyaya);
      }

      const isMahabharata = book === 'mahabharata' || book === harivamshaId;
      const collection = book === 'mahabharata'
        ? `mahabharata/parva_${part}`
        : book === 'ramayana'
        ? `ramayana/khanda_${part}`
        : book === harivamshaId
        ? `mahabharata/harivamsha_${part}`
        : book === 'brahmavaivarta-purana'
        ? `brahmavaivarta/khanda_${part}`
        : book === 'narada-purana'
        ? `naradapurana/khanda_${part}`
        : book === 'garga-samhita'
        ? `garga/khanda_${part}`
        : book === 'brahma-samhita'
        ? `brahma_samhita/khanda_1`
        : book === 'gita-govinda'
        ? `gita_govinda/khanda_1`
        : book === 'lalita-madhava'
        ? `lalita_madhava/khanda_1`
        : book === 'madhava-mahotsava'
        ? `madhava_mahotsava/khanda_1`
        : book === meeraId
        ? `meera_sudha_sindhu/khanda_1`
        : book === bp1Id
        ? `meera_brihat_padavali_1/khanda_1`
        : book === bp2Id
        ? `meera_brihat_padavali_2/khanda_1`
        : book === 'padma-purana'
        ? `padma/khanda_${part}`
        : book === 'visnu-purana'
        ? `vishnupurana/khanda_${part}`
        : book === 'vishnudharma'
        ? `vishnudharma/khanda_${part}`
        : book === 'brahma-purana'
        ? `brahma_purana/khanda_${part}`
        : book === 'matsya-purana'
        ? `matsya_purana/khanda_${part}`
        : book === 'brahmanda-purana'
        ? `brahmanda_purana/khanda_${part}`
        : book === 'devi-bhagavatam'
        ? `devi_bhagavatam/khanda_${part}`
        : book === 'shiva-purana'
        ? `shiva_purana/khanda_${part}`
        : book === 'linga-purana'
        ? `linga_purana/khanda_${part}`
        : book === 'markandeya-purana'
        ? `markandeya_purana/khanda_${part}`
        : book === 'agni-purana'
        ? `agni_purana/khanda_${part}`
        : book === 'skanda-purana'
        ? `skanda_purana/khanda_${part}`
        : book === 'vayu-purana'
        ? `vayu_purana/khanda_${part}`
        : book === 'ananga-manjari-samputika'
        ? `ananga_manjari/khanda_${part}`
        : book === 'caitanya-caritamrta'
        ? `caitanya_caritamrta/khanda_${part}`
        : (book === 'rgveda' || book === 'rgveda-sakala')
        ? `rgveda/khanda_1`
        : book === 'isavasya-up'
        ? `isavasya/khanda_1`
        : book === 'katha-up'
        ? `katha/khanda_${part}`
        : book === 'upadesamrta'
        ? `upadesamrta/khanda_1`
        : (book === 'kalisantaranopanisad' || book === 'yajurveda')
        ? `kalisantaranopanisad/khanda_1`
        : `bhagavatam/skandha_${part}`;
      const response = await fetch(`/data/${collection}/adhyaya_${selectedAdhyaya}.json`);
      if (!response.ok) throw new Error(`Chapter fetch failed (${response.status})`);
      const data = await response.json();
      if (!Array.isArray(data.verses)) return [];
      return data.verses.map((verse: {
        verse_number?: number | string; verse?: number | string; label?: string; sanskrit?: string; text?: string; bengali?: string; transliteration?: string;
      }, index: number) => ({
        num: (isMahabharata ? verse.verse_number : verse.verse) ?? index + 1,
        label: verse.label,
        shloka: (isMahabharata ? verse.sanskrit : verse.text) ?? '',
        bengali: verse.bengali,
        transliteration: verse.transliteration,
        anvaya: '',
      }));
    }

    loadVerses().then((verses) => {
      if (current) setLoadedChapter({ key: chapterKey, verses });
    }).catch((error) => {
      if (!current) return;
      console.error('Error loading chapter:', error);
      setLoadedChapter({ key: chapterKey, verses: [] });
    });

    return () => { current = false; };
  }, [chapterKey, selectedGrantha.id, selectedKhanda.id, selectedAdhyaya, viewLevel]);

  const showLocation = useCallback((location: LibraryLocation) => {
    const book = books.find((item) => item.id === location.bookId);
    if (!book) return;
    const section = book.khandas.find((item) => item.id === location.khandaId);
    const chapter = location.chapter;
    const hasChapter = Boolean(section && chapter !== undefined && hasSectionChapter(book.id, section, chapter));

    setActiveTier(book.tierId);
    setSelectedGrantha(book);
    setSelectedKhanda(section || book.khandas[0]);
    setSelectedAdhyaya(hasChapter && chapter !== undefined ? chapter : section ? sectionStart(section) : 1);
    setTargetVerse(hasChapter && location.verse !== undefined ? String(location.verse) : undefined);
    setViewLevel(hasChapter ? 'reader' : section ? 'khanda' : 'grantha');
    setReadingVisit((visit) => visit + 1);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    function openFromUrl() {
      const { hash, pathname } = window.location;
      setWorkspace(pathname === '/updates' ? 'updates' : new URLSearchParams(window.location.search).has('q') ? 'search' : undefined);
      const legacy = readLibraryHash(hash);
      const namedHash = ['#gita', '#mahabharata', '#bhagavatam'].includes(hash)
        ? readLibraryPath('/' + hash.slice(1)) : undefined;
      const storedSection = window.history.state?.gitaSection;
      const parsed = readLibraryPath(pathname);
      const route = legacy ?? namedHash ?? (parsed?.bookId === 'bhagavad-gita' && parsed.chapter && typeof storedSection === 'number'
        ? { ...parsed, khandaId: storedSection } : parsed);
      if (route && books.some((book) => book.id === route.bookId)) {
        if ((route.bookId === harivamshaId && route.khandaId === undefined) ||
            (route.bookId === 'mahabharata' && route.khandaId === 19 && route.chapter === undefined)) {
          window.history.replaceState(null, '', '/mahabharata' + window.location.search + '#harivamsha');
          showLocation({ bookId: 'mahabharata' });
          return;
        }
        const cleanPath = libraryPath(route);
        if (legacy || namedHash || (pathname !== '/' && pathname !== cleanPath)) {
          window.history.replaceState(gitaHistoryState(route), '', cleanPath + window.location.search);
        }
        showLocation(route);
        return;
      }
      showLocation({ bookId: SAMPLE_GITA_DATA.id });
    }
    openFromUrl();
    window.addEventListener('popstate', openFromUrl);
    window.addEventListener('hashchange', openFromUrl);
    return () => {
      window.removeEventListener('popstate', openFromUrl);
      window.removeEventListener('hashchange', openFromUrl);
    };
  }, [showLocation]);

  function navigate(location: LibraryLocation, path = libraryPath(location)) {
    const state = gitaHistoryState(location);
    if (window.location.pathname + window.location.hash !== path) window.history.pushState(state, '', path);
    else window.history.replaceState(state, '', path);
    showLocation(location);
  }

  useEffect(() => {
    if (window.location.pathname === '/updates') {
      document.title = 'New in the library | Yugala Shastra';
      document.querySelector('link[rel="canonical"]')?.setAttribute('href', libraryOrigin + '/updates');
      document.querySelector('meta[name="robots"]')?.remove();
      return;
    }
    const bookId = selectedGrantha.id;
    const isMeeraPadaRoute = isMirabaiCollection(bookId) && viewLevel === 'reader' && Boolean(targetVerse);
    const archiveChapter = bookId !== 'bhagavad-gita' && !isMeeraPadaRoute && (indexedBooks.has(bookId) || bookId === harivamshaId) && viewLevel === 'reader';
    const canonicalPath = isMeeraPadaRoute
      ? libraryPath({ bookId, khandaId: selectedKhanda.id, chapter: selectedAdhyaya, verse: targetVerse })
      : archiveChapter ? libraryPath({ bookId, khandaId: selectedKhanda.id, chapter: selectedAdhyaya })
      : window.location.pathname;
    const clean = new URL(canonicalPath, libraryOrigin);
    const chapter = loadedAdhyayas.find((item) => item.id === selectedAdhyaya);
    const reference = viewLevel === 'reader'
      ? ' · ' + (chapter?.sanskritTitle || chapter?.title || 'Chapter ' + selectedAdhyaya) +
        (targetVerse ? (bookId === dharaId && targetVerse.startsWith('0.') ? ' · Unnumbered passage' : ' · Verse ' + targetVerse) : '')
      : viewLevel === 'khanda' ? ' · ' + selectedKhanda.name : '';
    const bookTitle = bookId === harivamshaId ? 'Harivaṃśaparva · Mahābhārata' : selectedGrantha.title;
    const title = bookTitle + reference + ' | Yugala Shastra';
    document.title = clean.pathname === '/' ? 'Yugala Shastra | Sanskrit Scripture Library' : title;
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', clean.href);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', clean.href);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    const route = readLibraryPath(window.location.pathname);
    const current = route?.bookId === bookId && (route.chapter === undefined || route.chapter === selectedAdhyaya);
    if (!current) return;
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const absentArchiveText = archiveChapter && chapter?.verseCount === 0;
    const unnumberedDhara = bookId === dharaId && targetVerse?.startsWith('0.');
    if (searchableBooks.has(bookId) && !absentArchiveText && !unnumberedDhara && !window.location.pathname.includes('/section/')) {
      robots?.remove();
    } else {
      robots ??= document.head.appendChild(document.createElement('meta'));
      robots.name = 'robots';
      robots.content = 'noindex';
    }
  }, [loadedAdhyayas, selectedGrantha, selectedKhanda, selectedAdhyaya, targetVerse, viewLevel]);

  const saveReadingPosition = useCallback((verse: string) => {
    setReadingPositions((positions) => {
      const position = positions[selectedGrantha.id];
      if (position?.khandaId === selectedKhanda.id && position.chapter === selectedAdhyaya && String(position.verse) === verse) {
        return positions;
      }
      return {
        ...positions,
        [selectedGrantha.id]: { khandaId: selectedKhanda.id, chapter: selectedAdhyaya, verse },
      };
    });
  }, [selectedGrantha.id, selectedKhanda.id, selectedAdhyaya]);

  const atEntrance = !stotramRoute.active && window.location.pathname === '/' && viewLevel === 'grantha';
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const entry = document.querySelector('#main-content')?.animate(
      [{ opacity: .8 }, { opacity: 1 }], { duration: 170, easing: 'ease-out' },
    );
    return () => entry?.cancel();
  }, [atEntrance, viewLevel, selectedGrantha.id, selectedKhanda.id, selectedAdhyaya]);
  const openHarivamshaIndex = () => navigate({ bookId: 'mahabharata' }, harivamshaIndexPath);
  const handleSelectGrantha = (book: Grantha) => {
    setStotramRoute({ active: false });
    if (book.id === harivamshaId) openHarivamshaIndex();
    else navigate({ bookId: book.id });
  };
  const handleSelectKhanda = (section: Khanda) => navigate({ bookId: selectedGrantha.id, khandaId: section.id });
  const handleReadChapter = (section: Khanda, chapter: number, verse?: ReadingPosition['verse']) =>
    navigate({ bookId: selectedGrantha.id, khandaId: section.id, chapter, verse });
  const handleSelectAdhyaya = (chapter: number) => handleReadChapter(selectedKhanda, chapter);
  const handleToggleDrone = () => {
    setDroneUnavailable(false);
    void toggleDrone(setIsDronePlaying).catch(() => setDroneUnavailable(true));
  };

  return (
    <div className="site-shell" data-book={selectedGrantha.id === harivamshaId ? 'mahabharata' : selectedGrantha.id}>
      
      {/* 1. Shastric Header with direct Gita, Mahabharata & Bhagavatam crowns */}
      <Header
        tiers={CANON_TIERS}
        onSelectBook={handleSelectGrantha}
        onHomeClick={() => { setStotramRoute({ active: false }); navigate({ bookId: SAMPLE_GITA_DATA.id }, "/"); }}
        onOpenGita={() => { setStotramRoute({ active: false }); navigate({ bookId: 'bhagavad-gita' }); }}
        onOpenMahabharata={() => { setStotramRoute({ active: false }); navigate({ bookId: 'mahabharata' }); }}
        onOpenBhagavatam={() => { setStotramRoute({ active: false }); navigate({ bookId: 'srimad-bhagavatam' }); }}
        onOpenStotram={openStotram}
        isGitaActive={!atEntrance && !stotramRoute.active && selectedGrantha?.id === 'bhagavad-gita'}
        isMahabharataActive={!stotramRoute.active && (selectedGrantha.id === 'mahabharata' || selectedGrantha.id === harivamshaId)}
        isBhagavatamActive={!stotramRoute.active && selectedGrantha?.id === 'srimad-bhagavatam'}
        isStotramActive={stotramRoute.active}
        isDronePlaying={isDronePlaying}
        onToggleDrone={handleToggleDrone}
        theme={theme}
        onThemeChange={setTheme}
        onOpenSaved={() => setSavedOpen(true)}
        selectedGranthaId={atEntrance ? undefined : selectedGrantha?.id}
      />

      <nav className="library-workspace page-width" aria-label="Library workspace">
        <button onClick={() => setWorkspace('search')}><Search size={16} /> Search Yugala</button>
        <a href="/radha-index" onClick={e => followLink(e, () => { window.history.pushState(null, '', '/radha-index'); setWorkspace('radha'); document.title='Śrī Rādhā Rānī · Verified Citation Index | Yugala Shastra'; })}>श्रीराधा Index</a>
        <button onClick={() => { setStudyVerse(undefined); setWorkspace('study'); }}><BookOpenCheck size={16} /> Study desk</button>
        <button onClick={() => setWorkspace('offline')}><WifiOff size={16} /> Offline library</button>
        <a href="/updates" onClick={e => followLink(e, () => { window.history.pushState(null, '', '/updates'); setWorkspace('updates'); document.title='New in the library | Yugala Shastra'; })}><Newspaper size={16} /> New in the library</a>
      </nav>
      {/* 2. App Body protected by ErrorBoundary */}
      <main className="page-width site-main" id="main-content">
        {droneUnavailable && <p className="empty-note" role="status">Tanpura audio is unavailable in this browser.</p>}
        {storageWarning && <p className="empty-note" role="status">Browser storage is unavailable. Export your saved verses before leaving.</p>}
        <ErrorBoundary>
          {stotramRoute.active && (
            <StotramView
              slug={stotramRoute.slug}
              initialGroup={stotramRoute.group}
              onNavigatePath={openStotram}
              onBackHome={() => { setStotramRoute({ active: false }); navigate({ bookId: SAMPLE_GITA_DATA.id }, '/'); }}
              onReport={setReport}
            />
          )}
          {!stotramRoute.active && atEntrance && <LibraryEntrance positions={readingPositions} onNavigate={navigate} onOpenStotram={openStotram} onSearch={() => setWorkspace('search')} />}
          {!stotramRoute.active && atEntrance && <VerseLookup key={'verse-lookup-' + selectedGrantha.id} books={books}
            activeBook={selectedGrantha} onNavigate={navigate} />}
          {/* VIEW 1: Grantha and Khanda Overview */}
          {!stotramRoute.active && atEntrance && <DailyShloka onOpen={navigate} saved={savedVerses} onBookmark={toggleBookmark} onReport={setReport} onShare={setActiveCard} />}
          {!stotramRoute.active && viewLevel === 'grantha' && !atEntrance && selectedGrantha && (
            <GranthaView
              key={selectedGrantha.id}
              grantha={selectedGrantha}
              availableGranthas={currentTierGranthas}
              onSelectGrantha={handleSelectGrantha}
              onSelectKhanda={handleSelectKhanda}
              onNavigate={navigate}
              activeTierInfo={activeTierInfo}
              onReadChapter={handleReadChapter}
              readingPosition={readingPositions[selectedGrantha.id]}
              harivamshaReadingPosition={readingPositions[harivamshaId]}
              readingVisit={readingVisit}
              lookup={<VerseLookup books={books} activeBook={selectedGrantha} onNavigate={navigate} />}
              dailyShloka={selectedGrantha.id === 'bhagavad-gita' ? <DailyShloka onOpen={navigate} saved={savedVerses} onBookmark={toggleBookmark} onReport={setReport} onShare={setActiveCard} /> : undefined}
            />
          )}

          {/* VIEW 2: Adhyayas Grid with Quick Switcher Strip */}
          {!stotramRoute.active && viewLevel === 'khanda' && selectedGrantha && selectedKhanda && (
            <KhandaView
              key={`${selectedGrantha.id}:${selectedKhanda.id}`}
              grantha={selectedGrantha}
              khanda={selectedKhanda}
              adhyayas={loadedAdhyayas}
              onSelectAdhyaya={handleSelectAdhyaya}
              onBackToGrantha={() => handleSelectGrantha(selectedGrantha)}
              onOpenMahabharata={() => navigate({ bookId: 'mahabharata' })}
              onSelectKhanda={handleSelectKhanda}
              onNavigate={navigate}
            />
          )}

          {/* VIEW 3: Pristine Shastric Verse Reader View */}
          {!stotramRoute.active && viewLevel === 'reader' && selectedGrantha && selectedKhanda && (
            <ReaderView
              grantha={selectedGrantha}
              khanda={selectedKhanda}
              adhyayaId={selectedAdhyaya}
              totalAdhyayas={selectedKhanda.totalAdhyayas}
              adhyayasList={loadedAdhyayas}
              verses={loadedVerses}
              onSelectAdhyaya={handleSelectAdhyaya}
              onBackToKhanda={() => handleSelectKhanda(selectedKhanda)}
              onBackToGrantha={() => handleSelectGrantha(selectedGrantha)}
              onOpenMahabharata={() => navigate({ bookId: 'mahabharata' })}
              isLoading={isLoadingVerses}
              targetVerse={targetVerse}
              readingVisit={readingVisit}
              onReadingVerse={saveReadingPosition}
              savedVerses={savedVerses}
              onBookmark={toggleBookmark}
              onStudy={(verse) => { setStudyVerse(verse); setWorkspace('study'); }}
              onNote={setActiveNote}
              onReport={setReport} onShare={setActiveCard}
              onOpenVerse={(verse) => handleReadChapter(selectedKhanda, selectedAdhyaya, verse)}
              isDronePlaying={isDronePlaying}
              onToggleDrone={handleToggleDrone}
            />
          )}
        </ErrorBoundary>
      </main>

      {savedOpen && <SavedVersesDialog
        notebooks={notebooks} onNotebooks={setNotebooks}
        records={Object.values(savedVerses).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))}
        onClose={() => setSavedOpen(false)}
        onOpen={(verse) => { setSavedOpen(false); navigate(verse); }}
        onStar={toggleBookmark} onReport={setReport} onShare={setActiveCard} onNote={setActiveNote}
      />}
      {workspace === 'search' && <GlobalSearch onClose={() => setWorkspace(undefined)} onNavigate={navigate} onOpenRadhaIndex={() => { window.history.pushState(null, '', '/radha-index'); setWorkspace('radha'); document.title='Śrī Rādhā Rānī · Verified Citation Index | Yugala Shastra'; }} />}
      {workspace === 'radha' && <RadhaIndex onClose={() => { setWorkspace(undefined); if (location.pathname.replace(/\/$/, '') === '/radha-index') navigate({ bookId: selectedGrantha.id }, '/'); }} onNavigate={l => { setWorkspace(undefined); navigate(l); }} />}
      {workspace === 'study' && <StudyDesk initial={studyVerse} records={savedVerses} onSave={(verse, note) => updateSavedVerse(verse, { note })} onClose={() => setWorkspace(undefined)} />}
      {workspace === 'offline' && <OfflineLibrary current={viewLevel === 'reader' ? {bookId:selectedGrantha.id,khandaId:selectedKhanda.id,chapter:selectedAdhyaya} : undefined} title={selectedGrantha.title + ' · ' + selectedKhanda.id + '.' + selectedAdhyaya} onClose={() => setWorkspace(undefined)} onNavigate={navigate} />}
      {workspace === 'updates' && <LibraryUpdates onClose={() => { setWorkspace(undefined); if (location.pathname === '/updates') navigate({ bookId:selectedGrantha.id }); }} onNavigate={l => { setWorkspace(undefined); navigate(l); }} />}
      {report && <FeedbackDialog verse={report} onClose={() => setReport(undefined)} />}
      {activeNote && <NoteDialog verse={activeNote} note={savedVerses[libraryPath(activeNote)]?.note ?? ''}
        onClose={() => setActiveNote(undefined)}
        onSave={(note) => { updateSavedVerse(activeNote, { note }); setActiveNote(undefined); }}
      />}
      <Suspense fallback={null}>
        {activeCard && <VerseCardModal verse={activeCard} initialTheme={theme} onClose={() => setActiveCard(undefined)} />}
      </Suspense>

      <footer className="site-footer">
        <div className="page-width footer-inner">
          <span className="footer-brand"><span lang="sa">ॐ</span> Yugala Shastra</span>
          <span lang="sa">सत्यमेव जयते नानृतम्</span>
        </div>
      </footer>
    </div>
  );
}
