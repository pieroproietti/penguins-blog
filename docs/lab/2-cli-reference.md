---
sidebar_position: 3
title: Complete CLI Command Reference
description: Complete command-line reference for lab, lab set and lab config commands, @lab users and PVEAPIToken tokens, HTTPS remote control, lab web stack, and SSH tunneling.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Complete CLI Command Reference (`lab`)

The `lab` binary is a lightweight CLI client (the equivalent of `qm` and `pvesh` in Proxmox VE) that communicates with `labdaemon` over the local Unix socket `/var/lib/penguins-lab/run/labdaemon.sock` (automatically falling back to an in-process `api2` service if `labdaemon` is not running) or with a remote `labproxy` node over HTTPS using API tokens, streaming **`UPID`** task logs in real time. Any operation executed from the terminal is instantaneously reflected in the Web UI and vice versa.

```bash
lab <command> [arguments] [options]
sudo lab <command> [arguments] [options]
```

---

## 🎯 Flexible `<target>` Resolution

All commands operating on an existing virtual machine accept `<target>` in two equivalent forms:

1. **By `<vmid>` number** (`01–99`, with or without a leading zero):
   ```bash
   sudo lab start 10
   sudo lab stop 01
   ```
2. **By `<arch> <name>` pair** (automatically resolving architecture aliases `x86_64` → `amd64`, `aarch64` → `arm64`, `loongarch64` → `loong64`, `riscv` → `riscv64` as well):
   ```bash
   sudo lab start amd64 eggs
   sudo lab reboot loongarch64 test
   ```

---

## 🌐 Global Options and Environment Variables

Global options can be placed before or after any subcommand:

| CLI Option | Environment Variable | Description |
| :--- | :--- | :--- |
| `--home <path>` | `PENGUINS_LAB_HOME` | Overrides the root data directory (default: `/var/lib/penguins-lab`). Useful for isolated labs or testing. |
| `--lang <code>` | `PENGUINS_LAB_LANG` | Sets the CLI message language among the **13 built-in locales** (`de`, `en`, `es`, `fr`, `it`, `pl`, `pt`, `bg`, `ru`, `uk`, `ja`, `zh`, `fa`), with automatic fallback to `LC_ALL`, `LANG`, and `en`. |
| — | `PENGUINS_LAB_ISO_DIR` | Forces the lookup and storage directory for `.iso` images (default: `/var/lib/vz/template/iso/` or `<data_dir>/iso/`). |
| `--bind <host:port>` | `PENGUINS_LAB_BIND` | HTTPS listen address for `lab web` and `sudo lab web start` (default: `0.0.0.0:7006`; use `127.0.0.1:7006` for loopback only). |
| — | `PENGUINS_LAB_DAEMON_ADDR` | Loopback HTTP address of `labdaemon` (default: `127.0.0.1:7085`). |
| — | `PENGUINS_LAB_DAEMON_SOCK` | Local Unix socket path of `labdaemon` (default: `<data_dir>/run/labdaemon.sock`). |
| — | `PENGUINS_LAB_API_URL` | HTTPS URL of a remote `labproxy` node (e.g., `https://192.168.1.20:7006`). |
| — | `PENGUINS_LAB_API_TOKEN` | Stateless `<user>@<realm>!<tokenid>=<secret>` credential to control a remote node without `sudo` or SSH. |

---

## 🖥️ VM Creation, Configuration, and Lifecycle

### `create` (alias: `init`)
Creates a new virtual machine with configuration `<data_dir>/qemu-server/<vmid>.conf`, disk `disk.qcow2`, and UEFI variables `nvram.fd` in `<data_dir>/vms/<vmid>/`.

```bash
sudo lab create <arch> [name] [--vmid N] [--name NAME] [--size 16G] [--ram 4G] [--smp 4] [--iso FILE]
sudo lab create <vmid> [--arch ARCH] [--name NAME] [--size 16G] [--ram 4G] [--smp 4] [--iso FILE]
```

