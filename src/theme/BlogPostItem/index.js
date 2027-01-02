import React from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import { useBlogPost } from '@docusaurus/plugin-content-blog/client';
import BlogPostItem from '@theme-original/BlogPostItem';
import GiscusComponent from '@site/src/components/GiscusComponent';
import styles from './styles.module.css';

// Pure-Go static suite (eggs-setup, eggs produce, chef, wizard) cutoff date
const PURE_GO_CUTOFF_ISO = '2026-12-12';

function normalizeLang(rawLang) {
  if (!rawLang || typeof rawLang !== 'string') return 'en';
  const v = rawLang.trim().toLowerCase();
  if (v === 'it' || v.startsWith('it-')) return 'it';
  if (v === 'pt' || v.startsWith('pt-')) return 'pt';
  if (v === 'en' || v === 'eng' || v.startsWith('en-')) return 'en';
  return v;
}

function toOgLocale(lang) {
  if (lang === 'it') return 'it_IT';
  if (lang === 'pt') return 'pt_BR';
  return 'en_US';
}

export default function BlogPostItemWrapper(props) {
  const { metadata, isBlogPostPage } = useBlogPost();
  const { frontMatter, date } = metadata;
  const { enableComments } = frontMatter;

  const lang = normalizeLang(frontMatter.lang);
  const dateStr = typeof date === 'string' ? date.slice(0, 10) : '';
  const yearStr = dateStr ? dateStr.slice(0, 4) : '';
  const isHistorical = Boolean(dateStr && dateStr < PURE_GO_CUTOFF_ISO);

  return (
    <>
      {isBlogPostPage && (
        <Head>
          <html lang={lang} />
          <meta property="og:locale" content={toOgLocale(lang)} />
        </Head>
      )}
      {isBlogPostPage && isHistorical && (
        <aside
          className={styles.archiveNotice}
          lang={lang === 'it' ? 'it' : 'en'}
          aria-label={lang === 'it' ? 'Nota archivio storico' : 'Historical archive notice'}>
          <span className={styles.archiveBadge}>
            {lang === 'it' ? `Archivio ${yearStr}` : `Archive ${yearStr}`}
          </span>
          <span className={styles.archiveText}>
            {lang === 'it' ? (
              <>
                Articolo precedente all&apos;attuale architettura statica in Go puro. Per installare
                e usare oggi <code>eggs-setup</code>, <code>eggs produce</code>, <code>chef</code> e{' '}
                <code>wizard</code>, consulta la{' '}
                <Link to="/docs/eggs/quickstart">Guida rapida</Link> o la pagina{' '}
                <Link to="/download">Download</Link>.
              </>
            ) : (
              <>
                Published before the current pure-Go static architecture. To install and use{' '}
                <code>eggs-setup</code>, <code>eggs produce</code>, <code>chef</code>, and{' '}
                <code>wizard</code> today, see the{' '}
                <Link to="/docs/eggs/quickstart">Quickstart guide</Link> or the{' '}
                <Link to="/download">Download page</Link>.
              </>
            )}
          </span>
        </aside>
      )}
      <div lang={lang}>
        <BlogPostItem {...props} />
      </div>
      {enableComments && isBlogPostPage && <GiscusComponent />}
    </>
  );
}
