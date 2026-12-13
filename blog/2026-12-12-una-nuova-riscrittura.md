---
title: "Una nuova riscrittura"
authors: pieroproietti
tags: [Linux, penguins-eggs]
description: "Confronto strutturale tra main e il nuovo ramo devel di penguins-eggs: 100% Go puro, addio a C, template e script esterni, meno codice e tre nuovi strumenti integrati (chef, wizard, eggs-setup)."
lang: it
enableComments: true
---

import Translations from '@site/src/components/Translations';

<Translations />

> **Nota:** La versione `v26.12.13-1135` è stata rilasciata oggi e va a sostituire i pacchetti nativi penguins-eggs, penguins-chef e penguins-gui per tutte le distribuzioni.

Ho portato all'estremo limite il concetto di rimasterizzatore universale, prescindendo dalla distribuzione in uso e compilando eseguibili statici validi per ogni sistema Linux.

Mantenere in sincrono due linguaggi compilati, decine di template, script esterni e quattro diversi sistemi di pacchettizzazione nativi su tre architetture stava diventando più oneroso del motore stesso. Ripartire da una base in **Go puro (`CGO_ENABLED=0`)** significa poter compilare in pochi secondi da un'unica macchina per `amd64`, `arm64` e `riscv64`, lasciando che sia l'eseguibile stesso a riconoscere l'ambiente ospite a runtime.

Qualche giorno di rifinitura è ancora necessario, anche considerando che con questa svolta abbandoniamo la distribuzione tramite pacchetti nativi (`.deb`, `.rpm`, `PKGBUILD`, `AppImage`).

Dovrò trovare il modo di farvi scaricare un semplice pacchetto per ogni architettura: eggs-setup-amd64, eggs-setup-arm64 o eggs-setup-riscv64.

L'installazione avverrò semplicemnte attraverlo il comando:

```
sudo eggs-setup-26.12.13-1135-amd64
```


<!-- truncate -->

## Riduzione della complessità

Lavorare con degli eseguibili statici validi per qualsiasi distribuzione è naturalmente un vantaggio non indifferente.

Ma non è il solo, il confronto tra l'ultima versione di `penguins-eggs` nativa e la versione attuale mostra una semplificazione strutturale drastica, ancora più evidente se si considera che la versione attuale include anche tre nuovi strumenti completi (`chef` con tutte le ricette e i costumes, la TUI `wizard` e l'installer `eggs-setup`) che precedentemente erano a parte o non esistevano affatto.

---

## 1. Confronto a parità di perimetro: solo il motore `eggs`

Confrontando ciò che in `main` serviva per far funzionare `eggs` (`coa` + `oa` + `configs` + `packaging`) con il nuovo core di `eggs` in `devel` (`src/{cmd,ovary,krill,detect,sys,config,census,tools,mcp}`):

| Metrica (perimetro `eggs`) | `main` (`coa` + `oa` + `packaging`) | `devel` (`eggs` core in `src/`) | Variazione |
| :--- | :---: | :---: | :---: |
| File totali del motore | 325 | 72 | **-77,8%** (¼ dei file) |
| File sorgente Go (non-test) | 130 | 61 | **-53,1%** (dimezzati) |
| Package Go | 21 (`coa/pkg/...`) | 9 (`src/...`) | **-57,1%** |
| Codice C (`oa/` + header) | 4.529 righe (12 file) | 0 | **-100%** (eliminato) |
| Template, script `.sh`/`.py`/`.qml`, `brain.d` | 7.330 righe (117 file) | 0 | **-100%** (eliminati) |
| Codice Go applicativo (non-test) | 19.420 righe | 19.321 righe | **-0,5%** (assorbendo C + script + template!) |
| **Righe totali motore (esclusi test e docs)** | **31.279 righe** | **19.321 righe** | **-38,2%** (-11.958 righe) |

> **In pratica:** tutta la logica che in `main` era spalmata su 31.279 righe tra Go (`coa`), C (`oa`), DSL/moduli (`brain.d`), script Bash/Python/QML e template `.tmpl`, in `devel` vive in **19.321 righe di solo Go puro** raccolte in appena **61 file**.

---

## 2. Confronto sull'intero repository (inclusi i nuovi `chef`, `wizard`, `eggs-setup`)

Anche sommando tutto ciò che è stato aggiunto in `devel`, il repository complessivo risulta più compatto rispetto a `main`:

- **File totali nel repo:** da 391 (`main`) a 295 (`devel`) → **-96 file (-24,5%)**, nonostante i 142 file di `src/chef/` (motore + catalogo ricette e costumes: `albatros`, `colibri`, `duck`, `eagle`, `sparrow`, `swallow`).
- **Righe di testo totali nel repo:** da 44.790 (`main`) a 39.725 (`devel`) → **-5.065 righe nette (-11,3%)**.
- **Righe di test Go (`*_test.go`):** salite da 6.941 (`main`) a 8.000 (`devel`, **+15,3%**), supportate dai 9 rootfs simulati in `testdata/roots/`.

