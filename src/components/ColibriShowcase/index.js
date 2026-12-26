import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

const COLIBRI_ITEMS = [
  {
    id: 'arch-x86_64',
    distro: 'Arch Linux',
    arch: 'x86_64',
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
    arch: 'x86_64',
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
    arch: 'aarch64',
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
    arch: 'riscv64',
    kernel: '6.12.122+deb13-riscv64',
    pkgCount: '908',
    pkgMgr: 'dpkg',
    ram: '973.21 MiB',
    disk: '3.33 GiB',
    image: '/img/colibri/debian-riscv64.png',
    width: 1280,
    height: 720,
  },
  {
    id: 'deepin-x86_64',
    distro: 'Deepin 25',
    arch: 'x86_64',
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
    arch: 'x86_64',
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
    arch: 'x86_64',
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
    arch: 'x86_64',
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

function GalleryItem({item}) {
  const imgUrl = useBaseUrl(item.image);
  const label = `${item.distro} (${item.arch}) — colibri Xfce4 desktop`;

  return (
    <figure className={styles.galleryCard}>
      <a
        href={imgUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.imageLink}
        title={`Open full-size screenshot: ${item.distro} (${item.arch})`}>
        <div className={styles.imageFrame}>
          <img
            src={imgUrl}
            alt={label}
            width={item.width}
            height={item.height}
            loading="lazy"
            className={styles.screenshotImg}
          />
        </div>
        <figcaption className={styles.caption}>
          <div className={styles.captionMain}>
            <span className={styles.captionTitle}>{item.distro}</span>
            <code className={styles.archBadge}>{item.arch}</code>
          </div>
          <div className={styles.captionMeta}>
            <span>
              {item.pkgCount} pkgs · {item.ram} RAM
            </span>
            <span className={styles.openFullBadge}>Full screen ↗</span>
          </div>
        </figcaption>
      </a>
    </figure>
  );
}

export default function ColibriShowcase() {
  return (
    <section
      className={styles.showcaseSection}
      id="colibri"
      aria-labelledby="colibri-showcase-title">
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2 id="colibri-showcase-title" className={styles.title}>
            One recipe, 6 Linux families, 3 CPU architectures
          </h2>
          <p className={styles.subtitle}>
            Same lightweight Xfce4 desktop (colibri), same theme, same workflow — built with
            penguins-chef and remastered with penguins-eggs across x86_64, ARM64, and RISC-V.
          </p>
        </div>

        <div className={styles.tableWrapper}>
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
              {COLIBRI_ITEMS.map((item) => (
                <tr key={item.id}>
                  <td className={styles.distroCell}>{item.distro}</td>
                  <td>
                    <code>{item.arch}</code>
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
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.galleryGrid}>
          {COLIBRI_ITEMS.map((item) => (
            <GalleryItem key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
