---
sidebar_position: 1
title: Introduzione a Penguins Lab
description: Orchestratore multi-architettura QEMU/KVM in stile Proxmox VE scritto in Go puro (labdaemon + labproxy + lab), con Web UI HTTPS su porta 7006, autenticazione @pam/@lab, task UPID e hot-swap live delle ISO via QMP.
---

import Translations from '@site/src/components/Translations';

<Translations />

# 🧪 Penguins Lab: l'orchestratore multi-architettura QEMU/KVM in stile Proxmox VE

Chi sviluppa, personalizza o rimasterizza distribuzioni Linux con `penguins-eggs` trascorre gran parte del proprio tempo a collaudare immagini ISO su più architetture: avviare una sessione live, verificare il boot UEFI, provare un'installazione su disco con **Krill** o **Calamares**, espellere il supporto ottico virtuale e controllare il primo riavvio del sistema installato.

Allestire un intero nodo Proxmox VE dedicato sulla propria workstation è spesso eccessivo, mentre invocare a mano lunghe righe di comando `qemu-system-*` per `amd64`, `arm64`, `loong64` e `riscv64` finisce per rallentare proprio i cicli di collaudo più frequenti.

**`penguins-lab`** (controllato da terminale con il comando **`lab`**) nasce per colmare esattamente questo spazio: un **orchestratore multi-architettura QEMU/KVM in stile Proxmox VE**, scritto in **Go puro (`CGO_ENABLED=0`)**, senza alcuna dipendenza da Node.js/npm, Perl o database esterni, con l'intera Web UI incorporata tramite `//go:embed` e un'architettura a privilegi separati (**`labdaemon` + `labproxy` + `lab`**) modellata direttamente su `pvedaemon`, `pveproxy` e `qm`/`pvesh`.

---

## 🎯 I pilastri progettuali di Penguins Lab

| Caratteristica | Filosofia progettuale |
| :--- | :--- |
| **Architettura a privilegi separati (`labdaemon` + `labproxy` + `lab`)** | Replica in Go puro il modello di sicurezza di Proxmox VE: **`labdaemon`** gira come `root` esclusivamente in loopback (`127.0.0.1:7085` e socket Unix `run/labdaemon.sock` con verifica kernel `SO_PEERCRED`), **`labproxy`** gira senza privilegi (`www-data`) esponendo la Web UI e l'API REST `/api2/json/...` in **HTTPS su `:7006`** con certificato TLS ECDSA P-256 auto-generato (e routing multi-nodo `nodes.json`), mentre **`lab`** è un client CLI leggero locale o remoto senza logica duplicata. |
| **Autenticazione `@pam` & `@lab`, `LABAuthCookie` e `PVEAPIToken`** | Supporta nativamente gli account Linux di sistema `/etc/shadow` (**`@pam`**) e utenti dedicati (**`@lab`**), emettendo ticket firmati **Ed25519** con protezione `CSRFPreventionToken`. Nelle sessioni browser usa il cookie **`LABAuthCookie`** per non entrare mai in collisione con `PVEAuthCookie` di un nodo Proxmox VE sulla porta `:8006`, oltre a supportare token stateless **`PVEAPIToken`** per automazione e CLI remota. |
| **Quattro architetture UEFI (`KVM` + fallback `TCG`)** | Orchestrazione nativa e cross-architettura per **`amd64`** (`10–19`), **`arm64`** (`20–29`), **`loong64`** (`30–39`) e **`riscv64`** (`40–49`): attiva automaticamente `-enable-kvm -cpu host` quando l'host coincide con il guest e `/dev/kvm` è accessibile, ripiegando in modo trasparente sull'emulazione **TCG** per le architetture ospiti differenti. |
| **Simmetria senza conflitti con Proxmox VE** | Utilizza l'intervallo VMID **`01–99`** (lasciando `100+` a Proxmox VE), file `<vmid>.conf` in sintassi Proxmox VE (`lab config`, `lab set`), la porta HTTPS **`7006`** (Proxmox usa `8006`), la cartella ISO condivisa `/var/lib/vz/template/iso/` e una guardia automatica in `lab setup` che estrae i pacchetti `.deb` mancanti nel runtime isolato `/usr/lib/penguins-lab/runtime/` senza mai alterare `pve-qemu-kvm`. |
| **Isolamento loopback delle VM (`127.0.0.1`) e socket QMP `0600`** | Il demone privilegiato (`127.0.0.1:7085`), i forward SSH (`127.0.0.1:2201–2299`) e i server grafici SPICE (`127.0.0.1:5901–5999`) effettuano il bind **esclusivamente su `127.0.0.1`** con `-display none` e socket Unix QMP/daemon protetti da permessi **`0600`**. Anche `labproxy` (`0.0.0.0:7006`) può essere ristretto al solo loopback tramite `--bind 127.0.0.1:7006`. |
| **Task asincroni `UPID`, hot-swap ISO via QMP e Web UI in 13 lingue** | Ogni azione sul ciclo di vita delle VM è tracciata da worker asincroni **`UPID`** a 9 campi (`tasks/<0-F>/<UPID>`) con streaming live dei log su CLI e Web UI; ogni VM espone un lettore `cdrom0` controllato via **QMP** per inserire o espellere `.iso` a macchina accesa; l'interfaccia web in **13 lingue** (incluso RTL persiano) offre rinomina inline e menu contestuali con tasto destro su nodi e VM. |

