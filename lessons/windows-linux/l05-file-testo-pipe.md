---
id: l05
order: 5
title: Linux: file, testo, pipe e redirezione
category: C
topics: C20, C28, C25
level: 1
minutes: 150
objectives: Creare, copiare, spostare ed eliminare file e cartelle | Leggere file lunghi con less, head e tail | Modificare un file con nano | Salvare l'output con > e >> | Collegare comandi con la pipe | Cercare con grep e find | Installare programmi con apt
---

Nella Lezione 2 hai imparato a muoverti. Oggi impari a **lavorare**: creare e organizzare file, leggere log, cercare informazioni e collegare comandi tra loro. È qui che il terminale diventa più veloce del mouse.

## Perché ti serve

Un sistemista che cerca un errore in un log da 50.000 righe non lo apre con il blocco note: lo filtra con un comando. Chi lavora in sicurezza conta i tentativi di accesso falliti con una riga. Gli stessi strumenti funzionano su qualsiasi server Linux del mondo.

## Spiegazione da zero

In Linux quasi tutto è un **file di testo**: configurazioni, log, script. Per questo gli strumenti che leggono, filtrano e trasformano testo sono i più importanti.

L'idea chiave di oggi: ogni comando riceve un testo in **ingresso** e produce un testo in **uscita**. La **pipe** (`|`) collega l'uscita di un comando all'ingresso del successivo, come un tubo. La **redirezione** (`>`) manda l'uscita in un file invece che sullo schermo.

## Concetti fondamentali

### Creare, copiare, spostare, eliminare

| Comando | Cosa fa | Esempio |
| --- | --- | --- |
| `mkdir` | crea una cartella | `mkdir -p progetti/rete/catture` |
| `touch` | crea un file vuoto | `touch note.txt` |
| `cp` | copia | `cp note.txt note-copia.txt`, `cp -r cartella copia-cartella` |
| `mv` | sposta **o rinomina** | `mv note.txt progetti/`, `mv vecchio.txt nuovo.txt` |
| `rm` | elimina file | `rm prova.txt`, `rm -r cartella` |

L'opzione `-p` di `mkdir` crea anche le cartelle intermedie mancanti. `-r` (ricorsivo) serve per copiare o eliminare una cartella con tutto il contenuto.

::: attenzione rm non ha il cestino
Quello che elimini con `rm` è perso. Prima di un `rm -r`, guarda cosa stai per cancellare con `ls`. Puoi usare `rm -i` per farti chiedere conferma file per file. Non eseguire mai comandi di eliminazione copiati da Internet senza capirli.
::: fine

### Caratteri jolly

- `*` sostituisce qualsiasi sequenza di caratteri: `ls *.log` elenca tutti i file che finiscono con `.log`.
- `?` sostituisce un solo carattere: `ls file?.txt` trova `file1.txt` e `fileA.txt`, ma non `file10.txt`.

### Leggere i file

| Comando | Quando usarlo |
| --- | --- |
| `cat file` | file corti: lo stampa tutto |
| `less file` | file lunghi: si scorre con le frecce, `/parola` cerca, `q` esce |
| `head -n 20 file` | le prime 20 righe |
| `tail -n 20 file` | le ultime 20 righe |
| `tail -f file` | segue il file in tempo reale: utile sui log (Ctrl+C per uscire) |

Per modificare un file usa **nano**: `nano note.txt`. In basso vedi i comandi: il simbolo `^` significa Ctrl. **Ctrl+O** salva (poi Invio), **Ctrl+X** esce.

### Redirezione

| Simbolo | Significato | Esempio |
| --- | --- | --- |
| `>` | scrive l'uscita in un file, **sovrascrivendolo** | `ls /etc > elenco.txt` |
| `>>` | **aggiunge** in fondo al file | `echo "nuova riga" >> note.txt` |
| `2>` | manda gli **errori** in un file | `find / -name x 2> errori.txt` |
| `2>/dev/null` | butta via gli errori | `find / -name x 2>/dev/null` |

`/dev/null` è un «cestino senza fondo»: quello che ci mandi sparisce. `echo` stampa il testo che gli dai.

### Pipe e filtri

