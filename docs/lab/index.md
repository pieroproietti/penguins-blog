---
sidebar_position: 1
title: Introduzione a Penguins Lab
description: Orchestratore multi-architettura QEMU/KVM in stile Proxmox VE scritto in Go puro, con singolo binario statico lab, bind locale su 127.0.0.1 e hot-swap live delle ISO via QMP.
---

import Translations from '@site/src/components/Translations';

<Translations />

# 🧪 Penguins Lab: l'orchestratore multi-architettura QEMU/KVM in stile Proxmox VE

Chi sviluppa, personalizza o rimasterizza distribuzioni Linux con `penguins-eggs` trascorre gran parte del proprio tempo a collaudare immagini ISO su più architetture: avviare una sessione live, verificare il boot UEFI, provare un'installazione su disco con **Krill** o **Calamares**, espellere il supporto ottico virtuale e controllare il primo riavvio del sistema installato.

Allestire un intero nodo Proxmox VE dedicato sulla propria workstation è spesso eccessivo, mentre invocare a mano lunghe righe di comando `qemu-system-*` per `amd64`, `arm64`, `loong64` e `riscv64` finisce per rallentare proprio i cicli di collaudo più frequenti.

**`penguins-lab`** (invocato da terminale con il comando **`lab`**) nasce per colmare esattamente questo spazio: un **orchestratore multi-architettura QEMU/KVM in stile Proxmox VE**, scritto in **Go puro (`CGO_ENABLED=0`)**, senza alcuna dipendenza da Node.js/npm o database esterni, con l'intera Web UI incorporata tramite `//go:embed` in un **singolo binario statico**.

---

## 🎯 I pilastri progettuali di Penguins Lab

| Caratteristica | Filosofia progettuale |
| :--- | :--- |
| **Singolo binario statico e nucleo unificato** | L'eseguibile statico `lab` racchiude sia la CLI sia la Web UI con API REST, condividendo 1:1 gli stessi pacchetti interni (`internal/config`, `internal/vm`, `internal/setup`) senza logica duplicata. |
| **Quattro architetture UEFI (`KVM` + fallback `TCG`)** | Orchestrazione nativa e cross-architettura per **`amd64`** (`10–19`), **`arm64`** (`20–29`), **`loong64`** (`30–39`) e **`riscv64`** (`40–49`): attiva automaticamente `-enable-kvm -cpu host` quando l'host coincide con il guest e `/dev/kvm` è accessibile, ripiegando in modo trasparente sull'emulazione **TCG** per le architetture ospiti differenti. |
| **Simmetria senza conflitti con Proxmox VE** | Utilizza l'intervallo VMID **`01–99`** (lasciando `100+` a Proxmox VE), file `<vmid>.conf` in sintassi Proxmox VE, la porta Web UI **`7006`** (Proxmox usa `8006`), la cartella ISO condivisa `/var/lib/vz/template/iso/` e una guardia automatica che estrae i pacchetti `.deb` mancanti nel runtime isolato `/usr/lib/penguins-lab/runtime/` senza mai alterare `pve-qemu-kvm`. |
| **Sicurezza locale predefinita (`127.0.0.1` e socket `0600`)** | La Web UI (`127.0.0.1:7006`), i forward SSH (`127.0.0.1:2201–2299`) e i server grafici SPICE (`127.0.0.1:5901–5999`) effettuano il bind **esclusivamente su `127.0.0.1`** per impostazione predefinita (mai su `0.0.0.0`), con socket Unix QMP protetti da permessi `0600`. |
| **Hot-swap live di CD-ROM e ISO tramite QMP** | Ogni VM espone un lettore rimovibile persistente `cdrom0` controllato via **QMP** (*QEMU Machine Protocol*): puoi inserire, sostituire o espellere immagini `.iso` a macchina accesa sia dalla scheda *Hardware* della Web UI sia da CLI (`sudo lab cdrom`, `sudo lab eject`), mantenendo `ide2` sincronizzato in `<vmid>.conf`. |
| **Web UI multilingua in stile Proxmox VE** | Interfaccia web reattiva tradotta nativamente in **13 lingue** (incluso il supporto RTL per il persiano), completa di albero risorse, indicatori live di CPU/RAM/disco/uptime, download console SPICE `.vv`, log seriale e cassetto inferiore dei task (`UPID:...`). |

