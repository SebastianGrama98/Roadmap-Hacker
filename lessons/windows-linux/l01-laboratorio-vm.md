---
id: l01
order: 1
title: Il laboratorio: macchine virtuali e Ubuntu
category: C
topics: I02, C16, C17
level: 1
minutes: 150
objectives: Spiegare cos'è una macchina virtuale e a cosa serve | Distinguere host, guest e hypervisor | Scegliere le risorse giuste per una VM | Installare Ubuntu 26.04 LTS in VirtualBox | Usare gli snapshot per tornare indietro
---

Oggi costruisci il **laboratorio**: un computer virtuale dentro il tuo PC, dove proverai comandi, configurazioni e (più avanti) attacchi di laboratorio senza rischiare di rompere nulla. È la base di tutto il percorso.

## Perché ti serve

Un tecnico informatico prova le cose **prima** di farle sui computer degli utenti. Un sistemista installa server virtuali ogni settimana. Chi lavora in sicurezza analizza programmi sospetti in macchine isolate. In tutti questi casi si usa la **virtualizzazione**.

Per te c'è un vantaggio in più: in una macchina virtuale puoi sbagliare senza paura. Se rompi qualcosa, torni indietro in un clic.

## Spiegazione da zero

Una **macchina virtuale** (VM) è un computer simulato via software. Ha una sua CPU, una sua RAM e un suo disco, ma sono «prese in prestito» dal computer reale.

- L'**host** è il computer reale: il tuo PC con Windows.
- Il **guest** è il sistema che gira dentro la macchina virtuale: nel nostro caso Ubuntu Linux.
- L'**hypervisor** è il programma che crea le macchine virtuali e divide le risorse: useremo **VirtualBox**, gratuito.

Pensa a un quadro elettrico: l'alimentazione generale è una sola, ma la dividi in linee separate, ognuna con il suo interruttore. Se una linea va in corto, le altre restano accese. L'hypervisor fa lo stesso con CPU, RAM e disco.

Esistono due tipi di hypervisor:

| Tipo | Dove gira | Esempi | Uso tipico |
| --- | --- | --- | --- |
| Tipo 1 | Direttamente sull'hardware, senza un sistema operativo sotto | Proxmox, VMware ESXi, Hyper-V | Server aziendali |
| Tipo 2 | Come programma dentro Windows, macOS o Linux | VirtualBox, VMware Workstation | Laboratorio personale |

## Concetti fondamentali

**Risorse della VM.** Quando crei una VM decidi quanta RAM, quanti core e quanto disco darle. Quello che dai alla VM viene tolto all'host mentre la VM è accesa: se esageri, rallentano entrambi.

**Disco virtuale.** È un file sul tuo disco (per VirtualBox ha estensione `.vdi`). Se lo crei «ad allocazione dinamica», occupa spazio solo man mano che lo riempi.

**Immagine ISO.** È il file che contiene il disco di installazione di un sistema operativo. Nella VM la «inserisci» come se fosse un DVD.

**Snapshot.** È una fotografia dello stato della VM (in VirtualBox in italiano si chiama *istantanea*). Puoi sempre tornare a quella fotografia: è il tuo pulsante «annulla» universale.

**Virtualizzazione hardware.** I processori moderni hanno istruzioni dedicate: si chiamano Intel VT-x o AMD-V. Devono essere attive nel firmware UEFI del PC, altrimenti le VM sono lente o non partono.

