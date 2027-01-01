// @ts-check
import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Stateful GitHub-compatible heading slugger matching @docusaurus/utils createSlugger().
 */
function createHeadingSlugger() {
  /** @type {Record<string, number>} */
  const occurrences = Object.create(null);

  return {
    /** @param {string} raw */
    slug(raw) {
      let base = raw
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N} _-]/gu, '')
        .replace(/ /g, '-');
      let candidate = base;
      while (Object.prototype.hasOwnProperty.call(occurrences, candidate)) {
        occurrences[base] += 1;
        candidate = `${base}-${occurrences[base]}`;
      }
      occurrences[candidate] = 0;
      return candidate;
    },
  };
}

/**
 * Unwraps inline markdown formatting from a heading before generating its text and anchor ID.
 * @param {string} rawHeading
 */
function parseHeading(rawHeading) {
  let text = rawHeading.trim();
  /** @type {string | undefined} */
  let customId;

  const classicMatch = /\s*\\?\{#(?<id>[^{}]+)\}\s*$/.exec(text);
  if (classicMatch?.groups?.id) {
    customId = classicMatch.groups.id.trim();
    text = text.slice(0, classicMatch.index).trim();
  } else {
    const mdxCommentMatch = /\s*\{\/\*\s*#(?<id>\S+)\s*\*\/\}\s*$/.exec(text);
    if (mdxCommentMatch?.groups?.id) {
      customId = mdxCommentMatch.groups.id.trim();
      text = text.slice(0, mdxCommentMatch.index).trim();
    }
  }

  // Protect inline code spans (`...`) so CLI placeholders like `<target>` or `<arch>` are preserved
  /** @type {string[]} */
  const codeSpans = [];
  const withPlaceholders = text.replace(/`([^`]+)`/g, (_m, inner) => {
    const token = `\u0000CODE${codeSpans.length}\u0000`;
    codeSpans.push(inner);
    return token;
  });

  const cleanedOutsideCode = withPlaceholders
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1');

  const restored = cleanedOutsideCode
    .replace(/\u0000CODE(\d+)\u0000/g, (_m, idx) => codeSpans[Number(idx)] ?? '')
    .trim();

  return { display: restored, slugSource: restored, customId };
}

/**
 * Cleans markdown/MDX lines into compact searchable plain text.
 * @param {string[]} lines
 * @param {number} maxLen
 */
function cleanLinesToPlainText(lines, maxLen = 1100) {
  /** @type {string[]} */
  const codeSpans = [];
  const joined = lines
    .join('\n')
    // Remove HTML comments
    .replace(/<!--[\s\S]*?-->/g, ' ')
    // Protect inline code spans so `<arch>` / `<target>` placeholders are preserved
    .replace(/`([^`\n]+)`/g, (_m, inner) => {
      const token = `\u0000CODE${codeSpans.length}\u0000`;
      codeSpans.push(inner);
      return token;
    })
    // Remove admonition fences :::tip Title -> Title
    .replace(/^:::[a-zA-Z0-9_-]*\s*/gm, '')
    // Images ![alt](url) -> alt
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    // Links [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // JSX / HTML tags outside inline code
    .replace(/<\/?[A-Za-z][A-Za-z0-9._-]*(\s[^>]*)?>/g, ' ')
    // Formatting markers
    .replace(/[*_~>#|]/g, ' ')
    // Restore inline code text
    .replace(/\u0000CODE(\d+)\u0000/g, (_m, idx) => codeSpans[Number(idx)] ?? '')
    // Collapse whitespace
    .replace(/\s+/g, ' ')
    .trim();

  if (joined.length <= maxLen) {
    return joined;
  }
  return joined.slice(0, maxLen).replace(/\s+\S*$/, '').trim();
}

/**
 * Parses a Markdown/MDX source file into page-level and heading-level search records.
 * @param {object} params
 * @param {string} params.rawContent
 * @param {string} params.permalink
 * @param {string} params.title
 * @param {string} [params.description]
 * @param {'docs' | 'blog'} params.kind
 * @param {string} params.badge
 * @param {string[]} [params.tags]
 */
function extractRecordsFromMarkdown({
  rawContent,
  permalink,
  title,
  description = '',
  kind,
  badge,
  tags = [],
}) {
  // Strip YAML frontmatter
  const withoutFrontmatter = rawContent.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  const lines = withoutFrontmatter.split(/\r?\n/);

  const slugger = createHeadingSlugger();

  // Pre-register explicit custom heading IDs first (matching Docusaurus behavior)
  let fence = '';
  for (const line of lines) {
    const fenceMatch = /^(`{3,}|~{3,})/.exec(line.trimStart());
    if (fenceMatch) {
      if (!fence) fence = fenceMatch[1][0];
      else if (line.trimStart().startsWith(fence.repeat(3))) fence = '';
      continue;
    }
    if (fence) continue;
    const hMatch = /^(#{2,4})\s+(.+)$/.exec(line);
    if (hMatch) {
      const parsed = parseHeading(hMatch[2]);
      if (parsed.customId) {
        slugger.slug(parsed.customId);
      }
    }
  }

  /** @type {Array<{ heading: string, anchor: string, lines: string[] }>} */
  const sections = [];
  /** @type {string[]} */
  const introLines = [];
  /** @type {{ heading: string, anchor: string, lines: string[] } | null} */
  let currentSection = null;

  fence = '';
  let inExportOrImport = false;

  for (const line of lines) {
    const trimmed = line.trim();

    const fenceMatch = /^(`{3,}|~{3,})/.exec(trimmed);
    if (fenceMatch) {
      if (!fence) {
        fence = fenceMatch[1][0];
      } else if (trimmed.startsWith(fence.repeat(3))) {
        fence = '';
      }
      continue;
    }

    if (!fence) {
      // Skip top-level ESM import/export statements in MDX
      if (/^(import|export)\s+/.test(trimmed)) {
        inExportOrImport = !trimmed.endsWith(';');
        continue;
      }
      if (inExportOrImport) {
        if (trimmed.endsWith(';')) inExportOrImport = false;
        continue;
      }

      // Skip h1 line (redundant with page title; Docusaurus doesn't anchor h1)
      if (/^#\s+/.test(line)) {
        continue;
      }

      const hMatch = /^(#{2,3})\s+(.+)$/.exec(line);
      if (hMatch) {
        const parsed = parseHeading(hMatch[2]);
        const anchor = parsed.customId || slugger.slug(parsed.slugSource);
        if (parsed.display) {
          currentSection = {
            heading: parsed.display,
            anchor,
            lines: [],
          };
          sections.push(currentSection);
        }
        continue;
      }

      // h4+ stays inside current section; advance slugger so subsequent h2/h3 anchors still match
      const h4Match = /^(#{4,6})\s+(.+)$/.exec(line);
      if (h4Match) {
        const parsed = parseHeading(h4Match[2]);
        if (!parsed.customId) {
          slugger.slug(parsed.slugSource);
        }
        if (currentSection) {
          currentSection.lines.push(parsed.display);
        } else {
          introLines.push(parsed.display);
        }
        continue;
      }
    }

    if (currentSection) {
      currentSection.lines.push(line);
    } else {
      introLines.push(line);
    }
  }

  const records = [];
  const introText = cleanLinesToPlainText(
    [description, ...introLines].filter(Boolean),
    kind === 'blog' && sections.length === 0 ? 1400 : 900,
  );

  records.push({
    u: permalink,
    t: title,
    h: '',
    k: kind,
    b: badge,
    g: tags.length ? tags : undefined,
    c: introText,
  });

  for (const section of sections) {
    const sectionText = cleanLinesToPlainText(section.lines, 950);
    if (!section.heading && !sectionText) continue;
    records.push({
      u: `${permalink}#${section.anchor}`,
      t: title,
      h: section.heading,
      k: kind,
      b: badge,
      c: sectionText,
    });
  }

  return records;
}

/**
 * Infers a concise human-readable section badge from a doc permalink.
 * @param {string} permalink
 */
function getDocBadge(permalink) {
  if (permalink.includes('/docs/eggs/wizard')) return 'Wizard';
  if (permalink.includes('/docs/eggs')) return 'Eggs';
  if (permalink.includes('/docs/chef')) return 'Chef';
  if (permalink.includes('/docs/lab')) return 'Lab';
  if (permalink.includes('/docs/no-matter')) return 'No Matter';
  if (permalink.includes('/docs/about-me')) return 'About';
  if (permalink.includes('/docs/eggs-users-guide')) return 'Legacy';
  return 'Docs';
}

/**
 * Local static search index generator for Docusaurus 3 (supports both `pnpm start` and `pnpm build`).
 * @param {import('@docusaurus/types').LoadContext} context
 * @returns {import('@docusaurus/types').Plugin}
 */
export default function localSearchPlugin(context) {
  const { siteDir, baseUrl } = context;
  let serializedIndex = '[]';

  /**
   * Resolves a Docusaurus `@site/...` source alias to an absolute filesystem path.
   * @param {string} source
   */
  function resolveSourcePath(source) {
    if (source.startsWith('@site/')) {
      return path.join(siteDir, source.slice('@site/'.length));
    }
    return path.resolve(siteDir, source);
  }

  return {
    name: 'penguins-local-search',

    async allContentLoaded({ allContent }) {
      const records = [];

      // 1. Index documentation pages
      const docsPluginData =
        /** @type {any} */ (allContent['docusaurus-plugin-content-docs']?.default);
      const loadedVersions = docsPluginData?.loadedVersions ?? [];

      for (const version of loadedVersions) {
        for (const doc of version.docs ?? []) {
          if (doc.unlisted) continue;
          try {
            const rawContent = await fs.readFile(resolveSourcePath(doc.source), 'utf8');
            const tags = Array.isArray(doc.tags)
              ? doc.tags.map((t) => t.label).filter(Boolean)
              : [];
            records.push(
              ...extractRecordsFromMarkdown({
                rawContent,
                permalink: doc.permalink,
                title: doc.title,
                description: doc.description || '',
                kind: 'docs',
                badge: getDocBadge(doc.permalink),
                tags,
              }),
            );
          } catch {
            // Skip unreadable doc file gracefully
          }
        }
      }

      // 2. Index blog posts
      const blogPluginData =
        /** @type {any} */ (allContent['docusaurus-plugin-content-blog']?.default);
      const blogPosts = blogPluginData?.blogPosts ?? [];

      for (const post of blogPosts) {
        const meta = post?.metadata;
        if (!meta || meta.unlisted) continue;
        try {
          const rawContent = await fs.readFile(resolveSourcePath(meta.source), 'utf8');
          const tags = Array.isArray(meta.tags)
            ? meta.tags.map((t) => t.label).filter(Boolean)
            : [];
          const dateLabel =
            typeof meta.date === 'string'
              ? meta.date.slice(0, 10)
              : meta.date instanceof Date
                ? meta.date.toISOString().slice(0, 10)
                : 'Blog';
          records.push(
            ...extractRecordsFromMarkdown({
              rawContent,
              permalink: meta.permalink,
              title: meta.title,
              description: meta.description || '',
              kind: 'blog',
              badge: dateLabel,
              tags,
            }),
          );
        } catch {
          // Skip unreadable blog file gracefully
        }
      }

      serializedIndex = JSON.stringify(records);
    },

    async postBuild({ outDir }) {
      await fs.writeFile(path.join(outDir, 'search-index.json'), serializedIndex, 'utf8');
    },

    configureWebpack(_config, isServer) {
      if (isServer || process.env.NODE_ENV !== 'development') {
        return {};
      }
      const routePath = `${baseUrl.replace(/\/?$/, '/')}search-index.json`;
      return {
        devServer: {
          setupMiddlewares(middlewares, devServer) {
            if (devServer?.app) {
              devServer.app.get(routePath, (_req, res) => {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.setHeader('Cache-Control', 'no-store');
                res.end(serializedIndex);
              });
            }
            return middlewares;
          },
        },
      };
    },
  };
}