---

## 🖥️ Anteprima dell'interfaccia

![Interfaccia web HTTPS di penguins-lab: albero delle macchine virtuali QEMU in stile Proxmox VE, autenticazione @pam/@lab su porta 7006, menu contestuali, task asincroni UPID a 9 campi e hot-swap live delle ISO tramite QMP](/img/penguins-lab.png)

---

## 🔄 Il ciclo di collaudo con Eggs, Chef e Wizard

`penguins-lab` completa il flusso di sviluppo locale e remoto accanto alla suite statica [`eggs-setup`](../eggs/quickstart.md) (pur essendo distribuito in modo indipendente tramite il proprio installer statico `lab-setup-<version>-<arch>`):

1. **Forgiatura e produzione della ISO:** si modella il sistema con [`chef`](../chef/index.md) e si genera l'immagine live ibrida con `sudo eggs produce` (oppure tramite il cruscotto TUI [`wizard`](../eggs/wizard.md)), salvandola o esportandola in `/var/lib/vz/template/iso/`.
2. **Creazione, configurazione e avvio multi-architettura:** dalla Web UI su `https://127.0.0.1:7006` (o `https://<ip-host>:7006`) oppure da terminale con `sudo lab create amd64 eggs --iso egg-of_debian-colibri.iso && sudo lab start 10` si avvia istantaneamente la macchina virtuale UEFI, collegandosi in grafica SPICE (`lab connect 10`, con ridimensionamento automatico tramite `eggs adapt` nel guest) o via SSH (`lab ssh 10 live`).
3. **Installazione e cambio ISO a caldo tramite QMP:** eseguita l'installazione su disco con `sudo eggs sysinstall`, si espelle il CD-ROM virtuale a caldo (`sudo lab eject 10` o pulsante *Eject* nella scheda *Hardware*) e si riavvia la VM (`sudo lab reboot 10`) per collaudare subito il primo boot UEFI da disco `qcow2` (incluso l'eventuale ciclo SELinux *Kamikaze*).

---

## 🗺️ Esplora il manuale di Penguins Lab

- **[Installazione, layout FHS e guida rapida](./1-installazione-e-quickstart.md)** — L'installer statico `lab-setup-<arch>`, i servizi systemd `labdaemon` e `labproxy` (e l'avvio standalone `sudo lab web start`), la struttura FHS completa, la guardia isolata su host Proxmox VE, il primo collaudo in 5 passi e la disinstallazione pulita.
- **[Riferimento completo dei comandi CLI (`lab`)](./2-riferimento-cli.md)** — Sintassi `<vmid>` e `<arch> <name>`, configurazione in stile Proxmox (`lab set`, `lab rename`, `lab config`), ciclo di vita VM, hot-swap ISO QMP, gestione utenti `@lab` e token `PVEAPIToken`, controllo remoto HTTPS senza `sudo` e tunneling SSH per SPICE/SSH.
- **[Architettura multi-arch, Web UI, API REST e QMP](./3-architettura-web-e-qmp.md)** — La separazione dei privilegi `labdaemon`/`labproxy`, l'autenticazione Ed25519 e il routing multi-nodo `nodes.json`, la matrice delle 4 architetture UEFI, i file `<vmid>.conf`, i task `UPID` a 9 campi, i socket QMP `0600` e la tabella completa degli endpoint `/api2/json/...`.

---

## 🔗 Risorse correlate

- **Codice sorgente e rilasci (`penguins-lab`):** [github.com/pieroproietti/penguins-lab](https://github.com/pieroproietti/penguins-lab)
- **[Manuale di Penguins' Eggs (`eggs`)](../eggs/index.md)** — Rimasterizzazione live universale, installazione su disco Krill/Calamares e server MCP.
- **[Manuale di Penguins Chef (`chef`)](../chef/index.md)** — Provisioning dichiarativo YAML, *costumes* e generazione di script POSIX.
- **[Guida a Wizard (`wizard`)](../eggs/wizard.md)** — Cruscotto interattivo TUI per facilitare `eggs produce` ai nuovi utenti.
