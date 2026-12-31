---
sidebar_position: 4
title: Architettura multi-arch, Web UI, API REST e QMP
description: Architettura labdaemon e labproxy a privilegi separati, autenticazione Ed25519 @pam/@lab e PVEAPIToken, routing multi-nodo, matrice delle 4 architetture UEFI, task UPID a 9 campi, QMP 0600 e API /api2/json.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Architettura multi-arch, Web UI, API REST e QMP

`penguins-lab` replica in **Go puro (`CGO_ENABLED=0`)** l'architettura a privilegi separati di Proxmox VE (`pvedaemon` + `pveproxy` + `qm`/`pvesh`), eliminando qualsiasi dipendenza da Perl, Node.js/npm o database esterni e mantenendo l'intera base di codice verificata da unit e integration test:

- **`cmd/labdaemon` (`internal/daemon`, `internal/api2`, `internal/tasks`, `internal/auth`)**: demone privilegiato (`root`) in ascolto esclusivamente in loopback su **`127.0.0.1:7085`** e sul socket Unix **`/var/lib/penguins-lab/run/labdaemon.sock`** (`0600`, con autenticazione peer-UID tramite `SO_PEERCRED` del kernel). Governa l'esecuzione QEMU/KVM/TCG, i socket QMP `0600`, i file `<vmid>.conf`, i dischi `qcow2`, la verifica degli utenti `@pam` (`/etc/shadow`) e `@lab`, la firma Ed25519 dei ticket e i worker asincroni **`UPID`**.
- **`cmd/labproxy` (`internal/proxy`, `internal/tlscert`, `internal/webui`)**: reverse proxy HTTPS e server della Web UI eseguito senza privilegi come **`www-data`** su **`0.0.0.0:7006`** (sovrascrivibile con `--bind 127.0.0.1:7006` o `PENGUINS_LAB_BIND`), dotato di certificato TLS ECDSA P-256 auto-generato (`ssl/labproxy-ssl.{pem,key}`), asset statici incorporati (`//go:embed`), verifica crittografica di `LABAuthCookie` + `CSRFPreventionToken` e `PVEAPIToken`, inoltro locale verso `labdaemon` e routing trasparente multi-nodo (`nodes.json`).
- **`cmd/lab` e `cmd/lab-setup` (`internal/cli`, `internal/apiclient`, `internal/setup`, `internal/install`)**: client CLI leggero (locale via `labdaemon.sock` o remoto via HTTPS) e installer statico FHS con guardia automatica per host Proxmox VE.
- **`internal/config`, `internal/vm` e `internal/i18n`**: allocazione deterministica dei VMID (`01–99`), parser/serializzatore `<vmid>.conf`, client nativo **QMP** su socket Unix e cataloghi di traduzione integrati in **13 lingue**.

```text
Browser HTTPS (:7006, LABAuthCookie + CSRF) ──┐
lab CLI remota (PVEAPIToken) ─────────────────┼──► labproxy (www-data, TLS ECDSA P-256, Web UI)
                                              │      ├──► HTTP 127.0.0.1:7085 ──► labdaemon (root)
                                              │      └──► HTTPS /api2/json/nodes/<peer>/... (nodes.json, SHA-256 pin)
sudo lab CLI locale ──────────────────────────┴──► unix:///var/lib/penguins-lab/run/labdaemon.sock (0600, SO_PEERCRED)
                                                          │
                                                          ▼
                                                   labdaemon (root: API2 · Auth · UPID Tasks · QMP 0600)
                                                          │
                                                          ▼
                                                   VM 01–99 (amd64, arm64, loong64, riscv64 — KVM / TCG)
                                                   SSH 127.0.0.1:(2200+vmid) · SPICE 127.0.0.1:(5900+vmid)
```

---

## 🧭 1. Matrice delle 4 architetture e simmetria con Proxmox VE

