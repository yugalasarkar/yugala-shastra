import { manjariWork, preservesSource } from '../data/manjariWorks';
import { ManjariPreface } from './ManjariPreface';
import { BookOrnament } from './BookOrnament';
import { ChapterArtwork } from './ChapterArtwork';
import { formatVerseReference } from '../utils/verseReference';
import { devanagariDisplay } from '../utils/versePresentation.mjs';
import { ReportButton } from './FeedbackDialog';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Bookmark, Check, Copy, Download, Headphones, Link2, Minus, NotebookPen, Plus, Quote, Share2, ShieldCheck, X } from 'lucide-react';
import type { Adhyaya, Grantha, Khanda, Verse } from '../types';
import { toDevanagariNumeral } from '../utils/shastraFormatter';
import { fixedGitaProof } from '../utils/fixedGitaProof';
import { LAKSHMI_PROOF, NARADA_PROOF } from './LakshmiAttestation';
import { followLink, dharaId, harivamshaId, isKalisantaranaYajurvedaSection, isRgvedaSamhitaSection, lakshmiId, naradaId, vayuId, libraryPath, verseUrl } from '../utils/readingLocation';
import type { SavedVerse, VerseReference } from '../utils/savedVerses';
import { buildAcademicCitations, type AcademicCitations } from '../utils/citation';
import { ReaderDialog } from './ReaderDialog';

import { WordRoots } from './WordRoots';
import { SanskritVerse } from './SavedVerses';
import { searchKey, fullTextBooks } from '../utils/search';

interface ReaderViewProps {
  savedVerses: Record<string, SavedVerse>;
  onStudy: (verse: VerseReference) => void;
  onBookmark: (verse: VerseReference) => void;
  onNote: (verse: VerseReference) => void;
  onReport: (verse: VerseReference) => void;
  onShare: (verse: VerseReference) => void;
  onOpenVerse: (verse: string) => void;
  grantha: Grantha;
  khanda: Khanda;
  adhyayaId: number;
  totalAdhyayas: number;
  adhyayasList: Adhyaya[];
  verses?: Verse[];
  targetVerse?: string;
  readingVisit: number;
  onReadingVerse: (verse: string) => void;
  onSelectAdhyaya: (id: number) => void;
  onBackToKhanda: () => void;
  onBackToGrantha: () => void;
  onOpenMahabharata: () => void;
  isLoading: boolean;
  isDronePlaying: boolean;
  onToggleDrone: () => void;
}

const emptyVerses: Verse[] = [];

