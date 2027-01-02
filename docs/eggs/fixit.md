---
title: "Chromebooks: Breathing New Life into Locked Hardware"
---

import Translations from '@site/src/components/Translations';

<Translations />

# Chromebooks: Breathing New Life into Locked Hardware

Among the most rewarding real-world uses of `penguins-eggs` is its adoption in community hardware-rescue initiatives across the Atlantic, such as those led by **FixIt!** in the United States—where retired Chromebooks or machines locked down by closed ecosystems are reborn as fully capable Linux laptops.

## The Chromebook Challenge

Chromebooks ship tightly coupled to a cloud browser, often paired with modest onboard storage and non-standard firmware stacks (built around Coreboot, SeaBIOS, or stripped-down UEFI implementations).

## How Eggs Solves It

Combining the universal static installer `eggs-setup`, the tiny footprint of a `naked` base system, and the modular recipes of [`chef`](../chef/index.md), `penguins-eggs` makes it straightforward to:

1. **Craft a bespoke, bloat-free desktop:** use `chef` to cook a lightweight graphical environment (such as the XFCE-based `colibri` costume) tuned specifically for Chromebook function keys, audio quirks, and touchpads—without dragging along gigabytes of unnecessary software.
2. **Install cleanly onto tight eMMC storage:** via the terminal-based **`krill`** installer (`sudo eggs sysinstall krill`, including automated `--unattended` runs) or **Calamares**, an image built with `sudo eggs produce` lands reliably on 16 GB or 32 GB internal flash drives with lean partitioning and optimized compression.
3. **Clone entire fleets for classrooms and community labs:** thanks to `sudo eggs produce` (or `sudo eggs produce --clone`), an entire fleet of school or refurbished Chromebooks can be imaged from a single verified master ISO and replicated across dozens of machines in minutes.