Per convivere sullo stesso host con Proxmox VE senza alcuna collisione di ID, di cookie o di porte TCP, `penguins-lab` riserva a sé l'intervallo di VMID **`01–99`** (formattati a due cifre `%02d`, lasciando `100+` a Proxmox VE) suddiviso per architettura, e calcola in modo deterministico gli endpoint locali di ogni VM:

- **Porta SSH host (SLIRP):** `127.0.0.1:(2200 + vmid)` (`2201–2299`) → inoltrata alla porta `22` del guest.
- **Porta grafica SPICE:** `127.0.0.1:(5900 + vmid)` (`5901–5999`).
- **Socket di controllo QMP:** `/var/lib/penguins-lab/run/<vmid>.qmp` (permessi `0600`).

| Architettura (e alias) | Intervallo VMID | Binario QEMU | Macchina (`TCG` / `KVM`) | CPU (`TCG` / `KVM`) | Firmware UEFI / Boot |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`amd64`** (`x86_64`) | **`10–19`** | `qemu-system-x86_64` | `q35` | `max` / `host` | EDK2 **OVMF** (`OVMF_CODE_4M.fd` + `OVMF_VARS_4M.fd`) |
| **`arm64`** (`aarch64`) | **`20–29`** | `qemu-system-aarch64` | `virt` / `virt,gic-version=max` | `cortex-a72` / `host` | EDK2 **AAVMF** (`AAVMF_CODE.no-secboot.fd` + `AAVMF_VARS.fd`) |
| **`loong64`** (`loongarch64`) | **`30–39`** | `qemu-system-loongarch64` | `virt` | `la464` / `host` | EDK2 **LoongArch64 UEFI** (`QEMU_EFI.fd` + `QEMU_VARS.fd`) |
| **`riscv64`** (`riscv`) | **`40–49`** | `qemu-system-riscv64` | `virt,acpi=off` | `rv64` / `host` | **OpenSBI** (`fw_dynamic.bin`) + EDK2 **RISC-V UEFI** (`RISCV_VIRT_CODE.fd` + `RISCV_VIRT_VARS.fd`) |

*(Gli ID `01–09` e `50–99` restano utilizzabili esplicitamente con `--vmid` o per eventuali profili di architettura aggiuntivi in `archs/`).*

### Selezione automatica `KVM` vs `TCG`
Per ogni VM, `internal/vm` confronta l'architettura dell'host (`runtime.GOARCH`) con `host_arch` del profilo e verifica l'apertura `O_RDWR` di `/dev/kvm`:
- se l'architettura coincide e `/dev/kvm` è accessibile, abilita automaticamente **`-enable-kvm`** con CPU `host` (e `gic-version=max` su `arm64`);
- in caso contrario (es. collaudo di una ISO `riscv64`, `arm64` o `loong64` su una workstation `amd64`), avvia in modo trasparente l'emulazione software **TCG** con la CPU di riferimento dell'architettura.

---

## 📄 2. Formato di configurazione `<vmid>.conf`

Ogni macchina virtuale è descritta da un singolo file di testo leggibile in `/var/lib/penguins-lab/qemu-server/<vmid>.conf` (ispezionabile con `lab config <vmid>` e modificabile con `sudo lab set <vmid>`), serializzato con chiavi ordinate alfabeticamente per diff puliti e sintassi `key: value` allineata a `/etc/pve/local/qemu-server/<vmid>.conf` di Proxmox VE:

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

