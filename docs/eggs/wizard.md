---
title: "Wizard: il cruscotto interattivo TUI"
description: L'interfaccia TUI guidata in Go puro (Bubble Tea) pensata per facilitare l'uso di eggs ai nuovi utenti, con anteprima CLI di eggs produce in tempo reale.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Wizard: il cruscotto interattivo TUI

**`wizard`** è il terzo eseguibile statico installato da `eggs-setup` accanto a `eggs` e `chef`, pensato specificamente per **facilitare l'approccio a `eggs` per i nuovi utenti**.

Offre un cruscotto interattivo a schermata singola nel terminale (costruito con **Bubble Tea** e la stessa tavolozza cromatica di **Krill**) che accompagna passo passo nella configurazione, nella verifica in *dry-run* e nell'avvio di `eggs produce` senza dover ricordare subito flag e opzioni a memoria — mostrando in tempo reale l'esatto comando CLI generato, così da imparare naturalmente ad usare `eggs`.

---

## 🏗️ Architettura a zero dipendenze interne

Sebbene faccia parte dello stesso monorepo (`src/wizard/` e `src/cmd/wizard/`), `wizard` è progettato con un confine architetturale netto:

- **Dedicato esclusivamente a `eggs` (nessun legame con `chef`):** `wizard` non importa `ovary`, `krill` o `detect` e **non dialoga in alcun modo con `chef`** (che è uno strumento autonomo dotato della propria TUI interattiva). Comunica unicamente con `eggs` tramite `os/exec`, invocando l'eseguibile pubblico nel `PATH` (`eggs detect --json`, `eggs config --json`, `eggs produce`).
- **Separazione dei privilegi:** si avvia come normale utente non privilegiato ed eleva esclusivamente il comando di produzione tramite `sudo` o `pkexec` al momento dell'esecuzione.
- **Compatibilità universale dei terminali:** adatta automaticamente simboli e bordi sia agli emulatori grafici moderni e alle sessioni SSH sia alla console Linux pura (`TERM=linux`).

---

## 🖥️ Cosa mostra e configura la schermata

All'avvio (`wizard`), l'interfaccia interroga lo stato dell'host e presenta in un'unica vista compatta:

1. **Intestazione diagnostica del sistema:** distribuzione e architettura rilevate, ambiente attivo (`Desktop` o `CLI`), stato della sessione (`installed` o `live`), percorso del binario `eggs` e metodo di elevazione (`sudo`, `pkexec` o `root`).
2. **Prefisso ISO (`Prefix`):** precompilato con il prefisso dinamico del sistema (`egg-of-<distro>-<codename>-<host>`) o con il valore salvato in `/etc/penguins-eggs.d/custom.yaml`, liberamente modificabile.
3. **Compressione SquashFS (`Compression`):** selezione rapida tra:
   - `zstd` *(veloce e bilanciato — default quando il kernel supporta `CONFIG_SQUASHFS_ZSTD`)*;
   - `xz` *(massima compressione — selezionato automaticamente come default se il kernel attivo non supporta SquashFS `zstd`, ad esempio su openEuler)*;
   - `gzip` *(compatibilità universale)*.
4. **Modalità di produzione (`Mode`):**
   - `standard` *(sessione live pulita con utente temporaneo)*;
   - `--clone` *(preserva utenti reali e `/home`)*;
   - `--crypted` *(clone cifrato in contenitore LUKS2)*.
5. **Telemetria (`Anonymous`):** interruttore per escludere l'invio dei metadati anonimi Census (`--anonymous`).
6. **Anteprima CLI in tempo reale:** ogni modifica aggiorna istantaneamente la riga di comando esatta (ad esempio `sudo eggs produce -y --compression zstd --clone`) mostrata nella parte inferiore della finestra.
7. **Azioni immediate (`Produce ISO` / `Dry-run`):** permette di lanciare una verifica preliminare non distruttiva (`--dry-run`, senza `sudo`) oppure di avviare la produzione reale con streaming dei log in tempo reale nel terminale.

---

## ⌨️ Utilizzo e opzioni CLI

```bash
wizard [opzioni]
```

| Opzione | Descrizione |
| :--- | :--- |
| *(nessun argomento)* | Avvia il cruscotto TUI interattivo nel terminale corrente. |
| `--dry-run` | Verifica la presenza di `eggs`, stampa il riepilogo del sistema rilevato e il comando `eggs produce` calcolato senza aprire la TUI (utile in script o ambienti privi di TTY). |
| `--eggs-bin <percorso>` | Specifica esplicitamente il percorso dell'eseguibile `eggs` invece di cercarlo in `PATH`. |
| `-v`, `--version` | Stampa la versione di `wizard` ed esce. |
| `-h`, `--help` | Mostra la guida rapida delle opzioni. |

### Navigazione rapida nella TUI
- **`↑` / `↓` (o `Tab` / `Shift+Tab`):** sposta il cursore tra i campi del modulo e i pulsanti d'azione.
- **`←` / `→` (o `Spazio`):** scorre gli algoritmi di compressione, le modalità (`standard`, `--clone`, `--crypted`), l'opzione `--anonymous` e i pulsanti `Produce ISO` / `Dry-run`.
- **`Invio`:** esegue l'azione selezionata (`Produce ISO` o `Dry-run`), passando il controllo del terminale allo streaming live di `eggs produce`.
- **`Esc` / `Ctrl+C`:** esce in modo pulito dal cruscotto.
