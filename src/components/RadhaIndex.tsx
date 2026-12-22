import { useEffect, useState } from "react";
import { ReaderDialog } from "./ReaderDialog";
import {
  followLink,
  readLibraryPath,
  type LibraryLocation,
} from "../utils/readingLocation";
import { devanagariDisplay } from "../utils/versePresentation.mjs";
import { renderHighlightedText } from "../utils/highlightText";

interface RadhaEntry {
  url: string;
  title: string;
  text: string;
  kind: string;
  book: string;
  matchTier?: string;
  matchTierLabel?: string;
  matchedTerms?: string[];
}

interface RadhaProfile {
  label: string;
  sanskrit: string;
  includedDirect: string[];
  includedInflections: string[];
  includedCompounds: string[];
  includedEpithets: string[];
  patronymicForms: string[];
  excludedRoots: string[];
  scholarlyNote: string;
}

interface RadhaResponse {
  total: number;
  hasMore: boolean;
  bookCounts: { book: string; count: number }[];
  tierCounts: Record<string, number>;
  results: RadhaEntry[];
  nameProfile: RadhaProfile;
}

const TIERS = [
  { id: "all", label: "All matched" },
  { id: "direct", label: "Direct Name" },
  { id: "inflection", label: "Inflection / Rādhikā" },
  { id: "compound", label: "Compound (Samāsa)" },
  { id: "epithet", label: "Epithet" },
  { id: "patronymic", label: "Patronymic (राधेय)" },
];

