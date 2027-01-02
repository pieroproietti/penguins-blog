---
sidebar_position: 2
title: Installation, FHS Layout, and Quickstart
description: Installation via the static lab-setup installer, labdaemon and labproxy systemd services, FHS layout, host prerequisites with Proxmox VE guard, quickstart guide, and clean uninstallation.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Installation, FHS Layout, and Quickstart

In seamless continuity with the distribution philosophy of `penguins-eggs`, `penguins-lab` adopts CalVer versioning (e.g., `v26.12.31` or UTC tags `vYYYY-MM-DD-HHMM`) injected into the binaries via `-ldflags`, and is distributed as a **self-contained static installer** (**`lab-setup-<version>-<arch>`**) for `amd64`, `arm64`, `riscv64`, and `loong64`, alongside `penguins-lab-<version>-linux-<arch>.tar.gz` archives and a `SHA256SUMS` manifest.

---

## 📦 1. Installation via `lab-setup-<arch>`

Download the static installer matching your host architecture from [GitHub Releases](https://github.com/pieroproietti/penguins-lab/releases/latest), make it executable, and run it with `sudo`:

```bash
chmod +x lab-setup-*-amd64

# Interactive FHS installation + host QEMU/UEFI prerequisite check
sudo ./lab-setup-*-amd64

# Non-interactive installation with automatic setup of missing host packages
sudo ./lab-setup-*-amd64 -y

# Install binaries, systemd units, and FHS directories only without running lab setup
sudo ./lab-setup-*-amd64 --no-prerequisites
```

During execution, `lab-setup` atomically performs the following operations:

1. **Three static binaries and shell completions:** installs `/usr/local/bin/{lab,labdaemon,labproxy}` (automatically falling back to `/usr/bin` if `/usr/local/bin` is not writable, and removing any stale duplicates across the two prefixes) and registers shell completions for **Bash**, **Zsh**, and **Fish**.
2. **systemd service units:** installs `/usr/lib/systemd/system/labdaemon.service` (privileged `root` daemon on `127.0.0.1:7085` and Unix socket) and `/usr/lib/systemd/system/labproxy.service` (unprivileged `www-data` HTTPS proxy on `0.0.0.0:7006`).
3. **Static profiles and runtime:** extracts the YAML architecture definitions into `/usr/lib/penguins-lab/archs/` (and any embedded runtime into `/usr/lib/penguins-lab/runtime/`).
4. **Mutable state, TLS certificates, and permissions:** prepares `/var/lib/penguins-lab/{qemu-server,vms,run}` with restricted `0700` permissions on `run/`, initializes `/var/lib/penguins-lab/ssl/` (`0750`, `root:www-data`) by automatically generating a self-signed ECDSA P-256 TLS certificate (`labproxy-ssl.pem` and `labproxy-ssl.key`), and sets up `/var/lib/penguins-lab/{priv,tasks}`.
5. **ISO storage detection:** checks for the standard `/var/lib/vz/template/iso/` directory; if absent on the host, automatically creates the fallback directory `/var/lib/penguins-lab/iso/`.

### Main `lab-setup` Options

| Option | Description |
| :--- | :--- |
| `-y`, `--yes` | Automatically confirm interactive prompts (including prerequisite installation or `--purge`). |
| `--no-prerequisites` | Skip automatic execution of `lab setup` at the end of installation. |
| `--prefix <dir>` | Specify a custom directory for `lab`, `labdaemon`, and `labproxy` (default: `/usr/local/bin`). |
| `--usr-bin` | Force binary installation directly into `/usr/bin`. |
| `--root <dir>` | Install or uninstall the FHS tree inside an alternate root (e.g., packaging or chroot). |
| `uninstall` / `--uninstall` | Remove binaries, systemd units, completions, and `/usr/lib/penguins-lab/` while preserving VMs (identical to `sudo lab uninstall`). |
| `--purge` | During uninstallation, also remove `/var/lib/penguins-lab/` without ever touching `/var/lib/vz/template/iso/`. |
| `completion [bash\|zsh\|fish]` | Print or install completion scripts for `lab-setup`. |
| `-v`, `--version` | Display version, architecture, and embedded payload status. |

### Building from Source

Building `lab`, `labdaemon`, `labproxy`, and `lab-setup` directly from the [`penguins-lab`](https://github.com/pieroproietti/penguins-lab) repository requires only Go (`CGO_ENABLED=0`, with no dependency on Node.js, Perl, or C libraries):

```bash
make build              # compile ./lab, ./labdaemon, and ./labproxy for the current architecture
make build-all          # cross-compile lab, labdaemon, and labproxy for amd64, arm64, riscv64, loong64
make setup              # build the static ./lab-setup-<host_arch> installer with all 3 binaries and archs/
make setup-all          # build static installers lab-setup-{amd64,arm64,riscv64,loong64}
make check              # run go vet and the full test suite (go test -count=1 ./...)
make release            # package tarballs, lab-setup-<version>-<arch> installers, and SHA256SUMS into dist/
```

---

## 🔐 2. Starting Services (`systemd` or `lab web`) and First Login

Once `penguins-lab` is installed, enable and start the privileged daemon and HTTPS proxy via **systemd**:

```bash
sudo systemctl enable --now labdaemon.service labproxy.service
```

Open **`https://127.0.0.1:7006`** (or **`https://<host-ip>:7006`**) in your browser, accept the self-signed TLS certificate, and sign in using one of the two authentication realms:

- **Linux PAM (`@pam`)**: any system account present in `/etc/shadow` with a password configured (for example `root` or your `sudo` user);
- **Penguins Lab (`@lab`)**: dedicated Web UI or API-only users created via `sudo lab user add <name>@lab --password '...'`.

> [!TIP] Running without systemd (containers, WSL, or temporary sessions)
> In environments without systemd, you can manage the entire stack (`labdaemon` + `labproxy` with automatic privilege drop to `www-data`) directly through `lab web`:
> ```bash
> sudo lab web start                          # start labdaemon + HTTPS labproxy in the background (0.0.0.0:7006)
> sudo lab web start --bind 127.0.0.1:7006    # restrict the HTTPS Web UI exclusively to local loopback
> sudo lab web stop                           # stop background labproxy and labdaemon
> sudo lab web --bind 127.0.0.1:7006          # run the stack interactively in the foreground
> ```

---

## 🛡️ 3. QEMU/UEFI Prerequisites and Proxmox VE Guard (`lab setup`)

The `lab setup` command (alias `lab deps`) inspects the required QEMU/UEFI packages for the native architecture or for all cross-emulated architectures (`amd64`, `arm64`, `loong64`, `riscv64`), read/write access to `/dev/kvm`, and user membership in the `kvm` group:

```bash
# Non-destructive diagnostics (does not require root)
lab setup --check
lab setup all --check

# Configure and install prerequisites for the current host or for specific architectures
sudo lab setup -y
sudo lab setup riscv64 loong64
sudo lab setup all -y
```

### Packages Checked on Debian and Derivatives

- **Common base:** `qemu-utils` (`qemu-img`), `qemu-system-data`, `qemu-system-modules-spice` (SPICE graphics and `vdagent` clipboard channel), `openssh-client`, and `virt-viewer` (`remote-viewer`, which can be excluded on headless servers with `--no-gui`).
- **Per architecture:**
  - `amd64`: `qemu-system-x86`, `ovmf`
  - `arm64`: `qemu-system-arm`, `qemu-efi-aarch64`
  - `loong64`: `qemu-system-misc`, `qemu-efi-loongarch64`
  - `riscv64`: `qemu-system-riscv`, `qemu-efi-riscv64`, `opensbi`

> [!IMPORTANT] Safe coexistence on Proxmox VE nodes (automatic guard)
> On a Proxmox VE host (detected via `pve-qemu-kvm`, `proxmox-ve`, or `qemu-server`), installing Debian's `qemu-system-*` packages via `apt-get install` would conflict with the `pve-qemu-kvm` stack.
> Whenever Proxmox VE is detected, **`lab setup` automatically disables `apt-get install`**: it computes the transitive closure of missing `.deb` dependencies (including the `ipxe-qemu` and `seabios` ROMs while strictly excluding `libc6`, `pve-qemu-kvm`, `proxmox-ve`, and `qemu-server`), downloads the archives with `apt-get download` into a temporary directory, and extracts them into the **isolated runtime `/usr/lib/penguins-lab/runtime/`** via `dpkg-deb -x`. When launching VMs, `labdaemon` prioritizes this isolated runtime by configuring `LD_LIBRARY_PATH` and `QEMU_MODULE_DIR` without touching the Proxmox VE host system.

---

## 🗂️ 4. FHS Directory Layout and Path Resolution

`penguins-lab` follows a clean, predictable FHS hierarchy:

| Path | Role |
| :--- | :--- |
| `/usr/local/bin/{lab,labdaemon,labproxy}` *(fallback `/usr/bin`)* | Lightweight CLI client, privileged API/task daemon (`root`), and HTTPS Web UI reverse proxy (`www-data`). |
| `/usr/lib/systemd/system/{labdaemon,labproxy}.service` | systemd service units (`labdaemon` as `root`, `labproxy` as `www-data`). |
| `/usr/lib/penguins-lab/archs/<arch>/arch.yaml` | Declarative YAML definitions for the 4 architectures (`amd64`, `arm64`, `loong64`, `riscv64`). |
| `/usr/lib/penguins-lab/runtime/` | Isolated QEMU/UEFI runtime (prioritized over system binaries under `/usr`, used automatically on Proxmox VE). |
| `/var/lib/vz/template/iso/` *(fallback `/var/lib/penguins-lab/iso/`)* | `.iso` image repository natively shared with Proxmox VE and `penguins-eggs` (`PENGUINS_LAB_ISO_DIR`). |
| `/var/lib/penguins-lab/qemu-server/<vmid>.conf` | Persistent VM configuration files (`01–99`) in Proxmox VE-compatible `key: value` format. |
| `/var/lib/penguins-lab/vms/<vmid>/` | Per-VM storage: virtual disk `disk.qcow2` (`16G` default) and persistent UEFI variables `nvram.fd`. |
| `/var/lib/penguins-lab/run/` | Protected runtime directory (`0700`): `labdaemon.sock` (`0600`), QMP sockets `<vmid>.qmp` (`0600`), PIDs, and serial logs `<vmid>.log` (`0600`). |
| `/var/lib/penguins-lab/tasks/` | Sharded logs for asynchronous `UPID` tasks (`tasks/<0-F>/<UPID>`) and chronological activity index. |
| `/var/lib/penguins-lab/ssl/` | Auto-generated ECDSA P-256 TLS certificate and private key (`0750`, `root:www-data`, `labproxy-ssl.{pem,key}`). |
| `/var/lib/penguins-lab/priv/` | `root`-only secrets (`0700`): Ed25519 ticket signing keys, `@lab` user database, and API token hashes. |
| `/var/lib/penguins-lab/nodes.json` | Optional registry of remote peer nodes for multi-node `labproxy` routing. |

*(For isolated testing environments, you can redirect the entire data root at any time by passing `--home <path>` or setting the `PENGUINS_LAB_HOME` environment variable.)*

---

## 🚀 5. Quickstart: Testing an ISO in 5 Steps

### Step 1: Create and customize a virtual machine
Specify the target architecture and an optional name (defaults to `vm-<vmid>` if omitted): `lab` automatically picks the first available VMID in that architecture's range (`10` for the first `amd64` VM, configured with 4 vCPUs, 4 GiB RAM, a 16 GiB `qcow2` disk, SSH on `127.0.0.1:2210`, and SPICE on `127.0.0.1:5910`):

```bash
sudo lab create amd64 eggs
```

You can also create a cross-architecture VM alongside it (e.g., `riscv64`, range `40–49`) or tune its name and resources in `qm set` / `qm config` style:

```bash
sudo lab create riscv64 test --vmid 42 --size 24G --iso egg-riscv64.iso
sudo lab set 10 --name penguins-dev --cores 6 --memory 8G
lab config 10
```

### Step 2: Boot the VM from a live ISO and inspect its status
Start the VM with an `.iso` file (resolved from the current working directory or `/var/lib/vz/template/iso/`):

```bash
sudo lab start 10 --iso /home/eggs/egg-of_debian-trixie-colibri_amd64.iso
lab list
```

`lab list` displays `VMID`, `ARCH`, `NAME`, `STATUS`, `ACCEL` (`KVM` or `TCG`), `SSH` port, and `SPICE` port at a glance.

### Step 3: Connect via SPICE graphics or SSH
Without needing `sudo`, open the graphical SPICE console (which launches `remote-viewer` with `spice-vdagent` shared clipboard support and `eggs adapt` auto-resize compatibility) or open an SSH session to the deterministic port `127.0.0.1:(2200 + vmid)`:

```bash
lab connect 10
lab ssh 10 live
```

### Step 4: Hot-swap or eject the ISO live via QMP
Once you have installed the system onto the virtual disk with `sudo eggs sysinstall`, eject the virtual CD-ROM **without powering off the VM** and reboot to verify UEFI boot from the `qcow2` disk:

```bash
sudo lab eject 10
sudo lab reboot 10
```

Or hot-swap in a fresh build just produced by `eggs produce` on the fly:

```bash
sudo lab cdrom 10 /home/eggs/new-build.iso
```

### Step 5: Manage your lab from the HTTPS Web UI and stop VMs
With `labdaemon` and `labproxy` running (`sudo systemctl enable --now labdaemon.service labproxy.service` or `sudo lab web start`), open **`https://127.0.0.1:7006`** in your browser to inspect live telemetry, `.vv` consoles, context menus, and the `UPID` task log. When you finish testing, shut down the VM cleanly via ACPI over QMP:

```bash
sudo lab stop 10
```

---

## 🧹 6. Clean Uninstallation (`uninstall` and `--purge`)

The uninstallation procedure works identically whether invoked via `sudo lab uninstall` or through the installer with `sudo ./lab-setup-<arch> uninstall`:

- **Standard uninstallation (preserves VMs, `.qcow2` disks, and ISOs):** stops and disables the `labproxy` and `labdaemon` services (systemd or standalone) and removes `/usr/local/bin/{lab,labdaemon,labproxy}`, systemd units, shell completions, and `/usr/lib/penguins-lab/`, leaving `/var/lib/penguins-lab/` and your VMs untouched:
  ```bash
  sudo lab uninstall
  ```
- **Complete removal (`--purge`):** stops services and any running VMs, then also removes `/var/lib/penguins-lab/` and any user data in `~/.local/share/penguins-lab/` after interactive confirmation (or immediately with `--yes`):
  ```bash
  sudo lab uninstall --purge
  ```

> [!NOTE] Absolute protection of `/var/lib/vz/template/iso/`
> Even `uninstall --purge` **never** touches or traverses `/var/lib/vz/template/iso/`: the shared ISO image repository used by Proxmox VE and `eggs` is safeguarded by an explicit guard in code (`isProtectedISOPath`).
