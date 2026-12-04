---
id: l03
order: 3
title: Come comunicano i dispositivi: reti, modello OSI e TCP/IP
category: B
topics: B01, B02, B03, B07
level: 1
minutes: 150
objectives: Descrivere una rete e i suoi componenti | Collocare dispositivi e protocolli nei 7 livelli OSI | Spiegare l'incapsulamento dei dati | Passare dal modello OSI a quello TCP/IP | Trovare e capire un indirizzo MAC | Costruire la prima rete in Packet Tracer
---

Nel test di rete hai pensato al cavo, alla porta del router, alle impostazioni: tutte cose giuste, ma in ordine sparso. Oggi impari il **modello a livelli**, che trasforma una lista di sospetti in un metodo. È lo strumento mentale più usato da chi lavora sulle reti.

## Perché ti serve

Quasi ogni problema in IT passa dalla rete: «Internet non va», «la stampante non stampa», «il gestionale è lento». Chi conosce i livelli sa da dove partire e cosa escludere. In più, ogni argomento futuro (indirizzi IP, DNS, firewall, sicurezza) si appoggia a questa lezione.

## Spiegazione da zero

Una **rete** è un insieme di dispositivi collegati che si scambiano dati seguendo regole comuni. Le regole si chiamano **protocolli**: come in una conversazione, se uno parla italiano e l'altro giapponese, il collegamento c'è ma la comunicazione no.

- Una **LAN** (rete locale) copre una casa o un ufficio.
- Una **WAN** (rete geografica) collega luoghi lontani. Internet è la WAN più grande, fatta di milioni di reti collegate.
- Un **client** chiede un servizio (il tuo browser), un **server** lo offre (il computer che ospita il sito).

I dati non viaggiano in un pezzo unico: vengono divisi in **pacchetti**, ognuno con un'intestazione che dice da dove viene e dove va. Arrivati a destinazione, vengono rimessi insieme.

Per descrivere tutto questo si usano dei **modelli a livelli**. Ogni livello ha un compito preciso e si appoggia a quello sotto. Tu da elettricista conosci bene il livello più basso: cavi, connettori, segnali.

## Concetti fondamentali

### Il modello OSI

| Livello | Nome | Di cosa si occupa | Unità di dati | Esempi |
| --- | --- | --- | --- | --- |
| 7 | Applicazione | servizi usati dai programmi | dati | HTTP, DNS, e-mail |
| 6 | Presentazione | formato, cifratura, compressione | dati | TLS, JPEG |
| 5 | Sessione | apertura e chiusura dei dialoghi | dati | sessioni di login |
| 4 | Trasporto | consegna tra programmi, porte | segmento | TCP, UDP |
| 3 | Rete | indirizzi IP, percorso tra reti | pacchetto | IP, router |
| 2 | Collegamento | consegna nella rete locale, MAC | frame | Ethernet, Wi-Fi, switch |
| 1 | Fisico | segnali su cavo, fibra o radio | bit | cavo Cat6, RJ45, fibra |

Un modo per ricordarli dal basso: **F**isico, **C**ollegamento, **R**ete, **T**rasporto, **S**essione, **P**resentazione, **A**pplicazione. Inventa una frase con queste iniziali: quelle che ti inventi tu si ricordano meglio.

### L'incapsulamento

Quando mandi un dato, scende i livelli e a ogni passo riceve un'«etichetta» (intestazione):

1. Il browser prepara la richiesta (livello 7).
2. Il trasporto aggiunge le porte: diventa un **segmento** (livello 4).
3. La rete aggiunge gli indirizzi IP: diventa un **pacchetto** (livello 3).
4. Il collegamento aggiunge gli indirizzi MAC: diventa un **frame** (livello 2).
5. Il livello fisico lo trasforma in **bit**: impulsi elettrici, luce o onde radio.

Dall'altra parte succede il contrario: ogni livello toglie la sua etichetta e passa il resto a quello sopra. È come una lettera dentro una busta, dentro un pacco con l'etichetta del corriere.

### Il modello TCP/IP

L'OSI è perfetto per ragionare; Internet però funziona con il modello **TCP/IP**, più semplice:

| TCP/IP | Corrisponde ai livelli OSI |
| --- | --- |
| Applicazione | 7, 6, 5 |
| Trasporto | 4 |
| Internet | 3 |
| Accesso alla rete | 2, 1 |

### L'indirizzo MAC

Ogni scheda di rete ha un **indirizzo MAC**: 48 bit scritti come 12 cifre esadecimali, per esempio `3C:52:82:1A:2B:3C`. Le prime tre coppie identificano il produttore.

- Il MAC serve **dentro la rete locale** (livello 2): è come il numero di matricola di un dipendente, utile dentro l'azienda.
- L'indirizzo IP serve **tra reti diverse** (livello 3): è come l'indirizzo postale dell'azienda.