export function ReaderView({
  grantha, khanda, adhyayaId, totalAdhyayas, adhyayasList, verses = emptyVerses,
  savedVerses, onStudy, onBookmark, onNote, onReport, onShare, onOpenVerse, targetVerse, readingVisit, onReadingVerse, onSelectAdhyaya, onBackToKhanda, onBackToGrantha, onOpenMahabharata, isLoading, isDronePlaying, onToggleDrone,
}: ReaderViewProps) {
  const [wordMode, setWordMode] = useState(false);
  const [rootWord, setRootWord] = useState<string>();
  const [fontSize, setFontSize] = useState(29);
  const [jump, setJump] = useState('');
  const [jumpNotice, setJumpNotice] = useState('');
  const [showWords, setShowWords] = useState(false);
  const [showDevanagari, setShowDevanagari] = useState(true);
  const [showBengali, setShowBengali] = useState(true);
  const [showIast, setShowIast] = useState(true);
  const [copied, setCopied] = useState<{ index: number; type: 'text' | 'link' }>();
  const [citeData, setCiteData] = useState<AcademicCitations>();
  const [citeCopied, setCiteCopied] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const [failedLink, setFailedLink] = useState('');
  const [readingVerse, setReadingVerse] = useState<string>();
  const [missingTarget, setMissingTarget] = useState<string>();
  const chapterIndex = useRef<HTMLDialogElement>(null);
  const versePage = useRef<HTMLDivElement>(null);
  const readerTools = useRef<HTMLDivElement>(null);
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const currentChapter = adhyayasList.find((chapter) => chapter.id === adhyayaId);
  const work = manjariWork(grantha.id);
  const literal = preservesSource(grantha.id);
  const isDhara = grantha.id === dharaId;
  const isVayu = grantha.id === vayuId;
  const isLakshmi = grantha.id === lakshmiId;
  const isNarada = grantha.id === naradaId;
  const isAnanga = grantha.id === 'ananga-manjari-samputika';
  const isKalisantarana = grantha.id === 'kalisantaranopanisad' || grantha.id === 'isavasya-up' || grantha.id === 'upadesamrta';
  const chapterTitle = currentChapter?.sanskritTitle || currentChapter?.title || `अध्यायः ${toDevanagariNumeral(adhyayaId)}`;
  const firstId = (khanda.startAdhyayaOffset ?? 0) + 1;
  const chapterIds = adhyayasList.length ? adhyayasList.map((chapter) => chapter.id) :
    Array.from({ length: totalAdhyayas }, (_, index) => firstId + index);
  const currentIndex = chapterIds.indexOf(adhyayaId);
  const previousId = currentIndex > 0 ? chapterIds[currentIndex - 1] : undefined;
  const nextId = currentIndex >= 0 ? chapterIds[currentIndex + 1] : undefined;
  const hasIast = verses.some((verse) => verse.transliteration);
  const hasBengali = verses.some((verse) => verse.bengali);
  const entries = useMemo(() => {
    const occurrences = new Map<string, number>();
    return verses.map((verse, index) => {
      const label = String(verse.num ?? index + 1);
      const occurrence = (occurrences.get(label) ?? 0) + 1;
      occurrences.set(label, occurrence);
      const number = occurrence > 1 ? label + '~' + occurrence : label;
      return { verse, index, number, label, occurrence };
    });
  }, [verses]);
  useEffect(() => {
    setJump('');
    setJumpNotice('');
  }, [grantha.id, khanda.id, adhyayaId]);

  useEffect(() => {
    function changeChapter(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          document.querySelector('dialog[open]') || document.querySelector('.collection-menu[open]') ||
          (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input,textarea,select,button,summary,[role="slider"]')))) return;
      const id = event.key === 'ArrowLeft' ? previousId : event.key === 'ArrowRight' ? nextId : undefined;
      if (id !== undefined) { event.preventDefault(); onSelectAdhyaya(id); }
    }
    document.addEventListener('keydown', changeChapter);
    return () => document.removeEventListener('keydown', changeChapter);
  }, [nextId, previousId, onSelectAdhyaya]);

  useEffect(() => () => clearTimeout(copyTimeout.current), []);

  useEffect(() => {
    setReadingVerse(undefined);
    setMissingTarget(undefined);
    if (isLoading || !versePage.current || verses.length === 0) return;
    const entries = [...versePage.current.querySelectorAll<HTMLElement>('[data-verse-number]')];
    if (!entries.length) return;
    let disposed = false;
    let frame = 0;
    let lastScroll = window.scrollY;
    let recorded: string | undefined;

    function save(entry: HTMLElement) {
      const number = entry.dataset.verseNumber;
      if (!number || recorded === number) return;
      recorded = number;
      setReadingVerse(entry.dataset.verseLabel ?? number);
      onReadingVerse(number);
    }

    function trackScroll() {
      if (lastScroll === window.scrollY || frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        if (y === lastScroll) return;
        lastScroll = y;
        const toolEdge = readerTools.current?.getBoundingClientRect().bottom ?? 0;
        const readingLine = Math.max(0, toolEdge) + 28;
        let left = 0;
        let right = entries.length;
        while (left + 1 < right) {
          const middle = Math.floor((left + right) / 2);
          if (entries[middle].getBoundingClientRect().top <= readingLine) left = middle;
          else right = middle;
        }
        let entry = entries[left];
        if (y + window.innerHeight >= document.documentElement.scrollHeight - 2) {
          entry = entries[entries.length - 1];
        }
        save(entry);
      });
    }

    void document.fonts.ready.then(() => {
      if (disposed) return;
      const destination = entries.find((entry) => entry.dataset.verseNumber === targetVerse);
      if (!destination && targetVerse !== undefined) setMissingTarget(targetVerse);

      function startTracking() {
        lastScroll = window.scrollY;
        save(destination ?? entries[0]);
        window.addEventListener('scroll', trackScroll, { passive: true });
      }

      if (!destination) {
        startTracking();
        return;
      }

      const destinationEntry = destination;
      function alignTarget(attempt: number) {
        const controlHeight = readerTools.current?.offsetHeight ?? 0;
        const offset = destinationEntry.getBoundingClientRect().top - controlHeight - 18;
        if (Math.abs(offset) > 2) window.scrollBy({ top: offset, behavior: 'instant' });
        // Nearby passages may acquire their measured height after the first jump.
        if (isDhara && attempt < 6) frame = window.requestAnimationFrame(() => alignTarget(attempt + 1));
        else {
          frame = 0;
          startTracking();
        }
      }
      alignTarget(0);
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', trackScroll);
    };
  }, [isDhara, isLoading, verses, targetVerse, readingVisit, onReadingVerse]);

  const linkFor = (number: string) => verseUrl(grantha.id, khanda.id, adhyayaId, number);

  async function copyVerse(reference: VerseReference, index: number, type: 'text' | 'link') {
    clearTimeout(copyTimeout.current);
    const number = reference.verseLabel ?? reference.verse;
    const link = linkFor(reference.verse);
    const locator = /^[\d०-९]/.test(number) ? 'verse ' + number : number;
    const citation = grantha.id === harivamshaId
      ? `श्रीमन्महाभारतम् · ${khanda.name} · Chapter ${adhyayaId}, ${locator}`
      : `${grantha.title} · Chapter ${adhyayaId}, ${locator}`;
    const text = [literal ? reference.shloka : devanagariDisplay(reference.shloka), reference.transliteration, citation, link].filter(Boolean).join('\n\n');
    setFailedLink('');
    try {
      await navigator.clipboard.writeText(type === 'link' ? link : text);
      setCopyMessage(type === 'link' ? 'Link copied.' : 'Text copied.');
      setCopied({ index, type });
    } catch {
      setCopied(undefined);
      setCopyMessage('Clipboard access is unavailable.');
      setFailedLink(link);
    }
    copyTimeout.current = setTimeout(() => {
      setCopied(undefined);
      setCopyMessage('');
    }, 2200);
  }

  async function openCite(reference: VerseReference) {
    setCiteCopied('');
    const link = linkFor(reference.verse);
    const proof = isLakshmi ? LAKSHMI_PROOF.satyaUrl : isNarada ? NARADA_PROOF.satyaUrl : undefined;
    const cites = await buildAcademicCitations(grantha, khanda, adhyayaId, reference, link, literal, proof);
    setCiteData(cites);
  }

  async function copyCiteField(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCiteCopied(key);
      setTimeout(() => setCiteCopied(''), 2000);
    } catch {
      setCiteCopied('');
    }
  }

  function renderChapterControls() {
    if (previousId === undefined && nextId === undefined) return null;
    return (
      <div className="chapter-steps">
        <button type="button" className="action-secondary" disabled={previousId === undefined}
          onClick={() => previousId !== undefined && onSelectAdhyaya(previousId)}>Previous chapter</button>
        <button type="button" className="action-secondary" disabled={nextId === undefined}
          onClick={() => nextId !== undefined && onSelectAdhyaya(nextId)}>Next chapter</button>
      </div>
    );
  }

  return (
    <section className="reader-view">
      <nav className="text-breadcrumb" aria-label="Breadcrumb">
        {grantha.id === harivamshaId ? <>
          <a href="/mahabharata" onClick={(event) => followLink(event, onOpenMahabharata)} lang="sa">श्रीमन्महाभारतम्</a>
          <button type="button" onClick={onBackToGrantha} lang="sa">{grantha.title}</button>
          <button type="button" onClick={onBackToKhanda} lang="sa">{khanda.name}</button>
        </> : isDhara ? <>
          <a href={libraryPath({ bookId: grantha.id })} onClick={event => followLink(event, onBackToGrantha)} lang="sa">{grantha.title}</a>
          <a href={libraryPath({ bookId: grantha.id, khandaId: khanda.id })} onClick={event => followLink(event, onBackToKhanda)} lang="sa">{khanda.name}</a>
        </> : <button type="button" onClick={work || isLakshmi || isAnanga || isKalisantarana ? onBackToGrantha : onBackToKhanda} lang="sa">{grantha.title}</button>}
        <span aria-current="page">Chapter {adhyayaId}</span>
      </nav>
      {rootWord && <WordRoots word={rootWord} onClose={() => setRootWord(undefined)} />}
      <div className="word-mode-control"><button className="action-secondary" aria-pressed={wordMode} onClick={() => setWordMode(!wordMode)}>Pāṇini word roots</button>{wordMode && <span>Select a Sanskrit word to explore its root and derivation.</span>}</div>
      <header className="reader-heading chapter-heading"><div className="chapter-heading-copy"><BookOrnament bookId={grantha.id} />
        <p>Chapter {adhyayaId}{work ? ` · ${work.numberedCount} ślokas` : isLakshmi && verses.length > 0 ? ` · ${verses.length} ślokas` : !isVayu && !isDhara && verses.length > 0 && ` · ${verses.length} verses`}{grantha.author ? ` · ${grantha.author}` : ''}</p>
        {currentChapter?.sourceHeading && <p lang="sa" className="source-heading">{currentChapter.sourceHeading}</p>}
        <h1 lang="sa">{chapterTitle}</h1>
        {currentChapter?.englishTitle && hasBengali && <p className="cover-title-latin" lang="bn">{currentChapter.englishTitle}</p>}
        {!work && !isVayu && !isLakshmi && !isDhara && !fullTextBooks.has(grantha.id) && !isKalisantaranaYajurvedaSection(grantha.id, khanda.id) && !isRgvedaSamhitaSection(grantha.id, khanda.id) && <small className="preview-label">Preview · Selected verses</small>}
      </div><ChapterArtwork location={{ bookId: grantha.id, khandaId: khanda.id, chapter: adhyayaId }} /></header>
      <div className="reader-tools" ref={readerTools} aria-label="Reading controls">
        <button type="button" className="action-secondary" onClick={() => chapterIndex.current?.showModal()}>
          <BookOpen size={17} /> Chapter index
        </button>
        {readingVerse !== undefined && <span className="reader-position"><Bookmark size={15} aria-hidden="true" /> {formatVerseReference(grantha, khanda.id, adhyayaId, readingVerse)}</span>}
        <div className="reader-display">
          <div className="font-tools" aria-label="Text size">
            <button type="button" className="icon-button" aria-label="Decrease text size" disabled={fontSize <= 21}
              onClick={() => setFontSize((size) => size - 4)}><Minus size={16} /></button>
            <span aria-hidden="true">Aa</span>
            <button type="button" className="icon-button" aria-label="Increase text size" disabled={fontSize >= 41}
              onClick={() => setFontSize((size) => size + 4)}><Plus size={16} /></button>
          </div>
          {hasBengali && <button type="button" className="action-secondary" aria-pressed={showDevanagari}
            onClick={() => setShowDevanagari((show) => (show && !showBengali && !showIast ? true : !show))}>देवनागरी</button>}
          {hasBengali && <button type="button" className="action-secondary" aria-pressed={showBengali}
            onClick={() => setShowBengali((show) => !show)} lang="bn">বাংলা</button>}
          {hasIast && <button type="button" className="action-secondary" aria-pressed={showIast}
            onClick={() => setShowIast((show) => !show)}>IAST</button>}
          <button type="button" className="icon-button" onClick={onToggleDrone} aria-pressed={isDronePlaying}
            title={isDronePlaying ? 'Stop tanpura' : 'Play tanpura'}
            aria-label={isDronePlaying ? 'Stop tanpura' : 'Play tanpura'}><Headphones size={19} /></button>
        </div>
      </div>

      {verses.length > 0 && <div className="reader-study">
        <form onSubmit={(event) => {
          event.preventDefault();
          const number = searchKey(jump).replace(/(?<=\d)।(?=\d)/g, '.');
          const target = entries.find(entry => entry.number === number);
          if (target) { setJumpNotice(''); onOpenVerse(target.number); }
          else setJumpNotice('This verse number is unavailable in this chapter.');
        }}>
          <label htmlFor="jump-verse">Jump to verse</label>
          <input id="jump-verse" value={jump} onChange={(event) => setJump(event.target.value)} placeholder={entries.find(entry => !entry.number.startsWith("0."))?.number} />
          <button className="action-secondary">Go</button>
        </form>
        {verses.some((verse) => verse.anvaya || verse.padaWords) && <button className="action-secondary"
          aria-pressed={showWords} onClick={() => setShowWords(!showWords)}>Anvaya / Padaccheda</button>}
        <div className="export-links" aria-label="Download verified chapter data">
          <Download size={15} aria-hidden="true" />
          <a href={`/api/library/export?book=${encodeURIComponent(grantha.id)}&part=${khanda.id}&chapter=${adhyayaId}&format=json`} download>
            Signed JSON (Ed25519)
          </a>
          <a href={`/api/library/export?book=${encodeURIComponent(grantha.id)}&part=${khanda.id}&chapter=${adhyayaId}&format=txt`} download>
            Clean TXT
          </a>
        </div>
        {jumpNotice && <p role="status">{jumpNotice}</p>}
      </div>}
      {work && <ManjariPreface key={work.id} bookId={work.id} />}
      <div className={isDhara ? "verse-page continuous-chapter" : "verse-page"} ref={versePage}>
        {missingTarget !== undefined && <p className="empty-note" role="status">
          Verse {missingTarget} is unavailable in this chapter.
        </p>}
        <span className="sr-only" role="status">{copyMessage}</span>
        {failedLink && <label className="copy-fallback">
          Copy this verse link
          <input value={failedLink} readOnly onFocus={(event) => event.currentTarget.select()} />
        </label>}
        {entries.map(({ verse, index, number, label, occurrence }) => {
          const description = verse.label ?? (occurrence > 1 ? label + ' (' + occurrence + ')' : label);
          const marker = verse.sourceMark ?? verse.label ?? `॥ ${toDevanagariNumeral(label)} ॥`;
          const body = verse.sourceMark ? { ...verse, shloka: verse.shloka.slice(0, -verse.sourceMark.length).trimEnd() } : verse;
          const reference: VerseReference = {
            bookId: grantha.id, khandaId: khanda.id, chapter: adhyayaId, verse: number, verseLabel: verse.label ?? label,
            granthaTitle: grantha.title, khandaName: khanda.name, adhyayaTitle: chapterTitle,
            shloka: verse.shloka, transliteration: verse.transliteration,
          };
          const path = libraryPath(reference);
          const saved = savedVerses[path];

          return (
            <article className="verse-entry" key={index} id={`verse-block-${number}`}
              data-verse-number={number} data-verse-label={verse.label ?? label} data-linked={targetVerse === number ? 'true' : undefined}>
              <div className="verse-meta">
                <a className="verse-permalink" lang={!verse.label || verse.sourceMark ? "sa" : undefined} href={path} aria-label={verse.label && !verse.sourceMark ? verse.label : `Verse ${description}`}
                  onClick={(event) => followLink(event, () => onOpenVerse(number))}>{work ? <Link2 size={16} aria-hidden="true" /> : marker}</a>
                <div className="verse-actions">
                  <button type="button" className="icon-button" title="Copy verse"
                    aria-label={copied?.index === index && copied.type === 'text' ? 'Verse copied' : 'Copy verse'}
                    onClick={() => void copyVerse(reference, index, 'text')}>
                    {copied?.index === index && copied.type === 'text' ? <Check size={17} /> : <Copy size={17} />}
                  </button>
                  <button type="button" className="icon-button" title="Copy direct link"
                    aria-label={`Copy link to verse ${description}`} onClick={() => void copyVerse(reference, index, 'link')}>
                    {copied?.index === index && copied.type === 'link' ? <Check size={17} /> : <Link2 size={17} />}
                  </button>
                  <button type="button" className="icon-button" aria-pressed={Boolean(saved?.starred)}
                    aria-label={saved?.starred ? 'Remove bookmark' : 'Bookmark verse'}
                    title={saved?.starred ? 'Remove bookmark' : 'Bookmark verse'} onClick={() => onBookmark(reference)}>
                    <Bookmark size={17} fill={saved?.starred ? 'currentColor' : 'none'} />
                  </button>
                  <button type="button" className="icon-button" aria-pressed={Boolean(saved?.note)}
                    aria-label={saved?.note ? 'Edit note' : 'Add note'}
                    title={saved?.note ? 'Edit note' : 'Add note'} onClick={() => onNote(reference)}>
                    <NotebookPen size={17} />
                  </button>
                  <button type="button" className="icon-button" title="Academic citation"
                    aria-label={`Cite verse ${description}`} onClick={() => void openCite(reference)}><Quote size={17} /></button>
                  <button type="button" className="icon-button" title="Share verse card"
                    aria-label="Share verse card" onClick={() => onShare(reference)}><Share2 size={17} /></button>
                </div>
              </div>
              {(showDevanagari || !hasBengali) && <SanskritVerse verse={body} literal={literal} fontSize={fontSize} onWord={wordMode ? setRootWord : undefined} />}
              {showBengali && verse.bengali &&
                <p className="verse-bengali" lang="bn" style={{ fontSize: Math.max(18, fontSize - 2) / 16 + 'rem' }}>{verse.bengali}</p>}
              {showWords && (verse.padaWords || verse.anvaya) && <p className="word-study" lang={verse.padaWords ? 'sa-Latn' : 'sa'}>
                {verse.padaWords || verse.anvaya}
              </p>}
              {showIast && verse.transliteration &&
                <p className="verse-iast" lang="sa-Latn">{verse.transliteration}</p>}
              <div className="report-footer">
                {grantha.id === 'bhagavad-gita' && /^[1-9]\d?$/.test(number) && <a className="action-secondary" href={fixedGitaProof(adhyayaId, number)}>
                  <ShieldCheck size={16} aria-hidden="true" /> Verify śloka
                </a>}
                {isLakshmi && <a className="action-secondary" href={LAKSHMI_PROOF.satyaUrl}>
                  <ShieldCheck size={16} aria-hidden="true" /> Verify on Satya
                </a>}
                {isNarada && <a className="action-secondary" href={NARADA_PROOF.satyaUrl}>
                  <ShieldCheck size={16} aria-hidden="true" /> Verify on Satya
                </a>}
                <button className="action-secondary" onClick={() => onStudy(reference)}>Study this verse</button>
                <ReportButton onClick={() => onReport(reference)} />
              </div>
            </article>
          );
        })}
        {verses.length > 0 && currentChapter?.sourceClosing && <footer className="source-colophon" lang="sa">{currentChapter.sourceClosing}</footer>}
        {verses.length === 0 && <p className="empty-note" role="status">
          {isLoading ? 'Loading verses…' : currentChapter?.verseCount === 0 ? 'Text unavailable in this edition.' : 'Verses are currently unavailable for this chapter.'}
        </p>}
      </div>
      {!isLoading && !verses.length && <button className="action-secondary" onClick={() => onReport({
        bookId: grantha.id, khandaId: khanda.id, chapter: adhyayaId, verse: '', shloka: '',
        granthaTitle: grantha.title, khandaName: khanda.name, adhyayaTitle: chapterTitle,
      })}>Report missing text</button>}
      {renderChapterControls()}

      {citeData && (
        <ReaderDialog id="academic-cite-title" title="Academic citation" onClose={() => setCiteData(undefined)} className="discovery-dialog">
          {citeData.sha256 && <p className="dialog-detail">Verse SHA-256 · <code>{citeData.sha256}</code></p>}
          {([
            ['chicago', 'Chicago / Indology', citeData.chicago],
            ['mla', 'MLA', citeData.mla],
            ['bibtex', 'BibTeX', citeData.bibtex],
            ['quote', 'Verified Sanskrit + SHA-256 Quote', citeData.verifiedQuote],
          ] as const).map(([key, label, value]) => (
            <section className="cite-block" key={key}>
              <div className="cite-header">
                <strong>{label}</strong>
                <button type="button" className="action-secondary" onClick={() => void copyCiteField(key, value)}>
                  {citeCopied === key ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
                </button>
              </div>
              <pre className="cite-pre">{value}</pre>
            </section>
          ))}
        </ReaderDialog>
      )}

      <dialog ref={chapterIndex} className="chapter-dialog" onClick={(event) => {
        if (event.target === event.currentTarget) chapterIndex.current?.close();
      }} aria-labelledby="chapter-dialog-title">
        <header>
          <h2 id="chapter-dialog-title">Chapter index</h2>
          <button type="button" className="icon-button" aria-label="Close index"
            onClick={() => chapterIndex.current?.close()}><X size={20} /></button>
        </header>
        <ol>
          {chapterIds.map((id) => {
            const chapter = adhyayasList.find((item) => item.id === id);
            return <li key={id}>
              <button type="button" aria-current={id === adhyayaId ? 'page' : undefined} onClick={() => {
                chapterIndex.current?.close();
                onSelectAdhyaya(id);
              }}>
                <span className="contents-number">{String(id).padStart(2, '0')}</span>
                <span lang="sa">{chapter?.sanskritTitle || chapter?.title || `अध्यायः ${toDevanagariNumeral(id)}`}</span>
              </button>
            </li>;
          })}
        </ol>
      </dialog>
    </section>
  );
}
