---
id: l16
order: 16
title: Wireshark e diagnosi di rete: casi pratici da helpdesk
category: B
topics: B23, B25
level: 1
minutes: 210
objectives: Distinguere filtri di cattura e filtri di visualizzazione | Isolare una conversazione e leggerne il contenuto | Usare le statistiche di Wireshark per capire chi parla con chi | Riconoscere in una cattura DHCP, ARP, DNS e ritrasmissioni | Risolvere i guasti di rete più comuni con un metodo | Scrivere un ticket chiaro e completo
---

Nelle Lezioni 3 e 9 hai usato Wireshark seguendo una ricetta. Oggi impari a usarlo da solo, con i filtri giusti e le statistiche, e lo metti al servizio della diagnosi: i casi che arrivano davvero all'helpdesk, risolti con metodo e raccontati in un ticket fatto bene.

## Perché ti serve

Wireshark è lo strumento che chiude le discussioni: quando nessuno sa se il problema è «la rete» o «il programma», la cattura mostra cosa è passato davvero. Nei colloqui per tecnico e sistemista junior chiedono spesso di descrivere come risolveresti un guasto di rete: un metodo chiaro vale più di mille sigle. E un ticket scritto bene è ciò che distingue un tecnico affidabile.

## Spiegazione da zero

Wireshark mette la scheda di rete in ascolto e registra ogni pacchetto che passa. Il problema è che ne passano migliaia al secondo: il lavoro vero è **filtrare**. Esistono due tipi di filtro, con linguaggi diversi:

- il **filtro di cattura** decide cosa registrare: si imposta **prima** di avviare la cattura;
- il **filtro di visualizzazione** decide cosa mostrare tra ciò che hai già registrato: si scrive nella barra in alto e si può cambiare quante volte vuoi.

All'inizio usa quasi sempre i filtri di visualizzazione: registri tutto e cerchi dopo, senza il rischio di perdere il pacchetto che serviva.

## Concetti fondamentali

### I filtri di visualizzazione da sapere

| Filtro | Cosa mostra |
| --- | --- |
| `ip.addr == 192.168.1.20` | il traffico da o verso quell'indirizzo |
| `ip.src == 192.168.1.20` | solo quello in partenza da lì |
| `tcp.port == 443` | il traffico TCP sulla porta 443 |
| `dns` | richieste e risposte DNS |
| `dhcp` | lo scambio DHCP (DORA) |
| `arp` | richieste e risposte ARP |
| `http.request` | solo le richieste HTTP |
| `tcp.flags.syn == 1 && tcp.flags.ack == 0` | solo i SYN iniziali: chi prova a collegarsi a cosa |
| `tcp.flags.reset == 1` | connessioni rifiutate |
| `tcp.analysis.retransmission` | pacchetti rispediti: segno di perdite o lentezza |
| `!(arp or dns)` | tutto tranne ARP e DNS |

Gli operatori: `==` uguale, `!=` diverso, `&&` (o `and`) e, `||` (o `or`) oppure, `!` (o `not`) negazione. Se la barra diventa **verde** il filtro è valido, se è **rossa** c'è un errore di scrittura.

Il trucco più comodo: tasto destro su un campo di un pacchetto → **Applica come filtro** (*Apply as Filter*). Wireshark scrive il filtro al posto tuo.

### I filtri di cattura

Hanno un linguaggio più semplice e più vecchio (quello di tcpdump): `host 192.168.1.20`, `port 53`, `net 192.168.1.0/24`, `not port 443`. Si usano quando il traffico è troppo e vuoi registrare solo una parte, per esempio su un server molto carico.

### Seguire una conversazione e le statistiche

- **Segui flusso TCP** (*Follow TCP Stream*): ricostruisce l'intera conversazione tra due programmi, come l'hai vista nella Lezione 9.
- **Statistiche → Conversazioni** (*Statistics → Conversations*): chi ha parlato con chi, quanti dati, per quanto tempo. Ordinando per byte scopri subito chi consuma la banda.
- **Statistiche → Gerarchia dei protocolli** (*Protocol Hierarchy*): quanto traffico per ogni protocollo.
- **Analizza → Informazioni esperte** (*Analyze → Expert Information*): Wireshark segnala da solo anomalie come ritrasmissioni e connessioni rifiutate.

