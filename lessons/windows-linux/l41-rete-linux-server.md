---
id: l41
order: 41
title: Rete su Linux e la tua VM Ubuntu Server
category: C
topics: C30
level: 2
minutes: 150
objectives: Leggere indirizzi, rotte e porte con ip e ss | Interrogare il DNS con dig e resolvectl | Usare /etc/hosts sapendo quando conviene | Installare Ubuntu Server senza interfaccia grafica | Assegnare un IP statico con Netplan in sicurezza | Raggiungere il server via SSH dal tuo PC
---

Fino a oggi hai usato Linux con l'interfaccia grafica. I server veri non ce l'hanno: si installano, si configurano in rete e poi si amministrano solo da terminale, spesso a distanza. In questa lezione crei la tua **VM Ubuntu Server**, le dai un indirizzo fisso e impari i comandi di rete che userai ogni giorno. Il server ti accompagnerà per tutta la Fase 3.

## Perché ti serve

Un server deve avere un indirizzo che non cambia, altrimenti i client non lo trovano. Quando «non si collega», un sistemista deve capire in un minuto se il problema è l'indirizzo, il gateway, il DNS o la porta. I comandi sono diversi da Windows, ma il metodo è quello della Lezione 6: dal basso verso l'alto.

## Spiegazione da zero

Su Linux la configurazione di rete ha tre livelli:

1. il **kernel** tiene gli indirizzi e le rotte attive in questo momento: li leggi e li modifichi al volo con `ip`, ma le modifiche spariscono al riavvio;
2. un **gestore di rete** applica la configurazione a ogni avvio: su Ubuntu Server è `systemd-networkd`, su Ubuntu Desktop è NetworkManager;
3. **Netplan** è il file di configurazione unico di Ubuntu: scrivi cosa vuoi in un file YAML dentro `/etc/netplan/`, e Netplan lo traduce per il gestore giusto.

Per i nomi, Ubuntu usa `systemd-resolved`: i programmi chiedono a un piccolo DNS locale (`127.0.0.53`), che inoltra ai server DNS veri.

## Concetti fondamentali

### I comandi di base

| Comando | A cosa serve | Equivalente Windows |
| --- | --- | --- |
| `ip -br a` | indirizzi di tutte le interfacce, in breve | `ipconfig` |
| `ip -br link` | interfacce e stato (UP/DOWN) | |
| `ip route` | tabella di routing; la riga `default via` è il gateway | `route print` |
| `ping -c 4 host` | raggiungibilità, 4 pacchetti | `ping` |
| `tracepath host` | il percorso, router per router | `tracert` |
| `ss -tlnp` | porte TCP in ascolto con il programma | `netstat -ano` |
| `ss -tnp` | connessioni TCP attive | |
| `dig nome` | interrogare il DNS | `nslookup` |
| `resolvectl status` | quali DNS sta usando il sistema | `ipconfig /all` |
| `hostnamectl` | nome del computer | `hostname` |

Le opzioni di `ss` si leggono come parole: **t**cp, **l**istening (in ascolto), **n**umeric (numeri invece di nomi), **p**rocess (con il programma; serve `sudo` per vedere quelli degli altri utenti).

### dig: il DNS visto da vicino

```bash
dig example.com
dig +short example.com
dig example.com MX
dig @9.9.9.9 example.com
```

Il primo mostra la risposta completa: la **ANSWER SECTION** con gli indirizzi, il TTL (quanti secondi la risposta resta in cache), il server che ha risposto e il tempo. `+short` dà solo il risultato. Puoi chiedere un tipo di record preciso (A, AAAA, MX, TXT, Lezione 6) o interrogare un server diverso con `@`. Confrontare la risposta del DNS aziendale con quella di un DNS pubblico è il modo più rapido per capire se il problema è il DNS interno.

Su Ubuntu `dig` è nel pacchetto `bind9-dnsutils`; se manca, `sudo apt install bind9-dnsutils`.

### /etc/hosts

È una piccola rubrica locale, consultata **prima** del DNS:

```text
127.0.0.1      localhost
192.168.60.10  srv-lab
```

Utile in laboratorio o per una prova veloce. In azienda va usata con parsimonia: una voce dimenticata in `/etc/hosts` fa «vedere» a un solo computer un indirizzo diverso da tutti gli altri, ed è un guasto difficile da trovare. Anche Windows ha lo stesso file, in `C:\Windows\System32\drivers\etc\hosts`.

### Netplan: l'IP statico

Un file Netplan per un server con IP fisso:

```yaml
network:
  version: 2
  ethernets:
    enp0s3:
      dhcp4: false
      addresses:
        - 192.168.60.10/24
      routes:
        - to: default
          via: 192.168.60.1
      nameservers:
        addresses: [192.168.60.1, 9.9.9.9]
```

Regole del formato YAML: l'**indentazione** con gli spazi (mai tabulazioni) è la struttura del file, i trattini indicano elementi di un elenco. Un solo spazio fuori posto e il file non è valido.

