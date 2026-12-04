---
id: l02
order: 2
title: Il terminale Linux e la struttura delle cartelle
category: C
topics: C18, C19
level: 1
minutes: 150
objectives: Leggere il prompt e la struttura di un comando | Muoverti tra le cartelle con pwd, ls e cd | Distinguere percorsi assoluti e relativi | Riconoscere le cartelle principali di Linux | Trovare aiuto con man e --help | Collegarti a Bandit via SSH
---

Nel test di partenza Linux era la tua area più debole: 0,5 su 5. È normale, non l'hai mai usato. Oggi impari la cosa più importante: **muoverti nel sistema senza mouse**, capendo cosa fai invece di copiare comandi.

## Perché ti serve

I server non hanno quasi mai un'interfaccia grafica: si amministrano da terminale, spesso a distanza. Un sistemista passa gran parte della giornata nella riga di comando, chi lavora in sicurezza anche di più, e persino in helpdesk capita di collegarsi a un server Linux per controllare un servizio. Il terminale sembra difficile solo i primi due weekend.

## Spiegazione da zero

Il **terminale** è la finestra in cui scrivi i comandi. Il programma che li legge e li esegue si chiama **shell**: su Ubuntu è **Bash**. Apri il terminale con **Ctrl+Alt+T**.

La prima cosa che vedi è il **prompt**:

```text
seba@ubuntu-lab:~$
```

| Parte | Significato |
| --- | --- |
| `seba` | l'utente con cui sei collegato |
| `ubuntu-lab` | il nome del computer |
| `~` | la cartella in cui ti trovi (`~` è la tua cartella personale) |
| `$` | sei un utente normale; `#` indicherebbe l'amministratore root |

Un comando ha quasi sempre questa forma:

```text
comando  -opzioni  argomenti
```

Per esempio `ls -l /etc`: `ls` è il comando (elenca), `-l` è un'opzione (formato lungo), `/etc` è l'argomento (quale cartella). Le opzioni brevi si possono unire: `ls -l -a` equivale a `ls -la`. Molte hanno anche una forma lunga con due trattini: `ls --all`.

::: attenzione Maiuscole e minuscole
Linux distingue maiuscole e minuscole: `Documenti`, `documenti` e `DOCUMENTI` sono tre nomi diversi. Anche i comandi: `LS` non esiste.
::: fine

## Concetti fondamentali

**Un solo albero.** In Windows ci sono le unità `C:`, `D:`. In Linux tutto parte da una sola radice, scritta `/`, e ogni disco o chiavetta compare come una cartella dentro l'albero.

Le cartelle che userai di più:

| Cartella | Contenuto |
| --- | --- |
| `/` | la radice, l'inizio di tutto |
| `/home` | le cartelle personali degli utenti, per esempio `/home/seba` |
| `/root` | la cartella personale dell'amministratore |
| `/etc` | i file di configurazione del sistema |
| `/var/log` | i registri (log) di sistema e dei servizi |
| `/tmp` | file temporanei, cancellati al riavvio |
| `/usr/bin` | i programmi installati |
| `/dev` | i dispositivi (dischi, terminali) visti come file |
| `/media` | chiavette e dischi esterni collegati |

**Percorso assoluto e relativo.** Un percorso **assoluto** parte sempre da `/` e funziona da qualunque posizione: `/home/seba/progetti`. Un percorso **relativo** parte dalla cartella in cui ti trovi: se sei in `/home/seba`, basta scrivere `progetti`.

Due nomi speciali esistono in ogni cartella: `.` indica la cartella stessa, `..` la cartella che la contiene (il «genitore»). E `~` è la tua cartella personale.

**File nascosti.** In Linux un file è nascosto se il nome inizia con un punto, per esempio `.bashrc`. Non è una protezione: è solo per non ingombrare l'elenco.

## Esempi pratici

```bash
pwd
```

*print working directory*: stampa la cartella in cui ti trovi, per esempio `/home/seba`.

```bash
ls
ls -l
ls -la
ls -lh /var/log
```

`ls` elenca il contenuto. `-l` mostra i dettagli (permessi, proprietario, dimensione, data), `-a` include i file nascosti, `-h` scrive le dimensioni in modo leggibile (K, M, G). L'ultimo esempio elenca i log di sistema senza spostarti.

```bash
cd /etc
cd ..
cd
cd -
```

`cd` cambia cartella. `cd /etc` va in `/etc` (percorso assoluto). `cd ..` sale di un livello. `cd` da solo torna nella tua cartella personale. `cd -` torna alla cartella precedente: comodo per saltare avanti e indietro.

