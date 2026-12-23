import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';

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

function DonateIcon() {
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
            <span>Eggs</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Penguins Chef YAML Provisioning"
            to="/docs/chef">
            <ChefIcon />
            <span>Chef</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Wizard TUI"
            to="/docs/eggs/wizard">
            <WizardIcon />
            <span>Wizard</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Penguins Eggs Worldwide Usage"
            to="https://penguins-eggs.net/api/census"
            target="_self">
            <CensusIcon />
            <span>Census</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton)}
            title="Download packages and ISOS"
            to="https://penguins-eggs.net/basket/">
            <DownloadsIcon />
            <span>Downloads</span>
          </Link>
          <Link
            className={clsx('button button--secondary button--lg', styles.heroButton, styles.donateButton)}
            title="Donate"
            to="/docs/donate">
            <DonateIcon />
            <span>Donate</span>
          </Link>
        </div>
      </div>
    </header>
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
        <div className={clsx('container', styles.videoContainer)}>
          <video
            className={styles.promoVideo}
            controls
            preload="metadata">
            <source src={useBaseUrl('/video/video_en.mp4#t=0.1')} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
        <div className={clsx('container', styles.wechatContainer)}>
          <div className={styles.wechatCard}>
            <a
              href={useBaseUrl('/img/wechat-artisan.png')}
              target="_blank"
              rel="noopener noreferrer"
              title="WeChat QR code">
              <img
                className={styles.wechatImage}
                src={useBaseUrl('/img/wechat-artisan.png')}
                alt="Scan with WeChat"
                width="820"
                height="1262"
                loading="lazy"
              />
            </a>
            <p className={styles.wechatCaption}>Scan with WeChat</p>
          </div>
        </div>
      </main>
    </Layout>
  );
}
