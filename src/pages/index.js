import React from 'react';
import clsx from 'clsx';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import CensusArch from '@site/src/components/CensusArch';
import CensusWorldMap from '@site/src/components/CensusWorldMap';
import useCensusData from '@site/src/components/CensusWorldMap/useCensusData';
import ColibriShowcase from '@site/src/components/ColibriShowcase';

import styles from './index.module.css';

const iconProps = {
  className: styles.buttonIcon,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '2',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
};

function EggIcon() {
  return (
    <svg {...iconProps}>
      <path
        d="M12 2.5C8 2.5 5 8.5 5 14a7 7 0 0 0 14 0c0-5.5-3-11.5-7-11.5Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path d="M8.5 13c0-2.8 1.3-5.6 3-7" />
    </svg>
  );
}

function ChefIcon() {
  return (
    <svg {...iconProps}>
      <path
        d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path d="M6 17h12" />
    </svg>
  );
}

function WizardIcon() {
  return (
    <svg {...iconProps}>
      <path
        d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path d="m14 7 3 3" />
      <path d="M5 6v4" />
      <path d="M19 14v4" />
      <path d="M10 2v2" />
      <path d="M7 8H3" />
      <path d="M21 16h-4" />
      <path d="M11 3H9" />
    </svg>
  );
}

function LabIcon() {
  return (
    <svg {...iconProps}>
      <path
        d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path d="M8.5 2h7" />
      <path d="M7 16h10" />
    </svg>
  );
}

function CensusIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.15" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}

