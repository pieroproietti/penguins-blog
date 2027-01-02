---
sidebar_position: 1
title: Introduction to Penguins' Eggs
description: The universal pure-Go (CGO_ENABLED=0) suite for live remastering, bare-metal installation, and declarative provisioning on any Linux distribution.
---

import Translations from '@site/src/components/Translations';

<Translations />

# 🥚 Penguins' Eggs: The Universal Remastering Engine

**`penguins-eggs`** is a third-generation universal suite written entirely in **pure Go (`CGO_ENABLED=0`)**, with zero external dependencies or C libraries, designed to turn a live running Linux system into a bootable hybrid live ISO image (UEFI + BIOS)—ready to travel on a USB stick, over the network, or directly on a local hard drive, and be installed via **Krill** (TUI / unattended) or **Calamares** (GUI).

Dedicated repositories and distro-specific native packages (`.deb`, `.rpm`, `PKGBUILD`, or `APKBUILD`) are no longer needed: a single self-contained static executable per CPU architecture (**`eggs-setup-<version>-<arch>`** for `amd64`, `arm64`, and `riscv64`, compatible with both `glibc` and `musl`) atomically installs the ecosystem's three complementary tools along with shell completions for `bash`, `zsh`, and `fish`:

- **`eggs`** — the core engine for capability detection (`eggs detect`), automatic prerequisite checks (`eggs prerequisites`), standard, cloned, or LUKS2-encrypted live ISO production (`eggs produce`), disk installation (`eggs sysinstall`), and an **MCP** server for AI agents (`eggs mcp`);
- **[`chef`](../chef/index.md)** — the declarative YAML recipe engine (`chef [recipe]...`) for assembling desktop environments, *costumes*, and workstations starting from a minimal `naked` base;
- **[`wizard`](./wizard.md)** — the single-screen interactive TUI dashboard designed to streamline `eggs` (`eggs produce`) for new users, complete with a real-time CLI command preview.

It natively supports all major Linux distributions (**Alpine, Arch Linux, CachyOS, Garuda, BigLinux, Manjaro, Debian, Devuan, Ubuntu, Linux Mint, openKylin, Fedora, RHEL, Rocky, AlmaLinux, openEuler, openSUSE Tumbleweed, and Leap**) across **`amd64`**, **`arm64`**, and **`riscv64`** architectures.

---

## 🧭 Reading Guide

### 1. Philosophy and Vision
- **[Manifestum: A Famous Dialogue...](./manifestum.md)** — Salviati, Sagredo, and Simplicio debate matter, silicon, and software evolution.
- **[Genesis and Philosophy of Eggs](./1.md)** — From operating system evolutionism to the third pure-Go rewrite, the transparency principle, and capability-driven detection.
- **[The Static Triad: Eggs, Chef, and Wizard](./2.md)** — How the three static executables distributed by `eggs-setup` work together.

### 2. User and System Administrator Manual
- **[Quickstart: From Installed System to Live ISO in 5 Steps](./quickstart.md)** — From running `eggs-setup` to producing and booting your first live ISO or system clone.
- **[Wizard: The Interactive TUI Dashboard](./wizard.md)** — The guided interface that simplifies `eggs produce` for newcomers.
- **[CLI Command Reference](./reference.md)** — Complete reference for `eggs-setup`, `eggs detect`, `eggs prerequisites`, `eggs produce`, `eggs sysinstall`, `eggs config`, `eggs tools`, `eggs cleanup`, `eggs destroy`, `eggs export`, and `eggs mcp`.
- **[Chromebooks: Breathing New Life into Locked Hardware](./fixit.md)** — Reviving constrained devices and small eMMC storage using `naked` images and `krill`.

### 3. Internal Architecture and Development (`src/`)
The architectural tour walks through the construction layers of the pure-Go monorepo:
1. **[Overview: The Pure-Go Static Suite](./architecture/1.md)** — The four static binaries (`eggs`, `chef`, `wizard`, `eggs-setup`), the acyclic package graph, and building from source.
2. **[Capability Detection and Orthogonal Axes (`src/detect`)](./architecture/2.md)** — The `PackageManager`, `InitramfsDriver`, and `SELinuxStatus` interfaces, driver priority order, and the 10 `testdata/roots/` profiles.
3. **[Low-Level Engine, OverlayFS, and Eternit (`src/sys`)](./architecture/3.md)** — Direct Linux kernel syscalls, `Eternit`'s four safety tiers, isolated `liveroot` bootstrapping, and SquashFS `zstd` detection.
4. **[The Remastering Pipeline (`src/ovary`)](./architecture/4.md)** — The 7 steps of `Produce`, runtime prerequisites, user sanitization with pure-Go `$6$` SHA-512 hashing, `mkinitcpio` isolation, the `OA-SIDECAR` parachute for Alpine, and LUKS2 encryption.
5. **[Disk Installation: Krill, Calamares, and SELinux (`src/krill`)](./architecture/5.md)** — TUI/unattended partitioning, the unified *Detect-first* finalizer, dynamic Calamares generation, and *Kamikaze* SELinux relabeling.
6. **[MCP Server and Census Telemetry (`src/mcp`, `src/census`)](./architecture/6.md)** — The built-in JSON-RPC 2.0 server for AI agents and anonymous telemetry with `parent_id` lineage tracking.
7. **[Continuous Integration: The Furnace](./ci/1.md)** — Instant mock-rootfs unit testing and end-to-end verification across 10 Proxmox VE snapshots.
