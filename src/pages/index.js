import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import CensusArch from '@site/src/components/CensusArch';
import CensusWorldMap from '@site/src/components/CensusWorldMap';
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
      <path d="M12 2.5C8 2.5 5 8.5 5 14a7 7 0 0 0 14 0c0-5.5-3-11.5-7-11.5Z" />
      <path d="M8.5 13c0-2.8 1.3-5.6 3-7" />
    </svg>
  );
}

function ChefIcon() {
  return (
    <svg {...iconProps}>
      <path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z" />
      <path d="M6 17h12" />
    </svg>
  );
}

function WizardIcon() {
  return (
    <svg {...iconProps}>
      <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z" />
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
      <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
      <path d="M8.5 2h7" />
      <path d="M7 16h10" />
    </svg>
  );
}

function CensusIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="10" />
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
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <h1 className="hero__title">{siteConfig.title}</h1>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Penguins' Eggs Manual"
            to="/docs/eggs">
            <EggIcon />
            <span>eggs</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Penguins Chef YAML Provisioning"
            to="/docs/chef">
            <ChefIcon />
            <span>chef</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Wizard TUI"
            to="/docs/eggs/wizard">
            <WizardIcon />
            <span>wizard</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Penguins Lab QEMU VM Orchestrator"
            to="/docs/lab">
            <LabIcon />
            <span>lab</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Penguins Eggs Worldwide Usage"
            to="https://penguins-eggs.net/api/census"
            target="_self">
            <CensusIcon />
            <span>census</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Download installers and ISOs"
            to="https://penguins-eggs.net/basket/">
            <DownloadsIcon />
            <span>download</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton, styles.supportButton)}
            title="Support"
            to="/docs/support">
            <SupportIcon />
            <span>support</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function LabShowcase() {
  const labImgUrl = useBaseUrl('/img/penguins-lab.png');

  return (
    <section
      className={styles.labSection}
      id="lab"
      aria-labelledby="penguins-lab-title">
      <div className="container">
        <div className={styles.labHeader}>
          <h2 id="penguins-lab-title" className={styles.labTitle}>
            penguins-lab — multi-arch QEMU/KVM orchestrator
          </h2>
          <p className={styles.labSubtitle}>
            Pure-Go (<code>CGO_ENABLED=0</code>) VM lab orchestrator across <code>amd64</code>,{' '}
            <code>arm64</code>, <code>loong64</code>, and <code>riscv64</code> with an embedded
            Proxmox VE-style Web UI (<code>create</code>, <code>start</code>, <code>stop</code>),
            strict <code>127.0.0.1:7006</code> default bind, conflict-free Proxmox VE symmetry, and
            live CD-ROM/ISO hot-swap via QMP.
          </p>
        </div>

        <figure className={styles.labCard}>
          <a
            href={labImgUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.labImageLink}
            title="Open full-size penguins-lab screenshot">
            <img
              src={labImgUrl}
              alt="penguins-lab Web UI — Go-based QEMU VM lab orchestrator with Proxmox-like tree, create/start/stop controls, 127.0.0.1 local bind, and live CD-ROM/ISO hot-swap via QMP"
              width="2560"
              height="1440"
              loading="lazy"
              decoding="async"
              className={styles.labScreenshot}
            />
          </a>
          <figcaption className={styles.labFooter}>
            <div className={styles.labPills}>
              <span className={styles.labBrand}>penguins-lab</span>
              <code className={styles.labPill}>amd64 · arm64 · loong64 · riscv64</code>
              <code className={styles.labPill}>127.0.0.1:7006 default bind</code>
              <code className={styles.labPill}>QMP ISO hot-swap</code>
            </div>
            <div className={styles.labActions}>
              <Link
                to="/docs/lab"
                className={styles.labActionBadge}
                title="Read the penguins-lab overview">
                Lab guide →
              </Link>
              <a
                href={labImgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.labActionBadge}
                title="Open full-size penguins-lab screenshot">
                Full screen ↗
              </a>
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title}`}
      description="On the road of Remastersys, Refracta, Systemback and father Knoppix!">
      <HomepageHeader />
      <main>
        <div className={clsx('container', styles.headerImageContainer)}>
          <img
            className={styles.headerImage}
            src={useBaseUrl('/img/penguins-header.png')}
            alt="penguins' eggs — penguins representing Linux distributions working together to remaster their systems"
            width="2172"
            height="724"
          />
        </div>
        <HomepageFeatures />
        <div className={clsx('container', styles.archContainer)}>
          <CensusArch />
        </div>
        <div className={clsx('container', styles.worldMapContainer)}>
          <CensusWorldMap />
        </div>
        <ColibriShowcase />
        <LabShowcase />
      </main>
    </Layout>
  );
}