function DownloadsIcon() {
  return (
    <svg {...iconProps}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}

function SupportIcon() {
  return (
    <svg {...iconProps}>
      <path
        d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
        fill="currentColor"
        fillOpacity="0.24"
      />
    </svg>
  );
}

const USAGE_CARDS = [
  {
    key: 'live-iso',
    icon: '📦',
    title: 'Live & Installable ISO',
    description:
      'Package your configured system into a clean, hybrid UEFI/BIOS live image — ready to boot from USB or install to disk with Krill and Calamares.',
    commands: ['sudo eggs produce', 'wizard'],
    to: '/docs/eggs/quickstart',
    linkLabel: 'Quickstart →',
  },
  {
    key: 'clone-backup',
    icon: '🔒',
    title: 'Clone & Encrypted Backup',
    description:
      'Capture an exact bootable snapshot of your machine — preserving accounts, settings, and personal data — with optional LUKS2 encryption.',
    commands: ['sudo eggs produce --clone', '--crypted'],
    to: '/docs/eggs/reference',
    linkLabel: 'CLI reference →',
  },
  {
    key: 'custom-distro',
    icon: '🎨',
    title: 'Custom Distro Respins',
    description:
      'Build tailored desktops, costumes, and developer workstations from a minimal CLI base across Linux families using declarative YAML recipes.',
    commands: ['chef', 'chef colibri calamares'],
    to: '/docs/chef',
    linkLabel: 'Chef guide →',
  },
];

const CENSUS_BASE_URL = 'https://penguins-eggs.net/api/census';

function formatStatNumber(n) {
  return typeof n === 'number' && n > 0 ? n.toLocaleString('en-US') : '—';
}

function CensusStatsBox() {
  const censusData = useCensusData();
  const machines = formatStatNumber(censusData?.unique_machines);
  const distros = formatStatNumber(censusData?.total_distros);
  const countries = formatStatNumber(censusData?.total_countries);

  return (
    <div className={styles.statsBox} role="region" aria-label="Live Penguins Eggs usage statistics">
      <div className={styles.statsMain}>
        <span className={styles.statsLiveDot} aria-hidden="true" />
        <p className={styles.statsText}>
          <a
            href={`${CENSUS_BASE_URL}#unique-machines`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.statsHighlight}
            title="View unique machines on Penguins Eggs Census">
            {machines} machines
          </a>
          ,{' '}
          <a
            href={`${CENSUS_BASE_URL}#distro-all`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.statsHighlight}
            title="View all Linux distributions on Penguins Eggs Census">
            {distros} distributions
          </a>{' '}
          in{' '}
          <a
            href={`${CENSUS_BASE_URL}#country-all`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.statsHighlight}
            title="View all countries on Penguins Eggs Census">
            {countries} countries
          </a>{' '}
          use <strong>penguins-eggs</strong> to create live ISOs from their Linux systems.
        </p>
      </div>
      <a
        href={CENSUS_BASE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.statsCensusBadge}
        title="Explore live anonymous telemetry on Penguins Eggs Census">
        Live Census ↗
      </a>
    </div>
  );
}

function UsageIntro() {
  return (
    <section
      className={clsx('container', styles.usageSection)}
      aria-labelledby="usage-intro-title">
      <div className={styles.usageHeader}>
        <h2 id="usage-intro-title" className={styles.usageTitle}>
          Remaster your Linux into a live ISO
        </h2>
        <p className={styles.usageLead}>
          Create a bootable, installable image of your system — complete with all your apps,
          configurations, and data.
        </p>
      </div>

      <div className={styles.usageGrid}>
        {USAGE_CARDS.map(({key, icon, title, description, commands, to, linkLabel}) => (
          <article key={key} className={styles.usageCard}>
            <div className={styles.usageCardTop}>
              <div className={styles.usageCardHeader}>
                <span className={styles.usageCardIcon} aria-hidden="true">
                  {icon}
                </span>
                <h3 className={styles.usageCardTitle}>
                  <Link to={to} className={styles.usageCardTitleLink}>
                    {title}
                  </Link>
                </h3>
              </div>
              <p className={styles.usageCardText}>{description}</p>
            </div>

            <div className={styles.usageCardFooter}>
              <div className={styles.usageCommands}>
                {commands.map((cmd) => (
                  <code key={cmd} className={styles.usageCmd}>
                    {cmd}
                  </code>
                ))}
              </div>
              <Link to={to} className={styles.usageCardLink}>
                {linkLabel}
              </Link>
            </div>
          </article>
        ))}
      </div>

      <CensusStatsBox />
    </section>
  );
}

const SUITE_BUTTONS = [
  {
    key: 'eggs',
    label: 'eggs',
    subtitle: 'remaster ISO',
    title: "Penguins' Eggs Manual",
    to: '/docs/eggs',
    theme: 'theme_eggs',
    Icon: EggIcon,
  },
  {
    key: 'chef',
    label: 'chef',
    subtitle: 'YAML recipes',
    title: 'Penguins Chef YAML Provisioning',
    to: '/docs/chef',
    theme: 'theme_chef',
    Icon: ChefIcon,
  },
  {
    key: 'wizard',
    label: 'wizard',
    subtitle: 'guided TUI',
    title: 'Wizard TUI',
    to: '/docs/eggs/wizard',
    theme: 'theme_wizard',
    Icon: WizardIcon,
  },
  {
    key: 'lab',
    label: 'lab',
    subtitle: 'QEMU VMs',
    title: 'Penguins Lab QEMU VM Orchestrator',
    to: '/docs/lab',
    theme: 'theme_lab',
    Icon: LabIcon,
  },
];

const ECOSYSTEM_BUTTONS = [
  {
    key: 'download',
    label: 'download',
    subtitle: 'setup & ISOs',
    title: 'Download installers and ISOs',
    to: '/download',
    theme: 'theme_download',
    Icon: DownloadsIcon,
  },
  {
    key: 'census',
    label: 'census',
    subtitle: 'live map',
    title: 'Penguins Eggs Worldwide Usage',
    to: 'https://penguins-eggs.net/api/census',
    target: '_self',
    liveDot: true,
    theme: 'theme_census',
    Icon: CensusIcon,
  },
  {
    key: 'support',
    label: 'support',
    subtitle: 'donate',
    title: 'Support',
    to: '/docs/support',
    theme: 'theme_support',
    Icon: SupportIcon,
  },
];

function HeroActionButton({label, subtitle, title, to, target, liveDot, theme, Icon}) {
  return (
    <Link
      className={clsx(styles.heroButton, styles[theme])}
      title={title}
      to={to}
      {...(target ? {target} : {})}>
      <span className={styles.heroIconBadge}>
        <Icon />
        {liveDot && <span className={styles.heroLiveDot} aria-hidden="true" />}
      </span>
      <span className={styles.heroButtonText}>
        <span className={styles.heroButtonLabel}>{label}</span>
        <span className={styles.heroButtonSub}>{subtitle}</span>
      </span>
    </Link>
  );
}

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <h1 className="hero__title">{siteConfig.title}</h1>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.heroActions}>
          <div className={styles.buttonGroup} role="group" aria-label="Penguins Eggs suite documentation">
            {SUITE_BUTTONS.map((btn) => (
              <HeroActionButton key={btn.key} {...btn} />
            ))}
          </div>
          <span className={styles.buttonDivider} aria-hidden="true" />
          <div className={styles.buttonGroup} role="group" aria-label="Downloads, live census and support">
            {ECOSYSTEM_BUTTONS.map((btn) => (
              <HeroActionButton key={btn.key} {...btn} />
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://penguins-eggs.net/#website',
      url: 'https://penguins-eggs.net',
      name: "penguins' eggs",
      description:
        'Universal pure-Go Linux live ISO remastering, system cloning, bare-metal installation, and declarative YAML provisioning suite across Debian, Ubuntu, Arch, Fedora, RHEL, Alpine, openSUSE, and derivatives.',
      inLanguage: 'en',
      publisher: {
        '@type': 'Person',
        name: 'Piero Proietti',
        url: 'https://penguins-eggs.net/docs/about-me',
        sameAs: ['https://github.com/pieroproietti'],
      },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://penguins-eggs.net/#software',
      name: "Penguins' Eggs",
      alternateName: ['penguins-eggs', 'eggs', 'eggs-setup', 'penguins-chef'],
      url: 'https://penguins-eggs.net',
      downloadUrl: 'https://penguins-eggs.net/download',
      installUrl: 'https://penguins-eggs.net/download',
      softwareHelp: 'https://penguins-eggs.net/docs',
      releaseNotes: 'https://github.com/pieroproietti/penguins-eggs/releases',
      image: 'https://penguins-eggs.net/img/penguins-eggs-social-card.jpg',
      applicationCategory: 'SystemApplication',
      applicationSubCategory: 'Linux Live ISO Remastering & System Provisioning',
      operatingSystem:
        'Linux (Debian, Ubuntu, Linux Mint, Devuan, Arch, Manjaro, Fedora, RHEL, Rocky, AlmaLinux, Alpine, openSUSE, openEuler, openKylin; amd64, arm64, riscv64)',
      license: 'https://opensource.org/licenses/MIT',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
      author: {
        '@type': 'Person',
        name: 'Piero Proietti',
        url: 'https://github.com/pieroproietti',
      },
      featureList: [
        'Bootable hybrid UEFI/BIOS Live ISO creation (sudo eggs produce)',
        'System cloning and LUKS2-encrypted live backups (--clone, --crypted)',
        'Krill TUI/unattended and dynamic Calamares GUI bare-metal installer',
        'Declarative cross-distro YAML provisioning (chef)',
        'Guided TUI frontend for new users (wizard)',
        'Zero-dependency static Go binaries (eggs-setup) for glibc and musl',
      ],
    },
  ],
};

export default function Home() {
  return (
    <Layout
      title="Linux Live ISO Remastering, System Cloning & YAML Provisioning"
      description="Create bootable UEFI/BIOS Linux Live ISOs, encrypted system clones, and custom distro respins across Debian, Ubuntu, Arch, Fedora, Alpine, and openSUSE. On the road of Remastersys, Refracta, Systemback, and Knoppix.">
      <Head>
        <script type="application/ld+json">{JSON.stringify(HOME_JSON_LD)}</script>
      </Head>
      <HomepageHeader />
      <main>
        <div className={clsx('container', styles.headerImageContainer)}>
          <picture>
            <source srcSet={useBaseUrl('/img/penguins-header.webp')} type="image/webp" />
            <img
              className={styles.headerImage}
              src={useBaseUrl('/img/penguins-header.png')}
              alt="penguins' eggs — penguins representing Linux distributions working together to remaster their systems"
              width="2172"
              height="724"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </div>
        <UsageIntro />
        <HomepageFeatures />
        <div className={clsx('container', styles.worldMapContainer)}>
          <CensusWorldMap />
        </div>
        <ColibriShowcase />
        <div className={clsx('container', styles.archContainer)}>
          <CensusArch />
        </div>
      </main>
    </Layout>
  );
}
