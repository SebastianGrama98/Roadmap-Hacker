---
id: l40
order: 40
title: Linux: servizi con systemd e log con journalctl
category: C
topics: C24, C29
level: 2
minutes: 210
objectives: Gestire un servizio con systemctl e capire perché non parte | Distinguere avviare e abilitare all'avvio | Leggere e scrivere un file di unità di systemd | Pianificare un'attività con un timer di systemd o con cron | Cercare l'errore giusto con journalctl | Sapere dove stanno i log e come vengono ruotati
---

Nella Lezione 15 hai visto i processi e hai sfiorato `systemctl status`. Oggi impari a governare davvero i **servizi** di Linux, cioè i programmi che devono restare sempre attivi (il server SSH, il server web, il database), e a trovare nei **log** il motivo per cui qualcosa non funziona. Sono le due abilità più usate da chiunque amministri un server Linux.

## Perché ti serve

«Il sito non risponde», «il servizio non parte dopo il riavvio», «stanotte il backup non è andato»: la risposta è quasi sempre in `systemctl status` e in `journalctl`. Chi sa leggerli trova la causa in pochi minuti invece di reinstallare. E sono la base del tuo server personale della prossima lezione.

## Spiegazione da zero

All'accensione, il kernel avvia un solo programma, con PID 1: **systemd**. È lui ad avviare tutto il resto, nell'ordine giusto, a controllare che i servizi restino in vita e a riavviarli se cadono. Ogni cosa che systemd gestisce si chiama **unità**: i servizi (file `.service`), i timer (`.timer`), i socket e altro.

Tutto ciò che servizi e sistema scrivono finisce nel **journal**, il registro centrale che si legge con `journalctl`. È l'equivalente del Visualizzatore eventi di Windows (Lezione 10).

## Concetti fondamentali

### systemctl: i comandi di ogni giorno

| Comando | Cosa fa |
| --- | --- |
| `systemctl status nome` | stato, PID, memoria e ultime righe di log |
| `sudo systemctl start nome` / `stop` | avvia / ferma adesso |
| `sudo systemctl restart nome` | ferma e riavvia |
| `sudo systemctl reload nome` | rilegge la configurazione senza fermarsi (se il servizio lo supporta) |
| `sudo systemctl enable nome` / `disable` | avvia / non avvia **automaticamente al boot** |
| `sudo systemctl enable --now nome` | abilita e avvia subito |
| `systemctl is-active nome`, `is-enabled nome` | risposta di una parola, comoda negli script |
| `systemctl --failed` | i servizi falliti |
| `systemctl list-units --type=service --state=running` | i servizi in esecuzione |

La differenza più importante: **start** agisce adesso, **enable** decide cosa succede al prossimo avvio. Un servizio avviato ma non abilitato sparisce al riavvio; uno abilitato ma fermo partirà solo al prossimo avvio.

### Leggere `systemctl status`

```text
● ssh.service - OpenBSD Secure Shell server
     Loaded: loaded (/usr/lib/systemd/system/ssh.service; enabled; preset: enabled)
     Active: active (running) since Sat 2027-10-02 09:14:03 CEST; 2h ago
   Main PID: 812 (sshd)
```

*Loaded* dice dove sta il file dell'unità e se è abilitato; *Active* dice se sta girando (`active (running)`), se è fermo (`inactive`) o se è fallito (`failed`). Sotto compaiono le ultime righe di log: spesso l'errore è già lì.

### Le unità: un file di testo

