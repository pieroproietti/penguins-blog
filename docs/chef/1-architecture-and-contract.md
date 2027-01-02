---
sidebar_position: 4
title: Architecture and Execution Contract
description: The deterministic pipeline inside src/chef/pkg/provision, pre- and post-condition verification, the 5 package backends, and native support for systemd, openrc, and sysvinit.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Architecture and Execution Contract

The internal engine of `penguins-chef` (`src/chef/pkg/provision/`) compiles one or more YAML recipes into a strongly typed execution plan (`provision.Plan`) completely free of arbitrary shell string interpolation: during live execution (`HostRunner`), every command is invoked directly as an explicit argument vector while querying **the actual live state of the machine** before and after every single step.

---

## ⚙️ The Deterministic Execution Contract

When you run `chef <recipe>...`, the `BuildMany` + `Plan.Execute` engine progresses through eight strict phases and halts immediately on the first error or unsatisfied post-condition:

1. **Resolution and merging (`Resolve` & `BuildMany`):** recursively resolves the `include` chain (detecting any circular dependencies), normalizes profiles (`<pkg>` + `<pkg>:<init>`), and merges multiple recipes into a single coherent plan while deduplicating packages, files, services, and `sysroot` trees.
2. **Safety preflight (before any system mutation):** verifies that all required tools exist in `PATH` (`apt-get`/`pacman`/`dnf`/`zypper`/`apk`, `systemctl`/`rc-update`, `rsync`, `hostnamectl`) and validates every on-disk destination—**any `files` paths pointing to symlinks or directories are rejected upfront** before repositories or packages are ever touched.
3. **Repository configuration and index refresh:** atomically writes any `repositories` files and refreshes package manager metadata.
4. **Availability check and alternative resolution (`|`):** verifies against repository metadata that **every** requested package exists before starting installation, resolving `pkgA | pkgB` expressions by picking the first available candidate.
5. **Atomic package transaction:** filters out already-installed packages, installs missing ones in a single non-interactive transaction (`DEBIAN_FRONTEND=noninteractive`, `--noconfirm`, `-y`), and verifies afterward that each package is actually installed.
6. **Atomic file writes (`0644`):** compares current on-disk contents, writes only missing or differing files via a temporary file + atomic rename within the same directory, and re-reads the result to confirm the post-condition.
7. **Hostname management:** when specified, updates and verifies the system hostname and atomically aligns `/etc/hosts` for local name resolution.
8. **Services, target, and `sysroot` overlays:** enables services for the next boot (**without forcibly starting them** mid-provisioning, cleanly replacing any existing `display-manager` alias on `pacman` and `zypper`), sets `default_target` (e.g., `graphical.target`), and syncs `sysroot/` trees onto `/` via `rsync` while preserving permissions, ACLs, and xattrs **without ever deleting** pre-existing files.

> [!NOTE] True Idempotency and Dual Output (`Execute` / `Script`)
> Re-running `chef` with the same recipes is strictly idempotent: the engine never trusts stale state files, instead re-inspecting live packages, files, and services and skipping anything already in compliance. The exact same `provision.Plan` object drives both direct live execution on the host and the POSIX shell script generator (`chef -s`).

---

## 🌍 The 5 Package Backends and 3 Init Systems

`chef` shares its package-manager detection logic with `src/detect/` in `eggs` and natively supports every major Linux family (both `glibc` and `musl`):

| Profile Key | Typical Distributions | Availability Check & Installation |
| :--- | :--- | :--- |
| **`apt`** | Debian, Devuan, Ubuntu, Linux Mint, openKylin | `apt-get update`, availability check via `apt-cache` and status via `dpkg-query`, non-interactive install via `apt-get install -y`. |
| **`pacman`** | Arch Linux, Manjaro, CachyOS, Garuda, BigLinux | Sync with `pacman -Syu --noconfirm`, availability check via `pacman -Si`, and install via `pacman -S --noconfirm --needed`. |
| **`dnf`** | Fedora, RHEL, Rocky, AlmaLinux, openEuler | `dnf makecache`, availability check via `dnf repoquery` / `rpm -q`, and install via `dnf install -y` (including `\|` alternative support). |
| **`zypper`** | openSUSE Tumbleweed and Leap | `zypper --non-interactive refresh`, repository check + `rpm -q`, and non-interactive installation. |
| **`apk`** | Alpine Linux (`musl`) | `apk update`, verification via `apk search`/`apk info -e`, and install via `apk add`. |

### Automatic Init System Detection (`systemd`, `openrc`, `sysvinit`)
On a live host, you never need to specify the init system manually:
- **`systemd`:** detected via `/run/systemd/system`; manages services and boot targets with `systemctl` and system hostname with `hostnamectl`.
- **`openrc` (Alpine Linux):** detected automatically (and selected by default for `-s -t apk`); enables and verifies runlevel services via `rc-update`.
- **`sysvinit` (Devuan):** automatically excludes `:systemd` sub-profiles and `systemctl` calls, delegating `/etc/init.d` scripts to native distribution packages.
