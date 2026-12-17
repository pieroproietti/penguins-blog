---
sidebar_position: 1
title: Introduzione a Penguins Chef
description: Il motore dichiarativo a ricette YAML integrato nella suite penguins-eggs per plasmare sistemi Linux su misura partendo da una base naked.
---

import Translations from '@site/src/components/Translations';

<Translations />

# 👨‍🍳 Penguins Chef: cucinare il proprio Linux, ricetta per ricetta

Spesso chi crea una *respin* o allestisce un sistema Linux su misura compie il percorso al contrario: parte da una ISO "completa" preparata da altri e passa ore a rimuovere software indesiderato, ripulire configurazioni e sperare di non aver spezzato qualche dipendenza nascosta.

La via organica di `penguins-eggs` ribalta il paradigma: **partire dal basso**, ovvero da un sistema essenziale a sola riga di comando (**`naked`**), e aggiungere esclusivamente ciò che serve, in modo chiaro, controllabile e ripetibile.

Per questo motivo **`penguins-chef`** (invocato da terminale con il comando **`chef`**) è parte integrante della suite statica distribuita da [`eggs-setup`](../eggs/quickstart.md): un singolo eseguibile in Go puro (`CGO_ENABLED=0`, `src/chef/`) a zero dipendenze esterne, progettato per forgiare sistemi Linux su misura.

---

## 🎯 I tre pilastri di Penguins Chef

Invece di appoggiarsi a pesanti infrastrutture di *configuration management* (che richiedono Python, Ruby o demoni residenti), `chef` si fonda su tre principi essenziali:

1. **Partenza `naked`:** si inizia da una base minima già dotata di `eggs`, `chef` e `wizard`, priva di ambienti grafici preimpostati o *bloatware*.
2. **Composizione multi-ricetta:** attraverso ricette YAML dichiarative (`version: 1`) indicizzate per gestore pacchetti (`apt`, `pacman`, `dnf`, `zypper`, `apk`), si combinano in un'unica transazione Display Manager (`dm`), Desktop Environment (`de`), strumenti di sviluppo, applicazioni e *costumes* completi (`chef colibri devel calamares` oppure tramite il selettore interattivo TUI).
3. **Personalizzazione sartoriale (`costumes` e `sysroot`):** sfondi, temi, scheletri utente (`/etc/skel`) e configurazioni di sistema vengono applicati tramite overlay `sysroot/` atomici e replicabili su tutte le famiglie Linux supportate.

---

## 🔍 Trasparenza assoluta: generazione dello script POSIX (`--script`)

Uno dei principi cardine di `chef` è **non agire mai alla cieca**. Prima di installare un singolo pacchetto o toccare un file di configurazione, puoi ispezionare o salvare l'esatto script shell POSIX d'installazione con `-s` (`--script`), **senza bisogno dei privilegi di root** — anche simulando un altro gestore pacchetti o sistema di init con `-t` (`--target`):

```bash
# Genera su stdout lo script d'installazione per la macchina corrente
chef -s colibri calamares

# Genera lo script POSIX mirato a un sistema Alpine Linux (apk + openrc)
chef -s base -t apk:openrc
```

---

## 🗺️ Esplora il manuale di Chef

- **[Guida rapida e riferimento CLI (`chef`)](./3-quickstart-e-cli.md)** — Dal selettore TUI multi-ricetta e la composizione da riga di comando fino alla produzione della ISO con `eggs produce`.
- **[Ricette, categorie e costumi](./2-ricette-e-costumi.md)** — L'albero FreeDesktop `recipes/`, i profili per gestore pacchetti (`apt`, `pacman`, `dnf`, `zypper`, `apk`), le alternative `|`, la composizione `include` e gli overlay `sysroot`.
- **[Architettura e contratto di esecuzione](./1-architettura-e-contratto.md)** — Come funziona il motore `src/chef/pkg/provision`, la pipeline idempotente di verifica pre/post-condizione e il supporto nativo a `systemd`, `openrc` e `sysvinit`.
