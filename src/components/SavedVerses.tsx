import { preservesSource } from '../data/manjariWorks';
import { ReportButton } from './FeedbackDialog';
import { useState } from 'react';
import type { Notebook } from '../utils/notebooks';
import { downloadFile } from '../utils/savedVerses';
import { Bookmark, Download, NotebookPen, Share2 } from 'lucide-react';
import { ReaderDialog } from './ReaderDialog';
import { exportSavedVerses } from '../utils/savedVerses';
import type { SavedVerse, VerseReference } from '../utils/savedVerses';
import { followLink, libraryPath } from '../utils/readingLocation';
import { devanagariDisplay } from '../utils/versePresentation.mjs';
import { normalizeShastricPunctuation, splitSpeakerLine } from '../utils/shastraFormatter';

export function SanskritVerse({ verse, fontSize, onWord, literal = false }: { literal?: boolean; fontSize?: number; onWord?: (word: string) => void; verse: Pick<VerseReference, 'shloka' | 'transliteration'> }) {
  const speech = splitSpeakerLine(verse.shloka, verse.transliteration);
  const text = (value: string) => {
    const display = literal ? value : normalizeShastricPunctuation(devanagariDisplay(value));
    return onWord ? display.split(/([\u0900-\u0963\u0971-\u097f]+)/u).map((part, i) =>
      /[\u0904-\u0939]/u.test(part) ? <button key={i} className="sanskrit-word" onClick={() => onWord(part)}>{part}</button> : part) : display;
  };
  return <p className="verse-text" lang="sa" style={fontSize ? { fontSize: fontSize / 16 + 'rem' } : undefined}>{speech
    ? <><span className="verse-speaker">{text(speech.heading)}</span><span hidden>{speech.gap}</span>{text(speech.verse)}</>
    : text(verse.shloka)}</p>;
}

