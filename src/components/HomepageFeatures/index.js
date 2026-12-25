import React from 'react';
import styles from './styles.module.css';

const CENSUS_BASE_URL = 'https://penguins-eggs.net/api/census';

const DistroList = [
  {
    title: 'Alpine Linux',
    Svg: require('@site/static/img/alpine.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=alpine`,
  },
  {
    title: 'Arch Linux',
    Svg: require('@site/static/img/arch.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=arch`,
  },
  {
    title: 'Debian',
    Svg: require('@site/static/img/debian.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=debian`,
  },
  {
    title: 'Devuan',
    Svg: require('@site/static/img/devuan.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=devuan`,
  },
  {
    title: 'Fedora',
    Svg: require('@site/static/img/fedora.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=fedora`,
  },
  {
    title: 'Manjaro',
    Svg: require('@site/static/img/manjaro.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=manjaro`,
  },
  {
    title: 'openEuler',
    Svg: require('@site/static/img/openeuler.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=openeuler`,
  },
  {
    title: 'openKylin',
    Svg: require('@site/static/img/openkylin.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=openkylin`,
  },
  {
    title: 'openSUSE',
    Svg: require('@site/static/img/opensuse.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=opensuse-slowroll`,
  },
  {
    title: 'Ubuntu',
    Svg: require('@site/static/img/ubuntu.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=ubuntu`,
  },
];

const OtherDistros = {
  title: 'Other distros supported',
  Svg: require('@site/static/img/tux.svg').default,
  censusUrl: `${CENSUS_BASE_URL}?#distro-all`,
  badgeLabel: 'All distros on Census ↗',
};

function DistroItem({Svg, title, censusUrl, badgeLabel = 'Census ↗', featured = false}) {
  return (
    <a
      href={censusUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.distroCard} ${featured ? styles.otherDistrosCard : ''}`}
      title={`${title} — View live usage on Penguins Eggs Census`}>
      <div className={styles.iconWrapper}>
        <Svg className={styles.distroSvg} role="img" aria-label={title} />
      </div>
      <span className={styles.distroName}>{title}</span>
      <span className={styles.censusBadge}>{badgeLabel}</span>
    </a>
  );
}

export default function HomepageFeatures() {
  return (
    <section className={styles.features} aria-label="Supported Linux distributions in Furnace">
      <div className="container">
        <div className={styles.distroGrid}>
          {DistroList.map((props) => (
            <DistroItem key={props.title} {...props} />
          ))}
        </div>
        <div className={styles.otherDistrosRow}>
          <DistroItem {...OtherDistros} featured />
        </div>
      </div>
    </section>
  );
}
