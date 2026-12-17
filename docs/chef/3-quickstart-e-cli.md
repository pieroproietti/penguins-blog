---
sidebar_position: 2
title: Guida rapida e riferimento CLI di Chef
description: Guida pratica all'uso di chef, selezione multi-ricetta in TUI e CLI, generazione di script POSIX e ciclo completo fino a eggs produce.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Guida rapida e riferimento CLI di Chef

`chef` viene installato automaticamente insieme a `eggs` e `wizard` eseguendo l'installer universale **`eggs-setup`** (vedi la [guida rapida di Eggs](../eggs/quickstart.md)), insieme ai completamenti dinamici per `bash`, `zsh` e `fish`.

---

## 🚀 Dall'installazione `naked` alla ISO personalizzata in 4 passi

### 1. Selezionare o esplorare le ricette (`chef`)
Al primo avvio, se la cartella `~/.chef` non esiste ancora, `chef` scarica automaticamente il catalogo ufficiale delle ricette tramite *sparse-checkout* diretto da `src/chef/recipes` del monorepo `penguins-eggs`.

Lanciando `chef` senza argomenti in un terminale interattivo si apre il **selettore TUI multi-ricetta** (Bubble Tea), che permette di sfogliare le categorie e spuntare più ricette da cucinare in un unico piano:

```bash
chef
```

Per forzare in qualsiasi momento l'aggiornamento del catalogo locale in `~/.chef`:

```bash
chef -p
```

### 2. Ispezionare lo script POSIX senza root (`chef -s`)
Prima di applicare una o più ricette, puoi stampare su `stdout` l'intero script shell POSIX generato dal pianificatore (o salvarlo su file per ispezione e automazione):

```bash
chef -s colibri devel calamares
```

Vuoi vedere quale script verrebbe generato su un'altra famiglia di distribuzioni o con un altro sistema di init? Usa `-t` (`--target`):

```bash
chef -s colibri -t pacman
chef -s base -t apk:openrc
chef -s base -t apt:sysvinit
```

### 3. Cucinare il sistema (`chef <ricetta>...`)
Passa una o più ricette per nome foglia (`colibri`), per `categoria/nome` (`costumes/colibri`), per percorso `.yaml` oppure separate da virgola (`colibri,devel,calamares`).

Se invochi `chef` come normale utente, il comando **si auto-eleva automaticamente** tramite `sudo`, `doas`, `pkexec` o `su`, preservando il catalogo `~/.chef` del tuo utente:

```bash
chef colibri devel calamares
```

### 4. Produrre l'immagine ISO live (`eggs produce`)
Una volta completata la cucina con `chef` e verificato l'ambiente, passa a `eggs` per cristallizzare il nuovo sistema in una ISO live avviabile e installabile:

```bash
sudo eggs tools clean
sudo eggs produce
```
*(Per chi muove i primi passi con `eggs`, è disponibile anche `wizard`, il cruscotto TUI dedicato a facilitare `eggs produce`).*

---

## ⌨️ Riferimento completo della CLI di `chef`

```bash
chef [ricetta.yaml]... [opzioni]
```

### Argomenti e sintassi di composizione
- **`chef`** *(senza argomenti in un TTY)*: apre la TUI interattiva per la selezione multipla delle ricette.
- **`chef <ricetta>...`**: compone e applica in sequenza atomica una o più ricette (es. `chef base xfce4 lightdm`, `chef costumes/colibri system/calamares` o `chef colibri,calamares`). Il tasto `Tab` completa dinamicamente i nomi delle ricette presenti in `~/.chef`.

### Opzioni (interfaccia compatta a 5 flag)

| Flag | Forma estesa | Descrizione |
| :---: | :--- | :--- |
| **`-s`** | `--script` | Genera e stampa su `stdout` lo script shell POSIX d'installazione senza eseguirlo sul sistema (non richiede root). |
| **`-t`** | `--target <pkg>[:<init>]` | Profilo di destinazione per `--script`: gestore pacchetti (`apt`, `pacman`, `dnf`, `zypper`, `apk`) con init opzionale (`systemd`, `openrc`, `sysvinit`), es. `pacman`, `apk:openrc`, `apt:sysvinit`. Valido esclusivamente insieme a `-s`. |
| **`-p`** | `--pull` | Aggiorna il catalogo delle ricette in `~/.chef` prima di elaborare il piano (rispetta la variabile d'ambiente `CHEF_REPO` se definita). |
| **`-v`** | `--version` | Stampa la versione di `chef` ed esce. |
| **`-h`** | `--help` | Mostra la schermata di aiuto. |

### Sottocomandi ausiliari

| Sottocomando | Descrizione |
| :--- | :--- |
| `chef completion <bash\|zsh\|fish>` | Stampa su `stdout` lo script di completamento automatico per la shell scelta. |
| `sudo chef completion --install` | Installa i file di completamento di sistema per Bash, Zsh e Fish (già eseguito automaticamente da `eggs-setup`). |
| `chef version` | Stampa la versione di `chef`. |
