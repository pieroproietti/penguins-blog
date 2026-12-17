---
title: "Riferimento dei comandi di Eggs e dell'installer"
description: Guida completa alla CLI di eggs-setup, eggs e wizard nella versione statica in Go puro.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Riferimento dei comandi di Eggs e dell'installer

Questa pagina raccoglie la superficie completa a riga di comando dell'installer universale **`eggs-setup`** e del motore **`eggs`** (per il cruscotto TUI vedi [`wizard`](./wizard.md); per il provisioning YAML vedi il [riferimento CLI di `chef`](../chef/3-quickstart-e-cli.md)).

> [!TIP] Guida in linea e completamento shell
> Ogni comando e sottocomando risponde a `--help` (`-h`). I completamenti automatici per **Bash**, **Zsh** e **Fish** vengono installati automaticamente da `eggs-setup` (oppure manualmente con `sudo eggs completion --install`).

---

## 📦 0. Installer statico universale (`eggs-setup`)

Un singolo binario auto-contenuto (`go:embed`) che installa o rimuove atomicamente `eggs`, `chef`, `wizard` e i completamenti shell su qualsiasi distribuzione Linux (`glibc` e `musl`).

```bash
sudo ./eggs-setup-<versione>-<arch> [opzioni]
```

| Opzione | Descrizione |
| :--- | :--- |
| *(nessuna opzione)* | Installa `eggs`, `chef` e `wizard` in `/usr/local/bin` (selezionando automaticamente `/usr/bin` se `/usr/local/bin` non è nel `PATH` corrente, es. `secure_path` di `sudo`), rimuove eventuali duplicati obsoleti tra `/usr/local/bin` e `/usr/bin` e installa i completamenti shell. |
| `--usr-bin` | Forza l'installazione direttamente in `/usr/bin`. |
| `--prefix <dir>` | Installa i binari in una directory personalizzata. |
| `--uninstall` | Rimuove in modo pulito `eggs`, `chef`, `wizard` (da `/usr/local/bin` e `/usr/bin`) e tutti i file di completamento shell. |
| `-v`, `--version` | Stampa versione, architettura (`linux/amd64`, `linux/arm64`, `linux/riscv64`) e stato del payload incorporato. |

---

## 🧭 Panoramica dei comandi di `eggs`

| Comando | `sudo` | Descrizione |
| :--- | :---: | :--- |
| **`eggs detect`** | 🔴 No | Diagnostica completa: `PackageManager`, `InitramfsDriver`, `SELinux`, kernel/`zstd`, `BootParams`, sessione live, rete e dischi (alias: `status`). |
| **`eggs prerequisites`** | 🟡 Misto | Verifica i pacchetti host richiesti per creare la ISO e offre di installare quelli mancanti (alias: `deps`). |
| **`eggs produce`** | 🟢 Sì* | Avvia la pipeline di rimasterizzazione a 7 passi sotto protezione Eternit (*`--dry-run` non richiede `sudo`). |
| **`eggs sysinstall`** | 🟢 Sì* | Installa il sistema live su disco tramite **Calamares** (GUI) o **Krill** (TUI / `--unattended`) (alias: `install`, `krill`). |
| **`eggs config`** | 🟡 Misto | TUI a 3 schede o CLI (`--show`, `--json`, `--set`) per `/etc/penguins-eggs.d/custom.yaml` e `custom.exclude.list`. |
| **`eggs tools`** | 🟡 Misto | Utilità di sistema: `clean`, `grub40`, `skel`. |
| **`eggs cleanup`** | 🟢 Sì | Smonta in sicurezza (bottom-up tramite Eternit) tutti i mount attivi nella directory di lavoro senza cancellare file. |
| **`eggs destroy`** | 🟢 Sì | Smonta in sicurezza i filesystem tramite Eternit e rimuove il nido di lavoro (`/home/eggs`). |
| **`eggs export`** | 🔴 No | Esporta artefatti (`iso`, `pkg`, `log`) via SSH verso uno storage remoto (es. Proxmox VE). |
| **`eggs adapt`** | 🔴 No | Adatta dinamicamente la risoluzione video ospite (e riallinea `spice-vdagent`) in macchina virtuale. |
| **`eggs mcp`** | 🟡 Misto | Gestisce il server **Model Context Protocol** integrato per gli agenti IA (`enable`, `disable`, `status`, `start`, `stop`). |
| **`eggs completion`** | 🟡 Misto | Stampa o installa (`--install`) gli script di completamento per `bash`, `zsh` e `fish`. |
| **`eggs version`** | 🔴 No | Stampa la versione di `eggs`. |

