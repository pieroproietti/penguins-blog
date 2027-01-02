---
title: "Quickstart: From Installed System to Live ISO in 5 Steps"
---

import Translations from '@site/src/components/Translations';

<Translations />

# Quickstart: From Installed System to Live ISO in 5 Steps

This walkthrough takes you from a freshly installed Linux machine to producing and booting your first hybrid live ISO (BIOS + UEFI), without configuring third-party repositories or compiling external dependencies.

---

## 1. Universal Installation with `eggs-setup`

There is no need to hunt down `.deb`, `.rpm`, or AUR packages for your specific derivative. Grab the universal static installer for your CPU architecture (`amd64`, `arm64`, or `riscv64`) from the [Downloads page](/download), [GitHub Releases](https://github.com/pieroproietti/penguins-eggs/releases/latest), or the [penguins-eggs.net basket](https://penguins-eggs.net/basket/packages/), make it executable, and run it with `sudo`:

```bash
chmod +x eggs-setup-*-amd64
sudo ./eggs-setup-*-amd64
```

`eggs-setup` atomically installs the three static binaries **`eggs`**, **`chef`**, and **`wizard`** into `/usr/local/bin` (automatically falling back to `/usr/bin` whenever `/usr/local/bin` is omitted from `sudo`'s `secure_path`, as on Fedora, RHEL, or stock Debian) and sets up shell completions for `bash`, `zsh`, and `fish`.

> [!TIP] Zero Manual SELinux Tweaks Required
> On Fedora, RHEL, Rocky, AlmaLinux, and openSUSE you do **not** need to disable SELinux or switch it to *permissive* mode manually: `eggs` handles SELinux automatically both on the live ISO (`selinux=0`) and on the installed system's first boot via automatic filesystem relabeling.

---

## 2. Inspecting the System and Prerequisites

Check at any time (no `sudo` needed) how `eggs` detects your distribution, package manager, initramfs driver, kernel SquashFS `zstd` support, and SELinux state:

```bash
eggs detect
```

Verify the host tools required to build an ISO (`squashfs-tools`, `xorriso`, `dosfstools`, `mtools`, `git`, `rsync`, live initramfs hooks, and BIOS/UEFI bootloaders):

```bash
eggs prerequisites
```

*(If any tools are missing, `eggs prerequisites -y`—or running `sudo eggs produce` directly—maps them to your distribution's native package names and offers to install them).*

---

## 3. Optional Cleanup and Desktop Preparation (`eggs tools`)

Before generating your image, you can flush package manager caches and temporary logs to keep the resulting ISO lean:

```bash
sudo eggs tools clean
```

*(Optional: if you customized your user's theme or desktop layout and want the ISO's `live` user to inherit that exact setup via `/etc/skel`, run `sudo eggs tools skel`).*

---

## 4. Producing the Live ISO (`eggs produce` or `wizard`)

If you are new to `eggs`, launch the interactive terminal dashboard (which previews the generated CLI command in real time):

```bash
wizard
```

or run `eggs produce` directly from the command line:

- **Non-destructive preflight check (no `sudo` required):**
  ```bash
  eggs produce --dry-run
  ```
- **Standard live ISO (generalized system ready for sharing or installation):**
  ```bash
  sudo eggs produce
  ```
- **System clone (preserves your real user accounts, passwords, and `/home`):**
  ```bash
  sudo eggs produce --clone
  ```
- **LUKS2-encrypted clone (preserves users and `/home` inside an encrypted container on Debian/Devuan `live-boot` systems):**
  ```bash
  sudo eggs produce --crypted
  ```

Once the 7-step pipeline finishes (guarded every step of the way by the **Eternit** unmount safety net), your `.iso` image will be waiting in **`/home/eggs`**.

> [!NOTE] Default Live Session Credentials (Standard Mode)
> - **User:** `live` — **Password:** `evolution`
> - **Root:** `root` — **Password:** `evolution` *(synced only if root login was already enabled on the host)*

---

## 5. Testing from GRUB and Installing to Disk (`eggs sysinstall`)

Once your ISO is ready, you can:

1. **Boot it straight from your local drive without a USB stick** by adding a GRUB *loopback* menu entry:
   ```bash
   sudo eggs tools grub40 --write /home/eggs/*.iso
   ```
   *(Then refresh your GRUB configuration with `sudo update-grub` or `sudo grub-mkconfig -o /boot/grub/grub.cfg`).*
2. **Flash it to a USB drive or boot it inside a virtual machine**, then install the live system onto the target disk with a single command:
   ```bash
   sudo eggs sysinstall
   ```
   If **Calamares** is installed inside a graphical session, `eggs sysinstall` generates its modules and branding on the fly and launches the GUI installer; otherwise (or on headless servers and `naked` systems), it automatically launches the **Krill** TUI installer.
