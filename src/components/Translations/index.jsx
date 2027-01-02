import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from '@docusaurus/router';

// Chinese domestic translation endpoints (xnx3/translate zvo.cn cluster, ICP-accessible in Mainland China)
const ZH_API_ENDPOINTS = [
  'https://api-translate.zvo.cn/translate.json',
  'https://america.api.translate.zvo.cn/translate.json',
];

const SESSION_ACTIVE_KEY = 'penguins_zh_translate_active';
const translationCache = new Map();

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

const LANGUAGES = [
  { label: 'Deutsch', code: 'de' },
  { label: 'English', code: 'en' },
  { label: 'Español', code: 'es' },
  { label: 'Français', code: 'fr' },
  { label: 'Italiano', code: 'it' },
  { label: 'Polski', code: 'pl' },
  { label: 'Português', code: 'pt' },
  { label: 'Български', code: 'bg' },
  { label: 'Русский', code: 'ru' },
  { label: 'Українська', code: 'uk' },
  { label: '日本語', code: 'ja' },
  { label: '中文', code: 'zh-CN', engine: 'zh-domestic' },
  { label: 'فارسی', code: 'fa' },
];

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

    // Only translate text containing letters (skip pure numbers, symbols, already-only-CJK if needed)
    if (core.length > 0 && /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(core) && !shouldSkipNode(node, root)) {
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

async function postZhBatch(strings, signal) {
  const body = new URLSearchParams({
    from: 'auto',
    to: 'chinese_simplified',
    text: JSON.stringify(strings),
  }).toString();

  let lastErr;
  for (const endpoint of ZH_API_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        signal,
      });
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
  throw lastErr || new Error('Chinese translation service unreachable');
}

export default function Translations() {
  const { pathname } = useLocation();
  const [zhActive, setZhActive] = useState(false);
  const [zhLoading, setZhLoading] = useState(false);
  const originalsRef = useRef(new Map());
  const abortRef = useRef(null);

  const restoreOriginals = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    for (const [textNode, originalValue] of originalsRef.current.entries()) {
      if (textNode && textNode.isConnected) {
        textNode.nodeValue = originalValue;
      }
    }
    originalsRef.current.clear();
  }, []);

  const runChineseTranslation = useCallback(async () => {
    if (typeof document === 'undefined') return;
    const root = document.querySelector('main') || document.body;
    if (!root) return;

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    const entries = collectTranslatableNodes(root);
    if (!entries.length) return;

    // Record original text values before mutating in place
    for (const entry of entries) {
      if (!originalsRef.current.has(entry.node)) {
        originalsRef.current.set(entry.node, entry.raw);
      }
    }

    // Apply already-cached strings immediately
    const uncachedSet = new Set();
    for (const entry of entries) {
      const cached = translationCache.get(entry.core);
      if (cached) {
        entry.node.nodeValue = `${entry.leading}${cached}${entry.trailing}`;
      } else {
        uncachedSet.add(entry.core);
      }
    }

    const missing = Array.from(uncachedSet);
    if (!missing.length) {
      setZhLoading(false);
      return;
    }

    setZhLoading(true);

    // Split into batches of up to 35 strings / ~3200 characters
    const batches = [];
    let currentBatch = [];
    let currentLen = 0;
    for (const str of missing) {
      if (currentBatch.length >= 35 || (currentLen + str.length > 3200 && currentBatch.length > 0)) {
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

    try {
      for (const batch of batches) {
        if (controller.signal.aborted) return;
        const translatedList = await postZhBatch(batch, controller.signal);
        batch.forEach((src, i) => {
          const translated = translatedList[i];
          if (typeof translated === 'string' && translated.length > 0) {
            translationCache.set(src, translated);
          }
        });

        // Update matching live DOM text nodes progressively as each batch arrives
        for (const entry of entries) {
          if (!entry.node.isConnected) continue;
          const translated = translationCache.get(entry.core);
          if (translated) {
            entry.node.nodeValue = `${entry.leading}${translated}${entry.trailing}`;
          }
        }
      }
    } catch {
      // Silently stop if aborted or network unreachable
    } finally {
      if (!controller.signal.aborted) {
        setZhLoading(false);
      }
    }
  }, []);

  // Re-apply Chinese translation across SPA route transitions if active in this session
  useEffect(() => {
    originalsRef.current.clear();
    let active = false;
    try {
      active = sessionStorage.getItem(SESSION_ACTIVE_KEY) === '1';
    } catch {
      active = false;
    }
    setZhActive(active);

    if (!active) return undefined;

    const timer = window.setTimeout(() => {
      runChineseTranslation();
    }, 80);

    return () => {
      window.clearTimeout(timer);
      restoreOriginals();
    };
  }, [pathname, runChineseTranslation, restoreOriginals]);

  const handleToggleChinese = (e) => {
    e.preventDefault();
    if (zhActive) {
      setZhActive(false);
      setZhLoading(false);
      try {
        sessionStorage.removeItem(SESSION_ACTIVE_KEY);
      } catch {
        // Ignore storage error
      }
      restoreOriginals();
    } else {
      setZhActive(true);
      try {
        sessionStorage.setItem(SESSION_ACTIVE_KEY, '1');
      } catch {
        // Ignore storage error
      }
      runChineseTranslation();
    }
  };

  const domain = 'https://penguins--eggs-net.translate.goog';
  const safePath = pathname || '/';

  return (
    <div
      data-notranslate="true"
      className="notranslate"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '0.25rem 0.5rem',
        marginBottom: '1.5rem',
        lineHeight: '1.6',
      }}
    >
      {LANGUAGES.map((lang, idx) => {
        if (lang.engine === 'zh-domestic') {
          return (
            <React.Fragment key={lang.code}>
              <a
                href="#zh-CN"
                onClick={handleToggleChinese}
                title={
                  zhActive
                    ? '点击恢复原文 (Click to restore original text)'
                    : '使用国内节点翻译本页 (Translate page to Simplified Chinese)'
                }
                style={{
                  fontSize: '0.9rem',
                  fontWeight: zhActive ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {zhLoading ? '中文…' : zhActive ? '中文 ✓ (原文)' : lang.label}
              </a>
              {idx < LANGUAGES.length - 1 && (
                <span aria-hidden="true" style={{ opacity: 0.5 }}>
                  •
                </span>
              )}
            </React.Fragment>
          );
        }

        const url = `${domain}${safePath}?_x_tr_sl=auto&_x_tr_tl=${lang.code}&_x_tr_hl=${lang.code}&_x_tr_pto=wapp`;

        return (
          <React.Fragment key={lang.code}>
            <a
              href={url}
              target="_blank"
              rel="nofollow noopener noreferrer"
              style={{ fontSize: '0.9rem', fontWeight: 500 }}
            >
              {lang.label}
            </a>
            {idx < LANGUAGES.length - 1 && (
              <span aria-hidden="true" style={{ opacity: 0.5 }}>
                •
              </span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
