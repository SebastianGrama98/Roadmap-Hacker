---
id: l42
order: 42
title: Amministrare Ubuntu Server: accessi, firewall, aggiornamenti e backup
category: C
topics: C31
level: 2
minutes: 210
objectives: Creare amministratori con sudo invece di usare root | Proteggere SSH con le chiavi e senza password | Configurare il firewall ufw senza chiudersi fuori | Gestire aggiornamenti manuali e automatici | Pubblicare un servizio web su un server | Fare e soprattutto provare un backup
---

Hai il server, con un IP fisso e SSH. Ora devi renderlo un server **da azienda**: accessi controllati, un firewall che lascia passare solo il necessario, aggiornamenti sotto controllo, un servizio pubblicato e un backup che hai provato a ripristinare. Sono le stesse cose che si fanno, in grande, su ogni server Linux in produzione.

## Perché ti serve

La maggior parte degli incidenti sui server esposti nasce da tre errori: password deboli su SSH, servizi aperti senza motivo, aggiornamenti dimenticati. La maggior parte dei disastri nasce da un quarto: backup mai provati. Questa lezione li affronta tutti e quattro, ed è la base del progetto **P09 «Piccolo server personale»**.

## Spiegazione da zero

Amministrare un server significa decidere e tenere sotto controllo:

- **chi** entra e con quali poteri;
- **cosa** è raggiungibile dalla rete;
- **quanto** è aggiornato;
- **come** si recuperano i dati se qualcosa va storto.

Su Ubuntu Server non c'è un pannello grafico: si lavora con pochi comandi e file di testo, e ogni modifica si verifica subito.

## Concetti fondamentali

### Utenti e sudo

Su Ubuntu l'account **root** non ha una password e non si usa per accedere. Gli amministratori sono utenti normali nel gruppo `sudo`, che usano `sudo` per i singoli comandi: ogni comando resta registrato nei log con il nome di chi l'ha eseguito.

```bash
sudo adduser mario
sudo usermod -aG sudo mario
groups mario
sudo deluser mario sudo
```

