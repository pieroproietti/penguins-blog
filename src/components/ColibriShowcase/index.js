import React, {useState, useEffect, useRef, useCallback} from 'react';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

const COLIBRI_ITEMS = [
  {
    id: 'arch-x86_64',
    distro: 'Arch Linux',
    shortDistro: 'Arch Linux',
    arch: 'x86_64',
    archTheme: 'x86',
    kernel: '7.3.9-arch1-1',
    pkgCount: '460',
    pkgMgr: 'pacman',
    ram: '627.85 MiB',
    disk: '5.30 GiB',
    image: '/img/colibri/arch.png',
    width: 2560,
    height: 1366,
  },
  {
    id: 'debian-x86_64',
    distro: 'Debian 13 (trixie)',
    shortDistro: 'Debian 13',
    arch: 'x86_64',
    archTheme: 'x86',
    kernel: '6.12.115+deb13.1-amd64',
    pkgCount: '1648',
    pkgMgr: 'dpkg',
    ram: '648.78 MiB',
    disk: '15.41 GiB',
    image: '/img/colibri/debian.png',
    width: 2560,
    height: 1366,
  },
  {
    id: 'debian-aarch64',
    distro: 'Debian 13 (trixie)',
    shortDistro: 'Debian 13',
    arch: 'aarch64',
    archTheme: 'arm',
    kernel: '6.12.122+deb13-arm64',
    pkgCount: '1145',
    pkgMgr: 'dpkg',
    ram: '546.04 MiB',
    disk: '4.83 GiB',
    image: '/img/colibri/debian-arm64.png',
    width: 2560,
    height: 1366,
  },
  {
    id: 'debian-riscv64',
    distro: 'Debian 13 (trixie)',
    shortDistro: 'Debian 13',
    arch: 'riscv64',
    archTheme: 'riscv',
    kernel: '6.12.122+deb13-riscv64',
    pkgCount: '908',
    pkgMgr: 'dpkg',
    ram: '489.72 MiB',
    disk: '4.24 GiB',
    image: '/img/colibri/debian-riscv64.png',
    width: 1280,
    height: 720,
  },
  {
    id: 'debian-loongarch64',
    distro: 'Debian 13 (trixie)',
    shortDistro: 'Debian 13',
    arch: 'loongarch64',
    archTheme: 'loong',
    kernel: '6.12.122+deb13-loong64',
    pkgCount: '990',
    pkgMgr: 'dpkg',
    ram: '1.03 GiB',
    disk: '2.51 GiB',
    image: '/img/colibri/debian-loong64.png',
    width: 1280,
    height: 720,
  },
  {
    id: 'deepin-x86_64',
    distro: 'Deepin 25',
    shortDistro: 'Deepin 25',
    arch: 'x86_64',
    archTheme: 'x86',
    kernel: '6.6.96-amd64-desktop-hwe',
    pkgCount: '894',
    pkgMgr: 'dpkg',
    ram: '781.40 MiB',
    disk: '2.72 GiB',
    image: '/img/colibri/deepin.png',
    width: 2560,
    height: 1366,
  },
  {
    id: 'fedora-x86_64',
    distro: 'Fedora 44',
    shortDistro: 'Fedora 44',
    arch: 'x86_64',
    archTheme: 'x86',
    kernel: '7.3.9-200.fc44.x86_64',
    pkgCount: '1045',
    pkgMgr: 'rpm',
    ram: '764.27 MiB',
    disk: '—',
    image: '/img/colibri/fedora.png',
    width: 2560,
    height: 1366,
  },
  {
    id: 'openkylin-x86_64',
    distro: 'openKylin 3.0',
    shortDistro: 'openKylin 3.0',
    arch: 'x86_64',
    archTheme: 'x86',
    kernel: '7.0.0-4-generic',
    pkgCount: '847',
    pkgMgr: 'dpkg',
    ram: '704.73 MiB',
    disk: '5.00 GiB',
    image: '/img/colibri/openkylin.png',
    width: 2560,
    height: 1366,
  },
  {
    id: 'xubuntu-x86_64',
    distro: 'Xubuntu 26.04.1 LTS',
    shortDistro: 'Xubuntu 26.04',
    arch: 'x86_64',
    archTheme: 'x86',
    kernel: '7.0.0-48-generic',
    pkgCount: '1226',
    pkgMgr: 'dpkg',
    ram: '687.90 MiB',
    disk: '6.39 GiB',
    image: '/img/colibri/ubuntu.png',
    width: 2560,
    height: 1366,
  },
];

