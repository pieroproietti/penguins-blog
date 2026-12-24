import React, {useEffect, useState} from 'react';
import useGlobalData from '@docusaurus/useGlobalData';
import worldMap from './world_map.json';
import fallbackSnapshot from './fallbackSnapshot.json';
import styles from './styles.module.css';

const CENSUS_URL = 'https://penguins-eggs.net/api/census';
const CENSUS_WORLD_MAP_URL = `${CENSUS_URL}#world-map`;

function countryToFlag(countryCode) {
  const code = (countryCode || '').trim().toUpperCase();
  if (!code || code === 'XX' || code.length !== 2) {
    return '';
  }
  const c0 = code.charCodeAt(0);
  const c1 = code.charCodeAt(1);
  if (c0 < 65 || c0 > 90 || c1 < 65 || c1 > 90) {
    return '';
  }
  return String.fromCodePoint(0x1f1e6 + (c0 - 65), 0x1f1e6 + (c1 - 65));
}

function lerpByte(a, b, t) {
  const v = a + (b - a) * t;
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return Math.round(v);
}

function toHex2(n) {
  return n.toString(16).padStart(2, '0');
}

function choroplethColor(count, maxCount) {
  if (count <= 0) {
    return '#162236';
  }
  let t = 1.0;
  if (maxCount > 1) {
    t = Math.log(count) / Math.log(maxCount);
    if (t < 0) t = 0;
    if (t > 1) t = 1;
  }
  // 4-stop dark-theme cyan ramp matching penguins-census: #0e4a70 -> #0284c7 -> #38bdf8 -> #bae6fd
  const stops = [
    [14, 74, 112],
    [2, 132, 199],
    [56, 189, 248],
    [186, 230, 253],
  ];
  const scaled = t * (stops.length - 1);
  const idx = Math.floor(scaled);
  if (idx >= stops.length - 1) {
    const last = stops[stops.length - 1];
    return `#${toHex2(last[0])}${toHex2(last[1])}${toHex2(last[2])}`;
  }
  const frac = scaled - idx;
  const c0 = stops[idx];
  const c1 = stops[idx + 1];
  return `#${toHex2(lerpByte(c0[0], c1[0], frac))}${toHex2(lerpByte(c0[1], c1[1], frac))}${toHex2(lerpByte(c0[2], c1[2], frac))}`;
}

function formatTooltip(code, name, cnt, totalEvents) {
  const flag = countryToFlag(code);
  let prefix = `${name} (${code})`;
  if (flag) {
    prefix = `${flag} ${prefix}`;
  }
  if (cnt <= 0) {
    return `${prefix} — 0 events`;
  }
  const pct = totalEvents > 0 ? ((cnt / totalEvents) * 100).toFixed(1) : '0.0';
  const word = cnt === 1 ? 'event' : 'events';
  return `${prefix} — ${cnt} ${word} (${pct}%)`;
}

