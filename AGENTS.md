# AGENTS.md – penguins-blog

> **For AI Agents & LLMs:** You are assisting with the website and blog of `penguins-eggs`, created and authored by Piero Proietti. Read this file before editing content or suggesting commands.

---

## What this repo is

The source of **https://penguins-eggs.net** — blog, documentation and landing pages for `penguins-eggs` (`eggs`, `chef`, `wizard`, `eggs-setup`), `penguins-chef`, `penguins-gui`, and `penguins-eggs-legacy`. Built with **Docusaurus 3.10** (React 19), package manager **pnpm**.

Sibling repos on this machine:
- `~/forge/penguins-eggs` — the pure-Go (`CGO_ENABLED=0`) monorepo producing the universal static installer **`eggs-setup`** and its three standalone static binaries: **`eggs`** (live remastering engine, runtime prerequisite resolver, Krill/Calamares system installer, MCP server), **`chef`** (`src/chef/`, declarative YAML provisioning engine), and **`wizard`** (`src/wizard/`, standalone Bubble Tea TUI dashboard for `eggs produce`);
- `~/forge/penguins-chef` — the upstream `penguins-chef` YAML recipes catalog (`recipes/`, cloned into `~/.chef` by `chef cook`) and standalone repository;
- `~/forge/penguins-gui` — the desktop Graphical User Interface (Go + Fyne) for `penguins-eggs` and `penguins-chef`;
- `~/forge/penguins-eggs-legacy` — the historical TypeScript/Node.js remaster tool (`eggs-legacy`).

## Current Architecture & CLI Ground Truth

When writing blog posts, landing pages, or documentation updates, always reflect the current **pure-Go (`CGO_ENABLED=0`)** architecture (unless explicitly discussing historical editions):

- **Universal static installer (`eggs-setup`)**: `penguins-eggs` no longer uses C (`oa`), `coa`, `eggs remaster`, `eggs tools repo`, or distro-specific `.deb`/`.rpm`/AUR packages for the core suite. A single self-contained binary per CPU architecture (`eggs-setup-<version>-<arch>` for `amd64`, `arm64`, `riscv64`, compatible with both `glibc` and `musl`) installs `eggs`, `chef`, `wizard`, and `bash`/`zsh`/`fish` completions (`sudo ./eggs-setup-*-amd64`, `--usr-bin`, `--prefix`, `--uninstall`; from source: `make setup && sudo ./eggs-setup`).
- **Core CLI commands**:
  - `eggs`: `eggs detect`, `eggs prerequisites` (`-y`), `eggs produce` (`--dry-run`, `--clone`, `--crypted`, `-y`), `eggs sysinstall` (aliases `eggs install`, `eggs krill`), `eggs config`, `eggs tools clean|grub40|skel`, `eggs export`, `eggs mcp enable|disable|status|start|stop`, `eggs cleanup`, `eggs destroy`.
  - `chef`: `chef cook` (interactive TUI picker, `chef cook <recipe> --dry-run`, `chef cook --pull`, `sudo chef cook <recipe>`) — **never** use deprecated `chef apply` or `chef get`.
  - `wizard`: standalone TUI frontend for `eggs produce` (`wizard`, `wizard --dry-run`).
- **Watch out for legacy pages in `docs/`**: some existing pages under `docs/eggs/` and `docs/chef/` still describe the superseded `coa`/`oa` (`eggs remaster`, `chef apply`) generation. Do **not** copy obsolete commands or architecture claims from them into new content; treat `static/llms.txt` and `~/forge/penguins-eggs/README.md` (`DOCS/STEP1.md`–`STEP4.md`) as the source of truth.

## Key commands

```bash
pnpm install        # install dependencies
pnpm start          # dev server with hot reload
pnpm build          # production build into build/
pnpm serve          # serve the production build (also ./serve.sh)
```

## Layout

| Path | Content |
| :--- | :--- |
| `blog/` | ~150 posts (2020→today), filename format `YYYY-MM-DD-slug.md`; authors in `blog/authors.yml`. Posts are mixed English/Italian (one in Portuguese). |
| `docs/` | Unified documentation published at `/docs` (`sidebars.js`), with `<Translations />` on every page:<ul><li>Root (`docs/*.md`): `index.md`, `donate.md`, and historical `eggs-users-guide.md`.</li><li>`docs/no-matter/`: General book (*No Matter* preface + Chapters 1–5) (`noMatterSidebar`, navbar item `no matter`).</li><li>`docs/eggs/`: User and developer documentation for `penguins-eggs` (`eggsSidebar`, navbar item `eggs`).</li><li>`docs/chef/`: User and architecture documentation for `penguins-chef` (`chefSidebar`, navbar item `chef`).</li><li>`docs/gui/`: User and developer documentation for `penguins-gui` (`guiSidebar`, navbar item `gui`).</li></ul> |
| `src/pages/` | Landing pages, one folder per supported distro (debian, archlinux, fedora, alpine, almalinux, devuan, …) plus `index.js`. |
| `src/components/` | React components: `GiscusComponent` (comments via Giscus), `HomepageFeatures`, `Translations`. |
| `static/` | Served as-is at the site root: `images/`, `img/`, **`llms.txt`** (AI context, see below). |
| `docusaurus.config.js` | Site config: url `https://penguins-eggs.net`, locale `en`, Google gtag/Tag Manager, `onBrokenLinks: 'warn'`. Navbar: `penguins' eggs` \| `gui` \| `eggs` \| `chef` \| `blog` \| `no matter` \| `about me` \| `llms.txt`. |

## static/llms.txt — keep it true

`static/llms.txt` is served at `https://penguins-eggs.net/llms.txt` and follows the [llms.txt standard](https://llmstxt.org): it is the entry point AI assistants use to answer questions about `penguins-eggs` (`eggs`, `chef`, `wizard`, `eggs-setup`), `penguins-chef`, `penguins-gui`, and `penguins-eggs-legacy`.

**When the documentation tree or CLI changes, this file must be updated too.** Do not let it drift into describing features that do not exist (or denying ones that do).

## Conventions

- New blog post: `blog/YYYY-MM-DD-kebab-case-slug.md` with frontmatter (`title`, `authors: pieroproietti`, `tags`); the filename becomes the URL slug, so typos there are permanent once published.
- Posts and docs include `import Translations from '@site/src/components/Translations';` and `<Translations />` after the frontmatter for instant multilingual translation links.
- Italian titles in `docs/` (`title:` frontmatter, `#`/`##`/`###` headings, and `sidebars.js` labels) must be in Italian sentence case: capitalize only the first word and proper nouns/acronyms (`C`, `Go`, `Krill`, `Calamares`, `MCP`, `CI`, etc.) — never use English Title Case.
- Piero handles git commits himself (unless he explicitly asks to commit and push): prepare changes, then report what is ready.
