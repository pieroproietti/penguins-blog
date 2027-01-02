import React, { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { useLocation } from '@docusaurus/router';
import styles from './styles.module.css';

// Multi-region xnx3/translate zvo.cn endpoints:
// - Mainland China ICP node first for zh-CN
// - International node first for global languages (lower latency outside China)
const ENDPOINTS_CHINA_FIRST = [
  'https://api-translate.zvo.cn/translate.json',
  'https://america.api.translate.zvo.cn/translate.json',
];

const ENDPOINTS_GLOBAL_FIRST = [
  'https://america.api.translate.zvo.cn/translate.json',
  'https://api-translate.zvo.cn/translate.json',
];

const ENDPOINT_TIMEOUT_MS = 6500;
const SESSION_LANG_KEY = 'penguins_onpage_translate_lang';
const GOOGLE_TRANSLATE_DOMAIN = 'https://penguins--eggs-net.translate.goog';

const LANGUAGES = [
  { label: 'Bahasa Indonesia', code: 'id', badge: 'ID', apiId: 'indonesian' },
  { label: 'Deutsch', code: 'de', badge: 'DE', apiId: 'deutsch' },
  { label: 'English', code: 'en', badge: 'EN', apiId: 'english' },
  { label: 'Español', code: 'es', badge: 'ES', apiId: 'spanish' },
  { label: 'Français', code: 'fr', badge: 'FR', apiId: 'french' },
  { label: 'Italiano', code: 'it', badge: 'IT', apiId: 'italian' },
  { label: 'Polski', code: 'pl', badge: 'PL', apiId: 'polish' },
  { label: 'Português', code: 'pt', badge: 'PT', apiId: 'portuguese' },
  { label: 'Română', code: 'ro', badge: 'RO', apiId: 'romanian' },
  { label: 'Türkçe', code: 'tr', badge: 'TR', apiId: 'turkish' },
  { label: 'Български', code: 'bg', badge: 'BG', apiId: 'bulgarian' },
  { label: 'Русский', code: 'ru', badge: 'RU', apiId: 'russian' },
  { label: 'Українська', code: 'uk', badge: 'UK', apiId: 'ukrainian' },
  { label: '日本語', code: 'ja', badge: 'JA', apiId: 'japanese' },
  {
    label: '中文',
    code: 'zh-CN',
    badge: 'ZH',
    apiId: 'chinese_simplified',
    chinaFirst: true,
    noGoogleFallback: true,
  },
  { label: 'فارسی', code: 'fa', badge: 'FA', apiId: 'persian', rtl: true },
];

const SKIP_TAGS = new Set([
  'CODE',
  'PRE',
  'KBD',
  'SAMP',
  'VAR',
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEXTAREA',
  'SVG',
  'MATH',
]);

// Singleton module-level state & DOM controller so multiple <Translations /> instances
// (e.g. on the /blog feed page) stay synchronized and never run duplicate DOM walks.
const translationCache = new Map();
const originalsMap = new Map();
let originalDirAttr = null;
let currentAbortController = null;
let currentPathname = null;

const store = {
  activeCode: null,
  loadingCode: null,
  listeners: new Set(),
};

function notifyStore() {
  for (const listener of store.listeners) {
    listener({ activeCode: store.activeCode, loadingCode: store.loadingCode });
  }
}

function buildGoogleFallbackUrl(pathname, langCode) {
  const safePath = pathname || '/';
  return `${GOOGLE_TRANSLATE_DOMAIN}${safePath}?_x_tr_sl=auto&_x_tr_tl=${langCode}&_x_tr_hl=${langCode}&_x_tr_pto=wapp`;
}

function shouldSkipNode(textNode, root) {
  let el = textNode.parentElement;
  while (el && el !== root) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (
      el.hasAttribute('data-notranslate') ||
      el.classList.contains('notranslate') ||
      el.classList.contains('prism-code')
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

function collectTranslatableNodes(root) {
  const entries = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let node = walker.nextNode();

  while (node) {
    const raw = node.nodeValue || '';
    const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw);
    const core = match ? match[2] : '';

    if (core.length > 0 && /\p{L}/u.test(core) && !shouldSkipNode(node, root)) {
      entries.push({
        node,
        raw,
        leading: match[1],
        core,
        trailing: match[3],
      });
    }
    node = walker.nextNode();
  }
  return entries;
}

function applyArticleDirection(isRtl) {
  if (typeof document === 'undefined') return;
  const article = document.querySelector('main article') || document.querySelector('main');
  if (!article) return;

  if (isRtl) {
    if (originalDirAttr === null) {
      originalDirAttr = article.getAttribute('dir') || '';
    }
    article.setAttribute('dir', 'rtl');
  } else if (originalDirAttr !== null) {
    if (originalDirAttr) {
      article.setAttribute('dir', originalDirAttr);
    } else {
      article.removeAttribute('dir');
    }
    originalDirAttr = null;
  }
}

function restoreOriginalsDom() {
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
  }
  for (const [textNode, originalValue] of originalsMap.entries()) {
    if (textNode && textNode.isConnected) {
      textNode.nodeValue = originalValue;
    }
  }
  originalsMap.clear();
  applyArticleDirection(false);
}

async function fetchWithTimeout(url, options, parentSignal, timeoutMs) {
  const controller = new AbortController();
  const onParentAbort = () => controller.abort();
  if (parentSignal) {
    if (parentSignal.aborted) {
      controller.abort();
    } else {
      parentSignal.addEventListener('abort', onParentAbort, { once: true });
    }
  }
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
    if (parentSignal) {
      parentSignal.removeEventListener('abort', onParentAbort);
    }
  }
}

