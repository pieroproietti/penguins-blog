---
sidebar_position: 4
title: Architettura multi-arch, Web UI, API REST e QMP
description: Matrice delle 4 architetture UEFI, formato Proxmox VE <vmid>.conf, sicurezza 127.0.0.1 e socket 0600, protocollo QMP, Web UI incorporata in 13 lingue e API REST.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Architettura multi-arch, Web UI, API REST e QMP

`penguins-lab` è progettato attorno a un'architettura modulare in **Go puro (`CGO_ENABLED=0`)** in cui l'eseguibile principale (`cmd/lab`) e l'installer statico (`cmd/lab-setup`) condividono una base di codice compatta, priva di database esterni e completamente verificata da unit test:

- **`internal/config`**: allocazione deterministica dei VMID (`01–99`), risoluzione dei percorsi FHS, parser/serializzatore `<vmid>.conf` in formato Proxmox VE e caricamento dei profili YAML `archs/<arch>/arch.yaml`.
- **`internal/vm`**: risoluzione del runtime QEMU/UEFI (isolato o di sistema), generazione degli argomenti `qemu-system-*`, accelerazione KVM con fallback TCG, client nativo **QMP** su Unix socket e metriche live da `/proc`.
- **`internal/setup` e `internal/install`**: diagnostica pacchetti/KVM, estrazione `.deb` isolata con guardia per Proxmox VE e installazione/disinstallazione atomica FHS.
- **`internal/web` e `internal/i18n`**: server HTTP REST, asset statici incorporati (`//go:embed static/*`), registro task in stile Proxmox (`UPID:...`) e cataloghi di traduzione incorporati in **13 lingue**.

---

## 🧭 1. Matrice delle 4 architetture e simmetria con Proxmox VE

Per convivere sullo stesso host con Proxmox VE senza alcuna collisione di ID o di porte TCP, `penguins-lab` riserva a sé l'intervallo di VMID **`01–99`** (formattati a due cifre `%02d`, lasciando `100+` a Proxmox VE) suddiviso per architettura, e calcola in modo deterministico le porte locali di ogni VM:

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

Ogni macchina virtuale è descritta da un singolo file di testo leggibile in `/var/lib/penguins-lab/qemu-server/<vmid>.conf`, serializzato con chiavi ordinate alfabeticamente per diff puliti e sintassi `key: value` allineata a `/etc/pve/local/qemu-server/<vmid>.conf` di Proxmox VE:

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

- **Variabili UEFI persistenti dedicate:** alla creazione della VM, il template `*_VARS*.fd` viene copiato in `vms/<vmid>/nvram.fd` e montato come seconda unità `pflash` scrivibile (`unit=1`), così le voci di boot EFI create da `eggs sysinstall` persistono esattamente come su hardware reale.
- **Espansione sicura del disco `qcow2`:** quando si aumenta `disk_size` (a VM spenta, dalla scheda *Hardware* o via API REST), `lab` ridimensiona automaticamente `disk.qcow2` tramite `qemu-img resize` e rifiuta qualsiasi tentativo di riduzione (`shrink`) per prevenire corruzioni del filesystem.
- **Integrazione nativa con `spice-vdagent` ed `eggs adapt`:** `BuildQemuArgs` collega sempre una scheda grafica `bochs-display` (o `virtio-gpu-pci`, default `1280x720`), controller USB `qemu-xhci` (`usb-kbd`, `usb-tablet`), `virtio-rng-pci` e il canale seriale `com.redhat.spice.0` (`vdagent`), consentendo la condivisione degli appunti e il ridimensionamento dinamico dello schermo con `eggs adapt`.

---

## 🔒 3. Modello di sicurezza locale e protocollo QMP

`penguins-lab` adotta un perimetro di sicurezza **local-by-default** su ogni livello:

1. **Nessuna porta esposta in rete:** Web UI (`127.0.0.1:7006`), port-forward SLIRP SSH (`hostfwd=tcp:127.0.0.1:<2200+vmid>-:22`) e server SPICE (`addr=127.0.0.1,port=<5900+vmid>`) effettuano il bind solo sull'interfaccia di loopback. L'argomento `-display none` disabilita qualunque listener VNC implicito di QEMU.
2. **Isolamento dei socket Unix QMP (`0600`):** la directory `run/` viene creata con permessi `0700`; il processo QEMU viene avviato sotto `umask 0077` protetto da mutex e `enforceQMPSocketPerms` impone esplicitamente `0600` sia sul socket `<run>/<vmid>.qmp` sia sul log seriale `<run>/<vmid>.log`.
3. **Sessione QMP nativa in Go (`internal/vm/qmp.go`):** senza dipendere da `socat` o script esterni, `lab` dialoga direttamente in JSON con il socket Unix della VM negoziando il banner iniziale e `qmp_capabilities`:
   - **Hot-swap CD-ROM (`cdrom0`):** utilizza `blockdev-change-medium` (con fallback automatico a `change` per versioni QEMU meno recenti) e `eject` (con fallback a `blockdev-open-tray` + `blockdev-remove-medium`), intercettando eventuali blocchi del carrello (`ErrQMPTrayLocked`) e ignorando gli eventi asincroni `DEVICE_TRAY_MOVED`.
   - **Telemetria e controllo stato:** interroga in tempo reale `query-status` e `query-block` (così `lab list` e la Web UI riflettono sempre la ISO effettivamente inserita nel lettore virtuale) e pilota `system_powerdown` (arresto ACPI) e `system_reset` (riavvio hardware).

