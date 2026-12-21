import { BookOrnament } from './BookOrnament';
import { ChapterGallery } from './ChapterGallery';
import { ChapterArtwork } from './ChapterArtwork';
import { ZoomArtwork } from './ArtworkViewer';
import dhara from '../data/radha-dhara/book.json';
import { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { dharaId, followLink, harivamshaId, lakshmiId, libraryPath, vayuId, type LibraryLocation } from '../utils/readingLocation';
import type { Khanda, Adhyaya, Grantha } from '../types';

import { matchesChapter, searchKey, fullTextBooks, searchableBooks } from '../utils/search';
import { ShelfBookCard } from './ShelfBookCard';
import { VerseSearch } from './VerseSearch';

interface KhandaViewProps {
  grantha: Grantha;
  khanda: Khanda;
  adhyayas: Adhyaya[];
  onNavigate: (location: LibraryLocation) => void;
  onSelectAdhyaya: (id: number) => void;
  onBackToGrantha: () => void;
  onOpenMahabharata: () => void;
  onSelectKhanda: (khanda: Khanda) => void;
}

export function KhandaView({
  grantha, khanda, adhyayas, onNavigate, onSelectAdhyaya, onBackToGrantha, onOpenMahabharata, onSelectKhanda,
}: KhandaViewProps) {
  const isMallika = grantha.id === dharaId && khanda.id === dhara.section.id;
  const [search, setSearch] = useState('');
  const term = searchKey(search);
  const shelfBooks = khanda.books;
  const visibleBooks = shelfBooks?.filter((entry) =>
    [entry.titleSa, entry.titleEn, entry.meta, entry.description]
      .some((val) => val && searchKey(val).includes(term))
  );
  const visibleChapters = adhyayas.filter((chapter) => matchesChapter(chapter, term));

  return (
    <section className="text-view">
      <nav className="text-breadcrumb" aria-label="Breadcrumb">
        {grantha.id === harivamshaId && (
          <a href="/mahabharata" onClick={(event) => followLink(event, onOpenMahabharata)} lang="sa">श्रीमन्महाभारतम्</a>
        )}
        <button type="button" onClick={onBackToGrantha} lang="sa">{grantha.title}</button>
        <span aria-current="page" lang="sa">{khanda.name}</span>
      </nav>
      {isMallika ? <header className="mallika-panel mallika-heading">
        <div className="mallika-details">
          <BookOrnament bookId={grantha.id} />
          <h1 className="mallika-name" lang="sa">{khanda.name}</h1>
          <p className="mallika-latin">{dhara.section.name}</p>
          <p className="mallika-meta">{dhara.shlokasPerSection.toLocaleString('en-US')} ślokas per Mallikā Dālā · {khanda.totalAdhyayas} chapters available</p>
        </div>
        <ZoomArtwork image={dhara.section.artwork} title={dhara.section.name + ' cover'} className="mallika-frame">
          <img {...dhara.section.artwork} decoding="async" />
        </ZoomArtwork>
      </header> : <div className="text-view-heading">
        <BookOrnament bookId={grantha.id} />
        <p>{shelfBooks ? `${shelfBooks.length} ग्रन्थाः` : `${khanda.totalAdhyayas} chapters`}{grantha.author ? ` · ${grantha.author}` : ''}</p>
        <h1 lang="sa">{khanda.name}</h1>
        {khanda.description && <p className="section-summary" lang="sa">{khanda.description}</p>}
      </div>}
      {grantha.khandas.length > 1 && (
        <label className="select-field">
          <span>Sections</span>
          <select value={khanda.id} onChange={(event) => {
            const section = grantha.khandas.find((item) => item.id === Number(event.target.value));
            if (section) onSelectKhanda(section);
          }}>
            {grantha.khandas.map((section) => (
              <option key={section.id} value={section.id}>
                {section.group ? `${section.group} · ${section.name}` : section.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="section-heading">
        <div><h2 lang="sa">{shelfBooks ? 'ग्रन्थसूची' : 'अध्यायसूची'}</h2><p>{shelfBooks ? 'Granthas' : 'Chapters'}</p></div>
        <label className="search-field">
          <Search size={17} aria-hidden="true" />
          <input id="adhyaya-search-input" value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={shelfBooks ? 'Find a grantha' : 'Find a chapter'}
            aria-label={shelfBooks ? 'Find a grantha' : 'Find a chapter'} />
        </label>
      </div>
      {!shelfBooks && searchableBooks.has(grantha.id) && <VerseSearch book={grantha} section={khanda} onNavigate={onNavigate} />}
      {!shelfBooks && <ChapterGallery bookId={grantha.id} khandaId={khanda.id} chapters={adhyayas} onNavigate={onNavigate} />}
      {shelfBooks ? (
        <>
          <nav className="edition-shelf" aria-label={khanda.name}>
            {(visibleBooks ?? []).map((entry) => (
              <ShelfBookCard
                key={entry.id}
                id={entry.id}
                bookId={entry.bookId}
                categoryLabel={khanda.name}
                titleSa={entry.titleSa}
                titleEn={entry.titleEn}
                meta={entry.meta}
                isAttested={entry.isAttested}
                onNavigate={onNavigate}
              />
            ))}
          </nav>
          {(visibleBooks ?? []).length === 0 && (
            <p className="empty-note" role="status">No matching books.</p>
          )}
        </>
      ) : (
        <>
          <ol className="contents-list">
            {visibleChapters.map((chapter) => (
              <li key={chapter.id}>
                <a className="contents-row chapter-contents-row" id={`adhyaya-card-${chapter.id}`}
                  href={libraryPath({ bookId: grantha.id, khandaId: khanda.id, chapter: chapter.id })}
                  onClick={(event) => followLink(event, () => onSelectAdhyaya(chapter.id))}>
                  <ChapterArtwork location={{ bookId: grantha.id, khandaId: khanda.id, chapter: chapter.id }} number={chapter.id} compact />
                  <span className="contents-titles">
                    <span lang="sa">{chapter.sanskritTitle || chapter.title}</span>
                    {(grantha.id === vayuId || grantha.id === lakshmiId) && chapter.sourceHeading && <small lang="sa">{chapter.sourceHeading}</small>}
                    {chapter.englishTitle && <small>{grantha.id === 'bhagavad-gita' ? chapter.summary : chapter.englishTitle}</small>}
                    {chapter.verseCount === 0 && (fullTextBooks.has(grantha.id) || grantha.id === harivamshaId) && <small>Text unavailable in this edition</small>}
                  </span>
                  {grantha.id === lakshmiId && chapter.verseCount > 0 ? <span className="chapter-length">{chapter.verseCount} ślokas</span> : <BookOpen size={17} aria-hidden="true" />}
                </a>
              </li>
            ))}
          </ol>
          {visibleChapters.length === 0 &&
            <p className="empty-note" role="status">{term ? 'No matching chapters.' : 'Chapters are currently unavailable.'}</p>}
        </>
      )}
    </section>
  );
}
