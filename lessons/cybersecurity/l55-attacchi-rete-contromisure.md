---
id: l55
order: 55
title: Attacchi alla rete locale e contromisure
category: F
topics: F09
level: 2
minutes: 90
objectives: Spiegare come funzionano sniffing, ARP spoofing e falsi server DHCP | Riconoscere i segnali di un attacco nella rete locale | Configurare la port security su uno switch | Proteggere la rete con DHCP snooping e ispezione ARP | Scegliere le contromisure giuste per una piccola rete
---

Il firewall protegge i confini tra le zone. Ma cosa succede se l'attaccante è **già dentro** la rete locale, con un portatile collegato a una presa libera in sala riunioni o con un PC infetto? Alcuni attacchi sfruttano il fatto che i protocolli di base della rete locale (ARP, DHCP) sono nati in un'epoca in cui ci si fidava di tutti. Oggi vedi come funzionano e, soprattutto, come si chiudono.

## Perché ti serve

Queste contromisure si configurano sugli switch e sugli access point che gestirai: una presa di rete non protetta in una sala d'attesa è un invito. E sapere riconoscere i sintomi (indirizzi IP sbagliati, avvisi di certificato improvvisi, una rete Wi-Fi con un nome «quasi» uguale) ti permette di dare l'allarme presto.

## Spiegazione da zero

Ricorda la Lezione 6 e la Lezione 12:

- **ARP** traduce un indirizzo IP nell'indirizzo MAC della scheda di rete. Chiunque può rispondere «quell'IP sono io», e i computer ci credono;
- **DHCP** assegna indirizzo, gateway e DNS a chi lo chiede. Il primo server che risponde vince;
- uno **switch** impara gli indirizzi MAC dalle porte e manda ogni frame solo alla porta giusta.

Gli attacchi sfruttano proprio questa fiducia.

## Concetti fondamentali

### Gli attacchi più comuni

| Attacco | Come funziona | Effetto |
| --- | --- | --- |
| **Sniffing** | catturare il traffico che passa da un punto | lettura di ciò che viaggia in chiaro |
| **ARP spoofing** | rispondere ad ARP fingendosi il gateway | il traffico della vittima passa dall'attaccante (*man in the middle*) |
| **Falso server DHCP** | rispondere alle richieste DHCP prima del server vero | i PC ricevono un gateway o un DNS controllati dall'attaccante |
| **MAC flooding** | inondare lo switch di MAC falsi | la tabella si riempie e lo switch manda frame a tutte le porte |
| **Falso access point** (*evil twin*) | una rete Wi-Fi con lo stesso nome di quella vera | i dispositivi si collegano all'attaccante |
| **DNS falsificato** | risposte DNS false (spesso dopo un falso DHCP) | nomi giusti che portano a siti falsi |

Il risultato è quasi sempre lo stesso: l'attaccante si mette **in mezzo** e legge o modifica il traffico. Le difese lavorano su due piani: impedire di mettersi in mezzo, e fare in modo che, anche in mezzo, non si legga nulla.

### Le contromisure sugli switch

| Contromisura | Cosa fa |
| --- | --- |
| **Port security** | limita quanti e quali MAC possono usare una porta; alla violazione blocca la porta |
| **DHCP snooping** | solo le porte dichiarate «fidate» (verso il server DHCP vero) possono rispondere al DHCP |
| **Ispezione ARP dinamica** (DAI) | scarta le risposte ARP che non corrispondono agli indirizzi assegnati dal DHCP |
| **802.1X** | una porta funziona solo dopo che il dispositivo si è autenticato (come nel Wi-Fi Enterprise) |
| Porte inutilizzate **spente** e in una VLAN vuota | una presa libera non dà accesso alla rete |

La port security su uno switch Cisco:

```ios
interface fa0/5
 switchport mode access
 switchport port-security
 switchport port-security maximum 1
 switchport port-security mac-address sticky
 switchport port-security violation shutdown
 end
show port-security interface fa0/5
```

`sticky` fa imparare allo switch il primo MAC collegato e lo memorizza; se poi si collega un altro dispositivo, la porta va in stato di errore (*err-disabled*) e si riattiva solo con `shutdown` e `no shutdown`, dopo aver verificato.

Il DHCP snooping:

```ios
ip dhcp snooping
ip dhcp snooping vlan 10,20
no ip dhcp snooping information option
interface gi0/1
 ip dhcp snooping trust
```

Si attiva per le VLAN, e si dichiara fidata solo la porta verso il server DHCP vero (qui il trunk verso il router). La riga `no ip dhcp snooping information option` evita un problema noto con i server DHCP dei router Cisco, che altrimenti potrebbero scartare le richieste.

### Le contromisure «di sopra»

Anche con una rete ben protetta, si parte dal presupposto che qualcuno possa leggere il traffico:

- **cifrare**: HTTPS, SSH, VPN; mai protocolli in chiaro per le credenziali (Lezione 54);
- **non ignorare gli avvisi di certificato**: un attacco in mezzo produce spesso proprio quell'avviso (Lezione 46);
- **Wi-Fi Enterprise** e controllo dei falsi access point da parte del sistema di gestione Wi-Fi;
- **segmentazione**: un attaccante nella VLAN ospiti non vede quella degli uffici (Lezione 49).

## Esempi pratici

Un sintomo da riconoscere in helpdesk: alcuni PC di un piano ricevono indirizzi `192.168.0.x` invece di `10.10.10.x` e non navigano. Con `ipconfig /all` vedi il server DHCP che ha risposto: non è quello aziendale. Quasi sempre è un router domestico collegato per sbaglio a una presa (qualcuno voleva «più prese di rete»), raramente un attacco. In entrambi i casi la soluzione è la stessa: trovare la porta (`show mac address-table` sullo switch, cercando il MAC del server DHCP intruso), staccarla, e attivare il DHCP snooping perché non succeda più.

## Nella vita reale

::: vitareale
In uno studio medico, un consulente collega alla presa della sala d'attesa un piccolo router per avere il Wi-Fi durante una riunione. Il router ha il server DHCP attivo: nel giro di un'ora metà dei PC prende il suo indirizzo e perde l'accesso al gestionale. Il tecnico trova l'intruso con la tabella degli indirizzi MAC dello switch, poi configura DHCP snooping, port security sulle prese delle aree pubbliche e spegne quelle inutilizzate. Nessun criminale coinvolto: le stesse protezioni che fermano un attacco fermano anche gli errori in buona fede.
:::

## Schema riassuntivo

- ARP e DHCP si fidano di chi risponde: gli attacchi sfruttano questa fiducia per mettersi in mezzo.
- Attacchi: sniffing, ARP spoofing, falso DHCP, MAC flooding, evil twin, DNS falsificato.
- Switch: port security (`maximum`, `sticky`, `violation shutdown`), DHCP snooping (porta `trust` solo verso il DHCP vero), ispezione ARP dinamica, 802.1X, porte inutilizzate spente.
- Sopra: cifratura (HTTPS, SSH, VPN), attenzione agli avvisi di certificato, Wi-Fi Enterprise, segmentazione.
- Un falso DHCP si riconosce con `ipconfig /all` e si trova con `show mac address-table`.

## Esercizi guidati

::: esercizio quale-attacco | Quale attacco?
(a) In un bar, il telefono si collega a «Bar-Centrale» ma c'è anche «Bar Centrale» con lo spazio. (b) Il gateway di alcuni PC risulta avere, nella tabella ARP, lo stesso MAC di un PC dell'ufficio. (c) Lo switch comincia a mandare il traffico di tutti a tutte le porte.
::: soluzione
(a) Possibile falso access point (*evil twin*). (b) ARP spoofing: un PC si sta facendo passare per il gateway. (c) MAC flooding: la tabella degli indirizzi MAC è piena e lo switch si comporta come un hub.
::: fine

::: esercizio sticky | La porta bloccata
Un utente cambia il PC con uno nuovo e la presa non funziona più. Lo switch mostra la porta in *err-disabled*. Cosa è successo e cosa fai?
::: soluzione
La port security con `sticky` e `maximum 1` aveva memorizzato il MAC del vecchio PC: il nuovo ha causato una violazione e la porta si è bloccata. Verifichi che il nuovo PC sia legittimo (ticket della sostituzione), cancelli il MAC memorizzato (`clear port-security sticky interface fa0/5`), poi riattivi la porta con `shutdown` e `no shutdown`. Aggiorni l'inventario.
::: fine

