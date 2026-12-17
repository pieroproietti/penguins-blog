---
sidebar_position: 3
title: Ricette, categorie e costumi
description: Struttura del catalogo recipes/, profili per gestore pacchetti (apt, pacman, dnf, zypper, apk), alternative con pipe, include e overlay sysroot.
---

import Translations from '@site/src/components/Translations';

<Translations />

# Ricette, categorie e costumi

In `penguins-chef` non esistono costrutti speciali che separano i "costumi" dalle singole applicazioni: **ogni elemento è una ricetta YAML autonoma (`version: 1`)**. Gli ambienti completi nascono dalla composizione ordinata di ricette semplici tramite la direttiva `include` (o combinando più ricette direttamente sulla riga di comando di `chef`).

---

## 📂 L'albero del catalogo (`recipes/`)

Il catalogo ufficiale (incorporato in `src/chef/recipes/` e sincronizzato localmente in `~/.chef/recipes`) adotta le categorie standard **FreeDesktop**, affiancate dalle basi di sistema, dai Display Manager, dai Desktop Environment e dai *costumes*:

```text
recipes/
├── base/          # Configurazioni di base e utilità essenziali (base.yaml)
├── de/            # Desktop Environment vanilla (xfce4, plasma, gnome, mate, cinnamon, lxqt...)
├── dm/            # Display Manager (lightdm, gdm, sddm)
├── costumes/      # Ambienti completi personalizzati (albatros, colibri, duck, eagle, sparrow, swallow...)
│   └── colibri/
│       ├── colibri.yaml
│       └── sysroot/
├── development/   # Compilatori, linguaggi e strumenti di sviluppo (devel, golang, vscode...)
├── education/     # Software didattico ed educativo
├── game/          # Giochi e intrattenimento
├── graphics/      # Grafica e fotoritocco (gimp...)
├── multimedia/    # Audio, video e produzione multimediale (vlc...)
├── network/       # Browser e strumenti di rete
├── office/        # Suite per l'ufficio e produttività (libreoffice...)
├── settings/      # Strumenti di configurazione
├── system/        # Componenti di sistema (calamares...)
└── utility/       # Accessori per l'uso quotidiano
```

---

## 🧩 Profili per gestore pacchetti, `:init` e alternative (`|`)

Coerentemente con `src/detect/` di `eggs`, le ricette non si legano ai nomi effimeri delle singole derivate, ma usano come chiavi di `profiles` i **cinque gestori di pacchetti canonici**, con sottoprofili opzionali `:<init>` per isolare i servizi specifici di `systemd`, `openrc` o `sysvinit`:

- **Chiavi gestore pacchetti:** `apt`, `pacman`, `dnf`, `zypper`, `apk`.
- **Sottoprofili `:init` opzionali:** `apt:systemd`, `apt:sysvinit`, `apk:openrc`, ecc. (uniti automaticamente al profilo base del gestore pacchetti quando l'init corrisponde).
- **Alternative di pacchetto (`pkgA | pkgB`):** quando distribuzioni che condividono lo stesso gestore pacchetti chiamano un pacchetto in modo diverso (ad esempio Fedora fornisce `wget2-wget` mentre openEuler fornisce `wget`, entrambe sotto `dnf`), la sintassi `wget2-wget | wget` istruisce `chef` a interrogare i repository e selezionare automaticamente il primo candidato disponibile.

---

## 🪶 Composizione con `include` e overlay `sysroot/`

Ecco la ricetta reale del costume **`colibri`** (`recipes/costumes/colibri/colibri.yaml`), che compone `base`, `lightdm` e `xfce4` senza duplicare una sola lista di pacchetti base:

```yaml
version: 1
name: colibri
description: Lightweight XFCE desktop with LightDM and Whisker Menu
hostname: colibri

include:
  - ../../base/base.yaml
  - ../../dm/lightdm.yaml
  - ../../de/xfce4.yaml

sysroot: sysroot

profiles:
  apt:
    packages:
      - xfce4-whiskermenu-plugin
      - xfce4-pulseaudio-plugin

  pacman:
    packages:
      - xfce4-whiskermenu-plugin
      - xfce4-pulseaudio-plugin

  dnf:
    packages:
      - xfce4-whiskermenu-plugin
      - xfce4-pulseaudio-plugin

  zypper:
    packages:
      - xfce4-whiskermenu-plugin
      - xfce4-pulseaudio-plugin
```

### Come funziona `sysroot/` (overlay sorgente, non un chroot)
La cartella `sysroot/` dichiarata nella ricetta **non è una directory chroot di destinazione**, ma l'**albero sorgente di file statici** che rispecchia la gerarchia di `/` (ad esempio `sysroot/etc/skel/.config/`, `sysroot/usr/share/backgrounds/`). Durante la cucina, `chef` sincronizza `sysroot/` sopra `/` tramite `rsync` preservando permessi, ACL ed xattr, sovrascrivendo i soli file presenti nell'overlay e **senza mai cancellare** file preesistenti sul sistema ospite.

---

## 🎸 Scrivere una ricetta personalizzata

Ogni profilo all'interno di `profiles:` accetta cinque campi dichiarativi:
- **`repositories`**: lista di file `{path, content}` da scrivere prima di aggiornare gli indici dei pacchetti.
- **`packages`**: lista di pacchetti nativi (o alternative `pkgA | pkgB`) da verificare e installare.
- **`files`**: file di configurazione `{path, content}` scritti in modo atomico con permessi `0644`.
- **`services`**: servizi da abilitare per il boot successivo (es. `lightdm.service` o `lightdm` su OpenRC).
- **`default_target`**: target predefinito di avvio su systemd (es. `graphical.target`).

```yaml
version: 1
name: music-pro
description: "Workstation audio a bassa latenza con PipeWire e Ardour"
profiles:
  apt:
    packages:
      - pipewire
      - pipewire-audio
      - wireplumber
      - ardour
      - qjackctl
    files:
      - path: /etc/security/limits.d/99-audio.conf
        content: |
          @audio - rtprio 99
          @audio - memlock unlimited
          @audio - nice -20
```

Salva il file come `music-pro.yaml`, controlla lo script generato con `chef -s ./music-pro.yaml` e applicalo con `chef ./music-pro.yaml`.