- **Nomi VM in stile Proxmox VE:** se alla creazione non viene specificato un nome, `lab` assegna automaticamente `name: vm-<vmid>` (es. `vm-10`), modificabile o ripristinabile anche a caldo con `sudo lab set 10 --name ...` o `sudo lab set 10 --delete name`.
- **Variabili UEFI persistenti dedicate:** alla creazione della VM, il template `*_VARS*.fd` viene copiato in `vms/<vmid>/nvram.fd` e montato come seconda unità `pflash` scrivibile (`unit=1`), così le voci di boot EFI create da `eggs sysinstall` persistono esattamente come su hardware reale.
- **Espansione sicura del disco `qcow2`:** quando si aumenta la dimensione del disco (a VM spenta, con `sudo lab set <vmid> --size 32G` o dalla scheda *Hardware*), `labdaemon` ridimensiona `disk.qcow2` tramite `qemu-img resize` e rifiuta qualsiasi riduzione (`shrink`) per prevenire corruzioni del filesystem.
- **Integrazione nativa con `spice-vdagent` ed `eggs adapt`:** `BuildQemuArgs` collega sempre una scheda grafica `bochs-display` (o `virtio-gpu-pci`, default `1280x720`), controller USB `qemu-xhci` (`usb-kbd`, `usb-tablet`), `virtio-rng-pci` e il canale seriale `com.redhat.spice.0` (`vdagent`), consentendo la condivisione degli appunti e il ridimensionamento dinamico dello schermo con `eggs adapt`.

---

## 🔒 3. Sicurezza, autenticazione, task `UPID`, routing multi-nodo e QMP

1. **Separazione dei privilegi e isolamento dei segreti (`priv/` e `ssl/`):**
   - `labdaemon` (`root`) custodisce le chiavi private Ed25519, gli utenti `@lab` e gli hash dei token API in `/var/lib/penguins-lab/priv/` (`0700`), esponendo a `labproxy` (`www-data`) soltanto le chiavi pubbliche di verifica e il certificato TLS in `/var/lib/penguins-lab/ssl/` (`0750`, `root:www-data`).
   - `labproxy` valida autonomamente ticket Ed25519 e `CSRFPreventionToken` (sulle richieste mutanti `POST`/`PUT`/`DELETE`) prima ancora di inoltrare qualsiasi chiamata a `127.0.0.1:7085`.
2. **Coesistenza dei cookie con Proxmox VE (`LABAuthCookie` vs `PVEAuthCookie`) e `PVEAPIToken`:**
   - Nei browser i cookie non sono isolati per porta TCP: per evitare che una sessione Proxmox VE su `:8006` e una sessione Penguins Lab su `:7006` sullo stesso host si sovrascrivano a vicenda, `labproxy` emette **`LABAuthCookie`**, pur continuando ad accettare `PVEAuthCookie` come fallback per client API/CLI compatibili con Proxmox, oltre all'header stateless `Authorization: PVEAPIToken=<user>@<realm>!<tokenid>=<secret>`.
3. **Routing multi-nodo (`nodes.json`):**
   - `labproxy` può inoltrare in modo trasparente le richieste `/api2/json/nodes/<peer>/...` verso altri host Penguins Lab elencati in `/var/lib/penguins-lab/nodes.json`, applicando la protezione anti-loop `PVEDisableProxy` e la verifica dell'impronta SHA-256 del certificato TLS del nodo remoto (`fingerprint`):
     ```json
     [
       {
         "node": "lab-arm64",
         "address": "192.168.1.21:7006",
         "fingerprint": "AA:BB:CC:..."
       }
     ]
     ```
4. **Porte VM solo loopback e protocollo QMP nativo (`0600`):**
   - I forward SLIRP SSH (`127.0.0.1:2201–2299`) e i server grafici SPICE (`127.0.0.1:5901–5999`) effettuano il bind solo su `127.0.0.1` con `-display none`; i processi QEMU vengono avviati sotto `umask 0077` in `run/` (`0700`) con permessi **`0600`** su `run/<vmid>.qmp` e `run/<vmid>.log`.
   - In `internal/vm/qmp.go`, `labdaemon` dialoga direttamente in JSON con il socket QMP per l'hot-swap del drive `cdrom0` (`blockdev-change-medium` ed `eject`), la telemetria live (`query-status`, `query-block`) e i comandi `system_powerdown` / `system_reset`.
