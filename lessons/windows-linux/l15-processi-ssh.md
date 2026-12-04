---
id: l15
order: 15
title: Linux: processi e accesso remoto con SSH
category: C
topics: C23, C26
level: 1
minutes: 180
objectives: Distinguere programma e processo e leggere PID e PPID | Elencare e filtrare i processi con ps, top e pgrep | Fermare un processo con il segnale giusto | Gestire lavori in primo piano e in sottofondo | Collegarti a un altro computer con SSH | Creare una coppia di chiavi e accedere senza password | Copiare file in sicurezza con scp
---

Finora hai lavorato seduto davanti alla VM. Gli amministratori veri lavorano quasi sempre **a distanza**: si collegano ai server con SSH e controllano cosa gira. Oggi impari entrambe le cose: come vedere e governare i processi, e come entrare in un computer Linux dal tuo PC Windows.

## Perché ti serve

«Il server è bloccato», «quel programma consuma tutta la CPU», «devo riavviare un servizio senza riavviare tutto»: sono situazioni quotidiane. E SSH è la porta d'ingresso a praticamente ogni server Linux, router e dispositivo di rete del mondo. In sicurezza è anche uno dei servizi più attaccati: capire come funzionano le chiavi è il primo passo per proteggerlo.

## Spiegazione da zero

Un **programma** è un file sul disco, per esempio `/usr/bin/nano`. Un **processo** è un programma **in esecuzione**: ha una zona di memoria, un proprietario e un numero identificativo, il **PID**. Se apri nano due volte hai due processi dello stesso programma.

Ogni processo nasce da un altro processo, il **genitore** (il suo numero è il **PPID**). Quando scrivi un comando nel terminale, il genitore è la shell. All'inizio di tutto c'è il processo con PID 1, che su Ubuntu è **systemd**: è lui ad avviare i servizi.

**SSH** (*Secure Shell*) apre un terminale su un computer remoto attraverso un canale **cifrato**: chi intercetta il traffico non vede né i comandi né la password. Il programma che si collega è il **client**; dall'altra parte risponde il **server SSH**, che ascolta sulla porta **22**.

## Concetti fondamentali

### Vedere i processi

```bash
ps aux
ps aux | grep firefox
pgrep -a nano
pstree
top
```

| Comando | Cosa fa |
| --- | --- |
| `ps aux` | elenca tutti i processi con utente, PID, %CPU, %MEM e comando |
| `ps aux \| grep nome` | filtra per nome (con le pipe della Lezione 5) |
| `pgrep -a nome` | trova i PID dei processi con quel nome |
| `pstree` | mostra l'albero genitori e figli |
| `top` | elenco aggiornato in tempo reale; `q` per uscire, `M` ordina per memoria, `P` per CPU |
| `htop` | come top ma più leggibile (si installa con `sudo apt install htop`) |

Nella colonna `STAT` di `ps` trovi lo stato: `R` in esecuzione, `S` in attesa (la maggior parte), `T` fermato, `Z` *zombie* (terminato ma non ancora «raccolto» dal genitore).

In alto, `top` mostra il **load average**: tre numeri che indicano quanti processi in media sono stati pronti a lavorare nell'ultimo minuto, negli ultimi 5 e negli ultimi 15. Va confrontato con il numero di core: 4,0 su una macchina da 4 core significa «pieno carico».

### Fermare un processo: i segnali

Per fermare un processo gli si manda un **segnale**:

| Comando | Segnale | Effetto |
| --- | --- | --- |
| `kill 1234` | TERM (15) | chiede di terminare: il programma può salvare e chiudere bene |
| `kill -9 1234` | KILL (9) | termina subito, senza possibilità di salvare |
| `pkill nome` | TERM | come kill, ma per nome |
| Ctrl+C | INT | interrompe il programma in primo piano |

Regola: prima `kill` normale, aspetta qualche secondo, e solo se non basta `kill -9`. Puoi fermare solo i tuoi processi; per quelli degli altri utenti serve `sudo`.

### Primo piano e sottofondo

| Azione | Effetto |
| --- | --- |
| `comando &` | avvia il comando in sottofondo: il terminale resta libero |
| Ctrl+Z | sospende il programma in primo piano |
| `jobs` | elenca i lavori del terminale |
| `bg` | fa ripartire in sottofondo il lavoro sospeso |
| `fg` | lo riporta in primo piano |

Un lavoro in sottofondo si chiude se chiudi il terminale. Per i servizi che devono restare sempre attivi si usa systemd, che studierai in Fase 3. Intanto puoi già chiedere lo stato di un servizio con `systemctl status nome`.

