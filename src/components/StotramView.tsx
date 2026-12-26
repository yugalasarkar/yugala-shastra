import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Copy,
  Flag,
  Link2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { BookOrnament } from './BookOrnament';
import { followLink } from '../utils/readingLocation';
import type { VerseReference } from '../utils/savedVerses';

export interface StotramGroup {
  id: string;
  title: string;
  sanskrit: string;
  subtitle: string;
  accent: string;
  count: number;
}

export interface StotramMeta {
  id: string;
  group: string;
  order: number;
  titleSanskrit: string;
  titleTranslit: string;
  subtitle: string;
  author: string;
  metadata: string;
  metadataEnglish: string;
  frequency: number;
  excerpt: boolean;
  verseCount: number;
  hasTranslation: boolean;
}

export interface StotramVerse {
  num?: number | string;
  heading?: string;
  sanskrit: string;
  transliteration: string;
  translation?: string;
}

interface StotramAudioCredits {
  song: string;
  singer?: string;
  lyrics?: string;
  music?: string;
  recordingAndMixing?: string;
  label?: string;
  presentedBy?: string;
  links?: { label: string; url: string }[];
}

interface StotramDetail extends StotramMeta {
  youtubeId?: string;
  youtubeUrl?: string;
  audioCredits?: StotramAudioCredits;
  lyricsRightsNotice?: string;
  verses: StotramVerse[];
}

interface StotramCatalog {
  title: string;
  sanskritTitle: string;
  totalPrayers: number;
  totalVerses: number;
  groups: StotramGroup[];
  prayers: StotramMeta[];
}

const SAVED_KEY = 'yugala-book-stotram-saved-v1';

function readSaved(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function searchKey(value: string): string {
  return value
    .normalize('NFC')
    .toLowerCase()
    .replace(/\p{Script=Latin}\p{M}*/gu, (ch) => ch.normalize('NFD').replace(/\p{M}/gu, ''))
    .replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[\s-]+/g, ' ')
    .trim();
}