Due comandi:

- `sudo netplan try` applica la configurazione e, se entro 120 secondi non premi Invio per confermare, **torna automaticamente a quella precedente**. È la rete di sicurezza quando lavori a distanza: se perdi la connessione, aspetti e torna tutto com'era;
- `sudo netplan apply` applica definitivamente.

I file in `/etc/netplan/` devono essere leggibili solo da root (`sudo chmod 600 file`): Netplan avvisa se sono troppo aperti.

### Rete con NAT in VirtualBox

Per il server usi una **Rete con NAT** (*NAT Network*), come nella Lezione 32: le VM collegate alla stessa rete si vedono tra loro ed escono su Internet attraverso il router virtuale di VirtualBox, che ha il primo indirizzo della rete (`.1`). Dal tuo PC il server si raggiunge con un **inoltro di porta** configurato sulla rete.

## Esempi pratici

Il metodo «non si collega» su Linux, dal basso verso l'alto:

```bash
ip -br link
ip -br a
ip route
ping -c 2 192.168.60.1
ping -c 2 9.9.9.9
dig +short example.com
ss -tlnp
```

1. L'interfaccia è UP? 2. Ha un indirizzo, nella rete giusta? 3. C'è il gateway? 4. Il gateway risponde? 5. Internet risponde per indirizzo? 6. Il DNS risolve i nomi? 7. Il servizio è in ascolto sulla porta? Il primo passo che fallisce ti dice dove guardare.

## Nella vita reale

::: vitareale
Un tecnico sposta un server in una nuova sede e cambia l'indirizzo modificando a mano il file Netplan, collegato da remoto. Lancia `netplan apply`, sbaglia il gateway e perde la connessione: il server è a 40 km e nessuno in sede sa accedere alla console. Mezza giornata persa. Da allora la sua procedura dice: sempre `netplan try`, che con un errore torna indietro da solo dopo due minuti, e sempre un accesso alternativo (la console della macchina virtuale o la scheda di gestione remota del server) prima di toccare la rete a distanza.
:::

## Schema riassuntivo

- Livelli: kernel (`ip`, al volo), gestore di rete (systemd-networkd), Netplan (`/etc/netplan/*.yaml`).
- `ip -br a`, `ip -br link`, `ip route`, `ping -c`, `tracepath`, `ss -tlnp`, `dig`, `resolvectl status`, `hostnamectl`.
- `dig +short`, `dig nome MX`, `dig @server nome`.
- `/etc/hosts` viene prima del DNS: utile per prove, pericoloso se dimenticato.
- Netplan: YAML con spazi; `addresses`, `routes` con `to: default`, `nameservers`; `netplan try` prima di `apply`; permessi 600.
- Metodo: interfaccia, indirizzo, gateway, ping gateway, ping Internet, DNS, porta.

## Esercizi guidati

::: esercizio leggi-ip | Leggi l'output
`ip -br a` mostra `enp0s3 UP 169.254.12.7/16`. Cosa significa e cosa controlli?
::: soluzione
L'interfaccia è collegata, ma l'indirizzo `169.254.x.x` è un indirizzo automatico locale: il computer non ha ricevuto risposta dal DHCP (Lezione 6). Controlli che il DHCP sia attivo sulla rete, che la VM sia collegata alla rete giusta in VirtualBox e, se doveva avere un IP statico, il file Netplan.
::: fine

::: esercizio ss | Chi ascolta?
In `sudo ss -tlnp` vedi `LISTEN 0 511 127.0.0.1:8080 ... users:(("python3",pid=1500,...))`. Un collega dice che dal suo PC non raggiunge il servizio sulla porta 8080. Perché?
::: soluzione
Il servizio ascolta solo su `127.0.0.1`, cioè accetta connessioni **solo dalla macchina stessa**. Per essere raggiungibile dalla rete deve ascoltare su `0.0.0.0` (tutte le interfacce) o sull'indirizzo della scheda di rete. Si cambia nella configurazione del programma, e poi va verificato il firewall (Lezione 42).
::: fine

::: esercizio yaml | Trova l'errore
In un file Netplan c'è `addresses: 192.168.60.10` (senza trattino, sulla stessa riga) e `via: 192.168.60.1` senza `to: default`. Cosa manca?
::: soluzione
Gli indirizzi sono un **elenco** e vogliono il prefisso: `addresses: [192.168.60.10/24]` oppure su una riga sotto con il trattino `- 192.168.60.10/24`. La rotta deve dire **verso dove**: `- to: default` con `via: 192.168.60.1` indentato allo stesso livello di `to`. `sudo netplan generate` o `netplan try` segnalano questi errori prima di applicarli.
::: fine

## Esercizi autonomi

