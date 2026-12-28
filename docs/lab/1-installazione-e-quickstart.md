---
sidebar_position: 2
title: Installazione, layout FHS e guida rapida
description: Installazione tramite l'installer statico lab-setup, layout FHS, prerequisiti host, guardia automatica per Proxmox VE, guida rapida e disinstallazione pulita.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Installazione, layout FHS e guida rapida

In perfetta continuità con la filosofia distributiva di `penguins-eggs`, `penguins-lab` utilizza tag CalVer UTC con timestamp (`vYYYY-MM-DD-HHMM`, es. `v2026-12-28-0745`) iniettati nel binario tramite `-ldflags` e viene distribuito sotto forma di **installer statico auto-contenuto** (**`lab-setup-<version>-<arch>`**) per `amd64`, `arm64`, `riscv64` e `loong64`, affiancato da archivi tarball e manifest `SHA256SUMS`.

---

## 📦 1. Installazione tramite `lab-setup-<arch>`

Scarica l'installer statico corrispondente all'architettura del tuo host da [GitHub Releases](https://github.com/pieroproietti/penguins-lab/releases/latest), rendilo eseguibile e avvialo con `sudo`:

```bash
chmod +x lab-setup-*-amd64

# Installazione FHS interattiva + verifica dei prerequisiti QEMU/UEFI sull'host
sudo ./lab-setup-*-amd64

# Installazione non interattiva con installazione automatica dei pacchetti host mancanti
sudo ./lab-setup-*-amd64 -y

# Solo installazione di lab e delle directory FHS senza eseguire lab setup
sudo ./lab-setup-*-amd64 --no-prerequisites
```

Durante l'esecuzione, `lab-setup` compie in modo atomico le seguenti operazioni:

1. **Binario e completamenti shell:** installa `/usr/local/bin/lab` (ripiegando automaticamente su `/usr/bin/lab` se `/usr/local/bin` non è scrivibile e rimuovendo eventuali duplicati obsoleti tra i due prefissi) e registra i completamenti automatici per **Bash**, **Zsh** e **Fish**.
2. **Profili statici e runtime:** estrae le definizioni YAML delle architetture in `/usr/lib/penguins-lab/archs/` (ed eventuale runtime incorporato in `/usr/lib/penguins-lab/runtime/`).
3. **Stato mutabile e permessi utente:** prepara `/var/lib/penguins-lab/{qemu-server,vms,run}` assegnandone la proprietà all'utente reale che ha invocato `sudo` / `doas` / `pkexec` (o al gruppo `kvm` in assenza di utente invocante), con permessi ristretti `0700` sulla directory `run/`.
4. **Rilevamento storage ISO:** verifica la presenza della directory standard `/var/lib/vz/template/iso/`; se assente sull'host, crea automaticamente la directory di fallback `/var/lib/penguins-lab/iso/`.

### Opzioni principali di `lab-setup`

| Opzione | Descrizione |
| :--- | :--- |
| `-y`, `--yes` | Conferma automaticamente i prompt interattivi (inclusa l'installazione dei prerequisiti o `--purge`). |
| `--no-prerequisites` | Salta l'esecuzione automatica di `lab setup` al termine dell'installazione. |
| `--prefix <dir>` | Specifica una directory personalizzata per il binario `lab` (predefinita: `/usr/local/bin`). |
| `--usr-bin` | Forza l'installazione del binario direttamente in `/usr/bin/lab`. |
| `--root <dir>` | Installa o disinstalla l'albero FHS all'interno di una root alternativa (es. packaging o chroot). |
| `uninstall [--purge]` | Esegue la disinstallazione (identica a `sudo lab uninstall [--purge]`). |
| `completion [bash\|zsh\|fish]` | Stampa o installa gli script di completamento per `lab-setup`. |
| `-v`, `--version` | Mostra versione, architettura e stato del payload incorporato. |

### Compilazione da codice sorgente

Per compilare `lab` e `lab-setup` direttamente dal repository [`penguins-lab`](https://github.com/pieroproietti/penguins-lab) è sufficiente Go (`CGO_ENABLED=0`, nessuna dipendenza da Node.js o librerie C):

```bash
make build              # compila ./lab per l'architettura corrente
make build-all          # cross-compila lab-amd64, lab-arm64, lab-riscv64, lab-loong64
make setup              # genera l'installer statico ./lab-setup-<host_arch>
make setup-all          # genera gli installer statici per tutte e 4 le architetture
make test               # esegue l'intera suite di unit test (go test -count=1 ./...)
make release            # impacchetta tarball, installer lab-setup-<version>-<arch> e SHA256SUMS in dist/
```

---

## 🛡️ 2. Prerequisiti QEMU/UEFI e guardia per Proxmox VE (`lab setup`)

Il comando `lab setup` (alias `lab deps`) ispeziona i pacchetti QEMU/UEFI richiesti per l'architettura nativa o per tutte le architetture cross-emulate (`amd64`, `arm64`, `loong64`, `riscv64`), l'accesso in lettura/scrittura a `/dev/kvm` e l'appartenenza dell'utente al gruppo `kvm`:

```bash
# Diagnostica non distruttiva (non richiede root)
lab setup --check
lab setup all --check

# Configurazione e installazione dei prerequisiti per l'host corrente o per tutte le architetture
sudo lab setup -y
sudo lab setup all -y
```

### Pacchetti verificati su Debian e derivate

- **Base comune:** `qemu-utils` (`qemu-img`), `qemu-system-data`, `qemu-system-modules-spice` (grafica SPICE e canale clipboard `vdagent`), `openssh-client` e `virt-viewer` (`remote-viewer`, escludibile su server headless con `--no-gui`).
- **Per architettura:**
  - `amd64`: `qemu-system-x86`, `ovmf`
  - `arm64`: `qemu-system-arm`, `qemu-efi-aarch64`
  - `loong64`: `qemu-system-misc`, `qemu-efi-loongarch64`
  - `riscv64`: `qemu-system-riscv`, `qemu-efi-riscv64`, `opensbi`

> [!IMPORTANT] Coesistenza sicura su nodi Proxmox VE (guardia automatica)
> Su un host Proxmox VE (rilevato tramite `pve-qemu-kvm`, `proxmox-ve` o `qemu-server`), installare i pacchetti Debian `qemu-system-*` tramite `apt-get install` entrerebbe in conflitto con lo stack `pve-qemu-kvm`.
> Quando rileva Proxmox VE, **`lab setup` disabilita automaticamente `apt-get install`**: calcola la chiusura transitiva delle dipendenze `.deb` mancanti (includendo le ROM `ipxe-qemu` e `seabios` ed escludendo rigorosamente `libc6`, `pve-qemu-kvm`, `proxmox-ve` e `qemu-server`), scarica gli archivi con `apt-get download` in una directory temporanea e li estrae nel **runtime isolato `/usr/lib/penguins-lab/runtime/`** tramite `dpkg-deb -x`. All'avvio delle VM, `lab` risolve con priorità questo runtime isolato configurando `LD_LIBRARY_PATH` e `QEMU_MODULE_DIR` senza toccare il sistema Proxmox VE.

---

## 🗂️ 3. Layout delle directory FHS e risoluzione dei percorsi

`penguins-lab` segue una gerarchia FHS pulita e prevedibile:

| Percorso | Ruolo |
| :--- | :--- |
| `/usr/local/bin/lab` *(fallback `/usr/bin/lab`)* | Singolo binario statico (CLI + demone/server Web UI). |
| `/usr/lib/penguins-lab/archs/<arch>/arch.yaml` | Definizioni dichiarative YAML delle 4 architetture (`amd64`, `arm64`, `loong64`, `riscv64`). |
| `/usr/lib/penguins-lab/runtime/` | Runtime QEMU/UEFI isolato (prioritario rispetto ai binari di sistema `/usr`, usato automaticamente su Proxmox VE). |
| `/var/lib/vz/template/iso/` *(fallback `/var/lib/penguins-lab/iso/`)* | Archivio delle immagini `.iso` condiviso nativamente con Proxmox VE e `penguins-eggs`. Sovrascrivibile con `PENGUINS_LAB_ISO_DIR`. |
| `/var/lib/penguins-lab/qemu-server/<vmid>.conf` | File di configurazione persistenti delle VM in formato `key: value` compatibile con Proxmox VE. |
| `/var/lib/penguins-lab/vms/<vmid>/` | Storage per singola VM: disco virtuale `disk.qcow2` (default `16G`) e variabili UEFI persistenti `nvram.fd`. |
| `/var/lib/penguins-lab/run/` | Directory runtime protetta (`0700`): `<vmid>.pid`, `<vmid>.yaml`, socket QMP `<vmid>.qmp` (`0600`), log seriale `<vmid>.log` (`0600`), `web.pid` e `web.log`. |

*(Per ambienti di test isolati è sempre possibile reindirizzare l'intera radice dati passando `--home <percorso>` oppure impostando la variabile d'ambiente `PENGUINS_LAB_HOME`).*

---

## 🚀 4. Guida rapida: collaudare una ISO in 5 passi

### Passo 1: creare una macchina virtuale
Specifica l'architettura e un nome profilo: `lab` assegna automaticamente il primo VMID libero nell'intervallo dell'architettura (`10` per la prima VM `amd64`, con 4 vCPU, 4 GiB di RAM, disco `qcow2` da 16 GiB, SSH su `127.0.0.1:2210` e SPICE su `127.0.0.1:5910`):

```bash
sudo lab create amd64 eggs
```

Puoi anche creare una VM cross-architettura (es. `riscv64`, intervallo `40–49`) associando subito una ISO:

```bash
sudo lab create riscv64 test --vmid 42 --iso egg-riscv64.iso
```

### Passo 2: avviare la VM da una ISO live e controllare lo stato
Avvia la VM passando un file `.iso` (cercato nella directory corrente o in `/var/lib/vz/template/iso/`):

```bash
sudo lab start 10 --iso /home/eggs/egg-of_debian-trixie-colibri_amd64.iso
lab list
```

`lab list` mostra a colpo d'occhio `VMID`, `ARCH`, `PROFILE`, `STATUS`, `ACCEL` (`KVM` o `TCG`), porta `SSH` e porta `SPICE`.

### Passo 3: collegarsi in grafica SPICE o via SSH
Senza bisogno di `sudo`, apri la console grafica SPICE (che avvia `remote-viewer` con clipboard condivisa `spice-vdagent`, compatibile con `eggs adapt`) oppure apri una sessione SSH verso la porta deterministica `127.0.0.1:(2200 + vmid)`:

```bash
lab connect 10
lab connect ssh 10 live
```

### Passo 4: cambiare o espellere la ISO a caldo via QMP
Terminata l'installazione del sistema sul disco virtuale con `sudo eggs sysinstall`, espelli il CD-ROM virtuale **senza spegnere la VM** e riavvia per verificare il boot UEFI dal disco `qcow2`:

```bash
sudo lab eject 10
sudo lab reboot 10
```

Oppure innesta al volo una nuova build appena sfornata da `eggs produce`:

```bash
sudo lab cdrom 10 /home/eggs/nuova-build.iso
```

### Passo 5: avviare la Web UI in stile Proxmox VE
Avvia il demone della Web UI in background su **`http://127.0.0.1:7006`**:

```bash
sudo lab start
```

Apri `http://127.0.0.1:7006` nel browser per gestire tutte le VM dall'interfaccia grafica. Quando hai finito, arresta una singola VM (spegnimento pulito ACPI via QMP) o il demone Web UI:

```bash
sudo lab stop 10
sudo lab stop
```

---

## 🧹 5. Disinstallazione pulita (`uninstall` e `--purge`)

La procedura di disinstallazione è identica sia invocando `sudo lab uninstall` sia usando l'installer `sudo ./lab-setup-<arch> uninstall`:

- **Disinstallazione standard (conserva VM, dischi `.qcow2` e ISO):** arresta il demone Web UI se attivo e rimuove `/usr/local/bin/lab`, i completamenti shell e `/usr/lib/penguins-lab/`, lasciando intatti `/var/lib/penguins-lab/` e le tue VM:
  ```bash
  sudo lab uninstall
  ```
- **Rimozione completa (`--purge`):** arresta il demone Web UI e le eventuali VM attive, quindi rimuove anche `/var/lib/penguins-lab/` ed eventuali dati utente in `~/.local/share/penguins-lab/` previa conferma interattiva (o con `--yes`):
  ```bash
  sudo lab uninstall --purge
  ```

> [!NOTE] Protezione assoluta di `/var/lib/vz/template/iso/`
> Nemmeno `uninstall --purge` tocca o attraversa **mai** `/var/lib/vz/template/iso/`: l'archivio condiviso delle immagini ISO di Proxmox VE ed `eggs` è protetto da un controllo esplicito nel codice (`isProtectedISOPath`).
