---
id: l12
order: 12
title: Switch, router e Packet Tracer: configurare una rete vera
category: B
topics: B16, B24
level: 1
minutes: 210
objectives: Spiegare come uno switch impara e usa la tabella MAC | Leggere la tabella di routing di un router | Muoverti tra le modalità della riga di comando Cisco | Configurare interfacce, nome, password e salvataggio | Aggiungere rotte statiche e una rotta predefinita | Configurare un server DHCP su un router | Costruire da zero due reti collegate da due router
---

Nella Lezione 4 hai collegato due reti con un router già pronto a funzionare. Oggi apri il cofano: guardi **come ragionano** switch e router, e impari a configurarli come si fa in azienda, dalla riga di comando. Packet Tracer diventa il tuo banco di prova.

## Perché ti serve

Anche se il primo lavoro sarà in helpdesk, gli switch e i router li incontri subito: la porta dello switch a cui è collegato un PC, la rete degli ospiti, la stampante in un'altra sottorete. Saper leggere una tabella MAC o una tabella di routing ti fa capire in due minuti dove si ferma il traffico. Ed è la base di ogni certificazione di rete e di ogni laboratorio di sicurezza.

## Spiegazione da zero

Uno **switch** collega i dispositivi della **stessa rete**. Riceve un frame e deve decidere su quale porta mandarlo. Per farlo usa una tabella che costruisce da solo, guardando gli indirizzi MAC di chi trasmette.

Un **router** collega **reti diverse**. Riceve un pacchetto e deve decidere verso quale rete inoltrarlo. Per farlo usa la **tabella di routing**, un elenco di reti conosciute con l'indicazione di dove mandare i pacchetti per ciascuna.

Pensa a un magazzino. Lo switch è il magazziniere del reparto, che conosce ogni scaffale: «la cassa di Mario sta allo scaffale 3». Il router è l'ufficio spedizioni, che non conosce gli scaffali degli altri magazzini ma sa quale corriere prendere per ogni città.

## Concetti fondamentali

### Come impara uno switch

Ogni volta che arriva un frame, lo switch fa due cose:

1. **impara**: legge il MAC di **origine** e annota «questo MAC sta sulla porta da cui è arrivato»;
2. **inoltra**: cerca il MAC di **destinazione** nella tabella. Se lo trova, manda il frame solo su quella porta. Se non lo trova, o se è un broadcast, lo manda su **tutte le porte tranne quella da cui è arrivato** (si dice *flooding*).

Le voci che non vengono usate per un po' scadono (sugli switch Cisco, di default, dopo 300 secondi), così la tabella resta aggiornata se sposti un PC.

```text
Switch# show mac address-table
          Mac Address Table
-------------------------------------------
Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
   1    0001.4311.a3b2    DYNAMIC     Fa0/1
   1    0060.2f8c.11d4    DYNAMIC     Fa0/2
```

*DYNAMIC* significa che la voce è stata imparata dal traffico, non scritta a mano.

### Come decide un router

La tabella di routing contiene tre tipi di voci che incontrerai subito:

| Codice | Tipo | Da dove arriva |
| --- | --- | --- |
| `C` | rete collegata direttamente | il router ha un'interfaccia in quella rete |
| `L` | indirizzo locale | l'indirizzo dell'interfaccia stessa |
| `S` | rotta statica | l'hai scritta tu |
| `S*` | rotta predefinita | «tutto il resto va lì» (0.0.0.0/0) |

Quando arriva un pacchetto, il router cerca la voce che corrisponde alla destinazione. Se più voci corrispondono, vince quella **più specifica**, cioè con il prefisso più lungo: per `192.168.3.10`, una voce `/24` batte la rotta predefinita `/0`. Se nessuna voce corrisponde e non c'è una rotta predefinita, il pacchetto viene scartato.

Un router conosce da solo solo le reti a cui è collegato. Le altre deve impararle: o gliele scrivi tu (**rotte statiche**) o le impara dagli altri router con un **protocollo di routing** dinamico, come OSPF, che studierai più avanti.

### La riga di comando Cisco

I dispositivi Cisco si configurano con un sistema chiamato IOS, organizzato in **modalità**. Il prompt ti dice sempre dove sei:

| Prompt | Modalità | Come ci entri | Cosa puoi fare |
| --- | --- | --- | --- |
| `Router>` | utente | all'avvio | pochi comandi di controllo |
| `Router#` | privilegiata | `enable` | tutti i comandi `show`, salvare |
| `Router(config)#` | configurazione globale | `configure terminal` | impostazioni del dispositivo |
| `Router(config-if)#` | configurazione di un'interfaccia | `interface g0/0` | indirizzo, accensione |

