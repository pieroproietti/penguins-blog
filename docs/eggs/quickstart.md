---
title: "Guida rapida: dal sistema installato alla ISO live in 5 passi"
---

import Translations from '@site/src/components/Translations';

<Translations />

# Guida rapida: dal sistema installato alla ISO live in 5 passi

Questo percorso ti porta da una macchina Linux appena installata alla produzione e all'avvio della tua prima ISO live ibrida (BIOS + UEFI), senza dover configurare repository esterni o compilare dipendenze.

---

## 1. Installazione universale con `eggs-setup`

Non esistono pacchetti `.deb`, `.rpm` o AUR da cercare per la singola derivata. Scarica l'installer statico universale per la tua architettura (`amd64`, `arm64` o `riscv64`) da [GitHub Releases](https://github.com/pieroproietti/penguins-eggs/releases/latest) o dal [basket di penguins-eggs.net](https://penguins-eggs.net/basket/packages/), rendilo eseguibile e avvialo con `sudo`:

```bash
chmod +x eggs-setup-*-amd64
sudo ./eggs-setup-*-amd64
```

`eggs-setup` installa atomicamente i tre eseguibili statici **`eggs`**, **`chef`** e **`wizard`** in `/usr/local/bin` (selezionando automaticamente `/usr/bin` quando `/usr/local/bin` è escluso dal `secure_path` di `sudo`, come su Fedora, RHEL o Debian standard) e configura i completamenti per `bash`, `zsh` e `fish`.

> [!TIP] Nessuna configurazione manuale per SELinux
> Su Fedora, RHEL, Rocky, AlmaLinux e openSUSE **non** è necessario disabilitare o impostare manualmente SELinux in modalità *permissive*: `eggs` gestisce SELinux in modo completamente automatico sia sulla ISO live (`selinux=0`) sia al primo avvio del sistema installato tramite rietichettatura automatica.

---

## 2. Ispezione del sistema e dei prerequisiti

Verifica in qualsiasi momento (senza bisogno di `sudo`) come `eggs` riconosce la tua distribuzione, il gestore pacchetti, il driver initramfs, il supporto SquashFS `zstd` del kernel e lo stato di SELinux:

```bash
eggs detect
```

Controlla i pacchetti di sistema necessari alla creazione della ISO (`squashfs-tools`, `xorriso`, `dosfstools`, `mtools`, `git`, `rsync`, hook live dell'initramfs e bootloader BIOS/UEFI):

```bash
eggs prerequisites
```

*(Se mancano degli strumenti, `eggs prerequisites -y` — oppure direttamente `sudo eggs produce` — li mappa sui pacchetti nativi della tua distribuzione e si offre di installarli).*

---

## 3. Pulizia e preparazione opzionale (`eggs tools`)

Prima di generare l'immagine, puoi svuotare le cache del gestore pacchetti e i log temporanei per ottenere una ISO più compatta:

```bash
sudo eggs tools clean
```

*(Opzionale: se hai personalizzato il tema o la scrivania del tuo utente e vuoi che l'utente `live` della ISO erediti la stessa configurazione in `/etc/skel`, esegui `sudo eggs tools skel`).*

---

## 4. Produzione della ISO live (`eggs produce` o `wizard`)

Se sei alle prime armi con `eggs`, puoi farti guidare dal cruscotto interattivo nel terminale (che mostra in tempo reale il comando CLI generato):

```bash
wizard
```

oppure eseguire direttamente `eggs produce` da riga di comando:

- **Verifica preliminare non distruttiva (senza `sudo`):**
  ```bash
  eggs produce --dry-run
  ```
- **ISO live standard (sistema generalizzato per la distribuzione o l'installazione):**
  ```bash
  sudo eggs produce
  ```
- **Clone del sistema (preserva i tuoi utenti reali, le password e `/home`):**
  ```bash
  sudo eggs produce --clone
  ```
- **Clone cifrato LUKS2 (preserva utenti e `/home` in un contenitore cifrato su sistemi `live-boot` Debian/Devuan):**
  ```bash
  sudo eggs produce --crypted
  ```

Al termine dei 7 passi della pipeline (protetti in ogni istante dalla guardia di smontaggio **Eternit**), troverai il file `.iso` pronto in **`/home/eggs`**.

> [!NOTE] Credenziali predefinite della sessione live (modalità standard)
> - **Utente:** `live` — **Password:** `evolution`
> - **Root:** `root` — **Password:** `evolution` *(allineata solo se il login di root era già abilitato sull'host)*

---

## 5. Collaudo da GRUB e installazione su disco (`eggs sysinstall`)

Una volta prodotta la ISO, puoi:

1. **Avviarla direttamente dal disco fisso senza chiavetta USB** aggiungendo una voce *loopback* a GRUB:
   ```bash
   sudo eggs tools grub40 --write /home/eggs/*.iso
   ```
   *(Aggiorna poi il menu di GRUB con `sudo update-grub` o `sudo grub-mkconfig -o /boot/grub/grub.cfg`).*
2. **Scriverla su chiavetta USB o avviarla in una macchina virtuale**, per poi installare il sistema sul disco di destinazione con un solo comando:
   ```bash
   sudo eggs sysinstall
   ```
   Se nella sessione grafica è installato **Calamares**, `eggs sysinstall` genera al volo i moduli e il branding e avvia l'installer grafico; in caso contrario (o su server e sistemi `naked`), avvia automaticamente l'installer TUI **Krill**.