---

## 🖥️ 4. Web UI incorporata (13 lingue) e API REST

L'interfaccia web servita su `http://127.0.0.1:7006` riprende l'ergonomia familiare di Proxmox VE (`/usr/share/pve-manager`), eliminando tutto ciò che non serve in un laboratorio di sviluppo locale:

- **Barra superiore e selettore i18n (13 lingue):** titolo dinamico `<hostname>: lab`, stato del nodo host, pulsante rapido **Create VM** e selettore istantaneo tra **13 lingue integrate** (`Deutsch`, `English`, `Español`, `Français`, `Italiano`, `Polski`, `Português`, `Български`, `Русский`, `Українська`, `日本語`, `中文` e `فارسی` con commutazione automatica del layout **RTL**).
- **Albero *Server View* e barra contestuale:** selezione immediata del nodo host o di qualsiasi VM (`01–99`), con pulsanti contestuali **Start**, menu diviso **Stop / Shutdown / Reboot / Force Stop**, **Console** (scaricamento immediato del descrittore SPICE `.vv` per `remote-viewer`) e **Delete**.
- **Tre schede essenziali per ogni VM:**
  1. **Summary:** indicatori grafici in tempo reale di stato, acceleratore (`KVM`/`TCG`), uptime, utilizzo CPU, memoria RSS/allocata e dimensione del disco `qcow2`.
  2. **Hardware:** montaggio, sostituzione ed espulsione **live** della ISO CD-ROM tramite QMP (anche a VM accesa) e modifica a VM ferma di vCPU (`1–64`), RAM, espansione disco `qcow2`, porta SSH e ordine di boot (`ide2;scsi0` oppure `scsi0;ide2`).
  3. **Logs:** visualizzatore diretto dell'output della console seriale (`run/<vmid>.log`), prezioso per diagnosticare early-boot, initramfs e kernel su architetture come `arm64` e `riscv64`.
- **Cassetto inferiore *Tasks* (`UPID`):** cronologia richiudibile delle ultime operazioni (`qmcreate`, `qmstart`, `qmstop`, `qmreboot`, `qmconfig`, `qmdestroy`) identificate nello stile Proxmox `UPID:<nodo>:<seq>:<tipo>:<vmid>`.

### Riepilogo degli endpoint API REST

Tutte le risposte sono in formato JSON (`Content-Type: application/json`):

| Metodo e percorso | Descrizione |
| :--- | :--- |
| `GET /api/host` | Stato del nodo host (CPU, RAM, uptime, disponibilità `/dev/kvm`) ed elenco delle 4 architetture con stato runtime (`local` / `system`), range VMID e prossimo VMID libero. |
| `GET /api/vms` | Elenco completo delle VM e relative metriche live (campi compatibili con la semantica guest di Proxmox VE: `status`, `uptime`, `cpu`, `cpus`, `mem`, `maxmem`, `disk`, `maxdisk`, `qmp_status`, `iso`). |
| `POST /api/vms` | Crea una nuova VM (`arch`, `profile`, `vmid`, `disk_size`, `ram`, `smp`, `iso`, `start_after_create`). |
| `PATCH /api/vms/{vmid}` *(o `PUT`)* | Aggiorna l'hardware della VM in `<vmid>.conf`; se viene modificato solo il campo `iso`, applica il cambio o l'espulsione anche **a caldo via QMP** se la VM è in esecuzione. |
| `DELETE /api/vms/{vmid}` | Elimina definitivamente una VM ferma (`<vmid>.conf`, `disk.qcow2`, `nvram.fd`). |
| `POST /api/vms/{vmid}/start` | Avvia la VM (accetta override opzionali `iso`, `ram`, `smp` nel body JSON). |
| `POST /api/vms/{vmid}/stop` | Arresta la VM (`force`, `timeout_seconds`). |
| `POST /api/vms/{vmid}/reboot` | Riavvia a caldo la VM tramite QMP `system_reset`. |
| `POST /api/vms/{vmid}/cdrom` *(o `PUT`)* | Monta, sostituisce o espelle (`{"iso": "..."}` / `{"eject": true}`) la ISO nel drive `cdrom0` (a caldo via QMP se la VM è attiva). |
| `DELETE /api/vms/{vmid}/cdrom` *(o `POST .../cdrom/eject`)* | Espelle l'immagine ISO dal lettore CD-ROM virtuale. |
| `GET /api/vms/{vmid}/logs` | Restituisce il contenuto del log seriale `run/<vmid>.log`. |
| `GET /api/vms/{vmid}/spice` | Genera e scarica il file `.vv` (`application/x-virt-viewer`) per aprire la console grafica SPICE con `remote-viewer`. |
| `GET /api/isos` | Elenca tutte le immagini `.iso` presenti nello storage ISO configurato, con dimensione e suggerimento di architettura (`arch_hint`). |
| `GET /api/tasks` | Restituisce il registro in memoria delle ultime 100 operazioni (`UPID:...`) dal più recente. |
| `GET /api/i18n` e `GET /api/i18n/{lang}` | Restituisce il catalogo localizzato delle stringhe UI con fallback automatico sull'inglese. |