`exit` torna indietro di un livello, `end` (o Ctrl+Z) torna direttamente alla modalità privilegiata. Tre aiuti preziosi:

- `?` mostra i comandi possibili in quel punto, anche a metà comando (`show ?`);
- **Tab** completa il comando;
- i comandi si possono **abbreviare** quando non c'è ambiguità: `conf t` per `configure terminal`, `sh ip int br` per `show ip interface brief`.

### La configurazione di base

```ios
enable
configure terminal
hostname R1
enable secret Lab2027!
line console 0
 password Console2027!
 login
 exit
service password-encryption
banner motd #Accesso riservato al personale autorizzato#
end
copy running-config startup-config
```

| Comando | Cosa fa |
| --- | --- |
| `hostname R1` | dà un nome al dispositivo (cambia anche il prompt) |
| `enable secret` | password per entrare in modalità privilegiata, salvata come hash |
| `line console 0` + `password` + `login` | password per chi si collega con il cavo console |
| `service password-encryption` | nasconde le altre password nel file di configurazione |
| `banner motd` | messaggio mostrato a chi si collega |
| `copy running-config startup-config` | salva: senza questo, al riavvio perdi tutto |

La **running-config** è la configurazione in uso, in memoria. La **startup-config** è quella salvata, che viene caricata all'avvio. Le vedi con `show running-config` e `show startup-config`.

::: attenzione Le password di laboratorio
Le password degli esempi servono solo in Packet Tracer. Sui dispositivi veri si usano password diverse per ogni apparato, custodite in un gestore di password aziendale, e mai scritte nella documentazione che pubblichi.
:::

### Rotte statiche e predefinita

```ios
ip route 192.168.2.0 255.255.255.0 10.0.0.2
ip route 0.0.0.0 0.0.0.0 10.0.0.2
```

La prima riga dice: «per raggiungere la rete 192.168.2.0/24, manda i pacchetti a 10.0.0.2», cioè al router vicino (il **next hop**). La seconda è la rotta predefinita: tutto ciò che non conosci, mandalo a 10.0.0.2. È esattamente quello che fa il router di casa verso il provider.

Ricorda che la comunicazione è **in due direzioni**: se R1 sa raggiungere la rete di R2 ma R2 non sa tornare indietro, il ping fallisce lo stesso. Un errore classicissimo.

### Il router come server DHCP

```ios
ip dhcp excluded-address 192.168.1.1 192.168.1.9
ip dhcp pool LAN1
 network 192.168.1.0 255.255.255.0
 default-router 192.168.1.1
 dns-server 8.8.8.8
```

Escludi prima gli indirizzi che vuoi tenere per router, stampanti e server; poi crei un *pool* con la rete, il gateway e il DNS da distribuire. Verifichi con `show ip dhcp binding`, che elenca gli indirizzi assegnati.

## Esempi pratici

I comandi di verifica che userai di più:

| Comando | Cosa mostra |
| --- | --- |
| `show ip interface brief` | ogni interfaccia con indirizzo e stato (up/down) |
| `show ip route` | la tabella di routing |
| `show running-config` | la configurazione in uso |
| `show mac address-table` | la tabella MAC (sugli switch) |
| `show ip dhcp binding` | gli indirizzi dati dal DHCP |
| `ping` e `traceroute` | come su un PC |

Lo stato di un'interfaccia ha due parti: *Status* (il livello fisico) e *Protocol* (il collegamento). `administratively down` significa che l'interfaccia è spenta da configurazione: manca `no shutdown`.

## Nella vita reale

::: vitareale
In un'azienda con due sedi, la rete di Milano non raggiunge il gestionale di Torino. Il tecnico di rete si collega al router di Milano, guarda `show ip route` e vede che per la rete di Torino c'è la rotta giusta. Allora si collega al router di Torino: manca la rotta di ritorno verso Milano. I pacchetti arrivavano, le risposte no. Una riga di configurazione, e il problema è risolto.
:::

## Schema riassuntivo

- Switch: impara dal MAC di origine, inoltra in base al MAC di destinazione; se non lo conosce, inonda tutte le altre porte.
- Router: decide con la tabella di routing; vince la voce più specifica; senza corrispondenza scarta.
- `C` collegata, `L` locale, `S` statica, `S*` predefinita.
- Modalità: `>` utente, `#` privilegiata, `(config)#` globale, `(config-if)#` interfaccia.
- `?`, Tab e abbreviazioni ti aiutano sempre.
- `no shutdown` accende le interfacce del router; `copy running-config startup-config` salva.
- Le rotte servono in entrambe le direzioni.

