import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useHistory } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

const RECENT_STORAGE_KEY = 'penguins_search_recent_v1';
const MAX_RECENT = 5;
const MAX_RESULTS = 24;

const QUICK_LINKS = [
  { title: "Penguins' Eggs — CLI Remastering Engine", badge: 'Eggs', url: '/docs/eggs' },
  { title: 'Penguins Chef — YAML Provisioning Recipes', badge: 'Chef', url: '/docs/chef' },
  { title: 'Penguins Wizard — Guided TUI Dashboard', badge: 'Wizard', url: '/docs/eggs/wizard' },
  { title: 'Penguins Lab — Multi-Arch QEMU/KVM Orchestrator', badge: 'Lab', url: '/docs/lab' },
];

/** Strip diacritics for accent-insensitive search while keeping character length 1:1 for highlights */
function foldAccents(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Highlights query tokens inside text without dangerouslySetInnerHTML */
function HighlightedText({ text, tokens }) {
  if (!text || !tokens.length) {
    return text || null;
  }

  const foldedText = foldAccents(text);
  const ranges = [];

  for (const token of tokens) {
    if (!token) continue;
    let startIdx = 0;
    while (startIdx < foldedText.length) {
      const idx = foldedText.indexOf(token, startIdx);
      if (idx === -1) break;
      ranges.push([idx, idx + token.length]);
      startIdx = idx + token.length;
    }
  }

  if (!ranges.length) {
    return text;
  }

  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [ranges[0]];
  for (let i = 1; i < ranges.length; i += 1) {
    const prev = merged[merged.length - 1];
    const curr = ranges[i];
    if (curr[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }

  const parts = [];
  let cursor = 0;
  merged.forEach(([start, end], idx) => {
    if (start > cursor) {
      parts.push(text.slice(cursor, start));
    }
    parts.push(
      <mark key={idx} className={styles.highlight}>
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }
  return parts;
}

/** Extracts a concise snippet centered around the first matching token */
function buildSnippet(content, tokens, maxLen = 135) {
  if (!content) return '';
  if (!tokens.length) {
    return content.length > maxLen ? `${content.slice(0, maxLen).trim()}…` : content;
  }
  const folded = foldAccents(content);
  let firstHit = -1;
  for (const token of tokens) {
    const idx = folded.indexOf(token);
    if (idx !== -1 && (firstHit === -1 || idx < firstHit)) {
      firstHit = idx;
    }
  }
  if (firstHit <= 45) {
    return content.length > maxLen ? `${content.slice(0, maxLen).trim()}…` : content;
  }
  let start = Math.max(0, firstHit - 40);
  const spaceAfterStart = content.indexOf(' ', start);
  if (spaceAfterStart !== -1 && spaceAfterStart < firstHit) {
    start = spaceAfterStart + 1;
  }
  const slice = content.slice(start, start + maxLen).trim();
  return `${start > 0 ? '…' : ''}${slice}${start + maxLen < content.length ? '…' : ''}`;
}

/** Scores and ranks prepared index items against query tokens */
function searchIndex(preparedIndex, rawQuery) {
  const normalizedQuery = foldAccents(rawQuery.trim());
  if (!normalizedQuery) return [];

  const tokens = Array.from(
    new Set(normalizedQuery.split(/\s+/).filter((t) => t.length >= 1)),
  );
  if (!tokens.length) return [];

  const scored = [];

  for (const item of preparedIndex) {
    let score = 0;
    let matchedAll = true;

    for (const token of tokens) {
      const inTitle = item._ft.indexOf(token);
      const inHeading = item._fh.indexOf(token);
      const inTags = item._fg.indexOf(token);
      const inBody = item._fc.indexOf(token);

      if (inTitle === -1 && inHeading === -1 && inTags === -1 && inBody === -1) {
        matchedAll = false;
        break;
      }

      const wordBoundaryRegex = new RegExp(`(^|[\\s/_.-])${escapeRegExp(token)}`);

      if (inTitle !== -1) {
        score += 45;
        if (inTitle === 0) score += 20;
        else if (wordBoundaryRegex.test(item._ft)) score += 12;
      }
      if (inHeading !== -1) {
        score += 38;
        if (inHeading === 0) score += 16;
        else if (wordBoundaryRegex.test(item._fh)) score += 10;
      }
      if (inTags !== -1) {
        score += 22;
      }
      if (inBody !== -1) {
        score += 10;
        if (wordBoundaryRegex.test(item._fc)) score += 5;
      }
    }

    if (!matchedAll) continue;

    // Bonus for exact phrase match
    if (tokens.length > 1) {
      if (item._ft.includes(normalizedQuery)) score += 35;
      if (item._fh.includes(normalizedQuery)) score += 30;
      if (item._fc.includes(normalizedQuery)) score += 18;
    }

    // Slight boost for docs over older blog posts when scores tie
    if (item.k === 'docs') {
      score += 6;
    }

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return {
    tokens,
    hits: scored.slice(0, MAX_RESULTS).map((entry) => entry.item),
  };
}

function SearchIcon({ className }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={className}>
      <path
        d="M14.386 14.386l4.0877 4.0877-4.0877-4.0877c-2.9418 2.9419-7.7115 2.9419-10.6533 0-2.9419-2.9418-2.9419-7.7115 0-10.6533 2.9418-2.9419 7.7115-2.9419 10.6533 0 2.9419 2.9418 2.9419 7.7115 0 10.6533z"
        stroke="currentColor"
        fill="none"
        fillRule="evenodd"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function PageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M17 6v12c0 .52-.2 1-1 1H4c-.7 0-1-.33-1-1V2c0-.55.42-1 1-1h8l5 5zM14 8h-3.13c-.51 0-.87-.34-.87-.87V4"
        stroke="currentColor"
        fill="none"
        fillRule="evenodd"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function HashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M13 13h4-4V8H7v5h6v4-4H7V8H3h4V3v5h6V3v5h4-4v5zm-6 0v4-4H3h4z"
        stroke="currentColor"
        fill="none"
        fillRule="evenodd"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function EnterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
      <g
        stroke="currentColor"
        fill="none"
        fillRule="evenodd"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5">
        <path d="M18 3v4c0 2-2 4-4 4H2" />
        <path d="M8 17l-6-6 6-6" />
      </g>
    </svg>
  );
}

let indexCachePromise = null;

export default function SearchBar() {
  const history = useHistory();
  const indexUrl = useBaseUrl('/search-index.json');

  const [isOpen, setIsOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [query, setQuery] = useState('');
  const [preparedIndex, setPreparedIndex] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentItems, setRecentItems] = useState([]);

  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));
    }
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) {
        setRecentItems(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const ensureIndexLoaded = useCallback(() => {
    if (preparedIndex) return;
    if (!indexCachePromise) {
      setIsLoading(true);
      indexCachePromise = fetch(indexUrl)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((rawList) =>
          rawList.map((entry) => ({
            ...entry,
            _ft: foldAccents(entry.t || ''),
            _fh: foldAccents(entry.h || ''),
            _fg: foldAccents((entry.g || []).join(' ')),
            _fc: foldAccents(entry.c || ''),
          })),
        )
        .catch(() => {
          indexCachePromise = null;
          return [];
        });
    }
    indexCachePromise.then((prepared) => {
      setPreparedIndex(prepared);
      setIsLoading(false);
    });
  }, [indexUrl, preparedIndex]);

  const openModal = useCallback(() => {
    ensureIndexLoaded();
    setIsOpen(true);
    setActiveIndex(0);
  }, [ensureIndexLoaded]);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Global Ctrl+K / Cmd+K and '/' shortcut
  useEffect(() => {
    function handleGlobalKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (isOpen) {
          closeModal();
        } else {
          openModal();
        }
        return;
      }

      if (
        !isOpen &&
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        const tag = document.activeElement?.tagName;
        const isEditable =
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          document.activeElement?.isContentEditable;
        if (!isEditable) {
          event.preventDefault();
          openModal();
        }
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isOpen, openModal, closeModal]);

  // Focus input & lock body scroll while open
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 10);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const searchOutput = useMemo(() => {
    if (!preparedIndex || !query.trim()) {
      return { tokens: [], hits: [] };
    }
    return searchIndex(preparedIndex, query);
  }, [preparedIndex, query]);

  // Split hits into Documentation and Blog groups while preserving flat index order for arrow keys
  const { groupedSections, flatItems } = useMemo(() => {
    if (!query.trim()) {
      const items = [];
      const sections = [];

      if (recentItems.length > 0) {
        const start = items.length;
        recentItems.forEach((r) => items.push({ ...r, _isRecent: true }));
        sections.push({
          label: 'Recent',
          items: items.slice(start),
          startIndex: start,
        });
      }

      const quickStart = items.length;
      QUICK_LINKS.forEach((q) =>
        items.push({
          u: q.url,
          t: q.title,
          h: '',
          k: 'docs',
          b: q.badge,
          _isQuick: true,
        }),
      );
      sections.push({
        label: 'Documentation',
        items: items.slice(quickStart),
        startIndex: quickStart,
      });

      return { groupedSections: sections, flatItems: items };
    }

    const docHits = searchOutput.hits.filter((h) => h.k === 'docs');
    const blogHits = searchOutput.hits.filter((h) => h.k === 'blog');
    const sections = [];
    const ordered = [];

    if (docHits.length > 0) {
      sections.push({
        label: 'Documentation',
        items: docHits,
        startIndex: 0,
      });
      ordered.push(...docHits);
    }
    if (blogHits.length > 0) {
      sections.push({
        label: 'Blog',
        items: blogHits,
        startIndex: ordered.length,
      });
      ordered.push(...blogHits);
    }

    return { groupedSections: sections, flatItems: ordered };
  }, [query, recentItems, searchOutput.hits]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Keep active item visible inside scrollable results container
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-hit-index="${activeIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  const saveRecent = useCallback((item) => {
    const entry = {
      u: item.u,
      t: item.t,
      h: item.h || '',
      k: item.k || 'docs',
      b: item.b || '',
    };
    setRecentItems((prev) => {
      const next = [entry, ...prev.filter((x) => x.u !== entry.u)].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const removeRecent = useCallback((event, url) => {
    event.stopPropagation();
    event.preventDefault();
    setRecentItems((prev) => {
      const next = prev.filter((x) => x.u !== url);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const navigateToItem = useCallback(
    (item) => {
      if (!item) return;
      saveRecent(item);
      closeModal();

      const [targetPath, targetHash] = item.u.split('#');
      const isSamePage =
        typeof window !== 'undefined' &&
        window.location.pathname.replace(/\/$/, '') === targetPath.replace(/\/$/, '');

      history.push(item.u);

      if (targetHash && typeof document !== 'undefined') {
        window.setTimeout(
          () => {
            const el = document.getElementById(decodeURIComponent(targetHash));
            if (el) {
              el.scrollIntoView({ behavior: isSamePage ? 'smooth' : 'auto' });
            }
          },
          isSamePage ? 20 : 120,
        );
      }
    },
    [closeModal, history, saveRecent],
  );

  function handleModalKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (query) {
        setQuery('');
      } else {
        closeModal();
      }
      return;
    }

    if (!flatItems.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      navigateToItem(flatItems[activeIndex]);
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.searchButton}
        onClick={openModal}
        onMouseEnter={ensureIndexLoaded}
        onFocus={ensureIndexLoaded}
        aria-label="Search">
        <span className={styles.searchButtonContainer}>
          <SearchIcon className={styles.searchButtonIcon} />
          <span className={styles.searchButtonPlaceholder}>Search</span>
        </span>
        <span className={styles.searchButtonKeys} aria-hidden="true">
          <kbd className={styles.searchButtonKey}>{isMac ? '⌘' : 'Ctrl'}</kbd>
          <kbd className={styles.searchButtonKey}>K</kbd>
        </span>
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={styles.backdrop}
            role="presentation"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                closeModal();
              }
            }}>
            <div
              className={styles.modal}
              role="dialog"
              aria-modal="true"
              aria-label="Search documentation and blog"
              onKeyDown={handleModalKeyDown}>
              <header className={styles.searchHeader}>
                <form
                  className={styles.searchForm}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (flatItems[activeIndex]) {
                      navigateToItem(flatItems[activeIndex]);
                    }
                  }}>
                  <label htmlFor="penguins-search-input" className={styles.searchIconLabel}>
                    <SearchIcon />
                  </label>
                  <input
                    id="penguins-search-input"
                    ref={inputRef}
                    type="search"
                    className={styles.searchInput}
                    placeholder="Search docs and blog..."
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  {query && (
                    <button
                      type="button"
                      className={styles.clearButton}
                      onClick={() => {
                        setQuery('');
                        inputRef.current?.focus();
                      }}
                      aria-label="Clear query">
                      ×
                    </button>
                  )}
                </form>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeModal}
                  aria-label="Close search">
                  ESC
                </button>
              </header>

              <div className={styles.resultsContainer} ref={listRef}>
                {isLoading && !preparedIndex ? (
                  <div className={styles.emptyState}>Loading search index…</div>
                ) : query.trim() && flatItems.length === 0 ? (
                  <div className={styles.emptyState}>
                    No results found for <strong>“{query.trim()}”</strong>
                  </div>
                ) : (
                  groupedSections.map((section) => (
                    <section key={section.label} className={styles.resultSection}>
                      <div className={styles.sectionTitle}>{section.label}</div>
                      <ul className={styles.resultList} role="listbox">
                        {section.items.map((item, offset) => {
                          const flatIdx = section.startIndex + offset;
                          const isActive = flatIdx === activeIndex;
                          const snippet =
                            !item._isRecent && !item._isQuick
                              ? buildSnippet(item.c, searchOutput.tokens)
                              : '';

                          return (
                            <li
                              key={`${section.label}-${item.u}`}
                              role="option"
                              aria-selected={isActive}
                              data-hit-index={flatIdx}
                              className={`${styles.resultItem} ${isActive ? styles.resultItemActive : ''}`}
                              onMouseMove={() => {
                                if (activeIndex !== flatIdx) {
                                  setActiveIndex(flatIdx);
                                }
                              }}
                              onClick={() => navigateToItem(item)}>
                              <span className={styles.hitIcon}>
                                {item.h ? <HashIcon /> : <PageIcon />}
                              </span>
                              <span className={styles.hitBody}>
                                <span className={styles.hitTitleRow}>
                                  <span className={styles.hitTitle}>
                                    <HighlightedText
                                      text={item.t}
                                      tokens={searchOutput.tokens}
                                    />
                                    {item.h && (
                                      <>
                                        <span className={styles.hitBreadcrumbSep}> › </span>
                                        <span className={styles.hitHeading}>
                                          <HighlightedText
                                            text={item.h}
                                            tokens={searchOutput.tokens}
                                          />
                                        </span>
                                      </>
                                    )}
                                  </span>
                                  {item.b && (
                                    <span className={styles.hitBadge}>{item.b}</span>
                                  )}
                                </span>
                                {snippet && (
                                  <span className={styles.hitSnippet}>
                                    <HighlightedText
                                      text={snippet}
                                      tokens={searchOutput.tokens}
                                    />
                                  </span>
                                )}
                              </span>
                              {item._isRecent ? (
                                <button
                                  type="button"
                                  className={styles.removeRecentBtn}
                                  title="Remove from recent"
                                  aria-label="Remove from recent searches"
                                  onClick={(e) => removeRecent(e, item.u)}>
                                  ×
                                </button>
                              ) : (
                                <span className={styles.hitAction} aria-hidden="true">
                                  <EnterIcon />
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))
                )}
              </div>

              <footer className={styles.modalFooter}>
                <div className={styles.footerHints}>
                  <span className={styles.footerHint}>
                    <kbd className={styles.footerKey}>↵</kbd> to select
                  </span>
                  <span className={styles.footerHint}>
                    <kbd className={styles.footerKey}>↑</kbd>
                    <kbd className={styles.footerKey}>↓</kbd> to navigate
                  </span>
                  <span className={styles.footerHint}>
                    <kbd className={styles.footerKey}>esc</kbd> to close
                  </span>
                </div>
                <span className={styles.footerBrand}>Local index · docs &amp; blog</span>
              </footer>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
