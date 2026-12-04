---
id: l13
order: 13
title: Windows: installazione, configurazione e file system
category: C
topics: C01, C02
level: 1
minutes: 120
objectives: Preparare una chiavetta di installazione ufficiale di Windows 11 | Conoscere i requisiti e le scelte dell'installazione | Seguire una lista di controllo dopo l'installazione | Distinguere NTFS, FAT32 ed exFAT | Riconoscere le cartelle importanti di Windows e le variabili d'ambiente | Muoverti tra i file dal prompt dei comandi | Mostrare estensioni e file nascosti e capire perché conta
---

Installare e preparare un PC è una delle prime cose che ti chiederanno in un lavoro IT. Oggi impari a farlo con ordine, e impari a conoscere dove Windows tiene le sue cose: il file system, le cartelle di sistema, i percorsi che compaiono nei messaggi di errore.

## Perché ti serve

In helpdesk prepari PC nuovi, reinstalli quelli rovinati, recuperi file degli utenti, cerchi dove un programma salva le impostazioni. Tutto passa da qui. In sicurezza, poi, conoscere le cartelle di Windows serve a capire dove si nascondono i programmi malevoli: spesso proprio nelle cartelle dell'utente che nessuno guarda.

## Spiegazione da zero

Installare Windows significa copiare il sistema operativo su un disco e prepararlo per l'uso. Si parte da un **supporto di installazione**: oggi quasi sempre una chiavetta USB creata con lo strumento ufficiale di Microsoft. Il PC si avvia dalla chiavetta, il programma di installazione prepara il disco, copia i file e alla fine ti chiede lingua, rete e account.

Il **file system** è il modo in cui un disco organizza i file: come li chiama, dove li mette, chi può aprirli. Windows usa **NTFS** per il disco di sistema.

## Concetti fondamentali

### Requisiti di Windows 11

| Requisito | Minimo |
| --- | --- |
| Processore | 64 bit, almeno 2 core a 1 GHz, di un modello supportato |
| RAM | 4 GB |
| Spazio su disco | 64 GB |
| Firmware | UEFI con Secure Boot |
| Sicurezza | chip TPM 2.0 |

Il **TPM** è un piccolo componente di sicurezza (spesso integrato nel processore) che custodisce chiavi crittografiche: serve per esempio alla cifratura del disco. Microsoft mette a disposizione l'app **Controllo integrità PC** per verificare se un computer è compatibile.

### La chiavetta di installazione

Si crea dalla pagina ufficiale di download di Windows 11 sul sito Microsoft, con lo strumento **Media Creation Tool**: serve una chiavetta da almeno 8 GB, che verrà **cancellata**. Scarica sempre da Microsoft: le immagini «già pronte» trovate in giro possono contenere malware.

### Le scelte durante l'installazione

- **Edizione**: Home o Pro. La Pro aggiunge, tra l'altro, l'ingresso in un dominio aziendale, i Criteri di gruppo e la possibilità di ricevere connessioni Desktop remoto. In azienda si usano Pro o Enterprise.
- **Partizioni**: su un disco vuoto basta scegliere lo spazio non allocato; Windows crea da solo le partizioni che servono (quella di avvio EFI, quella di ripristino e quella di sistema).
- **Account**: sui PC personali le versioni recenti chiedono una connessione a Internet e un account Microsoft. In azienda il PC viene collegato all'account aziendale o al dominio, e per l'uso quotidiano si usano account standard.

### La lista di controllo dopo l'installazione

1. **Windows Update** fino in fondo, riavviando quante volte serve.
2. **Driver**: in *Gestione dispositivi* nessun dispositivo con il triangolo giallo. I driver si prendono da Windows Update o dal sito del produttore del PC.
3. **Cifratura del disco** (BitLocker o crittografia del dispositivo) attiva, con la chiave di ripristino salvata in un posto sicuro.
4. **Account**: un amministratore separato e un account standard per il lavoro di tutti i giorni.
5. **Antivirus**: Microsoft Defender è già incluso e attivo.
6. **Programmi** necessari, solo da fonti ufficiali.
7. **Backup** e un **punto di ripristino** prima di consegnare il PC.