## Esercizi guidati

::: esercizio tabella-mac | Lo switch al lavoro
Uno switch appena acceso ha la tabella vuota. Il PC A (porta 1) manda un frame al PC B (porta 2). Cosa impara lo switch e dove manda il frame? Poi B risponde ad A: cosa cambia?
::: suggerimento
Lo switch impara sempre dal MAC di origine. Per inoltrare guarda il MAC di destinazione.
::: soluzione
Primo frame: lo switch impara «MAC di A → porta 1». Non conosce B, quindi inonda il frame su tutte le porte tranne la 1. Risposta di B: impara «MAC di B → porta 2»; conosce già A, quindi manda il frame solo sulla porta 1. Da questo momento la comunicazione tra A e B non disturba più gli altri.
::: fine

::: esercizio rotta | Quale voce vince?
Un router ha queste voci: `C 192.168.1.0/24` su G0/0, `S 192.168.0.0/16 via 10.0.0.2`, `S* 0.0.0.0/0 via 10.0.0.6`. Dove va un pacchetto per 192.168.1.50? E per 192.168.7.1? E per 8.8.8.8?
::: suggerimento
Tra le voci che corrispondono, vince quella con il prefisso più lungo.
::: soluzione
192.168.1.50: corrisponde sia alla /24 sia alla /16 sia alla /0; vince la /24, quindi esce da G0/0. 192.168.7.1: corrisponde alla /16 e alla /0; vince la /16, va a 10.0.0.2. 8.8.8.8: solo la rotta predefinita, va a 10.0.0.6.
::: fine

::: esercizio modalita | Dove sono?
Per ogni comando indica in quale modalità va scritto: `hostname SW1`, `show ip route`, `ip address 10.0.0.1 255.255.255.252`, `copy running-config startup-config`, `ip route 0.0.0.0 0.0.0.0 10.0.0.2`.
::: soluzione
`hostname` e `ip route`: configurazione globale. `ip address`: configurazione di un'interfaccia. `show ip route` e `copy running-config startup-config`: modalità privilegiata.
::: fine

## Esercizi autonomi

::: esercizio down | Interfaccia spenta
`show ip interface brief` mostra `GigabitEthernet0/1  10.0.0.1  YES manual administratively down down`. Cosa significa e come lo risolvi?
::: soluzione
L'interfaccia ha l'indirizzo ma è spenta da configurazione. Entra nell'interfaccia (`configure terminal`, `interface g0/1`) e scrivi `no shutdown`. Se dopo diventa *up/down*, il problema è nel collegamento: cavo o dispositivo dall'altra parte.
::: fine

