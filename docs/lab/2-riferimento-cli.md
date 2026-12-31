---
sidebar_position: 3
title: Riferimento completo dei comandi CLI
description: Manuale completo della riga di comando di lab, comandi lab set e lab config, utenti @lab e token PVEAPIToken, controllo remoto HTTPS, stack lab web e tunneling SSH.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Riferimento completo dei comandi CLI (`lab`)

Il binario `lab` è un client CLI leggero (l'equivalente di `qm` e `pvesh` in Proxmox VE) che dialoga con `labdaemon` attraverso il socket Unix locale `/var/lib/penguins-lab/run/labdaemon.sock` (ripiegando automaticamente su un servizio `api2` in-process qualora `labdaemon` non sia attivo) oppure con un nodo `labproxy` remoto in HTTPS tramite token API, trasmettendo in tempo reale i log dei task **`UPID`**. Qualsiasi operazione eseguita da terminale si riflette istantaneamente nella Web UI e viceversa.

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
2. **Per coppia `<arch> <name>`** (risolvendo automaticamente anche gli alias di architettura `x86_64` → `amd64`, `aarch64` → `arm64`, `loongarch64` → `loong64`, `riscv` → `riscv64`):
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
| `--bind <host:port>` | `PENGUINS_LAB_BIND` | Indirizzo di ascolto HTTPS per `lab web` e `sudo lab web start` (predefinito: `0.0.0.0:7006`; usa `127.0.0.1:7006` per solo loopback). |
| — | `PENGUINS_LAB_DAEMON_ADDR` | Indirizzo HTTP di loopback di `labdaemon` (predefinito: `127.0.0.1:7085`). |
| — | `PENGUINS_LAB_DAEMON_SOCK` | Percorso del socket Unix locale di `labdaemon` (predefinito: `<data_dir>/run/labdaemon.sock`). |
| — | `PENGUINS_LAB_API_URL` | URL HTTPS di un nodo `labproxy` remoto (es. `https://192.168.1.20:7006`). |
| — | `PENGUINS_LAB_API_TOKEN` | Credenziale stateless `<user>@<realm>!<tokenid>=<secret>` per controllare un nodo remoto senza `sudo` né SSH. |

---

## 🖥️ Creazione, configurazione e ciclo di vita delle VM

### `create` (alias: `init`)
Crea una nuova macchina virtuale con configurazione `<data_dir>/qemu-server/<vmid>.conf`, disco `disk.qcow2` e variabili UEFI `nvram.fd` in `<data_dir>/vms/<vmid>/`.

```bash
sudo lab create <arch> [name] [--vmid N] [--name NAME] [--size 16G] [--ram 4G] [--smp 4] [--iso FILE]
sudo lab create <vmid> [--arch ARCH] [--name NAME] [--size 16G] [--ram 4G] [--smp 4] [--iso FILE]
```

- **`<arch>`:** `amd64` (`x86_64`), `arm64` (`aarch64`), `loong64` (`loongarch64`) o `riscv64` (dedotta automaticamente se si passa direttamente un `<vmid>` compreso negli intervalli `10–19`, `20–29`, `30–39` o `40–49`).
- **`[name]` / `--name <nome>`:** nome opzionale della VM in stile Proxmox VE (lettere, cifre, `-`, `_`, `.`; max 64 caratteri, non può terminare in `.iso`). Se omesso, `lab` assegna automaticamente **`vm-<vmid>`** (es. `vm-10`).
- **`--vmid <01–99>`:** assegna esplicitamente il VMID. Se omesso, viene allocato il primo VMID libero nell'intervallo dell'architettura (`10–19` `amd64`, `20–29` `arm64`, `30–39` `loong64`, `40–49` `riscv64`).
- **`-s`, `--size <dim>`:** dimensione virtuale del disco `qcow2` (predefinita: `16G`; accetta es. `24G`, `32G`, `64G`, `512M`, `1T`).
- **`--ram`, `--memory <mem>`:** memoria RAM assegnata alla VM (predefinita: `4G`; accetta MiB interi come `4096` oppure `2048M`, `4G`, `8G`).
- **`--smp`, `--cores <N>`:** numero di core vCPU (predefinito: `4`).
- **`--iso <file>`:** immagine `.iso` iniziale da collegare al lettore CD-ROM virtuale `ide2` (risolta rispetto alla directory corrente o allo storage ISO).

---

### `set` e `rename` (configurazione VM in stile `qm set`)
Aggiorna le opzioni di una macchina virtuale in `<vmid>.conf`. Le modifiche a **`--name`** e **`--iso` / `--ide2`** (*fast-plug*) vengono applicate immediatamente **anche a VM in esecuzione**; le opzioni hardware richiedono invece che la VM sia ferma:

```bash
sudo lab set <vmid | arch name> [opzioni]
sudo lab rename <vmid | arch name> <nuovo-nome>
```

- **`--name <nome>`:** rinomina la VM (attiva o spenta; equivalente alla scorciatoia `sudo lab rename <target> <nuovo-nome>`).
- **`--delete <name|ide2>`:** ripristina un'opzione al valore predefinito (`--delete name` reimposta il nome a `vm-<vmid>`; `--delete ide2` espelle la ISO CD-ROM).
- **`--cores`, `--smp <1–64>`:** modifica il numero di vCPU (a VM ferma).
- **`--memory`, `--ram <dim|MiB>`:** modifica la RAM allocata, es. `4096`, `4G`, `8G` (a VM ferma).
- **`-s`, `--size <dim>`:** espande in sicurezza il disco `qcow2` tramite `qemu-img resize`, es. `32G` (rifiuta riduzioni per proteggere il filesystem; richiede VM ferma).
- **`--iso`, `--cdrom`, `--ide2 <file|none>`:** monta, sostituisce o espelle l'immagine ISO CD-ROM (a caldo via QMP se la VM è accesa).
- **`--boot <order=...>`:** imposta l'ordine di avvio (`order=ide2;scsi0` oppure `order=scsi0;ide2`).
- **`--ssh-port <1024–65535>`:** personalizza la porta SSH inoltrata su `127.0.0.1` (predefinita: `2200 + vmid`).

---

### `config` (ispezione configurazione in stile `qm config`)
Stampa su `stdout` il contenuto completo di `/var/lib/penguins-lab/qemu-server/<vmid>.conf`:

```bash
lab config <vmid | arch name>
```

---

### `list` (alias: `status`)
Elenca tutte le VM configurate ordinate per VMID crescente, interrogando in tempo reale lo stato dei processi QEMU e dei socket QMP (non richiede `sudo`):

```bash
lab list
```

Colonne mostrate: `VMID`, `ARCH`, `NAME`, `STATUS` (`running` / `stopped`), `ACCEL` (`KVM` / `TCG`), `SSH` (`2201–2299`) e `SPICE` (`5901–5999`).

---

### `start <target>` (alias: `up`)
Avvia una macchina virtuale esistente tramite un task `qmstart` in `labdaemon` (con socket QMP `run/<vmid>.qmp` e log seriale `run/<vmid>.log`):

```bash
sudo lab start <vmid | arch name> [--iso FILE] [--ram 4G] [--smp 4] [--foreground | -d | --daemon]
```

- **`--iso <file>`** *(oppure argomento posizionale finale `<file.iso>`)*: avvia la VM montando l'immagine ISO specificata; se omesso, utilizza l'eventuale ISO registrata in `<vmid>.conf`.
- **`--ram <mem>` / `--smp <N>`:** sovrascrivono temporaneamente RAM e numero di vCPU per la sessione di avvio corrente.
- **`--foreground`:** esegue QEMU direttamente in primo piano nel terminale corrente anziché daemonizzarlo (utile per il debug interattivo; `Ctrl+C` propaga la chiusura pulita e ripulisce i file in `run/`).

---

### `stop <target>`
Arresta una o più macchine virtuali seguendo una sequenza progressiva a tre stadi (`system_powerdown` **ACPI** via QMP → `SIGTERM` → `SIGKILL`):

```bash
sudo lab stop <vmid | arch name> [-f|--force] [--timeout SECONDI]
sudo lab stop all [--force]
sudo lab stop --all [--force]
```

- **`-f`, `--force`:** salta l'attesa dello spegnimento ACPI QMP e termina immediatamente il processo QEMU (`SIGTERM` → `SIGKILL`).
- **`--timeout <secondi>`:** tempo massimo di attesa per lo spegnimento pulito ACPI (predefinito: `5` secondi).
- **`all` / `--all`:** arresta in sequenza tutte le VM attive.

---

### `reboot <target>`
Esegue un riavvio hardware a caldo (`qmreboot`) inviando `system_reset` tramite il socket QMP della VM in esecuzione:

```bash
sudo lab reboot <vmid | arch name>
```

---

### `destroy <target>`
Elimina definitivamente (`qmdestroy`) il file `<vmid>.conf`, il disco `disk.qcow2`, la memoria NVRAM `nvram.fd` e il log seriale di una VM **ferma** (rifiuta l'eliminazione se la VM è ancora in esecuzione):

```bash
sudo lab destroy <vmid | arch name> [-y|--yes]
```

- **`-y`, `--yes`:** salta la richiesta di conferma interattiva `[y/N]`.

---

## 💿 Gestione CD-ROM e hot-swap live delle ISO (`cdrom`, `iso`, `eject`)

`penguins-lab` permette di montare, sostituire o espellere immagini `.iso` sia a **macchina spenta** sia **a caldo a macchina accesa** tramite QMP (`blockdev-change-medium` ed `eject` sul dispositivo `cdrom0`), mantenendo sincronizzata la chiave `ide2` in `<vmid>.conf`:

```bash
# Inserisce o sostituisce a caldo una ISO nel lettore CD-ROM virtuale (alias: sudo lab iso ...)
sudo lab cdrom <vmid | arch name> <file.iso>
sudo lab cdrom 10 --iso /home/eggs/egg-of_debian-colibri.iso

# Espelle il supporto CD-ROM virtuale (sia a caldo via QMP sia a VM ferma)
sudo lab eject <vmid | arch name>
sudo lab cdrom 10 --eject
sudo lab cdrom 10 none
```

> [!TIP] Blocco del carrello da parte del guest (`ErrQMPTrayLocked`)
> Se il sistema operativo guest ha montato e bloccato il lettore ottico virtuale, il cambio disco segnala esplicitamente di smontare prima il volume nel guest, oppure puoi invocare `sudo lab eject <target>` per forzare l'apertura e la rimozione del supporto sul drive `cdrom0`.

---

## 🔌 Connessione grafica SPICE e terminale SSH (`connect`, `ssh`)

I comandi di connessione operano sulle porte loopback deterministiche dell'host (`127.0.0.1`) e **non richiedono privilegi di root**:

```bash
# Apre la console grafica SPICE tramite remote-viewer (descrittore .vv generato al volo)
lab connect <vmid | arch name>
lab connect spice 10

# Apre una sessione SSH verso 127.0.0.1:(2200 + vmid)
# (utente predefinito: 'artisan', oppure l'utente passato come argomento, es. 'live')
lab connect ssh <vmid | arch name> [utente]
lab ssh 10 live
```

---

## 🔐 Utenti `@lab`, token API (`PVEAPIToken`) e controllo remoto

Oltre agli account di sistema Linux verificati automaticamente sotto il reame **`@pam`**, `lab` permette di gestire utenti dedicati **`@lab`** e token API stateless compatibili con Proxmox VE:

```bash
# Gestione utenti del reame integrato '@lab'
sudo lab user add admin@lab --password 'changeme' --comment "Lab admin"
sudo lab user list
sudo lab user delete admin@lab

# Creazione, elenco e revoca di token API stateless (per utenti '@pam' o '@lab')
sudo lab token create root@pam cli --comment "Automation token"
sudo lab token list
sudo lab token delete root@pam!cli
```

Al momento della creazione, `lab token create` stampa una sola volta il segreto completo (`Authorization: PVEAPIToken=root@pam!cli=<secret>`). Esportando `PENGUINS_LAB_API_URL` e `PENGUINS_LAB_API_TOKEN` sulla propria workstation locale, il comando `lab` controlla il nodo remoto in HTTPS **senza bisogno di `sudo` o sessioni SSH**:

```bash
export PENGUINS_LAB_API_URL="https://192.168.1.20:7006"
export PENGUINS_LAB_API_TOKEN="root@pam!cli=<secret>"

lab list
lab start 10
lab set 10 --name debian-colibri
```

---

## 🌐 Stack Web UI (`lab web`) e tunnel SSH per SPICE e SSH guest

Su sistemi con **systemd**, `labdaemon` (`127.0.0.1:7085`) e `labproxy` (HTTPS `0.0.0.0:7006`) sono gestiti dalle rispettive unità `labdaemon.service` e `labproxy.service`. Su container, WSL o sessioni temporanee senza systemd, il sottocomando `lab web` governa l'intero stack:

```bash
# Avvia labdaemon (root, 127.0.0.1:7085) + labproxy HTTPS (www-data, 0.0.0.0:7006) in background
sudo lab web start

# Avvia lo stack restringendo anche la Web UI HTTPS esclusivamente al loopback 127.0.0.1
sudo lab web start --bind 127.0.0.1:7006

# Arresta labproxy e labdaemon avviati in background
sudo lab web stop

# Esegue labproxy in primo piano nel terminale (avviando labdaemon in-process se non già attivo)
sudo lab web --bind 127.0.0.1:7006
```

### Tunneling SSH per le porte SPICE e SSH delle VM remote
Mentre `labproxy` espone in modo autenticato e cifrato la Web UI e le API REST su `:7006`, i listener **SSH (`127.0.0.1:2201–2299`)** e **SPICE (`127.0.0.1:5901–5999`)** delle singole VM restano vincolati rigorosamente a `127.0.0.1` sull'host hypervisor. Per collegarti in grafica SPICE o via SSH a una VM remota (es. VM `10` → SSH `2210`, SPICE `5910`), apri un tunnel SSH:

```bash
ssh -L 5910:127.0.0.1:5910 -L 2210:127.0.0.1:2210 <utente>@<host-remoto>
```

*(Se sul server remoto hai vincolato anche `labproxy` al loopback con `--bind 127.0.0.1:7006`, aggiungi `-L 7006:127.0.0.1:7006` allo stesso comando e apri `https://127.0.0.1:7006` nel browser locale).*

---

## 🛠️ Diagnostica, completamenti shell e disinstallazione

| Comando | Descrizione |
| :--- | :--- |
| `lab setup [arch...\|host\|all] [--check] [-y\|--yes] [--no-gui]` | Verifica `/dev/kvm`, gruppo `kvm` e pacchetti QEMU/UEFI (alias: `lab deps`). Con `--check` esegue solo la verifica senza `sudo`; su Proxmox VE popola automaticamente il runtime isolato `/usr/lib/penguins-lab/runtime/`. |
| `lab completion <bash\|zsh\|fish>` | Stampa su `stdout` lo script di completamento per la shell indicata (es. `source <(lab completion bash)`). |
| `sudo lab completion --install` | Installa i completamenti di sistema per Bash, Zsh e Fish (già eseguito da `lab-setup`). |
| `sudo lab uninstall [--purge] [-y\|--yes] [--prefix <dir>] [--usr-bin] [--root <dir>]` | Arresta `labproxy`/`labdaemon` e rimuove `{lab,labdaemon,labproxy}`, le unità systemd, i completamenti e `/usr/lib/penguins-lab/`. Con `--purge` rimuove anche `/var/lib/penguins-lab/` (senza mai toccare `/var/lib/vz/template/iso/`). |
| `lab version` (`-v`, `--version`) | Stampa la versione CalVer di `penguins-lab (lab)`. |
| `lab help` (`-h`, `--help`) | Mostra il riepilogo localizzato dei comandi, delle variabili d'ambiente e dei percorsi FHS. |