async function postTranslateBatch(strings, langObj, signal) {
  const body = new URLSearchParams({
    from: 'auto',
    to: langObj.apiId,
    text: JSON.stringify(strings),
  }).toString();

  const endpoints = langObj.chinaFirst ? ENDPOINTS_CHINA_FIRST : ENDPOINTS_GLOBAL_FIRST;
  let lastErr;

  for (const endpoint of endpoints) {
    try {
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body,
        },
        signal,
        ENDPOINT_TIMEOUT_MS,
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data && data.result === 1 && Array.isArray(data.text)) {
        return data.text;
      }
      throw new Error(data?.info || 'Invalid translation response');
    } catch (err) {
      if (signal?.aborted) throw err;
      lastErr = err;
    }
  }
  throw lastErr || new Error('On-page translation service unreachable');
}

async function translateCurrentPage(langObj, pathname, { allowGoogleFallback = false } = {}) {
  if (typeof document === 'undefined' || !langObj) return;

  if (!langObj.apiId) {
    if (!langObj.noGoogleFallback) {
      window.location.assign(buildGoogleFallbackUrl(pathname, langObj.code));
    }
    return;
  }

  const root = document.querySelector('main') || document.body;
  if (!root) return;

  if (currentAbortController) {
    currentAbortController.abort();
  }

  // Restore source DOM text before collecting so switching languages never chains translations
  for (const [textNode, originalValue] of originalsMap.entries()) {
    if (textNode && textNode.isConnected) {
      textNode.nodeValue = originalValue;
    }
  }

  const controller = new AbortController();
  currentAbortController = controller;

  applyArticleDirection(Boolean(langObj.rtl));

  const entries = collectTranslatableNodes(root);
  if (!entries.length) {
    store.loadingCode = null;
    notifyStore();
    return;
  }

  for (const entry of entries) {
    if (!originalsMap.has(entry.node)) {
      originalsMap.set(entry.node, entry.raw);
    }
  }

  const uncachedSet = new Set();
  for (const entry of entries) {
    const cached = translationCache.get(`${langObj.apiId}::${entry.core}`);
    if (cached) {
      entry.node.nodeValue = `${entry.leading}${cached}${entry.trailing}`;
    } else {
      uncachedSet.add(entry.core);
    }
  }

  const missing = Array.from(uncachedSet);
  if (!missing.length) {
    store.loadingCode = null;
    notifyStore();
    return;
  }

  store.loadingCode = langObj.code;
  notifyStore();

  const batches = [];
  let currentBatch = [];
  let currentLen = 0;
  for (const str of missing) {
    if (
      currentBatch.length >= 35 ||
      (currentLen + str.length > 3200 && currentBatch.length > 0)
    ) {
      batches.push(currentBatch);
      currentBatch = [];
      currentLen = 0;
    }
    currentBatch.push(str);
    currentLen += str.length;
  }
  if (currentBatch.length > 0) {
    batches.push(currentBatch);
  }

  let succeededBatches = 0;

  try {
    for (const batch of batches) {
      if (controller.signal.aborted) return;
      const translatedList = await postTranslateBatch(batch, langObj, controller.signal);
      succeededBatches += 1;

      batch.forEach((src, i) => {
        const translated = translatedList[i];
        if (typeof translated === 'string' && translated.length > 0) {
          translationCache.set(`${langObj.apiId}::${src}`, translated);
        }
      });

      for (const entry of entries) {
        if (!entry.node.isConnected) continue;
        const translated = translationCache.get(`${langObj.apiId}::${entry.core}`);
        if (translated) {
          entry.node.nodeValue = `${entry.leading}${translated}${entry.trailing}`;
        }
      }
    }
  } catch {
    if (controller.signal.aborted) return;

    if (succeededBatches === 0) {
      restoreOriginalsDom();
      store.activeCode = null;
      store.loadingCode = null;
      notifyStore();
      try {
        sessionStorage.removeItem(SESSION_LANG_KEY);
      } catch {
        // Ignore storage error
      }
      if (allowGoogleFallback && !langObj.noGoogleFallback) {
        const fallbackUrl = buildGoogleFallbackUrl(pathname, langObj.code);
        const win = window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
        if (!win) {
          window.location.assign(fallbackUrl);
        }
      }
    }
  } finally {
    if (!controller.signal.aborted) {
      store.loadingCode = null;
      notifyStore();
    }
  }
}