`adduser` crea utente, cartella personale e password; `usermod -aG` aggiunge a un gruppo (la `-a` è fondamentale: senza, l'utente perde gli altri gruppi); `deluser utente gruppo` lo toglie dal gruppo. Chi lascia l'azienda: `sudo usermod -L utente` blocca la password, e le sue chiavi SSH vanno rimosse.

### SSH solo con chiavi

Nella Lezione 15 hai creato una coppia di chiavi. Sul server la chiave pubblica va in `~/.ssh/authorized_keys`. Dal PC Windows la copi così (in PowerShell):

```powershell
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh -p 2223 seba@127.0.0.1 "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

Quando l'accesso con chiave funziona, **disattivi le password**. Il file principale `/etc/ssh/sshd_config` include in cima i file di `/etc/ssh/sshd_config.d/`; per ogni impostazione **vince il primo valore letto**, e i file sono letti in ordine alfabetico. Per questo crei un file con un nome che viene prima degli altri, `00-lab.conf`:

```text
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
```

Poi verifichi la configurazione effettiva e riavvii:

```bash
sudo sshd -t
sudo sshd -T | grep -Ei 'passwordauth|permitroot'
sudo systemctl restart ssh
```

::: attenzione La regola d'oro
Prima di chiudere la sessione SSH in cui hai cambiato la configurazione, **apri una seconda finestra e prova un nuovo accesso**. Se non funziona, correggi dalla prima, che è ancora aperta. Chiuderla prima di aver provato è il modo classico di chiudersi fuori da un server.
:::

### Il firewall ufw

`ufw` (*uncomplicated firewall*) è il modo semplice di gestire il firewall di Ubuntu. La politica corretta è: **blocca tutto ciò che entra, poi apri solo il necessario**.

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw enable
sudo ufw status verbose
```

L'ordine conta: **prima** consenti SSH, **poi** attivi il firewall. Al contrario, la tua connessione viene tagliata. Altri comandi utili:

| Comando | Cosa fa |
| --- | --- |
| `sudo ufw allow 80/tcp` | apre la porta 80 TCP |
| `sudo ufw allow from 192.168.60.0/24 to any port 22 proto tcp` | SSH solo da una rete |
| `sudo ufw limit OpenSSH` | consente SSH ma rallenta chi tenta troppe connessioni di fila |
| `sudo ufw app list` | i profili dei programmi installati (OpenSSH, Nginx HTTP…) |
| `sudo ufw status numbered` | le regole numerate |
| `sudo ufw delete 3` | cancella la regola numero 3 |

### Aggiornamenti

```bash
sudo apt update
apt list --upgradable
sudo apt upgrade
cat /var/run/reboot-required 2>/dev/null
```

`update` scarica l'elenco dei pacchetti, `upgrade` installa le nuove versioni. Se esiste il file `/var/run/reboot-required`, un aggiornamento (di solito il kernel) richiede un riavvio, da pianificare.

Su Ubuntu Server è attivo di serie **unattended-upgrades**, che installa da solo gli aggiornamenti di **sicurezza**. Lo verifichi con `systemctl status unattended-upgrades` e ne leggi l'attività in `/var/log/unattended-upgrades/`. In azienda la regola tipica: sicurezza automatica, il resto in una finestra di manutenzione, dopo una prova.

### Pubblicare un servizio

Installi un server web e apri solo la sua porta:

```bash
sudo apt install nginx
systemctl status nginx
sudo ufw allow 'Nginx HTTP'
curl -I http://localhost
```

I file del sito stanno in `/var/www/html/`, la configurazione in `/etc/nginx/`, i log in `/var/log/nginx/`. Prima di ogni riavvio dopo una modifica: `sudo nginx -t` (Lezione 40).

### Backup e ripristino

Il backup più semplice è un archivio compresso con la data nel nome:

```bash
sudo mkdir -p /srv/backup
sudo tar -czf /srv/backup/etc-$(date +%F).tar.gz /etc
tar -tzf /srv/backup/etc-$(date +%F).tar.gz | head
```

`$(date +%F)` inserisce la data nel formato `2027-10-16`. `tar -tzf` elenca il contenuto senza estrarlo. Per copiare su un'altra macchina c'è `rsync`, che trasferisce solo le differenze:

```bash
rsync -a --delete /srv/dati/ backupuser@altro-server:/srv/copia-dati/
```

Ricorda la regola **3-2-1** della Lezione 30: tre copie, su due supporti diversi, una fuori sede. Un backup sullo stesso disco del server **non** protegge dalla rottura del disco né da un ransomware. E soprattutto: un backup vale solo se hai **provato il ripristino**.

### Tenere d'occhio il server

| Comando | Cosa dice |
| --- | --- |
| `df -h` | spazio libero sui dischi |
| `sudo du -sh /var/log/*` | chi occupa spazio |
| `free -h` | memoria |
| `uptime` | da quanto è acceso e il carico |
| `last -n 10` | ultimi accessi |
| `journalctl -u ssh --since today` | tentativi di accesso di oggi |

## Esempi pratici

La checklist del primo giorno di un nuovo server, in ordine:

1. aggiornamenti: `sudo apt update && sudo apt upgrade`;
2. un utente amministratore personale nel gruppo `sudo`, con la sua chiave SSH;
3. SSH solo con chiavi, root disattivato, prova da una seconda finestra;
4. `ufw`: deny in entrata, allow SSH, enable;
5. verifica di unattended-upgrades;
6. installazione del servizio, apertura della sola porta necessaria;
7. backup pianificato **e** prova di ripristino;
8. documentazione: indirizzo, servizi, porte aperte, dove sono i backup, chi ha accesso.

## Nella vita reale

::: vitareale
Una piccola azienda espone su Internet un server Linux per i clienti, con SSH aperto e accesso con password. Nei log, ogni giorno, migliaia di tentativi di accesso automatici con nomi come `admin`, `test`, `oracle`. Un giorno uno va a segno: un vecchio account di prova con password `test123`. Il server diventa parte di una rete che mina criptovalute e attacca altri server. La pulizia richiede la reinstallazione completa. Con le password disattivate su SSH, quell'account dimenticato non sarebbe servito a nulla.
:::

## Schema riassuntivo

- Niente root diretto: utenti nel gruppo `sudo`; `usermod -aG` con la `a`.
- SSH: chiave in `authorized_keys`, poi `PasswordAuthentication no` e `PermitRootLogin no` in un file in `sshd_config.d` che viene letto per primo; `sshd -t`, `sshd -T`; prova da una seconda finestra.
- ufw: deny incoming, allow OpenSSH, **poi** enable; `allow`, `limit`, `status numbered`, `delete`.
- Aggiornamenti: `apt update`, `apt upgrade`, `/var/run/reboot-required`; unattended-upgrades per la sicurezza.
- Servizio: installa, apri solo la sua porta, `nginx -t`.
- Backup: `tar -czf` con la data, `rsync`, regola 3-2-1, **prova del ripristino**.
- Monitoraggio: `df -h`, `du -sh`, `free -h`, `uptime`, `last`.

## Esercizi guidati

::: esercizio ufw-ordine | L'ordine giusto
Un collega collegato via SSH lancia `sudo ufw default deny incoming` e poi `sudo ufw enable`. Cosa succede e come doveva fare?
::: soluzione
Il firewall si attiva bloccando tutto in entrata, comprese le nuove connessioni SSH: ufw avvisa che le connessioni SSH esistenti potrebbero essere interrotte, e da quel momento il collega non riesce più a rientrare. Doveva eseguire `sudo ufw allow OpenSSH` **prima** di `enable`. Ora serve la console (della VM o fisica) per aggiungere la regola.
::: fine

::: esercizio sudo-a | La lettera mancante
Per dare a Mario i permessi di amministratore qualcuno scrive `sudo usermod -G sudo mario`. Mario era nei gruppi `mario`, `contabilita` e `www-data`. Cosa succede?
::: soluzione
Senza `-a` (*append*), `-G` **sostituisce** l'elenco dei gruppi supplementari: Mario resta solo in `sudo` (oltre al suo gruppo principale) e perde `contabilita` e `www-data`, con accessi che smettono di funzionare. Il comando giusto è `sudo usermod -aG sudo mario`.
::: fine

::: esercizio backup-test | Il backup verde
Il backup notturno dà esito «completato» da otto mesi. Cosa manca per poter dire che i dati sono protetti?
::: soluzione
La **prova di ripristino**: estrarre l'archivio in una cartella di prova (o su un'altra macchina) e verificare che i file ci siano e si aprano. Poi controllare dove sta la copia: se è sullo stesso disco o sullo stesso server, non protegge da guasti del disco, furti o ransomware. Serve almeno una copia altrove (3-2-1).
::: fine

