---
title: "Eggs and Installer CLI Command Reference"
description: Complete command-line reference for eggs-setup, eggs, and wizard in the pure-Go static suite.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Eggs and Installer CLI Command Reference

This page documents the complete command-line surface of the universal **`eggs-setup`** installer and the **`eggs`** engine (for the interactive TUI dashboard see [`wizard`](./wizard.md); for declarative YAML provisioning see the [`chef` CLI reference](../chef/3-quickstart-and-cli.md)).

> [!TIP] Built-in Help and Shell Completions
> Every command and subcommand responds to `--help` (`-h`). Tab-completion scripts for **Bash**, **Zsh**, and **Fish** are installed automatically by `eggs-setup` (or manually via `sudo eggs completion --install`).

---

## 📦 0. Universal Static Installer (`eggs-setup`)

A single self-contained binary (`go:embed`) that atomically installs or removes `eggs`, `chef`, `wizard`, and shell completions on any Linux distribution (`glibc` and `musl`).

```bash
sudo ./eggs-setup-<version>-<arch> [options]
```

| Option | Description |
| :--- | :--- |
| *(no options)* | Installs `eggs`, `chef`, and `wizard` into `/usr/local/bin` (automatically selecting `/usr/bin` when `/usr/local/bin` is absent from the active `PATH`, e.g., `sudo`'s `secure_path`), cleans up any stale duplicates across `/usr/local/bin` and `/usr/bin`, and installs shell completions. |
| `--usr-bin` | Forces installation directly into `/usr/bin`. |
| `--prefix <dir>` | Installs the binaries into a custom target directory. |
| `--uninstall` | Cleanly removes `eggs`, `chef`, and `wizard` (from both `/usr/local/bin` and `/usr/bin`) along with all shell completion files. |
| `-v`, `--version` | Prints version, architecture (`linux/amd64`, `linux/arm64`, `linux/riscv64`), and embedded payload status. |

---

## 🧭 `eggs` Command Overview

| Command | `sudo` | Description |
| :--- | :---: | :--- |
| **`eggs detect`** | 🔴 No | Full host diagnostics: `PackageManager`, `InitramfsDriver`, `SELinux`, kernel/`zstd`, `BootParams`, live session state, network, and disks (alias: `status`). |
| **`eggs prerequisites`** | 🟡 Mixed | Checks host packages required for ISO builds and offers to install any missing ones (alias: `deps`). |
| **`eggs produce`** | 🟢 Yes* | Runs the 7-step live remastering pipeline under Eternit protection (*`--dry-run` does not require `sudo`). |
| **`eggs sysinstall`** | 🟢 Yes* | Installs the live system to disk via **Calamares** (GUI) or **Krill** (TUI / `--unattended`) (aliases: `install`, `krill`). |
| **`eggs config`** | 🟡 Mixed | 3-tab TUI or CLI (`--show`, `--json`, `--set`) for `/etc/penguins-eggs.d/custom.yaml` and `custom.exclude.list`. |
| **`eggs tools`** | 🟡 Mixed | System utilities: `clean`, `grub40`, `skel`. |
| **`eggs cleanup`** | 🟢 Yes | Safely unmounts (bottom-up via Eternit) all active mounts inside the working directory without deleting files. |
| **`eggs destroy`** | 🟢 Yes | Safely unmounts filesystems via Eternit and removes the working nest (`/home/eggs`). |
| **`eggs export`** | 🔴 No | Exports artifacts (`iso`, `pkg`, `log`) over SSH to remote storage (e.g., Proxmox VE). |
| **`eggs adapt`** | 🔴 No | Dynamically adapts guest display resolution (and resyncs `spice-vdagent`) inside virtual machines. |
| **`eggs mcp`** | 🟡 Mixed | Manages the built-in **Model Context Protocol** server for AI agents (`enable`, `disable`, `status`, `start`, `stop`). |
| **`eggs completion`** | 🟡 Mixed | Prints or installs (`--install`) shell completion scripts for `bash`, `zsh`, and `fish`. |
| **`eggs version`** | 🔴 No | Prints the `eggs` version. |

---

## 🔍 1. Diagnostics and Prerequisites (`detect`, `prerequisites`)

### `eggs detect [options] [rootDir]` (alias: `eggs status`)
Inspects the live host (`/`) or an alternate chroot/rootfs directory (including mock profiles under `testdata/roots/<distro>`), without requiring root privileges.
- `--root <dir>` (or positional `rootDir` argument): root directory to inspect (default `/`). The shorthand `eggs <rootDir>` is also supported.
- `--label <VOLID>`: simulates `BootParams` using a custom ISO9660 Volume ID.
- `--json`: emits the full diagnostic report as structured JSON (also consumed by `wizard` and MCP agents).

### `eggs prerequisites [options]` (alias: `eggs deps`)
Checks on-disk availability of every tool required by `eggs produce` (`mksquashfs`, `xorriso`, `mkfs.vfat`, `mtools`, `git`, `rsync`, live initramfs hooks, and BIOS/UEFI bootloader modules) and maps any missing items to the host distribution's exact native package names.
- `--dry-run`: lists missing packages without installing them (no `sudo` required).
- `-y`, `--yes` (with `sudo`): automatically installs missing packages without an interactive `[Y/n]` prompt.
- `--root <dir>`: performs a read-only inspection against an alternate rootfs.

---

## 🚀 2. Live ISO Production (`produce`)

### `sudo eggs produce [options]`
Builds a bootable hybrid live ISO image (BIOS + UEFI on `amd64`, native UEFI on `arm64` and `riscv64`) under automatic **Eternit** protection.

- **Production modes:**
  - *(default)*: **Standard** — sanitizes host human user accounts, scrubs logs and caches inside the OverlayFS upper layer, and creates a temporary live user (`live` / `evolution`) with CLI/GUI autologin.
  - `--clone`: **System Clone** — preserves real user accounts, passwords, and `/home` intact inside the SquashFS image.
  - `--crypted`: **Crypted Clone** — preserves users and `/home` while wrapping the live SquashFS inside an encrypted **LUKS2** volume (`live-boot` on Debian/Devuan; mutually exclusive with `--clone`, automatically enforces `--anonymous`). For non-interactive builds, reads the passphrase from the `EGGS_LUKS_PASSPHRASE` environment variable.
- **Compression and paths:**
  - `--compression <zstd|xz|gzip>`: SquashFS compression codec (default `zstd` level 3, automatically falling back to `xz` when the running kernel lacks `CONFIG_SQUASHFS_ZSTD`; the `-Xbcj x86` filter for `xz` is enabled on x86 hosts only).
  - `--work-dir <dir>`: temporary workspace and default output nest (default `/home/eggs`).
  - `-t`, `--target-dir <dir>`: optional external directory for `isodir` and the final `.iso` image.
  - `--output <file.iso>`: explicit output path for the generated `.iso` file.
  - `--prefix <prefix>`: custom ISO filename prefix (automatic default: `egg-of-<distro>-<codename>-<host>[-mode]-<arch>`).
  - `--label <VOLID>`: custom ISO9660 Volume ID (up to 32 characters).
- **Live user, automation, and lifecycle flags:**
  - `--user <name>` / `--password <pass>`: live user credentials in standard mode (default `live` / `evolution`).
  - `-y`, `--yes`: automatically installs missing prerequisites without prompting (and accepts default LUKS2 cryptographic parameters).
  - `--dry-run`: runs preflight and prerequisite checks without mounting filesystems or requiring `sudo`.
  - `--anonymous`: skips anonymous Census telemetry reporting.
  - `--keep-work`: retains the `isodir` staging tree after ISO assembly finishes.
  - `--tmpfs=false`: disables mounting `tmpfs` on `liveroot/tmp` during the build.

#### LUKS2 Cryptographic Parameters (`--crypted`)
In interactive mode, `--crypted` lets you accept the defaults or customize the LUKS2 profile:

| Parameter | Default | Notes |
| :--- | :--- | :--- |
| **Cipher** | `aes-xts-plain64` | Alternatives: `serpent-xts-plain64`, `twofish-xts-plain64` |
| **Key size** | `512 bit` | Alternative: `256 bit` |
| **Hash** | `sha256` | Alternative: `sha512` |
| **Sector size** | `512 bytes` | Native compatibility with loop devices during live boot |
| **PBKDF** | `argon2id` | Alternatives: `argon2i`, `pbkdf2` |

---

## 💿 3. Disk Installation (`sysinstall`)

### `sudo eggs sysinstall [auto|calamares|krill] [options]`
*(Direct aliases: `sudo eggs install`, `sudo eggs krill`)*

Installs the running live system onto a local disk:
- With no engine specified (`auto`), launches **Calamares** (dynamically generating Calamares 3.2/3.3 module configs and PNG branding assets at runtime under `/etc/penguins-eggs.d/installer.d`) whenever Calamares is installed and an active X11/Wayland graphical session is detected; otherwise, automatically falls back to the **Krill** TUI installer.
- Passing `calamares` or `krill` (or `--engine <auto|calamares|krill>`) explicitly forces the chosen installer engine.

**Key Krill options (interactive TUI and unattended mode):**
- `-u`, `--unattended`: automated non-interactive installation with Krill (**warning:** formats the target disk).
- `--device <dev>`: target block device (e.g., `/dev/vda`, `/dev/sda`, `/dev/nvme0n1`).
- `--fstype <ext4|btrfs|xfs|f2fs>`: root partition filesystem type.
- `--swap <none|small|suspend|file>`: swap configuration mode (default `none`).
- `--hostname <name>`: hostname for the installed system.
- `--user <name>`, `--password <pass>`, `--root-password <pass>`, `--autologin=false`: account setup in standard mode (automatically skipped on `--clone` and `--crypted` media, where cloned user accounts are preserved).
- `--no-poweroff`: suppresses automatic reboot/poweroff at the end of `--unattended`.
- `--no-countdown`: skips the initial 3-second safety countdown in `--unattended`.
- `--dry-run`: validates environment, engine selection, Calamares configuration, or Krill partitioning plan without touching disks or requiring `sudo`.
- `--anonymous`: disables Census telemetry for the `sysinstall` event.
- `--finalize [--target-root <dir>] [--initramfs <driver>]`: *Detect-first* post-extraction hook (also invoked by Calamares) that scrubs live-only artifacts, writes `fstab`, regenerates the native initramfs, installs the BIOS/UEFI bootloader, and arms SELinux relabeling.

---

## ⚙️ 4. Configuration, Maintenance, and Safety (`config`, `tools`, `cleanup`, `destroy`)

### `eggs config`
Manages `/etc/penguins-eggs.d/custom.yaml` and `/etc/penguins-eggs.d/custom.exclude.list`:
- `sudo eggs config`: opens the interactive **3-tab** TUI (`Settings`, `Excludes`, `Save`).
- `eggs config --show` / `eggs config --json`: prints the active configuration as human-readable text or JSON without opening the TUI or requiring `sudo`.
- `sudo eggs config --set key=value`: non-interactively updates one or more keys (`work_dir`, `target_dir`, `user`, `password`, `compression`, `level`, `iso_prefix`, `installer`, `ram_mode`, `anonymous`).

### `eggs tools`
- `sudo eggs tools clean [-v|--verbose]`: rotates logs, flushes package manager caches (`apt`, `pacman`, `dnf`, `zypper`, `apk`), and cleans temporary host leftovers.
- `eggs tools grub40 [-w|--write] <path/to/file.iso>`: generates a GRUB2 *loopback* menu entry to boot any ISO directly from a local disk. Without `-w`, prints the snippet to `stdout` (no `sudo` required); with `sudo eggs tools grub40 -w <iso>`, injects it into `/etc/grub.d/40_custom`.
- `sudo eggs tools skel [-u|--user <username>]`: syncs the specified user's desktop configuration (default: `SUDO_USER`) into `/etc/skel`.

### `sudo eggs cleanup` and `sudo eggs destroy`
- `sudo eggs cleanup [--work-dir /home/eggs] [workDir]`: runs **Eternit** decontamination, unmounting all active mounts beneath `workDir` bottom-up without deleting any files.
- `sudo eggs destroy [--work-dir /home/eggs] [workDir]`: runs Eternit decontamination and removes the temporary working directory.

---

## 🌐 5. Exporting, Virtual Machines, and AI Agents (`export`, `adapt`, `mcp`)

### `eggs export <iso|pkg|log>`
Transfers build artifacts over SSH to a remote server or Proxmox VE storage (run as your regular user so your SSH keys are used):
- `eggs export iso [--clean] [--host root@192.168.1.2] [--dest /var/lib/vz/template/iso/] [--prefix <prefix>]`: exports the latest produced ISO.
- `eggs export pkg [--all|-a] [--clean] [--host root@192.168.1.2] [--dest /eggs/] [--bin ./dist]`: exports the latest universal `eggs-setup` installer (or all compiled architectures with `--all`).
- `eggs export log [-u artisan] [-i 192.168.1.2] [-d /home/artisan]`: exports diagnostic logs.

### `eggs adapt`
Adjusts the guest window display resolution inside virtual machines (KVM/QEMU/SPICE) and automatically restarts `spice-vdagent` to realign mouse pointer tracking.

### `eggs mcp`
Manages the built-in JSON-RPC 2.0 **Model Context Protocol** server (see [MCP Server and Census Telemetry](./architecture/6.md)):
- `sudo eggs mcp enable`: writes `/etc/sudoers.d/penguins-eggs-mcp` and registers the MCP server—preserving comments and JSONC formatting—across detected AI clients (**Antigravity IDE & CLI, Claude Desktop, Cursor, Zed, Roo-Cline**).
- `sudo eggs mcp disable`: removes MCP entries from configured clients and deletes the sudoers rule.
- `eggs mcp status`: reports sudoers state, configured clients, and running server instances.
- `eggs mcp start` / `eggs mcp stop`: starts the JSON-RPC 2.0 server over `stdio` or stops running instances.
