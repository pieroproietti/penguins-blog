---
sidebar_position: 4
title: Multi-Arch Architecture, Web UI, REST API, and QMP
description: Privilege-separated labdaemon and labproxy architecture, Ed25519 @pam/@lab and PVEAPIToken authentication, multi-node routing, 4-architecture UEFI matrix, 9-field UPID tasks, 0600 QMP, and /api2/json API.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Multi-Arch Architecture, Web UI, REST API, and QMP

`penguins-lab` replicates in **pure Go (`CGO_ENABLED=0`)** the privilege-separated architecture of Proxmox VE (`pvedaemon` + `pveproxy` + `qm`/`pvesh`), eliminating any dependency on Perl, Node.js/npm, or external databases while keeping the entire codebase verified by unit and integration tests:

- **`cmd/labdaemon` (`internal/daemon`, `internal/api2`, `internal/tasks`, `internal/auth`)**: privileged (`root`) daemon listening exclusively on loopback at **`127.0.0.1:7085`** and on the Unix socket **`/var/lib/penguins-lab/run/labdaemon.sock`** (`0600`, with peer-UID authentication via kernel `SO_PEERCRED`). It governs QEMU/KVM/TCG execution, `0600` QMP sockets, `<vmid>.conf` files, `qcow2` disks, `@pam` (`/etc/shadow`) and `@lab` user verification, Ed25519 ticket signing, and asynchronous **`UPID`** workers.
- **`cmd/labproxy` (`internal/proxy`, `internal/tlscert`, `internal/webui`)**: unprivileged HTTPS reverse proxy and Web UI server running as **`www-data`** on **`0.0.0.0:7006`** (overridable via `--bind 127.0.0.1:7006` or `PENGUINS_LAB_BIND`), equipped with an auto-generated ECDSA P-256 TLS certificate (`ssl/labproxy-ssl.{pem,key}`), embedded static assets (`//go:embed`), cryptographic verification of `LABAuthCookie` + `CSRFPreventionToken` and `PVEAPIToken`, local forwarding to `labdaemon`, and transparent multi-node routing (`nodes.json`).
- **`cmd/lab` and `cmd/lab-setup` (`internal/cli`, `internal/apiclient`, `internal/setup`, `internal/install`)**: lightweight CLI client (local over `labdaemon.sock` or remote over HTTPS) and static FHS installer with automatic Proxmox VE host guard.
- **`internal/config`, `internal/vm`, and `internal/i18n`**: deterministic VMID allocation (`01–99`), `<vmid>.conf` parser/serializer, native **QMP** client over Unix sockets, and built-in translation catalogs across **13 languages**.

```text
Browser HTTPS (:7006, LABAuthCookie + CSRF) ──┐
Remote lab CLI (PVEAPIToken) ─────────────────┼──► labproxy (www-data, TLS ECDSA P-256, Web UI)
                                              │      ├──► HTTP 127.0.0.1:7085 ──► labdaemon (root)
                                              │      └──► HTTPS /api2/json/nodes/<peer>/... (nodes.json, SHA-256 pin)
Local sudo lab CLI ───────────────────────────┴──► unix:///var/lib/penguins-lab/run/labdaemon.sock (0600, SO_PEERCRED)
                                                          │
                                                          ▼
                                                   labdaemon (root: API2 · Auth · UPID Tasks · QMP 0600)
                                                          │
                                                          ▼
                                                   VM 01–99 (amd64, arm64, loong64, riscv64 — KVM / TCG)
                                                   SSH 127.0.0.1:(2200+vmid) · SPICE 127.0.0.1:(5900+vmid)
```

---

## 🧭 1. Four-Architecture Matrix and Proxmox VE Symmetry

To coexist on the same host alongside Proxmox VE without any ID, cookie, or TCP port collisions, `penguins-lab` reserves the **`01–99`** VMID range for itself (formatted as two digits `%02d`, leaving `100+` to Proxmox VE), partitioned by architecture, and deterministically computes each VM's local endpoints:

- **Host SSH port (SLIRP):** `127.0.0.1:(2200 + vmid)` (`2201–2299`) → forwarded to guest port `22`.
- **SPICE graphics port:** `127.0.0.1:(5900 + vmid)` (`5901–5999`).
- **QMP control socket:** `/var/lib/penguins-lab/run/<vmid>.qmp` (`0600` permissions).

