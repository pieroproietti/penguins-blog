---
sidebar_position: 1
title: Introduzione a Penguins' Eggs
description: La suite universale in Go puro (CGO_ENABLED=0) per la rimasterizzazione live, l'installazione su disco e il provisioning dichiarativo di qualsiasi distribuzione Linux.
---

import Translations from '@site/src/components/Translations';

<Translations />

# 🥚 Penguins' Eggs: il motore universale di rimasterizzazione

**`penguins-eggs`** è la suite universale di terza generazione scritta interamente in **Go puro (`CGO_ENABLED=0`)**, a zero dipendenze esterne o librerie C, progettata per trasformare un sistema Linux vivo in un'immagine ISO live ibrida avviabile (UEFI + BIOS), pronta per viaggiare su chiavetta USB, rete o disco fisso ed essere installata tramite **Krill** (TUI / non presidiata) o **Calamares** (GUI).

Non servono più repository dedicati né pacchetti nativi `.deb`, `.rpm`, `PKGBUILD` o `APKBUILD`: un singolo eseguibile statico auto-contenuto per architettura (**`eggs-setup-<versione>-<arch>`** per `amd64`, `arm64` e `riscv64`, compatibile sia con `glibc` che con `musl`) installa atomicamente sul sistema i tre strumenti complementari dell'ecosistema e i completamenti automatici per `bash`, `zsh` e `fish`:

- **`eggs`** — il motore di rilevamento (`eggs detect`), verifica automatica dei prerequisiti (`eggs prerequisites`), produzione di ISO live standard, clonate o cifrate LUKS2 (`eggs produce`), installazione su disco (`eggs sysinstall`) e server **MCP** per agenti IA (`eggs mcp`);
- **[`chef`](../chef/index.md)** — il motore dichiarativo a ricette YAML (`chef [ricetta]...`) per assemblare ambienti desktop, *costumes* e workstation a partire da una base minimale `naked`;
- **[`wizard`](./wizard.md)** — il cruscotto interattivo TUI a schermata singola pensato per facilitare l'uso di `eggs` (`eggs produce`) ai nuovi utenti, con anteprima del comando CLI in tempo reale.

Supporta nativamente le principali distribuzioni Linux (**Alpine, Arch Linux, CachyOS, Garuda, BigLinux, Manjaro, Debian, Devuan, Ubuntu, Linux Mint, openKylin, Fedora, RHEL, Rocky, AlmaLinux, openEuler, openSUSE Tumbleweed e Leap**) su architetture **`amd64`**, **`arm64`** e **`riscv64`**.

---

## 🧭 Percorso di lettura

### 1. Filosofia e visione
- **[Manifestum: un famoso dialogo...](./manifestum.md)** — Salviati, Sagredo e Simplicio discutono di materia, silicio ed evoluzione del software.
- **[Genesi e filosofia di Eggs](./1.md)** — Dall'evoluzionismo dei sistemi operativi alla terza riscrittura in Go puro, il principio di trasparenza e la strategia basata sul rilevamento delle capacità.
- **[La triade statica: Eggs, Chef e Wizard](./2.md)** — Come cooperano i tre eseguibili statici distribuiti da `eggs-setup`.

### 2. Manuale utente e amministratore di sistema
- **[Guida rapida: dal sistema installato alla ISO live in 5 passi](./quickstart.md)** — Dall'esecuzione di `eggs-setup` fino alla produzione e all'avvio della prima ISO live o di un clone.
- **[Wizard: il cruscotto interattivo TUI](./wizard.md)** — L'interfaccia guidata che semplifica `eggs produce` per chi muove i primi passi con `eggs`.
- **[Riferimento dei comandi (CLI)](./reference.md)** — Guida completa a `eggs-setup`, `eggs detect`, `eggs prerequisites`, `eggs produce`, `eggs sysinstall`, `eggs config`, `eggs tools`, `eggs cleanup`, `eggs destroy`, `eggs export` ed `eggs mcp`.
- **[Chromebook: dare nuova vita al ferro rigido](./fixit.md)** — Rigenerazione di hardware vincolato o con storage eMMC ridotto tramite immagini `naked` e `krill`.

### 3. Architettura interna e sviluppo (`src/`)
Il percorso architetturale ripercorre i quattro stadi costruttivi del monorepo in Go puro:
1. **[Panoramica: la suite statica in Go puro](./architecture/1.md)** — I quattro binari statici (`eggs`, `chef`, `wizard`, `eggs-setup`), il grafo aciclico dei package e la compilazione da sorgente.
2. **[Rilevamento delle capacità e assi ortogonali (`src/detect`)](./architecture/2.md)** — Le interfacce `PackageManager`, `InitramfsDriver` e `SELinuxStatus`, l'ordine di priorità dei driver e i 10 profili `testdata/roots/`.
3. **[Motore di basso livello, OverlayFS ed Eternit (`src/sys`)](./architecture/3.md)** — Syscall dirette al kernel Linux, i quattro livelli di sicurezza di `Eternit`, il bootstrap isolato di `liveroot` e il rilevamento SquashFS `zstd`.
4. **[La pipeline di rimasterizzazione (`src/ovary`)](./architecture/4.md)** — I 7 passi di `Produce`, prerequisiti a runtime, sanitizzazione utenti con hash `$6$` SHA-512 in Go puro, isolamento `mkinitcpio`, paracadute `OA-SIDECAR` per Alpine e cifratura LUKS2.
5. **[Installazione su disco: Krill, Calamares e SELinux (`src/krill`)](./architecture/5.md)** — Partizionamento TUI/unattended, finalizzatore unificato *Detect-first*, generazione dinamica di Calamares e ripristino SELinux *Kamikaze*.
6. **[Server MCP e telemetria Census (`src/mcp`, `src/census`)](./architecture/6.md)** — Il server JSON-RPC 2.0 integrato per gli agenti IA e la telemetria anonima con tracciamento di lignaggio `parent_id`.
7. **[Integrazione continua: la fucina Furnace](./ci/1.md)** — Test istantanei su rootfs simulati e collaudo end-to-end su 10 snapshot Proxmox VE.