| Blocco in `devel` | File | Go (LOC) | Test Go (LOC) | Altro / YAML (LOC) |
| :--- | ---: | ---: | ---: | ---: |
| `eggs` core (`ovary`, `krill`, `detect`, `sys`, `cmd`...) | 72 | 19.321 | 4.437 | 0 |
| `chef` (nuovo: motore + ricette/costumes) | 142 | 3.970 | 2.987 | 3.700 |
| `wizard` + `eggs-setup` (nuovi) | 8 | 1.877 | 576 | 0 |
| Testdata, CI, Build e Docs | 73 | 0 | 0 | 2.857 |
| **Totale `devel`** | **295** | **25.168** | **8.000** | **6.557** |

---

## 3. Dove abbiamo semplificato davvero (qualità architetturale)

1. **Fine della doppia architettura Go + C (`coa` + `oa`)**
   - **Prima (`main`):** Due eseguibili accoppiati (*"coa Brain in Go"* + *"oa Workhorse in C"* linkato a `libc` e `-lcrypt`), comunicazione via piani JSON temporanei in `/tmp/oa-remaster.json`, `/tmp/sysinstall.json`, `/tmp/coa/finalize-plan.json`, `go.work` + doppio `Makefile`.
   - **Ora (`devel`):** 100% Go puro (`CGO_ENABLED=0`), nessun compilatore C richiesto, hash password `$6$` nativo in `src/sys/exec.go` e gestione mount/Eternit diretta in `src/sys/mounts.go`.

2. **Da 6 linguaggi/formati di runtime a 1 solo**
   - **Prima (`main`):** Go + C (`.c`/`.h`) + moduli custom `brain.d` + template `.tmpl` (3.014 righe) + Bash (1.246 righe) + QML (426 righe) + Python (415 righe).
   - **Ora (`devel`):** Solo Go (più i file YAML dichiarativi delle ricette di `chef`). Zero file `.tmpl`, `.py`, `.qml`, `.c` da mantenere o sincronizzare.

3. **Da 21 package "astratti" al vocabolario storico piatto (9 package)**
   - **Prima (`main`):** Pipeline indiretta (`parser` → `context` → `planner` → `dispatcher` → `worker` → IPC verso `oa` C + `brain.d`). Per seguire un comando bisognava attraversare 6-7 layer e due linguaggi.
   - **Ora (`devel`):** Grafo lineare e leggibile descritto in `MAPPA.md`: `sys/config` → `detect/census` → `krill` → `ovary` → `cmd`. Un comando = un file in `src/cmd/`.

4. **Due assi ortogonali al posto delle ramificazioni per distro**
   - In `src/detect/profile.go` il supporto multi-distro è ridotto a due interfacce indipendenti (`PackageManager`: `apt`, `pacman`, `dnf`, `zypper`, `apk` × `InitramfsDriver`: `openkylin`, `casper`, `live-boot`, `miso`, `archiso`, `dracut`, `alpine` + `src/detect/selinux.go`), eliminando l'albero `coa/brain.d/modules/*`.

5. **Addio all'inferno del packaging nativo (`.deb`, `.rpm`, `PKGBUILD`, `AppImage`, QEMU runner)**
   - **Prima (`main`):** Il `Makefile` richiedeva un `RUNNER` (anche via QEMU), tools build, `packaging/appimage/`, `spacemit/`, `upload/`.
   - **Ora (`devel`):** Il `Makefile` cross-compila in pochi secondi binari statici puri per `amd64`, `arm64` e `riscv64` e genera un singolo installer auto-contenuto (`eggs-setup-<arch>` in `src/cmd/eggs-setup/`), mentre `eggs produce` risolve da sé i prerequisiti host tramite il `PackageManager` rilevato (`src/ovary/prerequisites.go`).

6. **Dipendenze esterne ridotte all'osso**
   - Dal `go.mod` sono spariti `spf13/viper` (e tutta la sua catena `afero`, `mapstructure`, `fsnotify`, `go-toml`, `cast`, `locafero`) e `tredoe/osutil`: restano solo 6 dipendenze dirette (`cobra`, `yaml.v3`, `go-isatty` e la triade TUI `bubbletea`/`bubbles`/`lipgloss`).

---

## Cosa cambia per chi usa `penguins-eggs`

Per l'utente finale tutto diventa più lineare: non serve più cercare il pacchetto specifico per la propria derivata, né avere compilatori o dipendenze pesanti preinstallate. Basta scaricare un singolo eseguibile statico (`eggs-setup-26.12.13-1135-amd64`), lanciarlo una volta e ritrovarsi pronti in `/usr/bin` i tre strumenti dell'ecosistema — **`eggs`**, **`chef`** e **`wizard`** — con i completamenti shell e i prerequisiti della distribuzione già configurati.