5. **Motore di task asincroni `UPID` a 9 campi (`internal/tasks/`):**
   - Tutte le operazioni sul ciclo di vita (`qmcreate`, `qmstart`, `qmstop`, `qmshutdown`, `qmreboot`, `qmconfig`, `qmdestroy`) generano un identificatore conforme allo standard a 9 campi di Proxmox VE:
     `UPID:<node>:<pid_hex8>:<pstart_hex8_9>:<starttime_hex8>:<type>:<id>:<user>:`
   - I log completi di ogni worker vengono persistiti in directory sharded `/var/lib/penguins-lab/tasks/<0-F>/<UPID>` con stato finale `TASK OK` o `TASK ERROR: ...`, consentendo lo streaming live sia da CLI sia dalla finestra modale *Task Viewer* della Web UI.

---

## 🖥️ 4. Web UI HTTPS incorporata (13 lingue) e API REST `/api2/`

L'interfaccia web servita in HTTPS su `:7006` riprende fedelmente l'ergonomia di Proxmox VE:

- **Login `@pam`/`@lab`, barra superiore e 13 lingue:** finestra di autenticazione con scelta del reame (*Linux PAM* o *Penguins Lab*) e della lingua, titolo dinamico `<hostname>: lab`, badge dell'utente autenticato (`root@pam`), pulsante rapido **Create VM**, **Logout** e commutazione istantanea tra **13 lingue** (`Deutsch`, `English`, `Español`, `Français`, `Italiano`, `Polski`, `Português`, `Български`, `Русский`, `Українська`, `日本語`, `中文` e `فارسی` con layout **RTL** automatico).
- **Albero *Server View* e menu contestuali con tasto destro:** selezione del nodo host o delle VM (`01–99`), rinomina inline della VM e menu contestuali completi su tasto destro sia per le singole VM (*Start*, *Shutdown*, *Stop*, *Reboot*, *Console*, *Rename*, *Delete*) sia per il nodo host (*Create VM*, *Bulk Start*, *Bulk Shutdown*).
- **Schede contestuali per nodo e VM:**
  1. **Summary:** indicatori grafici live di stato, acceleratore (`KVM`/`TCG`), uptime, utilizzo CPU, memoria e disco `qcow2`, comando SSH copiabile con un clic e apertura diretta della console SPICE (`.vv`).
  2. **Console/Log:** visualizzatore dell'output della console seriale (`run/<vmid>.log`), indispensabile per diagnosticare early-boot, initramfs e kernel su `arm64`, `loong64` e `riscv64`.
  3. **Hardware:** montaggio, sostituzione ed espulsione **live** della ISO CD-ROM tramite QMP (anche a VM accesa) e modifica a VM ferma di vCPU (`1–64`), RAM ed espansione del disco `qcow2`.
  4. **Options:** modifica del nome VM (anche a caldo), dell'ordine di boot (`ide2;scsi0` / `scsi0;ide2`) e della porta SSH inoltrata.
  5. **ISO Storage** *(sul nodo host)* e **Task History:** inventario delle immagini `.iso` disponibili con suggerimento dell'architettura (`arch_hint`) e cronologia completa delle attività del nodo o della singola VM.
- **Pannello inferiore *Tasks* ridimensionabile (`UPID`):** cassetto inferiore richiudibile e ridimensionabile tramite trascinamento; un **doppio clic** su qualsiasi riga `UPID` apre il visualizzatore del log live del task.

### Riepilogo degli endpoint API REST (`/api2/json/...` e `/api2/spiceconfig/...`)

Tutte le risposte JSON seguono l'involucro standard di Proxmox VE (`{"data": ...}`):