const AUTOPLAY_MS = 5500;

function ChevronLeftIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function CarouselSlide({item, isActive, priority}) {
  const imgUrl = useBaseUrl(item.image);
  const label = `${item.distro} (${item.arch}) — colibri Xfce4 desktop`;

  return (
    <div
      className={styles.slide}
      aria-hidden={!isActive}>
      <a
        href={imgUrl}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isActive ? 0 : -1}
        className={styles.slideImageLink}
        title={`Open full-size screenshot: ${item.distro} (${item.arch})`}>
        <img
          src={imgUrl}
          alt={label}
          width={item.width}
          height={item.height}
          loading={priority ? 'eager' : undefined}
          decoding="async"
          className={styles.screenshotImg}
        />
      </a>
    </div>
  );
}

function ThumbButton({item, index, isActive, onSelect}) {
  const imgUrl = useBaseUrl(item.image);

  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      className={clsx(styles.thumbButton, isActive && styles.thumbButtonActive)}
      aria-label={`Show ${item.distro} (${item.arch})`}
      aria-pressed={isActive}>
      <div className={styles.thumbFrame}>
        <img
          src={imgUrl}
          alt=""
          width={item.width}
          height={item.height}
          decoding="async"
          className={styles.thumbImg}
        />
      </div>
      <div className={styles.thumbMeta}>
        <span className={styles.thumbDistro}>{item.shortDistro}</span>
        <span className={clsx(styles.archPill, styles[`archPill_${item.archTheme}`])}>
          {item.arch}
        </span>
      </div>
    </button>
  );
}

