---
id: l08
order: 8
title: Linux: utenti, gruppi, permessi e sudo
category: C
topics: C21, C22
level: 1
minutes: 150
objectives: Leggere chi sei e a quali gruppi appartieni | Capire /etc/passwd, /etc/group e /etc/shadow | Usare sudo in modo consapevole | Leggere i permessi di un file e di una cartella | Cambiare i permessi con chmod in forma simbolica e numerica | Cambiare proprietario e gruppo con chown | Creare una cartella condivisa per un gruppo
---

Finora hai usato Linux come unico utente. Un server però ha molti utenti: persone, ma anche programmi. Oggi impari **chi può fare cosa**: è la base dell'amministrazione e il primo mattone della sicurezza.

## Perché ti serve

Metà dei problemi in un'azienda è «non riesco ad aprire il file» o «tutti possono leggere le buste paga». Entrambi sono problemi di permessi. In sicurezza, i permessi sbagliati sono una delle prime cose che si cercano: un file di configurazione leggibile da tutti con dentro una password è una vulnerabilità vera. E anche in Bandit, dal livello 13 in poi, ti serviranno.

## Spiegazione da zero

Linux è un sistema **multiutente**: più utenti possono usarlo contemporaneamente, ognuno con i propri file. Ogni file appartiene a **un utente** (il proprietario) e a **un gruppo**. Un gruppo è un insieme di utenti che condividono dei diritti, come «ufficio tecnico» o «amministrazione».

Per ogni file Linux decide cosa possono fare tre categorie di persone:

1. il **proprietario** (*user*, `u`);
2. i membri del **gruppo** del file (*group*, `g`);
3. **tutti gli altri** (*others*, `o`).

E per ciascuna categoria ci sono tre permessi: **lettura** (`r`), **scrittura** (`w`), **esecuzione** (`x`).

Poi c'è **root**, l'amministratore: può fare tutto, ignorando i permessi. Proprio per questo non si lavora mai come root. Su Ubuntu si lavora come utente normale e si chiede il potere di root solo per un singolo comando, con **sudo**.

## Concetti fondamentali

### Chi sei

```bash
whoami
id
groups
```

`whoami` stampa il tuo nome utente. `id` mostra il tuo numero utente (UID), il gruppo principale e tutti i gruppi. Su Ubuntu il primo utente creato fa parte del gruppo `sudo`: è questo che gli permette di usare sudo.

### I file degli utenti

Ogni riga di `/etc/passwd` descrive un utente, con campi separati da `:`:

```text
seba:x:1000:1000:Sebastian,,,:/home/seba:/bin/bash
```

| Campo | Significato |
| --- | --- |
| `seba` | nome utente |
| `x` | la password non è qui: è in `/etc/shadow` |
| `1000` | UID, il numero dell'utente (root ha 0; su Ubuntu gli utenti normali partono da 1000) |
| `1000` | GID, il numero del gruppo principale |
| `Sebastian,,,` | descrizione |
| `/home/seba` | cartella personale |
| `/bin/bash` | la shell che parte all'accesso |

Molte righe riguardano **utenti di sistema**, usati dai programmi e non dalle persone: spesso hanno come shell `/usr/sbin/nologin`, che impedisce l'accesso.

`/etc/group` elenca i gruppi e i loro membri (`sudo:x:27:seba`). `/etc/shadow` contiene le password, non in chiaro ma trasformate da un algoritmo (*hash*), ed è leggibile solo da root e da pochi programmi di sistema.

### sudo

```bash
sudo apt update
```

`sudo` esegue **un solo comando** come root, dopo averti chiesto **la tua** password (non quella di root). Per qualche minuto non te la richiede. Ogni uso di sudo viene registrato nei log di sistema.

::: attenzione Prima leggi, poi sudo
sudo spegne tutte le protezioni. Non aggiungerlo a un comando solo perché «senza non funziona»: prima capisci *perché* non funziona. E non eseguire mai con sudo comandi copiati da Internet che non capisci.
:::

### Gestire utenti e gruppi

