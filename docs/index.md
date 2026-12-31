---
title: "Indice della documentazione: Penguins' Eggs"
---

import Translations from '@site/src/components/Translations';

<Translations />

# Indice della documentazione: Penguins' Eggs

## Manuali della suite statica (`eggs-setup`)

* 🥚 **[1. Manuale di `penguins-eggs` (`eggs` — il motore di rimasterizzazione)](./eggs/index.md)** — Filosofia, guida rapida in 5 passi, riferimento completo dei comandi CLI, architettura interna in Go puro (`CGO_ENABLED=0`), server MCP per agenti IA e fucina CI Furnace.
* 👨‍🍳 **[2. Manuale di `penguins-chef` (`chef` — la cucina dichiarativa YAML)](./chef/index.md)** — Selezione multi-ricetta, generazione di script POSIX (`chef -s`), *costumes*, overlay `sysroot` e contratto deterministico di esecuzione.
* 🧭 **[3. Guida a `wizard` (il cruscotto TUI per i nuovi utenti di `eggs`)](./eggs/wizard.md)** — L'interfaccia testuale guidata a schermata singola per facilitare `eggs produce` con anteprima del comando CLI in tempo reale.

## Laboratorio di virtualizzazione (`penguins-lab`)

* 🧪 **[Manuale di `penguins-lab` (`lab` — l'orchestratore multi-architettura QEMU/KVM)](./lab/index.md)** — Architettura a privilegi separati in Go puro (`CGO_ENABLED=0`, `labdaemon` + `labproxy` + `lab`, installata tramite `lab-setup-<arch>`) con Web UI HTTPS incorporata in stile Proxmox VE in 13 lingue su `:7006`, autenticazione `@pam`/`@lab` e token `PVEAPIToken`, task asincroni `UPID`, supporto UEFI per `amd64`, `arm64`, `loong64` e `riscv64` (`KVM` + fallback `TCG`), coesistenza senza conflitti con Proxmox VE (VMID `01–99` e runtime isolato) e hot-swap live di CD-ROM/ISO tramite QMP.

---

## Fumo e filosofia

Il racconto evolutivo dietro `penguins-eggs` (*No Matter*): dieci anni di dialogo tra il silicio delle macchine e la continuità dell'esperienza quotidiana.

### [Premessa: la continuità dell'esperienza](./no-matter/no-matter.md)
* Il rapporto tra silicio e vissuto quotidiano.
* L'illusione del "si ricomincia da zero".
* L'approccio evolutivo e ricorsivo al sistema operativo.

### [Capitolo 1: l'anatomia di un organismo vivente](./no-matter/1.md)
* **Il loop ricorsivo:** come un sistema genera gli strumenti per clonare se stesso, in osmosi tra uovo e gallina.
* **I ruoli distinti della suite:** il motore di rimasterizzazione `eggs` (affiancato dal cruscotto TUI `wizard` per facilitare i primi passi ai nuovi utenti) e la cucina dichiarativa autonoma `chef`, riuniti nell'installer statico universale `eggs-setup`.
* **Rilevare le capacità:** perché l'indipendenza dalla singola distribuzione tramite capacità ortogonali (`apt`, `pacman`, `dnf`, `zypper`, `apk`) batte il vicolo cieco dei sistemi blindati.

### [Capitolo 2: il mare magnum e le nicchie ecologiche](./no-matter/2.md)
* Dalla comodità dei portatili `amd64` ai server silenziosi in rack.
* L'adattamento ai piccoli ecosistemi `arm64` (Raspberry Pi e SBC).
* La conquista della nuova frontiera: il silicio aperto `riscv64` (MuseBook e compilazioni statiche native).

### [Capitolo 3: partire dal basso con la naked e Penguins Chef](./no-matter/3.md)
* **Il concetto di `naked`:** perché l'evoluzione parte sempre da una base essenziale, pulita e priva di sovrastrutture.
* **Le ricette YAML con `chef`:** plasmare l'ambiente desktop e gli strumenti ricetta per ricetta, senza *bloatware*.
* **La trasparenza dello script POSIX:** selezionare le ricette dalla TUI interattiva o ispezionare lo script generato con `chef -s`.

### [Capitolo 4: gli organi specializzati](./no-matter/4.md)
* **Eggs e Wizard:** il cuore della rimasterizzazione (ISO ibride standard, `--clone` o cifrate LUKS2 `--crypted`) e il cruscotto TUI pensato per facilitare `eggs produce` ai nuovi utenti.
* **Krill e Calamares:** l'installazione su disco testuale, automatica (`--unattended`) o grafica, con ripristino automatico di SELinux.
* **I costumi di Chef:** le ricette YAML e gli overlay `sysroot` di `penguins-chef` per vestire il sistema in modo autonomo.

### [Capitolo 5: il ciclo vitale e i flussi di lavoro](./no-matter/5.md)
* Dall'installer universale `eggs-setup` alla verifica del profilo con `eggs detect`.
* Come cucinare e produrre la propria ISO personalizzata con `chef`, `wizard` ed `eggs produce`.
* Testare da GRUB, distribuire e schiudere la propria esperienza su una nuova macchina con `eggs sysinstall`.

---

## Documentazione storica

* 🏛️ **[Eggs users' guide (edizione storica TypeScript)](./eggs-users-guide.md)** — Il manuale storico di `penguins-eggs-legacy`.