export default function ColibriShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isPausedByHover, setIsPausedByHover] = useState(false);
  const stageRef = useRef(null);
  const touchStartXRef = useRef(null);

  const count = COLIBRI_ITEMS.length;
  const activeItem = COLIBRI_ITEMS[activeIndex];
  const activeImgUrl = useBaseUrl(activeItem.image);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsPlaying(false);
    }
  }, []);

  const goTo = useCallback(
    (index) => {
      setActiveIndex(((index % count) + count) % count);
    },
    [count],
  );

  const goNext = useCallback(() => {
    goTo(activeIndex + 1);
  }, [activeIndex, goTo]);

  const goPrev = useCallback(() => {
    goTo(activeIndex - 1);
  }, [activeIndex, goTo]);

  useEffect(() => {
    if (!isPlaying || isPausedByHover) {
      return undefined;
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [isPlaying, isPausedByHover, count, activeIndex]);

  const handleRowSelect = (index) => {
    goTo(index);
    if (stageRef.current && typeof window !== 'undefined') {
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.top < 64 || rect.bottom > window.innerHeight + 120) {
        stageRef.current.scrollIntoView({behavior: 'smooth', block: 'nearest'});
      }
    }
  };

  const handleStageKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || !e.changedTouches?.length) {
      return;
    }
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 42) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  return (
    <section
      className={styles.showcaseSection}
      id="colibri"
      aria-labelledby="colibri-showcase-title">
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2 id="colibri-showcase-title" className={styles.title}>
            One recipe, 6 Linux families, 4 CPU architectures
          </h2>
          <p className={styles.subtitle}>
            Same lightweight Xfce4 desktop (colibri), same theme, same workflow — built with chef
            and remastered with eggs across x86_64, ARM64, RISC-V, and LoongArch.
          </p>
        </div>

        <div
          ref={stageRef}
          className={styles.carouselCard}
          onMouseEnter={() => setIsPausedByHover(true)}
          onMouseLeave={() => setIsPausedByHover(false)}
          onKeyDown={handleStageKeyDown}
          role="region"
          aria-roledescription="carousel"
          aria-label="Colibri desktop screenshots across distributions and CPU architectures">
          <div
            className={styles.viewport}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}>
            <div
              className={styles.track}
              style={{transform: `translate3d(-${activeIndex * 100}%, 0, 0)`}}>
              {COLIBRI_ITEMS.map((item, idx) => (
                <CarouselSlide
                  key={item.id}
                  item={item}
                  isActive={idx === activeIndex}
                  priority={idx === 0}
                />
              ))}
            </div>

            <button
              type="button"
              className={clsx(styles.navArrow, styles.navPrev)}
              onClick={goPrev}
              aria-label="Previous screenshot">
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              className={clsx(styles.navArrow, styles.navNext)}
              onClick={goNext}
              aria-label="Next screenshot">
              <ChevronRightIcon />
            </button>
          </div>

          <div className={styles.stageFooter} aria-live="polite">
            <div className={styles.captionPrimary}>
              <span className={styles.slideCounter}>
                {activeIndex + 1} / {count}
              </span>
              <span className={styles.captionTitle}>{activeItem.distro}</span>
              <span className={clsx(styles.archPill, styles[`archPill_${activeItem.archTheme}`])}>
                {activeItem.arch}
              </span>
              <code className={styles.kernelBadge}>{activeItem.kernel}</code>
            </div>

            <div className={styles.captionActions}>
              <span className={styles.captionStats}>
                {activeItem.pkgCount} pkgs ({activeItem.pkgMgr}) · {activeItem.ram} RAM
                {activeItem.disk !== '—' ? ` · ${activeItem.disk} /` : ''}
              </span>

              <button
                type="button"
                className={styles.autoplayButton}
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
                title={isPlaying ? 'Pause slideshow' : 'Autoplay slideshow'}>
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <a
                href={activeImgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.openFullBadge}
                title={`Open full-size screenshot: ${activeItem.distro} (${activeItem.arch})`}>
                Full screen ↗
              </a>
            </div>
          </div>

          <div className={styles.thumbStrip} role="group" aria-label="Choose screenshot">
            {COLIBRI_ITEMS.map((item, idx) => (
              <ThumbButton
                key={item.id}
                item={item}
                index={idx}
                isActive={idx === activeIndex}
                onSelect={goTo}
              />
            ))}
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <div className={styles.tableHeaderBar}>
            <span className={styles.tableHint}>
              Click any row to display its desktop screenshot above
            </span>
          </div>
          <table className={styles.summaryTable}>
            <thead>
              <tr>
                <th>Distribution</th>
                <th>Arch</th>
                <th>Kernel</th>
                <th>Packages</th>
                <th>RAM used</th>
                <th>
                  Disk <code>/</code>
                </th>
              </tr>
            </thead>
            <tbody>
              {COLIBRI_ITEMS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <tr
                    key={item.id}
                    className={clsx(styles.tableRow, isActive && styles.tableRowActive)}
                    onClick={() => handleRowSelect(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleRowSelect(idx);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isActive}
                    aria-label={`Preview ${item.distro} (${item.arch})`}>
                    <td className={styles.distroCell}>
                      <span className={styles.rowIndicator} aria-hidden="true" />
                      <span>{item.distro}</span>
                    </td>
                    <td>
                      <span className={clsx(styles.archPill, styles[`archPill_${item.archTheme}`])}>
                        {item.arch}
                      </span>
                    </td>
                    <td>
                      <code>{item.kernel}</code>
                    </td>
                    <td>
                      {item.pkgCount} (<code>{item.pkgMgr}</code>)
                    </td>
                    <td className={styles.numericCell}>{item.ram}</td>
                    <td className={styles.numericCell}>{item.disk}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