| Comando | Cosa fa |
| --- | --- |
| `sudo adduser anna` | crea l'utente con la sua cartella personale e chiede la password |
| `sudo addgroup progetto` | crea un gruppo |
| `sudo usermod -aG progetto anna` | aggiunge anna al gruppo progetto |
| `groups anna` | mostra i gruppi di anna |
| `sudo passwd anna` | cambia la password di anna |
| `su - anna` | apre una sessione come anna (serve la sua password); `exit` per tornare |
| `sudo deluser --remove-home anna` | elimina l'utente e la sua cartella |
| `sudo delgroup progetto` | elimina il gruppo |

::: importante La -a di usermod
In `usermod -aG` la `a` significa *append*, «aggiungi». Senza `-a`, l'utente viene tolto da tutti gli altri gruppi secondari e resta solo in quello indicato. Su un amministratore, significa perdere sudo.
:::

L'appartenenza a un nuovo gruppo vale dal **prossimo accesso**: se aggiungi te stesso a un gruppo, devi uscire e rientrare.

### Leggere i permessi

```bash
ls -l
```

```text
-rwxr-x--- 1 anna progetto 2048 gen 12 10:30 backup.sh
drwxr-xr-x 2 seba seba     4096 gen 12 09:15 documenti
```

| Parte | Significato |
| --- | --- |
| primo carattere | tipo: `-` file, `d` cartella (*directory*), `l` collegamento |
| `rwx` | permessi del proprietario |
| `r-x` | permessi del gruppo |
| `---` | permessi degli altri |
| `anna` | proprietario |
| `progetto` | gruppo |

Quindi `backup.sh`: anna può leggerlo, modificarlo ed eseguirlo; i membri di progetto possono leggerlo ed eseguirlo; gli altri niente.

**Su un file e su una cartella i permessi significano cose diverse:**

| Permesso | Su un file | Su una cartella |
| --- | --- | --- |
| `r` | leggere il contenuto | elencare i nomi dei file |
| `w` | modificare il contenuto | creare, eliminare, rinominare file al suo interno |
| `x` | eseguirlo come programma | entrarci (`cd`) e raggiungere i file al suo interno |

Una conseguenza importante: **eliminare un file dipende dai permessi della cartella**, non da quelli del file.

### Cambiare i permessi: chmod

**Forma simbolica**: chi (`u`, `g`, `o`, `a` = tutti), cosa (`+` aggiungi, `-` togli, `=` imposta esattamente), quali permessi.

```bash
chmod u+x script.sh
chmod go-w relazione.txt
chmod o= stipendi.csv
```

**Forma numerica**: ogni permesso ha un valore, `r` = 4, `w` = 2, `x` = 1. Si sommano per ogni categoria:

| Numero | Permessi | Uso tipico |
| --- | --- | --- |
| 7 | `rwx` | |
| 6 | `rw-` | |
| 5 | `r-x` | |
| 4 | `r--` | |
| 0 | `---` | |
| **755** | `rwxr-xr-x` | programmi e cartelle pubbliche |
| **644** | `rw-r--r--` | file normali |
| **700** | `rwx------` | cartelle private |
| **600** | `rw-------` | file privati, chiavi SSH |
| **770** | `rwxrwx---` | cartelle di gruppo |

```bash
chmod 640 relazione.txt
```

### Cambiare proprietario e gruppo: chown

```bash
sudo chown anna relazione.txt
sudo chown anna:progetto relazione.txt
sudo chown -R anna:progetto /srv/progetto
```

Solo root può cambiare il proprietario di un file, per questo serve sudo. `-R` applica il cambio a una cartella e a tutto il suo contenuto.

### Due permessi speciali

- **umask**: decide i permessi dei file nuovi. Il comando `umask` la mostra: con `0022` i file nuovi nascono `644`, con `0002` nascono `664` (il gruppo può anche scrivere).
- **SUID**: guarda `ls -l /usr/bin/passwd`. Al posto della `x` del proprietario c'è una `s`: il programma gira con i diritti del **proprietario** (root), non di chi lo lancia. È così che un utente normale può cambiare la propria password in `/etc/shadow`. Un programma SUID scritto male è una via classica per diventare root: lo ritroverai nella parte di sicurezza del percorso.

