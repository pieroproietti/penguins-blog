import React from 'react';
import clsx from 'clsx';
import useCensusData from '@site/src/components/CensusWorldMap/useCensusData';
import styles from './styles.module.css';

const CENSUS_URL = 'https://penguins-eggs.net/api/census';
const CENSUS_ARCH_URL = `${CENSUS_URL}#arch`;

const PRIMARY_ARCHS = [
  {key: 'amd64', isa: 'x86_64', theme: 'amd64'},
  {key: 'arm64', isa: 'aarch64', theme: 'arm64'},
  {key: 'riscv64', isa: 'RISC-V', theme: 'riscv64'},
];

const ARCH_ALIASES = {
  amd64: 'amd64',
  x86_64: 'amd64',
  arm64: 'arm64',
  aarch64: 'arm64',
  riscv64: 'riscv64',
  riscv: 'riscv64',
};

function ChipIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round">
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

export default function CensusArch() {
  const censusData = useCensusData();
  const totalEvents = censusData?.total_events || 0;
  const byArch = censusData?.by_arch || {};

  const normCounts = {amd64: 0, arm64: 0, riscv64: 0};
  const extraCounts = {};

  for (const [rawArch, cnt] of Object.entries(byArch)) {
    if (!cnt || cnt <= 0) continue;
    const clean = rawArch.trim().toLowerCase();
    if (!clean) continue;
    const canonical = ARCH_ALIASES[clean];
    if (canonical) {
      normCounts[canonical] = (normCounts[canonical] || 0) + cnt;
    } else {
      extraCounts[clean] = (extraCounts[clean] || 0) + cnt;
    }
  }

  const baseRows = PRIMARY_ARCHS.map((arch) => ({
    ...arch,
    count: normCounts[arch.key] || 0,
  }));

  const extraRows = Object.entries(extraCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({
      key,
      isa: key === 'loong64' || key === 'loongarch64' ? 'LoongArch' : '',
      theme: 'other',
      count,
    }));

  const allRows = [...baseRows, ...extraRows];
  const sumArch = allRows.reduce((acc, r) => acc + r.count, 0);
  const denom = sumArch > 0 ? sumArch : totalEvents;

  const rows = allRows.map((row) => {
    const pct = denom > 0 ? (row.count / denom) * 100 : 0;
    const pctLabel = `${pct.toFixed(1)}%`;
    const barWidth = row.count > 0 ? `${Math.max(3.0, pct).toFixed(1)}%` : '0%';
    return {
      ...row,
      pctLabel,
      barWidth,
    };
  });

  const activeSegments = rows.filter((r) => r.count > 0);

  return (
    <section
      className={styles.archPanel}
      id="arch"
      aria-label="Penguins Eggs Architecture Usage">
      <div className={styles.archHeader}>
        <h2 className={styles.panelTitle}>
          <a
            href={CENSUS_ARCH_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.titleLink}>
            Remaster your system on any architecture
          </a>
        </h2>
        <div className={styles.headerRight}>
          {activeSegments.length > 0 && (
            <div
              className={styles.archRatioTrack}
              role="img"
              aria-label="Architecture distribution bar">
              {activeSegments.map((seg) => (
                <div
                  key={seg.key}
                  className={clsx(styles.archRatioSeg, styles[`archSeg_${seg.theme}`])}
                  style={{flexGrow: seg.count}}
                  title={`${seg.key}: ${seg.count} (${seg.pctLabel})`}
                />
              ))}
            </div>
          )}
          <a
            href={CENSUS_ARCH_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.censusBadge}
            title="View live architecture breakdown on Penguins Eggs Census">
            Census ↗
          </a>
        </div>
      </div>

      <table className={styles.archTable}>
        <tbody className={styles.archTbody}>
          <tr className={styles.archRow}>
            {rows.map((row) => {
              const cardContent = (
                <>
                  <div className={styles.archCardMain}>
                    <div className={styles.archIdentity}>
                      <span className={styles.archChipIcon} aria-hidden="true">
                        <ChipIcon />
                      </span>
                      <span className={styles.archName}>{row.key}</span>
                      {row.isa && <span className={styles.archIsaBadge}>{row.isa}</span>}
                    </div>
                    <div className={styles.archMetrics}>
                      <span className={styles.archCount}>{row.count}</span>
                      <span className={styles.archPctPill}>{row.pctLabel}</span>
                    </div>
                  </div>
                  <div className={styles.archBar}>
                    <div
                      className={clsx(styles.archFill, styles[`archFill_${row.theme}`])}
                      style={{width: row.barWidth}}
                    />
                  </div>
                </>
              );

              return (
                <td key={row.key} className={styles.archCell}>
                  {row.count > 0 ? (
                    <a
                      href={`${CENSUS_URL}?arch=${encodeURIComponent(row.key)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={clsx(styles.archCard, styles[`archTheme_${row.theme}`])}
                      title={`Filter by arch: ${row.key}`}>
                      {cardContent}
                    </a>
                  ) : (
                    <div
                      className={clsx(
                        styles.archCard,
                        styles[`archTheme_${row.theme}`],
                        styles.isEmpty,
                      )}>
                      {cardContent}
                    </div>
                  )}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </section>
  );
}