| Metodo e percorso | Descrizione |
| :--- | :--- |
| `GET /api2/json/version` | Versione CalVer e identificativo release di `penguins-lab`. |
| `GET /api2/json/i18n` e `GET /api2/json/i18n/{lang}` | Catalogo localizzato delle stringhe UI (endpoint pubblico, fallback su `en`). |
| `GET /api2/json/access/domains` | Elenco dei reami di autenticazione supportati (`pam` e `lab`, endpoint pubblico). |
| `POST /api2/json/access/ticket` | Autentica un utente `@pam` o `@lab` (o rinnova un ticket valido) restituendo `ticket` (`LABAuthCookie`) e `CSRFPreventionToken`. |
| `GET\|POST /api2/json/access/users` e `DELETE .../users/{userid}` | Elenca, crea/aggiorna ed elimina gli utenti del reame `@lab`. |
| `GET /api2/json/access/users/{userid}/token` | Elenca i token API associati a `{userid}`. |
| `POST\|DELETE /api2/json/access/users/{userid}/token/{tokenid}` | Crea (restituendo una sola volta il segreto `PVEAPIToken`) o revoca un token API. |
| `GET /api2/json/nodes` | Elenco del nodo locale (con metriche live CPU/RAM/uptime) e degli eventuali nodi peer registrati in `nodes.json`. |
| `GET /api2/json/nodes/{node}/status` | Telemetria completa del nodo host, stato `/dev/kvm` e matrice delle 4 architetture con runtime (`local`/`system`) e prossimo VMID libero. |
| `GET /api2/json/nodes/{node}/qemu` | Elenco di tutte le VM (`01–99`) sul nodo e relative metriche live (`status`, `uptime`, `cpu`, `mem`, `maxmem`, `disk`, `maxdisk`, `qmp_status`, `iso`). |
| `POST /api2/json/nodes/{node}/qemu` | Avvia il task asincrono `qmcreate` per creare una nuova VM (con avvio immediato opzionale) e restituisce il relativo `UPID`. |
| `GET /api2/json/nodes/{node}/qemu/{vmid}/status/current` | Stato corrente e telemetria live di una singola VM. |
| `GET /api2/json/nodes/{node}/qemu/{vmid}/config` | Configurazione completa della VM e contenuto grezzo di `<vmid>.conf` (`raw`). |
| `PUT\|POST /api2/json/nodes/{node}/qemu/{vmid}/config` | Aggiorna `<vmid>.conf` (`PUT` sincrono, `POST` asincrono con ritorno `UPID`), inclusi `name`, `--delete`, risorse hardware e hot-swap live di `ide2`/`iso` via QMP. |
| `POST /api2/json/nodes/{node}/qemu/{vmid}/status/{start,stop,shutdown,reboot}` | Esegue le azioni sul ciclo di vita della VM come worker asincroni (`qmstart`, `qmstop`, `qmshutdown`, `qmreboot`) restituendo l'`UPID`. |
| `DELETE /api2/json/nodes/{node}/qemu/{vmid}` | Elimina una VM ferma tramite worker asincrono `qmdestroy` restituendo l'`UPID`. |
| `POST /api2/json/nodes/{node}/qemu/{vmid}/spiceproxy` *(e `GET\|POST /api2/spiceconfig/...`)* | Genera i parametri o scarica direttamente il file `.vv` (`application/x-virt-viewer`) per la console grafica SPICE. |
| `GET /api2/json/nodes/{node}/qemu/{vmid}/serial-log` | Restituisce il contenuto del log della console seriale `run/<vmid>.log`. |
| `GET /api2/json/nodes/{node}/storage` e `.../storage/{storage}/content` | Elenca gli storage configurati (`iso`, `vms`) e i volumi `.iso` / `.qcow2` con dimensione e `arch_hint`. |
| `GET /api2/json/nodes/{node}/tasks` | Cronologia dei task `UPID` del nodo (attivi e completati). |
| `GET /api2/json/nodes/{node}/tasks/{upid}/{status,log}` e `DELETE .../{upid}` | Stato in tempo reale, righe di log paginate e richiesta di annullamento di uno specifico worker `UPID`. |