---

## 🔍 1. Diagnostica e prerequisiti (`detect`, `prerequisites`)

### `eggs detect [opzioni] [rootDir]` (alias: `eggs status`)
Ispeziona il sistema corrente (`/`) oppure una directory chroot/rootfs alternativa (inclusi i profili simulati in `testdata/roots/<distro>`), senza richiedere privilegi di root.
- `--root <dir>` (o argomento posizionale `rootDir`): radice da analizzare (default `/`). È supportata anche la forma breve `eggs <rootDir>`.
- `--label <VOLID>`: simula i `BootParams` con un Volume ID ISO9660 personalizzato.
- `--json`: restituisce l'intero rapporto diagnostico in formato JSON strutturato (usato anche da `wizard` e dagli agenti MCP).

### `eggs prerequisites [opzioni]` (alias: `eggs deps`)
Verifica su disco la presenza degli strumenti necessari a `eggs produce` (`mksquashfs`, `xorriso`, `mkfs.vfat`, `mtools`, `git`, `rsync`, hook live dell'initramfs e moduli bootloader BIOS/UEFI) e traduce eventuali assenze nei nomi esatti dei pacchetti nativi della distribuzione ospite.
- `--dry-run`: elenca i pacchetti mancanti senza installarli (nessun `sudo` richiesto).
- `-y`, `--yes` (con `sudo`): installa automaticamente i pacchetti mancanti senza chiedere conferma `[Y/n]`.
- `--root <dir>`: ispeziona in sola lettura una radice alternativa.

---

## 🚀 2. Produzione della ISO live (`produce`)

### `sudo eggs produce [opzioni]`
Costruisce un'immagine ISO live ibrida avviabile (BIOS + UEFI su `amd64`, UEFI nativo su `arm64` e `riscv64`) sotto la protezione automatica di **Eternit**.

- **Modalità di produzione:**
  - *(default)*: **Standard** — sanitizza gli account umani dell'host, pulisce i log/cache nello strato OverlayFS e crea l'utente live temporaneo (`live` / `evolution`) con autologin CLI/GUI.
  - `--clone`: **System Clone** — preserva integralmente gli account utente reali, le password e `/home` all'interno dello SquashFS.
  - `--crypted`: **Crypted Clone** — preserva utenti e `/home` avvolgendo lo SquashFS live in un contenitore cifrato **LUKS2** (`live-boot` su Debian/Devuan; mutuamente esclusivo con `--clone`, impone automaticamente `--anonymous`). Per build non interattive legge la passphrase dalla variabile d'ambiente `EGGS_LUKS_PASSPHRASE`.
- **Compressione e percorsi:**
  - `--compression <zstd|xz|gzip>`: algoritmo SquashFS (default `zstd` livello 3, con fallback automatico a `xz` se il kernel attivo è privo di `CONFIG_SQUASHFS_ZSTD`; il filtro `-Xbcj x86` per `xz` viene attivato solo su x86).
  - `--work-dir <dir>`: directory temporanea di lavoro e di output predefinita (default `/home/eggs`).
  - `-t`, `--target-dir <dir>`: directory esterna opzionale per `isodir` e il file `.iso` finale.
  - `--output <file.iso>`: percorso esplicito del file `.iso` generato.
  - `--prefix <prefisso>`: prefisso personalizzato del nome file ISO (default automatico `egg-of-<distro>-<codename>-<host>[-mode]-<arch>`).
  - `--label <VOLID>`: Volume ID ISO9660 personalizzato (max 32 caratteri).
- **Utente live, automazione e controllo:**
  - `--user <nome>` / `--password <pass>`: credenziali dell'utente live in modalità standard (default `live` / `evolution`).
  - `-y`, `--yes`: installa automaticamente eventuali prerequisiti mancanti senza prompt interattivo (e accetta i parametri crittografici LUKS2 predefiniti).
  - `--dry-run`: esegue preflight e verifica prerequisiti senza montare filesystem né richiedere `sudo`.
  - `--anonymous`: disattiva l'invio della telemetria anonima Census.
  - `--keep-work`: conserva la directory `isodir` dopo l'assemblaggio della ISO.
  - `--tmpfs=false`: disabilita il mount `tmpfs` su `liveroot/tmp` durante la build.

#### Parametri crittografici LUKS2 (`--crypted`)
In modalità interattiva, `--crypted` permette di confermare i valori predefiniti o personalizzare il profilo LUKS2:

| Parametro | Default | Note |
| :--- | :--- | :--- |
| **Cipher** | `aes-xts-plain64` | Alternative: `serpent-xts-plain64`, `twofish-xts-plain64` |
| **Key size** | `512 bit` | Alternativa: `256 bit` |
| **Hash** | `sha256` | Alternativa: `sha512` |
| **Sector size** | `512 byte` | Compatibilità nativa con i loop device durante il boot live |
| **PBKDF** | `argon2id` | Alternative: `argon2i`, `pbkdf2` |

---

## 💿 3. Installazione su disco (`sysinstall`)

### `sudo eggs sysinstall [auto|calamares|krill] [opzioni]`
*(Alias diretti: `sudo eggs install`, `sudo eggs krill`)*

Installa il sistema live sul disco locale:
- Senza argomenti (`auto`), avvia **Calamares** (generando dinamicamente a runtime moduli e branding PNG per Calamares 3.2/3.3 in `/etc/penguins-eggs.d/installer.d`) se Calamares è installato e c'è una sessione grafica X11/Wayland attiva; altrimenti passa automaticamente all'installer TUI **Krill**.
- Specificando `calamares` o `krill` (o `--engine <auto|calamares|krill>`) forza il motore scelto.

**Opzioni principali per Krill (TUI e modalità non presidiata):**
- `-u`, `--unattended`: installazione automatica non interattiva con Krill (**attenzione:** formatta il disco di destinazione).
- `--device <dev>`: disco target (es. `/dev/vda`, `/dev/sda`, `/dev/nvme0n1`).
- `--fstype <ext4|btrfs|xfs|f2fs>`: filesystem della partizione root.
- `--swap <none|small|suspend|file>`: modalità di swap (default `none`).
- `--hostname <nome>`: nome host del sistema installato.
- `--user <nome>`, `--password <pass>`, `--root-password <pass>`, `--autologin=false`: configurazione account in modalità standard (saltata automaticamente sui supporti `--clone` e `--crypted`, dove vengono preservati gli utenti clonati).
- `--no-poweroff`: non riavvia/spegne al termine di `--unattended`.
- `--no-countdown`: salta il conto alla rovescia iniziale di 3 secondi in `--unattended`.
- `--dry-run`: valida ambiente, motore, configurazione Calamares o piano Krill senza toccare i dischi e senza richiedere `sudo`.
- `--anonymous`: disattiva la telemetria Census per l'evento `sysinstall`.
- `--finalize [--target-root <dir>] [--initramfs <driver>]`: hook post-estrazione *Detect-first* (invocato anche da Calamares) che ripulisce gli artefatti live, genera `fstab`, rigenera l'initramfs nativo, installa il bootloader BIOS/UEFI e arma il ripristino SELinux.

---

## ⚙️ 4. Configurazione, manutenzione e sicurezza (`config`, `tools`, `cleanup`, `destroy`)

### `eggs config`
Gestisce `/etc/penguins-eggs.d/custom.yaml` e `/etc/penguins-eggs.d/custom.exclude.list`:
- `sudo eggs config`: apre la TUI interattiva a **3 schede** (`Settings`, `Excludes`, `Save`).
- `eggs config --show` / `eggs config --json`: visualizza la configurazione attiva in testo o JSON senza aprire la TUI e senza richiedere `sudo`.
- `sudo eggs config --set chiave=valore`: modifica non interattivamente una o più chiavi (`work_dir`, `target_dir`, `user`, `password`, `compression`, `level`, `iso_prefix`, `installer`, `ram_mode`, `anonymous`).

### `eggs tools`
- `sudo eggs tools clean [-v|--verbose]`: ruota i log, svuota le cache del gestore pacchetti (`apt`, `pacman`, `dnf`, `zypper`, `apk`) e rimuove i residui temporanei sull'host.
- `eggs tools grub40 [-w|--write] <percorso/file.iso>`: genera una voce di menu GRUB2 *loopback* per avviare qualsiasi ISO direttamente dal disco fisso. Senza `-w` stampa il blocco su `stdout` (senza `sudo`); con `sudo eggs tools grub40 -w <iso>` lo inietta in `/etc/grub.d/40_custom`.
- `sudo eggs tools skel [-u|--user <utente>]`: sincronizza la configurazione desktop dell'utente specificato (default: `SUDO_USER`) dentro `/etc/skel`.

### `sudo eggs cleanup` e `sudo eggs destroy`
- `sudo eggs cleanup [--work-dir /home/eggs] [workDir]`: esegue la decontaminazione **Eternit** smontando dal basso verso l'alto tutti i mount attivi sotto `workDir` senza eliminare alcun file.
- `sudo eggs destroy [--work-dir /home/eggs] [workDir]`: esegue la decontaminazione Eternit e rimuove la cartella di lavoro temporanea.

---

## 🌐 5. Esportazione, VM e agenti IA (`export`, `adapt`, `mcp`)

### `eggs export <iso|pkg|log>`
Trasferisce via SSH gli artefatti verso uno server remoto o storage Proxmox VE (da eseguire come normale utente per utilizzare le proprie chiavi SSH):
- `eggs export iso [--clean] [--host root@192.168.1.2] [--dest /var/lib/vz/template/iso/] [--prefix <prefisso>]`: esporta l'ultima ISO prodotta.
- `eggs export pkg [--all|-a] [--clean] [--host root@192.168.1.2] [--dest /eggs/] [--bin ./dist]`: esporta l'ultimo installer universale `eggs-setup` (o tutte le architetture compilate con `--all`).
- `eggs export log [-u artisan] [-i 192.168.1.2] [-d /home/artisan]`: esporta i log diagnostici.

### `eggs adapt`
Adatta la risoluzione video della finestra ospite nelle macchine virtuali (KVM/QEMU/SPICE) e riavvia automaticamente `spice-vdagent` per riallineare il puntatore del mouse.

### `eggs mcp`
Gestisce il server **Model Context Protocol** JSON-RPC 2.0 integrato (vedi [Server MCP e telemetria Census](./architecture/6.md)):
- `sudo eggs mcp enable`: crea `/etc/sudoers.d/penguins-eggs-mcp` e registra il server MCP preservando commenti e JSONC nei client IA rilevati (**Antigravity IDE & CLI, Claude Desktop, Cursor, Zed, Roo-Cline**).
- `sudo eggs mcp disable`: rimuove le voci MCP dai client e cancella la regola sudoers.
- `eggs mcp status`: mostra stato sudoers, client configurati ed eventuali processi attivi.
- `eggs mcp start` / `eggs mcp stop`: avvia il server JSON-RPC 2.0 su Stdio o arresta istanze in esecuzione.
