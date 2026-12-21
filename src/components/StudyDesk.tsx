import { useEffect, useRef, useState } from "react";
import { ReaderDialog } from "./ReaderDialog";
import { VerseLookup } from "./VerseLookup";
import { preservesSource } from "../data/manjariWorks";
import { SanskritVerse } from "./SavedVerses";
import { libraryBooks, loadVerse } from "../utils/chapterContent";
import { libraryPath, type LibraryLocation } from "../utils/readingLocation";
import type { VerseReference, SavedVerse } from "../utils/savedVerses";
import { formatVerseReference } from "../utils/verseReference";
function StudyPane({
  initial,
  records,
  onSave,
  side,
}: {
  side: string;
  initial?: VerseReference;
  records: Record<string, SavedVerse>;
  onSave: (v: VerseReference, note: string) => void;
}) {
  const [verse, setVerse] = useState(initial);
  const [draft, setDraft] = useState(
    initial ? (records[libraryPath(initial)]?.note ?? "") : "",
  );
  const [status, setStatus] = useState("");
  const controller = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => controller.current?.abort(), []);
  async function open(l: LibraryLocation) {
    controller.current?.abort();
    const run = new AbortController();
    controller.current = run;
    setStatus("Loading verse…");
    try {
      const v = await loadVerse(l, run.signal);
      if (!run.signal.aborted) {
        setVerse(v);
        setDraft(records[libraryPath(v)]?.note ?? "");
        setStatus("");
      }
    } catch (e) {
      if (!run.signal.aborted)
        setStatus(e instanceof Error ? e.message : "Verse unavailable.");
    }
  }
  const book =
    libraryBooks.find((b) => b.id === verse?.bookId) ?? libraryBooks[0];
  const dirty = verse && draft !== (records[libraryPath(verse)]?.note ?? "");
  return (
    <section className="study-pane" aria-label={side}>
      <h3 className="study-side-name">{side}</h3>
      <VerseLookup
        books={libraryBooks}
        activeBook={book}
        onNavigate={(l) => {
          if (dirty && verse) onSave(verse, draft);
          void open(l);
        }}
      />
      <p role="status" className="dialog-detail">
        {status}
      </p>
      {verse ? (
        <>
          <a className="verse-permalink" href={libraryPath(verse)}>
            {formatVerseReference(
              book,
              verse.khandaId,
              verse.chapter,
              verse.verseLabel ?? verse.verse,
            )}
          </a>
          <SanskritVerse verse={verse} literal={preservesSource(verse.bookId)} />
          {verse.transliteration && (
            <p className="verse-iast" lang="sa-Latn">
              {verse.transliteration}
            </p>
          )}
          <label className="workspace-form">
            Personal note
            <textarea
              maxLength={4000}
              rows={5}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                onSave(verse, e.target.value);
              }}
              onBlur={() => dirty && onSave(verse, draft)}
            />
          </label>
          <p className="dialog-detail">
            {dirty ? "Saving…" : "Notes saved in this browser."}
          </p>
        </>
      ) : (
        <p className="empty-note">
          Choose a verse for this side of your study desk.
        </p>
      )}
    </section>
  );
}
export function StudyDesk({
  initial,
  records,
  onSave,
  onClose,
}: {
  initial?: VerseReference;
  records: Record<string, SavedVerse>;
  onSave: (v: VerseReference, note: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState(0);
  return (
    <ReaderDialog
      id="study-desk-title"
      title="Study desk"
      onClose={onClose}
      className="study-dialog"
    >
      <div className="study-tabs" role="tablist" aria-label="Study panes">
        {["First text", "Second text"].map((label, i) => (
          <button
            key={label}
            role="tab"
            aria-selected={tab === i}
            aria-controls={"study-pane-" + i}
            id={"study-tab-" + i}
            tabIndex={tab === i ? 0 : -1}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                setTab(1 - i);
                document.getElementById("study-tab-" + (1 - i))?.focus();
              }
            }}
            className="action-secondary"
            onClick={() => setTab(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="study-columns">
        {[0, 1].map((i) => (
          <div
            id={"study-pane-" + i}
            role="tabpanel"
            aria-labelledby={"study-tab-" + i}
            className={tab === i ? "study-active" : ""}
            key={i}
          >
            <StudyPane
              side={i === 0 ? "First text" : "Second text"}
              initial={i === 0 ? initial : undefined}
              records={records}
              onSave={onSave}
            />
          </div>
        ))}
      </div>
    </ReaderDialog>
  );
}
