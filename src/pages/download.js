import React, {useState, useEffect, useMemo} from 'react';
import clsx from 'clsx';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import useBasketData from '@site/src/components/BasketDownloads/useBasketData';
import {ARCH_META} from '@site/src/components/BasketDownloads/basketParser';
import styles from './download.module.css';

const BASKET_URL = 'https://penguins-eggs.net/basket/';
const GITHUB_EGGS_RELEASES = 'https://github.com/pieroproietti/penguins-eggs/releases';
const GITHUB_LAB_RELEASES = 'https://github.com/pieroproietti/penguins-lab/releases';

function DownloadSvg({className}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}

function CopySvg({className}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckSvg({className}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function ChipSvg({className}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <line x1="9" y1="1" x2="9" y2="4" />
      <line x1="15" y1="1" x2="15" y2="4" />
      <line x1="9" y1="20" x2="9" y2="23" />
      <line x1="15" y1="20" x2="15" y2="23" />
      <line x1="20" y1="9" x2="23" y2="9" />
      <line x1="20" y1="14" x2="23" y2="14" />
      <line x1="1" y1="9" x2="4" y2="9" />
      <line x1="1" y1="14" x2="4" y2="14" />
    </svg>
  );
}

function CopyCodeBox({title, code, hint}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className={styles.terminalBox}>
      <div className={styles.terminalBar}>
        <div className={styles.terminalDots} aria-hidden="true">
          <span className={styles.dotRed} />
          <span className={styles.dotAmber} />
          <span className={styles.dotGreen} />
        </div>
        <span className={styles.terminalTitle}>{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className={clsx(styles.copyBtn, copied && styles.copyBtnSuccess)}
          aria-label="Copy installation commands">
          {copied ? (
            <>
              <CheckSvg className={styles.copyIcon} />
              <span>Copied</span>
            </>
          ) : (
            <>
              <CopySvg className={styles.copyIcon} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className={styles.terminalPre}>
        <code>{code}</code>
      </pre>
      {hint && <div className={styles.terminalHint}>{hint}</div>}
    </div>
  );
}

function DistroLogo({logoPath, alt}) {
  const src = useBaseUrl(logoPath || '/img/tux.svg');
  return <img src={src} alt={alt} className={styles.isoLogo} loading="lazy" />;
}

export default function DownloadPage() {
  const {
    eggsSetup,
    eggsLatestVersion,
    labSetup,
    labLatestVersion,
    otherPackages,
    isos,
    isLive,
  } = useBasketData();

  const [selectedEggsArch, setSelectedEggsArch] = useState('amd64');
  const [selectedLabArch, setSelectedLabArch] = useState('amd64');
  const [isoArchFilter, setIsoArchFilter] = useState('all');
  const [isoFlavorFilter, setIsoFlavorFilter] = useState('all');

  // Auto-select visitor CPU architecture when detectable
  useEffect(() => {
    const ua = (navigator.userAgent || '').toLowerCase();
    if (ua.includes('aarch64') || ua.includes('arm64')) {
      setSelectedEggsArch('arm64');
    } else if (ua.includes('riscv64')) {
      setSelectedEggsArch('riscv64');
    } else if (ua.includes('loongarch64') || ua.includes('loong64')) {
      setSelectedEggsArch('loong64');
    }
  }, []);

  const activeEggsItem = useMemo(() => {
    if (!eggsSetup.length) return null;
    return eggsSetup.find((i) => i.arch === selectedEggsArch) || eggsSetup[0];
  }, [eggsSetup, selectedEggsArch]);

  const activeLabItem = useMemo(() => {
    if (!labSetup.length) return null;
    return labSetup.find((i) => i.arch === selectedLabArch) || labSetup[0];
  }, [labSetup, selectedLabArch]);

  const availableIsoArchs = useMemo(() => {
    const counts = {};
    for (const iso of isos) {
      counts[iso.arch] = (counts[iso.arch] || 0) + 1;
    }
    return Object.keys(counts)
      .sort((a, b) => (ARCH_META[a]?.order ?? 99) - (ARCH_META[b]?.order ?? 99))
      .map((arch) => ({arch, count: counts[arch]}));
  }, [isos]);

  const availableIsoFlavors = useMemo(() => {
    const counts = {};
    for (const iso of isos) {
      counts[iso.flavor] = (counts[iso.flavor] || 0) + 1;
    }
    return Object.entries(counts).map(([flavor, count]) => ({flavor, count}));
  }, [isos]);

  const filteredIsos = useMemo(() => {
    return isos.filter((iso) => {
      if (isoArchFilter !== 'all' && iso.arch !== isoArchFilter) return false;
      if (isoFlavorFilter !== 'all' && iso.flavor !== isoFlavorFilter) return false;
      return true;
    });
  }, [isos, isoArchFilter, isoFlavorFilter]);

  const eggsInstallCmd = activeEggsItem
    ? `curl -fLO ${activeEggsItem.url}\nchmod +x ${activeEggsItem.name}\nsudo ./${activeEggsItem.name}`
    : 'make setup && sudo ./eggs-setup';

  const labInstallCmd = activeLabItem
    ? `curl -fLO ${activeLabItem.url}\nchmod +x ${activeLabItem.name}\nsudo ./${activeLabItem.name}`
    : 'sudo ./lab-setup-amd64';

  const downloadJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          name: "Penguins' Eggs Static Suite (eggs-setup)",
          url: 'https://penguins-eggs.net/download',
          downloadUrl: activeEggsItem?.url || 'https://penguins-eggs.net/basket/packages/',
          ...(eggsLatestVersion ? {softwareVersion: eggsLatestVersion} : {}),
          applicationCategory: 'SystemApplication',
          operatingSystem: 'Linux (amd64, arm64, riscv64, loong64; glibc & musl)',
          license: 'https://opensource.org/licenses/MIT',
          offers: {'@type': 'Offer', price: '0', priceCurrency: 'EUR'},
          author: {'@type': 'Person', name: 'Piero Proietti'},
        },
        {
          '@type': 'SoftwareApplication',
          name: 'Penguins Lab Multi-Arch QEMU/KVM Orchestrator (lab-setup)',
          url: 'https://penguins-eggs.net/docs/lab',
          downloadUrl: activeLabItem?.url || 'https://penguins-eggs.net/basket/packages/',
          ...(labLatestVersion ? {softwareVersion: labLatestVersion} : {}),
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Linux (amd64, arm64, riscv64, loong64)',
          license: 'https://opensource.org/licenses/MIT',
          offers: {'@type': 'Offer', price: '0', priceCurrency: 'EUR'},
          author: {'@type': 'Person', name: 'Piero Proietti'},
        },
      ],
    }),
    [activeEggsItem, activeLabItem, eggsLatestVersion, labLatestVersion],
  );

  return (
    <Layout
      title="Download Penguins' Eggs, Chef, Wizard & Lab — Linux Static Installers & Live ISOs"
      description="Download universal zero-dependency static installers (eggs-setup, lab-setup) and ready-to-boot multi-arch Linux Live ISOs for amd64, arm64, riscv64, and loong64.">
      <Head>
        <script type="application/ld+json">{JSON.stringify(downloadJsonLd)}</script>
      </Head>
      <header className={styles.heroHeader}>
        <div className="container">
          <div className={styles.heroTopRow}>
            <span className={styles.liveSyncBadge}>
              <span className={styles.liveDot} aria-hidden="true" />
              {isLive ? 'Synced live with /basket/' : 'Basket catalog ready'}
            </span>
            <div className={styles.rawLinks}>
              <a href={BASKET_URL} className={styles.rawLink}>
                Browse raw /basket/ index
              </a>
              <a
                href={GITHUB_EGGS_RELEASES}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.rawLink}>
                GitHub Releases ↗
              </a>
            </div>
          </div>

          <h1 className={styles.heroTitle}>Download Penguins&apos; Eggs</h1>
          <p className={styles.heroSubtitle}>
            One self-contained static binary per CPU architecture — compatible with both{' '}
            <code>glibc</code> and <code>musl</code> across Debian, Ubuntu, Arch, Fedora, RHEL,
            Alpine, openSUSE, Devuan, Manjaro, openEuler and openKylin.
          </p>
        </div>
      </header>

      <main className={clsx('container', styles.mainContent)}>
        {/* 1. Universal Static Suite: eggs-setup */}
        <section className={styles.installerSection} aria-labelledby="installers">
          <div className={styles.sectionHeader}>
            <div>
              <div className={styles.titleRow}>
                <Heading as="h2" id="installers" className={styles.sectionTitle}>
                  1. Penguins&apos; Eggs Static Suite (<code>eggs-setup</code>)
                </Heading>
                {eggsLatestVersion && (
                  <span className={styles.versionPill}>v{eggsLatestVersion}</span>
                )}
              </div>
              <p className={styles.sectionDesc}>
                Atomically installs <strong>eggs</strong> (live ISO remastering &amp; Krill/Calamares
                installer), <strong>chef</strong> (declarative YAML provisioning),{' '}
                <strong>wizard</strong> (guided TUI), and <code>bash</code>/<code>zsh</code>/
                <code>fish</code> completions.
              </p>
            </div>
            <Link to="/docs/eggs/quickstart" className={styles.docsShortcut}>
              Quickstart guide →
            </Link>
          </div>

          <div className={styles.installerGrid}>
            <div className={styles.archCardsCol}>
              <div className={styles.colLabel}>Select CPU architecture</div>
              <div className={styles.archList}>
                {eggsSetup.map((item) => {
                  const meta = ARCH_META[item.arch] || {
                    key: item.arch,
                    isa: '',
                    theme: 'other',
                  };
                  const isSelected = activeEggsItem?.name === item.name;
                  return (
                    <div
                      key={item.name}
                      onClick={() => setSelectedEggsArch(item.arch)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedEggsArch(item.arch);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className={clsx(
                        styles.archSelectCard,
                        styles[`archTheme_${meta.theme}`],
                        isSelected && styles.archSelectCardActive,
                      )}>
                      <div className={styles.archCardLeft}>
                        <span className={styles.archIconBox}>
                          <ChipSvg className={styles.chipIcon} />
                        </span>
                        <div>
                          <div className={styles.archTitleLine}>
                            <span className={styles.archKey}>{item.arch}</span>
                            {meta.isa && <span className={styles.archIsa}>{meta.isa}</span>}
                          </div>
                          <div className={styles.archFileMeta}>
                            <code>{item.name}</code>
                            {item.size && <span>· {item.size}</span>}
                          </div>
                        </div>
                      </div>
                      <a
                        href={item.url}
                        onClick={(e) => e.stopPropagation()}
                        className={styles.directDownloadBtn}
                        title={`Download ${item.name}`}>
                        <DownloadSvg className={styles.btnSvg} />
                        <span>Download</span>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={styles.terminalCol}>
              <div className={styles.colLabel}>
                Install in 30 seconds ({activeEggsItem?.arch || 'amd64'})
              </div>
              <CopyCodeBox
                title={`bash — ${activeEggsItem?.name || 'eggs-setup'}`}
                code={eggsInstallCmd}
                hint={
                  <>
                    Then verify without root: <code>eggs detect</code> — or launch the guided TUI:{' '}
                    <code>wizard</code>
                  </>
                }
              />
            </div>
          </div>
        </section>

        {/* 2. Multi-Arch VM Orchestrator: lab-setup */}
        {labSetup.length > 0 && (
          <section className={styles.installerSection} aria-labelledby="lab-setup-heading">
            <div className={styles.sectionHeader}>
              <div>
                <div className={styles.titleRow}>
                  <h2 id="lab-setup-heading" className={styles.sectionTitle}>
                    2. Penguins Lab QEMU/KVM Orchestrator (<code>lab-setup</code>)
                  </h2>
                  {labLatestVersion && (
                    <span className={styles.versionPillCyan}>v{labLatestVersion}</span>
                  )}
                </div>
                <p className={styles.sectionDesc}>
                  Proxmox VE-style multi-arch (<code>amd64</code>, <code>arm64</code>,{' '}
                  <code>riscv64</code>, <code>loong64</code>) VM orchestrator with CLI and embedded
                  Web UI on <code>127.0.0.1:7006</code> — ideal for testing hatched Live ISOs.
                </p>
              </div>
              <div className={styles.headerLinksGroup}>
                <a
                  href={GITHUB_LAB_RELEASES}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.docsShortcutMuted}>
                  GitHub ↗
                </a>
                <Link to="/docs/lab" className={styles.docsShortcut}>
                  Lab docs →
                </Link>
              </div>
            </div>

            <div className={styles.installerGrid}>
              <div className={styles.archCardsCol}>
                <div className={styles.colLabel}>Available installer binaries</div>
                <div className={styles.archList}>
                  {labSetup.map((item) => {
                    const meta = ARCH_META[item.arch] || {
                      key: item.arch,
                      isa: '',
                      theme: 'other',
                    };
                    const isSelected = activeLabItem?.name === item.name;
                    return (
                      <div
                        key={item.name}
                        onClick={() => setSelectedLabArch(item.arch)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedLabArch(item.arch);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        className={clsx(
                          styles.archSelectCard,
                          styles[`archTheme_${meta.theme}`],
                          isSelected && styles.archSelectCardActive,
                        )}>
                        <div className={styles.archCardLeft}>
                          <span className={styles.archIconBox}>
                            <ChipSvg className={styles.chipIcon} />
                          </span>
                          <div>
                            <div className={styles.archTitleLine}>
                              <span className={styles.archKey}>{item.arch}</span>
                              {meta.isa && <span className={styles.archIsa}>{meta.isa}</span>}
                            </div>
                            <div className={styles.archFileMeta}>
                              <code>{item.name}</code>
                              {item.size && <span>· {item.size}</span>}
                            </div>
                          </div>
                        </div>
                        <a
                          href={item.url}
                          onClick={(e) => e.stopPropagation()}
                          className={styles.directDownloadBtn}
                          title={`Download ${item.name}`}>
                          <DownloadSvg className={styles.btnSvg} />
                          <span>Download</span>
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={styles.terminalCol}>
                <div className={styles.colLabel}>
                  Install Penguins Lab ({activeLabItem?.arch || 'amd64'})
                </div>
                <CopyCodeBox
                  title={`bash — ${activeLabItem?.name || 'lab-setup'}`}
                  code={labInstallCmd}
                  hint={
                    <>
                      Check host acceleration: <code>lab setup --check</code> — start Web UI:{' '}
                      <code>sudo lab start</code>
                    </>
                  }
                />
              </div>
            </div>
          </section>
        )}

        {/* Extra files in /basket/packages/ if any */}
        {otherPackages.length > 0 && (
          <section className={styles.extraSection} aria-label="Additional packages">
            <h3 className={styles.extraTitle}>Additional files in /basket/packages/</h3>
            <div className={styles.extraList}>
              {otherPackages.map((pkg) => (
                <a key={pkg.name} href={pkg.url} className={styles.extraPill}>
                  <DownloadSvg className={styles.btnSvg} />
                  <code>{pkg.name}</code>
                  {pkg.size && <span className={styles.extraSize}>{pkg.size}</span>}
                </a>
              ))}
            </div>
          </section>
        )}

        {/* 3. Ready-to-Boot Live ISOs */}
        <section className={styles.isosSection} aria-labelledby="naked">
          <div className={styles.sectionHeader}>
            <div>
              <div className={styles.titleRow}>
                <Heading as="h2" id="naked" className={styles.sectionTitle}>
                  3. Ready-to-Boot Live ISOs
                </Heading>
                <span className={styles.countPill}>{filteredIsos.length} ISOs</span>
              </div>
              <p className={styles.sectionDesc}>
                Clean, hybrid BIOS/UEFI live images hatched with <code>penguins-eggs</code> across
                Linux families and CPU architectures — ready to boot from USB, QEMU/KVM, or{' '}
                <code>penguins-lab</code>, and transformable into full desktops with{' '}
                <code>chef</code>.
              </p>
            </div>
            <a href={`${BASKET_URL}isos/`} className={styles.docsShortcutMuted}>
              Raw /basket/isos/
            </a>
          </div>

          <div className={styles.filterBar}>
            <div className={styles.filterGroup} role="group" aria-label="Filter ISOs by architecture">
              <button
                type="button"
                onClick={() => setIsoArchFilter('all')}
                className={clsx(
                  styles.filterChip,
                  isoArchFilter === 'all' && styles.filterChipActive,
                )}>
                All archs ({isos.length})
              </button>
              {availableIsoArchs.map(({arch, count}) => (
                <button
                  key={arch}
                  type="button"
                  onClick={() => setIsoArchFilter(arch)}
                  className={clsx(
                    styles.filterChip,
                    isoArchFilter === arch && styles.filterChipActive,
                  )}>
                  {arch} ({count})
                </button>
              ))}
            </div>

            {availableIsoFlavors.length > 1 && (
              <div className={styles.filterGroup} role="group" aria-label="Filter ISOs by edition">
                <button
                  type="button"
                  onClick={() => setIsoFlavorFilter('all')}
                  className={clsx(
                    styles.filterChip,
                    isoFlavorFilter === 'all' && styles.filterChipActive,
                  )}>
                  All editions
                </button>
                {availableIsoFlavors.map(({flavor, count}) => (
                  <button
                    key={flavor}
                    type="button"
                    onClick={() => setIsoFlavorFilter(flavor)}
                    className={clsx(
                      styles.filterChip,
                      isoFlavorFilter === flavor && styles.filterChipActive,
                    )}>
                    {flavor} ({count})
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={styles.isoGrid}>
            {filteredIsos.map((iso) => {
              const archTheme = ARCH_META[iso.arch]?.theme || 'other';
              return (
                <article key={`${iso.folder}-${iso.name}`} className={styles.isoCard}>
                  <div className={styles.isoCardTop}>
                    <div className={styles.isoIdentity}>
                      <div className={styles.isoLogoBox}>
                        <DistroLogo logoPath={iso.logo} alt={iso.distroLabel} />
                      </div>
                      <div className={styles.isoHeadText}>
                        <h3 className={styles.isoDistroTitle}>{iso.fullTitle}</h3>
                        <div className={styles.isoBadgesRow}>
                          <span
                            className={clsx(
                              styles.isoArchBadge,
                              styles[`isoArch_${archTheme}`],
                            )}>
                            {iso.arch}
                          </span>
                          <span className={styles.isoFlavorBadge}>{iso.flavor}</span>
                          {iso.size && <span className={styles.isoSizeText}>{iso.size}</span>}
                        </div>
                      </div>
                    </div>
                    <div className={styles.isoFilename} title={iso.name}>
                      <code>{iso.name}</code>
                    </div>
                  </div>

                  <div className={styles.isoCardFooter}>
                    <span className={styles.isoDate}>{iso.buildDate || iso.lastModified}</span>
                    <div className={styles.isoActions}>
                      {iso.checksumUrl && (
                        <a
                          href={iso.checksumUrl}
                          className={styles.checksumLink}
                          title="Download checksum">
                          SHA256
                        </a>
                      )}
                      <a href={iso.url} className={styles.isoDownloadLink}>
                        <DownloadSvg className={styles.btnSvg} />
                        <span>Download ISO</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </Layout>
  );
}
