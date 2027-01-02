export const SITE_ORIGIN = 'https://penguins-eggs.net';

export const ARCH_META = {
  amd64: {
    key: 'amd64',
    isa: 'x86_64',
    label: 'amd64 (x86_64)',
    order: 1,
    theme: 'amd64',
  },
  arm64: {
    key: 'arm64',
    isa: 'aarch64',
    label: 'arm64 (aarch64)',
    order: 2,
    theme: 'arm64',
  },
  riscv64: {
    key: 'riscv64',
    isa: 'RISC-V 64',
    label: 'riscv64 (RISC-V)',
    order: 3,
    theme: 'riscv64',
  },
  loong64: {
    key: 'loong64',
    isa: 'LoongArch64',
    label: 'loong64 (LoongArch)',
    order: 4,
    theme: 'loong64',
  },
};

const ARCH_TOKEN_MAP = {
  amd64: 'amd64',
  x86_64: 'amd64',
  arm64: 'arm64',
  aarch64: 'arm64',
  riscv64: 'riscv64',
  riscv: 'riscv64',
  loong64: 'loong64',
  loongarch64: 'loong64',
};

const DISTRO_CATALOG = [
  {match: 'almalinux', label: 'AlmaLinux', logo: '/img/almalinux.svg'},
  {match: 'alpine', label: 'Alpine Linux', logo: '/img/alpinelinux-icon.svg'},
  {match: 'arch', label: 'Arch Linux', logo: '/img/arch.svg'},
  {match: 'biglinux', label: 'BigLinux', logo: '/img/biglinux.png'},
  {match: 'debian', label: 'Debian', logo: '/img/debian.svg'},
  {match: 'deepin', label: 'Deepin', logo: '/img/tux.svg'},
  {match: 'devuan', label: 'Devuan', logo: '/img/devuan-icon.svg'},
  {match: 'endeavouros', label: 'EndeavourOS', logo: '/img/endeavouros.svg'},
  {match: 'fedora', label: 'Fedora', logo: '/img/fedora.svg'},
  {match: 'linuxmint', label: 'Linux Mint', logo: '/img/linuxmint.svg'},
  {match: 'mint', label: 'Linux Mint', logo: '/img/linuxmint.svg'},
  {match: 'manjaro', label: 'Manjaro', logo: '/img/manjaro.svg'},
  {match: 'openeuler', label: 'openEuler', logo: '/img/openeuler-icon.svg'},
  {match: 'openkylin', label: 'openKylin', logo: '/img/openkylin-icon.svg'},
  {match: 'opensuse', label: 'openSUSE', logo: '/img/opensuse.svg'},
  {match: 'pop', label: 'Pop!_OS', logo: '/img/pop-os.svg'},
  {match: 'rocky', label: 'Rocky Linux', logo: '/img/rocky.svg'},
  {match: 'ubuntu', label: 'Ubuntu', logo: '/img/ubuntu.svg'},
];

const IGNORED_FILES = new Set([
  'readme.html',
  'readme.md',
  'readme.txt',
  'header.html',
  'footer.html',
  'index.html',
]);

/**
 * Parses an Apache2 mod_autoindex HTML table into { dirs, files }.
 */
