import { useState } from 'react';
import { Flag } from 'lucide-react';
import { ReaderDialog } from './ReaderDialog';
import { normalizeShastricPunctuation, splitSpeakerLine, devanagariDisplay } from '../utils/versePresentation.mjs';
import { preservesSource } from '../data/manjariWorks';
import { harivamshaId, libraryOrigin, libraryPath } from '../utils/readingLocation';
import type { VerseReference } from '../utils/savedVerses';

export function ReportButton({ onClick }: { onClick: () => void }) {
  return <button type="button" className="icon-button" title="Report a verse issue" aria-label="Report a verse issue"
    onClick={onClick}><Flag size={17} /></button>;
}

export function FeedbackDialog({ verse, onClose }: { verse: VerseReference; onClose: () => void }) {
  const isStotram = verse.bookId.startsWith('stotram/');
  const literal = preservesSource(verse.bookId);
  const [category, setCategory] = useState(isStotram ? 'other' : verse.shloka ? 'letter' : 'missing');
  const [website, setWebsite] = useState('');
  const path = isStotram ? `/${verse.bookId}` : libraryPath({ ...verse, verse: verse.verse || undefined });
  const url = new URL(path, libraryOrigin).href;
  const speech = splitSpeakerLine(verse.shloka, verse.transliteration);
  const displayed = literal ? verse.shloka : (speech ? devanagariDisplay(speech.heading) + '\n' : '') + normalizeShastricPunctuation(speech?.verse ?? verse.shloka);
  const excerpt = category === 'iast' && verse.transliteration ? verse.transliteration : displayed;
  const [draft, setDraft] = useState('');
  const [id, setId] = useState(() => crypto.randomUUID());
  const [pending, setPending] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  async function submit() {
    if (pending || accepted) return;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/report', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, path, category, excerpt, website, message: draft.trim() }),
      });
      if (response.status === 429) throw new Error('Report limit reached. Please try again later.');
      if (response.status !== 202) throw new Error('Your report could not be sent. Please try again.');
      setAccepted(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delivery is unavailable. Please try again.');
    } finally { setPending(false); }
  }
  return <ReaderDialog id="verse-report-title" title="Report a verse issue" onClose={onClose}>
    <p className="note-reference">{verse.bookId === harivamshaId
      ? <><span lang="sa">श्रीमन्महाभारतम् · {verse.khandaName}</span> · {verse.chapter}{verse.verse && '.' + verse.verse}</>
      : isStotram
        ? <><span lang="sa">{verse.granthaTitle}</span> · {verse.verseLabel || verse.khandaName}</>
      : <><span lang="sa">{verse.granthaTitle}</span> · {literal
        ? `Chapter ${verse.chapter}${verse.verseLabel ? ' · ' + verse.verseLabel : ''}`
        : path.split('/').slice(2).join('.')}</>}</p>
    {accepted ? <p role="status">Thank you. Your report was saved for delivery to ceo@yugala.org.</p> :
      <form className="note-form" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <label htmlFor="report-category">Issue type</label>
        <select id="report-category" value={category} disabled={pending || !verse.shloka} onChange={(e) => { setCategory(e.target.value); setId(crypto.randomUUID()); }}>
          <option value="letter">Letter or diacritic</option><option value="punctuation">Punctuation · । / ॥</option>
          <option value="iast">IAST transliteration</option><option value="missing">Missing verse</option><option value="other">Other</option>
        </select>
        <label hidden aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
        {excerpt && <details className="report-excerpt"><summary>Attached verse text</summary><p lang={category === 'iast' ? 'sa-Latn' : 'sa'}>{excerpt}</p></details>}
        <label htmlFor="verse-feedback">What needs correcting?</label>
        <textarea id="verse-feedback" autoFocus required minLength={5} maxLength={2000} rows={5} disabled={pending}
          value={draft} onChange={(event) => { setDraft(event.target.value); setId(crypto.randomUUID()); }} />
        <p className="dialog-detail">Your message and the verse link go to ceo@yugala.org.</p>
        {error && <p role="alert">{error} <a className="verse-permalink" href={'mailto:ceo@yugala.org?subject=' +
          encodeURIComponent('Verse report · ' + category) + '&body=' + encodeURIComponent(url + '\n\n' + draft + '\n\n' + excerpt)}>
          Open email app</a></p>}
        <div className="dialog-actions"><button className="action-primary" disabled={pending || draft.trim().length < 5}>
          {pending ? 'Sending…' : 'Send report'}
        </button></div>
      </form>}
  </ReaderDialog>;
}
