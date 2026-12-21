import { useEffect, useRef, useState } from "react";
import { ReaderDialog } from "./ReaderDialog";
import { libraryBooks } from "../utils/chapterContent";
import { parseVerseReference } from "../utils/verseReference";
import {
  libraryPath,
  readLibraryPath,
  followLink,
  type LibraryLocation,
} from "../utils/readingLocation";
import { devanagariDisplay } from "../utils/versePresentation.mjs";

interface Result {
  url: string;
  title: string;
  text: string;
  kind: string;
  book: string;
  matchedVia?: "exact" | "sandhi";
}

interface SandhiMeta {
  enabled: boolean;
  terms: string[];
  sutras: { word1: string; word2: string; result: string; sutra: string; type?: string }[];
  splits: { left: string; right: string; sutra?: string; type?: string }[];
}

export function GlobalSearch({
  onClose,
  onNavigate,
}: {
  onClose: () => void;
  onNavigate: (l: LibraryLocation) => void;
}) {
  const [query, setQuery] = useState(
    () => new URLSearchParams(location.search).get("q") ?? "",
  );
  const [useSandhi, setUseSandhi] = useState(true);
  const [sandhiMeta, setSandhiMeta] = useState<SandhiMeta>();
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState("");
  const controller = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => controller.current?.abort(), []);

  async function search(sandhiOverride?: boolean) {
    const sandhiActive = sandhiOverride ?? useSandhi;
    controller.current?.abort();
    const run = new AbortController();
    controller.current = run;
    const term = query.trim();
    if (term.length < 2) {
      setStatus("Enter at least two characters.");
      return;
    }
    setResults([]);
    setSandhiMeta(undefined);
    setStatus(sandhiActive ? "Searching with Pāṇini Sandhi engine…" : "Searching scriptures, books and research…");
    const reference = parseVerseReference(term, libraryBooks[0], libraryBooks);
    const direct: Result[] = reference
      ? [
          {
            url: "https://book.yugala.org" + libraryPath(reference),
            title: term,
            text: "Open this verse reference",
            kind: "reference",
            book: "",
          },
        ]
      : [];
    try {
      const response = await fetch(
        `/api/library/search?q=${encodeURIComponent(term)}&sandhi=${sandhiActive ? "1" : "0"}`,
        { signal: run.signal },
      );
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!run.signal.aborted) {
        setResults([...direct, ...data.results]);
        setSandhiMeta(data.sandhi);
        setStatus(
          data.truncated
            ? "Showing the first matches in each collection. Refine your search for more."
            : data.results.length + direct.length + " results",
        );
      }
    } catch {
      if (!run.signal.aborted) {
        setResults(direct);
        setStatus(
          "Search is unavailable. Check your connection and try again.",
        );
      }
    }
  }

  useEffect(() => {
    if (query.trim()) void search();
  }, []);

  const groups = [
    ["reference", "Direct reference"],
    ["book", "Books"],
    ["research", "Research"],
    ["verse", "Ślokas"],
  ];

  const hasSandhiDetails = Boolean(
    sandhiMeta?.enabled &&
      (sandhiMeta.sutras.length > 0 || sandhiMeta.splits.length > 0 || sandhiMeta.terms.length > 0),
  );

  return (
    <ReaderDialog
      id="global-search-title"
      title="Search Yugala"
      onClose={onClose}
      className="discovery-dialog"
    >
      <form
        className="workspace-form"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <label htmlFor="global-query">
          A word, phrase or reference across the whole project
        </label>
        <div className="inline-fields">
          <input
            id="global-query"
            type="search"
            autoFocus
            value={query}
            placeholder="यथा उदकम् · yathodakam · धर्म · Gita 7.3"
            onChange={(e) => {
              controller.current?.abort();
              setQuery(e.target.value);
              setStatus("");
              setResults([]);
              setSandhiMeta(undefined);
            }}
          />
          <button className="action-primary">Search</button>
        </div>
        <label className="sandhi-toggle">
          <input
            type="checkbox"
            checked={useSandhi}
            onChange={(e) => {
              const next = e.target.checked;
              setUseSandhi(next);
              if (query.trim().length >= 2) void search(next);
            }}
          />
          <span>Pāṇini Sandhi-aware search (automatic join &amp; viccheda)</span>
        </label>
      </form>
      <p role="status" className="dialog-detail">
        {status}
      </p>
      {hasSandhiDetails && sandhiMeta && (
        <aside className="sandhi-banner" aria-label="Pāṇini Sandhi expansions">
          <strong>Pāṇini Sandhi</strong>
          {sandhiMeta.sutras.map((s, i) => (
            <span key={"su" + i} lang="sa">
              {s.word1} + {s.word2} → <b>{s.result}</b> ({s.sutra})
            </span>
          ))}
          {sandhiMeta.splits.map((sp, i) => (
            <span key={"sp" + i} lang="sa">
              {sp.left} + {sp.right}{sp.sutra ? ` (${sp.sutra})` : ""}
            </span>
          ))}
          {sandhiMeta.sutras.length === 0 && sandhiMeta.splits.length === 0 && sandhiMeta.terms.length > 0 && (
            <span lang="sa">Expanded stems: {sandhiMeta.terms.join(" · ")}</span>
          )}
        </aside>
      )}
      {groups.map(([kind, label]) => {
        const group = results.filter((result) => result.kind === kind);
        if (!group.length) return null;
        return (
          <section className="search-section" key={kind}>
            <h3>
              {label} <small>{group.length}</small>
            </h3>
            <ol className="discovery-results">
              {group.map((result, index) => (
                <li key={result.url + "-" + index}>
                  <small>
                    {libraryBooks.find((book) => book.id === result.book)?.title ||
                      result.book ||
                      new URL(result.url).hostname}
                    {result.matchedVia === "sandhi" && (
                      <span className="sandhi-badge">Sandhi match</span>
                    )}
                  </small>
                  <a
                    href={result.url}
                    onClick={(e) => {
                      const url = new URL(result.url);
                      const parsed = readLibraryPath(url.pathname);
                      if (url.origin === "https://book.yugala.org" && parsed)
                        followLink(e, () => {
                          onClose();
                          onNavigate(parsed);
                        });
                    }}
                  >
                    <strong>{result.title}</strong>
                  </a>
                  <p>{devanagariDisplay(result.text)}</p>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </ReaderDialog>
  );
}