Salva le catture in formato `.pcapng` per poterle riaprire o mostrare a un collega. Ricorda che possono contenere dati personali: non pubblicarle.

### I casi tipici dell'helpdesk

| Sintomo | Prove | Causa probabile |
| --- | --- | --- |
| Il PC ha 169.254.x.x | in Wireshark solo *DHCP Discover*, nessuna *Offer* | il DHCP non risponde: cavo o porta, VLAN sbagliata, server spento o indirizzi esauriti |
| Windows avvisa di un conflitto di indirizzi IP | `arp -a` o Wireshark: due MAC diversi rispondono per lo stesso IP | un dispositivo con IP fisso dentro l'intervallo del DHCP |
| La stampante non si raggiunge | ping all'IP della stampante; pagina di configurazione stampata dalla stampante | la stampante ha cambiato IP (DHCP) oppure è in un'altra rete |
| I siti interni non si aprono, quelli esterni sì | `nslookup intranet.azienda.local` | il PC usa un DNS esterno invece di quello aziendale |
| Il Wi-Fi cade di continuo | segnale e distanza, altri dispositivi, registro eventi | segnale debole, interferenze, driver o risparmio energetico della scheda |
| La rete è lenta solo verso un servizio | ritrasmissioni in Wireshark, `tracert` | perdite su un tratto del percorso o servizio sovraccarico |

### Il ticket ben scritto

Un ticket serve a chi lo leggerà dopo di te, compreso te stesso tra sei mesi. Una struttura che funziona:

1. **Sintomo**: cosa vede l'utente, con le sue parole e con i messaggi esatti.
2. **Ambito**: chi è coinvolto (un utente, un reparto, tutti) e da quando.
3. **Prove**: cosa hai verificato e con quale risultato, in ordine.
4. **Causa**: cosa hai trovato.
5. **Soluzione**: cosa hai fatto.
6. **Prevenzione**: cosa evita che si ripeta, o a chi l'hai segnalato.

## Esempi pratici

Un ticket scritto bene, per il caso del conflitto di indirizzi:

```text
Sintomo: la contabilità (PC CONT-02) perde la rete più volte al giorno;
         Windows mostra «È stato rilevato un conflitto di indirizzi IP».
Ambito:  solo CONT-02, da lunedì 8 marzo.
Prove:   ipconfig: 192.168.1.40 da DHCP. arp -a da un altro PC: il .40
         risponde con due MAC diversi. Il secondo MAC appartiene alla
         nuova stampante del magazzino (etichetta sulla stampante).
Causa:   la stampante ha l'IP fisso 192.168.1.40, dentro l'intervallo
         del DHCP.
Soluzione: stampante spostata su 192.168.1.8 (escluso dal DHCP),
         rinnovato l'IP di CONT-02, nessun conflitto in 2 ore di prova.
Prevenzione: aggiornata la tabella degli IP fissi; chiesto al fornitore
         di non impostare IP senza avvisare l'IT.
```

## Nella vita reale

::: vitareale
Un programma gestionale «si blocca» ogni pomeriggio e il fornitore dà la colpa alla rete. Il tecnico cattura il traffico tra un PC e il server: nessuna ritrasmissione, risposte immediate a livello TCP, ma il server ci mette 40 secondi a rispondere a ogni richiesta del programma. La cattura dimostra che la rete è sana e che il problema sta nel server. Senza Wireshark sarebbe stata una discussione senza fine.
:::

## Schema riassuntivo

- Filtro di cattura (prima, linguaggio tcpdump) e filtro di visualizzazione (dopo, barra verde o rossa).
- Filtri base: `ip.addr`, `tcp.port`, `dns`, `dhcp`, `arp`, `http.request`, `tcp.analysis.retransmission`.
- Tasto destro → Applica come filtro; Segui flusso TCP; Statistiche → Conversazioni; Informazioni esperte.
- Casi: APIPA, conflitto IP, stampante sparita, DNS esterno, Wi-Fi debole, ritrasmissioni.
- Ticket: sintomo, ambito, prove, causa, soluzione, prevenzione.