| Architecture (and alias) | VMID Range | QEMU Binary | Machine (`TCG` / `KVM`) | CPU (`TCG` / `KVM`) | UEFI / Boot Firmware |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`amd64`** (`x86_64`) | **`10–19`** | `qemu-system-x86_64` | `q35` | `max` / `host` | EDK2 **OVMF** (`OVMF_CODE_4M.fd` + `OVMF_VARS_4M.fd`) |
| **`arm64`** (`aarch64`) | **`20–29`** | `qemu-system-aarch64` | `virt` / `virt,gic-version=max` | `cortex-a72` / `host` | EDK2 **AAVMF** (`AAVMF_CODE.no-secboot.fd` + `AAVMF_VARS.fd`) |
| **`loong64`** (`loongarch64`) | **`30–39`** | `qemu-system-loongarch64` | `virt` | `la464` / `host` | EDK2 **LoongArch64 UEFI** (`QEMU_EFI.fd` + `QEMU_VARS.fd`) |
| **`riscv64`** (`riscv`) | **`40–49`** | `qemu-system-riscv64` | `virt,acpi=off` | `rv64` / `host` | **OpenSBI** (`fw_dynamic.bin`) + EDK2 **RISC-V UEFI** (`RISCV_VIRT_CODE.fd` + `RISCV_VIRT_VARS.fd`) |

*(IDs `01–09` and `50–99` remain explicitly usable via `--vmid` or for additional custom architecture profiles under `archs/`).*

### Automatic `KVM` vs `TCG` Selection
For every VM, `internal/vm` compares the host architecture (`runtime.GOARCH`) against the profile's `host_arch` and checks whether `/dev/kvm` can be opened `O_RDWR`:
- if the architecture matches and `/dev/kvm` is accessible, it automatically enables **`-enable-kvm`** with CPU `host` (and `gic-version=max` on `arm64`);
- otherwise (for instance, testing a `riscv64`, `arm64`, or `loong64` ISO on an `amd64` workstation), it transparently launches **TCG** software emulation using the architecture's reference CPU.

---

## 📄 2. `<vmid>.conf` Configuration Format

Each virtual machine is described by a single human-readable text file in `/var/lib/penguins-lab/qemu-server/<vmid>.conf` (inspectable via `lab config <vmid>` and editable via `sudo lab set <vmid>`), serialized with alphabetically sorted keys for clean diffs and `key: value` syntax aligned with Proxmox VE's `/etc/pve/local/qemu-server/<vmid>.conf`:

```ini
arch: amd64
bios: ovmf
boot: order=ide2;scsi0
cores: 4
cpu: host
ide2: iso/egg-of_debian-trixie-colibri_amd64.iso,media=cdrom
memory: 4096
name: eggs
net0: virtio,mode=user
ostype: l26
scsi0: vms/10/disk.qcow2,size=16G
scsihw: virtio-scsi-pci
sockets: 1
vga: std
```

- **Proxmox VE-style VM names:** if no name is specified at creation time, `lab` automatically assigns `name: vm-<vmid>` (e.g., `vm-10`), which can be modified or reset—even while the VM is running—via `sudo lab set 10 --name ...` or `sudo lab set 10 --delete name`.
- **Dedicated persistent UEFI variables:** upon VM creation, the `*_VARS*.fd` template is copied into `vms/<vmid>/nvram.fd` and attached as a second writable `pflash` unit (`unit=1`), so EFI boot entries written by `eggs sysinstall` persist across reboots just as on bare metal.
- **Safe `qcow2` disk expansion:** when increasing disk capacity (while the VM is stopped, via `sudo lab set <vmid> --size 32G` or from the *Hardware* tab), `labdaemon` resizes `disk.qcow2` through `qemu-img resize` and rejects any shrink request (`shrink`) to prevent filesystem corruption.
- **Native integration with `spice-vdagent` and `eggs adapt`:** `BuildQemuArgs` always attaches a `bochs-display` (or `virtio-gpu-pci`, default `1280x720`) display adapter, `qemu-xhci` USB controller (`usb-kbd`, `usb-tablet`), `virtio-rng-pci`, and the `com.redhat.spice.0` (`vdagent`) serial channel, enabling clipboard sharing and dynamic screen resizing with `eggs adapt`.

---

## 🔒 3. Security, Authentication, `UPID` Tasks, Multi-Node Routing, and QMP

1. **Privilege separation and secret isolation (`priv/` and `ssl/`):**
   - `labdaemon` (`root`) stores Ed25519 private keys, `@lab` users, and API token hashes in `/var/lib/penguins-lab/priv/` (`0700`), exposing to `labproxy` (`www-data`) only the verification public keys and TLS certificate in `/var/lib/penguins-lab/ssl/` (`0750`, `root:www-data`).
   - `labproxy` independently validates Ed25519 tickets and `CSRFPreventionToken` (on state-mutating `POST`/`PUT`/`DELETE` requests) before forwarding any call to `127.0.0.1:7085`.