function resetToOriginal() {
  store.activeCode = null;
  store.loadingCode = null;
  notifyStore();
  try {
    sessionStorage.removeItem(SESSION_LANG_KEY);
  } catch {
    // Ignore storage error
  }
  restoreOriginalsDom();
}

function detectSuggestedQuickLang(pathname) {
  if (typeof navigator === 'undefined') return null;
  const rawLang = (navigator.language || '').toLowerCase();
  const primary = rawLang.split('-')[0];
  const isDocs = (pathname || '').startsWith('/docs');

  let match = null;
  if (primary === 'zh') {
    match = LANGUAGES.find((l) => l.code === 'zh-CN');
  } else {
    match = LANGUAGES.find((l) => l.code.toLowerCase() === primary);
  }

  // On /docs (English): suggest visitor's browser language if non-English
  if (isDocs) {
    return match && match.code !== 'en' ? match : null;
  }

  // On /blog (mostly Italian): suggest visitor's browser language if non-Italian, else English
  if (match && match.code !== 'it') {
    return match;
  }
  return LANGUAGES.find((l) => l.code === 'en') || null;
}

function GlobeSvg({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}

function SpinnerSvg({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

function ChevronSvg({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function Translations() {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [uiState, setUiState] = useState({
    activeCode: store.activeCode,
    loadingCode: store.loadingCode,
  });
  const [quickLang, setQuickLang] = useState(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    store.listeners.add(setUiState);
    setUiState({ activeCode: store.activeCode, loadingCode: store.loadingCode });
    return () => {
      store.listeners.delete(setUiState);
      if (store.listeners.size === 0) {
        currentPathname = null;
        restoreOriginalsDom();
      }
    };
  }, []);

  useEffect(() => {
    setQuickLang(detectSuggestedQuickLang(pathname));
    setIsOpen(false);

    // Run route-level sync once per pathname transition across all mounted instances
    if (currentPathname === pathname) {
      return undefined;
    }
    currentPathname = pathname;
    restoreOriginalsDom();

    let savedCode = null;
    try {
      savedCode = sessionStorage.getItem(SESSION_LANG_KEY);
    } catch {
      savedCode = null;
    }

    const langObj = savedCode ? LANGUAGES.find((l) => l.code === savedCode) : null;
    if (!langObj) {
      store.activeCode = null;
      store.loadingCode = null;
      notifyStore();
      return undefined;
    }

    store.activeCode = langObj.code;
    notifyStore();
    const timer = window.setTimeout(() => {
      translateCurrentPage(langObj, pathname, { allowGoogleFallback: false });
    }, 80);

    return () => {
      window.clearTimeout(timer);
    };
  }, [pathname]);

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const selectLanguage = (e, langObj) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || (e.button !== undefined && e.button !== 0)) {
      return;
    }
    e.preventDefault();
    setIsOpen(false);

    if (store.activeCode === langObj.code) {
      resetToOriginal();
      return;
    }

    if (pathname.startsWith('/docs') && langObj.code === 'en') {
      resetToOriginal();
      return;
    }

    store.activeCode = langObj.code;
    notifyStore();
    try {
      sessionStorage.setItem(SESSION_LANG_KEY, langObj.code);
    } catch {
      // Ignore storage error
    }
    translateCurrentPage(langObj, pathname, { allowGoogleFallback: true });
  };

  const activeLangObj = uiState.activeCode
    ? LANGUAGES.find((l) => l.code === uiState.activeCode)
    : null;
  const loadingLangObj = uiState.loadingCode
    ? LANGUAGES.find((l) => l.code === uiState.loadingCode)
    : null;

  let triggerLabel = 'Translate page';
  if (loadingLangObj) {
    triggerLabel = `${loadingLangObj.label}…`;
  } else if (activeLangObj) {
    triggerLabel = `${activeLangObj.label} ✓`;
  }

  return (
    <div
      ref={wrapperRef}
      data-notranslate="true"
      className={clsx('notranslate', styles.wrapper)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={clsx(
          styles.triggerBtn,
          isOpen && styles.triggerBtnOpen,
          activeLangObj && styles.triggerBtnActive,
        )}
      >
        {loadingLangObj ? (
          <SpinnerSvg className={styles.spinnerIcon} />
        ) : (
          <GlobeSvg className={styles.globeIcon} />
        )}
        <span>{triggerLabel}</span>
        <ChevronSvg className={clsx(styles.chevronIcon, isOpen && styles.chevronOpen)} />
      </button>

      {!activeLangObj && quickLang && (
        <a
          href={
            quickLang.noGoogleFallback
              ? `#${quickLang.code}`
              : buildGoogleFallbackUrl(pathname, quickLang.code)
          }
          onClick={(e) => selectLanguage(e, quickLang)}
          rel="nofollow noopener noreferrer"
          className={styles.quickChip}
          title={`Translate page in place to ${quickLang.label}`}
        >
          <span>{quickLang.label}</span>
        </a>
      )}

      {activeLangObj && (
        <button
          type="button"
          onClick={resetToOriginal}
          className={styles.resetChip}
          title="Restore original untranslated text"
        >
          ↺ Original
        </button>
      )}

      {isOpen && (
        <div className={styles.popover} role="listbox" aria-label="Select translation language">
          <div className={styles.popoverHeader}>
            <span className={styles.popoverTitle}>Translate on page ({LANGUAGES.length})</span>
            {activeLangObj && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  resetToOriginal();
                }}
                className={styles.popoverResetLink}
              >
                Restore original
              </button>
            )}
          </div>

          <div className={styles.langGrid}>
            {LANGUAGES.map((lang) => {
              const isSelected = uiState.activeCode === lang.code;
              const href = lang.noGoogleFallback
                ? `#${lang.code}`
                : buildGoogleFallbackUrl(pathname, lang.code);

              return (
                <a
                  key={lang.code}
                  href={href}
                  role="option"
                  aria-selected={isSelected}
                  onClick={(e) => selectLanguage(e, lang)}
                  rel="nofollow noopener noreferrer"
                  className={clsx(styles.langOption, isSelected && styles.langOptionActive)}
                >
                  <span className={styles.langName}>{lang.label}</span>
                  {isSelected ? (
                    <span className={styles.langCheck}>✓</span>
                  ) : (
                    <span className={styles.langCode}>{lang.badge}</span>
                  )}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
