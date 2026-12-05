---
id: l49
order: 49
title: Firewall e segmentazione della rete
category: B
topics: B18, F08
level: 2
minutes: 180
objectives: Spiegare come un firewall valuta le regole | Distinguere firewall senza stato e con stato | Gestire il firewall di Windows e di Linux da riga di comando | Progettare zone di rete con il privilegio minimo | Scrivere e applicare una lista di accesso estesa su un router Cisco | Leggere i log per capire cosa viene bloccato
---

Nella Lezione 48 hai diviso la rete in VLAN, ma il router lasciava comunque passare tutto da una VLAN all'altra. Separare non basta: bisogna **decidere chi può parlare con chi**. È il lavoro del **firewall**, e il ragionamento che c'è dietro si chiama **segmentazione**. È una delle difese più efficaci contro gli attacchi che si diffondono nella rete, ransomware in testa.

## Perché ti serve

Quando un ransomware entra da un PC, il danno dipende da quanto può allargarsi. In una rete «piatta», dove tutti vedono tutto, raggiunge server e backup in poche ore. In una rete segmentata, resta confinato in una zona. Configurare regole, capire perché una regola blocca un'applicazione e leggere i log del firewall sono attività quotidiane per sistemisti e tecnici di rete.

## Spiegazione da zero

Un **firewall** esamina il traffico e, in base a **regole**, lo lascia passare o lo blocca. Ogni regola dice: da dove (origine), verso dove (destinazione), quale protocollo e porta, cosa fare (consentire o bloccare).

Due principi valgono per tutti i firewall:

1. le regole si leggono **dall'alto in basso** e si applica **la prima che corrisponde**: l'ordine conta;
2. alla fine c'è sempre una regola implicita: **tutto ciò che non è consentito è bloccato** (o dovrebbe esserlo).

