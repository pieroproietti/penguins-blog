import {useState, useEffect} from 'react';
import fallbackBasket from './fallbackBasket.json';
import {
  SITE_ORIGIN,
  parseAutoindexHtml,
  classifyPackages,
  classifyIsos,
} from './basketParser';

function buildState(rawPackages, rawIsos, isLive) {
  return {
    ...classifyPackages(rawPackages),
    isos: classifyIsos(rawIsos),
    isLive,
  };
}

export default function useBasketData() {
  const [data, setData] = useState(() =>
    buildState(fallbackBasket.packages, fallbackBasket.isos, false),
  );

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function fetchText(path) {
      const res = await fetch(path, {
        headers: {Accept: 'text/html'},
        cache: 'no-cache',
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} on ${path}`);
      }
      return res.text();
    }

    async function loadLiveBasket() {
      try {
        const [pkgHtml, isosRootHtml] = await Promise.all([
          fetchText('/basket/packages/'),
          fetchText('/basket/isos/'),
        ]);

        const pkgParsed = parseAutoindexHtml(pkgHtml, `${SITE_ORIGIN}/basket/packages/`);
        const isosRootParsed = parseAutoindexHtml(isosRootHtml, `${SITE_ORIGIN}/basket/isos/`);

        const rootIsoFiles = isosRootParsed.files.map((f) => ({...f, folder: 'root'}));

        const subDirResults = await Promise.all(
          isosRootParsed.dirs.map(async (dir) => {
            try {
              const subPath = `/basket/isos/${encodeURIComponent(dir.name)}/`;
              const subPublicUrl = `${SITE_ORIGIN}/basket/isos/${encodeURIComponent(dir.name)}/`;
              const subHtml = await fetchText(subPath);
              const subParsed = parseAutoindexHtml(subHtml, subPublicUrl);
              return subParsed.files.map((f) => ({...f, folder: dir.name}));
            } catch {
              return [];
            }
          }),
        );

        const allIsos = [...rootIsoFiles, ...subDirResults.flat()];

        if (!cancelled && (pkgParsed.files.length > 0 || allIsos.length > 0)) {
          setData(
            buildState(
              pkgParsed.files.length > 0 ? pkgParsed.files : fallbackBasket.packages,
              allIsos.length > 0 ? allIsos : fallbackBasket.isos,
              true,
            ),
          );
        }
      } catch {
        // Keep fallback snapshot silently if offline
      }
    }

    loadLiveBasket();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return data;
}
