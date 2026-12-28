---
sidebar_position: 1
title: Introduzione a Penguins Lab
description: Orchestratore leggero in Go per laboratori di macchine virtuali QEMU, con Web UI in stile Proxmox, ascolto locale predefinito su 127.0.0.1 e hot-swap di CD-ROM/ISO tramite QMP.
---

import Translations from '@site/src/components/Translations';

<Translations />

# 🧪 Penguins Lab: il laboratorio virtuale QEMU essenziale

Chi sviluppa, personalizza o rimasterizza distribuzioni Linux passa gran parte del proprio tempo a collaudare immagini ISO: avviare una sessione live, verificare il boot UEFI o BIOS, provare un'installazione su disco, espellere il supporto virtuale e controllare il primo riavvio del sistema installato.

Allestire un intero cluster di virtualizzazione su una workstation di sviluppo è spesso sproporzionato, mentre lanciare lunghe righe di comando `qemu-system-*` a mano finisce per rallentare proprio le prove più frequenti.

**`penguins-lab`** nasce per colmare esattamente questo spazio: un **orchestratore leggero in Go per laboratori di macchine virtuali QEMU**, dotato di una **Web UI familiare in stile Proxmox** ridotta all'essenziale, sicuro per impostazione predefinita e capace di cambiare immagini ISO a caldo tramite **QMP**.

---

## 🎯 I pilastri di Penguins Lab

| Caratteristica | Filosofia progettuale |
| :--- | :--- |
| **Motore leggero in Go per QEMU** | Binario snello scritto in Go per orchestrare macchine virtuali QEMU locali senza demoni invasivi o infrastrutture pesanti. |
| **Web UI in stile Proxmox, ridotta all'essenziale** | Un'interfaccia web familiare ed ergonomica, spogliata della complessità enterprise e focalizzata sulle tre azioni che contano davvero in laboratorio: **`create`**, **`start`** e **`stop`**. |
| **Sicurezza locale predefinita (`127.0.0.1`)** | Per impostazione predefinita il servizio effettua il bind esclusivamente su **`127.0.0.1`** (loopback locale), impedendo qualsiasi esposizione involontaria del pannello di controllo sulla rete locale o pubblica. |
| **Hot-swap live di CD-ROM e ISO via QMP** | Comunicando direttamente con il socket **QMP** (*QEMU Machine Protocol*), consente di montare, sostituire o espellere file ISO nel lettore CD-ROM virtuale a macchina accesa, senza riavviare o ricreare la VM. |

---

## 🖥️ Anteprima dell'interfaccia

![Interfaccia web di penguins-lab: albero delle macchine virtuali QEMU in stile Proxmox, comandi essenziali create, start e stop, bind locale su 127.0.0.1 e pannello di hot-swap live delle ISO tramite QMP](/img/penguins-lab.png)

---

## 🔄 Il ciclo di collaudo con Eggs, Chef e Wizard

`penguins-lab` chiude in modo naturale il cerchio di lavoro locale accanto alla suite statica [`eggs-setup`](../eggs/quickstart.md):

1. **Forgiatura e produzione della ISO:** si modella il sistema con [`chef`](../chef/index.md) e si genera l'immagine live ibrida con `sudo eggs produce` (oppure guidati da [`wizard`](../eggs/wizard.md)).
2. **Avvio immediato in laboratorio (`create` / `start`):** dalla Web UI locale (`127.0.0.1`) si crea o si avvia una VM QEMU di test in pochi secondi.
3. **Cambio ISO a caldo tramite QMP:** si innesta o si aggiorna l'immagine `.iso` appena prodotta direttamente a caldo via **QMP**, si verifica l'installazione con **Krill** o **Calamares** (`sudo eggs sysinstall`) e si espelle il CD-ROM virtuale al volo per collaudare subito il sistema installato.

---

## 🔗 Risorse e documentazione correlata

- **Codice sorgente e rilasci (`penguins-lab`):** [github.com/pieroproietti/penguins-lab](https://github.com/pieroproietti/penguins-lab)
- **[Manuale di Penguins' Eggs (`eggs`)](../eggs/index.md)** — Rimasterizzazione live universale, installazione su disco Krill/Calamares e server MCP.
- **[Manuale di Penguins Chef (`chef`)](../chef/index.md)** — Provisioning dichiarativo YAML, *costumes* e generazione di script POSIX.
- **[Guida a Wizard (`wizard`)](../eggs/wizard.md)** — Cruscotto interattivo TUI per facilitare `eggs produce` ai nuovi utenti.
