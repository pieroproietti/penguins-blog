---
sidebar_position: 3
title: Riferimento completo dei comandi CLI
description: Manuale completo della riga di comando di lab, risoluzione dei target per VMID o architettura/profilo, opzioni globali, gestione ISO QMP, demone Web UI e tunneling SSH.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Riferimento completo dei comandi CLI (`lab`)

L'interfaccia a riga di comando di `lab` condivide lo stesso motore interno dell'API REST e della Web UI: qualsiasi modifica eseguita da terminale si riflette istantaneamente nel pannello web e viceversa.

```bash
lab <comando> [argomenti] [opzioni]
sudo lab <comando> [argomenti] [opzioni]
```

---

## 🎯 Risoluzione flessibile del `<target>`

Tutti i comandi che operano su una macchina virtuale esistente accettano `<target>` in due forme equivalenti:

1. **Per numero `<vmid>`** (`01–99`, con o senza zero iniziale):
   ```bash
   sudo lab start 10
   sudo lab stop 01
   ```
2. **Per coppia `<arch> <profile>`** (risolvendo automaticamente anche gli alias di architettura `x86_64` → `amd64`, `aarch64` → `arm64`, `loongarch64` → `loong64`, `riscv` → `riscv64`):
   ```bash
   sudo lab start amd64 eggs
   sudo lab reboot loongarch64 test
   ```

---

## 🌐 Opzioni globali e variabili d'ambiente

Le opzioni globali possono essere anteposte o posposte a qualsiasi sottocomando:

| Opzione CLI | Variabile d'ambiente | Descrizione |
| :--- | :--- | :--- |
| `--home <percorso>` | `PENGUINS_LAB_HOME` | Sovrascrive la directory dati radice (predefinita: `/var/lib/penguins-lab`). Utile per laboratori o test isolati. |
| `--lang <codice>` | `PENGUINS_LAB_LANG` | Imposta la lingua dei messaggi CLI tra le **13 lingue integrate** (`de`, `en`, `es`, `fr`, `it`, `pl`, `pt`, `bg`, `ru`, `uk`, `ja`, `zh`, `fa`), con fallback automatico su `LC_ALL`, `LANG` ed `en`. |
| — | `PENGUINS_LAB_ISO_DIR` | Forza la directory di ricerca e archiviazione delle immagini `.iso` (predefinita: `/var/lib/vz/template/iso/` o `<data_dir>/iso/`). |
| `--bind <host:port>` | `PENGUINS_LAB_BIND` | Indirizzo di ascolto HTTP per `sudo lab start` (demone Web UI) e `lab web` (predefinito: `127.0.0.1:7006`). |

---

## 🖥️ Ciclo di vita delle macchine virtuali

### `create` (alias: `init`)
Crea una nuova macchina virtuale con configurazione `<data_dir>/qemu-server/<vmid>.conf`, disco `disk.qcow2` e variabili UEFI `nvram.fd` in `<data_dir>/vms/<vmid>/`.

```bash
sudo lab create <arch> <profile> [--vmid N] [--size 16G] [--ram 4G] [--smp 4] [--iso FILE]
```

- **`<arch>`:** `amd64` (`x86_64`), `arm64` (`aarch64`), `loong64` (`loongarch64`) o `riscv64`.
- **`<profile>`:** identificatore alfanumerico del profilo (lettere, cifre, `-`, `_`, `.`; max 64 caratteri, non può terminare in `.iso`). Ogni coppia `<arch>/<profile>` è univoca.
- **`--vmid <01–99>`:** assegna esplicitamente il VMID. Se omesso, `lab` assegna automaticamente il primo VMID libero nell'intervallo dell'architettura (`10–19` `amd64`, `20–29` `arm64`, `30–39` `loong64`, `40–49` `riscv64`).
- **`-s`, `--size <dim>`:** dimensione virtuale del disco `qcow2` (predefinita: `16G`; accetta es. `32G`, `64G`, `512M`, `1T`).
- **`--ram <mem>`:** memoria RAM assegnata alla VM (predefinita: `4G`; accetta es. `2048M`, `4G`, `8G`).
- **`--smp <N>`:** numero di core vCPU (predefinito: `4`).
- **`--iso <file>`:** immagine `.iso` iniziale da collegare al lettore CD-ROM virtuale `ide2` (risolta rispetto alla directory corrente o allo storage ISO).