| Comando | Cosa fa |
| --- | --- |
| `grep parola` | tiene solo le righe che contengono la parola (`-i` ignora maiuscole, `-v` tiene quelle che *non* la contengono, `-n` mostra il numero di riga, `-r` cerca in tutte le cartelle) |
| `wc -l` | conta le righe |
| `sort` | ordina (`-n` numericamente, `-r` al contrario) |
| `uniq` | toglie le righe uguali **consecutive** (`-c` le conta): per questo si usa dopo `sort` |
| `cut -d' ' -f3` | prende il terzo campo, usando lo spazio come separatore |

### Trovare i file

```bash
find . -name "*.txt"
find /var/log -type f -size +1M
```

`find` cerca a partire da una cartella (`.` è quella corrente). `-name` cerca per nome (con i jolly tra virgolette), `-type f` solo file, `-size +1M` più grandi di 1 MB. Il comando `file nomefile` dice di che tipo è un file (testo, immagine, programma…).

### Installare programmi: apt

Ubuntu installa i programmi dai **repository**, archivi ufficiali di pacchetti verificati. Serve essere amministratori, quindi si usa `sudo` (lo studierai a fondo nella Lezione 8):

```bash
sudo apt update
sudo apt install tree
tree progetti
sudo apt remove tree
```

`apt update` scarica l'elenco aggiornato dei pacchetti, `apt install` installa, `apt remove` rimuove. `tree` mostra una cartella come un albero: comodo per controllare una struttura.

## Esempi pratici

Contare quanti file ci sono in `/etc`:

```bash
ls /etc | wc -l
```

`ls` produce un nome per riga, la pipe passa l'elenco a `wc -l` che conta le righe.

Cercare tutte le righe con «error» nei log, senza badare alle maiuscole:

```bash
grep -ri "error" /var/log 2>/dev/null | head -n 10
```

`-r` cerca in tutti i file della cartella, `-i` ignora maiuscole e minuscole, gli errori di permesso vengono buttati via, `head` mostra solo i primi 10 risultati.

## Nella vita reale

::: vitareale
Su un server esposto a Internet arrivano continuamente tentativi di accesso. L'analista vuole sapere da quali indirizzi arrivano più tentativi falliti. Con una sola riga — `grep` per tenere i fallimenti, `cut` per estrarre l'indirizzo, `sort` e `uniq -c` per contarli, di nuovo `sort -rn` per mettere in cima i peggiori — ottiene la classifica in un secondo. Nel laboratorio di oggi lo farai su un log di esempio.
::: fine

## Schema riassuntivo

- Creare: `mkdir -p`, `touch`. Copiare: `cp` (`-r` per le cartelle). Spostare o rinominare: `mv`. Eliminare: `rm` (senza cestino!).
- Leggere: `cat`, `less`, `head`, `tail` (`-f` per seguire).
- Modificare: `nano` (Ctrl+O salva, Ctrl+X esce).
- Redirezione: `>` sovrascrive, `>>` aggiunge, `2>` errori, `2>/dev/null` li butta.
- Pipe `|`: l'uscita di un comando diventa l'ingresso del successivo.
- Filtri: `grep`, `wc -l`, `sort`, `uniq -c`, `cut`.
- Cercare file: `find`. Tipo di file: `file`. Installare: `sudo apt install`.

## Esercizi guidati

::: esercizio struttura | Una struttura di cartelle
Con un solo comando crea `~/lab/progetti/rete/catture` e `~/lab/progetti/python` (puoi usare due comandi se preferisci). Poi controlla con `tree` o `ls -R`.
::: suggerimento
Senza `-p`, `mkdir` si lamenta se le cartelle intermedie non esistono.
::: soluzione
`mkdir -p ~/lab/progetti/rete/catture ~/lab/progetti/python`. `mkdir` accetta più cartelle nello stesso comando. Verifica con `tree ~/lab` (se installato) oppure `ls -R ~/lab`.
::: fine