- **`<arch>`:** `amd64` (`x86_64`), `arm64` (`aarch64`), `loong64` (`loongarch64`), or `riscv64` (automatically inferred if a `<vmid>` within the `10–19`, `20–29`, `30–39`, or `40–49` ranges is passed directly).
- **`[name]` / `--name <name>`:** optional Proxmox VE-style VM name (letters, digits, `-`, `_`, `.`; max 64 characters, cannot end in `.iso`). If omitted, `lab` automatically assigns **`vm-<vmid>`** (e.g., `vm-10`).
- **`--vmid <01–99>`:** explicitly assigns the VMID. If omitted, the first free VMID in the architecture's range (`10–19` `amd64`, `20–29` `arm64`, `30–39` `loong64`, `40–49` `riscv64`) is allocated.
- **`-s`, `--size <size>`:** virtual size of the `qcow2` disk (default: `16G`; accepts e.g. `24G`, `32G`, `64G`, `512M`, `1T`).
- **`--ram`, `--memory <mem>`:** RAM allocated to the VM (default: `4G`; accepts integer MiB such as `4096` or `2048M`, `4G`, `8G`).
- **`--smp`, `--cores <N>`:** number of vCPU cores (default: `4`).
- **`--iso <file>`:** initial `.iso` image to attach to the `ide2` virtual CD-ROM drive (resolved relative to the current directory or ISO storage).

---

### `set` and `rename` (`qm set`-style VM configuration)
Updates a virtual machine's options in `<vmid>.conf`. Changes to **`--name`** and **`--iso` / `--ide2`** (*fast-plug*) are applied immediately **even while the VM is running**; hardware options require the VM to be stopped:

```bash
sudo lab set <vmid | arch name> [options]
sudo lab rename <vmid | arch name> <new-name>
```

- **`--name <name>`:** renames the VM (running or stopped; equivalent to the `sudo lab rename <target> <new-name>` shortcut).
- **`--delete <name|ide2>`:** resets an option to its default value (`--delete name` resets the name to `vm-<vmid>`; `--delete ide2` ejects the CD-ROM ISO).
- **`--cores`, `--smp <1–64>`:** changes the vCPU count (when the VM is stopped).
- **`--memory`, `--ram <size|MiB>`:** changes allocated RAM, e.g. `4096`, `4G`, `8G` (when the VM is stopped).
- **`-s`, `--size <size>`:** safely expands the `qcow2` disk via `qemu-img resize`, e.g. `32G` (refuses shrinking to protect the filesystem; requires the VM to be stopped).
- **`--iso`, `--cdrom`, `--ide2 <file|none>`:** mounts, replaces, or ejects the CD-ROM ISO image (hot-swapped via QMP if the VM is running).
- **`--boot <order=...>`:** sets the boot order (`order=ide2;scsi0` or `order=scsi0;ide2`).
- **`--ssh-port <1024–65535>`:** customizes the forwarded SSH port on `127.0.0.1` (default: `2200 + vmid`).

---

### `config` (`qm config`-style configuration inspection)
Prints the full contents of `/var/lib/penguins-lab/qemu-server/<vmid>.conf` to `stdout`:

```bash
lab config <vmid | arch name>
```

---

### `list` (alias: `status`)
Lists all configured VMs sorted by ascending VMID, querying QEMU process and QMP socket status in real time (does not require `sudo`):

```bash
lab list
```

Displayed columns: `VMID`, `ARCH`, `NAME`, `STATUS` (`running` / `stopped`), `ACCEL` (`KVM` / `TCG`), `SSH` (`2201–2299`), and `SPICE` (`5901–5999`).

---

### `start <target>` (alias: `up`)
Starts an existing virtual machine via a `qmstart` task in `labdaemon` (with QMP socket `run/<vmid>.qmp` and serial log `run/<vmid>.log`):

```bash
sudo lab start <vmid | arch name> [--iso FILE] [--ram 4G] [--smp 4] [--foreground | -d | --daemon]
```