```bash
cat /etc/hostname
```

`cat` mostra il contenuto di un file di testo: qui il nome del computer.

**Trucchi che ti fanno risparmiare tempo:**

- **Tab**: completa nomi di comandi e file. Scrivi `cd /et` e premi Tab. Se non completa, premi Tab due volte per vedere le possibilità.
- **Freccia su**: richiama i comandi precedenti. `history` li elenca tutti.
- **Ctrl+C**: interrompe il comando in corso. **Ctrl+L** (o `clear`) pulisce lo schermo.
- **Ctrl+Maiusc+C / Ctrl+Maiusc+V**: copia e incolla nel terminale di Ubuntu (Ctrl+C da solo interrompe!).

**Trovare aiuto.** `man ls` apre il manuale di `ls`: scorri con le frecce, cerca con `/` seguito da una parola, esci con `q`. Per un riassunto veloce: `ls --help`.

## Nella vita reale

::: vitareale
Un utente segnala che il sito interno non risponde. Il sistemista si collega al server via SSH, va in `/var/log`, elenca i log ordinati per data con `ls -lt` e apre l'ultimo per leggere l'errore. Tutto con i comandi di questa lezione, in meno di un minuto.
::: fine

## Schema riassuntivo

| Comando | Cosa fa | Esempio |
| --- | --- | --- |
| `pwd` | dove sono | `pwd` |
| `ls` | cosa c'è | `ls -lah /etc` |
| `cd` | spostati | `cd /var/log`, `cd ..`, `cd`, `cd -` |
| `cat` | mostra un file | `cat /etc/hostname` |
| `man` | manuale | `man cd` (esci con `q`) |
| `--help` | aiuto breve | `ls --help` |
| `clear` | pulisci lo schermo | Ctrl+L |
| `history` | comandi già usati | `history` |

## Esercizi guidati