Ci sono firewall **di rete** (un apparato tra una zona e l'altra, o il router stesso) e firewall **dell'host** (sul singolo computer: Windows Defender Firewall, ufw su Ubuntu). Si usano insieme: difesa a più livelli.

## Concetti fondamentali

### Senza stato e con stato

- Un filtro **senza stato** (*stateless*), come le liste di accesso di un router, valuta ogni pacchetto da solo. Se consenti una richiesta, devi pensare anche alla **risposta**, che arriva nell'altro verso.
- Un firewall **con stato** (*stateful*) tiene una tabella delle connessioni: se una connessione è stata aperta da una richiesta consentita, le risposte passano automaticamente. Quasi tutti i firewall moderni, compresi quelli di Windows e di Linux, funzionano così.

I firewall «di nuova generazione» riconoscono anche le **applicazioni** e gli utenti, non solo porte e indirizzi, e spesso integrano la prevenzione delle intrusioni (IPS).

### Zone e segmentazione

Una rete aziendale tipica si divide in **zone**, ciascuna con un livello di fiducia:

| Zona | Esempi | Regola tipica |
| --- | --- | --- |
| Utenti | PC degli uffici | verso i server, solo i servizi necessari |
| Server | file server, gestionale, AD | raggiungibili solo sulle porte dei servizi |
| Gestione | interfacce di amministrazione, console | solo dalle postazioni degli amministratori |
| Ospiti | Wi-Fi dei visitatori | solo Internet, nessuna rete interna |
| Dispositivi | telecamere, stampanti, sensori | solo ciò che serve al loro funzionamento |
| **DMZ** | server esposti su Internet (sito, posta) | raggiungibili da fuori, ma **non** possono aprire connessioni verso l'interno |

Il principio è il **privilegio minimo** applicato alla rete: ogni zona può raggiungere solo ciò che le serve, il resto è bloccato. Si controlla non solo il traffico da e verso Internet («nord-sud»), ma anche quello **tra zone interne** («est-ovest»), che è quello sfruttato da un attaccante già entrato.

### Il firewall di Windows

Windows Defender Firewall applica regole diverse in base al **profilo** della rete: *Dominio* (la rete aziendale riconosciuta), *Privato* (casa), *Pubblico* (bar, aeroporto: il più restrittivo).

```powershell
Get-NetFirewallProfile | Select-Object Name, Enabled, DefaultInboundAction
New-NetFirewallRule -DisplayName "Lab web 8080" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow -Profile Private
Get-NetFirewallRule -DisplayName "Lab*" | Select-Object DisplayName, Enabled, Direction, Action
Remove-NetFirewallRule -DisplayName "Lab web 8080"
```

In azienda le regole del firewall dei PC si distribuiscono con i criteri di gruppo (Lezione 32) o con Intune, non a mano.

### Il firewall di Linux

`ufw` (Lezione 42) è un'interfaccia semplice sopra il firewall del kernel (*nftables*). Per vedere cosa viene bloccato si attivano i log:

```bash
sudo ufw logging on
sudo journalctl -k | grep "UFW BLOCK" | tail -n 5
```

Ogni riga riporta interfaccia, indirizzo di origine (`SRC=`), di destinazione (`DST=`), protocollo e porta di destinazione (`DPT=`).

### Le liste di accesso Cisco

Sui router Cisco i filtri si scrivono con le **ACL** (*Access Control List*). Le ACL **estese** valutano origine, destinazione, protocollo e porta:

```ios
ip access-list extended MAGAZZINO-IN
 permit udp any any eq 67
 deny ip 192.168.20.0 0.0.0.255 192.168.10.0 0.0.0.255
 permit tcp 192.168.20.0 0.0.0.255 host 192.168.2.5 eq 80
 permit icmp 192.168.20.0 0.0.0.255 192.168.2.0 0.0.0.255
 exit
interface g0/0.20
 ip access-group MAGAZZINO-IN in
```

Riga per riga: consenti le richieste DHCP (porta 67), blocca il magazzino verso l'ufficio, consenti il web verso il server 192.168.2.5, consenti il ping verso la LAN2. Tutto il resto: bloccato dalla regola implicita finale. Si usano le stesse wildcard mask di OSPF (Lezione 48), e `host` indica un singolo indirizzo.

L'ACL si applica a un'interfaccia in una direzione: `in` (il traffico che **entra** nel router da lì) o `out`. Le ACL estese si mettono **vicino all'origine** del traffico, così il traffico vietato viene scartato subito. Per vederle: `show access-lists` (con il numero di corrispondenze per riga) e `show ip interface g0/0.20`.

## Esempi pratici

Progettare le regole parte da una tabella dei flussi **necessari**, non dall'elenco di cosa bloccare:

| Da | A | Servizio | Motivo |
| --- | --- | --- | --- |
| Utenti | File server | SMB 445/TCP | cartelle condivise |
| Utenti | Controller di dominio | DNS, Kerberos, LDAP | accesso al dominio |
| Utenti | Internet | HTTP/HTTPS | navigazione |
| Amministratori | Server | RDP 3389, SSH 22 | gestione |
| Ospiti | Internet | HTTP/HTTPS, DNS | navigazione |
| Tutti | Tutto il resto | — | **bloccato** e registrato |

Ogni riga della tabella diventa una regola, con un commento che spiega il motivo e chi l'ha richiesta. Una regola senza motivo, dopo un anno, nessuno ha il coraggio di toglierla: è così che i firewall si riempiono di buchi.

## Nella vita reale

::: vitareale
Un'azienda manifatturiera subisce un ransomware entrato da un PC dell'ufficio acquisti. La rete è segmentata: la VLAN degli uffici raggiunge i server solo sulle porte dei servizi, e le macchine della produzione stanno in una zona separata, raggiungibile solo dalla postazione di supervisione. Gli uffici restano fermi due giorni, ma le linee di produzione non si fermano mai e i backup, in una zona di gestione isolata, sono intatti. Tre anni prima la stessa azienda aveva una rete piatta: un'infezione simile aveva fermato tutto per una settimana.
:::

## Schema riassuntivo

- Regole lette dall'alto, vale la prima che corrisponde; alla fine tutto bloccato.
- Firewall di rete e dell'host, insieme.
- Senza stato (ACL: pensa anche alle risposte) e con stato (le risposte passano da sole).
- Zone: utenti, server, gestione, ospiti, dispositivi, DMZ; privilegio minimo; controllo anche est-ovest.
- Windows: profili Dominio, Privato, Pubblico; `Get-NetFirewallProfile`, `New-NetFirewallRule`, `Remove-NetFirewallRule`.
- Linux: `ufw`, `ufw logging on`, righe `UFW BLOCK` nel journal.
- Cisco: `ip access-list extended`, `permit`/`deny` origine destinazione porta, `ip access-group NOME in|out`, vicino all'origine; `show access-lists`.
- Si parte dai flussi necessari, ogni regola con il suo motivo.

## Esercizi guidati

::: esercizio ordine | L'ordine delle regole
Un'ACL contiene, in quest'ordine: `permit ip any any` e poi `deny tcp any any eq 23`. Il Telnet (porta 23) viene bloccato?
::: soluzione
No. La prima regola corrisponde a **tutto** il traffico, compreso il Telnet, e lo consente: la seconda non viene mai raggiunta. Le regole specifiche vanno **prima** di quelle generiche.
::: fine

::: esercizio stato | La risposta bloccata
Su un router, un'ACL in ingresso sulla VLAN del magazzino blocca il traffico dal magazzino verso l'ufficio. Un PC dell'ufficio fa ping a un PC del magazzino. Funziona?
::: soluzione
No. La richiesta arriva al magazzino (l'ACL controlla solo ciò che **entra** dalla VLAN del magazzino), ma la **risposta** va dal magazzino all'ufficio ed è bloccata. Le ACL sono senza stato: non sanno che quella è una risposta. Un firewall con stato l'avrebbe lasciata passare, perché la connessione era stata aperta dall'ufficio con una richiesta consentita.
::: fine

::: esercizio dmz | La DMZ
Perché un server web in DMZ non deve poter aprire connessioni verso la rete interna?
::: soluzione
Perché è esposto su Internet ed è il bersaglio più probabile. Se viene compromesso, l'attaccante lo usa come trampolino: con il blocco verso l'interno, resta confinato nella DMZ. Se il server web ha bisogno di un database interno, si consente **solo** quel flusso preciso (dal server web al database, sulla sua porta), non l'accesso generico.
::: fine

## Esercizi autonomi

::: esercizio ospiti | La rete ospiti
Scrivi in linguaggio normale le regole per una VLAN ospiti `192.168.50.0/24`, con le reti interne in `192.168.0.0/16` e il server DHCP sul router.
::: soluzione
1. Consenti il DHCP (UDP 67) verso il router. 2. Consenti il DNS verso il server DNS scelto per gli ospiti (meglio un DNS pubblico che quello interno). 3. **Blocca** tutto verso `192.168.0.0/16` (le reti interne). 4. Consenti HTTP e HTTPS verso Internet. 5. Blocca tutto il resto. L'ordine conta: il blocco verso le reti interne viene prima del permesso verso «qualsiasi destinazione».
::: fine

::: esercizio app-bloccata | L'applicazione che non va
Dopo l'attivazione delle nuove regole, il gestionale non si collega più al database. Come procedi senza aprire tutto?
::: soluzione
Leggi i **log** del firewall cercando il traffico bloccato tra il client (o il server applicativo) e il database: origine, destinazione e porta. Verifichi con la documentazione del gestionale quali porte usa. Aggiungi una regola **precisa** (quell'origine, quel server, quella porta) con il motivo nel commento e la richiesta nel ticket. «Disattivo il firewall per vedere se è lui» si fa solo in laboratorio, mai in produzione.
::: fine

## Laboratorio

Obiettivo: segmentare la rete della Lezione 48 con un'ACL e gestire il firewall dell'host su Windows e Linux. Tempo: 120 minuti in due sessioni.

**Parte 1 — un server nella LAN2 (15 minuti).** Apri `vlan-ospf.pkt` e salvalo come `firewall.pkt`. Aggiungi allo switch della LAN2 un **Server** con indirizzo statico `192.168.2.5/24` e gateway `192.168.2.1` (fuori dall'intervallo del DHCP). Nella scheda *Services* controlla che HTTP sia attivo.

**Parte 2 — l'ACL (40 minuti).**

1. Prima di tutto, prova e annota: dal magazzino, ping all'ufficio, al gateway, al server; pagina web del server (*Desktop* → *Web Browser* → `http://192.168.2.5`).
2. Su R1 crea e applica `MAGAZZINO-IN` come nei concetti fondamentali.
3. Ripeti le prove del punto 1 e annota cosa cambia. `show access-lists`: quali righe hanno corrispondenze?
4. Dal magazzino il ping al **gateway** `192.168.20.1` ora fallisce. Perché? Aggiungi una riga che lo consente **prima** della regola implicita finale: con le ACL con nome puoi inserire una riga con un numero di sequenza, per esempio `ip access-list extended MAGAZZINO-IN` e poi `15 permit icmp 192.168.20.0 0.0.0.255 host 192.168.20.1`.
5. Dall'ufficio fai ping a un PC del magazzino: cosa succede, e perché? (Rileggi l'esercizio guidato sullo stato.)

**Parte 3 — il firewall di Windows (25 minuti).** Sul tuo PC, in PowerShell come amministratore:

6. `Get-NetFirewallProfile`: quali profili sono attivi? Con `Get-NetConnectionProfile` scopri quale profilo usa la tua rete.
7. Crea la regola «Lab web 8080» e controllala nella console grafica (`wf.msc`), poi cancellala.

**Parte 4 — i log di ufw (25 minuti).** Su `srv-lab`:

8. `sudo ufw logging on`. Dal PC prova a collegarti a una porta chiusa del server, aggiungendo un inoltro temporaneo nella rete `LabServer` (per esempio host `8082` → guest `192.168.60.10:8082`) e aprendo `http://localhost:8082`.
9. Trova la riga `UFW BLOCK` corrispondente nel journal e identifica `SRC`, `DST` e `DPT`. Poi togli l'inoltro.

**Parte 5 — documentazione (15 minuti).** Aggiungi al README del progetto una tabella dei flussi (come quella degli esempi pratici) per la rete del laboratorio, con la regola corrispondente a ogni riga.

::: esercizio lab-acl | Le domande del laboratorio
Rispondi: perché al punto 4 il ping al gateway era bloccato? Perché al punto 9 l'indirizzo di origine non è quello del tuo PC?
::: soluzione
L'ACL in ingresso sulla sottointerfaccia filtra **anche** il traffico diretto al router stesso: il ping a `192.168.20.1` non corrispondeva a nessuna riga di permesso e veniva bloccato dalla regola implicita. Al punto 9 l'origine è l'indirizzo del router virtuale della rete `LabServer` (`192.168.60.1`, o un indirizzo simile di VirtualBox): con l'inoltro di porta, VirtualBox fa da intermediario e la connessione al server arriva da lui, non direttamente dal PC.
::: fine

## Verifica finale

::: quiz l49

## Collegamenti

- Argomenti: [Firewall](#/topic/B18), [Firewall e segmentazione](#/topic/F08). Progetto: [P11 · Rete aziendale simulata](#/project/P11).
- Prima: [TCP, UDP e porte](#/lesson/l09), [Active Directory e criteri](#/lesson/l32), [Ubuntu Server e ufw](#/lesson/l42), [VLAN e routing](#/lesson/l48).
- Dopo: [Wi-Fi e VPN](#/lesson/l50).
