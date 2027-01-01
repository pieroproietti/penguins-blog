---
title: "Aria nuova sul sito: scusate la polvere!"
authors: pieroproietti
tags: [Linux, penguins-eggs]
description: "Dopo la svolta in Go puro e l'arrivo di eggs-setup, anche penguins-eggs.net cambia pelle: meno pagine sparse, documentazione unificata, schede delle distribuzioni collegate in tempo reale a Census e una visione più chiara per il futuro."
lang: it
enableComments: true
---

import Translations from '@site/src/components/Translations';

<Translations />

Chi passa abitualmente da queste parti se ne sarà già accorto: negli ultimi giorni ho spostato parecchi mobili su **penguins-eggs.net**.

Prima di tutto vi chiedo scusa per il piccolo terremoto! So bene quanto sia fastidioso entrare in un sito che si conosce a memoria, cercare una voce nella barra in alto o aprire un vecchio segnalibro e scoprire che le stanze non sono più dove le avevamo lasciate.

Quando però un progetto compie un salto netto come quello raccontato qualche giorno fa in *[Una nuova riscrittura](/blog/2026/12/12/una-nuova-riscrittura)* — passando a una suite statica in **Go puro (`CGO_ENABLED=0`)** installabile ovunque con un unico eseguibile `eggs-setup` — lasciare il sito com'era avrebbe significato raccontare un programma che non esiste più, confondendo soprattutto chi arriva qui per la prima volta.

Così ho preso scopa e secchio, ho tolto un bel po' di polvere accumulata negli anni e ho cercato di rimettere ordine.

<!-- truncate -->

## Cosa è cambiato (e perché è un passo avanti)

Ristrutturare non vuol dire solo cancellare il superfluo: vuol dire dare il giusto respiro a ciò che oggi funziona meglio ed è molto più semplice da usare. Ecco le novità principali che troverete navigando il sito.

### 1. Una homepage che parla la lingua della nuova suite

In apertura trovate subito i pulsanti dedicati ai tre strumenti che compongono l'ecosistema attuale, accompagnati da nuove icone pensate per orientarsi a colpo d'occhio:

* **[Eggs](/docs/eggs)** — il manuale completo del motore di rimasterizzazione live, dall'analisi automatica del sistema (`eggs detect` ed `eggs prerequisites`) alla creazione delle ISO (`eggs produce`) fino all'installazione con Krill o Calamares (`eggs sysinstall`) e al server MCP integrato.
* **[Chef](/docs/chef)** — la cucina dichiarativa YAML (`chef`) per vestire un sistema minimale tramite ricette, *costumes* e script POSIX trasparenti (`chef -s`).
* **[Wizard](/docs/eggs/wizard)** — la guida al nuovo cruscotto testuale TUI (`wizard`), nato con uno scopo preciso e leggero: accompagnare per mano i nuovi utenti nella creazione della propria ISO con `eggs produce`, mostrando sempre in anteprima il comando reale che verrà eseguito.

Accanto a loro restano ovviamente a portata di clic **[Census](https://penguins-eggs.net/api/census)**, **[Downloads](https://penguins-eggs.net/basket/)** e la pagina **[Support](/docs/support)** per chi desidera sostenere il progetto.

### 2. Dalle istruzioni statiche per distro al polso vivo di Census

Chi frequentava la vecchia homepage ricorderà che cliccando sul logo di Debian, Arch, Fedora o Ubuntu si apriva una paginetta con i comandi specifici per aggiungere repository o scaricare `.deb`, `.rpm` e `PKGBUILD`.

Con l'arrivo dell'installer statico universale **`eggs-setup`** — un singolo binario per architettura (`amd64`, `arm64`, `riscv64`), compatibile tanto con `glibc` quanto con `musl` — tutte quelle istruzioni separate non avevano più ragione di esistere: oggi l'installazione è identica su qualunque distribuzione.

Al posto di tredici pagine statiche destinate a invecchiare, la griglia in homepage raccoglie ora le dieci distribuzioni messe continuamente alla prova nella nostra fucina CI *Furnace* (**Alpine Linux**, **Arch Linux**, **Debian**, **Devuan**, **Fedora**, **Manjaro**, **openEuler**, **openKylin**, **openSUSE** e **Ubuntu**, più il rimando a tutte le altre derivate) e **collega ciascuna scheda direttamente ai dati reali in tempo reale su [Census](https://penguins-eggs.net/api/census)**. Invece di leggere istruzioni ingiallite, basta un clic per vedere dove e quanto `penguins-eggs` viene usato davvero nel mondo.

### 3. Tutta la documentazione sotto un unico tetto (`/docs`)

Anche la barra di navigazione in alto è stata alleggerita all'essenziale: **`docs`**, **`blog`**, **`about me`** e, sulla destra, **`llms.txt`**.

Aprendo **[docs](/docs)** non ci si perde più tra menu separati o sezioni rimaste a metà strada (come le vecchie pagine su `coexist` o sull'AppImage di `penguins-gui`, ormai superate dalla nuova architettura), ma si trova un indice unico e ragionato diviso in tre parti:

1. **Manuali della suite statica (`eggs-setup`)**: la documentazione tecnica aggiornata da cima a fondo per `eggs`, `chef` e `wizard`.
2. **Fumo e filosofia**: non preoccupatevi, il libro *[No Matter](/docs/no-matter)* non è sparito! Ha semplicemente trovato casa dentro `/docs`, sotto una sezione che lo rappresenta per quello che è davvero: dieci anni di riflessioni tra il silicio delle macchine e la continuità dell'esperienza quotidiana, rivisti nei dettagli tecnici per dialogare con gli strumenti di oggi.
3. **Documentazione storica**: la storica *[Eggs users' guide](https://penguins-eggs.net/docs/eggs)* resta al suo posto come memoria viva per chi utilizza ancora l'edizione TypeScript (`penguins-eggs-legacy`) o vuole ripercorrere le tappe che ci hanno portato fin qui.

In parallelo ho aggiornato anche **[llms.txt](https://penguins-eggs.net/llms.txt)**, il punto d'ingresso pensato per le intelligenze artificiali: così, se chiedete una mano a un assistente IA per usare `eggs`, `chef` o `wizard`, vi risponderà basandosi sui comandi attuali e non su vecchi appunti superati.

## Guardando avanti

Ogni ristrutturazione porta con sé qualche giorno di spaesamento e, quasi certamente, qualche dettaglio ancora da limare. Se trovate un collegamento fuori posto, una frase poco chiara o qualcosa che vi manca della vecchia disposizione, scrivetemi nei commenti qui sotto: il sito, esattamente come il codice, cresce grazie a chi lo vive davvero.

L'idea che mi guida in questa fine del 2026 è semplice: **togliere peso per guadagnare libertà**. Meno pacchetti da inseguire, meno righe di codice ridondanti, meno pagine dispersive da mantenere significano più tempo ed energie per sperimentare, migliorare gli strumenti, esplorare nuove architetture e continuare a divertirci insieme con Linux.

Le finestre sono aperte e l'aria è fresca: spero davvero che questa nuova casa più snella e sincera vi piaccia!