### File system: NTFS, FAT32, exFAT

| File system | Dove si usa | Punti chiave |
| --- | --- | --- |
| NTFS | disco di Windows | permessi sui file, journaling, cifratura, file di qualsiasi dimensione |
| FAT32 | chiavette vecchie, dispositivi semplici | compatibile ovunque, ma un singolo file non può superare 4 GB |
| exFAT | chiavette e dischi esterni | compatibile con Windows, macOS e molti dispositivi, senza il limite dei 4 GB |
| ext4 | Linux | quello della tua VM Ubuntu |

Il **journaling** è un registro delle operazioni in corso: se manca la corrente a metà scrittura, il file system si rimette in ordine invece di corrompersi.

### Le cartelle da conoscere

| Percorso | Contenuto |
| --- | --- |
| `C:\Windows` | il sistema operativo |
| `C:\Windows\System32` | programmi e librerie di sistema |
| `C:\Program Files` | programmi installati a 64 bit |
| `C:\Program Files (x86)` | programmi a 32 bit |
| `C:\ProgramData` | dati dei programmi comuni a tutti gli utenti (nascosta) |
| `C:\Users\nome` | la cartella dell'utente: Desktop, Documenti, Download |
| `C:\Users\nome\AppData` | impostazioni e dati dei programmi dell'utente (nascosta) |

Al posto dei percorsi completi si usano spesso le **variabili d'ambiente**, che valgono su qualsiasi PC:

| Variabile | Di solito vale |
| --- | --- |
| `%USERPROFILE%` | `C:\Users\nome` |
| `%APPDATA%` | `C:\Users\nome\AppData\Roaming` |
| `%LOCALAPPDATA%` | `C:\Users\nome\AppData\Local` |
| `%TEMP%` | la cartella dei file temporanei dell'utente |
| `%SystemRoot%` | `C:\Windows` |

Puoi scriverle direttamente nella barra dell'indirizzo di Esplora file o in Win+R.

### Percorsi in Windows