export default function CensusWorldMap() {
  const globalData = useGlobalData();
  const pluginSnapshot = globalData?.['census-world-map']?.default;
  const initialData =
    pluginSnapshot &&
    typeof pluginSnapshot.total_events === 'number' &&
    pluginSnapshot.total_events > 0 &&
    pluginSnapshot.by_country
      ? pluginSnapshot
      : fallbackSnapshot;

  const [censusData, setCensusData] = useState(initialData);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/census?format=json', {
      headers: {Accept: 'application/json'},
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return null;
        return res.json();
      })
      .then((data) => {
        if (
          data &&
          typeof data.total_events === 'number' &&
          data.total_events > 0 &&
          data.by_country &&
          typeof data.by_country === 'object'
        ) {
          setCensusData({
            total_events: data.total_events,
            by_country: data.by_country,
          });
        }
      })
      .catch(() => {
        // Keep initial snapshot when offline or running local static serve without API proxy
      });

    return () => controller.abort();
  }, []);

  const totalEvents = censusData?.total_events || 0;
  const byCountry = censusData?.by_country || {};

  const normCounts = {};
  let xxCount = 0;
  for (const [rawCode, cnt] of Object.entries(byCountry)) {
    if (!cnt || cnt <= 0) continue;
    const code = rawCode.trim().toUpperCase();
    if (!code || code === 'XX') {
      xxCount += cnt;
      continue;
    }
    normCounts[code] = (normCounts[code] || 0) + cnt;
  }

  let activeCountries = 0;
  let maxCount = 0;
  for (const cnt of Object.values(normCounts)) {
    activeCountries += 1;
    if (cnt > maxCount) {
      maxCount = cnt;
    }
  }
  if (maxCount === 0) {
    maxCount = 1;
  }

  const svgW = Math.round(worldMap.width);
  const svgH = Math.round(worldMap.height + 36.0);
  const legendY = worldMap.height + 21.0;

  const countryWord = activeCountries === 1 ? 'country' : 'countries';
  let summaryLabel = `Active in ${activeCountries} ${countryWord} • Click a country to filter`;
  if (xxCount > 0) {
    summaryLabel += ` (unmapped XX: ${xxCount})`;
  }

  return (
    <section
      className={styles.worldMapPanel}
      id="world-map"
      aria-label="Penguins Eggs Worldwide Usage Map">
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <a
            href={CENSUS_WORLD_MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.titleLink}>
            World Map
          </a>
        </h2>
        <a
          href={CENSUS_WORLD_MAP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.censusBadge}
          title="View live worldwide usage on Penguins Eggs Census">
          Census ↗
        </a>
      </div>
      <div className={styles.worldMapWrap}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={styles.worldMapSvg}
          viewBox={`0 0 ${svgW} ${svgH}`}
          role="img"
          aria-label="World distribution choropleth map">
          <defs>
            <linearGradient id="census-world-heat-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0e4a70" />
              <stop offset="35%" stopColor="#0284c7" />
              <stop offset="72%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>

          {worldMap.outline && (
            <path
              d={worldMap.outline}
              fill="rgba(15, 23, 42, 0.55)"
              stroke="rgba(148, 163, 184, 0.18)"
              strokeWidth="1"
            />
          )}
          {worldMap.graticule && (
            <path
              d={worldMap.graticule}
              fill="none"
              stroke="rgba(148, 163, 184, 0.09)"
              strokeWidth="0.8"
              strokeDasharray="3 3"
            />
          )}

          {worldMap.countries.map((c) => {
            if (normCounts[c.code] > 0) return null;
            return (
              <path
                key={c.code}
                className={styles.mapCountryInactive}
                data-country={c.code}
                d={c.path}
                fill="#162236"
                stroke="#293b54"
                strokeWidth="0.55">
                <title>{formatTooltip(c.code, c.name, 0, totalEvents)}</title>
              </path>
            );
          })}

          {worldMap.countries.map((c) => {
            const cnt = normCounts[c.code] || 0;
            if (cnt <= 0) return null;
            return (
              <a
                key={c.code}
                href={`${CENSUS_URL}?country=${encodeURIComponent(c.code)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.mapCountryLink}>
                <path
                  className={styles.mapCountryActive}
                  data-country={c.code}
                  d={c.path}
                  fill={choroplethColor(cnt, maxCount)}
                  stroke="#0f172a"
                  strokeWidth="0.65">
                  <title>{formatTooltip(c.code, c.name, cnt, totalEvents)}</title>
                </path>
              </a>
            );
          })}

          {worldMap.points.map((pt) => {
            const cnt = normCounts[pt.code] || 0;
            if (cnt <= 0) return null;
            return (
              <a
                key={pt.code}
                href={`${CENSUS_URL}?country=${encodeURIComponent(pt.code)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.mapCountryLink}>
                <circle
                  className={styles.mapPointActive}
                  data-country={pt.code}
                  cx={pt.x}
                  cy={pt.y}
                  r="3.6"
                  fill={choroplethColor(cnt, maxCount)}
                  stroke="#0f172a"
                  strokeWidth="1.1">
                  <title>{formatTooltip(pt.code, pt.name, cnt, totalEvents)}</title>
                </circle>
              </a>
            );
          })}

          <text x="20" y={legendY} fill="#94a3b8" fontSize="12">
            {summaryLabel}
          </text>

          {activeCountries > 0 && (
            <>
              <text x="728" y={legendY} textAnchor="end" fill="#94a3b8" fontSize="11.5">
                Events (log):
              </text>
              <text x="748" y={legendY} textAnchor="end" fill="#cbd5e1" fontSize="11.5">
                1
              </text>
              <rect
                x="754"
                y={legendY - 9.0}
                width="160"
                height="10"
                rx="5"
                fill="url(#census-world-heat-grad)"
                stroke="#334155"
                strokeWidth="1"
              />
              <text
                x="920"
                y={legendY}
                textAnchor="start"
                fill="#cbd5e1"
                fontSize="11.5"
                fontWeight="600">
                {maxCount}
              </text>
            </>
          )}
        </svg>
      </div>
    </section>
  );
}