2. **Cookie coexistence with Proxmox VE (`LABAuthCookie` vs `PVEAuthCookie`) and `PVEAPIToken`:**
   - Browser cookies are not isolated by TCP port: to prevent a Proxmox VE session on `:8006` and a Penguins Lab session on `:7006` on the same host from overwriting each other, `labproxy` issues **`LABAuthCookie`** while continuing to accept `PVEAuthCookie` as a fallback for Proxmox-compatible API/CLI clients, alongside the stateless `Authorization: PVEAPIToken=<user>@<realm>!<tokenid>=<secret>` header.
3. **Multi-node routing (`nodes.json`):**
   - `labproxy` can transparently forward `/api2/json/nodes/<peer>/...` requests to peer Penguins Lab hosts listed in `/var/lib/penguins-lab/nodes.json`, enforcing `PVEDisableProxy` loop prevention and SHA-256 TLS certificate pinning (`fingerprint`) for the remote node:
     ```json
     [
       {
         "node": "lab-arm64",
         "address": "192.168.1.21:7006",
         "fingerprint": "AA:BB:CC:..."
       }
     ]
     ```
4. **Loopback-only VM ports and native QMP protocol (`0600`):**
   - SLIRP SSH forwards (`127.0.0.1:2201–2299`) and SPICE graphics servers (`127.0.0.1:5901–5999`) bind exclusively to `127.0.0.1` with `-display none`; QEMU processes are spawned under `umask 0077` inside `run/` (`0700`) with **`0600`** permissions on `run/<vmid>.qmp` and `run/<vmid>.log`.
   - In `internal/vm/qmp.go`, `labdaemon` speaks JSON directly over the QMP socket for `cdrom0` drive hot-swapping (`blockdev-change-medium` and `eject`), live telemetry (`query-status`, `query-block`), and `system_powerdown` / `system_reset` commands.
5. **9-field asynchronous `UPID` task engine (`internal/tasks/`):**
   - All lifecycle operations (`qmcreate`, `qmstart`, `qmstop`, `qmshutdown`, `qmreboot`, `qmconfig`, `qmdestroy`) emit an identifier compliant with Proxmox VE's 9-field standard:
     `UPID:<node>:<pid_hex8>:<pstart_hex8_9>:<starttime_hex8>:<type>:<id>:<user>:`
   - Full logs for every worker are persisted in sharded directories `/var/lib/penguins-lab/tasks/<0-F>/<UPID>` ending with final status `TASK OK` or `TASK ERROR: ...`, enabling live streaming from both the CLI and the Web UI's *Task Viewer* modal.

---

## 🖥️ 4. Embedded HTTPS Web UI (13 Languages) and `/api2/` REST API

The HTTPS Web UI served on `:7006` faithfully mirrors Proxmox VE's ergonomics:

- **`@pam`/`@lab` login, top bar, and 13 languages:** authentication dialog with realm selector (*Linux PAM* or *Penguins Lab*) and language picker, dynamic `<hostname>: lab` title, authenticated user badge (`root@pam`), quick **Create VM** button, **Logout**, and instant switching across **13 languages** (`Deutsch`, `English`, `Español`, `Français`, `Italiano`, `Polski`, `Português`, `Български`, `Русский`, `Українська`, `日本語`, `中文`, and `فارسی` with automatic **RTL** layout).
- ***Server View* tree and right-click context menus:** host node or VM (`01–99`) selection, inline VM renaming, and full right-click context menus for both individual VMs (*Start*, *Shutdown*, *Stop*, *Reboot*, *Console*, *Rename*, *Delete*) and the host node (*Create VM*, *Bulk Start*, *Bulk Shutdown*).
- **Contextual tabs for node and VMs:**
  1. **Summary:** live graphical indicators for power state, accelerator (`KVM`/`TCG`), uptime, CPU, memory, and `qcow2` disk usage, one-click copyable SSH command, and direct SPICE console launcher (`.vv`).
  2. **Console/Log:** serial console output viewer (`run/<vmid>.log`), essential for diagnosing early-boot, initramfs, and kernel issues on `arm64`, `loong64`, and `riscv64`.
  3. **Hardware:** **live** CD-ROM ISO mounting, swapping, and ejection over QMP (even while the VM is running), plus offline reconfiguration of vCPUs (`1–64`), RAM, and `qcow2` disk expansion.
  4. **Options:** editing VM name (including hot-renaming), boot order (`ide2;scsi0` / `scsi0;ide2`), and forwarded SSH port.
  5. **ISO Storage** *(on the host node)* and **Task History:** inventory of available `.iso` images with detected architecture hint (`arch_hint`) and full task history for the node or selected VM.