## Esercizi guidati

::: esercizio filtri | Scrivi il filtro
Scrivi il filtro di visualizzazione per: (a) tutto il traffico del PC 192.168.1.35; (b) solo il DNS di quel PC; (c) le connessioni TCP rifiutate; (d) tutto tranne il traffico HTTPS.
::: suggerimento
Combina le condizioni con `&&`; per escludere usa `!`.
::: soluzione
(a) `ip.addr == 192.168.1.35`. (b) `ip.addr == 192.168.1.35 && dns`. (c) `tcp.flags.reset == 1`. (d) `!(tcp.port == 443)`.
::: fine

::: esercizio solo-discover | Solo Discover
In una cattura sul PC di un utente vedi quattro *DHCP Discover* a pochi secondi uno dall'altro e nessuna *Offer*. Cosa ne deduci e cosa controlli?
::: soluzione
Il PC chiede un indirizzo ma nessun server DHCP risponde: avrà un indirizzo 169.254.x.x. Controlli il collegamento (cavo, porta dello switch), se gli altri PC della stessa rete ricevono l'indirizzo, se il server DHCP è attivo e se ha ancora indirizzi liberi.
::: fine

::: esercizio dns-interno | Il nome interno
Un portatile nuovo apre Internet ma non `intranet.azienda.local`. `nslookup intranet.azienda.local` risponde «Non-existent domain» dal server 8.8.8.8. Qual è la causa?
::: soluzione
Il portatile usa un DNS pubblico, impostato a mano o dal DHCP sbagliato, che non conosce i nomi interni dell'azienda. Deve usare il DNS aziendale: rimetti le impostazioni automatiche o correggi il DNS e verifica di nuovo con `nslookup`.
::: fine

## Esercizi autonomi

::: esercizio ticket-stampante | Scrivi il ticket
Caso: dal lunedì l'ufficio acquisti non stampa sulla stampante di reparto. Il ping al vecchio indirizzo della stampante fallisce; la pagina di configurazione, stampata dal pannello, mostra un indirizzo diverso; dopo aver aggiornato la porta della stampante sui PC tutto funziona. Scrivi il ticket con la struttura in sei punti.
::: soluzione
Sintomo: l'ufficio acquisti non riesce a stampare sulla stampante di reparto, i documenti restano in coda. Ambito: tutti i PC dell'ufficio, da lunedì. Prove: ping al vecchio IP della stampante fallito; stampata la pagina di configurazione dal pannello, che mostra un nuovo IP ottenuto via DHCP. Causa: la stampante ha preso un nuovo indirizzo dal DHCP dopo un riavvio. Soluzione: aggiornata la porta della stampante sui PC con il nuovo IP; stampa di prova riuscita. Prevenzione: chiesta una prenotazione DHCP (o un IP fisso escluso dal DHCP) per la stampante, così l'indirizzo non cambierà più.
::: fine

::: esercizio ritrasmissioni | Rete lenta
In una cattura di 5 minuti, `tcp.analysis.retransmission` mostra centinaia di pacchetti, tutti tra i PC del secondo piano e il server. Gli altri piani non hanno problemi. Dove guardi?
::: soluzione
Le ritrasmissioni indicano pacchetti persi sul percorso, e riguardano solo il secondo piano: il problema è probabilmente nel tratto comune a quei PC, cioè lo switch del piano, il suo collegamento verso il resto della rete o un cavo danneggiato. Controlli lo switch (errori sulle porte, se gestibile), il collegamento verso il centro stella, e confronti con una cattura da un altro piano.
::: fine