## Esercizi autonomi

::: esercizio solo-rete | SSH solo dall'ufficio
L'ufficio ha la rete `10.20.0.0/16`. Scrivi le regole ufw per consentire SSH solo da lì e il sito web (porte 80 e 443) a tutti.
::: soluzione
`sudo ufw allow from 10.20.0.0/16 to any port 22 proto tcp`, poi `sudo ufw allow 80/tcp` e `sudo ufw allow 443/tcp` (oppure il profilo `'Nginx Full'`). Se prima c'era `allow OpenSSH` per tutti, va cancellato con `ufw status numbered` e `ufw delete numero`, **dopo** aver verificato che la nuova regola funziona dalla tua postazione.
::: fine

::: esercizio pieno | Disco pieno
Il servizio web restituisce errori e `df -h` mostra la partizione principale al 100%. Come trovi il colpevole?
::: soluzione
`sudo du -sh /var/* | sort -h` per vedere la cartella più grande, poi scendi di livello (per esempio `sudo du -sh /var/log/* | sort -h`). Colpevoli tipici: log che crescono senza rotazione, backup locali mai cancellati, il journal (`journalctl --disk-usage`, ridotto con `sudo journalctl --vacuum-size=500M`). Dopo aver liberato spazio, si sistema la causa: rotazione dei log o pulizia automatica dei backup vecchi.
::: fine