- **Resizable bottom *Tasks* panel (`UPID`):** collapsible and drag-resizable bottom drawer; **double-clicking** any `UPID` row opens the live task log viewer.

### REST API Endpoint Summary (`/api2/json/...` and `/api2/spiceconfig/...`)

All JSON responses follow the standard Proxmox VE envelope (`{"data": ...}`):

| Method & Path | Description |
| :--- | :--- |
| `GET /api2/json/version` | CalVer version and release identifier of `penguins-lab`. |
| `GET /api2/json/i18n` and `GET /api2/json/i18n/{lang}` | Localized UI string catalog (public endpoint, falls back to `en`). |
| `GET /api2/json/access/domains` | List of supported authentication realms (`pam` and `lab`, public endpoint). |
| `POST /api2/json/access/ticket` | Authenticates a `@pam` or `@lab` user (or renews a valid ticket), returning `ticket` (`LABAuthCookie`) and `CSRFPreventionToken`. |
| `GET\|POST /api2/json/access/users` and `DELETE .../users/{userid}` | Lists, creates/updates, and deletes `@lab` realm users. |
| `GET /api2/json/access/users/{userid}/token` | Lists API tokens associated with `{userid}`. |
| `POST\|DELETE /api2/json/access/users/{userid}/token/{tokenid}` | Creates (returning the `PVEAPIToken` secret once) or revokes an API token. |
| `GET /api2/json/nodes` | Lists the local node (with live CPU/RAM/uptime metrics) and any peer nodes registered in `nodes.json`. |
| `GET /api2/json/nodes/{node}/status` | Full host node telemetry, `/dev/kvm` state, and 4-architecture matrix with runtime (`local`/`system`) and next free VMID. |
| `GET /api2/json/nodes/{node}/qemu` | Lists all VMs (`01–99`) on the node with live metrics (`status`, `uptime`, `cpu`, `mem`, `maxmem`, `disk`, `maxdisk`, `qmp_status`, `iso`). |
| `POST /api2/json/nodes/{node}/qemu` | Launches an asynchronous `qmcreate` task to create a new VM (with optional immediate start) and returns its `UPID`. |
| `GET /api2/json/nodes/{node}/qemu/{vmid}/status/current` | Current state and live telemetry of a single VM. |
| `GET /api2/json/nodes/{node}/qemu/{vmid}/config` | Complete VM configuration and raw contents of `<vmid>.conf` (`raw`). |
| `PUT\|POST /api2/json/nodes/{node}/qemu/{vmid}/config` | Updates `<vmid>.conf` (synchronous `PUT`, asynchronous `POST` returning `UPID`), including `name`, `--delete`, hardware resources, and live `ide2`/`iso` hot-swap via QMP. |
| `POST /api2/json/nodes/{node}/qemu/{vmid}/status/{start,stop,shutdown,reboot}` | Executes VM lifecycle actions as asynchronous workers (`qmstart`, `qmstop`, `qmshutdown`, `qmreboot`), returning the `UPID`. |
| `DELETE /api2/json/nodes/{node}/qemu/{vmid}` | Deletes a stopped VM via an asynchronous `qmdestroy` worker, returning the `UPID`. |
| `POST /api2/json/nodes/{node}/qemu/{vmid}/spiceproxy` *(and `GET\|POST /api2/spiceconfig/...`)* | Generates parameters or directly downloads the `.vv` file (`application/x-virt-viewer`) for the SPICE graphical console. |
| `GET /api2/json/nodes/{node}/qemu/{vmid}/serial-log` | Returns the contents of the serial console log `run/<vmid>.log`. |
| `GET /api2/json/nodes/{node}/storage` and `.../storage/{storage}/content` | Lists configured storages (`iso`, `vms`) and `.iso` / `.qcow2` volumes with size and `arch_hint`. |
| `GET /api2/json/nodes/{node}/tasks` | History of `UPID` tasks on the node (running and completed). |
| `GET /api2/json/nodes/{node}/tasks/{upid}/{status,log}` and `DELETE .../{upid}` | Real-time status, paginated log lines, and cancellation request for a specific `UPID` worker. |
