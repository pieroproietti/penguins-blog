---
sidebar_position: 1
title: Introduction to Penguins Lab
description: Proxmox VE-style multi-architecture QEMU/KVM orchestrator written in pure Go (labdaemon + labproxy + lab), featuring an embedded HTTPS Web UI on port 7006, @pam/@lab authentication, UPID task tracking, and live QMP ISO hot-swapping.
---

import Translations from '@site/src/components/Translations';

<Translations />

# 🧪 Penguins Lab: Proxmox VE-Style Multi-Architecture QEMU/KVM Orchestrator

[![penguins-lab HTTPS Web UI: Proxmox VE-style QEMU virtual machine tree, @pam/@lab authentication on port 7006, context menus, asynchronous 9-field UPID tasks, and live QMP ISO hot-swap](/img/penguins-lab.png)](pathname:///img/penguins-lab.png)

Anyone who develops, customizes, or remasters Linux distributions with `penguins-eggs` spends much of their time testing ISO images across multiple CPU architectures: booting a live session, verifying UEFI boot, testing a disk installation with **Krill** or **Calamares**, ejecting the virtual optical medium, and validating the installed system's first reboot.

Spinning up a dedicated Proxmox VE node on a personal workstation is often overkill, while manually typing long `qemu-system-*` command lines for `amd64`, `arm64`, `loong64`, and `riscv64` slows down the very testing cycles you run most frequently.

**`penguins-lab`** (controlled from the terminal via the **`lab`** command) was built to fill this exact gap: a **Proxmox VE-style multi-architecture QEMU/KVM orchestrator** written in **pure Go (`CGO_ENABLED=0`)**, with zero Node.js/npm, Perl, or external database dependencies, the entire Web UI embedded via `//go:embed`, and a privilege-separated architecture (**`labdaemon` + `labproxy` + `lab`**) modeled directly after `pvedaemon`, `pveproxy`, and `qm`/`pvesh`.

---

## 🎯 Core Design Pillars of Penguins Lab

| Feature | Design Philosophy |
| :--- | :--- |
| **Privilege-separated architecture (`labdaemon` + `labproxy` + `lab`)** | Replicates Proxmox VE's security model in pure Go: **`labdaemon`** runs as `root` strictly on loopback (`127.0.0.1:7085` and Unix socket `run/labdaemon.sock` with kernel `SO_PEERCRED` verification), **`labproxy`** runs unprivileged (`www-data`) exposing the Web UI and `/api2/json/...` REST API over **HTTPS on `:7006`** with an auto-generated ECDSA P-256 TLS certificate (plus `nodes.json` multi-node routing), while **`lab`** is a thin local or remote CLI client with zero duplicated logic. |
| **`@pam` & `@lab` authentication, `LABAuthCookie`, and `PVEAPIToken`** | Natively supports Linux `/etc/shadow` system accounts (**`@pam`**) and dedicated lab users (**`@lab`**), issuing **Ed25519**-signed tickets protected by `CSRFPreventionToken`. Browser sessions use **`LABAuthCookie`** so they never collide with `PVEAuthCookie` on a co-hosted Proxmox VE node (`:8006`), alongside stateless **`PVEAPIToken`** headers for automation and remote CLI control. |
| **Four UEFI architectures (`KVM` + `TCG` fallback)** | Native and cross-architecture orchestration for **`amd64`** (`10–19`), **`arm64`** (`20–29`), **`loong64`** (`30–39`), and **`riscv64`** (`40–49`): automatically enables `-enable-kvm -cpu host` when host matches guest and `/dev/kvm` is accessible, seamlessly falling back to **TCG** emulation for cross-architecture guests. |
| **Conflict-free symmetry with Proxmox VE** | Uses VMID range **`01–99`** (leaving `100+` to Proxmox VE), Proxmox VE-syntax `<vmid>.conf` files (`lab config`, `lab set`), HTTPS port **`7006`** (Proxmox uses `8006`), the shared `/var/lib/vz/template/iso/` directory, and an automatic host guard in `lab setup` that extracts missing `.deb` packages into the isolated `/usr/lib/penguins-lab/runtime/` directory without ever touching `pve-qemu-kvm`. |
| **Loopback VM isolation (`127.0.0.1`) & `0600` QMP sockets** | The privileged daemon (`127.0.0.1:7085`), guest SSH forwards (`127.0.0.1:2201–2299`), and SPICE display servers (`127.0.0.1:5901–5999`) bind **strictly to `127.0.0.1`** with `-display none` and **`0600`** Unix QMP/daemon sockets. Even `labproxy` (`0.0.0.0:7006`) can be restricted to loopback via `--bind 127.0.0.1:7006`. |
| **Async `UPID` tasks, live QMP ISO hot-swap & 13-locale Web UI** | Every VM lifecycle action runs as an asynchronous 9-field **`UPID`** worker (`tasks/<0-F>/<UPID>`) with live log streaming in both CLI and Web UI; every VM attaches a QMP-controlled `cdrom0` drive to insert or eject `.iso` images on a running VM; the **13-locale** Web UI (including RTL Persian) provides inline renaming and right-click context menus on nodes and VMs. |

---

## 🔄 Testing Workflow with Eggs, Chef, and Wizard

`penguins-lab` completes the local and remote development workflow alongside the [`eggs-setup`](../eggs/quickstart.md) static suite (while being distributed independently via its own `lab-setup-<version>-<arch>` static installer):

1. **Provisioning & ISO production:** shape your system with [`chef`](../chef/index.md) and produce a hybrid Live ISO with `sudo eggs produce` (or through the [`wizard`](../eggs/wizard.md) TUI dashboard), saving or exporting it into `/var/lib/vz/template/iso/`.
2. **Multi-architecture creation, configuration & boot:** from the Web UI at `https://127.0.0.1:7006` (or `https://<host-ip>:7006`) or from the terminal via `sudo lab create amd64 eggs --iso egg-of_debian-colibri.iso && sudo lab start 10`, boot the UEFI VM immediately and connect over SPICE (`lab connect 10`, using `eggs adapt` inside the guest for auto-resizing) or SSH (`lab ssh 10 live`).
3. **Disk installation & live QMP ISO hot-swap:** once installed to disk via `sudo eggs sysinstall`, hot-eject the virtual CD-ROM (`sudo lab eject 10` or the *Eject* button in the *Hardware* tab) and reboot (`sudo lab reboot 10`) to immediately validate the first UEFI boot from the `qcow2` disk (including the automatic SELinux *Kamikaze* relabeling cycle when applicable).

---

## 🗺️ Explore the Penguins Lab Manual

- **[Installation, FHS Layout & Quickstart](./1-installation-and-quickstart.md)** — The `lab-setup-<arch>` static installer, `labdaemon` and `labproxy` systemd services (plus standalone `sudo lab web start`), complete FHS directory layout, isolated Proxmox VE host guard, 5-step first test run, and clean uninstallation.
- **[Complete CLI Command Reference (`lab`)](./2-cli-reference.md)** — `<vmid>` and `<arch> <name>` target syntax, Proxmox-style configuration (`lab set`, `lab rename`, `lab config`), VM lifecycle, QMP ISO hot-swap, `@lab` user and `PVEAPIToken` management, passwordless remote HTTPS control, and SSH tunneling for SPICE/SSH.
- **[Multi-Arch Architecture, Web UI, REST API & QMP](./3-architecture-web-and-qmp.md)** — `labdaemon`/`labproxy` privilege separation, Ed25519 ticket authentication and `nodes.json` multi-node routing, the 4-architecture UEFI matrix, `<vmid>.conf` schema, 9-field `UPID` tasks, `0600` QMP sockets, and the full `/api2/json/...` REST endpoint table.

---

## 🔗 Related Resources

- **Source Code & Releases (`penguins-lab`):** [github.com/pieroproietti/penguins-lab](https://github.com/pieroproietti/penguins-lab)
- **[Penguins' Eggs Manual (`eggs`)](../eggs/index.md)** — Universal live remastering, Krill/Calamares disk installation, and embedded MCP server.
- **[Penguins Chef Manual (`chef`)](../chef/index.md)** — Declarative YAML provisioning, *costumes*, and POSIX script generation.
- **[Wizard Guide (`wizard`)](../eggs/wizard.md)** — Interactive TUI dashboard facilitating `eggs produce` for new users.
