import React from 'react';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useCensusData from '@site/src/components/CensusWorldMap/useCensusData';
import styles from './styles.module.css';

const CENSUS_BASE_URL = 'https://penguins-eggs.net/api/census';

const DISTRO_LIST = [
  {
    key: 'alpine',
    title: 'Alpine Linux',
    stack: 'apk · musl',
    theme: 'theme_alpine',
    contrastTile: true,
    Svg: require('@site/static/img/alpinelinux-icon.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=alpine`,
  },
  {
    key: 'arch',
    title: 'Arch Linux',
    stack: 'pacman · archiso',
    theme: 'theme_arch',
    Svg: require('@site/static/img/arch.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=arch`,
  },
  {
    key: 'debian',
    title: 'Debian',
    stack: 'apt · live-boot',
    theme: 'theme_debian',
    Svg: require('@site/static/img/debian.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=debian`,
  },
  {
    key: 'devuan',
    title: 'Devuan',
    stack: 'apt · sysvinit',
    theme: 'theme_devuan',
    contrastTile: true,
    Svg: require('@site/static/img/devuan-icon.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=devuan`,
  },
  {
    key: 'fedora',
    title: 'Fedora',
    stack: 'dnf · dracut',
    theme: 'theme_fedora',
    Svg: require('@site/static/img/fedora.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=fedora`,
  },
  {
    key: 'manjaro',
    title: 'Manjaro',
    stack: 'pacman · miso',
    theme: 'theme_manjaro',
    Svg: require('@site/static/img/manjaro.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=manjaro`,
  },
  {
    key: 'openeuler',
    title: 'openEuler',
    stack: 'dnf · dracut',
    theme: 'theme_openeuler',
    contrastTile: true,
    Svg: require('@site/static/img/openeuler-icon.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=openeuler`,
  },
  {
    key: 'openkylin',
    title: 'openKylin',
    stack: 'apt · casper',
    theme: 'theme_openkylin',
    Svg: require('@site/static/img/openkylin-icon.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=openkylin`,
  },
  {
    key: 'opensuse',
    title: 'openSUSE',
    stack: 'zypper · dracut',
    theme: 'theme_opensuse',
    Svg: require('@site/static/img/opensuse.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=opensuse-slowroll`,
  },
  {
    key: 'ubuntu',
    title: 'Ubuntu',
    stack: 'apt · casper',
    theme: 'theme_ubuntu',
    Svg: require('@site/static/img/ubuntu.svg').default,
    censusUrl: `${CENSUS_BASE_URL}?distro=ubuntu`,
  },
];

const DERIVATIVES = [
  {label: 'Linux Mint', logo: '/img/linuxmint.svg', query: 'linuxmint'},
  {label: 'AlmaLinux', logo: '/img/almalinux.svg', query: 'almalinux'},
  {label: 'Rocky Linux', logo: '/img/rocky.svg', query: 'rocky'},
  {label: 'EndeavourOS', logo: '/img/endeavouros.svg', query: 'endeavouros'},
  {label: 'BigLinux', logo: '/img/biglinux.png', query: 'biglinux'},
  {label: 'Pop!_OS', logo: '/img/pop-os.svg', query: 'pop'},
  {label: 'CachyOS', query: 'cachyos'},
  {label: 'Garuda', query: 'garuda'},
];

const TuxSvg = require('@site/static/img/tux.svg').default;

function ArrowUpRightIcon() {
  return (
    <svg
      className={styles.cornerArrow}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="7 7 17 7 17 17" />
    </svg>
  );
}

function DistroCard({Svg, title, stack, theme, contrastTile, censusUrl}) {
  return (
    <a
      href={censusUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={clsx(styles.distroCard, styles[theme])}
      title={`${title} — View live usage on Penguins Eggs Census`}>
      <ArrowUpRightIcon />
      <div className={clsx(styles.iconTile, contrastTile && styles.iconTileContrast)}>
        <Svg className={styles.distroSvg} role="img" aria-label={title} />
      </div>
      <div className={styles.cardBody}>
        <span className={styles.distroName}>{title}</span>
        <code className={styles.distroStack}>{stack}</code>
      </div>
    </a>
  );
}

function DerivativeChip({label, logo, query}) {
  const logoUrl = useBaseUrl(logo || '');
  return (
    <a
      href={`${CENSUS_BASE_URL}?distro=${encodeURIComponent(query)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.derivativeChip}
      title={`${label} — View live usage on Penguins Eggs Census`}>
      {logo && (
        <img
          src={logoUrl}
          alt=""
          width="15"
          height="15"
          loading="lazy"
          decoding="async"
          className={styles.derivativeIcon}
        />
      )}
      <span>{label}</span>
    </a>
  );
}

export default function HomepageFeatures() {
  const censusData = useCensusData();
  const totalDistros =
    typeof censusData?.total_distros === 'number' && censusData.total_distros > 0
      ? censusData.total_distros.toLocaleString('en-US')
      : null;

  return (
    <section
      className={styles.features}
      aria-labelledby="supported-distros-title">
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2 id="supported-distros-title" className={styles.sectionTitle}>
            One static suite across Linux families
          </h2>
          <p className={styles.sectionLead}>
            Self-contained pure-Go binaries compatible with both <code>glibc</code> and{' '}
            <code>musl</code> — resolving packages and live boot drivers automatically at runtime.
          </p>
        </div>

        <div className={styles.distroGrid}>
          {DISTRO_LIST.map((props) => (
            <DistroCard key={props.key} {...props} />
          ))}
        </div>

        <div className={styles.derivativesBar}>
          <div className={styles.derivativesMain}>
            <div className={styles.tuxBadge} aria-hidden="true">
              <TuxSvg className={styles.tuxSvg} />
            </div>
            <div className={styles.derivativesContent}>
              <span className={styles.derivativesTitle}>
                Plus derivatives &amp; enterprise respins
              </span>
              <div className={styles.derivativesChips}>
                {DERIVATIVES.map((item) => (
                  <DerivativeChip key={item.query} {...item} />
                ))}
              </div>
            </div>
          </div>

          <a
            href={`${CENSUS_BASE_URL}?#distro-all`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.allDistrosButton}
            title="Explore all Linux distributions recorded on Penguins Eggs Census">
            <span>
              {totalDistros ? `All ${totalDistros} distros on Census` : 'All distros on Census'}
            </span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
