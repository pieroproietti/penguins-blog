import {useEffect, useState} from 'react';
import useGlobalData from '@docusaurus/useGlobalData';
import fallbackSnapshot from './fallbackSnapshot.json';

let liveCensusPromise = null;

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
      .then((data) => {
        if (
          data &&
          typeof data.total_events === 'number' &&
          data.total_events > 0 &&
          data.by_country &&
          typeof data.by_country === 'object'
        ) {
          return {
            total_events: data.total_events,
            by_arch:
              data.by_arch && typeof data.by_arch === 'object'
                ? data.by_arch
                : fallbackSnapshot.by_arch,
            by_country: data.by_country,
          };
        }
        return null;
      })
      .catch(() => null);
  }
  return liveCensusPromise;
}

export default function useCensusData() {
  const globalData = useGlobalData();
  const pluginSnapshot = globalData?.['census-world-map']?.default;
  const initialData =
    pluginSnapshot &&
    typeof pluginSnapshot.total_events === 'number' &&
    pluginSnapshot.total_events > 0 &&
    pluginSnapshot.by_country
      ? {
          total_events: pluginSnapshot.total_events,
          by_arch:
            pluginSnapshot.by_arch && typeof pluginSnapshot.by_arch === 'object'
              ? pluginSnapshot.by_arch
              : fallbackSnapshot.by_arch,
          by_country: pluginSnapshot.by_country,
        }
      : fallbackSnapshot;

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
