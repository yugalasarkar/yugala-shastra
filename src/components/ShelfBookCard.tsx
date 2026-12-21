import { BookMarked, Sparkles } from 'lucide-react';
import { bookCovers } from '../data/bookCovers';
import { followLink, libraryPath, type LibraryLocation, type ReadingPosition } from '../utils/readingLocation';

export interface ShelfBookCardProps {
  id: string;
  bookId?: string;
  categoryLabel?: string;
  titleSa: string;
  titleEn: string;
  meta: string;
  isAttested?: boolean;
  resumePosition?: ReadingPosition;
  onNavigate?: (location: LibraryLocation) => void;
}

export function ShelfBookCard({
  id,
  bookId,
  categoryLabel,
  titleSa,
  titleEn,
  meta,
  isAttested,
  resumePosition,
  onNavigate,
}: ShelfBookCardProps) {
  const cover = bookCovers[bookId ?? id];
  const shelfImg = cover
    ? cover.src.replace('-cover.webp', '-shelf.webp').replace('-cover.jpg', '-shelf.webp')
    : undefined;

  const cardInner = (
    <>
      <span className="shelf-niche">
        {shelfImg ? (
          <img src={shelfImg} width="360" height="540" alt={titleEn} loading="lazy" />
        ) : (
          <span
            className="folio-plate"
            style={{
              width: '100%',
              aspectRatio: '2 / 3',
              display: 'grid',
              placeItems: 'center',
              alignContent: 'center',
              gap: '.6rem',
              padding: '1rem',
              border: '1px solid var(--gold-rule)',
              borderRadius: '2px',
              background: 'var(--paper-bright)',
            }}
          >
            <span className="folio-seal" lang="sa" style={{ fontSize: '2.2rem', color: 'var(--orange-ink)' }}>
              ॐ
            </span>
            <span lang="sa" style={{ fontFamily: 'var(--devanagari)', fontSize: '1.25rem', color: 'var(--imprint)' }}>
              {titleSa}
            </span>
          </span>
        )}
        {isAttested && (
          <span className="shelf-attested-pill" title="Post-Quantum Attested">
            <Sparkles size={11} /> Attested
          </span>
        )}
      </span>
      <span className="shelf-titles">
        {categoryLabel && <span className="shelf-cat-tag">{categoryLabel}</span>}
        <span className="shelf-title-sa" lang="sa">
          {titleSa}
        </span>
        <span className="shelf-title-en">{titleEn}</span>
        <span className="shelf-verses-meta">{meta}</span>
      </span>
    </>
  );

  return (
    <div className="shelf-volume" id={`shelf-book-${id}`} style={!bookId ? { opacity: 0.78 } : undefined}>
      {bookId && onNavigate ? (
        <a
          href={libraryPath({ bookId })}
          onClick={(event) => followLink(event, () => onNavigate({ bookId }))}
        >
          {cardInner}
        </a>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.75rem', width: '100%', color: 'var(--imprint)' }}>
          {cardInner}
        </div>
      )}

      {bookId && resumePosition && onNavigate && (
        <a
          className="shelf-resume"
          href={libraryPath({ bookId, ...resumePosition })}
          onClick={(e) => followLink(e, () => onNavigate({ bookId, ...resumePosition }))}
          aria-label={'Continue reading ' + titleEn}
        >
          <BookMarked size={14} /> Resume
        </a>
      )}
    </div>
  );
}