## Esempi pratici

Scenario: hai scritto uno script e non parte.

```bash
./backup.sh
```

Risposta: `Permesso negato` (o `Permission denied`). Controlli con `ls -l backup.sh`: è `-rw-r--r--`, manca la `x`. Soluzione: `chmod u+x backup.sh`, poi lo esegui di nuovo. Il `./` davanti serve perché Linux cerca i programmi solo nelle cartelle di sistema, non in quella corrente.

## Nella vita reale

::: vitareale
In un'azienda la cartella dell'ufficio paghe appartiene al gruppo `paghe` con permessi `770`: chi è nel gruppo lavora, gli altri non vedono nemmeno i nomi dei file. Quando un dipendente cambia reparto, l'amministratore lo toglie dal gruppo: i suoi accessi cambiano in un colpo solo, senza toccare un file. Gestire i permessi per gruppi e non per singole persone è una regola d'oro, insieme al **principio del privilegio minimo**: a ognuno solo i permessi che gli servono.
:::

## Schema riassuntivo

- `whoami`, `id`, `groups`: chi sei e in quali gruppi.
- `/etc/passwd` utenti, `/etc/group` gruppi, `/etc/shadow` hash delle password (solo root).
- `sudo` = un comando come root, con la tua password. Usalo con giudizio.
- `usermod -aG gruppo utente`: mai dimenticare la `a`.
- Permessi: proprietario, gruppo, altri × lettura, scrittura, esecuzione.
- Numeri: r=4, w=2, x=1. 755, 644, 700, 600, 770.
- `chmod` cambia i permessi, `chown` proprietario e gruppo.
- Su una cartella, `x` = entrare, `w` = creare ed eliminare file.

## Esercizi guidati

::: esercizio leggi | Leggi i permessi
Cosa possono fare proprietario, gruppo e altri con `drwxr-x--- 2 anna progetto 4096 gen 12 cantiere`?
::: suggerimento
Il primo carattere è `d`: ricordati cosa significano r, w, x su una cartella.
::: soluzione
È una cartella. anna può elencare, creare ed eliminare file ed entrarci (`rwx`). I membri di progetto possono elencare i file ed entrarci, ma non crearne o eliminarne (`r-x`). Gli altri non possono nemmeno entrare (`---`).
::: fine

::: esercizio numeri | Dai simboli ai numeri e ritorno
Converti in numero: `rwxr-x---`, `rw-r-----`, `rw-rw-r--`. Converti in simboli: `755`, `600`, `711`.
::: suggerimento
Per ogni gruppo di tre: r=4, w=2, x=1, e somma.
::: soluzione
`rwxr-x---` = 750, `rw-r-----` = 640, `rw-rw-r--` = 664. `755` = `rwxr-xr-x`, `600` = `rw-------`, `711` = `rwx--x--x`.
::: fine

::: esercizio chmod-sim | Comandi chmod
Scrivi il comando per: (a) rendere eseguibile `avvio.sh` solo per il proprietario; (b) togliere a tutti gli altri ogni permesso su `note.txt`; (c) impostare `report.pdf` a lettura e scrittura per il proprietario e sola lettura per il gruppo.
::: soluzione
(a) `chmod u+x avvio.sh`. (b) `chmod o= note.txt` (oppure `chmod o-rwx note.txt`). (c) `chmod 640 report.pdf`, oppure `chmod u=rw,g=r,o= report.pdf`.
::: fine

## Esercizi autonomi

::: esercizio elimina | Il file protetto
Un file è `-r--r--r--` e appartiene a te, dentro una cartella tua con permessi `rwx`. Riesci a eliminarlo? Provalo nella VM e spiega.
::: suggerimento
Rileggi cosa dipende dai permessi della cartella.
::: soluzione
Sì. `rm` ti chiede conferma perché il file è protetto in scrittura, ma eliminare un file significa modificare la cartella, e sulla cartella hai `w`. Per proteggere davvero un file bisogna proteggere la cartella che lo contiene.
::: fine