export function NoteDialog({ verse, note, onSave, onClose }: {
  verse: VerseReference;
  note: string;
  onSave: (note: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(note);
  return <ReaderDialog id="verse-note-title" title="Personal note" onClose={onClose}>
    <div className="note-reference"><span lang="sa">{verse.granthaTitle}</span> · {verse.chapter}.{verse.verseLabel ?? verse.verse}</div>
    <form className="note-form" onSubmit={(event) => { event.preventDefault(); onSave(draft.trim()); }}>
      <label htmlFor="personal-note">Your note</label>
      <textarea id="personal-note" autoFocus rows={5} maxLength={4000}
        value={draft} onChange={(event) => setDraft(event.target.value)} />
      <p className="dialog-detail">Stored in this browser. Shared verse cards include the verse and its source.</p>
      <div className="dialog-actions">
        {note && <button type="button" className="action-secondary" onClick={() => onSave('')}>Delete note</button>}
        <button className="action-primary" type="submit">Save note</button>
      </div>
    </form>
  </ReaderDialog>;
}

export function SavedVersesDialog({ records, onClose, onOpen, onStar, onNote, onReport, onShare, notebooks, onNotebooks }: {
  notebooks: Notebook[];
  onNotebooks: (items: Notebook[]) => void;
  records: SavedVerse[];
  onClose: () => void;
  onOpen: (verse: SavedVerse) => void;
  onStar: (verse: SavedVerse) => void;
  onNote: (verse: SavedVerse) => void;
  onReport: (verse: VerseReference) => void;
  onShare: (verse: SavedVerse) => void;
}) {
  const [folder, setFolder] = useState('');
  const [title, setTitle] = useState('');
  const notebook = notebooks.find(n => n.id === folder);
  const visible = notebook ? notebook.paths.map(path => records.find(v => libraryPath(v) === path)).filter((v): v is SavedVerse => !!v) : records;
  function changeNotebook(updated: Notebook) { onNotebooks(notebooks.map(n => n.id === updated.id ? updated : n)); }
  function move(path: string, direction: number) {
    if (!notebook) return;
    const paths = [...notebook.paths]; const i = paths.indexOf(path); const j = i + direction;
    if (j < 0 || j >= paths.length) return;
    [paths[i], paths[j]] = [paths[j], paths[i]]; changeNotebook({ ...notebook, paths });
  }
  return <ReaderDialog id="saved-verses-title" title="Saved verses" onClose={onClose} className="saved-dialog">
    <div className="saved-toolbar">
      <p className="dialog-detail">Bookmarks and notes are stored in this browser.</p>
      <button type="button" className="action-secondary" disabled={!records.length} onClick={() => notebook ? downloadFile(new Blob([JSON.stringify({ version: 1, notebook, verses: visible }, null, 2)], { type: 'application/json' }), 'yugala-notebook.json') : exportSavedVerses(records)}>
        <Download size={16} /> Export JSON
      </button>
    </div>
    {notebooks.length > 0 && <nav className="notebook-shelf" aria-label="Choose a notebook">
      <button type="button" aria-pressed={!folder} onClick={() => setFolder('')}><Bookmark size={16} />All saved verses</button>
      {notebooks.map(n => <button key={n.id} type="button" aria-pressed={folder === n.id} onClick={() => setFolder(n.id)}>
        <NotebookPen size={16} /><span>{n.title}</span><small>{n.paths.length}</small>
      </button>)}
    </nav>}
    <section className="notebook-tools workspace-form">
      <label htmlFor="notebook-select">Your notebooks</label>
      <select id="notebook-select" value={folder} onChange={e => setFolder(e.target.value)}><option value="">All saved verses</option>{notebooks.map(n => <option value={n.id} key={n.id}>{n.title} ({n.paths.length})</option>)}</select>
      <form className="inline-fields" onSubmit={e => { e.preventDefault(); const name=title.trim(); if (!name) return; const next={id:crypto.randomUUID(),title:name,paths:[],createdAt:new Date().toISOString()}; onNotebooks([...notebooks,next]);setFolder(next.id);setTitle(''); }}><input aria-label="New notebook name" placeholder="New notebook name" value={title} maxLength={80} onChange={e=>setTitle(e.target.value)} /><button className="action-secondary">Create notebook</button></form>
      {notebook && <><label>Notebook name<input value={notebook.title} maxLength={80} onChange={e=>changeNotebook({...notebook,title:e.target.value})} /></label><button className="action-secondary" onClick={()=>{onNotebooks(notebooks.filter(n=>n.id!==folder));setFolder('');}}>Remove notebook</button></>}
    </section>
    {notebook && records.length > 0 && !visible.length && <p className="empty-note">Choose “All saved verses” and add verses to this notebook.</p>}
    {!records.length && <p className="empty-note">Save a verse or add a personal note while reading.</p>}
    {visible.map((verse, index) => {
      const path = libraryPath(verse);
      return <article className="saved-verse" key={path}>
        <a className="verse-permalink" href={path} onClick={(event) => followLink(event, () => onOpen(verse))}>
          <span lang="sa">{verse.granthaTitle}</span> · {verse.chapter}.{verse.verseLabel ?? verse.verse}
        </a>
        <SanskritVerse verse={verse} literal={preservesSource(verse.bookId)} />
        {verse.note && <p className="saved-note">{verse.note}</p>}
        <div className="notebook-memberships">
          {notebooks.map(n => <label key={n.id}><input type="checkbox" checked={n.paths.includes(path)} onChange={e=>changeNotebook({...n,paths:e.target.checked?[...n.paths,path]:n.paths.filter(p=>p!==path)})} />{n.title}</label>)}
          {notebook && <div className="dialog-actions"><button className="action-secondary" disabled={index===0} onClick={()=>move(path,-1)}>Move up</button><button className="action-secondary" disabled={index===visible.length-1} onClick={()=>move(path,1)}>Move down</button></div>}
        </div>
        <div className="dialog-actions">
          <ReportButton onClick={() => onReport(verse)} />
          <button type="button" className="icon-button" aria-pressed={verse.starred}
            aria-label={verse.starred ? 'Remove bookmark' : 'Bookmark verse'} onClick={() => onStar(verse)}>
            <Bookmark size={18} fill={verse.starred ? 'currentColor' : 'none'} />
          </button>
          <button type="button" className="action-secondary" onClick={() => onNote(verse)}>
            <NotebookPen size={16} /> {verse.note ? 'Edit note' : 'Add note'}
          </button>
          <button type="button" className="action-secondary" onClick={() => onShare(verse)}>
            <Share2 size={16} /> Share card
          </button>
        </div>
      </article>;
    })}
  </ReaderDialog>;
}
