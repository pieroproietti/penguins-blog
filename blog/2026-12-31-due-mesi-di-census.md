---
title: "Due mesi di Census: dove è arrivato penguins-eggs"
authors: pieroproietti
tags: [Linux, penguins-eggs, census, statistiche, community]
description: "Bilancio di fine 2026 a due mesi dall'accensione di Census: 9.262 eventi e 4.635 macchine uniche in 103 Paesi, distribuzioni, architetture e nuovi link diretti a installer statici e ISO."
lang: it
enableComments: true
---

import Translations from '@site/src/components/Translations';

<Translations />

Poco più di due mesi fa (il 22 ottobre) abbiamo acceso il **[Census](https://penguins-eggs.net/api/census)**, una telemetria aggregata e rispettosa della privacy (nessun indirizzo IP salvato) per capire finalmente chi usa `penguins-eggs`, dove e su cosa.

Chiudiamo il 2026 con numeri che non mi aspettavo:

* **9.262 eventi totali** e **4.635 macchine uniche** in **103 Paesi**.
* **6.700 remaster** e **2.562 installazioni di sistema**.

<!-- truncate -->

## Cosa raccontano i dati

* **Dove si usa di più:** **Italia** in testa (**1.270**), seguita da **Stati Uniti** (**1.126**), **Brasile** (**850**), **Spagna** (**688**), **Germania** (**615**), **Giappone** (**476**) e una **Cina** sempre più attiva (**227**).
* **Distro e ambienti:** **Debian** (**26.9%**), **Ubuntu** (**19.4%**) e **Linux Mint** (**19.1%**) coprono circa due terzi del totale, con **Arch** (**5.9%**), **Fedora** (**2.7%**) e tante derivate vivissime. **X11** tiene ancora (**55.3%**), ma **Wayland** è già a un solido **33.5%**. Il **61.6%** gira su ferro vero (*bare-metal*).
* **Non solo x86:** oltre a **`amd64`** (**98.9%**), iniziano a vedersi **`arm64`** (**58**), **`riscv64`** (**27**) e persino i primi **`loong64`** (**14**).

## Download più accessibili per tutti

Grazie a questi dati abbiamo anche capito una cosa pratica: non tutti riescono a scaricare comodamente da GitHub (penso soprattutto a chi ci segue dall'Oriente).

Per questo da oggi nell'header del **[Census](https://penguins-eggs.net/api/census)** trovate anche i link diretti agli **Installers** (`eggs-setup` statici) e alle **ISOs Naked** ospitati su [penguins-eggs.net](https://penguins-eggs.net/basket/), oltre alle **ISOs Colibri** su [SourceForge](https://sourceforge.net/projects/penguins-eggs/).

![penguins' eggs Census](/img/blog/2026-12-31/census.png)

Grazie a tutti quelli che provano, segnalano e remasterizzano. Si va avanti nel 2027! 🐧🐣

Buon 2027 a tutti

![Happy New Year 2027](/img/blog/2026-12-31/happy-new-year.webp)

