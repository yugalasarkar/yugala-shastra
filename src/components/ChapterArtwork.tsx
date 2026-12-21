import { chapterIllustration } from '../data/artwork';
import { ZoomArtwork } from './ArtworkViewer';
import { libraryPath, type LibraryLocation } from '../utils/readingLocation';

export function ChapterArtwork({ location, number, compact = false }: {
  location: LibraryLocation;
  number?: number;
  compact?: boolean;
}) {
  const path = libraryPath({ ...location, verse: undefined });
  const image = chapterIllustration(location);
  const portrait = !compact && image?.width && image.height && image.width < image.height
    ? `${image.width} / ${image.height}` : undefined;
  const frame = <span className={'chapter-art-frame' + (compact ? ' chapter-art-compact' : '')}
    style={portrait ? { aspectRatio: portrait } : undefined}
    data-chapter-art={path} data-illustrated={image ? 'true' : undefined} aria-hidden={image || number !== undefined ? undefined : true}>
    {image ? <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" /> :
      number !== undefined && <span className="chapter-art-number">{String(number).padStart(2, '0')}</span>}
    <span className="chapter-art-corner corner-nw" aria-hidden="true" />
    <span className="chapter-art-corner corner-ne" aria-hidden="true" />
    <span className="chapter-art-corner corner-sw" aria-hidden="true" />
    <span className="chapter-art-corner corner-se" aria-hidden="true" />
  </span>;
  return image && !compact ? (
    <ZoomArtwork image={image} title={'chapter ' + location.chapter + ' illustration'} className={portrait ? 'chapter-portrait-trigger' : undefined}>
      {frame}
    </ZoomArtwork>
  ) : frame;
}