Quando un pacchetto attraversa un router, gli indirizzi MAC cambiano a ogni tratto, mentre gli indirizzi IP di partenza e di arrivo restano gli stessi.

### I dispositivi

| Dispositivo | Livello | Cosa fa |
| --- | --- | --- |
| Hub (obsoleto) | 1 | ripete il segnale a tutte le porte |
| Switch | 2 | manda ogni frame solo alla porta giusta, grazie a una tabella dei MAC |
| Access point | 2 | collega i dispositivi Wi-Fi alla rete via cavo |
| Router | 3 | collega reti diverse e sceglie il percorso dei pacchetti |

Il «modem» di casa è in realtà un apparecchio che fa insieme da modem, router, switch e access point.

## Esempi pratici

Su Windows, nel prompt dei comandi:

```cmd
ipconfig /all
```

Cerca la tua scheda (Ethernet o Wi-Fi) e la riga «Indirizzo fisico»: è il MAC. Nella stessa scheda vedi anche l'indirizzo IPv4.

Su Ubuntu, nel terminale:

```bash
ip link
```

Il MAC compare dopo `link/ether`. La scheda `lo` è il *loopback*, una scheda virtuale che punta al computer stesso.

## Nella vita reale

::: vitareale
Un utente dice: «Non funziona niente». Un tecnico che ragiona a livelli chiede: la spia della porta di rete è accesa? (livello 1). Il PC ha un indirizzo IP? (livello 3). Riesce a raggiungere il router? Il nome del sito viene tradotto in indirizzo? (livello 7). In tre domande sa già se mandare qualcuno a controllare il cavo o se il problema è del DNS.
::: fine

## Schema riassuntivo

- Rete = dispositivi + collegamenti + protocolli.
- OSI: 7 livelli, dal fisico all'applicazione. TCP/IP: 4 livelli.
- Scendendo i livelli i dati vengono incapsulati: segmento, pacchetto, frame, bit.
- MAC = indirizzo nella rete locale (livello 2). IP = indirizzo tra reti (livello 3).
- Switch = livello 2. Router = livello 3.
- Si diagnostica dal basso verso l'alto.

## Esercizi guidati

::: esercizio livelli | A che livello sta?
Assegna il livello OSI a ciascuno: cavo Cat6, indirizzo IP, porta 443, indirizzo MAC, HTTP, switch, router, fibra ottica.
::: suggerimento
Chiediti: è un segnale fisico? Un indirizzo locale? Un indirizzo tra reti? Una porta? Un servizio usato da un programma?
::: soluzione
Cavo Cat6: 1. Fibra ottica: 1. MAC: 2. Switch: 2. Indirizzo IP: 3. Router: 3. Porta 443: 4 (trasporto). HTTP: 7 (applicazione).
::: fine

::: esercizio incaps | L'ordine dell'incapsulamento
Metti in ordine dal primo all'ultimo: frame, dati dell'applicazione, bit sul cavo, pacchetto, segmento.
::: suggerimento
Si parte dal programma e si scende verso il cavo.
::: soluzione
Dati → segmento (4) → pacchetto (3) → frame (2) → bit (1). In ricezione l'ordine è al contrario.
::: fine

::: esercizio trova-mac | Il tuo MAC
Trova l'indirizzo MAC della scheda che usi per navigare, sia su Windows sia nella VM Ubuntu. Le prime tre coppie del MAC di Windows a quale produttore corrispondono?
::: suggerimento
Per il produttore puoi cercare online «MAC vendor lookup» e le prime sei cifre.
::: soluzione
Windows: `ipconfig /all`, riga «Indirizzo fisico». Ubuntu: `ip link`, dopo `link/ether`. Il MAC della VM è generato da VirtualBox: le prime cifre corrispondono infatti a VirtualBox e non al produttore della tua scheda.
::: fine

## Esercizi autonomi

::: esercizio diagnosi-livelli | Quale livello è guasto?
Per ogni situazione indica il livello OSI più probabile: (a) la spia della porta di rete è spenta; (b) il PC ha l'indirizzo IP di un'altra rete; (c) il sito risponde «pagina non trovata»; (d) il nome del sito non viene tradotto in indirizzo; (e) il Wi-Fi si vede ma la password viene rifiutata.
::: suggerimento
La spia è un segnale elettrico; l'IP è livello 3; la traduzione dei nomi è un servizio.
::: soluzione
(a) 1, fisico. (b) 3, rete. (c) 7, applicazione: la comunicazione funziona, è il server che non trova la pagina. (d) 7, il servizio DNS. (e) 2, collegamento: l'autenticazione Wi-Fi avviene prima di avere un indirizzo IP.
::: fine

::: esercizio switch-router | Switch o router?
Spiega con parole tue, in tre righe, la differenza tra switch e router. Poi dì quale dei due serve per collegare l'ufficio a Internet.
::: soluzione
Lo switch collega i dispositivi della stessa rete locale e usa i MAC per mandare ogni frame alla porta giusta. Il router collega reti diverse, usa gli indirizzi IP e decide il percorso. Per collegare l'ufficio a Internet serve il router: Internet è un'altra rete.
::: fine

