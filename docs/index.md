---
title: "Documentation Index: Penguins' Eggs"
description: "Official manuals for Penguins' Eggs (Linux Live ISO remastering & Krill/Calamares installer), Penguins Chef (YAML provisioning), Wizard TUI, and Penguins Lab."
---

import Translations from '@site/src/components/Translations';

<Translations />

# Documentation Index: Penguins' Eggs

## Static Suite Manuals (`eggs-setup`)

* 🥚 **[1. `penguins-eggs` Manual (`eggs` — the remastering engine)](./eggs/index.md)** — Philosophy, 5-step quickstart, complete CLI command reference, pure-Go internal architecture (`CGO_ENABLED=0`), MCP server for AI agents, and the Furnace CI build forge.
* 👨‍🍳 **[2. `penguins-chef` Manual (`chef` — the declarative YAML kitchen)](./chef/index.md)** — Multi-recipe selection, POSIX script generation (`chef -s`), *costumes*, `sysroot` overlays, and the deterministic execution contract.
* 🧭 **[3. `wizard` Guide (the TUI dashboard for new `eggs` users)](./eggs/wizard.md)** — The guided single-screen text interface designed to streamline `eggs produce` with a live CLI command preview.

## Virtualization Lab (`penguins-lab`)

* 🧪 **[`penguins-lab` Manual (`lab` — the multi-architecture QEMU/KVM orchestrator)](./lab/index.md)** — Pure-Go privilege-separated architecture (`CGO_ENABLED=0`, `labdaemon` + `labproxy` + `lab`, installed via `lab-setup-<arch>`) featuring an embedded Proxmox VE-style HTTPS Web UI in 13 languages on `:7006`, `@pam`/`@lab` authentication and `PVEAPIToken` tokens, asynchronous `UPID` tasks, UEFI support for `amd64`, `arm64`, `loong64`, and `riscv64` (`KVM` + `TCG` fallback), conflict-free coexistence with Proxmox VE (VMID `01–99` and isolated runtime), and live CD-ROM/ISO hot-swap via QMP.

---

## Smoke and Philosophy

The evolutionary story behind `penguins-eggs` (*No Matter*): ten years of dialogue between machine silicon and the continuity of everyday experience.

### [Preface: The Continuity of Experience](./no-matter/no-matter.md)
* The relationship between silicon and everyday life.
* The illusion of "starting over from scratch."
* The evolutionary, recursive approach to the operating system.

### [Chapter 1: Anatomy of a Living Organism](./no-matter/1.md)
* **The recursive loop:** how a system generates the tools to clone itself, in seamless osmosis between chicken and egg.
* **Distinct roles across the suite:** the `eggs` remastering engine (paired with the `wizard` TUI dashboard to help newcomers take their first steps) and the standalone declarative kitchen `chef`, united in the universal static installer `eggs-setup`.
* **Detecting capabilities:** why distribution independence through orthogonal capabilities (`apt`, `pacman`, `dnf`, `zypper`, `apk`) beats the dead end of locked-down systems.

### [Chapter 2: The Open Sea and Ecological Niches](./no-matter/2.md)
* From the comfort of `amd64` laptops to quiet rackmount servers.
* Adapting to small `arm64` ecosystems (Raspberry Pi and SBCs).
* Conquering the new frontier: open `riscv64` silicon (MuseBook and native static builds).

### [Chapter 3: Starting from the Ground Up with Naked and Penguins Chef](./no-matter/3.md)
* **The `naked` concept:** why evolution always begins from a clean, minimal foundation free of overhead.
* **YAML recipes with `chef`:** shaping your desktop environment and toolset recipe by recipe, with zero bloatware.
* **POSIX script transparency:** selecting recipes from the interactive TUI or inspecting the generated script with `chef -s`.

### [Chapter 4: Specialized Organs](./no-matter/4.md)
* **Eggs and Wizard:** the heart of remastering (standard hybrid ISOs, `--clone`, or LUKS2-encrypted `--crypted`) and the TUI dashboard built to make `eggs produce` effortless for new users.
* **Krill and Calamares:** text-based, automated (`--unattended`), or graphical disk installation, complete with automatic SELinux relabeling.
* **Chef's Costumes:** the YAML recipes and `sysroot` overlays of `penguins-chef` to dress your system independently.

### [Chapter 5: Life Cycle and Workflows](./no-matter/5.md)
* From the universal `eggs-setup` installer to verifying your host profile with `eggs detect`.
* How to cook and produce your own custom ISO with `chef`, `wizard`, and `eggs produce`.
* Booting directly from GRUB, distributing, and hatching your environment onto a new machine with `eggs sysinstall`.

---