### SSH: collegarsi

```bash
ssh utente@indirizzo
ssh -p 2222 utente@indirizzo
```

Alla **prima connessione** il client mostra l'**impronta** (*fingerprint*) della chiave del server e chiede se fidarsi. Se rispondi `yes`, la memorizza nel file `~/.ssh/known_hosts`. Se un giorno l'impronta cambia, SSH ti avvisa con un messaggio molto evidente: può essere un server reinstallato, ma anche qualcuno che si spaccia per il server. In azienda non si ignora: si verifica.

Windows 10 e 11 hanno già il client SSH: il comando `ssh` funziona direttamente in PowerShell.

### Le chiavi: accesso senza password

Invece della password si può usare una **coppia di chiavi**:

- la **chiave privata** resta solo sul tuo computer e non si dà a nessuno;
- la **chiave pubblica** si copia sui server, nel file `~/.ssh/authorized_keys` dell'utente.

Quando ti colleghi, il server mette alla prova il client: solo chi possiede la chiave privata corrispondente può rispondere correttamente. La password non viaggia nemmeno. Le chiavi sono più sicure delle password, a patto di proteggere quella privata, meglio ancora con una **passphrase**.

```bash
ssh-keygen -t ed25519
```

Crea la coppia: `~/.ssh/id_ed25519` (privata) e `~/.ssh/id_ed25519.pub` (pubblica). `ed25519` è il tipo di chiave moderno consigliato. I permessi contano (Lezione 8): cartella `~/.ssh` a `700`, chiave privata a `600`, `authorized_keys` a `600`.

### Copiare file

```bash
scp report.txt utente@server:/home/utente/
scp -P 2222 utente@server:/var/log/syslog .
```

`scp` copia file attraverso SSH, nei due sensi. Attenzione: qui la porta si indica con la **P maiuscola**.

## Esempi pratici

Trovare chi consuma più memoria e fermarlo con ordine:

```bash
ps aux --sort=-%mem | head -n 6
kill 4821
sleep 3
ps -p 4821
```

`--sort=-%mem` ordina per memoria decrescente, `head` mostra l'intestazione e i primi 5. Dopo `kill`, `ps -p` controlla se il processo esiste ancora: se sì, solo allora `kill -9`.

## Nella vita reale

::: vitareale
Di notte arriva un avviso: un server web risponde lentissimo. Il sistemista si collega da casa con SSH usando la sua chiave, apre `top` e vede uno script di backup al 100% di CPU, partito due volte per errore. Ferma la copia in più con `kill`, controlla che il sito risponda e annota l'accaduto nel ticket. Il giorno dopo corregge la pianificazione del backup. Tutto senza muoversi da casa e senza riavviare niente.
:::

## Schema riassuntivo

- Processo = programma in esecuzione, con PID e genitore (PPID). PID 1 = systemd.
- `ps aux`, `pgrep -a`, `pstree`, `top`/`htop`. Load average da confrontare con i core.
- `kill` (TERM) prima, `kill -9` (KILL) solo se serve.
- `&`, Ctrl+Z, `jobs`, `bg`, `fg`.
- `ssh utente@host`, porta 22 (`-p` per cambiarla). L'impronta del server finisce in `known_hosts`.
- Chiavi: `ssh-keygen -t ed25519`; la pubblica va in `authorized_keys`; la privata non si condivide mai (permessi 600).
- `scp` per copiare file (`-P` maiuscola per la porta).

## Esercizi guidati

::: esercizio ps-leggi | Leggi una riga di ps
`seba  2314  97.5  1.2  ... R  10:02  12:40 python3 calcolo.py`. Chi l'ha avviato, che PID ha, cosa sta facendo e quanta CPU usa?
::: soluzione
L'utente seba, PID 2314; stato `R`, cioè in esecuzione; usa il 97,5% di un core. È un programma Python, probabilmente un ciclo che lavora senza sosta (o un ciclo infinito della Lezione 11).
::: fine

::: esercizio segnali | Il segnale giusto
Un editor non risponde più ma potrebbe avere dati non salvati. Che comandi usi, e in che ordine?
::: soluzione
Prima `kill PID` (segnale TERM), che dà al programma la possibilità di chiudersi bene. Aspetti qualche secondo e controlli con `ps -p PID`. Solo se è ancora vivo usi `kill -9 PID`, sapendo che i dati non salvati andranno persi.
::: fine