::: esercizio chiave | La chiave SSH
Ti colleghi a un server con una chiave privata SSH, ma il programma rifiuta la chiave dicendo che i permessi sono «too open». Il file è `-rw-r--r--`. Cosa fai e perché ssh si comporta così?
::: soluzione
`chmod 600 chiave`. SSH rifiuta una chiave privata leggibile da altri utenti: chiunque la legga potrebbe entrare al posto tuo. È un controllo di sicurezza voluto. Ti servirà anche in Bandit.
::: fine

::: esercizio settesette | Perché non 777?
Un collega, per «risolvere» un problema di accesso, esegue `chmod -R 777 /var/www`. Funziona. Spiega in tre righe perché è una pessima idea.
::: soluzione
777 dà a **tutti** gli utenti del sistema, compresi i programmi, il permesso di modificare e sostituire ogni file. Se un servizio viene compromesso, l'attaccante può cambiare il sito o inserire codice. Il problema vero (proprietario o gruppo sbagliato) resta irrisolto. La soluzione corretta è sistemare `chown` e dare solo i permessi necessari.
::: fine

## Laboratorio

Obiettivo: creare utenti e una cartella condivisa per un gruppo, e capire cosa succede quando qualcosa non va. Tempo: 90 minuti, tutto nella VM.

**Parte 1 — chi sei (15 minuti).**

1. Esegui `whoami`, `id` e `groups`. Annota i tuoi gruppi.
2. Trova la tua riga in `/etc/passwd` con `grep $(whoami) /etc/passwd` e spiega ogni campo.
3. Prova `cat /etc/shadow`, poi `sudo head -n 3 /etc/shadow`. Perché la prima volta fallisce?

**Parte 2 — permessi su un file (20 minuti).**

4. In `~/lab` crea con nano il file `saluto.sh` con queste due righe:

```bash
#!/bin/bash
echo "Ciao da $USER, oggi è $(date +%A)"
```

5. Esegui `./saluto.sh`: che errore ricevi? Guarda i permessi con `ls -l`, poi rendilo eseguibile e riprova.
6. Imposta i permessi a `700` e controlla. Chi può leggerlo adesso?

**Parte 3 — la cartella di gruppo (45 minuti).**

7. Crea il gruppo e due utenti di prova (per i campi richiesti da `adduser` basta premere Invio; usa password di prova che non usi altrove):

```bash
sudo addgroup progetto
sudo adduser anna
sudo adduser luca
sudo usermod -aG progetto anna
sudo usermod -aG progetto luca
groups anna
```

8. Crea la cartella condivisa e assegnala al gruppo:

```bash
sudo mkdir /srv/progetto
sudo chown root:progetto /srv/progetto
sudo chmod 770 /srv/progetto
ls -ld /srv/progetto
```

9. Con il tuo utente prova `ls /srv/progetto`. Perché fallisce, anche se sei amministratore?
10. Diventa anna con `su - anna`, crea un file con `echo "Piano di lavoro" > /srv/progetto/piano.txt` e guarda `ls -l /srv/progetto`. **A quale gruppo appartiene il file?** Poi `exit`.
11. Diventa luca con `su - luca`. Riesci a leggere il file con `cat`? Riesci ad aggiungere una riga con `echo "aggiunta" >> /srv/progetto/piano.txt`? Poi `exit`.
12. Correggi la cartella perché i file nuovi prendano il gruppo `progetto`: `sudo chmod g+s /srv/progetto`. Ora `ls -ld` mostra una `s` nei permessi del gruppo.
13. Come anna crea `piano2.txt` e controlla gruppo e permessi. Se il gruppo non ha `w`, aggiungilo con `chmod g+w /srv/progetto/piano2.txt`. Come luca, aggiungi una riga: ora funziona.