::: esercizio prompt | Leggi il prompt
Il prompt dice `luca@srv-web01:/var/log$`. Chi è collegato, su quale computer, in quale cartella, e con che tipo di utente?
::: suggerimento
Le parti sono separate da `@` e da `:`. L'ultimo simbolo indica il tipo di utente.
::: soluzione
Utente `luca`, computer `srv-web01`, cartella `/var/log`, utente normale (il simbolo `$`; l'amministratore avrebbe `#`).
::: fine

::: esercizio percorsi | Assoluto o relativo
Sei in `/home/seba`. Devi andare in `/home/seba/progetti/rete`. Scrivi il comando con un percorso relativo e con uno assoluto. Poi: da `/var/log`, dove arrivi con `cd ../..`?
::: suggerimento
Il percorso assoluto inizia con `/`. Ogni `..` sale di un livello.
::: soluzione
Relativo: `cd progetti/rete`. Assoluto: `cd /home/seba/progetti/rete`. Da `/var/log`, `cd ../..` sale prima a `/var` e poi a `/`: arrivi alla radice.
::: fine

::: esercizio pwd-seq | Dove sei alla fine?
Parti dalla tua cartella personale ed esegui in ordine: `cd /etc`, `cd ..`, `cd home`, `cd seba`. Cosa stampa `pwd`? (Supponi che il tuo utente sia `seba`.)
::: soluzione
`/home/seba`. Da `/etc` sali a `/`, poi entri in `home` (percorso relativo) e poi in `seba`.
::: fine

## Esercizi autonomi

::: esercizio man-ls | Il manuale al lavoro
Usando solo `man ls`, trova le opzioni per ordinare per data e per invertire l'ordine. Poi elenca `/var/log` con i file più recenti in fondo.
::: suggerimento
Dentro `man`, scrivi `/time` e premi Invio per cercare la parola; `n` passa al risultato successivo.
::: suggerimento
Le opzioni sono `-t` e `-r`. Uniscile a `-l`.
::: soluzione
`ls -ltr /var/log`: `-l` formato lungo, `-t` ordina per data di modifica (dal più recente), `-r` inverte l'ordine, così il più recente finisce in fondo, vicino al prompt.
::: fine

::: esercizio nascosti | Cosa nasconde la tua home?
Elenca tutti i file della tua cartella personale, nascosti compresi. Quanti iniziano con un punto? Mostra il contenuto di uno di essi.
::: suggerimento
Ti servono l'opzione `-a` di `ls` e il comando `cat`.
::: soluzione
`ls -a ~` mostra anche file come `.bashrc` e `.profile` e le voci `.` e `..`. `cat ~/.bashrc` mostra le impostazioni della shell: per ora basta sapere che esistono.
::: fine

::: esercizio cd-meno | A cosa serve cd -
Vai in `/etc`, poi in `/var/log`, poi scrivi `cd -` due volte, controllando ogni volta con `pwd`. Cosa succede?
::: soluzione
`cd -` torna alla cartella precedente e la stampa: la prima volta torni in `/etc`, la seconda di nuovo in `/var/log`. È utile quando lavori su due cartelle alla volta.
::: fine

## Laboratorio

Obiettivo: muoverti con sicurezza nella VM e fare il primo accesso a Bandit. Tempo: 90 minuti.

**Parte 1 — esplorazione guidata (40 minuti).** Nella VM Ubuntu, per ogni punto scrivi negli appunti il comando usato e cosa hai visto:

1. Stampa la cartella in cui ti trovi appena apri il terminale.
2. Vai alla radice e elenca il contenuto con i dettagli.
3. Entra in `/etc` e mostra il contenuto di `hostname` e di `os-release`.
4. Elenca `/var/log` con le dimensioni leggibili. Qual è il file più grande?
5. Torna nella tua home con un solo comando di due lettere.
6. Usa Tab per arrivare in `/usr/share/doc` scrivendo il meno possibile.
7. Apri `man pwd`, cerca la parola *physical* e chiudi il manuale.

**Parte 2 — primo accesso a Bandit (50 minuti).** [OverTheWire Bandit](https://overthewire.org/wargames/bandit/) è un gioco a livelli: ogni livello nasconde la password del successivo su un server Linux, e per trovarla devi usare il terminale. Ti colleghi con **SSH**, un programma che apre un terminale su un computer remoto in modo sicuro (lo studierai in Fase 1).

```bash
ssh bandit0@bandit.labs.overthewire.org -p 2220
```

`bandit0` è l'utente, dopo la `@` c'è il server, `-p 2220` indica la porta da usare. Alla prima connessione ti chiede di confermare l'identità del server: scrivi `yes`. La password del livello 0 è indicata sulla pagina del livello 0 del sito. Per uscire dal server scrivi `exit`.

Leggi sul sito l'obiettivo del livello 0 e trova la password del livello 1. Annota negli appunti: livello, comando usato, ragionamento. Non pubblicare le soluzioni online: rovineresti il gioco agli altri.

### Bandit: livelli 1–3

Questa è la pratica di domenica. Per ogni livello leggi l'obiettivo sul sito, collegati con l'utente del livello (`bandit1`, `bandit2`…) e la password trovata al livello prima.

::: esercizio bandit-1 | Livello 1 → 2: un nome scomodo
Il file con la password ha un nome che il terminale interpreta in modo strano.
::: suggerimento
Un nome che inizia con un trattino viene scambiato per un'opzione o per «l'input da tastiera».
::: suggerimento
Indica il file con un percorso che parte dalla cartella corrente: `./` davanti al nome.
::: soluzione
Usa `cat` con il percorso relativo esplicito, cioè `./` seguito dal nome del file. Il punto indica la cartella corrente, così il nome non viene più scambiato per un'opzione. Annota la regola: vale per qualsiasi file con un nome «strano».
::: fine

::: esercizio bandit-2 | Livello 2 → 3: spazi nel nome
Il nome del file contiene degli spazi.
::: suggerimento
Per la shell lo spazio separa gli argomenti: «un nome con spazi» diventa tre argomenti.
::: suggerimento
Metti il nome tra virgolette, oppure scrivi le prime lettere e lascia che Tab completi: aggiunge da solo i caratteri di escape.
::: soluzione
Racchiudi il nome tra virgolette (`cat "nome con spazi"`) oppure usa Tab, che inserisce una barra rovesciata `\` prima di ogni spazio. Se il nome inizia con trattini, combinalo con il trucco del livello precedente.
::: fine

::: esercizio bandit-3 | Livello 3 → 4: un file nascosto
La password è in una cartella, ma `ls` sembra non mostrare nulla.
::: suggerimento
Ricordi come si chiamano i file che iniziano con un punto?
::: soluzione
Entra nella cartella e usa `ls -a` (o `ls -la`): compare il file nascosto, che leggi con `cat`. Nascosto non vuol dire protetto.
::: fine

## Verifica finale

::: quiz l02

## Collegamenti

- Argomenti della Roadmap: [Terminale e shell](#/topic/C18), [Struttura delle directory](#/topic/C19).
- Prossima lezione: [reti, OSI e TCP/IP](#/lesson/l03). Poi, a gennaio, la [Lezione 5](#/lesson/l05) ti insegna a creare, copiare e cercare file.
- Ripasso: completa la lezione per ricevere le schede dei comandi di oggi.