---

## 🖥️ Anteprima dell'interfaccia

![Interfaccia web di penguins-lab: albero delle macchine virtuali QEMU in stile Proxmox VE, indicatori live delle risorse, controlli create/start/stop, bind locale su 127.0.0.1:7006 e hot-swap live delle ISO tramite QMP](/img/penguins-lab.png)

---

## 🔄 Il ciclo di collaudo con Eggs, Chef e Wizard

`penguins-lab` completa il flusso di sviluppo locale accanto alla suite statica [`eggs-setup`](../eggs/quickstart.md) (pur essendo distribuito in modo indipendente tramite il proprio installer statico `lab-setup-<version>-<arch>`):

1. **Forgiatura e produzione della ISO:** si modella il sistema con [`chef`](../chef/index.md) e si genera l'immagine live ibrida con `sudo eggs produce` (oppure tramite il cruscotto TUI [`wizard`](../eggs/wizard.md)), salvandola o esportandola in `/var/lib/vz/template/iso/`.
2. **Creazione e avvio multi-architettura:** dalla Web UI su `http://127.0.0.1:7006` o con `sudo lab create amd64 eggs --iso egg-of_debian-colibri.iso && sudo lab start 10` si avvia istantaneamente la macchina virtuale UEFI, collegandosi in grafica SPICE (`lab connect 10`, con ridimensionamento automatico tramite `eggs adapt` nel guest) o via SSH (`lab connect ssh 10`).
3. **Installazione e cambio ISO a caldo tramite QMP:** eseguita l'installazione su disco con `sudo eggs sysinstall`, si espelle il CD-ROM virtuale a caldo (`sudo lab eject 10` o pulsante *Eject* nella scheda *Hardware*) e si riavvia la VM (`sudo lab reboot 10`) per collaudare subito il primo boot UEFI da disco `qcow2` (incluso l'eventuale ciclo SELinux *Kamikaze*).

---

## 🗺️ Esplora il manuale di Penguins Lab

- **[Installazione, layout FHS e guida rapida](./1-installazione-e-quickstart.md)** — L'installer statico `lab-setup-<arch>`, la compilazione da sorgente, la struttura FHS, la guardia isolata su host Proxmox VE, il primo collaudo passo passo e la disinstallazione pulita.
- **[Riferimento completo dei comandi CLI (`lab`)](./2-riferimento-cli.md)** — Sintassi `<vmid>` e `<arch> <profile>`, opzioni globali (`--home`, `--lang`), gestione ciclo di vita VM, hot-swap ISO, console SPICE/SSH, demone Web UI e accesso remoto tramite tunnel SSH.
- **[Architettura multi-arch, Web UI, API REST e QMP](./3-architettura-web-e-qmp.md)** — La matrice delle 4 architetture (`amd64`, `arm64`, `loong64`, `riscv64`), i file `<vmid>.conf`, l'hardening di rete e dei socket QMP `0600`, le 3 schede della Web UI e la tabella completa degli endpoint REST.

---

## 🔗 Risorse correlate

- **Codice sorgente e rilasci (`penguins-lab`):** [github.com/pieroproietti/penguins-lab](https://github.com/pieroproietti/penguins-lab)
- **[Manuale di Penguins' Eggs (`eggs`)](../eggs/index.md)** — Rimasterizzazione live universale, installazione su disco Krill/Calamares e server MCP.
- **[Manuale di Penguins Chef (`chef`)](../chef/index.md)** — Provisioning dichiarativo YAML, *costumes* e generazione di script POSIX.
- **[Guida a Wizard (`wizard`)](../eggs/wizard.md)** — Cruscotto interattivo TUI per facilitare `eggs produce` ai nuovi utenti.