function toDevanagariDigits(num: number): string {
  const map = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

function buildAnchors(verses: StotramVerse[]) {
  const used = new Map<string, number>();
  return verses.map((verse, idx) => {
    const label = String(verse.num ?? '').trim();
    const base = label
      ? 'verse-' + label.replace(/^Śloka\s+/i, '').replace(/[^\p{L}\p{N}.-]/gu, '-')
      : `verse-${idx + 1}`;
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return { ...verse, anchor: count === 1 ? base : `${base}-${count}`, displayNum: label || String(idx + 1) };
  });
}

function LotusMark({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 48 28" width="34" height="20" fill="none" stroke={color} strokeWidth="1.4" aria-hidden="true">
      <path d="M24 23C18 18 17 10 24 3c7 7 6 15 0 20ZM24 23C13 23 9 17 8 9c8 0 14 5 16 14Zm0 0c11 0 15-6 16-14-8 0-14 5-16 14ZM6 22c5 4 11 5 18 2 7 3 13 2 18-2" />
    </svg>
  );
}

export function StotramView({
  slug,
  initialGroup,
  onNavigatePath,
  onBackHome,
  onReport,
}: {
  slug?: string;
  initialGroup?: string;
  onNavigatePath: (path: string) => void;
  onBackHome: () => void;
  onReport?: (verse: VerseReference) => void;
}) {
  const [catalog, setCatalog] = useState<StotramCatalog | null>(null);
  const [detail, setDetail] = useState<StotramDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeGroup, setActiveGroup] = useState(initialGroup || 'all');
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState<string[]>(readSaved);
  const [showIast, setShowIast] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [japaCount, setJapaCount] = useState(0);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setActiveGroup(initialGroup || 'all');
  }, [initialGroup]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    } catch {
      /* ignore storage errors */
    }
  }, [saved]);

  useEffect(() => {
    let alive = true;
    fetch('/data/stotram/catalog.json')
      .then((res) => {
        if (!res.ok) throw new Error('Could not load stotram catalog.');
        return res.json();
      })
      .then((data: StotramCatalog) => {
        if (alive) setCatalog(data);
      })
      .catch((err) => {
        if (alive) setError(err instanceof Error ? err.message : 'Load error.');
      })
      .finally(() => {
        if (alive && !slug) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!slug) {
      setDetail(null);
      setJapaCount(0);
      if (catalog) {
        const g = catalog.groups.find((item) => item.id === activeGroup);
        document.title = g
          ? `${g.title} Stotrams (${g.sanskrit}) · स्तोत्रसङ्ग्रहः | Yugala Shastra`
          : 'Stotram Library (स्तोत्रसङ्ग्रहः) · Rādhā, Kṛṣṇa, Yugala, Śiva, Pārvatī & Sarasvatī | Yugala Shastra';
      }
      return;
    }
    let alive = true;
    setLoading(true);
    setError('');
    setJapaCount(0);
    fetch(`/data/stotram/prayers/${encodeURIComponent(slug)}.json`)
      .then((res) => {
        if (!res.ok) throw new Error('Stotram not found.');
        return res.json();
      })
      .then((data: StotramDetail) => {
        if (!alive) return;
        setDetail(data);
        setShowTranslation(data.hasTranslation);
        document.title = `${data.titleTranslit} (${data.titleSanskrit}) | Stotram Library · Yugala Shastra`;
        window.scrollTo({ top: 0 });
        if (window.location.hash) {
          requestAnimationFrame(() => {
            try {
              const target = decodeURIComponent(window.location.hash.slice(1));
              document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } catch {
              /* ignore malformed hash */
            }
          });
        }
      })
      .catch((err) => {
        if (alive) {
          setDetail(null);
          setError(err instanceof Error ? err.message : 'Load error.');
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug, catalog, activeGroup]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(''), 2500);
    return () => window.clearTimeout(t);
  }, [notice]);

  const toggleSave = (id: string) => {
    setSaved((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => setNotice(label),
      () => setNotice('Copy unavailable'),
    );
  };

  const groups = catalog?.groups ?? [];
  const allPrayers = catalog?.prayers ?? [];

  const filteredByGroup = useMemo(() => {
    const q = searchKey(query);
    return groups.map((group) => {
      const items = allPrayers.filter((p) => {
        if (activeGroup === 'saved') {
          if (!saved.includes(p.id)) return false;
        } else if (activeGroup !== 'all' && p.group !== activeGroup) {
          return false;
        }
        if (p.group !== group.id) return false;
        if (!q) return true;
        const hay = searchKey(
          [p.titleSanskrit, p.titleTranslit, p.subtitle, p.author, p.id, group.title, group.sanskrit].join(' '),
        );
        return hay.includes(q);
      });
      return { group, items };
    });
  }, [groups, allPrayers, activeGroup, query, saved]);

  const visibleCount = filteredByGroup.reduce((sum, entry) => sum + entry.items.length, 0);

  // Reader mode
  if (slug) {
    if (loading) {
      return (
        <section className="stotram-shell">
          <p className="empty-note" role="status">
            Loading stotram…
          </p>
        </section>
      );
    }
    if (error || !detail) {
      return (
        <section className="stotram-shell">
          <div className="stotram-empty-card">
            <BookOrnament />
            <h1>Stotram not found</h1>
            <p>{error || 'The requested hymn could not be loaded.'}</p>
            <a
              className="action-primary"
              href="/stotram"
              onClick={(e) => followLink(e, () => onNavigatePath('/stotram'))}
            >
              <ArrowLeft size={16} /> Back to Stotram Library
            </a>
          </div>
        </section>
      );
    }

    const groupInfo = groups.find((g) => g.id === detail.group);
    const idx = allPrayers.findIndex((p) => p.id === detail.id);
    const prevPrayer = idx > 0 ? allPrayers[idx - 1] : undefined;
    const nextPrayer = idx >= 0 && idx < allPrayers.length - 1 ? allPrayers[idx + 1] : undefined;
    const verses = buildAnchors(detail.verses);
    const isSaved = saved.includes(detail.id);
    const accent = groupInfo?.accent ?? '#8b1e2d';

    return (
      <article className="stotram-shell stotram-reader" style={{ '--stotram-accent': accent } as React.CSSProperties}>
        <nav className="stotram-breadcrumb" aria-label="Breadcrumb">
          <a href="/" onClick={(e) => followLink(e, onBackHome)}>
            Library
          </a>
          <span aria-hidden="true">›</span>
          <a href="/stotram" onClick={(e) => followLink(e, () => onNavigatePath('/stotram'))}>
            स्तोत्राणि
          </a>
          {groupInfo && (
            <>
              <span aria-hidden="true">›</span>
              <a
                href={`/stotram?group=${groupInfo.id}`}
                onClick={(e) => followLink(e, () => onNavigatePath(`/stotram?group=${groupInfo.id}`))}
              >
                {groupInfo.title}
              </a>
            </>
          )}
          <span aria-hidden="true">›</span>
          <span aria-current="page">{detail.titleTranslit}</span>
        </nav>

        <header className="stotram-reader-head">
          <div className="stotram-reader-badge">
            <LotusMark color={accent} />
            <span>
              <span lang="sa">{groupInfo?.sanskrit}</span> · {groupInfo?.title}
            </span>
          </div>
          <h1 className="stotram-reader-sa" lang="sa">
            {detail.titleSanskrit}
          </h1>
          <p className="stotram-reader-en">{detail.titleTranslit}</p>
          {(detail.subtitle || detail.metadataEnglish) && (
            <p className="stotram-reader-sub">{detail.metadataEnglish || detail.subtitle}</p>
          )}
          <div className="stotram-reader-meta">
            {detail.author && <span>{detail.author}</span>}
            <span>{toDevanagariDigits(detail.verseCount)} श्लोकाः · {detail.verseCount} verses</span>
            {detail.excerpt && <span className="stotram-pill-note">Selection</span>}
          </div>

          <div className="stotram-toolbar" role="toolbar" aria-label="Reading controls">
            <button
              type="button"
              className={`stotram-tool-btn ${showIast ? 'is-on' : ''}`}
              onClick={() => setShowIast((v) => !v)}
            >
              IAST
            </button>
            {detail.hasTranslation && (
              <button
                type="button"
                className={`stotram-tool-btn ${showTranslation ? 'is-on' : ''}`}
                onClick={() => setShowTranslation((v) => !v)}
              >
                Meaning / हिन्दी
              </button>
            )}
            <div className="stotram-font-ctrl" aria-label="Text size">
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
                aria-label="Decrease text size"
              >
                <Minus size={14} />
              </button>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.min(1.5, Number((s + 0.1).toFixed(2))))}
                aria-label="Increase text size"
              >
                <Plus size={14} />
              </button>
            </div>
            <button
              type="button"
              className={`stotram-tool-btn ${isSaved ? 'is-on' : ''}`}
              onClick={() => toggleSave(detail.id)}
            >
              <Bookmark size={14} /> {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              className="stotram-tool-btn"
              onClick={() => copyText(`${window.location.origin}/stotram/${detail.id}`, 'Link copied')}
            >
              <Link2 size={14} /> Share
            </button>
            <div className="stotram-japa">
              <button type="button" className="stotram-japa-btn" onClick={() => setJapaCount((c) => c + 1)}>
                जप {japaCount > 0 ? `· ${japaCount}` : ''}
              </button>
              {japaCount > 0 && (
                <button
                  type="button"
                  className="stotram-japa-reset"
                  onClick={() => setJapaCount(0)}
                  aria-label="Reset counter"
                >
                  <RotateCcw size={13} />
                </button>
              )}
            </div>
          </div>
          {notice && (
            <p className="stotram-notice" role="status">
              {notice}
            </p>
          )}
        </header>

        {detail.youtubeId && (
          <section className="stotram-audio-card" aria-label="Listen while reading and official credits">
            <div className="stotram-audio-head">
              <span>
                <span lang="sa">श्रवणम्</span> · Listen along
              </span>
              <a
                href={detail.youtubeUrl || `https://www.youtube.com/watch?v=${detail.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open on YouTube ↗
              </a>
            </div>
            {detail.audioCredits && (
              <div className="stotram-credits">
                <p className="stotram-credits-title">
                  Official Recitation Credits · <strong>{detail.audioCredits.song}</strong>
                </p>
                <dl className="stotram-credits-grid">
                  {detail.audioCredits.singer && (
                    <div><dt>Singer</dt><dd>{detail.audioCredits.singer}</dd></div>
                  )}
                  {detail.audioCredits.lyrics && (
                    <div><dt>Lyrics</dt><dd>{detail.audioCredits.lyrics}</dd></div>
                  )}
                  {detail.audioCredits.music && (
                    <div><dt>Music</dt><dd>{detail.audioCredits.music}</dd></div>
                  )}
                  {detail.audioCredits.recordingAndMixing && (
                    <div><dt>Recording &amp; Mixing</dt><dd>{detail.audioCredits.recordingAndMixing}</dd></div>
                  )}
                  {detail.audioCredits.label && (
                    <div><dt>Music Label</dt><dd>{detail.audioCredits.label}</dd></div>
                  )}
                  {detail.audioCredits.presentedBy && (
                    <div><dt>Presented by</dt><dd>{detail.audioCredits.presentedBy}</dd></div>
                  )}
                </dl>
                {detail.audioCredits.links && detail.audioCredits.links.length > 0 && (
                  <div className="stotram-streaming-links" aria-label="Streaming platforms">
                    <span className="stotram-streaming-label">Stream on:</span>
                    {detail.audioCredits.links.map((item) => (
                      <a
                        key={item.label}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="stotram-stream-pill"
                      >
                        {item.label} ↗
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="stotram-audio-frame">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(detail.youtubeId)}?rel=0`}
                title={`${detail.titleTranslit} — recitation`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </section>
        )}

        <div className="stotram-verses" style={{ '--stotram-scale': fontScale } as React.CSSProperties}>
          {verses.map((verse, i) => {
            if (!verse.sanskrit && !verse.translation && verse.heading) {
              return (
                <h2 key={`${verse.anchor}-${i}`} className="stotram-section-heading">
                  {verse.heading}
                </h2>
              );
            }
            if (!verse.sanskrit && verse.translation) {
              if (!showTranslation) return null;
              return (
                <section id={verse.anchor} key={`${verse.anchor}-${i}`} className="stotram-verse-card">
                  <p className="stotram-translation" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
                    {verse.translation}
                  </p>
                </section>
              );
            }
            const shareUrl = `${window.location.origin}/stotram/${detail.id}#${verse.anchor}`;
            return (
              <section id={verse.anchor} key={`${verse.anchor}-${i}`} className="stotram-verse-card">
                <div className="stotram-verse-top">
                  <span className="stotram-verse-num">
                    {verse.heading ? `${verse.heading} · ` : ''}Śloka {verse.displayNum}
                  </span>
                  <div className="stotram-verse-actions">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          [verse.sanskrit, showIast ? verse.transliteration : '', showTranslation ? verse.translation : '']
                            .filter(Boolean)
                            .join('\n\n'),
                          'Verse copied',
                        )
                      }
                      aria-label={`Copy verse ${verse.displayNum}`}
                      title="Copy verse"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(shareUrl, 'Verse link copied')}
                      aria-label={`Copy link to verse ${verse.displayNum}`}
                      title="Copy verse link"
                    >
                      <Link2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="stotram-sanskrit" lang="sa">
                  {verse.sanskrit}
                </p>
                {showIast && verse.transliteration && (
                  <p className="stotram-iast">{verse.transliteration}</p>
                )}
                {showTranslation && verse.translation && (
                  <p className="stotram-translation">{verse.translation}</p>
                )}
              </section>
            );
          })}
        </div>

        {detail.lyricsRightsNotice && (
          <aside className="stotram-rights-note" aria-label="Hindi lyrics rights and removal notice">
            <p>{detail.lyricsRightsNotice}</p>
            {onReport && (
              <button
                type="button"
                className="action-secondary stotram-rights-btn"
                onClick={() =>
                  onReport({
                    bookId: `stotram/${detail.id}`,
                    granthaTitle: detail.titleSanskrit,
                    khandaId: 1,
                    khandaName: detail.titleTranslit,
                    adhyayaTitle: detail.titleTranslit,
                    chapter: 1,
                    verse: '',
                    verseLabel: 'Hindi lyrics rights / removal request',
                    shloka: '',
                    transliteration: '',
                  })
                }
              >
                <Flag size={15} aria-hidden="true" /> Report / Request edit or removal
              </button>
            )}
          </aside>
        )}

        <nav className="stotram-pager" aria-label="Adjacent stotrams">
          {prevPrayer ? (
            <a
              href={`/stotram/${prevPrayer.id}`}
              onClick={(e) => followLink(e, () => onNavigatePath(`/stotram/${prevPrayer.id}`))}
              className="stotram-pager-link"
            >
              <ArrowLeft size={16} />
              <span>
                <small>Previous</small>
                <strong lang="sa">{prevPrayer.titleSanskrit}</strong>
                <em>{prevPrayer.titleTranslit}</em>
              </span>
            </a>
          ) : (
            <span />
          )}
          {nextPrayer ? (
            <a
              href={`/stotram/${nextPrayer.id}`}
              onClick={(e) => followLink(e, () => onNavigatePath(`/stotram/${nextPrayer.id}`))}
              className="stotram-pager-link is-next"
            >
              <span>
                <small>Next</small>
                <strong lang="sa">{nextPrayer.titleSanskrit}</strong>
                <em>{nextPrayer.titleTranslit}</em>
              </span>
              <ArrowRight size={16} />
            </a>
          ) : (
            <span />
          )}
        </nav>
      </article>
    );
  }

  // Library Mode
  return (
    <section className="stotram-shell" aria-labelledby="stotram-library-title">
      <div className="entrance-copy stotram-hero">
        <BookOrnament />
        <p className="stotram-kicker" lang="sa">
          स्तोत्रसङ्ग्रहः
        </p>
        <h1 id="stotram-library-title">Stotram Library</h1>
        <p>
          Sacred Sanskrit stotrams, kavacas, aṣṭakams, sahasranāmas, and daily prayers in Devanāgarī and IAST —
          arranged for Śrī Rādhā, Śrī Kṛṣṇa, Yugala, Śiva, Pārvatī, and Sarasvatī.
        </p>
        <div className="stotram-search-wrap">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Sanskrit, IAST, title, deity, or composer…"
            aria-label="Search stotrams"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Deity filter tabs in exact canonical order */}
      <div className="shelf-category-filter stotram-group-tabs" role="tablist" aria-label="Stotram Deities">
        <button
          type="button"
          role="tab"
          aria-selected={activeGroup === 'all'}
          className={`shelf-tab-button ${activeGroup === 'all' ? 'active' : ''}`}
          onClick={() => {
            setActiveGroup('all');
            window.history.replaceState(null, '', '/stotram');
          }}
        >
          <span className="tab-sa" lang="sa">
            सर्वम्
          </span>
          <span className="tab-en">All ({catalog?.totalPrayers ?? 33})</span>
        </button>

        {groups.map((group) => {
          const isSelected = activeGroup === group.id;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`shelf-tab-button ${isSelected ? 'active' : ''}`}
              onClick={() => {
                setActiveGroup(group.id);
                window.history.replaceState(null, '', `/stotram?group=${group.id}`);
              }}
            >
              <span className="tab-sa" lang="sa">
                {group.sanskrit}
              </span>
              <span className="tab-en">
                {group.title}
                {group.count > 0 ? ` (${group.count})` : ''}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          role="tab"
          aria-selected={activeGroup === 'saved'}
          className={`shelf-tab-button ${activeGroup === 'saved' ? 'active' : ''}`}
          onClick={() => setActiveGroup('saved')}
        >
          <span className="tab-sa" lang="sa">
            रक्षितम्
          </span>
          <span className="tab-en">Saved ({saved.length})</span>
        </button>
      </div>

      {loading && <p className="empty-note">Loading stotrams…</p>}
      {error && <p className="empty-note">{error}</p>}

      {!loading && !error && (
        <div className="stotram-sections">
          {filteredByGroup.map(({ group, items }) => {
            const showEmptyDeity =
              !query &&
              (activeGroup === group.id || (activeGroup === 'all' && group.count === 0));
            if (items.length === 0 && !showEmptyDeity) return null;

            return (
              <section
                key={group.id}
                id={`group-${group.id}`}
                className="stotram-deity-section"
                style={{ '--stotram-accent': group.accent } as React.CSSProperties}
              >
                <div className="stotram-deity-header">
                  <LotusMark color={group.accent} />
                  <div>
                    <h2>
                      <span lang="sa">{group.sanskrit}</span>
                      <span className="stotram-deity-en">{group.title}</span>
                    </h2>
                    <p>{group.subtitle}</p>
                  </div>
                  <span className="stotram-deity-count">
                    {items.length > 0 ? `${toDevanagariDigits(items.length)} · ${items.length}` : 'शीघ्रम्'}
                  </span>
                </div>

                {items.length > 0 ? (
                  <div className="stotram-grid">
                    {items.map((prayer) => {
                      const isSaved = saved.includes(prayer.id);
                      return (
                        <article key={prayer.id} className="stotram-card">
                          <a
                            href={`/stotram/${prayer.id}`}
                            onClick={(e) => followLink(e, () => onNavigatePath(`/stotram/${prayer.id}`))}
                            className="stotram-card-link"
                          >
                            <div className="stotram-card-top">
                              <span className="stotram-card-index">{toDevanagariDigits(prayer.order)}</span>
                              {prayer.excerpt && <span className="stotram-pill-note">Selection</span>}
                            </div>
                            <h3 className="stotram-card-sa" lang="sa">
                              {prayer.titleSanskrit}
                            </h3>
                            <p className="stotram-card-en">{prayer.titleTranslit}</p>
                            {prayer.author && <p className="stotram-card-author">{prayer.author}</p>}
                            <div className="stotram-card-foot">
                              <span>
                                {toDevanagariDigits(prayer.verseCount)} श्लोकाः · {prayer.verseCount} verses
                              </span>
                              <ArrowRight size={15} aria-hidden="true" />
                            </div>
                          </a>
                          <button
                            type="button"
                            className={`stotram-card-save ${isSaved ? 'is-on' : ''}`}
                            onClick={() => toggleSave(prayer.id)}
                            aria-label={isSaved ? `Remove ${prayer.titleTranslit} from saved` : `Save ${prayer.titleTranslit}`}
                            title={isSaved ? 'Saved' : 'Save prayer'}
                          >
                            <Bookmark size={14} />
                          </button>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="stotram-coming-soon">
                    <p>
                      <span lang="sa">अस्मिन् विभागे प्रामाणिकानि {group.sanskrit}-स्तोत्राणि शीघ्रमेव योज्यन्ते ।</span>
                    </p>
                    <small>
                      Authentic verified {group.title} stotrams are queued for this section and will be added directly
                      from canonical Sanskrit sources.
                    </small>
                  </div>
                )}
              </section>
            );
          })}

          {visibleCount === 0 && (query || activeGroup === 'saved') && (
            <div className="stotram-empty-card">
              <p>
                {activeGroup === 'saved'
                  ? 'No saved stotrams yet. Tap the bookmark icon on any prayer to keep it here.'
                  : `No stotrams matched “${query}”.`}
              </p>
              <button
                type="button"
                className="action-primary"
                onClick={() => {
                  setQuery('');
                  setActiveGroup('all');
                }}
              >
                Show all stotrams
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