::: esercizio redirezione | Sovrascrivere o aggiungere?
Esegui in ordine: `echo uno > prova.txt`, `echo due > prova.txt`, `echo tre >> prova.txt`. Cosa contiene `prova.txt` alla fine?
::: soluzione
Due righe: `due` e `tre`. Il secondo `>` ha sovrascritto «uno»; `>>` ha aggiunto «tre» in fondo.
::: fine

::: esercizio conta-etc | Contare con la pipe
Quanti file e cartelle che finiscono con `.conf` ci sono direttamente in `/etc`?
::: suggerimento
Elenca con un carattere jolly e passa il risultato a un comando che conta le righe.
::: soluzione
`ls /etc/*.conf | wc -l`. Il numero dipende dal sistema. In alternativa: `ls /etc | grep "\.conf$" | wc -l`, dove `\.` indica un punto vero e `$` la fine della riga.
::: fine

## Esercizi autonomi

::: esercizio ordina | Il file più grande
Trova i 3 file più grandi in `/var/log` (solo quelli nella cartella principale).
::: suggerimento
`ls` ha un'opzione per ordinare per dimensione: cercala in `man ls` (parola *size*).
::: soluzione
`ls -lS /var/log | head -n 4`: `-S` ordina per dimensione decrescente, `head -n 4` mostra la riga del totale più i primi tre file. Con `-h` le dimensioni diventano leggibili: `ls -lhS /var/log | head -n 4`.
::: fine

::: esercizio trova | Cercare un file
Trova tutti i file che finiscono con `.png` dentro `/usr/share` e contali, senza mostrare messaggi di errore.
::: soluzione
`find /usr/share -name "*.png" 2>/dev/null | wc -l`. Le virgolette impediscono alla shell di interpretare l'asterisco prima di passarlo a `find`.
::: fine

::: esercizio nano-conf | Il tuo primo file di configurazione
Con `nano` crea `~/lab/config.txt` con tre righe: `nome=laboratorio`, `utente=tuonome`, `versione=1`. Salva ed esci, poi mostra solo la riga che contiene `utente`.
::: soluzione
`nano ~/lab/config.txt`, scrivi le righe, Ctrl+O e Invio per salvare, Ctrl+X per uscire. Poi `grep utente ~/lab/config.txt`.
::: fine

## Laboratorio

Obiettivo: organizzare file e analizzare un log di accessi con una catena di comandi. Tempo: 90 minuti.

**1. Crea il log di esempio.** Entra in `~/lab` e incolla tutto questo blocco nel terminale (Ctrl+Maiusc+V), poi premi Invio:

```bash
cat > accessi.log << 'FINE'
2027-01-09 08:01:12 192.168.1.20 mario OK
2027-01-09 08:03:45 192.168.1.35 anna OK
2027-01-09 08:15:02 10.0.0.66 admin FALLITO
2027-01-09 08:15:04 10.0.0.66 admin FALLITO
2027-01-09 08:15:07 10.0.0.66 root FALLITO
2027-01-09 08:20:31 192.168.1.20 mario OK
2027-01-09 09:02:10 192.168.1.41 luca FALLITO
2027-01-09 09:02:30 192.168.1.41 luca OK
2027-01-09 09:47:55 10.0.0.66 admin FALLITO
2027-01-09 10:12:08 192.168.1.35 anna OK
2027-01-09 11:30:44 172.16.5.9 backup OK
2027-01-09 11:31:02 10.0.0.66 test FALLITO
FINE
```

`cat > accessi.log` scrive nel file tutto ciò che segue, fino alla riga `FINE`. È un modo veloce per creare un file da un blocco di testo. Ogni riga ha 5 campi separati da spazi: data, ora, indirizzo IP, utente, esito.

**2. Rispondi alle domande con un comando ciascuna** (scrivi comando e risultato negli appunti):

1. Quante righe ha il log?
2. Quanti accessi sono falliti?
3. Quali righe riguardano l'utente `admin`?
4. Quali indirizzi IP compaiono, senza ripetizioni?
5. Da quali indirizzi arrivano i fallimenti, con il numero di tentativi, dal peggiore?
6. Salva il risultato del punto 5 in `report.txt`, poi aggiungi in fondo la data di oggi con `date >> report.txt`.