::: esercizio ritorno | Il ping che non torna
PC1 (rete 192.168.1.0/24, dietro R1) non riesce a fare ping a PC2 (rete 192.168.2.0/24, dietro R2). Su R1 c'è `ip route 192.168.2.0 255.255.255.0 10.0.0.2`. Cosa controlli su R2?
::: soluzione
Che R2 sappia tornare verso 192.168.1.0/24: serve `ip route 192.168.1.0 255.255.255.0 10.0.0.1` (l'indirizzo di R1 sul collegamento). Il ping richiede andata e ritorno.
::: fine

::: esercizio salva | Il riavvio che cancella tutto
Un collega configura un router, tutto funziona, poi lo spegne per spostarlo. Alla riaccensione la configurazione è sparita. Perché? Come lo eviti?
::: soluzione
Aveva modificato solo la running-config, che sta in memoria volatile. All'avvio il router carica la startup-config, che non era stata aggiornata. Dopo ogni modifica che funziona: `copy running-config startup-config`.
::: fine

::: esercizio dhcp-escluso | Il conflitto con la stampante
La stampante ha l'indirizzo fisso 192.168.1.5. Il DHCP del router distribuisce da 192.168.1.1 in su, e ogni tanto un PC riceve proprio il .5. Cosa correggi?
::: soluzione
Escludi dal pool gli indirizzi fissi: `ip dhcp excluded-address 192.168.1.1 192.168.1.9` (router, stampanti, server). In generale: gli indirizzi statici vanno sempre esclusi dal DHCP, altrimenti nascono conflitti di indirizzi IP.
::: fine

## Laboratorio

Obiettivo: costruire da zero due reti collegate da due router, con DHCP e rotte statiche, e documentarle. Tempo: 150 minuti, divisi su due sessioni se serve. Salva spesso il file.

**Lo schema.**

| Dispositivo | Interfaccia | Indirizzo |
| --- | --- | --- |
| R1 | G0/0 (verso LAN1) | 192.168.1.1/24 |
| R1 | G0/1 (verso R2) | 10.0.0.1/30 |
| R2 | G0/1 (verso R1) | 10.0.0.2/30 |
| R2 | G0/0 (verso LAN2) | 192.168.2.1/24 |
| PC della LAN1 | DHCP da R1 | 192.168.1.10 e successivi |
| PC della LAN2 | DHCP da R2 | 192.168.2.10 e successivi |

La rete tra i due router è una /30: due soli host, proprio quello che serve per un collegamento punto-punto.

**Parte 1 — costruisci (30 minuti).**

1. Aggiungi due router 2911, due switch 2960 e quattro PC (due per LAN).
2. Collega i PC agli switch e ogni switch alla porta G0/0 del suo router (cavo *Copper Straight-Through*).
3. Collega R1 e R2 tra le porte G0/1 con un cavo *Copper Cross-Over* (oppure con la connessione automatica, l'icona del fulmine).

**Parte 2 — configura R1 (30 minuti).** Nella scheda *CLI* di R1:

```ios
enable
configure terminal
hostname R1
interface g0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
 exit
interface g0/1
 ip address 10.0.0.1 255.255.255.252
 no shutdown
 exit
ip dhcp excluded-address 192.168.1.1 192.168.1.9
ip dhcp pool LAN1
 network 192.168.1.0 255.255.255.0
 default-router 192.168.1.1
 dns-server 8.8.8.8
 exit
ip route 192.168.2.0 255.255.255.0 10.0.0.2
end
copy running-config startup-config
```

**Parte 3 — configura R2 da solo (30 minuti).** Stesso schema, con gli indirizzi della tabella, il pool `LAN2` e la rotta verso 192.168.1.0/24 tramite 10.0.0.1. Non copiare: scrivi i comandi tu e usa `?` quando non ricordi qualcosa.

**Parte 4 — verifica (30 minuti).**

4. Su ogni PC: *Desktop* → *IP Configuration* → *DHCP*. Ricevono un indirizzo dal .10 in su?
5. Da un PC della LAN1, `ping` a un PC della LAN2 e poi `tracert`: quanti salti vedi?
6. Su R1: `show ip route`, `show ip interface brief`, `show ip dhcp binding`. Riconosci le voci `C`, `L` e `S`?
7. Sugli switch: `show mac address-table` dopo i ping.

**Parte 5 — rompi e ripara (30 minuti).** Uno alla volta, poi rimetti a posto:

8. Togli la rotta su R2 con `no ip route 192.168.1.0 255.255.255.0 10.0.0.1`. Cosa succede al ping? E al `tracert`?
9. Spegni G0/1 di R1 con `shutdown`. Cosa mostra `show ip interface brief`?
10. Salva il file come `due-router.pkt` e fai uno schema della rete con indirizzi e comandi principali: è l'inizio del progetto P03 del tuo portfolio.

::: esercizio lab-r2 | La configurazione di R2
Confronta con la tua solo dopo averla provata.
::: suggerimento
Cambiano gli indirizzi, il nome del pool e la rotta statica, che deve puntare all'indirizzo di R1 sul collegamento.
::: soluzione
```ios
enable
configure terminal
hostname R2
interface g0/0
 ip address 192.168.2.1 255.255.255.0
 no shutdown
 exit
interface g0/1
 ip address 10.0.0.2 255.255.255.252
 no shutdown
 exit
ip dhcp excluded-address 192.168.2.1 192.168.2.9
ip dhcp pool LAN2
 network 192.168.2.0 255.255.255.0
 default-router 192.168.2.1
 dns-server 8.8.8.8
 exit
ip route 192.168.1.0 255.255.255.0 10.0.0.1
end
copy running-config startup-config
```
::: fine

## Verifica finale

::: quiz l12

## Collegamenti

- Argomenti: [Router e switch](#/topic/B16), [Cisco Packet Tracer](#/topic/B24).
- Prima: [indirizzi IP e subnetting](#/lesson/l04), [DHCP, DNS e diagnosi](#/lesson/l06).
- Progetto collegato: [P03 · Rete simulata con Packet Tracer](#/project/P03).