::: esercizio mac-privati | Il telefono cambia MAC?
Sul telefono, nelle impostazioni di una rete Wi-Fi, cerca l'opzione «indirizzo MAC privato» o «casuale». Perché i telefoni moderni usano un MAC diverso per ogni rete?
::: soluzione
Per privacy: se il MAC fosse sempre lo stesso, chi gestisce reti Wi-Fi diverse (negozi, stazioni) potrebbe riconoscere il tuo telefono e seguire i tuoi spostamenti. Per questo, di default, il telefono usa un MAC diverso per ogni rete. In azienda a volte va disattivato, se la rete autorizza i dispositivi in base al MAC.
::: fine

## Laboratorio

Obiettivo: la tua prima rete simulata. Tempo: 90 minuti, compresa l'installazione.

**Prepara Packet Tracer.** È gratuito ma serve un account Cisco NetAcad (gratuito). Accedi al [Resource Hub di NetAcad](https://www.netacad.com/resources/lab-downloads), scarica la versione per Windows e installala. L'interfaccia è in inglese: qui sotto trovi i nomi esatti dei menu.

**Costruisci la rete:**

1. In basso a sinistra apri *Network Devices* → *Switches* e trascina uno switch (per esempio il modello 2960) nell'area di lavoro.
2. Apri *End Devices* e aggiungi due PC.
3. Apri *Connections*, scegli il cavo *Copper Straight-Through* e collega ogni PC (porta *FastEthernet0*) a una porta dello switch.
4. Clicca sul primo PC → scheda *Desktop* → *IP Configuration*: IP `192.168.1.10`, Subnet Mask `255.255.255.0`. Sul secondo PC: `192.168.1.20`, stessa maschera.
5. Aspetta che le spie sui cavi diventino verdi (lo switch impiega qualche secondo).
6. Sul primo PC apri *Desktop* → *Command Prompt* e scrivi `ping 192.168.1.20`. Dovresti vedere quattro risposte.

**Guarda dentro i livelli:**

7. In basso a destra passa da *Realtime* a *Simulation*. Ripeti il ping e premi *Play*: vedrai le buste muoversi sui cavi.
8. Clicca su una busta: si apre la finestra con i livelli OSI. Il primo messaggio è **ARP** (il PC chiede il MAC dell'altro), poi arriva **ICMP** (il ping vero e proprio). Annota cosa c'è al livello 2 e al livello 3.
9. Aggiungi un terzo PC con indirizzo `192.168.1.30` e verifica che risponda.
10. Salva il file (`prima-rete.pkt`) e fai una schermata per i tuoi appunti.

### Wireshark: la tua prima cattura

Pratica della domenica: vedere i livelli su una rete vera.

1. Scarica [Wireshark](https://www.wireshark.org/download.html) per Windows e installalo con le opzioni predefinite (installa anche *Npcap*, che serve a catturare).
2. Apri Wireshark e fai doppio clic sulla scheda con il grafico del traffico che si muove (Wi-Fi o Ethernet): la cattura parte.
3. Nel prompt di Windows scrivi `ping 8.8.8.8`.
4. In Wireshark, nella barra del filtro in alto scrivi `icmp` e premi Invio. Ferma la cattura con il quadrato rosso.
5. Clicca su una riga: nel riquadro centrale vedi i livelli uno sopra l'altro: *Frame* (livello 1), *Ethernet II* con i MAC (livello 2), *Internet Protocol Version 4* con gli IP (livello 3), *ICMP*.

::: esercizio ws-1 | Cosa hai visto?
Nella cattura: qual è il MAC di destinazione del pacchetto verso 8.8.8.8? È il MAC di Google?
::: suggerimento
8.8.8.8 è fuori dalla tua rete. A chi consegna il PC tutto ciò che va fuori dalla rete locale?
::: soluzione
No: il MAC di destinazione è quello del tuo **router**. Il MAC vale solo nel tratto locale; il PC consegna il pacchetto al router, che lo inoltra. L'IP di destinazione invece resta 8.8.8.8 per tutto il viaggio.
::: fine

::: attenzione Privacy
Cattura solo il traffico della tua rete e dei tuoi dispositivi. Le catture possono contenere dati personali: non pubblicarle.
::: fine

## Verifica finale

::: quiz l03

## Collegamenti

- Argomenti: [Cos'è una rete](#/topic/B01), [Modello OSI](#/topic/B02), [Modello TCP/IP](#/topic/B03), [MAC address](#/topic/B07).
- Prossima lezione di reti: [indirizzi IP, subnet mask e gateway](#/lesson/l04), a gennaio.
- Il metodo a livelli tornerà nella [Lezione 6](#/lesson/l06), dedicata alla diagnosi dei guasti.