**Distribuzione Linux.** Linux è il *kernel*, il nucleo del sistema. Una **distribuzione** è il kernel più tutti i programmi, scelti e mantenuti da un progetto: Ubuntu, Debian, Fedora, Linux Mint, Kali Linux (quest'ultima è per la sicurezza: la userai più avanti). Usiamo **Ubuntu 26.04 LTS**: *LTS* significa supporto a lungo termine, cioè aggiornamenti di sicurezza per cinque anni, fino ad aprile 2031.

## Esempi pratici

Quante risorse dare alla VM? Dipende dalla RAM del tuo PC:

| RAM del PC | RAM alla VM | Core alla VM | Disco virtuale |
| --- | --- | --- | --- |
| 8 GB | 3–4 GB | 2 | 30 GB dinamico |
| 16 GB | 4–6 GB | 2–4 | 30–40 GB dinamico |
| 32 GB | 8 GB | 4 | 50 GB dinamico |

Regola pratica: lascia sempre all'host almeno metà della RAM e metà dei core.

Per verificare la versione installata, dentro Ubuntu apri il terminale (Ctrl+Alt+T) e scrivi:

```bash
cat /etc/os-release
```

Il comando `cat` mostra il contenuto di un file; `/etc/os-release` è il file che descrive il sistema. Vedrai righe come `NAME="Ubuntu"` e `VERSION="26.04.1 LTS (Resolute Raccoon)"`.

## Nella vita reale

::: vitareale
In un'azienda i server sono quasi sempre virtuali: un solo server fisico ospita il controller di dominio, il server dei file e il gestionale, ciascuno nella sua VM. Prima di un aggiornamento importante il sistemista fa uno snapshot; se qualcosa va storto, torna indietro in pochi minuti invece di passare la notte a reinstallare.
::: fine

## Schema riassuntivo

| Parola | Significato |
| --- | --- |
| Host | Il computer reale (il tuo PC Windows) |
| Guest | Il sistema dentro la VM (Ubuntu) |
| Hypervisor | Il programma che crea le VM (VirtualBox) |
| ISO | Il «DVD» di installazione in un file |
| Disco dinamico | File che cresce man mano che lo riempi |
| Snapshot | Punto di ripristino della VM |
| VT-x / AMD-V | Funzione della CPU da attivare nel firmware |
| LTS | Versione con aggiornamenti per 5 anni |

## Esercizi guidati

::: esercizio vt | La virtualizzazione è attiva?
Sul tuo PC Windows apri Gestione attività (Ctrl+Maiusc+Esc), scheda **Prestazioni**, voce **CPU**. Cerca la riga «Virtualizzazione». Cosa c'è scritto? Cosa faresti se fosse «Disabilitata»?
::: suggerimento
La riga è in basso a destra, tra le informazioni su core e processori logici.
::: suggerimento
Se è disabilitata, la funzione va attivata nel firmware UEFI, che si apre all'avvio del PC con un tasto (spesso F2, Canc o F10, dipende dal produttore).
::: soluzione
Se compare «Abilitata» sei a posto. Se compare «Disabilitata», riavvia il PC ed entra nel firmware UEFI: cerca una voce come *Intel Virtualization Technology*, *VT-x*, *SVM Mode* (AMD) e attivala, poi salva e riavvia. Il nome esatto cambia da un produttore all'altro: annota quello del tuo PC negli appunti.
::: fine

::: esercizio risorse | Quante risorse alla VM?
Il PC di Marco ha 8 GB di RAM e un processore con 4 core. Vuole Ubuntu in una VM e intanto usare il browser su Windows. Quanta RAM e quanti core gli consigli? E se avesse 16 GB e 8 core?
::: suggerimento
Lascia all'host almeno metà della RAM e metà dei core.
::: soluzione
Con 8 GB e 4 core: 3–4 GB di RAM e 2 core alla VM. Con 16 GB e 8 core: 4–6 GB e 2–4 core. Dare di più non rende la VM più veloce se poi Windows resta senza memoria e inizia a usare il disco come RAM.
::: fine

::: esercizio host-guest | Chi è l'host?
Hai Windows 11 sul PC e dentro VirtualBox una VM con Ubuntu. Qual è l'host, quale il guest, quale l'hypervisor? Di che tipo è l'hypervisor?
::: soluzione
Host: Windows 11 (il PC reale). Guest: Ubuntu. Hypervisor: VirtualBox, di tipo 2, perché gira come programma dentro Windows.
::: fine

## Esercizi autonomi

::: esercizio snapshot | Il pulsante annulla
Dopo l'installazione crea uno snapshot chiamato «pulita». Poi cambia lo sfondo del desktop di Ubuntu e crea una cartella sul desktop. Spegni la VM e ripristina lo snapshot. Cosa è successo alla cartella?
::: suggerimento
In VirtualBox seleziona la VM e apri la sezione delle istantanee (snapshot) dal menu accanto al nome della macchina.
::: soluzione
Dopo il ripristino la VM torna esattamente com'era al momento dello snapshot: sfondo originale, cartella sparita. È per questo che si fa uno snapshot prima di ogni esperimento rischioso.
::: fine

::: esercizio versione | Che versione hai?
Nel terminale di Ubuntu trova la versione installata in due modi diversi.
::: suggerimento
Un modo è il comando visto negli esempi. Un altro è il comando `lsb_release` con l'opzione `-a`.
::: soluzione
`cat /etc/os-release` oppure `lsb_release -a`. In alternativa, dalle Impostazioni: voce *Informazioni* (o *Sistema*), dove compare anche la versione.
::: fine

::: esercizio ip-vm | Un'anteprima di rete
Nel terminale di Ubuntu scrivi `ip a` e cerca la riga con `inet` sulla scheda di rete (non quella chiamata `lo`). Poi, su Windows, apri il prompt e scrivi `ipconfig`. I due indirizzi sono diversi? Perché, secondo te?
::: suggerimento
Con le impostazioni predefinite VirtualBox mette la VM in una piccola rete privata tutta sua, in modalità *NAT*.
::: soluzione
Di solito la VM ha un indirizzo come `10.0.2.15`, mentre Windows ha un indirizzo della tua rete di casa (per esempio `192.168.1.20`). In modalità NAT VirtualBox crea una rete separata per la VM e la fa uscire su Internet «attraverso» l'host. Ne riparlerai nelle lezioni sulle reti: per ora annota i due indirizzi.
::: fine

## Laboratorio

Obiettivo: Ubuntu 26.04 LTS funzionante in VirtualBox, aggiornato, con uno snapshot «pulita». Tempo: circa 90 minuti, gran parte di attesa.

1. **Scarica VirtualBox** dal sito ufficiale [virtualbox.org](https://www.virtualbox.org/wiki/Downloads): scegli il pacchetto per *Windows hosts* e installalo con le opzioni predefinite. Durante l'installazione la rete si interrompe per qualche secondo: è normale.
2. **Scarica Ubuntu Desktop 26.04 LTS** da [ubuntu.com](https://ubuntu.com/download/desktop): è un file `.iso` di alcuni GB.
3. **Crea la VM**: in VirtualBox premi *Nuova*. Nome: `ubuntu-lab`. Scegli l'ISO appena scaricata. Se il programma propone l'installazione automatica (non presidiata), disattivala: vogliamo vedere e capire ogni passaggio.
4. **Risorse**: imposta RAM e core secondo la tabella degli esempi e un disco virtuale dinamico da 30 GB.
5. **Avvia la VM** e scegli *Installa Ubuntu*. Lingua italiano, tastiera italiana, installazione interattiva con la selezione di applicazioni predefinita.
6. **Tipo di installazione**: scegli di cancellare il disco e installare Ubuntu. Stai cancellando il **disco virtuale** vuoto, non quello del tuo PC.
7. **Account**: scegli nome utente e una password che ricorderai (servirà per i comandi da amministratore). Annotali in un posto sicuro.
8. A fine installazione **riavvia**; se compare la richiesta di rimuovere il supporto di installazione, premi Invio.
9. **Aggiorna** il sistema: apri il terminale con Ctrl+Alt+T e scrivi i comandi qui sotto, uno alla volta.

```bash
sudo apt update
sudo apt upgrade
```

`sudo` esegue il comando come amministratore e ti chiede la password (mentre la scrivi non compare nulla: è normale). `apt update` aggiorna l'elenco dei programmi disponibili, `apt upgrade` installa gli aggiornamenti. Quando chiede conferma, premi `S` o `Y` e Invio.

10. **Facoltativo, le Guest Additions**: migliorano risoluzione dello schermo e appunti condivisi. Dal menu *Dispositivi* della finestra della VM scegli l'inserimento del CD delle Guest Additions e segui le istruzioni. Se dà errori, non è grave: la VM funziona lo stesso. Aggiorna VirtualBox all'ultima versione e riprova più avanti.
11. **Spegni la VM** e crea lo snapshot «pulita».

::: attenzione Se qualcosa non va
- *La VM non parte o è lentissima*: controlla la virtualizzazione nel firmware (esercizio guidato 1).
- *Compare un'icona a forma di tartaruga verde in basso*: su Windows sono attive funzioni come Hyper-V o WSL, e VirtualBox gira più lento. Funziona lo stesso; per ora va bene così.
- *Schermo piccolo*: è normale senza Guest Additions; puoi cambiare la risoluzione dalle Impostazioni di Ubuntu.
::: fine

## Verifica finale

Fai la verifica senza aiuti: è una fotografia di cosa hai capito oggi.

::: quiz l01

## Collegamenti

- Prima di questa lezione: la [Lezione 0](#/lesson/l00) sul metodo.
- Argomenti della Roadmap: [Virtualizzazione](#/topic/I02), [Distribuzioni Linux](#/topic/C16), [Ubuntu in VM](#/topic/C17).
- Prossima lezione: [il terminale Linux](#/lesson/l02). Lo userai nella VM appena creata.
- Più avanti: in Fase 2 installerai Windows Server in una VM, in Fase 3 un server Ubuntu senza interfaccia grafica.