## Laboratorio

Obiettivo: mettere in sicurezza il server `srv-lab`, pubblicare una pagina e provare backup e ripristino. Tempo: 150 minuti in due sessioni. Lavora via SSH dal PC (Lezione 41).

**Parte 1 — aggiornamenti e utenti (20 minuti).**

1. `sudo apt update && sudo apt upgrade`; controlla se serve un riavvio.
2. Crea l'utente `operatore`, **senza** permessi di amministratore. Con `su - operatore` prova `sudo apt update`: viene rifiutato. Torna al tuo utente con `exit`.

**Parte 2 — SSH con chiavi (30 minuti).**

3. Copia la tua chiave pubblica sul server con il comando dei concetti fondamentali e verifica che entri senza password del server.
4. Crea `/etc/ssh/sshd_config.d/00-lab.conf` con le tre righe, poi `sshd -t`, `sshd -T` e `systemctl restart ssh`.
5. **Da una seconda finestra** di PowerShell prova l'accesso con la chiave: funziona? Ora prova a forzare la password: `ssh -p 2223 -o PubkeyAuthentication=no tuoutente@127.0.0.1` deve rispondere `Permission denied (publickey)`.

**Parte 3 — firewall e servizio (30 minuti).**

6. Configura ufw come nei concetti fondamentali e controlla `sudo ufw status verbose`.
7. Installa nginx e apri `'Nginx HTTP'`. Nella rete `LabServer` di VirtualBox aggiungi l'inoltro: porta host `8081` → `192.168.60.10:80`. Dal PC apri `http://localhost:8081`.
8. Sostituisci la pagina con una tua: `echo "<h1>srv-lab funziona</h1>" | sudo tee /var/www/html/index.html`.
9. Chiudi la porta con `ufw delete` e ricarica la pagina dal PC: non risponde più. Riaprila.

**Parte 4 — backup e ripristino (40 minuti).**

10. Crea un archivio di `/etc` e uno di `/var/www/html` in `/srv/backup` con la data nel nome.
11. **Disastro simulato**: `sudo rm /var/www/html/index.html`. La pagina dal PC non c'è più.
12. **Ripristino**: estrai solo quel file dall'archivio, nella posizione originale: `sudo tar -xzf /srv/backup/www-DATA.tar.gz -C / var/www/html/index.html` (sostituisci DATA). Ricarica la pagina.
13. Pianifica il backup ogni notte alle 2:30 con un timer o con cron (Lezione 40).

**Parte 5 — documentazione (30 minuti).** Scrivi il README del progetto P09: schema (PC, VirtualBox, `srv-lab`), indirizzo, porte aperte e perché, chi ha accesso e come, dove sono i backup, come si ripristina, cosa faresti diversamente in produzione (per esempio la copia fuori sede). Nessuna password e nessuna chiave privata nel README. Snapshot «Server sicuro».

::: esercizio lab-server | Le domande del laboratorio
Rispondi: perché nel comando di ripristino il percorso è `var/www/html/index.html` senza la barra iniziale? Quale regola ufw ti è servita per la pagina e perché la porta 22 era già aperta?
::: soluzione
`tar` salva i percorsi **senza** la barra iniziale (`var/www/html/...`), per evitare di sovrascrivere il sistema per sbaglio quando si estrae: con `-C /` gli dici di estrarre a partire dalla radice, ricomponendo il percorso originale. Per la pagina è servita `allow 'Nginx HTTP'` (porta 80/TCP); la 22 era aperta dalla regola `allow OpenSSH` messa prima di attivare il firewall.
::: fine

## Verifica finale

::: quiz l42

## Collegamenti

- Argomento: [Amministrazione di server Linux](#/topic/C31). Progetto: [P09 · Piccolo server personale](#/project/P09).
- Prima: [utenti e permessi](#/lesson/l08), [SSH](#/lesson/l15), [backup](#/lesson/l30), [systemd e log](#/lesson/l40), [rete su Linux](#/lesson/l41).
- Dopo: [script Bash](#/lesson/l43).