::: esercizio lab-gruppo | Spiega cosa è successo
Rispondi alle domande dei punti 9, 10 e 11 e spiega perché il punto 12 risolve il problema.
::: suggerimento
Guarda con attenzione la colonna del gruppo in `ls -l` per `piano.txt`.
::: soluzione
Punto 9: tu non sei nel gruppo progetto, quindi per la cartella sei tra gli «altri», che hanno `---`. Essere nel gruppo sudo non conta finché non usi sudo.

Punti 10–11: il file creato da anna appartiene al gruppo principale di anna, che su Ubuntu si chiama `anna`, non a `progetto`. Per quel file luca è quindi tra gli «altri»: di solito può leggerlo (`r`) ma non modificarlo.

Punto 12: il bit **setgid** (`g+s`) su una cartella fa sì che i file creati al suo interno ereditino il gruppo della cartella. Così ogni nuovo file appartiene a `progetto` e i permessi del gruppo valgono per tutti i membri. I permessi esatti dei file nuovi dipendono dalla umask: per questo al punto 13 controlli e, se serve, aggiungi `w` al gruppo.
::: fine

**Parte 4 — riordina (10 minuti).**

```bash
sudo deluser --remove-home anna
sudo deluser --remove-home luca
sudo delgroup progetto
sudo rm -r /srv/progetto
```

### Bandit: livelli 8–11

Pratica di domenica. Questi livelli introducono comandi nuovi: per ognuno leggi prima il manuale (`man`).

::: esercizio bandit-8 | Livello 8 → 9: la riga unica
La password è l'unica riga del file che compare una sola volta.
::: suggerimento
Hai già usato `uniq` nella Lezione 5. Ricordi perché va sempre dopo `sort`?
::: suggerimento
In `man uniq` cerca l'opzione che mostra solo le righe non ripetute.
::: soluzione
Ordina il file con `sort` e passa il risultato a `uniq -u`, che stampa solo le righe che compaiono una volta. Senza `sort`, le righe uguali non sarebbero vicine e `uniq` non le riconoscerebbe.
::: fine

::: esercizio bandit-9 | Livello 9 → 10: testo dentro dati binari
Il file è quasi tutto illeggibile; la password è una delle poche stringhe leggibili, preceduta da alcuni `=`.
::: suggerimento
Esiste un comando che estrae dai file binari solo le sequenze di caratteri leggibili: si chiama come le «stringhe» in inglese.
::: soluzione
`strings` sul file estrae le parti leggibili; filtra con `grep` cercando più segni `=` consecutivi.
::: fine

::: esercizio bandit-10 | Livello 10 → 11: base64
Il file contiene dati codificati in base64.
::: suggerimento
Base64 non è una cifratura: è un modo di scrivere dati qualsiasi usando solo caratteri stampabili. Chiunque può decodificarlo.
::: soluzione
Il comando `base64` con l'opzione `-d` (*decode*) restituisce il testo originale. Annota la differenza tra **codifica** (reversibile da chiunque) e **cifratura** (serve una chiave): è una domanda classica nei colloqui di sicurezza.
::: fine

::: esercizio bandit-11 | Livello 11 → 12: lettere ruotate
Tutte le lettere sono state spostate di 13 posizioni nell'alfabeto (ROT13).
::: suggerimento
Il comando `tr` sostituisce caratteri: gli dai due insiemi e trasforma il primo nel secondo.
::: soluzione
Usa `tr` con due insiemi di lettere: da `A-Za-z` a `N-ZA-Mn-za-m`. Ogni lettera viene sostituita con quella 13 posizioni dopo; applicando ROT13 due volte si torna al testo originale.
::: fine

## Verifica finale

::: quiz l08

## Collegamenti

- Argomenti: [Permessi](#/topic/C21), [Utenti e gruppi](#/topic/C22).
- Prima: [file, testo e pipe](#/lesson/l05). Gli account di Windows li vedi nella [Lezione 10](#/lesson/l10).
- I permessi torneranno in sicurezza, quando studierai l'escalation dei privilegi in laboratorio.