export function parseAutoindexHtml(html, basePublicUrl) {
  const dirs = [];
  const files = [];
  if (!html || typeof html !== 'string') {
    return {dirs, files};
  }

  const normalizedBase = basePublicUrl.endsWith('/') ? basePublicUrl : `${basePublicUrl}/`;
  const rowRegex = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let rowMatch;

  while ((rowMatch = rowRegex.exec(html)) !== null) {
    const rowHtml = rowMatch[1];
    if (/alt="\[PARENTDIR\]"/i.test(rowHtml) || /<th\b/i.test(rowHtml)) {
      continue;
    }

    const linkMatch = /<a\s+href="([^"]+)"[^>]*>([^<]*)<\/a>/i.exec(rowHtml);
    if (!linkMatch) {
      continue;
    }

    const rawHref = linkMatch[1].trim();
    if (
      !rawHref ||
      rawHref.startsWith('?') ||
      rawHref.startsWith('#') ||
      rawHref.startsWith('/') ||
      rawHref.startsWith('..') ||
      /^https?:\/\//i.test(rawHref)
    ) {
      continue;
    }

    const dateMatch = /(\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2})?)/.exec(rowHtml);
    const lastModified = dateMatch ? dateMatch[1].trim() : '';

    if (rawHref.endsWith('/')) {
      const dirName = decodeURIComponent(rawHref.slice(0, -1));
      if (!dirName || dirName.startsWith('.')) {
        continue;
      }
      dirs.push({
        name: dirName,
        url: `${normalizedBase}${rawHref}`,
        lastModified,
      });
      continue;
    }

    const fileName = decodeURIComponent(rawHref);
    if (!fileName || fileName.startsWith('.') || IGNORED_FILES.has(fileName.toLowerCase())) {
      continue;
    }

    const tdMatches = [...rowHtml.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)];
    let size = '';
    if (tdMatches.length >= 4) {
      const rawSize = tdMatches[3][1].replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').trim();
      if (rawSize && rawSize !== '-') {
        size = rawSize;
      }
    }

    files.push({
      name: fileName,
      url: `${normalizedBase}${rawHref}`,
      lastModified,
      size,
    });
  }

  return {dirs, files};
}

export function detectArchFromFilename(filename) {
  const lower = (filename || '').toLowerCase();
  const tokens = lower.replace(/\.iso$|\.sha256$|\.md5$|\.sig$|\.tar\.gz$/g, '').split(/[-_]+/);
  for (const tok of tokens) {
    if (ARCH_TOKEN_MAP[tok]) {
      return ARCH_TOKEN_MAP[tok];
    }
  }
  return 'other';
}

function extractVersionFromInstaller(filename, prefix) {
  const rest = filename.slice(prefix.length).replace(/^[-_]+/, '');
  const parts = rest.split(/[-_]+/).filter((p) => p && !ARCH_TOKEN_MAP[p.toLowerCase()]);
  return parts.join('-').replace(/^v/i, '');
}

function compareVersionsDesc(a, b) {
  const dateCmp = (b.lastModified || '').localeCompare(a.lastModified || '');
  if (dateCmp !== 0) return dateCmp;
  return (b.name || '').localeCompare(a.name || '', undefined, {numeric: true});
}

