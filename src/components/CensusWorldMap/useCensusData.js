import {useEffect, useState} from 'react';
import useGlobalData from '@docusaurus/useGlobalData';
import fallbackSnapshot from './fallbackSnapshot.json';

let liveCensusPromise = null;

function countActiveKeys(obj) {
  if (!obj || typeof obj !== 'object') return 0;
  let count = 0;
  for (const [k, v] of Object.entries(obj)) {
    if (k && k.trim().toUpperCase() !== 'XX' && typeof v === 'number' && v > 0) {
      count += 1;
    }
  }
  return count;
}

function normalizeSnapshot(data) {
  if (
    !data ||
    typeof data.total_events !== 'number' ||
    data.total_events <= 0 ||
    !data.by_country ||
    typeof data.by_country !== 'object'
  ) {
    return null;
  }

  const uniqueMachines =
    typeof data.unique_machines === 'number' && data.unique_machines > 0
      ? data.unique_machines
      : fallbackSnapshot.unique_machines;

  const totalDistros =
    typeof data.total_distros === 'number' && data.total_distros > 0
      ? data.total_distros
      : typeof data.distro === 'number' && data.distro > 0
        ? data.distro
        : data.by_distro && typeof data.by_distro === 'object'
          ? Object.keys(data.by_distro).length
          : fallbackSnapshot.total_distros;

  const totalCountries =
    typeof data.total_countries === 'number' && data.total_countries > 0
      ? data.total_countries
      : typeof data.country === 'number' && data.country > 0
        ? data.country
        : countActiveKeys(data.by_country) || fallbackSnapshot.total_countries;

  return {
    total_events: data.total_events,
    unique_machines: uniqueMachines,
    total_distros: totalDistros,
    total_countries: totalCountries,
    by_arch:
      data.by_arch && typeof data.by_arch === 'object'
        ? data.by_arch
        : fallbackSnapshot.by_arch,
    by_country: data.by_country,
  };
}

function fetchLiveCensus() {
  if (!liveCensusPromise) {
    liveCensusPromise = fetch('/api/census?format=json', {
      headers: {Accept: 'application/json'},
    })
      .then((res) => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return null;
        return res.json();
      })
      .then((data) => normalizeSnapshot(data))
      .catch(() => null);
  }
  return liveCensusPromise;
}

export default function useCensusData() {
  const globalData = useGlobalData();
  const pluginSnapshot = globalData?.['census-world-map']?.default;
  const initialData = normalizeSnapshot(pluginSnapshot) || fallbackSnapshot;

  const [censusData, setCensusData] = useState(initialData);

  useEffect(() => {
    let active = true;
    fetchLiveCensus().then((liveData) => {
      if (active && liveData) {
        setCensusData(liveData);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return censusData;
}