- **`--iso <file>`** *(or trailing positional `<file.iso>` argument)*: boots the VM mounting the specified ISO image; if omitted, uses any ISO recorded in `<vmid>.conf`.
- **`--ram <mem>` / `--smp <N>`:** temporarily override RAM and vCPU count for the current boot session.
- **`--foreground`:** runs QEMU directly in the foreground of the current terminal instead of daemonizing it (useful for interactive debugging; `Ctrl+C` propagates a clean shutdown and cleans up files in `run/`).

---

### `stop <target>`
Stops one or more virtual machines following a progressive three-stage sequence (**ACPI** `system_powerdown` via QMP → `SIGTERM` → `SIGKILL`):

```bash
sudo lab stop <vmid | arch name> [-f|--force] [--timeout SECONDS]
sudo lab stop all [--force]
sudo lab stop --all [--force]
```

- **`-f`, `--force`:** skips waiting for QMP ACPI shutdown and terminates the QEMU process immediately (`SIGTERM` → `SIGKILL`).
- **`--timeout <seconds>`:** maximum wait time for a clean ACPI shutdown (default: `5` seconds).
- **`all` / `--all`:** sequentially stops all running VMs.

---

### `reboot <target>`
Performs a warm hardware reset (`qmreboot`) by sending `system_reset` over the running VM's QMP socket:

```bash
sudo lab reboot <vmid | arch name>
```

---

### `destroy <target>`
Permanently deletes (`qmdestroy`) `<vmid>.conf`, the `disk.qcow2` disk, the `nvram.fd` NVRAM store, and the serial log of a **stopped** VM (refuses deletion if the VM is still running):

```bash
sudo lab destroy <vmid | arch name> [-y|--yes]
```

- **`-y`, `--yes`:** skips the interactive `[y/N]` confirmation prompt.

---

## 💿 CD-ROM Management and Live ISO Hot-Swap (`cdrom`, `iso`, `eject`)

`penguins-lab` lets you mount, replace, or eject `.iso` images both while the **VM is powered off** and **live while the VM is running** via QMP (`blockdev-change-medium` and `eject` on the `cdrom0` device), keeping the `ide2` key in `<vmid>.conf` synchronized:

```bash
# Inserts or hot-swaps an ISO in the virtual CD-ROM drive (alias: sudo lab iso ...)
sudo lab cdrom <vmid | arch name> <file.iso>
sudo lab cdrom 10 --iso /home/eggs/egg-of_debian-colibri.iso

# Ejects the virtual CD-ROM medium (both live via QMP and when the VM is stopped)
sudo lab eject <vmid | arch name>
sudo lab cdrom 10 --eject
sudo lab cdrom 10 none
```

> [!TIP] Guest tray lock (`ErrQMPTrayLocked`)
> If the guest operating system has mounted and locked the virtual optical drive, changing the disc explicitly prompts you to unmount the volume inside the guest first, or you can run `sudo lab eject <target>` to force tray opening and medium removal on the `cdrom0` drive.

---

## 🔌 SPICE Graphical Connection and SSH Terminal (`connect`, `ssh`)

Connection commands operate over deterministic host loopback ports (`127.0.0.1`) and **do not require root privileges**:

```bash
# Opens the SPICE graphical console via remote-viewer (on-the-fly .vv descriptor)
lab connect <vmid | arch name>
lab connect spice 10

# Opens an SSH session to 127.0.0.1:(2200 + vmid)
# (default user: 'artisan', or the user passed as an argument, e.g. 'live')
lab connect ssh <vmid | arch name> [user]
lab ssh 10 live
```

---

## 🔐 `@lab` Users, API Tokens (`PVEAPIToken`), and Remote Control

In addition to Linux system accounts automatically verified under the **`@pam`** realm, `lab` lets you manage dedicated **`@lab`** users and Proxmox VE-compatible stateless API tokens:

```bash
# Manage built-in '@lab' realm users
sudo lab user add admin@lab --password 'changeme' --comment "Lab admin"
sudo lab user list
sudo lab user delete admin@lab

# Create, list, and revoke stateless API tokens (for '@pam' or '@lab' users)
sudo lab token create root@pam cli --comment "Automation token"
sudo lab token list
sudo lab token delete root@pam!cli
```

