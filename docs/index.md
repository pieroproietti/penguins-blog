---
title: "Indice della documentazione: Penguins' Eggs"
---

import Translations from '@site/src/components/Translations';

<Translations />

# Indice della documentazione: Penguins' Eggs

## [Premessa: la continuità dell'esperienza](./no-matter/no-matter.md)
* Il rapporto tra silicio e vissuto quotidiano.
* L'illusione del "si ricomincia da zero".
* L'approccio evolutivo e ricorsivo al sistema operativo.

## [Capitolo 1: l'anatomia di un organismo vivente](./no-matter/1.md)
* **Il loop ricorsivo:** come un sistema genera gli strumenti per clonare se stesso, in osmosi tra uovo e gallina.
* **Il motore e il cruscotto:** la separazione netta tra il motore CLI (`eggs` e `chef`) e il cruscotto interattivo TUI (`wizard`), riuniti nell'installer statico universale `eggs-setup`.
* **Rilevare le capacità:** perché l'indipendenza dalla singola distribuzione tramite capacità ortogonali (`apt`, `pacman`, `dnf`, `zypper`, `apk`) batte il vicolo cieco dei sistemi blindati.

## [Capitolo 2: il mare magnum e le nicchie ecologiche](./no-matter/2.md)
* Dalla comodità dei portatili `amd64` ai server silenziosi in rack.
* L'adattamento ai piccoli ecosistemi `arm64` (Raspberry Pi e SBC).
* La conquista della nuova frontiera: il silicio aperto `riscv64` (MuseBook e compilazioni statiche native).

## [Capitolo 3: partire dal basso con la naked e Penguins Chef](./no-matter/3.md)
* **Il concetto di `naked`:** perché l'evoluzione parte sempre da una base essenziale, pulita e priva di sovrastrutture.
* **Le ricette YAML con `chef`:** plasmare l'ambiente desktop e gli strumenti ricetta per ricetta, senza *bloatware*.
* **La trasparenza dello script POSIX:** selezionare le ricette dalla TUI interattiva o ispezionare lo script generato con `chef -s`.

## [Capitolo 4: gli organi specializzati](./no-matter/4.md)
* **Eggs:** il cuore della rimasterizzazione e della creazione di ISO ibride standard, `--clone` o cifrate LUKS2 (`--crypted`).
* **Krill e Calamares:** l'installazione su disco testuale, automatica (`--unattended`) o grafica, con ripristino automatico di SELinux.
* **Wizard e i costumi di Chef:** il cruscotto TUI per governare `eggs produce` e gli overlay `sysroot` per vestire il sistema.

## [Capitolo 5: il ciclo vitale e i flussi di lavoro](./no-matter/5.md)
* Dall'installer universale `eggs-setup` alla verifica del profilo con `eggs detect`.
* Come cucinare e produrre la propria ISO personalizzata con `chef`, `wizard` ed `eggs produce`.
* Testare da GRUB, distribuire e schiudere la propria esperienza su una nuova macchina con `eggs sysinstall`.

---

## Manuali della suite statica (`eggs-setup`)

* 🥚 **[1. Manuale di `penguins-eggs` (`eggs` — il motore di rimasterizzazione)](./eggs/index.md)** — Filosofia, guida rapida in 5 passi, riferimento completo dei comandi CLI, architettura interna in Go puro (`CGO_ENABLED=0`), server MCP per agenti IA e fucina CI Furnace.
* 🧭 **[2. Guida a `wizard` (il cruscotto interattivo TUI)](./eggs/wizard.md)** — L'interfaccia testuale a schermata singola per configurare e avviare `eggs produce` con anteprima del comando in tempo reale.
* 👨‍🍳 **[3. Manuale di `penguins-chef` (`chef` — la cucina dichiarativa YAML)](./chef/index.md)** — Selezione multi-ricetta, generazione di script POSIX (`chef -s`), *costumes*, overlay `sysroot` e contratto deterministico di esecuzione.
* 🏛️ **[Eggs users' guide (edizione storica TypeScript)](./eggs-users-guide.md)** — Il manuale storico di `penguins-eggs-legacy`.
