import { Images } from 'lucide-react';
import { chapterIllustration } from '../data/artwork';
import type { Adhyaya } from '../types';
import { followLink, libraryPath, type LibraryLocation } from '../utils/readingLocation';
import { ZoomArtwork } from './ArtworkViewer';

export function ChapterGallery({ bookId, khandaId, chapters, onNavigate }: {
  bookId: string; khandaId: number; chapters: Adhyaya[]; onNavigate: (location: LibraryLocation) => void;
}) {
  const entries = chapters.flatMap(chapter => {
    const location = { bookId, khandaId, chapter: chapter.id };
    const image = chapterIllustration(location);
    return image ? [{ chapter, location, image }] : [];
  });
  return <details className="chapter-gallery" key={khandaId}>
    <summary><Images size={19} /> Chapter gallery <small>{entries.length} {entries.length === 1 ? 'illustration' : 'illustrations'}</small></summary>
    {entries.length === 0 ? <p className="empty-note">Chapter illustrations will appear here as they are added.</p> :
      <ul>{entries.map(({ chapter, location, image }) => {
        const path = libraryPath(location);
        const open = (e: React.MouseEvent<HTMLAnchorElement>) => followLink(e, () => onNavigate(location));
        return <li key={path}>
          <a className="gallery-plate" href={path} onClick={open} aria-label={'Read chapter ' + chapter.id}><img src={image.src} alt={image.alt} loading="lazy" /></a>
          <div><a href={path} onClick={open}><small>Chapter {chapter.id}</small><span lang="sa">{chapter.sanskritTitle || chapter.title}</span></a>
            <ZoomArtwork image={image} title={'chapter ' + chapter.id + ' illustration'}><span className="sr-only">View detail</span></ZoomArtwork>
          </div>
        </li>;
      })}</ul>}
  </details>;
}
