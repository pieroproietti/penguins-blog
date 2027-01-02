import React, {useEffect, useState} from 'react';
import clsx from 'clsx';
import useGlobalData from '@docusaurus/useGlobalData';
import styles from './styles.module.css';

const DEFAULT_REPO = 'pieroproietti/penguins-eggs';
const FALLBACK_STARS = 62;
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

const inflightRequests = new Map();

function formatStarCount(count) {
  if (typeof count !== 'number' || !Number.isFinite(count) || count < 0) {
    return null;
  }
  if (count >= 1000) {
    const k = count / 1000;
    return `${k >= 10 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(count);
}

function readCachedStars(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.stars === 'number' &&
      parsed.stars >= 0 &&
      typeof parsed.ts === 'number'
    ) {
      return parsed;
    }
  } catch {
    // Ignore storage errors (private mode / disabled storage)
  }
  return null;
}

function writeCachedStars(storageKey, stars) {
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({stars, ts: Date.now()}),
    );
  } catch {
    // Ignore storage errors
  }
}

function fetchRepoStars(repo, storageKey) {
  if (!inflightRequests.has(repo)) {
    const promise = fetch(`https://api.github.com/repos/${repo}`, {
      headers: {Accept: 'application/vnd.github+json'},
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.stargazers_count === 'number' && data.stargazers_count >= 0) {
          writeCachedStars(storageKey, data.stargazers_count);
          return data.stargazers_count;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        inflightRequests.delete(repo);
      });
    inflightRequests.set(repo, promise);
  }
  return inflightRequests.get(repo);
}

function StarIcon({className}) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="15"
      height="15"
      aria-hidden="true"
      className={className}>
      <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
    </svg>
  );
}

export default function GitHubStarButton({
  repo = DEFAULT_REPO,
  mobile = false,
}) {
  const globalData = useGlobalData();
  const buildTimeStars =
    repo === DEFAULT_REPO ? globalData?.['github-stars']?.default?.stars : undefined;

  const initialStars =
    typeof buildTimeStars === 'number' && buildTimeStars >= 0
      ? buildTimeStars
      : repo === DEFAULT_REPO
        ? FALLBACK_STARS
        : null;

  const [stars, setStars] = useState(initialStars);

  useEffect(() => {
    let active = true;
    const storageKey = `penguins_gh_stars_${repo}`;
    const cached = readCachedStars(storageKey);

    if (cached) {
      setStars((prev) =>
        typeof prev === 'number' ? Math.max(prev, cached.stars) : cached.stars,
      );
      if (Date.now() - cached.ts < CACHE_TTL_MS) {
        return () => {
          active = false;
        };
      }
    }

    fetchRepoStars(repo, storageKey).then((liveStars) => {
      if (active && typeof liveStars === 'number') {
        setStars(liveStars);
      }
    });

    return () => {
      active = false;
    };
  }, [repo]);

  const repoUrl = `https://github.com/${repo}`;
  const formatted = formatStarCount(stars);
  const ariaLabel = `Star ${repo} on GitHub${formatted ? ` (${stars} stars)` : ''}`;

  if (mobile) {
    return (
      <li className="menu__list-item">
        <a
          href={repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={clsx('menu__link', styles.mobileLink)}
          aria-label={ariaLabel}>
          <span className={styles.mobileMain}>
            <StarIcon className={styles.starIcon} />
            <span>Star penguins-eggs</span>
          </span>
          {formatted && <span className={styles.mobileCount}>{formatted}</span>}
        </a>
      </li>
    );
  }

  return (
    <div className={clsx('navbar__item', styles.navbarItemWrapper)}>
      <a
        href={repoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.starPill}
        title={`Star ${repo} on GitHub`}
        aria-label={ariaLabel}>
        <span className={styles.starMain}>
          <StarIcon className={styles.starIcon} />
          <span className={styles.starLabel}>Star</span>
        </span>
        {formatted && <span className={styles.starCount}>{formatted}</span>}
      </a>
    </div>
  );
}
