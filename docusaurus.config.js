// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import { themes as prismThemes } from 'prism-react-renderer';
import localSearchPlugin from './src/plugins/localSearchPlugin.js';

/**
 * Fetches a fresh Census snapshot (by_arch, by_country) at build/start time
 * (falling back silently when offline) and proxies /api/census during `pnpm start`.
 * @returns {import('@docusaurus/types').Plugin}
 */
function censusWorldMapPlugin() {
  return {
    name: 'census-world-map',
    async loadContent() {
      try {
        const res = await fetch('https://penguins-eggs.net/api/census?format=json', {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(2500),
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (
          data &&
          typeof data.total_events === 'number' &&
          data.total_events > 0 &&
          data.by_country &&
          typeof data.by_country === 'object'
        ) {
          const totalDistros =
            typeof data.total_distros === 'number' && data.total_distros > 0
              ? data.total_distros
              : typeof data.distro === 'number' && data.distro > 0
                ? data.distro
                : data.by_distro && typeof data.by_distro === 'object'
                  ? Object.keys(data.by_distro).length
                  : undefined;
          const totalCountries =
            typeof data.total_countries === 'number' && data.total_countries > 0
              ? data.total_countries
              : typeof data.country === 'number' && data.country > 0
                ? data.country
                : Object.keys(data.by_country).length;
          return {
            total_events: data.total_events,
            ...(typeof data.unique_machines === 'number' && data.unique_machines > 0
              ? { unique_machines: data.unique_machines }
              : {}),
            ...(typeof totalDistros === 'number' && totalDistros > 0
              ? { total_distros: totalDistros }
              : {}),
            ...(typeof totalCountries === 'number' && totalCountries > 0
              ? { total_countries: totalCountries }
              : {}),
            ...(data.by_arch && typeof data.by_arch === 'object'
              ? { by_arch: data.by_arch }
              : {}),
            by_country: data.by_country,
          };
        }
      } catch {
        // Offline / sandboxed build: Census components fall back to fallbackSnapshot.json
      }
      return null;
    },
    async contentLoaded({ content, actions }) {
      if (content) {
        actions.setGlobalData(content);
      }
    },
    configureWebpack(_config, isServer) {
      if (isServer || process.env.NODE_ENV !== 'development') {
        return {};
      }
      return {
        devServer: {
          proxy: [
            {
              context: ['/api/census', '/basket'],
              target: 'https://penguins-eggs.net',
              changeOrigin: true,
              secure: true,
            },
          ],
        },
      };
    },
  };
}

/**
 * Fetches the current GitHub stargazers count for pieroproietti/penguins-eggs
 * at build/start time (falling back silently when offline).
 * @returns {import('@docusaurus/types').Plugin}
 */
function githubStarsPlugin() {
  return {
    name: 'github-stars',
    async loadContent() {
      try {
        const res = await fetch('https://api.github.com/repos/pieroproietti/penguins-eggs', {
          headers: {
            Accept: 'application/vnd.github+json',
            'User-Agent': 'penguins-eggs-blog',
          },
          signal: AbortSignal.timeout(2500),
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (data && typeof data.stargazers_count === 'number' && data.stargazers_count >= 0) {
          return { stars: data.stargazers_count };
        }
      } catch {
        // Offline / sandboxed build: GitHubStarButton falls back to cached/static count
      }
      return null;
    },
    async contentLoaded({ content, actions }) {
      if (content) {
        actions.setGlobalData(content);
      }
    },
  };
}

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'penguins\' eggs',
  tagline: 'On the road of Remastersys, Refracta, Systemback and father Knoppix!',
  favicon: '/img/favicon.ico',

  // Set the production url of your site here
  url: 'https://penguins-eggs.net',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',
  trailingSlash: false,

  onBrokenLinks: 'warn', // invece di 'throw'

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn', // invece di 'throw'
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'alternate',
        type: 'text/plain',
        href: 'https://penguins-eggs.net/llms.txt',
        title: 'LLMs context',
      },
    },
  ],

  plugins: [censusWorldMapPlugin, githubStarsPlugin, localSearchPlugin],

  clientModules: ['./src/clientModules/gtagFallback.js'],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        gtag: {
          trackingID: 'G-DCRVZRVWEV',
          anonymizeIP: true,
        },

        docs: {
          path: 'docs',
          routeBasePath: 'docs',
          sidebarPath: './sidebars.js',
          showLastUpdateTime: true,
        },
        blog: {
          blogTitle: "Penguins' Eggs Blog — Linux Remastering, Provisioning & Release Notes",
          blogDescription:
            "Release announcements, pure-Go architecture deep dives, and Linux remastering field notes for Penguins' Eggs, Chef, Wizard, and Penguins Lab.",
          showReadingTime: true,
          showLastUpdateTime: true,
          blogSidebarCount: 'ALL',
          onUntruncatedBlogPosts: 'ignore', // i post storici non hanno <!--truncate-->
        },
        sitemap: {
          lastmod: 'date',
          changefreq: null,
          priority: null,
          ignorePatterns: [
            '/blog/tags/**',
            '/blog/page/**',
            '/blog/archive',
            '/blog/archive/**',
          ],
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: '/img/penguins-eggs-social-card.jpg',
      metadata: [
        {
          name: 'keywords',
          content:
            'penguins-eggs, linux live iso creator, remaster linux to iso, linux system cloning, luks2 encrypted live usb, remastersys alternative, systemback alternative, refracta, krill installer, calamares, penguins-chef, penguins-lab, multi-arch linux iso',
        },
      ],
      navbar: {
        title: 'penguins\' eggs',
        logo: {
          alt: 'eggs',
          src: '/img/logo.png',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'docsSidebar',
            position: 'left',
            label: 'docs',
          },
          {
            to: '/blog',
            label: 'blog',
            position: 'left',
          },
          {
            to: '/docs/about-me',
            label: 'about me',
            position: 'left',
          },
          {
            href: 'https://github.com/pieroproietti',
            position: 'right',
            className: 'header-github-link',
            'aria-label': 'GitHub repositories',
          },
          {
            type: 'custom-githubStar',
            repo: 'pieroproietti/penguins-eggs',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Docs',
            items: [
              {
                label: 'Eggs guide',
                to: '/docs/eggs',
              },
              {
                label: 'Chef guide',
                to: '/docs/chef',
              },
              {
                label: 'Wizard guide',
                to: '/docs/eggs/wizard',
              },
              {
                label: 'Lab guide',
                to: '/docs/lab',
              },
              {
                label: 'Smoke & Philosophy (No Matter)',
                to: '/docs/no-matter',
              },
            ],
          },
          {
            title: 'Community',
            items: [
              {
                label: 'Facebook group',
                href: 'https://www.facebook.com/groups/penguins.eggs',
              },
              {
                label: 'Telegram channel',
                href: 'https://t.me/penguins_eggs',
              },
              {
                label: 'penguins-eggs Persian site',
                href: 'https://penguins-eggs.ir',
              },
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: 'Downloads',
                to: '/download',
              },
              {
                label: 'Sourceforge',
                href: 'https://sourceforge.net/projects/penguins-eggs/',
              },
              {
                label: 'GitHub',
                href: 'https://github.com/pieroproietti/',
              },
              {
                label: 'llms.txt',
                href: 'https://penguins-eggs.net/llms.txt',
              },
            ],
          },
        ],
        copyright: `Copyright © 2020-${new Date().getFullYear()} Piero Proietti - Officina informatica Via Pio Joris 13, Roma.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