---

### `list` (alias: `status`)
Elenca tutte le VM configurate ordinate per VMID crescente, interrogando in tempo reale lo stato del processo QEMU e del socket QMP (non richiede `sudo`):

```bash
lab list
```

Colonne mostrate: `VMID`, `ARCH`, `PROFILE`, `STATUS` (`running` / `stopped`), `ACCEL` (`KVM` / `TCG`), `SSH` (`2201–2299`) e `SPICE` (`5901–5999`).

---

### `start <target>` (alias: `up`)
Avvia una macchina virtuale esistente (per impostazione predefinita come demone in background con socket QMP `run/<vmid>.qmp` e log seriale `run/<vmid>.log`).

```bash
sudo lab start <vmid | arch profile> [--iso FILE] [--ram 4G] [--smp 4] [--foreground | -d | --daemon]
```

- **`--iso <file>`** *(oppure argomento posizionale finale `<file.iso>`)*: avvia la VM montando al volo l'immagine ISO specificata; se omesso, utilizza l'eventuale ISO registrata in `<vmid>.conf`.
- **`--ram <mem>` / `--smp <N>`:** sovrascrivono temporaneamente RAM e numero di vCPU per la sessione di avvio corrente.
- **`--foreground`:** esegue QEMU in primo piano nel terminale corrente anziché con `-daemonize` (utile per il debug interattivo; `Ctrl+C` propaga la chiusura pulita e ripulisce i file in `run/`).

*(Nota: invocato **senza `<target>`**, `sudo lab start` avvia il demone in background della Web UI — vedi la sezione dedicata più sotto).*

---

### `stop <target>`
Arresta una o più macchine virtuali seguendo una sequenza di spegnimento progressiva a tre stadi:
1. invia `system_powerdown` (spegnimento pulito **ACPI**) tramite il socket QMP e attende la chiusura del guest entro il timeout;
2. se il processo è ancora attivo (o se QMP non risponde), invia `SIGTERM` attendendo il timeout;
3. come ultima risorsa invia `SIGKILL` e ripulisce i file di stato in `run/`.

```bash
sudo lab stop <vmid | arch profile> [-f|--force] [--timeout SECONDI]
sudo lab stop all [--force]
sudo lab stop --all [--force]
```

- **`-f`, `--force`:** salta lo spegnimento ACPI QMP e termina immediatamente il processo QEMU (`SIGTERM` → `SIGKILL`).
- **`--timeout <secondi>`:** tempo massimo di attesa per ciascuno stadio di arresto (predefinito: `5` secondi).
- **`all` / `--all`:** arresta in sequenza tutte le VM attive.

*(Nota: invocato **senza `<target>` e senza `--all`**, `sudo lab stop` arresta il demone in background della Web UI).*

---

### `reboot <target>`
Esegue un riavvio hardware a caldo inviando il comando `system_reset` tramite il socket QMP della VM in esecuzione:

```bash
sudo lab reboot <vmid | arch profile>
```

---

### `destroy <target>`
Elimina definitivamente il file di configurazione `<vmid>.conf`, il disco `disk.qcow2`, la memoria NVRAM `nvram.fd` e il log seriale di una VM **ferma** (rifiuta l'eliminazione se la VM è ancora in esecuzione):

```bash
sudo lab destroy <vmid | arch profile> [-y|--yes]
```

- **`-y`, `--yes`:** salta la richiesta di conferma interattiva `[y/N]`.

---

## 💿 Gestione CD-ROM e hot-swap live delle ISO (`cdrom`, `iso`, `eject`)

`penguins-lab` permette di montare, sostituire o espellere immagini `.iso` sia a **macchina spenta** (aggiornando `ide2` in `<vmid>.conf`) sia **a caldo a macchina accesa** tramite QMP (`blockdev-change-medium` ed `eject` sul dispositivo `cdrom0`), mantenendo in entrambi i casi sincronizzato `<vmid>.conf`:

```bash
# Inserisce o sostituisce a caldo una ISO nel lettore CD-ROM virtuale (alias: sudo lab iso ...)
sudo lab cdrom <vmid | arch profile> <file.iso>
sudo lab cdrom 10 --iso /home/eggs/egg-of_debian-colibri.iso

# Espelle il supporto CD-ROM virtuale (sia a caldo via QMP sia a VM ferma)
sudo lab eject <vmid | arch profile>
sudo lab cdrom 10 --eject
sudo lab cdrom 10 none
```

> [!TIP] Blocco del carrello da parte del guest (`ErrQMPTrayLocked`)
> Se il sistema operativo guest ha montato e bloccato il lettore ottico virtuale, `QMPChangeCDROM` restituisce una segnalazione esplicita invitando a smontare o espellere prima il volume all'interno del guest (oppure puoi usare `sudo lab eject <target>`, che esegue l'espulsione forzata `force: true` sul dispositivo `cdrom0`).