function dedupeNewestByArch(items) {
  const byArch = new Map();
  const sorted = [...items].sort(compareVersionsDesc);
  for (const item of sorted) {
    const key = item.arch || item.name;
    if (!byArch.has(key)) {
      byArch.set(key, item);
    }
  }
  return [...byArch.values()].sort((a, b) => {
    const orderA = ARCH_META[a.arch]?.order ?? 99;
    const orderB = ARCH_META[b.arch]?.order ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Classifies /basket/packages/ files into eggsSetup, labSetup, checksumMap, and otherPackages.
 */
export function classifyPackages(rawFiles) {
  const checksumSet = new Map();
  const primaryFiles = [];

  for (const f of rawFiles || []) {
    const lower = f.name.toLowerCase();
    if (lower.endsWith('.sha256') || lower.endsWith('.sha256sum') || lower.endsWith('.md5')) {
      const target = f.name.replace(/\.(sha256|sha256sum|md5)$/i, '');
      checksumSet.set(target, f.url);
    } else {
      primaryFiles.push(f);
    }
  }

  const eggsRaw = [];
  const labRaw = [];
  const otherPackages = [];

  for (const f of primaryFiles) {
    const lower = f.name.toLowerCase();
    const checksumUrl = checksumSet.get(f.name) || null;
    if (lower.startsWith('eggs-setup')) {
      const arch = detectArchFromFilename(f.name);
      const version = extractVersionFromInstaller(f.name, 'eggs-setup');
      eggsRaw.push({...f, arch, version, checksumUrl});
    } else if (lower.startsWith('lab-setup')) {
      const arch = detectArchFromFilename(f.name);
      const version = extractVersionFromInstaller(f.name, 'lab-setup');
      labRaw.push({...f, arch, version, checksumUrl});
    } else {
      otherPackages.push({...f, arch: detectArchFromFilename(f.name), checksumUrl});
    }
  }

  const eggsSetup = dedupeNewestByArch(eggsRaw);
  const labSetup = dedupeNewestByArch(labRaw);
  const eggsLatestVersion = eggsSetup[0]?.version || '';
  const labLatestVersion = labSetup[0]?.version || '';

  return {
    eggsSetup,
    eggsLatestVersion,
    labSetup,
    labLatestVersion,
    otherPackages: otherPackages.sort(compareVersionsDesc),
  };
}

function capitalizeWord(w) {
  if (!w) return '';
  return w.charAt(0).toUpperCase() + w.slice(1);
}

/**
 * Classifies ISO entries from /basket/isos/ and its subdirectories.
 */
export function classifyIsos(rawIsos) {
  const checksumMap = new Map();
  const isoFiles = [];

  for (const item of rawIsos || []) {
    const lower = item.name.toLowerCase();
    if (lower.endsWith('.sha256') || lower.endsWith('.sha256sum') || lower.endsWith('.md5')) {
      const base = item.name.replace(/\.(sha256|sha256sum|md5)$/i, '');
      checksumMap.set(base, item.url);
    } else if (lower.endsWith('.iso') || lower.endsWith('.img')) {
      isoFiles.push(item);
    }
  }

  const parsed = isoFiles.map((item) => {
    const arch = detectArchFromFilename(item.name);
    const folder = item.folder || 'root';
    const stem = item.name
      .replace(/\.(iso|img)$/i, '')
      .replace(/^egg-of[-_]?/i, '')
      .replace(/[-_]\d{4}-\d{2}-\d{2}(?:[_-]\d{4})?$/, '');

    const tokens = stem.split(/[-_]+/).filter(Boolean);
    const firstTok = (tokens[0] || '').toLowerCase();
    const matchedDistro = DISTRO_CATALOG.find(
      (d) => firstTok === d.match || firstTok.startsWith(d.match),
    );

    const distroLabel = matchedDistro ? matchedDistro.label : capitalizeWord(firstTok || 'Linux');
    const logo = matchedDistro ? matchedDistro.logo : '/img/tux.svg';

    // Extract release / codename tokens (excluding distro name, folder/flavor, and arch)
    const releaseTokens = tokens.slice(1).filter((tok) => {
      const low = tok.toLowerCase();
      if (ARCH_TOKEN_MAP[low]) return false;
      if (folder !== 'root' && low === folder.toLowerCase()) return false;
      if (low === firstTok) return false;
      if (/^\d{8}$/.test(low)) return false;
      return true;
    });

    const release = releaseTokens
      .map((t) => (/^\d/.test(t) ? t : capitalizeWord(t)))
      .join(' ');

    const buildDateMatch = /(\d{4}-\d{2}-\d{2})/.exec(item.name);
    const buildDate = buildDateMatch
      ? buildDateMatch[1]
      : (item.lastModified || '').split(' ')[0];

    return {
      ...item,
      arch,
      folder,
      flavor: folder === 'root' ? 'live' : folder,
      distroKey: matchedDistro ? matchedDistro.match : firstTok,
      distroLabel,
      release,
      fullTitle: release ? `${distroLabel} ${release}` : distroLabel,
      logo,
      buildDate,
      checksumUrl: checksumMap.get(item.name) || null,
    };
  });

  return parsed.sort((a, b) => {
    const distroCmp = a.fullTitle.localeCompare(b.fullTitle);
    if (distroCmp !== 0) return distroCmp;
    const orderA = ARCH_META[a.arch]?.order ?? 99;
    const orderB = ARCH_META[b.arch]?.order ?? 99;
    return orderA - orderB;
  });
}
