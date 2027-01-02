---
sidebar_position: 3
title: Recipes, Categories, and Costumes
description: Structure of the recipes/ catalog, package-manager profiles (apt, pacman, dnf, zypper, apk), pipe alternatives, include composition, and sysroot overlays.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Recipes, Categories, and Costumes

In `penguins-chef`, there is no special syntax dividing full desktop "costumes" from individual applications: **everything is a self-contained YAML recipe (`version: 1`)**. Complete desktop environments emerge naturally from ordered composition of smaller recipes via the `include` directive (or by combining multiple recipes directly on the `chef` command line).

---

## 📂 The Catalog Tree (`recipes/`)

The official catalog (embedded in `src/chef/recipes/` and synced locally to `~/.chef/recipes`) follows standard **FreeDesktop** categories, paired with core base configs, Display Managers, Desktop Environments, and *costumes*:

```text
recipes/
├── base/          # Core system settings and essential utilities (base.yaml)
├── de/            # Vanilla Desktop Environments (xfce4, plasma, gnome, mate, cinnamon, lxqt...)
├── dm/            # Display Managers (lightdm, gdm, sddm)
├── costumes/      # Complete customized desktop environments (albatros, colibri, duck, eagle, sparrow, swallow...)
│   └── colibri/
│       ├── colibri.yaml
│       └── sysroot/
├── development/   # Compilers, languages, and developer tools (devel, golang, vscode...)
├── education/     # Educational and teaching software
├── game/          # Games and entertainment
├── graphics/      # Graphics and photo editing (gimp...)
├── multimedia/    # Audio, video, and media production (vlc...)
├── network/       # Browsers and networking tools
├── office/        # Office suites and productivity (libreoffice...)
├── settings/      # Configuration utilities
├── system/        # System components (calamares...)
└── utility/       # Everyday desktop accessories
```

---

## 🧩 Package-Manager Profiles, `:init`, and Alternatives (`|`)

Aligned with `src/detect/` in `eggs`, recipes never tie themselves to fragile derivative codenames. Instead, `profiles` keys map directly to the **five canonical package managers**, with optional `:<init>` sub-profiles to isolate service definitions specific to `systemd`, `openrc`, or `sysvinit`:

- **Package-manager keys:** `apt`, `pacman`, `dnf`, `zypper`, `apk`.
- **Optional `:init` sub-profiles:** `apt:systemd`, `apt:sysvinit`, `apk:openrc`, etc. (automatically merged onto the base package-manager profile whenever the active init system matches).
- **Package alternatives (`pkgA | pkgB`):** when distributions sharing the same package manager name a package differently (for example, Fedora ships `wget2-wget` whereas openEuler ships `wget`, both under `dnf`), writing `wget2-wget | wget` tells `chef` to query repository metadata and automatically select the first available candidate.

---

## 🪶 Composing with `include` and `sysroot/` Overlays

Here is the actual **`colibri`** costume recipe (`recipes/costumes/colibri/colibri.yaml`), which composes `base`, `lightdm`, and `xfce4` without duplicating a single base package list:

```yaml
version: 1
name: colibri
description: Lightweight XFCE desktop with LightDM and Whisker Menu
hostname: colibri

include:
  - ../../base/base.yaml
  - ../../dm/lightdm.yaml
  - ../../de/xfce4.yaml

sysroot: sysroot

profiles:
  apt:
    packages:
      - xfce4-whiskermenu-plugin
      - xfce4-pulseaudio-plugin

  pacman:
    packages:
      - xfce4-whiskermenu-plugin
      - xfce4-pulseaudio-plugin

  dnf:
    packages:
      - xfce4-whiskermenu-plugin
      - xfce4-pulseaudio-plugin

  zypper:
    packages:
      - xfce4-whiskermenu-plugin
      - xfce4-pulseaudio-plugin
```

### How `sysroot/` Works (Source Overlay, Not a Chroot)
The `sysroot/` directory declared in a recipe is **not a target chroot directory**—it is a **source overlay tree of static files** mirroring the `/` filesystem hierarchy (for instance, `sysroot/etc/skel/.config/` or `sysroot/usr/share/backgrounds/`). During provisioning, `chef` syncs `sysroot/` onto `/` using `rsync`, preserving permissions, ACLs, and xattrs, overwriting only the files included in the overlay while **never deleting** pre-existing files on the host system.

---

## 🎸 Writing a Custom Recipe

Each profile under `profiles:` accepts five declarative fields:
- **`repositories`**: list of `{path, content}` files written before refreshing package indexes.
- **`packages`**: list of native packages (or `pkgA | pkgB` alternatives) to verify and install.
- **`files`**: `{path, content}` configuration files written atomically with `0644` permissions.
- **`services`**: services to enable for the next boot (e.g., `lightdm.service`, or `lightdm` on OpenRC).
- **`default_target`**: default boot target on systemd hosts (e.g., `graphical.target`).

```yaml
version: 1
name: music-pro
description: "Low-latency audio workstation with PipeWire and Ardour"
profiles:
  apt:
    packages:
      - pipewire
      - pipewire-audio
      - wireplumber
      - ardour
      - qjackctl
    files:
      - path: /etc/security/limits.d/99-audio.conf
        content: |
          @audio - rtprio 99
          @audio - memlock unlimited
          @audio - nice -20
```

Save the file as `music-pro.yaml`, preview the generated POSIX script with `chef -s ./music-pro.yaml`, and apply it with `chef ./music-pro.yaml`.