::: esercizio wifi | Il Wi-Fi che cade
Un utente dice che il Wi-Fi «cade» solo nella sala riunioni. Scrivi le prime quattro verifiche che fai, in ordine, e perché.
::: soluzione
1. Se succede anche ad altri dispositivi in quella sala (problema della zona o del singolo PC?). 2. La potenza del segnale nella sala rispetto alle altre stanze (distanza dall'access point, pareti, metallo). 3. Se ci sono molte persone collegate durante le riunioni (access point sovraccarico). 4. Sul PC: driver della scheda Wi-Fi aggiornato e risparmio energetico della scheda, e gli eventi di disconnessione nel Visualizzatore eventi. Prima si stabilisce l'ambito, poi si scende nel dettaglio.
::: fine

## Laboratorio

Obiettivo: catturare e riconoscere da solo DHCP, ARP, DNS e TCP sul tuo PC, usare le statistiche e scrivere un ticket. Tempo: 150 minuti in due sessioni. Tutto solo sul tuo PC e sulla tua rete.

**Parte 1 — DHCP e ARP (40 minuti).**

1. Avvia la cattura in Wireshark sulla scheda che usi.
2. Nel prompt dei comandi: `ipconfig /release` e poi `ipconfig /renew` (per qualche secondo resti senza rete: è normale).
3. Ferma la cattura e filtra `dhcp`: trovi le quattro fasi DORA? Apri l'*Offer*: in quale campo stanno gateway (*Router*), DNS e durata del prestito (*Lease Time*)?
4. Filtra `arp`: trova la richiesta «Who has…» del tuo PC verso il gateway e la risposta. Confronta il MAC con `arp -a`.

**Parte 2 — una sessione completa (40 minuti).**

5. Nuova cattura. Nel prompt: `ipconfig /flushdns`, poi apri nel browser due siti diversi.
6. Filtra `dns` e segna gli indirizzi ricevuti. Poi usa `ip.addr ==` con uno di quegli indirizzi: vedi l'handshake e il traffico TLS di quella connessione.
7. Apri **Statistiche → Conversazioni**, scheda IPv4, e ordina per byte: chi ha scambiato più dati?
8. Apri **Analizza → Informazioni esperte**: ci sono avvisi? Leggine uno e cerca di capirlo.

**Parte 3 — il caso da risolvere (40 minuti).** In Packet Tracer apri il file `due-router.pkt` della Lezione 12 e introduci **un solo** guasto senza guardare quale (chiedi a qualcuno di farlo, oppure scrivi tre guasti su tre bigliettini e pescane uno): una rotta mancante, un gateway sbagliato su un PC, un'interfaccia spenta, un indirizzo duplicato. Poi trova il guasto con il metodo dal basso verso l'alto.

**Parte 4 — il ticket (30 minuti).** Scrivi il ticket del caso della Parte 3 con la struttura in sei punti. Rileggilo come se fossi un collega che non sa niente: capirebbe cosa è successo?

::: esercizio lab-ws | Le domande della cattura
Rispondi dopo le Parti 1 e 2: in quale fase DHCP il PC riceve per la prima volta il proprio indirizzo? Il DNS usa TCP o UDP? Qual è la conversazione più grande e a quale servizio corrisponde?
::: suggerimento
Guarda il campo *Your (client) IP address* nei messaggi DHCP.
::: soluzione
L'indirizzo compare per la prima volta nell'**Offer**, nel campo *Your (client) IP address*, e viene confermato con l'*ACK*. Il DNS che vedi usa **UDP**, porta 53. La conversazione più grande dipende da cosa hai aperto: di solito è un sito con molte immagini o un video, su TCP 443 (o UDP 443 se il browser usa HTTP/3). Il nome lo riconosci risalendo alla risposta DNS con quell'indirizzo.
::: fine

## Verifica finale

::: quiz l16

## Collegamenti

- Argomenti: [Wireshark](#/topic/B23), [Diagnosi di rete: casi pratici](#/topic/B25).
- Prima: [DHCP, DNS e il metodo](#/lesson/l06), [TCP, UDP e HTTP](#/lesson/l09), [switch e router](#/lesson/l12).
- Progetto collegato: [P04 · Analisi di rete con Wireshark](#/project/P04).
- Allenati con gli [8 scenari di diagnosi](#/quiz/pratica-diagnosi).