export function RadhaIndex({
  onClose,
  onNavigate,
}: {
  onClose: () => void;
  onNavigate: (l: LibraryLocation) => void;
}) {
  const [data, setData] = useState<RadhaResponse>();
  const [items, setItems] = useState<RadhaEntry[]>([]);
  const [book, setBook] = useState("");
  const [tier, setTier] = useState("all");
  const [includeEpithets, setIncludeEpithets] = useState(true);
  const [includePatronymic, setIncludePatronymic] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [notice, setNotice] = useState("");

  async function load(offset = 0, append = false, overrides?: {
    book?: string;
    tier?: string;
    epithets?: boolean;
    patronymic?: boolean;
  }) {
    const b = overrides?.book !== undefined ? overrides.book : book;
    const t = overrides?.tier !== undefined ? overrides.tier : tier;
    const ep = overrides?.epithets ?? includeEpithets;
    const pat = overrides?.patronymic ?? includePatronymic;
    if (append) setLoadingMore(true);
    else setLoading(true);
    setNotice("");

    const params = new URLSearchParams({
      offset: String(offset),
      limit: "40",
      epithets: ep ? "1" : "0",
      patronymic: pat ? "1" : "0",
    });
    if (b) params.set("book", b);
    if (t && t !== "all") params.set("tier", t);

    try {
      const res = await fetch(`/api/library/radha-index?${params.toString()}`);
      if (!res.ok) throw new Error();
      const json: RadhaResponse = await res.json();
      setData(json);
      setItems((prev) => (append ? [...prev, ...json.results] : json.results));
    } catch {
      setNotice("Unable to load the Śrī Rādhā Rānī verification index right now.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    void load(0, false);
  }, []);

  const tc = data?.tierCounts ?? {};
  const coreTotal = (tc.direct ?? 0) + (tc.inflection ?? 0) + (tc.compound ?? 0);
  const exportUrl = `/api/library/radha-index?format=txt&epithets=${includeEpithets ? "1" : "0"}&patronymic=${includePatronymic ? "1" : "0"}${book ? `&book=${encodeURIComponent(book)}` : ""}${tier !== "all" ? `&tier=${encodeURIComponent(tier)}` : ""}`;

  async function copyLoaded() {
    const txt = items
      .map(
        (r, i) =>
          `${i + 1}. [${r.book}] ${r.title} (${r.matchTier || ""}: ${(r.matchedTerms || []).join(", ")}) — ${r.url}`,
      )
      .join("\n");
    if (!txt) return;
    await navigator.clipboard.writeText(txt);
    setNotice(`Copied ${items.length} citations to clipboard.`);
  }

  return (
    <ReaderDialog
      id="radha-index-title"
      title="Śrī Rādhā Rānī · Verified Citation Index"
      onClose={onClose}
      className="discovery-dialog radha-index-dialog"
    >
      <p className="dialog-detail">
        Transparent, auditable index of every occurrence of{" "}
        <strong lang="sa">श्रीराधारानी</strong> across all scriptures in Yugala
        Shastra — including exact inflections (<em>vibhakti</em>), compounds (
        <em>samāsa</em>), optional epithets, and strict per-occurrence exclusion
        of unrelated <span lang="sa">राध्</span> roots.
      </p>

      {data && (
        <div className="radha-kpi-grid" aria-label="Summary counts">
          <div className="radha-kpi">
            <strong>{coreTotal.toLocaleString()}</strong>
            <span>Direct · Inflection · Compound</span>
          </div>
          <div className="radha-kpi">
            <strong>{data.bookCounts.length}</strong>
            <span>Scriptures Matched</span>
          </div>
          <div className="radha-kpi">
            <strong>{(tc.epithet ?? 0).toLocaleString()}</strong>
            <span>Canonical Epithets</span>
          </div>
          <div className="radha-kpi">
            <strong>{(tc.patronymic ?? 0).toLocaleString()}</strong>
            <span>Separated राधेय / Patronymic</span>
          </div>
        </div>
      )}

      {data?.nameProfile && (
        <details className="radha-methodology">
          <summary>Methodology, included forms &amp; excluded false-positive roots</summary>
          <p>{data.nameProfile.scholarlyNote}</p>
          <p lang="sa">
            <strong>Direct:</strong> {data.nameProfile.includedDirect.join(" · ")}
          </p>
          <p lang="sa">
            <strong>Inflections / Rādhikā:</strong>{" "}
            {data.nameProfile.includedInflections.join(" · ")}
          </p>
          <p lang="sa">
            <strong>Sample compounds:</strong>{" "}
            {data.nameProfile.includedCompounds.join(" · ")}
          </p>
          <p lang="sa">
            <strong>Epithets (toggleable):</strong>{" "}
            {data.nameProfile.includedEpithets.join(" · ")}
          </p>
          <p lang="sa">
            <strong>Excluded false-positive stems:</strong>{" "}
            {data.nameProfile.excludedRoots.join(" · ")}
          </p>
        </details>
      )}

      <div className="smart-name-toggles radha-controls">
        <label>
          <input
            type="checkbox"
            checked={includeEpithets}
            onChange={(e) => {
              const next = e.target.checked;
              setIncludeEpithets(next);
              const nextTier = !next && tier === "epithet" ? "all" : tier;
              setTier(nextTier);
              void load(0, false, { epithets: next, tier: nextTier });
            }}
          />{" "}
          Include epithets
        </label>
        <label>
          <input
            type="checkbox"
            checked={includePatronymic}
            onChange={(e) => {
              const next = e.target.checked;
              setIncludePatronymic(next);
              const nextTier = !next && tier === "patronymic" ? "all" : tier;
              setTier(nextTier);
              void load(0, false, { patronymic: next, tier: nextTier });
            }}
          />{" "}
          Include राधेय (patronymic)
        </label>
        <button type="button" className="chip-btn" onClick={() => void copyLoaded()}>
          Copy loaded citations
        </button>
        <a className="chip-btn" href={exportUrl}>
          Download TXT report
        </a>
      </div>

      <div className="filter-chip-row" aria-label="Filter by match tier">
        {TIERS.map((tf) => {
          if (tf.id === "epithet" && !includeEpithets) return null;
          if (tf.id === "patronymic" && !includePatronymic) return null;
          const cnt = tf.id === "all" ? data?.total ?? 0 : tc[tf.id] ?? 0;
          return (
            <button
              key={tf.id}
              type="button"
              className={`filter-chip ${tier === tf.id ? "active" : ""}`}
              onClick={() => {
                setTier(tf.id);
                void load(0, false, { tier: tf.id });
              }}
            >
              {tf.label} <small>{cnt.toLocaleString()}</small>
            </button>
          );
        })}
      </div>

      {data && data.bookCounts.length > 0 && (
        <div className="filter-chip-row" aria-label="Filter by scripture">
          <button
            type="button"
            className={`filter-chip ${!book ? "active" : ""}`}
            onClick={() => {
              setBook("");
              void load(0, false, { book: "" });
            }}
          >
            All books
          </button>
          {data.bookCounts.map((bc) => (
            <button
              key={bc.book}
              type="button"
              className={`filter-chip ${book === bc.book ? "active" : ""}`}
              onClick={() => {
                setBook(bc.book);
                void load(0, false, { book: bc.book });
              }}
            >
              {bc.book} <small>{bc.count.toLocaleString()}</small>
            </button>
          ))}
        </div>
      )}

      {notice && (
        <p role="status" className="dialog-detail">
          {notice}
        </p>
      )}

      {loading ? (
        <p role="status" className="dialog-detail">
          Loading verified Śrī Rādhā Rānī citations…
        </p>
      ) : (
        <section className="search-section">
          <h3>
            Verified Ślokas{" "}
            <small>
              {items.length} of {(data?.total ?? 0).toLocaleString()}
            </small>
          </h3>
          <ol className="discovery-results">
            {items.map((r, i) => (
              <li key={r.url + "-" + i}>
                <small className="result-meta-line">
                  <span>{r.book}</span>
                  {r.matchTier && (
                    <span className={`tier-badge tier-${r.matchTier}`}>
                      {r.matchTierLabel || r.matchTier}
                    </span>
                  )}
                  {r.matchedTerms && r.matchedTerms.length > 0 && (
                    <span className="matched-forms" lang="sa">
                      {r.matchedTerms.slice(0, 4).join(" · ")}
                    </span>
                  )}
                </small>
                <a
                  href={r.url}
                  onClick={(e) => {
                    const url = new URL(r.url);
                    const parsed = readLibraryPath(url.pathname);
                    if (url.origin === "https://book.yugala.org" && parsed) {
                      followLink(e, () => {
                        onClose();
                        onNavigate(parsed);
                      });
                    }
                  }}
                >
                  <strong>{r.title}</strong>
                </a>
                <p>
                  {renderHighlightedText(
                    devanagariDisplay(r.text),
                    r.matchedTerms,
                  )}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {data?.hasMore && (
        <div className="load-more-wrap">
          <button
            type="button"
            className="action-primary"
            disabled={loadingMore}
            onClick={() => void load(items.length, true)}
          >
            {loadingMore
              ? "Loading more…"
              : `Load more (${((data.total ?? 0) - items.length).toLocaleString()} remaining)`}
          </button>
        </div>
      )}
    </ReaderDialog>
  );
}
