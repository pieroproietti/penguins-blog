---
sidebar_position: 1
title: Introduction to Penguins Chef
description: The declarative YAML recipe engine built into the penguins-eggs suite for crafting custom Linux systems from a minimal naked base.
---

import Translations from '@site/src/components/Translations';

<Translations />

# 👨‍🍳 Penguins Chef: Cooking Your Own Linux, Recipe by Recipe

People who build a Linux respin or assemble a custom system often go about it backwards: they start from a bloated, full-featured ISO put together by someone else and spend hours stripping out unwanted packages, scrubbing configuration files, and hoping they haven't broken a hidden dependency along the way.

The organic `penguins-eggs` approach flips that paradigm on its head: **start from the ground up**—with a lean, command-line-only base system (**`naked`**)—and add strictly what you need in a clear, auditable, repeatable way.

That is why **`penguins-chef`** (invoked from the terminal via **`chef`**) ships as a core part of the static suite installed by [`eggs-setup`](../eggs/quickstart.md): a single pure-Go binary (`CGO_ENABLED=0`, `src/chef/`) with zero external runtime dependencies, purpose-built to forge tailored Linux systems.

---

## 🎯 The Three Pillars of Penguins Chef

Rather than relying on heavy configuration-management frameworks that demand Python, Ruby, or resident background daemons, `chef` rests on three core principles:

1. **A `naked` starting point:** begin from a minimal base already equipped with `eggs`, `chef`, and `wizard`, free of pre-packaged desktop environments or bloatware.
2. **Multi-recipe composition:** using declarative YAML recipes (`version: 1`) keyed by package manager (`apt`, `pacman`, `dnf`, `zypper`, `apk`), combine a Display Manager (`dm`), Desktop Environment (`de`), developer tools, applications, and complete *costumes* in a single transaction (`chef colibri devel calamares` or via the interactive TUI picker).
3. **Bespoke customization (`costumes` and `sysroot`):** wallpapers, themes, user skeletons (`/etc/skel`), and system-wide tweaks are layered through atomic `sysroot/` overlays that work identically across every supported Linux family.

---

## 🔍 Complete Transparency: POSIX Script Generation (`--script`)

One of `chef`'s guiding rules is **never fly blind**. Before installing a single package or touching a configuration file, you can inspect or save the exact POSIX shell provisioning script with `-s` (`--script`)—**no root privileges required**—and even target a different package manager or init system with `-t` (`--target`):

```bash
# Print the provisioning script for the current machine to stdout
chef -s colibri calamares

# Generate a POSIX script targeting Alpine Linux (apk + openrc)
chef -s base -t apk:openrc
```

---

## 🗺️ Explore the Chef Manual

- **[Quickstart and CLI Reference (`chef`)](./3-quickstart-and-cli.md)** — From the multi-recipe TUI picker and command-line composition all the way to producing a bootable ISO with `eggs produce`.
- **[Recipes, Categories, and Costumes](./2-recipes-and-costumes.md)** — The FreeDesktop `recipes/` tree, package-manager profiles (`apt`, `pacman`, `dnf`, `zypper`, `apk`), `|` package alternatives, `include` composition, and `sysroot` overlays.
- **[Architecture and Execution Contract](./1-architecture-and-contract.md)** — How the `src/chef/pkg/provision` engine works, its idempotent pre/post-condition verification pipeline, and native support for `systemd`, `openrc`, and `sysvinit`.