::: esercizio dns-diag | Funziona per IP ma non per nome
Dal server, `ping -c 2 9.9.9.9` funziona, `ping example.com` dice «Temporary failure in name resolution». Quali comandi usi e cosa cerchi?
::: soluzione
Il problema è il DNS. `resolvectl status`: quali server DNS sono configurati sull'interfaccia? Se nessuno, manca `nameservers` nel file Netplan. Poi `dig @9.9.9.9 example.com`: se un DNS pubblico risponde, il problema è il DNS configurato, non la rete. Infine controlli `/etc/hosts` per voci strane.
::: fine

::: esercizio hosts-pericolo | La voce dimenticata
Un solo PC dell'ufficio apre una «vecchia versione» del gestionale web, tutti gli altri quella nuova. Il DNS è corretto. Qual è la prima ipotesi e come la verifichi?
::: soluzione
Una voce nel file `hosts` di quel PC, rimasta da una prova, che manda il nome del gestionale al vecchio server. Su Windows apri `C:\Windows\System32\drivers\etc\hosts`; su Linux `/etc/hosts`. Il confronto tra `ping nome` (che usa anche il file hosts) e `nslookup nome` o `dig nome` (che chiedono direttamente al DNS) rivela la differenza.
::: fine

## Laboratorio

Obiettivo: creare la VM Ubuntu Server con IP statico e raggiungerla via SSH dal PC. Tempo: 90 minuti. Servono circa 2 GB di RAM libera per la nuova VM.

**Parte 1 — la rete (10 minuti).** In VirtualBox: *Strumenti* → *Rete* → scheda *Reti con NAT* → *Crea*. Nome `LabServer`, prefisso `192.168.60.0/24`, **DHCP attivo** (servirà durante l'installazione).

**Parte 2 — l'installazione (40 minuti).**

1. Scarica **Ubuntu Server 26.04 LTS** dalla pagina ufficiale [ubuntu.com/download/server](https://ubuntu.com/download/server).
2. Nuova VM: 2 GB di RAM, 2 CPU, disco da 25 GB, scheda di rete collegata a *Rete con NAT* → `LabServer`.
3. Nell'installazione testuale: lingua e tastiera italiana, rete lasciata in DHCP, disco intero, nome server `srv-lab`, il tuo utente con una password robusta. Alla domanda su **OpenSSH server**, seleziona l'installazione. Non aggiungere altri pacchetti.
4. Al termine accedi dalla console, poi `ip -br a` e `ip route`: annota indirizzo, gateway e interfaccia.

**Parte 3 — l'IP statico (25 minuti).**

5. `ls /etc/netplan/` e leggi il file presente con `sudo cat`. Fai una copia: `sudo cp /etc/netplan/*.yaml ~/netplan-backup.yaml`.
6. Se il file in cima dice che è generato da *cloud-init* e che le modifiche non sopravvivono, disattiva la configurazione di rete di cloud-init come indicato nel commento stesso: `echo 'network: {config: disabled}' | sudo tee /etc/cloud/cloud.cfg.d/99-disable-network-config.cfg`.
7. Modifica il file con `sudo nano` e scrivi la configurazione dei concetti fondamentali, con il nome della tua interfaccia. `sudo chmod 600` sul file.
8. `sudo netplan try`: se la rete funziona (`ping -c 2 9.9.9.9` da un'altra console con Alt+F2), premi Invio per confermare. Altrimenti aspetta: tornerà la configurazione di prima.
9. Riavvia e controlla con `ip -br a` che l'indirizzo sia `192.168.60.10`.

**Parte 4 — SSH dal PC (15 minuti).** In VirtualBox, nella rete `LabServer`, scheda *Inoltro delle porte*: regola TCP, porta host `2223`, IP guest `192.168.60.10`, porta guest `22`. Dal PC, in PowerShell: `ssh -p 2223 tuoutente@127.0.0.1`. Da qui in poi lavorerai sul server da questa finestra, comoda per copiare e incollare. Fai uno **snapshot** «Server pulito».

::: esercizio lab-rete | Le domande del laboratorio
Rispondi: perché durante l'installazione serve il DHCP, ma poi il server ha un IP statico? Perché la regola di inoltro della Parte 4 ha l'IP del guest, mentre quella della Lezione 15 no?
::: soluzione
Il DHCP serve all'installatore per avere subito rete e scaricare gli aggiornamenti; un server però deve avere un indirizzo **stabile**, che si sceglie fuori dall'intervallo che il DHCP distribuisce (o si riserva sul DHCP). Nella Lezione 15 la VM era in modalità NAT semplice, una rete privata con un'unica VM; in una Rete con NAT possono esserci più VM, quindi la regola deve dire **a quale** inoltrare.
::: fine

## Verifica finale

::: quiz l41

## Collegamenti

- Argomento: [Networking su Linux](#/topic/C30).
- Prima: [DHCP, DNS e diagnosi](#/lesson/l06), [TCP, UDP e porte](#/lesson/l09), [SSH](#/lesson/l15), [systemd e log](#/lesson/l40).
- Dopo: [amministrare Ubuntu Server](#/lesson/l42).