Upon creation, `lab token create` prints the full secret once (`Authorization: PVEAPIToken=root@pam!cli=<secret>`). By exporting `PENGUINS_LAB_API_URL` and `PENGUINS_LAB_API_TOKEN` on your local workstation, the `lab` command controls the remote node over HTTPS **without needing `sudo` or SSH sessions**:

```bash
export PENGUINS_LAB_API_URL="https://192.168.1.20:7006"
export PENGUINS_LAB_API_TOKEN="root@pam!cli=<secret>"

lab list
lab start 10
lab set 10 --name debian-colibri
```

---

## 🌐 Web UI Stack (`lab web`) and SSH Tunneling for Guest SPICE and SSH

On systems with **systemd**, `labdaemon` (`127.0.0.1:7085`) and `labproxy` (HTTPS `0.0.0.0:7006`) are managed by their respective `labdaemon.service` and `labproxy.service` units. On containers, WSL, or temporary systemd-less sessions, the `lab web` subcommand manages the entire stack:

```bash
# Starts labdaemon (root, 127.0.0.1:7085) + HTTPS labproxy (www-data, 0.0.0.0:7006) in the background
sudo lab web start

# Starts the stack restricting the HTTPS Web UI exclusively to loopback 127.0.0.1 as well
sudo lab web start --bind 127.0.0.1:7006

# Stops background labproxy and labdaemon processes
sudo lab web stop

# Runs labproxy in the foreground in the terminal (starting labdaemon in-process if not already active)
sudo lab web --bind 127.0.0.1:7006
```

### SSH Tunneling for Remote VM SPICE and SSH Ports
While `labproxy` exposes the authenticated and encrypted Web UI and REST APIs on `:7006`, individual VM **SSH (`127.0.0.1:2201–2299`)** and **SPICE (`127.0.0.1:5901–5999`)** listeners remain strictly bound to `127.0.0.1` on the hypervisor host. To connect via SPICE graphics or SSH to a remote VM (e.g., VM `10` → SSH `2210`, SPICE `5910`), open an SSH tunnel:

```bash
ssh -L 5910:127.0.0.1:5910 -L 2210:127.0.0.1:2210 <user>@<remote-host>
```

*(If you also bound `labproxy` to loopback on the remote server with `--bind 127.0.0.1:7006`, add `-L 7006:127.0.0.1:7006` to the same command and open `https://127.0.0.1:7006` in your local browser).*

---

## 🛠️ Diagnostics, Shell Completions, and Uninstallation

| Command | Description |
| :--- | :--- |
| `lab setup [arch...\|host\|all] [--check] [-y\|--yes] [--no-gui]` | Verifies `/dev/kvm`, the `kvm` group, and QEMU/UEFI packages (alias: `lab deps`). With `--check`, performs verification only without `sudo`; on Proxmox VE, automatically populates the isolated `/usr/lib/penguins-lab/runtime/` runtime. |
| `lab completion <bash\|zsh\|fish>` | Prints the completion script for the specified shell to `stdout` (e.g., `source <(lab completion bash)`). |
| `sudo lab completion --install` | Installs system-wide completions for Bash, Zsh, and Fish (already performed by `lab-setup`). |
| `sudo lab uninstall [--purge] [-y\|--yes] [--prefix <dir>] [--usr-bin] [--root <dir>]` | Stops `labproxy`/`labdaemon` and removes `{lab,labdaemon,labproxy}`, systemd units, completions, and `/usr/lib/penguins-lab/`. With `--purge`, also removes `/var/lib/penguins-lab/` (without ever touching `/var/lib/vz/template/iso/`). |
| `lab version` (`-v`, `--version`) | Prints the CalVer version of `penguins-lab (lab)`. |
| `lab help` (`-h`, `--help`) | Displays the localized summary of commands, environment variables, and FHS paths. |