::: esercizio chiavi | Quale chiave va dove?
Hai creato `id_ed25519` e `id_ed25519.pub`. Quale copi sul server e in quale file? Quale non deve mai lasciare il tuo PC?
::: soluzione
Sul server copi la **pubblica** (`.pub`) aggiungendola a `~/.ssh/authorized_keys` dell'utente con cui accedi. La **privata** (`id_ed25519`, senza estensione) resta solo sul tuo PC, protetta da permessi stretti e possibilmente da una passphrase.
::: fine

## Esercizi autonomi

::: esercizio sottofondo | Lavori in sottofondo
Nella VM esegui `sleep 300 &`, poi `sleep 600`, sospendi il secondo con Ctrl+Z, guarda `jobs`, rimandalo in sottofondo con `bg` e poi chiudi entrambi con `kill`. Annota i comandi.
::: soluzione
`sleep 300 &` mostra un numero di lavoro e un PID. `sleep 600` occupa il terminale; Ctrl+Z lo sospende (`jobs` lo mostra come *Stopped*), `bg` lo fa ripartire in sottofondo. Per chiuderli: `kill %1 %2` (i numeri dei lavori di `jobs`), oppure `pkill sleep`.
::: fine

::: esercizio load | Il carico
Un server con 2 core mostra in `top` un load average di `3.90, 3.75, 2.10`. Cosa ti dice?
::: soluzione
Negli ultimi 1 e 5 minuti il carico è stato quasi il doppio dei core disponibili: processi in coda che aspettano la CPU. Il valore a 15 minuti (2,10) dice che il problema è iniziato da poco. Guarda in `top` quali processi usano più CPU.
::: fine

::: esercizio known-hosts | L'avviso di SSH
Collegandoti a un server di sempre, SSH mostra un avviso che la chiave dell'host è cambiata e rifiuta la connessione. Cosa fai, e cosa non fai?
::: soluzione
Non cancelli la riga da `known_hosts` per «far sparire l'errore». Prima chiedi o verifichi se il server è stato reinstallato o sostituito: se sì, ottieni la nuova impronta da una fonte fidata (il collega che l'ha reinstallato, la console del server) e solo allora aggiorni `known_hosts` (con `ssh-keygen -R indirizzo`). Se nessuno sa niente, potrebbe essere un attacco: segnala.
::: fine

## Laboratorio

Obiettivo: amministrare la VM Ubuntu da Windows via SSH, prima con la password e poi con una chiave. Tempo: 120 minuti.

**Parte 1 — il server SSH nella VM (20 minuti).**

```bash
sudo apt update
sudo apt install openssh-server
systemctl status ssh
```

`systemctl status ssh` deve mostrare il servizio attivo (premi `q` per uscire). Il server ascolta sulla porta 22: controllalo con `ss -tln` (Lezione 9).

**Parte 2 — aprire la strada dal PC alla VM (20 minuti).** La VM è in rete NAT (Lezione 1): dal PC non si raggiunge direttamente. Serve un **inoltro di porta**:

1. Spegni la VM. In VirtualBox: *Impostazioni* della VM → *Rete* → scheda 1 (NAT) → pulsante **Inoltro delle porte** (*Port Forwarding*).
2. Aggiungi una regola: protocollo TCP, porta host `2222`, porta guest `22` (gli indirizzi puoi lasciarli vuoti).
3. Riavvia la VM.

Ora tutto ciò che arriva al PC sulla porta 2222 viene girato alla porta 22 della VM.

**Parte 3 — il primo accesso (20 minuti).** In PowerShell sul PC (sostituisci `seba` con il tuo utente della VM):

```powershell
ssh -p 2222 seba@127.0.0.1
```

Confronta l'impronta mostrata con quella vera, che nella VM leggi con `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`. Se coincidono, rispondi `yes` e inserisci la password. Sei dentro: prova `whoami`, `hostname`, `top`. Esci con `exit`.

**Parte 4 — accesso con chiave (40 minuti).**

4. In PowerShell sul PC crea la coppia di chiavi (premi Invio per il percorso proposto e scegli una passphrase):

```powershell
ssh-keygen -t ed25519
```

5. Copia la chiave pubblica nella VM. Windows non ha `ssh-copy-id`, ma basta una riga:

```powershell
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh -p 2222 seba@127.0.0.1 "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

Il testo della chiave pubblica viaggia dentro SSH e viene aggiunto in fondo ad `authorized_keys`, con i permessi giusti.

6. Riprova `ssh -p 2222 seba@127.0.0.1`: ora ti chiede la **passphrase della chiave**, non la password dell'utente. La differenza è importante: la passphrase sblocca la chiave sul tuo PC e non viene mai inviata al server.

**Parte 5 — processi a distanza (20 minuti).**

7. Collegato via SSH, avvia `sleep 1000 &` e trovalo con `pgrep -a sleep`.
8. Apri una seconda finestra di PowerShell, collegati di nuovo e ferma quel processo con `kill`.
9. Dal PC copia un file nella VM con `scp -P 2222 .\appunti.txt seba@127.0.0.1:~/` (crea prima un file di prova) e verifica che sia arrivato.

::: attenzione Solo nella tua rete
L'inoltro di porta di VirtualBox rende la VM raggiungibile dal tuo PC. Non aprire mai la porta SSH del router di casa verso Internet: i server SSH esposti ricevono tentativi di accesso automatici di continuo.
:::

### Bandit: livelli 12–20

Pratica della domenica (due domeniche). Questi livelli usano proprio SSH, processi e porte. Stai giocando sul server di OverTheWire, che è fatto apposta e ti autorizza a esplorare **solo** quel server e le sue porte locali, come indicato nelle istruzioni di ogni livello.

::: esercizio bandit-12 | Livello 12 → 13: compressioni a strati
Il file è un *hexdump* di un file compresso più volte.
::: suggerimento
Lavora in una cartella temporanea tua: `mktemp -d` ne crea una. `xxd -r` trasforma l'hexdump nel file originale.
::: suggerimento
Ad ogni passo usa `file` per scoprire che tipo di compressione c'è (gzip, bzip2, tar), rinomina con l'estensione giusta e decomprimi. Ripeti finché esce testo.
::: soluzione
Il metodo: `xxd -r` per ottenere il binario, poi un ciclo di `file` → rinomina → `gunzip`, `bunzip2` o `tar xf` secondo il tipo, fino a trovare un file di testo. Annota ogni passaggio: è un ottimo esercizio di metodo.
::: fine

::: esercizio bandit-13 | Livello 13 → 14: la chiave privata
Invece della password ricevi una chiave privata SSH.
::: suggerimento
`ssh` ha un'opzione per indicare quale chiave usare: cercala in `man ssh`.
::: soluzione
Usa `ssh -i` seguito dal file della chiave per entrare come utente del livello successivo. Se il gioco non permette la connessione dal server stesso, copia la chiave sul tuo computer (per esempio con `scp`) e ricorda che SSH la rifiuta se i permessi non sono `600` (Lezione 8).
::: fine

::: esercizio bandit-14 | Livelli 14 → 16: parlare con una porta
Devi inviare la password a una porta del server, prima in chiaro, poi con TLS.
::: suggerimento
`nc` (netcat) apre una connessione TCP e ti fa scrivere direttamente. Per la versione cifrata serve un client TLS: `openssl` ne ha uno.
::: soluzione
Livello 14: `nc` verso `localhost` e la porta indicata, poi incolli la password. Livello 15: `openssl s_client -connect localhost:PORTA`, poi incolli la password. È lo stesso HTTPS della Lezione 9, senza browser.
::: fine

::: esercizio bandit-16 | Livello 16 → 17: quale porta risponde?
Tra un intervallo di porte locali, solo alcune sono aperte e una sola parla TLS e restituisce la credenziale.
::: suggerimento
Prima scopri quali porte sono aperte. `nmap` può controllare un intervallo di porte di `localhost`, che qui è il server del gioco.
::: soluzione
`nmap` sull'intervallo indicato per trovare le porte aperte, poi provi le candidate con `openssl s_client`. La risposta giusta è una chiave privata: salvala in un file con permessi `600` e usala come al livello 13. È il tuo primo uso di nmap, su un sistema che ti autorizza a farlo.
::: fine

::: esercizio bandit-17 | Livelli 17 → 20: diff, ssh e SUID
Tre livelli brevi: due file quasi uguali, un accesso che si chiude subito, un programma con permessi speciali.
::: suggerimento
Livello 17: c'è un comando che mostra solo le righe diverse tra due file. Livello 18: `ssh` può eseguire un comando senza aprire una shell. Livello 19: ricordi il bit SUID della Lezione 8?
::: soluzione
17: `diff` tra i due file. 18: aggiungi il comando in fondo a `ssh` (per esempio `ssh ... cat readme`), così viene eseguito prima che il profilo ti disconnetta. 19: il programma con SUID gira con i permessi del suo proprietario: eseguilo passandogli il comando per leggere il file della password del livello successivo.
::: fine

## Verifica finale

::: quiz l15

## Collegamenti

- Argomenti: [Processi](#/topic/C23), [SSH](#/topic/C26).
- Prima: [utenti e permessi](#/lesson/l08), [TCP, UDP e porte](#/lesson/l09).
- I servizi gestiti da systemd e la messa in sicurezza di SSH li studierai nella Fase 3.
