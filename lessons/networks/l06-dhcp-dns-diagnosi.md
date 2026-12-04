---
id: l06
order: 6
title: DHCP, DNS, ARP, NAT e il metodo di diagnosi
category: B
topics: B08, B09, B10, B11, B22
level: 1
minutes: 150
objectives: Spiegare le quattro fasi del DHCP | Descrivere come il DNS traduce un nome in indirizzo | Leggere la tabella ARP | Spiegare il NAT e la differenza tra IP privato e pubblico | Diagnosticare «Internet non va» con una sequenza ordinata di prove | Usare tutti gli indizi prima di fare ipotesi
---

Ricordi il test con il PC collegato via cavo che vedeva il router ma non apriva i siti? Avevi pensato al cavo, ma lo scenario diceva che il router era raggiungibile: il cavo funzionava. Oggi impari i servizi che fanno funzionare una rete «da soli» e un **metodo** per diagnosticare i guasti senza tirare a indovinare.

## Perché ti serve

«Internet non va» è il ticket più frequente in assoluto. Un tecnico che segue un metodo lo risolve in pochi minuti e sa spiegare cosa ha fatto; uno che va a tentativi riavvia, stacca cavi e spesso non capisce cosa ha risolto il problema. Il metodo di oggi è lo stesso che userai per tutta la carriera, anche in sicurezza.

## Spiegazione da zero

Quando colleghi un PC alla rete succedono, in pochi secondi, quattro cose:

1. il PC **ottiene un indirizzo** (DHCP);
2. per parlare con un dispositivo vicino ne **scopre il MAC** (ARP);
3. per aprire un sito **traduce il nome in indirizzo** (DNS);
4. per uscire su Internet il router **traduce il suo indirizzo privato** in quello pubblico (NAT).

Se si rompe uno di questi passaggi, il sintomo cambia. Riconoscere il sintomo significa sapere dove guardare.

## Concetti fondamentali

### DHCP: l'indirizzo automatico

Il **DHCP** assegna automaticamente a ogni dispositivo indirizzo IP, maschera, gateway e server DNS. Lo scambio ha quattro fasi, che si ricordano con la sigla **DORA**:

| Fase | Chi parla | Messaggio |
| --- | --- | --- |
| **D**iscover | il PC, a tutti | «C'è un server DHCP?» |
| **O**ffer | il server | «Ti propongo 192.168.1.37» |
| **R**equest | il PC | «Accetto 192.168.1.37» |
| **A**cknowledge | il server | «Confermato, valido per 24 ore» |

L'indirizzo è dato in **prestito** (*lease*) per un tempo limitato e viene rinnovato da solo. Se nessun server risponde, Windows si assegna un indirizzo **169.254.x.x** (APIPA): con quello il PC non va da nessuna parte. È un indizio preziosissimo.

### DNS: la rubrica di Internet

I computer comunicano con indirizzi, le persone ricordano nomi. Il **DNS** traduce `www.esempio.it` in un indirizzo IP:

