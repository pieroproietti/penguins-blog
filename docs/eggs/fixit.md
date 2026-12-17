---
title: "Chromebook: dare nuova vita al ferro rigido"
---

import Translations from '@site/src/components/Translations';

<Translations />

# Chromebook: dare nuova vita al ferro rigido

Tra le applicazioni più stimolanti di `penguins-eggs` vi è la sua adozione nei progetti di recupero hardware d'oltreoceano, come quelli curati da **FixIt!** negli Stati Uniti. Qui, vecchi Chromebook dismessi o vincolati da ecosistemi chiusi vengono trasformati in macchine Linux pienamente operative.

## La sfida del Chromebook

I Chromebook nascono con una forte dipendenza dal browser e da hardware spesso limitato in termini di spazio di archiviazione e firmware non standard (basato su Coreboot, SeaBIOS o implementazioni UEFI essenziali).

## Come Eggs risolve il problema

Sfruttando l'installer statico universale `eggs-setup`, la leggerezza di una base `naked` e la modularità delle ricette di [`chef`](../chef/index.md), `penguins-eggs` permette di:

1. **Costruire un sistema su misura senza zavorra:** cucinare con `chef` un ambiente grafico leggero (come il costume `colibri` basato su XFCE) ottimizzato per i tasti funzione, l'audio e i touchpad di questi portatili, senza portarsi dietro giga di software superfluo.
2. **Installazione rapida su memorie eMMC ridotte:** tramite l'installer testuale **`krill`** (`sudo eggs sysinstall krill`, anche in modalità automatica `--unattended`) o **Calamares**, l'immagine prodotta con `sudo eggs produce` viene trasferita stabilmente sullo storage interno da 16 GB o 32 GB con partizionamento snello e compressione ottimizzata.
3. **Rigenerazione in serie per scuole e laboratori:** grazie a `sudo eggs produce` (o `sudo eggs produce --clone`), un'intera flotta di Chromebook scolastici o ricondizionati può essere preparata a partire da un'unica immagine master verificata e replicata in pochi minuti su decine di macchine.
