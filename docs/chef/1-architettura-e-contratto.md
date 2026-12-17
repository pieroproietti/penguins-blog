---
sidebar_position: 4
title: Architettura e contratto di esecuzione
description: La pipeline deterministica di src/chef/pkg/provision, la verifica pre e post-condizione, i 5 backend pacchetti e il supporto a systemd, openrc e sysvinit.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Architettura e contratto di esecuzione

Il motore interno di `penguins-chef` (`src/chef/pkg/provision/`) compila una o più ricette YAML in un piano tipizzato (`provision.Plan`) privo di interpolazioni shell arbitrarie: durante l'esecuzione diretta (`HostRunner`), ogni comando viene passato direttamente all'eseguibile di sistema come vettore di argomenti, interrogando **lo stato reale della macchina** prima e dopo ogni singolo passo.

---

## ⚙️ Il contratto di esecuzione deterministico

Quando si esegue `chef <ricetta>...`, il motore `BuildMany` + `Plan.Execute` attraversa otto fasi rigorose e si arresta immediatamente al primo errore o post-condizione non soddisfatta:

1. **Risoluzione e fusione (`Resolve` & `BuildMany`):** risolve ricorsivamente la catena di `include` (rilevando eventuali cicli), normalizza i profili (`<pkg>` + `<pkg>:<init>`) e fonde più ricette in un unico piano coerente deduplicando pacchetti, file, servizi e `sysroot`.
2. **Preflight di sicurezza (prima di qualsiasi modifica):** verifica la presenza nel `PATH` degli strumenti richiesti (`apt-get`/`pacman`/`dnf`/`zypper`/`apk`, `systemctl`/`rc-update`, `rsync`, `hostnamectl`) e convalida tutte le destinazioni su disco: **i percorsi `files` che puntano a symlink o directory vengono rifiutati preventivamente** prima ancora di toccare repository o pacchetti.
3. **Configurazione repository e aggiornamento indici:** scrive atomicamente eventuali file `repositories` e aggiorna i metadati del gestore pacchetti.
4. **Verifica disponibilità e risoluzione alternative (`|`):** controlla nei repository che **tutti** i pacchetti richiesti esistano prima di iniziare l'installazione e risolve le espressioni `pkgA | pkgB` scegliendo il primo pacchetto disponibile.
5. **Transazione atomica dei pacchetti:** filtra i pacchetti già installati, installa quelli mancanti in un'unica transazione non interattiva (`DEBIAN_FRONTEND=noninteractive`, `--noconfirm`, `-y`) e verifica a posteriori l'effettiva installazione di ciascun pacchetto.
6. **Scrittura atomica dei file (`0644`):** confronta il contenuto attuale, scrive solo i file mancanti o differenti tramite file temporaneo + rinomina nella stessa directory e rilegge il risultato per confermare la post-condizione.
7. **Gestione hostname:** se specificato, aggiorna e verifica il nome host del sistema e allinea atomicamente `/etc/hosts` per la risoluzione locale.
8. **Servizi, target e overlay `sysroot`:** abilita i servizi per il prossimo avvio (**senza avviarli forzatamente** durante la cucina, sostituendo in modo pulito l'alias `display-manager` su `pacman` e `zypper`), imposta `default_target` (es. `graphical.target`) e copia gli alberi `sysroot/` sopra `/` con `rsync` preservando permessi, ACL ed xattr **senza mai cancellare** file preesistenti.

> [!NOTE] Idempotenza reale e doppia uscita (`Execute` / `Script`)
> Rieseguire `chef` con le stesse ricette è completamente idempotente: il motore non si fida di file di stato precedenti, ma ricontrolla dal vivo pacchetti, file e servizi saltando ciò che è già conforme. Lo stesso identico oggetto `provision.Plan` alimenta sia l'esecuzione diretta su host sia il generatore di script shell POSIX (`chef -s`).

---

## 🌍 I 5 backend pacchetti e i 3 sistemi di init

`chef` condivide il rilevamento del gestore pacchetti con `src/detect/` di `eggs` e supporta nativamente tutte le principali famiglie Linux (`glibc` e `musl`):

| Chiave profilo | Distribuzioni tipiche | Verifica disponibilità e installazione |
| :--- | :--- | :--- |
| **`apt`** | Debian, Devuan, Ubuntu, Linux Mint, openKylin | `apt-get update`, verifica con `apt-cache` e stato con `dpkg-query`, installazione non interattiva con `apt-get install -y`. |
| **`pacman`** | Arch Linux, Manjaro, CachyOS, Garuda, BigLinux | Sincronizzazione `pacman -Syu --noconfirm`, verifica con `pacman -Si` e installazione con `pacman -S --noconfirm --needed`. |
| **`dnf`** | Fedora, RHEL, Rocky, AlmaLinux, openEuler | `dnf makecache`, verifica disponibilità con `dnf repoquery` / `rpm -q` e installazione con `dnf install -y` (incluso supporto alternative `\|`). |
| **`zypper`** | openSUSE Tumbleweed e Leap | `zypper --non-interactive refresh`, verifica nei repository + `rpm -q` e installazione non interattiva. |
| **`apk`** | Alpine Linux (`musl`) | `apk update`, verifica con `apk search`/`apk info -e` e installazione con `apk add`. |

### Rilevamento automatico dell'init system (`systemd`, `openrc`, `sysvinit`)
Sulla macchina reale non occorre mai specificare il sistema di init:
- **`systemd`:** rilevato tramite `/run/systemd/system`; gestisce servizi e target con `systemctl` e l'hostname con `hostnamectl`.
- **`openrc` (Alpine Linux):** rilevato automaticamente (e selezionato di default per `-s -t apk`); abilita e verifica i servizi nei runlevel con `rc-update`.
- **`sysvinit` (Devuan):** esclude automaticamente i sottoprofili `:systemd` e le chiamate a `systemctl`, affidando gli script `/etc/init.d` ai pacchetti nativi.
