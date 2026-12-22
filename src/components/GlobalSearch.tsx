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
import { renderHighlightedText } from "../utils/highlightText";

interface Result {
  url: string;
  title: string;
  text: string;
  kind: string;
  book: string;
  matchedVia?: "exact" | "sandhi" | "smart-name";
  matchTier?: "direct" | "inflection" | "compound" | "epithet" | "patronymic";
  matchTierLabel?: string;
  matchedTerms?: string[];
}

interface BookCount {
  book: string;
  count: number;
}

interface SandhiMeta {
  enabled: boolean;
  terms: string[];
  sutras: { word1: string; word2: string; result: string; sutra: string; type?: string }[];
  splits: { left: string; right: string; sutra?: string; type?: string }[];
}

const TIER_FILTERS: { id: string; label: string }[] = [
  { id: "all", label: "All" },
  { id: "direct", label: "Direct Name" },
  { id: "inflection", label: "Inflection" },
  { id: "compound", label: "Compound" },
  { id: "epithet", label: "Epithet" },
  { id: "patronymic", label: "Patronymic (राधेय)" },
];

export function GlobalSearch({
  onClose,
  onNavigate,
  onOpenRadhaIndex,
}: {
  onClose: () => void;
  onNavigate: (l: LibraryLocation) => void;
  onOpenRadhaIndex?: () => void;
}) {
  const [query, setQuery] = useState(
    () => new URLSearchParams(location.search).get("q") ?? "",
  );
  const [useSandhi, setUseSandhi] = useState(true);
  const [includeEpithets, setIncludeEpithets] = useState(true);
  const [includePatronymic, setIncludePatronymic] = useState(false);
  const [activeBook, setActiveBook] = useState("");
  const [activeTier, setActiveTier] = useState("all");
  const [mode, setMode] = useState<"standard" | "smart-name">("standard");
  const [bookCounts, setBookCounts] = useState<BookCount[]>([]);
  const [tierCounts, setTierCounts] = useState<Record<string, number>>({});
  const [exclusions, setExclusions] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sandhiMeta, setSandhiMeta] = useState<SandhiMeta>();
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState("");
  const controller = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => controller.current?.abort(), []);

  async function runSearch(opts?: {
    sandhi?: boolean;
    book?: string;
    tier?: string;
    epithets?: boolean;
    patronymic?: boolean;
    offset?: number;
    append?: boolean;
  }) {
    const sandhiActive = opts?.sandhi ?? useSandhi;
    const book = opts?.book !== undefined ? opts.book : activeBook;
    const tier = opts?.tier !== undefined ? opts.tier : activeTier;
    const epithets = opts?.epithets ?? includeEpithets;
    const patronymic = opts?.patronymic ?? includePatronymic;
    const offset = opts?.offset ?? 0;
    const append = opts?.append ?? false;

    const term = query.trim();
    if (term.length < 2) {
      setStatus("Enter at least two characters.");
      return;
    }

    if (!append) {
      controller.current?.abort();
      setResults([]);
      setSandhiMeta(undefined);
      setStatus(
        sandhiActive
          ? "Searching across all scriptures…"
          : "Searching scriptures, books and research…",
      );
    } else {
      setLoadingMore(true);
    }

    const run = new AbortController();
    controller.current = run;

    const reference =
      offset === 0
        ? parseVerseReference(term, libraryBooks[0], libraryBooks)
        : undefined;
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

    const params = new URLSearchParams({
      q: term,
      sandhi: sandhiActive ? "1" : "0",
      epithets: epithets ? "1" : "0",
      patronymic: patronymic ? "1" : "0",
      offset: String(offset),
      limit: "40",
    });
    if (book) params.set("book", book);
    if (tier && tier !== "all") params.set("tier", tier);

    try {
      const response = await fetch(`/api/library/search?${params.toString()}`, {
        signal: run.signal,
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!run.signal.aborted) {
        const nextMode = data.mode === "smart-name" ? "smart-name" : "standard";
        setMode(nextMode);
        setBookCounts(data.bookCounts || []);
        setTierCounts(data.tierCounts || {});
        setExclusions(data.exclusions || []);
        setTotal(Number(data.total ?? data.results.length));
        setHasMore(Boolean(data.hasMore));
        setSandhiMeta(data.sandhi);
        setResults((prev) =>
          append ? [...prev, ...data.results] : [...direct, ...data.results],
        );
        const shownCount =
          (append ? results.length : direct.length) + data.results.length;
        const tot = Number(data.total ?? data.results.length);
        setStatus(
          nextMode === "smart-name"
            ? `${tot.toLocaleString()} verified verses found across ${(data.bookCounts || []).length} books (showing ${Math.min(shownCount, tot || shownCount)}).`
            : `${tot.toLocaleString()} verse matches${book ? ` in ${book}` : ""}${data.hasMore ? ` (showing first ${shownCount})` : ""}.`,
        );
      }
    } catch {
      if (!run.signal.aborted) {
        if (!append) setResults(direct);
        setStatus(
          "Search is unavailable. Check your connection and try again.",
        );
      }
    } finally {
      if (!run.signal.aborted) setLoadingMore(false);
    }
  }

  useEffect(() => {
    if (query.trim()) void runSearch();
  }, []);

  const groups = [
    ["reference", "Direct reference"],
    ["book", "Books"],
    ["research", "Research"],
    ["verse", "Ślokas"],
  ];

  const hasSandhiDetails = Boolean(
    sandhiMeta?.enabled &&
      (sandhiMeta.sutras.length > 0 ||
        sandhiMeta.splits.length > 0 ||
        sandhiMeta.terms.length > 0),
  );

  const loadedVersesCount = results.filter((r) => r.kind === "verse").length;

  async function copyCitations() {
    const lines = results
      .filter((r) => r.kind === "verse")
      .map(
        (r, i) =>
          `${i + 1}. [${r.book}] ${r.title}${r.matchTier ? ` (${r.matchTier})` : ""} — ${r.url}`,
      )
      .join("\n");
    if (!lines) return;
    await navigator.clipboard.writeText(lines);
    setStatus(`Copied ${loadedVersesCount} citations to clipboard.`);
  }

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
          setActiveBook("");
          setActiveTier("all");
          void runSearch({ book: "", tier: "all", offset: 0, append: false });
        }}
      >
        <label htmlFor="global-query">
          A word, sacred name, phrase or reference across the whole library
        </label>
        <div className="inline-fields">
          <input
            id="global-query"
            type="search"
            autoFocus
            value={query}
            placeholder="राधा · Radha Rani · यथा उदकम् · धर्म · Gita 7.3"
            onChange={(e) => {
              controller.current?.abort();
              setQuery(e.target.value);
              setStatus("");
              setResults([]);
              setBookCounts([]);
              setTierCounts({});
              setActiveBook("");
              setActiveTier("all");
              setTotal(0);
              setHasMore(false);
              setMode("standard");
              setSandhiMeta(undefined);
            }}
          />
          <button className="action-primary">Search</button>
        </div>
        <div className="search-options-row">
          <label className="sandhi-toggle">
            <input
              type="checkbox"
              checked={useSandhi}
              onChange={(e) => {
                const next = e.target.checked;
                setUseSandhi(next);
                if (query.trim().length >= 2)
                  void runSearch({ sandhi: next, offset: 0, append: false });
              }}
            />
            <span>Pāṇini Sandhi</span>
          </label>
          <button
            type="button"
            className="chip-link"
            onClick={() => {
              setQuery("राधा");
              setActiveBook("");
              setActiveTier("all");
              if (onOpenRadhaIndex) {
                onClose();
                onOpenRadhaIndex();
              } else {
                location.href = "/radha-index";
              }
            }}
          >
            Open Śrī Rādhā Rānī Verification Index →
          </button>
        </div>
      </form>

      <p role="status" className="dialog-detail">
        {status}
      </p>

      {mode === "smart-name" && (
        <aside className="smart-name-banner" aria-label="Smart name verification">
          <div className="smart-name-header">
            <strong>Śrī Rādhā Rānī Smart Verification</strong>
            <div className="smart-name-toggles">
              <label>
                <input
                  type="checkbox"
                  checked={includeEpithets}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setIncludeEpithets(next);
                    if (!next && activeTier === "epithet") setActiveTier("all");
                    void runSearch({
                      epithets: next,
                      tier: !next && activeTier === "epithet" ? "all" : activeTier,
                      offset: 0,
                      append: false,
                    });
                  }}
                />{" "}
                Include epithets ({(tierCounts.epithet ?? 0).toLocaleString()})
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={includePatronymic}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setIncludePatronymic(next);
                    if (!next && activeTier === "patronymic") setActiveTier("all");
                    void runSearch({
                      patronymic: next,
                      tier: !next && activeTier === "patronymic" ? "all" : activeTier,
                      offset: 0,
                      append: false,
                    });
                  }}
                />{" "}
                Include राधेय / patronymic ({(tierCounts.patronymic ?? 0).toLocaleString()})
              </label>
            </div>
          </div>
          {exclusions.length > 0 && (
            <p className="smart-name-excl" lang="sa">
              Excluded false-positive roots (per occurrence):{" "}
              {exclusions.slice(0, 12).join(", ")}…
            </p>
          )}
          <div className="smart-name-actions">
            <button type="button" className="chip-btn" onClick={() => void copyCitations()}>
              Copy loaded citations
            </button>
            <a
              className="chip-btn"
              href={`/api/library/radha-index?format=txt&epithets=${includeEpithets ? "1" : "0"}&patronymic=${includePatronymic ? "1" : "0"}${activeBook ? `&book=${encodeURIComponent(activeBook)}` : ""}${activeTier !== "all" ? `&tier=${encodeURIComponent(activeTier)}` : ""}`}
            >
              Export TXT report
            </a>
          </div>
        </aside>
      )}

      {mode === "smart-name" && (
        <div className="filter-chip-row" aria-label="Filter by match tier">
          {TIER_FILTERS.map((tf) => {
            if (tf.id === "epithet" && !includeEpithets) return null;
            if (tf.id === "patronymic" && !includePatronymic) return null;
            const cnt = tf.id === "all" ? total : tierCounts[tf.id] ?? 0;
            return (
              <button
                key={tf.id}
                type="button"
                className={`filter-chip ${activeTier === tf.id ? "active" : ""}`}
                onClick={() => {
                  setActiveTier(tf.id);
                  void runSearch({ tier: tf.id, offset: 0, append: false });
                }}
              >
                {tf.label} <small>{cnt.toLocaleString()}</small>
              </button>
            );
          })}
        </div>
      )}

      {bookCounts.length > 0 && (
        <div className="filter-chip-row" aria-label="Filter by scripture">
          <button
            type="button"
            className={`filter-chip ${!activeBook ? "active" : ""}`}
            onClick={() => {
              setActiveBook("");
              void runSearch({ book: "", offset: 0, append: false });
            }}
          >
            All books
          </button>
          {bookCounts.map((bc) => (
            <button
              key={bc.book}
              type="button"
              className={`filter-chip ${activeBook === bc.book ? "active" : ""}`}
              onClick={() => {
                setActiveBook(bc.book);
                void runSearch({ book: bc.book, offset: 0, append: false });
              }}
            >
              {bc.book} <small>{bc.count.toLocaleString()}</small>
            </button>
          ))}
        </div>
      )}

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
              {sp.left} + {sp.right}
              {sp.sutra ? ` (${sp.sutra})` : ""}
            </span>
          ))}
          {sandhiMeta.sutras.length === 0 &&
            sandhiMeta.splits.length === 0 &&
            sandhiMeta.terms.length > 0 && (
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
              {label}{" "}
              <small>
                {kind === "verse" && total > group.length
                  ? `${group.length} of ${total.toLocaleString()}`
                  : group.length}
              </small>
            </h3>
            <ol className="discovery-results">
              {group.map((result, index) => (
                <li key={result.url + "-" + index}>
                  <small className="result-meta-line">
                    <span>
                      {libraryBooks.find((book) => book.id === result.book)
                        ?.title ||
                        result.book ||
                        new URL(result.url).hostname}
                    </span>
                    {result.matchTier && (
                      <span className={`tier-badge tier-${result.matchTier}`}>
                        {result.matchTierLabel || result.matchTier}
                      </span>
                    )}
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
                  <p>
                    {renderHighlightedText(
                      devanagariDisplay(result.text),
                      result.matchedTerms,
                    )}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        );
      })}

      {hasMore && (
        <div className="load-more-wrap">
          <button
            type="button"
            className="action-primary"
            disabled={loadingMore}
            onClick={() =>
              void runSearch({ offset: loadedVersesCount, append: true })
            }
          >
            {loadingMore
              ? "Loading more…"
              : `Load more (${(total - loadedVersesCount).toLocaleString()} remaining)`}
          </button>
        </div>
      )}
    </ReaderDialog>
  );
}