---

## 🔌 Connessione grafica SPICE e terminale SSH (`connect`, `ssh`)

I comandi di connessione operano sulle porte loopback deterministiche della VM e **non richiedono privilegi di root**:

```bash
# Apre la console grafica SPICE tramite remote-viewer (file .vv generato al volo)
lab connect <vmid | arch profile>
lab connect spice 10

# Apre una sessione SSH verso 127.0.0.1:(2200 + vmid)
# (utente predefinito: 'artisan', oppure l'utente passato come argomento, es. 'live')
lab connect ssh <vmid | arch profile> [utente]
lab ssh 10 live
```

---

## 🌐 Demone Web UI e accesso remoto sicuro via tunnel SSH

Il server HTTP integrato ascolta per impostazione predefinita **esclusivamente su `127.0.0.1:7006`** (anche qualora si specifichi solo una porta come `:7006`, l'host omesso viene sempre risolto su `127.0.0.1` e mai su `0.0.0.0`):

```bash
# Avvia il demone Web UI in background (PID in run/web.pid, log in run/web.log)
sudo lab start
sudo lab start --port 7006
sudo lab start --bind 127.0.0.1:7006

# Arresta il demone Web UI in background
sudo lab stop

# Esegue il server Web UI in primo piano nel terminale (utile per sviluppo e debug)
lab web
lab web --host 127.0.0.1 --port 7006
```

### Accesso da una workstation remota tramite tunnel SSH
Poiché Web UI (`7006`), console SPICE (`5900 + vmid`) e SSH guest (`2200 + vmid`) sono vincolati a `127.0.0.1`, per lavorare su un server o laboratorio remoto non serve esporre porte sulla rete: basta aprire un tunnel SSH dalla propria macchina locale:

```bash
# Tunnel SSH per la Web UI (apri poi http://127.0.0.1:7006 nel browser locale)
ssh -L 7006:127.0.0.1:7006 <utente>@<host-remoto>

# Tunnel SSH combinato per Web UI (7006) + console grafica SPICE della VM 10 (5910)
ssh -L 7006:127.0.0.1:7006 -L 5910:127.0.0.1:5910 <utente>@<host-remoto>
```

---

## 🛠️ Diagnostica, completamenti shell e disinstallazione

| Comando | Descrizione |
| :--- | :--- |
| `lab setup [arch...\|host\|all] [--check] [-y\|--yes] [--no-gui]` | Verifica `/dev/kvm`, gruppo `kvm` e pacchetti QEMU/UEFI (alias: `lab deps`). Con `--check` esegue solo la verifica senza `sudo`; su Proxmox VE popola automaticamente il runtime isolato `/usr/lib/penguins-lab/runtime/`. |
| `lab completion <bash\|zsh\|fish>` | Stampa su `stdout` lo script di completamento per la shell indicata (es. `source <(lab completion bash)`). |
| `sudo lab completion --install` | Installa i completamenti di sistema per Bash, Zsh e Fish (già eseguito da `lab-setup`). |
| `sudo lab uninstall [--purge] [-y\|--yes] [--prefix <dir>] [--usr-bin] [--root <dir>]` | Arresta il demone Web UI e rimuove `lab`, i completamenti e `/usr/lib/penguins-lab/`. Con `--purge` rimuove anche le VM in `/var/lib/penguins-lab/` (senza mai toccare `/var/lib/vz/template/iso/`). |
| `lab version` (`-v`, `--version`) | Stampa la versione CalVer di `penguins-lab (lab)`. |
| `lab help` (`-h`, `--help`) | Mostra il riepilogo localizzato dei comandi e dei percorsi FHS. |