1. il PC chiede al suo server DNS (spesso il router o un server dell'azienda);
2. se non conosce la risposta, quel server chiede ai server **radice**, poi a quelli del dominio `.it`, poi al server **autoritativo** di `esempio.it`;
3. la risposta torna al PC e viene conservata in **cache** per un po' (il tempo lo decide il campo *TTL*).

I tipi di record più comuni:

| Record | Contiene | Esempio |
| --- | --- | --- |
| A | indirizzo IPv4 | `www → 93.184.215.14` |
| AAAA | indirizzo IPv6 | `www → 2606:2800:…` |
| CNAME | un alias verso un altro nome | `negozio → www` |
| MX | il server di posta del dominio | `esempio.it → mail.esempio.it` |

Prima del DNS il sistema guarda anche il file **hosts** (`C:\Windows\System32\drivers\etc\hosts` su Windows, `/etc/hosts` su Linux): una riga lì dentro ha la precedenza. A volte un virus lo modifica per dirottare siti.

### ARP: dal IP al MAC

Per consegnare un frame nella rete locale serve il MAC. L'**ARP** lo scopre:

- il PC chiede a tutti: «Chi ha l'indirizzo 192.168.1.1? Rispondi a 192.168.1.20»;
- il router risponde solo a lui: «Sono io, il mio MAC è …».

Il PC ricorda la risposta nella **tabella ARP**. ARP non verifica chi risponde: per questo esistono attacchi che si fingono il router (li studierai in Fase 4, solo in laboratorio).

### NAT: tanti dispositivi, un indirizzo pubblico

In casa hai molti dispositivi con indirizzi privati, ma un solo indirizzo **pubblico** dato dal provider. Il router fa il **NAT**: quando un pacchetto esce, sostituisce l'indirizzo privato con quello pubblico e annota una porta per ricordare a chi restituire la risposta. Per questo i siti «vedono» l'indirizzo del router, non quello del tuo PC.

## Esempi pratici

I comandi di Windows per la diagnosi (prompt dei comandi):

| Comando | A cosa serve |
| --- | --- |
| `ipconfig /all` | configurazione completa: IP, maschera, gateway, DNS, DHCP attivo sì/no |
| `ipconfig /release` e `/renew` | restituisce e richiede di nuovo l'indirizzo al DHCP |
| `ping 192.168.1.1` | risponde il gateway? (rete locale) |
| `ping 8.8.8.8` | risponde un indirizzo su Internet? |
| `nslookup google.it` | funziona la traduzione dei nomi? |
| `tracert 8.8.8.8` | da quali router passo? dove si ferma? |
| `arp -a` | tabella ARP |
| `ipconfig /flushdns` | svuota la cache DNS del PC |

```cmd
nslookup google.it
```

Se funziona vedi il server DNS usato e gli indirizzi del sito. Se compare *timeout* o *server non trovato*, il problema è il DNS.

## Il metodo: dal basso verso l'alto

Questo è il cuore della lezione. Davanti a «Internet non va», segui i passi **in ordine** e fermati quando trovi il primo che fallisce:

1. **Collegamento**: il cavo è inserito, la spia è accesa, il Wi-Fi è connesso? → livello 1–2.
2. **Indirizzo**: `ipconfig /all`. C'è un IP della rete giusta? Se è 169.254.x.x, il DHCP non risponde → controlla collegamento, autenticazione Wi-Fi, server DHCP.
3. **Rete locale**: `ping` al gateway. Se fallisce, il problema è tra il PC e il router.
4. **Internet per indirizzo**: `ping 8.8.8.8`. Se fallisce ma il gateway risponde, il problema è nel router o nella linea.
5. **Nomi**: `nslookup google.it`. Se fallisce ma 8.8.8.8 risponde, è il **DNS**.
6. **Applicazione**: se tutto funziona ma un sito no, il problema è il sito, il browser, un proxy o il file hosts.

::: importante La regola d'oro
**Usa ogni indizio che hai prima di fare ipotesi.** Se il PC raggiunge il router, il cavo funziona: non serve cambiarlo. Se il telefono sulla stessa rete naviga, la linea Internet funziona. Ogni informazione esclude delle cause. Un buon tecnico parla poco di «forse» e molto di «ho verificato che».
::: fine

## Nella vita reale

::: vitareale
Nel lavoro in helpdesk la prima domanda è sempre «cosa funziona?». Se un intero ufficio non naviga, il problema è centrale (router, linea, DNS aziendale). Se non naviga un solo PC, il problema è quel PC o il suo collegamento. Questa prima distinzione fa risparmiare metà del tempo.
::: fine

## Schema riassuntivo

| Sintomo | Causa probabile |
| --- | --- |
| IP 169.254.x.x | il DHCP non risponde |
| ping al gateway fallisce | collegamento, scheda, switch, IP sbagliato |
| gateway sì, 8.8.8.8 no | router o linea Internet |
| 8.8.8.8 sì, nomi no | DNS |
| tutto sì, un sito no | il sito, il browser, un proxy, il file hosts |

## Esercizi guidati

::: esercizio dora | L'ordine del DHCP
Metti in ordine: Request, Offer, Acknowledge, Discover. Quale dei quattro messaggi viene mandato a tutti?
::: soluzione
Discover → Offer → Request → Acknowledge (DORA). Il Discover è inviato in broadcast, a tutti, perché il PC non sa ancora chi sia il server DHCP.
::: fine

::: esercizio record | Il record giusto
Quale record DNS consulti per sapere (a) l'indirizzo IPv4 di un sito, (b) a quale server consegnare la posta di un dominio, (c) l'indirizzo IPv6?
::: soluzione
(a) A. (b) MX. (c) AAAA.
::: fine

::: esercizio arp | Leggi la tabella ARP
Sul tuo PC Windows esegui `arp -a`. Trova la riga del tuo gateway: che MAC ha? Cosa sono le righe che iniziano con `224.` o finiscono con `.255`?
::: suggerimento
Il gateway lo trovi con `ipconfig`.
::: soluzione
La riga con l'IP del gateway mostra il MAC del router, di tipo «dinamico» (imparato con ARP). Gli indirizzi che finiscono con `.255` sono broadcast, quelli che iniziano con `224.`–`239.` sono multicast: indirizzi speciali che non corrispondono a un singolo dispositivo.
::: fine

## Esercizi autonomi

::: esercizio scen-a | Scenario 1
Il ping al gateway funziona, `ping 8.8.8.8` funziona, ma i siti non si aprono e `nslookup google.it` dà timeout. Dov'è il problema e cosa controlli?
::: soluzione
Il DNS: la rete e Internet funzionano, fallisce solo la traduzione dei nomi. Controlla con `ipconfig /all` quale server DNS è impostato: magari è stato messo a mano un indirizzo sbagliato. Prova `nslookup google.it 8.8.8.8` (chiede a un altro server): se funziona, la conferma è definitiva.
::: fine

::: esercizio scen-b | Scenario 2
Un portatile ha l'indirizzo `169.254.88.12`. Elenca tre cause possibili in ordine di probabilità.
::: soluzione
Il DHCP non è stato raggiunto. Cause: (1) collegamento assente o non autenticato (cavo staccato, Wi-Fi con password sbagliata o rete aziendale che non autorizza il dispositivo); (2) server DHCP spento o con gli indirizzi esauriti; (3) problema della scheda di rete o del driver. Prima verifica il collegamento, poi `ipconfig /renew`.
::: fine

::: esercizio scen-c | Scenario 3
Un solo PC dell'ufficio non raggiunge il gateway; gli altri funzionano. L'indirizzo è corretto. Cosa controlli?
::: soluzione
Il problema è tra quel PC e lo switch: cavo, presa a muro, porta dello switch, scheda di rete. Controlla la spia, prova un altro cavo o un'altra porta. Gli altri PC funzionanti dicono che router e switch in generale sono a posto.
::: fine

::: esercizio scen-d | Scenario 4 · la rivincita del test
PC Windows collegato via cavo. Risulta connesso e apre la pagina di configurazione del router, ma nessun sito. Il telefono collegato al Wi-Fi dello stesso router naviga. Cosa escludi subito? Quali comandi usi e in che ordine?
::: suggerimento
Elenca prima cosa ti dicono gli indizi: il router risponde al PC; il telefono naviga.
::: soluzione
Escludi subito: cavo e porta (il PC raggiunge il router), router e linea Internet (il telefono naviga). Il problema è nella configurazione del PC. Ordine: `ipconfig /all` (gateway e DNS sono quelli giusti? qualcuno ha impostato valori a mano?), `ping 8.8.8.8` (se risponde, Internet per indirizzo funziona), `nslookup google.it` (se fallisce, è il DNS). Se tutto risponde ma il browser no, controlla proxy e file hosts.
::: fine

::: esercizio scen-e | Scenario 5
Tutto funziona, ma un solo sito, quello del gestionale, non si apre da nessun PC dell'ufficio. Da casa si apre. Cosa ne deduci?
::: soluzione
Il problema riguarda il percorso tra l'ufficio e quel sito: un blocco del firewall aziendale o del filtro web, un problema del DNS aziendale per quel nome, oppure il sito blocca l'indirizzo pubblico dell'ufficio. Prova `nslookup` sul nome e confronta con il risultato da casa; poi controlla i registri del firewall.
::: fine

## Laboratorio

Obiettivo: applicare il metodo sul tuo PC e vedere DHCP e DNS al lavoro in Packet Tracer. Tempo: 90 minuti.

**Parte 1 — il metodo sul tuo PC (30 minuti).** Nel prompt di Windows esegui la sequenza completa e annota negli appunti ogni risultato:

1. `ipconfig /all`: annota IP, maschera, gateway, server DNS, se il DHCP è abilitato e quando scade il lease.
2. `ping` al gateway, poi `ping 8.8.8.8`.
3. `nslookup google.it`.
4. `tracert 8.8.8.8`: quanti salti? Il primo chi è?
5. **Simula un guasto DNS senza toccare le impostazioni**: `nslookup google.it 192.0.2.1`. L'indirizzo 192.0.2.1 è riservato alla documentazione e non risponde: vedrai il sintomo di un DNS irraggiungibile.

**Parte 2 — DHCP e DNS in Packet Tracer (60 minuti).**

1. Rete: uno switch, tre PC, un **Server** (da *End Devices*). Indirizzo statico del server: `192.168.1.2/24`.
2. Sul server, scheda *Services* → *DHCP*: gateway `192.168.1.1`, DNS `192.168.1.2`, indirizzo iniziale `192.168.1.100`, maschera `255.255.255.0`, numero massimo di utenti 50. Premi *Save* e assicurati che il servizio sia *On*.
3. Su ogni PC: *Desktop* → *IP Configuration* → *DHCP*. Dopo qualche secondo ricevono un indirizzo da .100 in su.
4. Passa in modalità *Simulation*, filtra solo DHCP e rinnova l'indirizzo di un PC: vedrai i quattro messaggi DORA.
5. Sul server, *Services* → *DNS*: aggiungi un record A con nome `intranet.lab` e indirizzo `192.168.1.2`, e attiva il servizio.
6. Da un PC: `ping intranet.lab`. Funziona? Ora spegni il servizio DNS sul server e riprova: cosa cambia? E `ping 192.168.1.2`?
7. Salva come `dhcp-dns.pkt`.

## Verifica finale

::: quiz l06

## Collegamenti

- Argomenti: [ARP](#/topic/B08), [DHCP](#/topic/B09), [DNS](#/topic/B10), [NAT](#/topic/B11), [Troubleshooting delle reti](#/topic/B22).
- Domenica: [allenamento con 8 scenari di guasto](#/quiz/pratica-diagnosi).
- Prossima lezione di reti: [TCP, UDP, porte e HTTP](#/lesson/l09). I comandi Windows di oggi torneranno nella [Lezione 10](#/lesson/l10).