::: esercizio lab-log | Le soluzioni del laboratorio
Prova tutte e sei le domande prima di aprire la soluzione.
::: suggerimento
Per la domanda 4: estrai il terzo campo con `cut`, poi `sort` e `uniq`.
::: suggerimento
Per la domanda 5: prima tieni solo le righe con FALLITO, poi estrai l'IP, poi `sort | uniq -c | sort -rn`.
::: soluzione
1. `wc -l accessi.log` → 12.
2. `grep FALLITO accessi.log | wc -l` → 6 (oppure `grep -c FALLITO accessi.log`).
3. `grep admin accessi.log` → 3 righe (alle 08:15:02, 08:15:04 e 09:47:55).
4. `cut -d' ' -f3 accessi.log | sort | uniq` → 5 indirizzi.
5. `grep FALLITO accessi.log | cut -d' ' -f3 | sort | uniq -c | sort -rn` → `5 10.0.0.66` e `1 192.168.1.41`.
6. `grep FALLITO accessi.log | cut -d' ' -f3 | sort | uniq -c | sort -rn > report.txt` e poi `date >> report.txt`.

Hai appena fatto la stessa analisi che fa un analista di sicurezza: l'indirizzo 10.0.0.66 prova nomi utente diversi (admin, root, test), un comportamento tipico dei tentativi automatici di indovinare le password.
::: fine

**3. Riordina.** Sposta `accessi.log` e `report.txt` in `~/lab/progetti`, poi elimina `prova.txt` se l'hai creato negli esercizi.

### Bandit: livelli 4–7

Pratica di domenica. Leggi sempre l'obiettivo del livello sul sito: le proprietà del file da cercare sono scritte lì.

::: esercizio bandit-4 | Livello 4 → 5: l'unico file leggibile
Tra tanti file, uno solo contiene testo leggibile.
::: suggerimento
C'è un comando che dice di che tipo è un file. Puoi usarlo su tutti i file della cartella insieme, con un carattere jolly.
::: suggerimento
Attenzione ai nomi che iniziano con un trattino: usa `./` davanti al jolly.
::: soluzione
Usa `file` su tutti i file della cartella con `./*`: uno solo risulta di tipo testo (ASCII text). Leggilo con `cat` usando il trucco `./` del livello 1.
::: fine

::: esercizio bandit-5 | Livello 5 → 6: cercare per proprietà
Il file ha una dimensione precisa e altre caratteristiche indicate nell'obiettivo.
::: suggerimento
`find` cerca per dimensione con `-size`. Per i byte esatti si usa il suffisso `c`.
::: suggerimento
Per escludere gli eseguibili esiste `! -executable`. Combina le condizioni nello stesso comando.
::: soluzione
Un `find` sulla cartella con `-size` (in byte, suffisso `c`), `-type f` e `! -executable` restituisce un solo file. Leggilo con `cat`.
::: fine

::: esercizio bandit-6 | Livello 6 → 7: da qualche parte sul server
Il file è «da qualche parte sul server», con proprietario, gruppo e dimensione precisi.
::: suggerimento
Cerca a partire dalla radice `/`. `find` ha le opzioni `-user` e `-group`.
::: suggerimento
Comparirà una valanga di «Permesso negato»: mandali nel cestino senza fondo con la redirezione degli errori.
::: soluzione
`find /` con `-user`, `-group` e `-size` presi dall'obiettivo, più `2>/dev/null` per nascondere gli errori. Rimane un solo risultato.
::: fine

::: esercizio bandit-7 | Livello 7 → 8: la parola giusta
La password è sulla stessa riga di una parola indicata nell'obiettivo, in un file enorme.
::: soluzione
`grep` con quella parola sul file: stampa solo la riga che ti serve.
::: fine

## Verifica finale

::: quiz l05

## Collegamenti

- Argomenti: [File e cartelle](#/topic/C20), [Pipe e redirezione](#/topic/C28), [Gestione pacchetti](#/topic/C25).
- Prima: [il terminale](#/lesson/l02). Dopo: [utenti, gruppi e permessi](#/lesson/l08).
- Questa analisi dei log tornerà nel progetto [P10 · Analisi di log](#/project/P10) della Fase 3.
