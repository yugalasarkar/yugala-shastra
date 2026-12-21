import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Link2, Share2 } from 'lucide-react';
import { ReaderDialog } from './ReaderDialog';
import { drawVerseCardToCanvas } from '../utils/verseCardGenerator';
import type { CardFormat } from '../utils/verseCardGenerator';
import { cardForVerse, downloadFile } from '../utils/savedVerses';
import type { VerseReference } from '../utils/savedVerses';
import { readingThemes } from '../utils/readingTheme';
import type { ReadingTheme } from '../utils/readingTheme';

export function VerseCardModal({ onClose, verse, initialTheme }: {
  onClose: () => void;
  verse: VerseReference;
  initialTheme: ReadingTheme;
}) {
  const options = useMemo(() => cardForVerse(verse), [verse]);
  const canvasContainer = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState(initialTheme);
  const [format, setFormat] = useState<CardFormat>('post');
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [file, setFile] = useState<File>();
  const [notice, setNotice] = useState('');
  const [showLink, setShowLink] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setFile(undefined);
    setNotice('');
    canvasContainer.current?.replaceChildren();
    drawVerseCardToCanvas(options, format, theme, page).then(({ canvas, pageCount }) => {
      if (!active) return;
      setPageCount(pageCount);
      canvasContainer.current?.replaceChildren(canvas);
      canvas.toBlob((blob) => {
        if (!active) return;
        if (blob) {
          const name = `${verse.bookId}-${verse.chapter}-${verse.verse}-${format}${pageCount > 1 ? '-' + (page + 1) : ''}.png`;
          setFile(new File([blob], name, { type: 'image/png' }));
        } else setNotice('This browser could not create the PNG.');
      });
    }).catch(() => {
      if (active) setNotice('This card could not be rendered. Try the other format.');
    });
    return () => { active = false; };
  }, [options, format, theme, verse, page]);

  const canShareImage = Boolean(file && typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }));

  async function shareImage() {
    if (!file || !canShareImage) return;
    setBusy(true);
    setNotice('');
    try {
      await navigator.share({ files: [file], title: options.granthaTitle + ' · ' + options.reference });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setNotice('Image sharing is unavailable. Download the PNG to post it.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(options.sourceUrl);
      setNotice('Verse link copied.');
    } catch { setShowLink(true); }
  }

  return <ReaderDialog id="verse-card-title" title="Share verse card" onClose={onClose} className="share-dialog">
    <div className="share-options">
      <fieldset className="verse-card-themes">
        <legend>Image format</legend>
        <button className="action-secondary" type="button" aria-pressed={format === 'post'} onClick={() => { setPage(0); setFormat('post'); }}>Post · 1:1</button>
        <button className="action-secondary" type="button" aria-pressed={format === 'story'} onClick={() => { setPage(0); setFormat('story'); }}>Story · 9:16</button>
      </fieldset>
      <label className="card-theme"><span>Card theme</span>
        <select value={theme} onChange={(event) => setTheme(event.target.value as ReadingTheme)}>
          {Object.entries(readingThemes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </div>
    <div className="verse-card-preview" data-format={format} ref={canvasContainer} role="img" aria-label="Verse card preview" />
    {pageCount > 1 && <nav className="card-pages" aria-label="Card pages">
      <button className="action-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous card</button>
      <span aria-live="polite">{page + 1} / {pageCount}</span>
      <button className="action-secondary" disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>Next card</button>
    </nav>}
    {notice && <p className="dialog-detail" role="status">{notice}</p>}
    {showLink && <input className="share-link" aria-label="Verse link" value={options.sourceUrl} readOnly
      onFocus={(event) => event.currentTarget.select()} />}
    <div className="dialog-actions">
      <button type="button" className="action-secondary" onClick={() => void copyLink()}><Link2 size={16} /> Copy link</button>
      <button type="button" className={canShareImage ? 'action-secondary' : 'action-primary'} disabled={!file}
        onClick={() => file && downloadFile(file, file.name)}><Download size={17} /> Download PNG</button>
      {canShareImage && <button type="button" className="action-primary" disabled={busy}
        onClick={() => void shareImage()}><Share2 size={17} /> Share image</button>}
    </div>
    {file && !canShareImage && <p className="dialog-detail">Download the PNG to attach it to a post or story.</p>}
  </ReaderDialog>;
}
