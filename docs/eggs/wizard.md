---
title: "Wizard: The Interactive TUI Dashboard"
description: The guided pure-Go (Bubble Tea) TUI designed to make eggs approachable for new users, featuring a real-time CLI preview of eggs produce.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Wizard: The Interactive TUI Dashboard

**`wizard`** is the third static executable installed by `eggs-setup` alongside `eggs` and `chef`, designed specifically to **make `eggs` immediately approachable for new users**.

It provides a single-screen interactive dashboard in the terminal (built with **Bubble Tea** and sharing **Krill**'s color palette) that walks you step by step through configuring, dry-running, and launching `eggs produce` without having to memorize flags upfront—while displaying the exact generated CLI command in real time so you naturally learn how `eggs` works under the hood.

---

## 🏗️ Zero-Internal-Dependency Architecture

Although it lives in the same monorepo (`src/wizard/` and `src/cmd/wizard/`), `wizard` enforces a strict architectural boundary:

- **Exclusively focused on `eggs` (no coupling to `chef`):** `wizard` does not import `ovary`, `krill`, or `detect`, and **never interacts with `chef`** (which is an independent tool with its own interactive TUI). It communicates solely with `eggs` via `os/exec`, invoking the public binary on `PATH` (`eggs detect --json`, `eggs config --json`, `eggs produce`).
- **Privilege separation:** starts as a regular unprivileged user and elevates only the final production run via `sudo` or `pkexec` at execution time.
- **Universal terminal compatibility:** automatically adapts glyphs and borders to modern graphical terminal emulators, SSH sessions, and the raw Linux console (`TERM=linux`).

---

## 🖥️ What the Dashboard Shows and Configures

On startup (`wizard`), the interface queries host state and presents everything in one compact view:

1. **System diagnostic header:** detected distribution and architecture, active environment (`Desktop` or `CLI`), session state (`installed` or `live`), resolved `eggs` binary path, and privilege elevation method (`sudo`, `pkexec`, or `root`).
2. **ISO Prefix (`Prefix`):** pre-filled with the system's dynamic prefix (`egg-of-<distro>-<codename>-<host>`) or the custom value saved in `/etc/penguins-eggs.d/custom.yaml`, freely editable inline.
3. **SquashFS Compression (`Compression`):** quick toggle across:
   - `zstd` *(fast and well-balanced — default whenever the running kernel supports `CONFIG_SQUASHFS_ZSTD`)*;
   - `xz` *(maximum compression ratio — automatically selected as default when the active kernel lacks SquashFS `zstd` support, e.g., on openEuler)*;
   - `gzip` *(universal compatibility)*.
4. **Production Mode (`Mode`):**
   - `standard` *(clean live session with a temporary live user)*;
   - `--clone` *(preserves real user accounts and `/home`)*;
   - `--crypted` *(encrypted clone inside a LUKS2 container)*.
5. **Telemetry (`Anonymous`):** toggle to opt out of sending anonymous Census metadata (`--anonymous`).
6. **Real-Time CLI Preview:** every keystroke immediately updates the exact command line (for instance, `sudo eggs produce -y --compression zstd --clone`) displayed along the bottom of the screen.
7. **Immediate Actions (`Produce ISO` / `Dry-run`):** run a non-destructive preflight check (`--dry-run`, without `sudo`) or kick off the full ISO build with live log streaming right in your terminal.

---

## ⌨️ Usage and CLI Options

```bash
wizard [options]
```

| Option | Description |
| :--- | :--- |
| *(no arguments)* | Launches the interactive TUI dashboard in the current terminal. |
| `--dry-run` | Verifies `eggs` availability, prints the detected host summary, and outputs the computed `eggs produce` command without opening the TUI (handy for scripts or headless environments without a TTY). |
| `--eggs-bin <path>` | Explicitly specifies the path to the `eggs` executable instead of looking it up in `PATH`. |
| `-v`, `--version` | Prints the `wizard` version and exits. |
| `-h`, `--help` | Displays a concise option summary. |

### Quick TUI Navigation
- **`↑` / `↓` (or `Tab` / `Shift+Tab`):** moves focus across form fields and action buttons.
- **`←` / `→` (or `Space`):** cycles through compression algorithms, modes (`standard`, `--clone`, `--crypted`), the `--anonymous` toggle, and the `Produce ISO` / `Dry-run` buttons.
- **`Enter`:** runs the highlighted action (`Produce ISO` or `Dry-run`), handing the terminal over to `eggs produce`'s live output stream.
- **`Esc` / `Ctrl+C`:** exits the dashboard cleanly.
