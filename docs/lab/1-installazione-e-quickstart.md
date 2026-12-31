---
sidebar_position: 2
title: Installazione, layout FHS e guida rapida
description: Installazione tramite l'installer statico lab-setup, servizi systemd labdaemon e labproxy, layout FHS, prerequisiti host con guardia per Proxmox VE, guida rapida e disinstallazione pulita.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Installazione, layout FHS e guida rapida

In perfetta continuità con la filosofia distributiva di `penguins-eggs`, `penguins-lab` adotta il versionamento CalVer (es. `v26.12.31` o tag UTC `vYYYY-MM-DD-HHMM`) iniettato nei binari tramite `-ldflags` e viene distribuito sotto forma di **installer statico auto-contenuto** (**`lab-setup-<version>-<arch>`**) per `amd64`, `arm64`, `riscv64` e `loong64`, affiancato dagli archivi `penguins-lab-<version>-linux-<arch>.tar.gz` e dal manifest `SHA256SUMS`.

---

## 📦 1. Installazione tramite `lab-setup-<arch>`

Scarica l'installer statico corrispondente all'architettura del tuo host da [GitHub Releases](https://github.com/pieroproietti/penguins-lab/releases/latest), rendilo eseguibile e avvialo con `sudo`:

```bash
chmod +x lab-setup-*-amd64

# Installazione FHS interattiva + verifica dei prerequisiti QEMU/UEFI sull'host
sudo ./lab-setup-*-amd64

# Installazione non interattiva con configurazione automatica dei pacchetti host mancanti
sudo ./lab-setup-*-amd64 -y

# Solo installazione dei binari, delle unità systemd e delle directory FHS senza eseguire lab setup
sudo ./lab-setup-*-amd64 --no-prerequisites
```

Durante l'esecuzione, `lab-setup` compie in modo atomico le seguenti operazioni:

1. **Tre binari statici e completamenti shell:** installa `/usr/local/bin/{lab,labdaemon,labproxy}` (ripiegando automaticamente su `/usr/bin` se `/usr/local/bin` non è scrivibile e rimuovendo eventuali duplicati obsoleti tra i due prefissi) e registra i completamenti automatici per **Bash**, **Zsh** e **Fish**.
2. **Unità di servizio systemd:** installa `/usr/lib/systemd/system/labdaemon.service` (demone privilegiato `root` su `127.0.0.1:7085` e socket Unix) e `/usr/lib/systemd/system/labproxy.service` (proxy HTTPS non privilegiato `www-data` su `0.0.0.0:7006`).
3. **Profili statici e runtime:** estrae le definizioni YAML delle architetture in `/usr/lib/penguins-lab/archs/` (ed eventuale runtime incorporato in `/usr/lib/penguins-lab/runtime/`).
4. **Stato mutabile, certificati TLS e permessi:** prepara `/var/lib/penguins-lab/{qemu-server,vms,run}` con permessi ristretti `0700` su `run/`, inizializza `/var/lib/penguins-lab/ssl/` (`0750`, `root:www-data`) generando automaticamente il certificato TLS ECDSA P-256 auto-firmato (`labproxy-ssl.pem` e `labproxy-ssl.key`) e predispone lo spazio per `/var/lib/penguins-lab/{priv,tasks}`.
5. **Rilevamento storage ISO:** verifica la presenza della directory standard `/var/lib/vz/template/iso/`; se assente sull'host, crea automaticamente la directory di fallback `/var/lib/penguins-lab/iso/`.

### Opzioni principali di `lab-setup`

| Opzione | Descrizione |
| :--- | :--- |
| `-y`, `--yes` | Conferma automaticamente i prompt interattivi (inclusa l'installazione dei prerequisiti o `--purge`). |
| `--no-prerequisites` | Salta l'esecuzione automatica di `lab setup` al termine dell'installazione. |
| `--prefix <dir>` | Specifica una directory personalizzata per `lab`, `labdaemon` e `labproxy` (predefinita: `/usr/local/bin`). |
| `--usr-bin` | Forza l'installazione dei binari direttamente in `/usr/bin`. |
| `--root <dir>` | Installa o disinstalla l'albero FHS all'interno di una root alternativa (es. packaging o chroot). |
| `uninstall` / `--uninstall` | Rimuove binari, unità systemd, completamenti e `/usr/lib/penguins-lab/`, conservando le VM (identico a `sudo lab uninstall`). |
| `--purge` | Durante la disinstallazione rimuove anche `/var/lib/penguins-lab/` senza mai toccare `/var/lib/vz/template/iso/`. |
| `completion [bash\|zsh\|fish]` | Stampa o installa gli script di completamento per `lab-setup`. |
| `-v`, `--version` | Mostra versione, architettura e stato del payload incorporato. |

### Compilazione da codice sorgente

Per compilare `lab`, `labdaemon`, `labproxy` e `lab-setup` direttamente dal repository [`penguins-lab`](https://github.com/pieroproietti/penguins-lab) è sufficiente Go (`CGO_ENABLED=0`, nessuna dipendenza da Node.js, Perl o librerie C):

```bash
make build              # compila ./lab, ./labdaemon e ./labproxy per l'architettura corrente
make build-all          # cross-compila lab, labdaemon e labproxy per amd64, arm64, riscv64, loong64
make setup              # genera l'installer statico ./lab-setup-<host_arch> con tutti e 3 i binari e archs/
make setup-all          # genera gli installer statici lab-setup-{amd64,arm64,riscv64,loong64}
make check              # esegue go vet e l'intera suite di test (go test -count=1 ./...)
make release            # impacchetta tarball, installer lab-setup-<version>-<arch> e SHA256SUMS in dist/
```

---

## 🔐 2. Avvio dei servizi (`systemd` o `lab web`) e primo login

Una volta installato `penguins-lab`, abilita e avvia il demone privilegiato e il proxy HTTPS tramite **systemd**:

```bash
sudo systemctl enable --now labdaemon.service labproxy.service
```

Apri **`https://127.0.0.1:7006`** (oppure **`https://<ip-host>:7006`**) nel browser, accetta il certificato TLS auto-firmato e accedi scegliendo uno dei due reami di autenticazione:

- **Linux PAM (`@pam`)**: qualsiasi account di sistema presente in `/etc/shadow` dotato di password (ad esempio `root` o il tuo utente `sudo`);
- **Penguins Lab (`@lab`)**: utenti dedicati esclusivamente alla Web UI o alle API, creati con `sudo lab user add <nome>@lab --password '...'`.

> [!TIP] Esecuzione senza systemd (container, WSL o sessioni temporanee)
> Negli ambienti privi di systemd puoi gestire l'intero stack (`labdaemon` + `labproxy` con rilascio automatico dei privilegi a `www-data`) direttamente tramite `lab web`:
> ```bash
> sudo lab web start                          # avvia labdaemon + labproxy HTTPS in background (0.0.0.0:7006)
> sudo lab web start --bind 127.0.0.1:7006    # restringe la Web UI HTTPS esclusivamente al loopback locale
> sudo lab web stop                           # arresta labproxy e labdaemon in background
> sudo lab web --bind 127.0.0.1:7006          # esegue lo stack interattivamente in primo piano
> ```

---

## 🛡️ 3. Prerequisiti QEMU/UEFI e guardia per Proxmox VE (`lab setup`)

Il comando `lab setup` (alias `lab deps`) ispeziona i pacchetti QEMU/UEFI richiesti per l'architettura nativa o per tutte le architetture cross-emulate (`amd64`, `arm64`, `loong64`, `riscv64`), l'accesso in lettura/scrittura a `/dev/kvm` e l'appartenenza dell'utente al gruppo `kvm`:

```bash
# Diagnostica non distruttiva (non richiede root)
lab setup --check
lab setup all --check

# Configurazione e installazione dei prerequisiti per l'host corrente o per specifiche architetture
sudo lab setup -y
sudo lab setup riscv64 loong64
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
> Quando rileva Proxmox VE, **`lab setup` disabilita automaticamente `apt-get install`**: calcola la chiusura transitiva delle dipendenze `.deb` mancanti (includendo le ROM `ipxe-qemu` e `seabios` ed escludendo rigorosamente `libc6`, `pve-qemu-kvm`, `proxmox-ve` e `qemu-server`), scarica gli archivi con `apt-get download` in una directory temporanea e li estrae nel **runtime isolato `/usr/lib/penguins-lab/runtime/`** tramite `dpkg-deb -x`. All'avvio delle VM, `labdaemon` risolve con priorità questo runtime isolato configurando `LD_LIBRARY_PATH` e `QEMU_MODULE_DIR` senza toccare il sistema Proxmox VE.

---

## 🗂️ 4. Layout delle directory FHS e risoluzione dei percorsi

`penguins-lab` segue una gerarchia FHS pulita e prevedibile:

| Percorso | Ruolo |
| :--- | :--- |
| `/usr/local/bin/{lab,labdaemon,labproxy}` *(fallback `/usr/bin`)* | Client CLI leggero, demone privilegiato API/task (`root`) e reverse proxy HTTPS Web UI (`www-data`). |
| `/usr/lib/systemd/system/{labdaemon,labproxy}.service` | Unità di servizio systemd (`labdaemon` come `root`, `labproxy` come `www-data`). |
| `/usr/lib/penguins-lab/archs/<arch>/arch.yaml` | Definizioni dichiarative YAML delle 4 architetture (`amd64`, `arm64`, `loong64`, `riscv64`). |
| `/usr/lib/penguins-lab/runtime/` | Runtime QEMU/UEFI isolato (prioritario rispetto ai binari di sistema `/usr`, usato automaticamente su Proxmox VE). |
| `/var/lib/vz/template/iso/` *(fallback `/var/lib/penguins-lab/iso/`)* | Archivio delle immagini `.iso` condiviso nativamente con Proxmox VE e `penguins-eggs` (`PENGUINS_LAB_ISO_DIR`). |
| `/var/lib/penguins-lab/qemu-server/<vmid>.conf` | File di configurazione persistenti delle VM (`01–99`) in formato `key: value` compatibile con Proxmox VE. |
| `/var/lib/penguins-lab/vms/<vmid>/` | Storage per singola VM: disco virtuale `disk.qcow2` (default `16G`) e variabili UEFI persistenti `nvram.fd`. |
| `/var/lib/penguins-lab/run/` | Directory runtime protetta (`0700`): `labdaemon.sock` (`0600`), socket QMP `<vmid>.qmp` (`0600`), PID e log seriali `<vmid>.log` (`0600`). |
| `/var/lib/penguins-lab/tasks/` | Log sharded dei task asincroni `UPID` (`tasks/<0-F>/<UPID>`) e indice cronologico delle attività. |
| `/var/lib/penguins-lab/ssl/` | Certificato e chiave privata TLS ECDSA P-256 auto-generati (`0750`, `root:www-data`, `labproxy-ssl.{pem,key}`). |
| `/var/lib/penguins-lab/priv/` | Segreti riservati a `root` (`0700`): chiavi Ed25519 di firma dei ticket, database utenti `@lab` e hash dei token API. |
| `/var/lib/penguins-lab/nodes.json` | Registro opzionale dei nodi peer remoti per il routing multi-nodo di `labproxy`. |

*(Per ambienti di test isolati è sempre possibile reindirizzare l'intera radice dati passando `--home <percorso>` oppure impostando la variabile d'ambiente `PENGUINS_LAB_HOME`).*

---

## 🚀 5. Guida rapida: collaudare una ISO in 5 passi

### Passo 1: creare e personalizzare una macchina virtuale
Specifica l'architettura e un nome opzionale (se omesso viene assegnato `vm-<vmid>`): `lab` sceglie automaticamente il primo VMID libero nell'intervallo dell'architettura (`10` per la prima VM `amd64`, con 4 vCPU, 4 GiB di RAM, disco `qcow2` da 16 GiB, SSH su `127.0.0.1:2210` e SPICE su `127.0.0.1:5910`):

```bash
sudo lab create amd64 eggs
```

Puoi creare in parallelo una VM cross-architettura (es. `riscv64`, intervallo `40–49`) o ritoccarne nome e risorse in stile `qm set` / `qm config`:

```bash
sudo lab create riscv64 test --vmid 42 --size 24G --iso egg-riscv64.iso
sudo lab set 10 --name penguins-dev --cores 6 --memory 8G
lab config 10
```

### Passo 2: avviare la VM da una ISO live e controllare lo stato
Avvia la VM passando un file `.iso` (cercato nella directory corrente o in `/var/lib/vz/template/iso/`):

```bash
sudo lab start 10 --iso /home/eggs/egg-of_debian-trixie-colibri_amd64.iso
lab list
```

`lab list` mostra a colpo d'occhio `VMID`, `ARCH`, `NAME`, `STATUS`, `ACCEL` (`KVM` o `TCG`), porta `SSH` e porta `SPICE`.

### Passo 3: collegarsi in grafica SPICE o via SSH
Senza bisogno di `sudo`, apri la console grafica SPICE (che avvia `remote-viewer` con clipboard condivisa `spice-vdagent`, compatibile con `eggs adapt`) oppure apri una sessione SSH verso la porta deterministica `127.0.0.1:(2200 + vmid)`:

```bash
lab connect 10
lab ssh 10 live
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

### Passo 5: gestire il laboratorio da Web UI HTTPS e arrestare le VM
Con `labdaemon` e `labproxy` attivi (`sudo systemctl enable --now labdaemon.service labproxy.service` oppure `sudo lab web start`), apri **`https://127.0.0.1:7006`** nel browser per controllare telemetria live, console `.vv`, menu contestuali e registro dei task `UPID`. Quando hai terminato il collaudo, arresta la VM con spegnimento pulito ACPI via QMP:

```bash
sudo lab stop 10
```

---

## 🧹 6. Disinstallazione pulita (`uninstall` e `--purge`)

La procedura di disinstallazione è identica sia invocando `sudo lab uninstall` sia usando l'installer `sudo ./lab-setup-<arch> uninstall`:

- **Disinstallazione standard (conserva VM, dischi `.qcow2` e ISO):** arresta e disabilita i servizi `labproxy` e `labdaemon` (systemd o standalone) e rimuove `/usr/local/bin/{lab,labdaemon,labproxy}`, le unità systemd, i completamenti shell e `/usr/lib/penguins-lab/`, lasciando intatti `/var/lib/penguins-lab/` e le tue VM:
  ```bash
  sudo lab uninstall
  ```
- **Rimozione completa (`--purge`):** arresta i servizi e le eventuali VM attive, quindi rimuove anche `/var/lib/penguins-lab/` ed eventuali dati utente in `~/.local/share/penguins-lab/` previa conferma interattiva (o con `--yes`):
  ```bash
  sudo lab uninstall --purge
  ```

> [!NOTE] Protezione assoluta di `/var/lib/vz/template/iso/`
> Nemmeno `uninstall --purge` tocca o attraversa **mai** `/var/lib/vz/template/iso/`: l'archivio condiviso delle immagini ISO di Proxmox VE ed `eggs` è protetto da un controllo esplicito nel codice (`isProtectedISOPath`).