Windows usa la barra rovesciata `\` e le lettere di unità (`C:`, `D:`). Maiuscole e minuscole non contano: `C:\WINDOWS` e `c:\windows` sono la stessa cartella. I percorsi con spazi vanno tra virgolette: `cd "C:\Program Files"`. Esistono anche i percorsi di rete, nella forma `\\server\cartella`.

### Estensioni e file nascosti

Di default Esplora file **nasconde le estensioni** dei tipi di file conosciuti. Così un file chiamato `fattura.pdf.exe` appare come `fattura.pdf`, ma è un programma. È un trucco classico degli allegati malevoli. Su ogni PC che usi, attiva la visualizzazione delle estensioni: in Esplora file, menu **Visualizza** → **Mostra** → **Estensioni nomi file** (e, quando serve, **Elementi nascosti**).

## Esempi pratici

I comandi di base del prompt (CMD), con l'equivalente Linux che già conosci:

| CMD | Linux | Cosa fa |
| --- | --- | --- |
| `cd` | `pwd` e `cd` | da solo mostra la cartella corrente, con un percorso ci entra |
| `dir` | `ls -l` | elenca (`dir /a` mostra anche i nascosti) |
| `mkdir` | `mkdir` | crea una cartella |
| `copy`, `move` | `cp`, `mv` | copia e sposta |
| `ren` | `mv` | rinomina |
| `del` | `rm` | elimina file (senza cestino!) |
| `rmdir /s` | `rm -r` | elimina una cartella con il contenuto |
| `type` | `cat` | mostra un file di testo |
| `tree` | `tree` | mostra l'albero delle cartelle |
| `where` | `which` | dice dove si trova un programma |

```cmd
cd %USERPROFILE%
echo %APPDATA%
dir /a
where notepad
```

Per cambiare unità basta scriverne il nome: `D:`. Con `cd /d D:\cartella` cambi unità e cartella insieme.

## Nella vita reale

::: vitareale
Un utente ha perso le impostazioni del suo programma dopo un cambio di PC. Il tecnico sa che molti programmi le salvano in `%APPDATA%`: le copia dal vecchio profilo al nuovo e il problema sparisce. Lo stesso giorno, analizzando un PC infetto, trova un eseguibile sospetto proprio in `%APPDATA%`: una cartella dove l'utente può scrivere senza diritti di amministratore, e per questo amata dai malware.
:::

## Schema riassuntivo

- Windows 11: TPM 2.0, Secure Boot, UEFI, 4 GB RAM, 64 GB disco. Chiavetta solo dallo strumento ufficiale.
- Dopo l'installazione: aggiornamenti, driver, cifratura, account standard, Defender, programmi ufficiali, backup.
- NTFS per Windows, exFAT per chiavette moderne, FAT32 con il limite di 4 GB per file.
- Cartelle chiave: Windows, Program Files, ProgramData, Users, AppData.
- Variabili: `%USERPROFILE%`, `%APPDATA%`, `%TEMP%`, `%SystemRoot%`.
- Mostra sempre le estensioni dei file.
- CMD: `cd`, `dir /a`, `mkdir`, `copy`, `move`, `ren`, `del`, `type`, `tree`, `where`.

## Esercizi guidati

::: esercizio fat32 | Il file che non entra
Devi copiare un file di 6 GB su una chiavetta nuova e Windows dice che il file è troppo grande, anche se la chiavetta è vuota e da 32 GB. Perché? Cosa fai?
::: suggerimento
Il problema non è lo spazio libero ma il file system della chiavetta.
::: soluzione
La chiavetta è formattata in FAT32, che non accetta file oltre 4 GB. Salva prima altrove i dati della chiavetta, poi formattala in exFAT (o NTFS se la userai solo con Windows): tasto destro sull'unità → Formatta.
::: fine

::: esercizio variabili | Dove porta?
Senza aprire niente, scrivi dove portano `%USERPROFILE%\Desktop`, `%APPDATA%` e `%SystemRoot%\System32` per l'utente `seba`. Poi verifica con Win+R.
::: soluzione
`C:\Users\seba\Desktop` (se il Desktop non è spostato su OneDrive), `C:\Users\seba\AppData\Roaming`, `C:\Windows\System32`.
::: fine

::: esercizio estensione | L'allegato
Un utente ti dice: «Ho aperto un PDF ma non si è aperto niente, solo una finestra nera per un attimo». Nella cartella Download c'è `Fattura_marzo.pdf`, con l'icona di un PDF. Cosa sospetti e come lo verifichi?
::: soluzione
Che sia un eseguibile con doppia estensione (per esempio `Fattura_marzo.pdf.exe`) e un'icona falsa. Attiva **Estensioni nomi file**, oppure guarda la colonna *Tipo* in Esplora file o usa `dir` nel prompt. Se è un eseguibile: scollega il PC dalla rete e segnala subito l'incidente secondo la procedura aziendale. Non provare ad aprirlo di nuovo.
::: fine

## Esercizi autonomi

::: esercizio cmd-struttura | Una struttura da CMD
Usando solo il prompt dei comandi, crea in `%USERPROFILE%\lab` le cartelle `clienti\rossi` e `clienti\bianchi`, crea in `rossi` un file `note.txt` con una riga di testo, copialo in `bianchi`, rinomina la copia in `note-bianchi.txt` e mostra l'albero.
::: suggerimento
Per creare un file con una riga: `echo testo > file.txt`. `mkdir` in CMD crea anche le cartelle intermedie.
::: soluzione
```cmd
cd %USERPROFILE%\lab
mkdir clienti\rossi clienti\bianchi
echo Prima visita il 12 marzo > clienti\rossi\note.txt
copy clienti\rossi\note.txt clienti\bianchi\
ren clienti\bianchi\note.txt note-bianchi.txt
tree /f clienti
```
`tree /f` mostra anche i file, non solo le cartelle.
::: fine

::: esercizio temp | Quanto pesa la cartella temporanea?
Apri `%TEMP%` da Win+R. Quanto spazio occupa? Puoi cancellare tutto? Cosa succede ai file in uso?
::: soluzione
Selezionando tutto (Ctrl+A) vedi la dimensione nelle proprietà. I file temporanei si possono eliminare: quelli ancora usati da un programma non vengono cancellati e Windows lo segnala, basta saltarli. Il modo più comodo e sicuro è lo strumento di sistema: Impostazioni → Sistema → Archiviazione → File temporanei.
::: fine

::: esercizio checklist | La tua lista di consegna
Scrivi negli appunti una lista di controllo personale, da 8 a 10 punti, per consegnare un PC appena installato a un collega. Per ogni punto scrivi come verifichi che sia fatto.
::: soluzione
Esempio: aggiornamenti installati (Impostazioni → Windows Update: «Sei aggiornato»); nessun dispositivo con errori (Gestione dispositivi); cifratura attiva e chiave salvata; Defender attivo (Sicurezza di Windows); account standard per l'utente; programmi richiesti installati e avviati una volta; stampante di reparto installata e pagina di prova stampata; accesso alle cartelle condivise verificato; punto di ripristino creato; nome del PC secondo la regola aziendale. Questa lista è un pezzo di documentazione che puoi mettere nel portfolio.
::: fine

## Laboratorio

Obiettivo: conoscere a fondo il file system del tuo PC e, se vuoi, provare un'installazione completa in sicurezza. Tempo: 60 minuti.

1. Attiva in Esplora file **Estensioni nomi file** ed **Elementi nascosti**. Apri `C:\` e la tua cartella utente: quali cartelle nuove compaiono?
2. Apri **Gestione disco** (tasto destro su Start). Quante partizioni ha il tuo disco? Riconosci quella EFI, quella di ripristino e quella di Windows? Che file system usano?
3. Nel prompt: `cd %USERPROFILE%`, poi `dir /a`. Trova `AppData` e `NTUSER.DAT` (il registro dell'utente: non toccarlo).
4. Esegui `echo %PATH%`. È l'elenco delle cartelle in cui Windows cerca i programmi quando scrivi un comando. Verifica con `where ping`.
5. Fai l'esercizio autonomo «Una struttura da CMD» e cancella tutto alla fine con `rmdir /s %USERPROFILE%\lab\clienti` (ti chiede conferma).
6. Controlla con l'app **Controllo integrità PC** (o in `msinfo32`, alla voce *Stato avvio protetto*, e con `tpm.msc`) se il tuo PC rispetta i requisiti di Windows 11.

**Facoltativo (60–90 minuti, un altro weekend).** Installa Windows 11 in una macchina virtuale di VirtualBox, che può simulare TPM e Secure Boot. Serve molta RAM: fallo solo se il PC ha almeno 16 GB. Per non usare licenze in modo improprio, Microsoft offre un'edizione di valutazione gratuita a tempo nel suo Evaluation Center. Segui la lista di controllo e, alla fine, fai uno snapshot.

## Verifica finale

::: quiz l13

## Collegamenti

- Argomenti: [Installazione e configurazione di Windows](#/topic/C01), [File system di Windows](#/topic/C02).
- Collegate: [il file system di Linux](#/lesson/l02), [Windows da amministratore](#/lesson/l10).
- Le partizioni e i dischi li rivedi dal lato hardware nella [Lezione 14](#/lesson/l14).