I file delle unità stanno in due posti: `/usr/lib/systemd/system/` (quelli installati dai pacchetti: non si modificano) e `/etc/systemd/system/` (quelli dell'amministratore, che hanno la precedenza). Un servizio semplice:

```ini
[Unit]
Description=Sito di prova del laboratorio
After=network.target

[Service]
User=www-data
WorkingDirectory=/srv/labweb
ExecStart=/usr/bin/python3 -m http.server 8080
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

- `[Unit]`: descrizione e ordine (dopo che la rete è pronta);
- `[Service]`: **con quale utente** gira (mai root senza motivo), in quale cartella, quale comando, cosa fare se cade;
- `[Install]`: a quale «obiettivo» si aggancia quando lo abiliti (`multi-user.target` è il normale funzionamento del server).

Dopo aver creato o modificato un file di unità: `sudo systemctl daemon-reload`, perché systemd rilegga i file.

### Pianificare: timer e cron

Per eseguire un'attività a intervalli (backup, controlli) ci sono due strade.

Un **timer di systemd** è una coppia di unità: un `.service` che fa il lavoro e un `.timer` che dice quando.

```ini
[Timer]
OnCalendar=daily
Persistent=true
```

`OnCalendar` accetta valori come `minutely`, `hourly`, `daily`, `weekly` o date precise (`Mon *-*-* 02:00:00`, il lunedì alle 2). `Persistent=true` recupera l'esecuzione persa se il computer era spento. `systemctl list-timers` mostra tutti i timer con la prossima esecuzione.

Il classico **cron** usa una riga per attività, che si modifica con `crontab -e`:

```text
# minuto ora giorno-del-mese mese giorno-della-settimana comando
30 2 * * 1-5 /home/seba/bin/backup.sh
*/15 * * * * /home/seba/bin/controllo.sh
```

La prima riga gira alle 2:30 dal lunedì al venerdì, la seconda ogni 15 minuti. I timer di systemd sono più moderni e i loro risultati finiscono nel journal; cron è più semplice e lo troverai su moltissimi sistemi.

### journalctl: trovare l'errore giusto

| Comando | Cosa mostra |
| --- | --- |
| `journalctl -u ssh` | i log di un servizio |
| `journalctl -u ssh -f` | in tempo reale (come `tail -f`) |
| `journalctl -b` | dall'ultimo avvio; `-b -1` dall'avvio precedente |
| `journalctl -p err -b` | solo errori e peggio, da questo avvio |
| `journalctl --since "1 hour ago"` | nell'ultima ora (anche `--since today`, `--since "2027-10-02 09:00"`) |
| `journalctl -u ssh -n 50 --no-pager` | le ultime 50 righe, senza impaginazione |
| `journalctl --disk-usage` | quanto spazio occupa il journal |

Le priorità vanno da 0 (emergenza) a 7 (debug); `err` è la 3, `warning` la 4. Per leggere i log di sistema serve essere amministratori o nel gruppo `adm`.

### I file di log e la rotazione

Molti programmi scrivono anche file di testo in `/var/log` (per esempio `/var/log/nginx/` per il server web, `/var/log/apt/` per gli aggiornamenti). I file non crescono all'infinito: **logrotate** li **ruota** a intervalli, comprimendo i vecchi (`access.log.2.gz`) e cancellando i più vecchi. La configurazione per programma sta in `/etc/logrotate.d/`. Per cercare in un file ruotato compresso si usano `zcat` o `zgrep`.

## Esempi pratici

Il metodo quando un servizio non parte:

```bash
systemctl status nginx
journalctl -u nginx -n 30 --no-pager
sudo nginx -t
```

1. `status`: è `failed`? Qual è l'ultima riga d'errore?
2. `journalctl`: il messaggio completo, con le righe precedenti.
3. Molti programmi hanno un comando per **verificare la configurazione** senza avviarsi: `nginx -t` per il server web, `sshd -t` per SSH. Spesso dice la riga esatta dell'errore.

Errori classici: la porta è già usata da un altro programma (lo vedi con `ss -tlnp`, Lezione 9), un errore di battitura nel file di configurazione, i permessi su un file o una cartella (Lezione 8).

## Nella vita reale

::: vitareale
Dopo un aggiornamento notturno, il sito interno non risponde. Il sistemista si collega via SSH: `systemctl status nginx` dice `failed`. `journalctl -u nginx` mostra che la porta 80 è già occupata. Con `ss -tlnp` scopre che un collega, il giorno prima, aveva installato per prova un altro server web, abilitato all'avvio: al riavvio è partito per primo e ha preso la porta. Disabilitato il servizio di prova e riavviato nginx, il sito torna. Tempo: sei minuti, senza indovinare.
:::

## Schema riassuntivo

- systemd (PID 1) gestisce le unità: servizi, timer, socket.
- `status`, `start`, `stop`, `restart`, `reload`, `enable`, `disable`, `enable --now`, `--failed`.
- start = adesso; enable = al prossimo avvio.
- Unità in `/etc/systemd/system/`: `[Unit]`, `[Service]` (utente non root, `ExecStart`, `Restart`), `[Install]`; poi `daemon-reload`.
- Pianificare: timer di systemd (`OnCalendar`, `Persistent`) o cron (`crontab -e`, cinque campi).
- `journalctl -u`, `-f`, `-b`, `-p err`, `--since`, `-n`.
- `/var/log`, logrotate, `zgrep` sui file compressi. Verifica della configurazione: `nginx -t`, `sshd -t`.

## Esercizi guidati

::: esercizio start-enable | Avviato o abilitato?
Hai installato un servizio, l'hai avviato con `start` e funziona. Dopo il riavvio del server non c'è più. Perché? Cosa fai?
::: soluzione
L'hai avviato ma non **abilitato**: al riavvio systemd non sapeva di doverlo avviare. `sudo systemctl enable nome` (oppure `enable --now` la prossima volta, per fare tutto insieme). Verifica con `systemctl is-enabled nome`.
::: fine

::: esercizio cron | Leggi il cron
Cosa fanno queste righe? `0 3 * * 0 /root/backup.sh` e `*/10 8-18 * * 1-5 /home/seba/controllo.sh`.
::: soluzione
La prima esegue il backup alle 3:00 di ogni domenica (0 = domenica). La seconda esegue il controllo ogni 10 minuti, dalle 8 alle 18, dal lunedì al venerdì.
::: fine

::: esercizio journal | Il comando giusto
Scrivi il comando per: (a) gli errori di questo avvio; (b) i log di SSH dell'ultima ora; (c) seguire in tempo reale i log del server web nginx.
::: soluzione
(a) `journalctl -p err -b`. (b) `journalctl -u ssh --since "1 hour ago"`. (c) `journalctl -u nginx -f`.
::: fine

## Esercizi autonomi

::: esercizio root | Perché non root?
Nel file di unità del sito di prova c'è `User=www-data`. Cosa succederebbe di diverso se il servizio girasse come root, e perché è una cattiva idea?
::: soluzione
Il programma avrebbe tutti i poteri sul sistema: se qualcuno trovasse una vulnerabilità nel sito, otterrebbe subito il controllo completo del server. Con un utente dedicato e con pochi permessi, un attacco riuscito resta confinato a ciò che quell'utente può fare. È il privilegio minimo applicato ai servizi.
::: fine

::: esercizio boot | Il problema del boot precedente
Stanotte il server si è riavviato da solo e ora funziona. Come trovi cosa è successo prima del riavvio?
::: soluzione
`journalctl -b -1 -p warning` mostra avvisi ed errori dell'avvio precedente; `journalctl -b -1 -n 100` le sue ultime righe, cioè cosa è successo appena prima del riavvio. Se l'ultima riga è di colpo, senza un arresto ordinato, il sospetto va su alimentazione o hardware (Lezione 24).
::: fine

## Laboratorio

Obiettivo: gestire servizi esistenti, creare un servizio e un timer tuoi e cercare errori nei log. Tempo: 150 minuti in due sessioni, nella VM Ubuntu.

**Parte 1 — un servizio esistente (30 minuti).**

1. `systemctl status ssh` (il server SSH della Lezione 15). Leggi *Loaded* e *Active*.
2. Fermalo con `sudo systemctl stop ssh` e guarda `ss -tln`: probabilmente la porta 22 è **ancora** in ascolto, e systemd ti avvisa che `ssh.socket` è attivo. Sulle versioni recenti di Ubuntu, SSH parte «su richiesta»: è systemd a tenere aperta la porta e ad avviare il servizio alla prima connessione. Per fermarlo davvero: `sudo systemctl stop ssh.socket ssh`. Controlla di nuovo con `ss -tln`, poi riavvia con `sudo systemctl start ssh.socket`.
3. `systemctl list-units --type=service --state=running`: quanti servizi girano? Ne riconosci qualcuno?
4. `journalctl -u ssh -n 20 --no-pager`: trovi i tuoi accessi della Lezione 15?

**Parte 2 — il tuo servizio (50 minuti).**

5. Prepara la cartella: `sudo mkdir -p /srv/labweb` e `echo "<h1>Servizio di prova</h1>" | sudo tee /srv/labweb/index.html`.
6. Crea il file dell'unità con `sudo nano /etc/systemd/system/labweb.service` e il contenuto dei concetti fondamentali.
7. `sudo systemctl daemon-reload`, `sudo systemctl enable --now labweb`, `systemctl status labweb`, poi `curl http://localhost:8080`.
8. **Rompilo**: nel file cambia la cartella in una che non esiste, `daemon-reload` e `restart`. Leggi l'errore con `status` e `journalctl -u labweb`, poi correggi.
9. Riavvia la VM: il servizio riparte da solo?

**Parte 3 — un timer (40 minuti).** Crea due file. Il primo, `/etc/systemd/system/orario.service`:

```ini
[Unit]
Description=Scrive data e ora in un file

[Service]
Type=oneshot
ExecStart=/bin/sh -c 'date >> /var/tmp/orario.txt'
```

Il secondo, `/etc/systemd/system/orario.timer`:

```ini
[Unit]
Description=Ogni minuto scrive data e ora

[Timer]
OnCalendar=minutely
Persistent=true

[Install]
WantedBy=timers.target
```

Poi `sudo systemctl daemon-reload`, `sudo systemctl enable --now orario.timer`, `systemctl list-timers` e dopo tre minuti `cat /var/tmp/orario.txt`.

**Parte 4 — riordina (30 minuti).** Disattiva e ferma `orario.timer` e `labweb` con `disable --now`, poi cancella i tre file delle unità e fai `daemon-reload`. Scrivi negli **Appunti** il tuo «metodo per un servizio che non parte» in 5 passi.

::: esercizio lab-systemd | Le domande del laboratorio
Rispondi: quale errore hai visto al punto 8? Perché il timer ha una sezione `[Install]` e il servizio `orario` no?
::: soluzione
Al punto 8 systemd non riesce a entrare nella cartella di lavoro: lo stato è `failed` e il journal indica che la `WorkingDirectory` non esiste (con un codice di uscita del passo «CHDIR»). Il servizio `orario` non va abilitato da solo, perché non deve partire all'avvio: è il **timer** a essere abilitato e ad avviare il servizio a ogni scadenza.
::: fine

## Verifica finale

::: quiz l40

## Collegamenti

- Argomenti: [Servizi (systemd)](#/topic/C24), [Log](#/topic/C29).
- Prima: [processi e SSH](#/lesson/l15), [Windows: servizi ed eventi](#/lesson/l10).
- Dopo: [rete su Linux e Ubuntu Server](#/lesson/l41).