::: esercizio trust | Quale porta è fidata?
In una rete il server DHCP è sul router collegato alla porta Gi0/1 dello switch, i PC sulle porte Fa0/1–Fa0/24. Quale porta dichiari `trust` per il DHCP snooping?
::: soluzione
Solo Gi0/1, quella verso il server DHCP vero. Tutte le altre restano non fidate: un dispositivo collegato lì può chiedere un indirizzo, ma le sue eventuali risposte DHCP vengono scartate.
::: fine

## Esercizi autonomi

::: esercizio sala | La sala d'attesa
Elenca le protezioni per le prese di rete di una sala d'attesa aperta al pubblico.
::: soluzione
Prese inutilizzate spente; quelle necessarie (per esempio un totem) in una VLAN dedicata, con port security e `maximum 1`; DHCP snooping e ispezione ARP sulla VLAN; regole del firewall che consentono alla VLAN solo ciò che serve al dispositivo; se possibile 802.1X. E per i visitatori, solo la rete Wi-Fi ospiti isolata.
::: fine

::: esercizio cifratura | E se fossero già in mezzo?
Perché, anche con tutte le protezioni sugli switch, gli accessi ai sistemi aziendali devono essere cifrati?
::: soluzione
Perché nessuna protezione è perfetta: un PC infetto nella stessa VLAN, un errore di configurazione, un apparato non aggiornato possono permettere comunque a qualcuno di leggere il traffico. Con HTTPS, SSH e VPN, chi si mette in mezzo vede solo dati cifrati, e un tentativo di sostituire il certificato produce un avviso. È la difesa a più livelli.
::: fine

## Laboratorio

Obiettivo: provocare un falso DHCP e una violazione in Packet Tracer, e chiuderli. Tempo: 60 minuti. Apri `firewall.pkt` (Lezione 49) e salvalo come `sicurezza-lan.pkt`.

**Parte 1 — il falso server DHCP (20 minuti).**

1. Collega allo switch della LAN1 un nuovo **Server** sulla porta Fa0/3 (VLAN 10). Dagli l'indirizzo `192.168.10.200/24` e, nella scheda *Services* → *DHCP*, attiva un pool con gateway `192.168.10.200` e indirizzi da `192.168.10.150`.
2. Sui PC dell'ufficio rinnova il DHCP più volte: alcuni ricevono il gateway sbagliato? Con *Simulation* osserva quale server risponde.

**Parte 2 — DHCP snooping (20 minuti).**

3. Sullo switch configura il DHCP snooping come nei concetti fondamentali, con Gi0/1 fidata.
4. Rinnova di nuovo gli indirizzi: ora rispondono solo il router e il suo pool. Se la tua versione di Packet Tracer non accetta i comandi di DHCP snooping, annotalo e passa alla Parte 3.

**Parte 3 — port security (20 minuti).**

5. Configura la port security sulla porta Fa0/1 con `sticky`, `maximum 1` e `violation shutdown`. Fai un ping dal PC collegato perché lo switch impari il suo MAC, poi `show port-security interface fa0/1`.
6. Scollega il PC e collega al suo posto un PC nuovo: fai un ping. Cosa mostra lo switch? Riattiva la porta come nell'esercizio guidato.
7. Nel quaderno di sicurezza: attacco, sintomo, contromisura, comando di verifica.

::: esercizio lab-lan | Le domande del laboratorio
Rispondi: al punto 2 perché solo alcuni PC hanno ricevuto il gateway sbagliato? Cosa ha fatto la porta al punto 6?
::: soluzione
Al punto 2 vince il server DHCP che risponde **per primo**: a volte il router, a volte il falso server, in base ai tempi. Proprio questa casualità rende i guasti da DHCP intruso difficili da capire senza `ipconfig /all`. Al punto 6 la porta è andata in *err-disabled*: un secondo MAC ha violato il limite di uno, e la regola `shutdown` l'ha spenta finché un tecnico non la riattiva.
::: fine

## Verifica finale

::: quiz l55

## Collegamenti

- Argomento: [Sicurezza delle reti](#/topic/F09).
- Prima: [DHCP e DNS](#/lesson/l06), [switch e router](#/lesson/l12), [VLAN](#/lesson/l48), [firewall](#/lesson/l49), [Nmap e Wireshark](#/lesson/l54).
- Dopo: [analisi dei log di sicurezza](#/lesson/l56).
