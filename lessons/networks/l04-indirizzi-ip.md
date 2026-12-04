---
id: l04
order: 4
title: Indirizzi IP, subnet mask e gateway
category: B
topics: B04, B05, B06
level: 1
minutes: 150
objectives: Convertire un ottetto da decimale a binario | Riconoscere indirizzi privati, pubblici e speciali | Calcolare rete, broadcast e host di una /24–/30 | Dividere una rete in sottoreti | Spiegare quando il PC usa il gateway | Leggere un indirizzo IPv6 abbreviato
---

Questa è la lezione di reti più «matematica», ma la matematica è tutta qui: potenze di 2 e un po' di attenzione. Il subnetting compare in quasi tutti i colloqui tecnici e serve ogni volta che configuri una rete.

## Perché ti serve

Ogni dispositivo in rete ha un indirizzo IP e una maschera. Se sono sbagliati, il dispositivo non comunica. In helpdesk vedrai spesso PC con l'indirizzo della rete sbagliata, gateway errati, IP duplicati. Saper leggere un indirizzo e capire subito «a che rete appartiene» ti fa risolvere in un minuto ciò che altri risolvono per tentativi.

## Spiegazione da zero

Un indirizzo **IPv4** è un numero di **32 bit**, scritto come 4 numeri da 0 a 255 separati da punti: `192.168.1.10`. Ognuno dei 4 numeri si chiama **ottetto** perché vale 8 bit.

Un indirizzo ha due parti:

- la **parte di rete**, uguale per tutti i dispositivi della stessa rete (come il nome della via);
- la **parte host**, diversa per ogni dispositivo (come il numero civico).

Dove finisce una parte e inizia l'altra lo dice la **subnet mask**. Con `255.255.255.0` i primi tre ottetti sono la rete e l'ultimo è l'host: `192.168.1.10` e `192.168.1.20` stanno nella stessa rete, `192.168.2.10` no.

La maschera si scrive anche in forma breve, con la **notazione CIDR**: `/24` significa «i primi 24 bit sono la rete». Quindi `192.168.1.10/24` = indirizzo `192.168.1.10` con maschera `255.255.255.0`.

## Concetti fondamentali

### Il binario in due minuti

Ogni ottetto ha 8 posizioni, e ogni posizione vale una potenza di 2:

| 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
| --- | --- | --- | --- | --- | --- | --- | --- |

Per convertire 192 in binario: 192 contiene 128? Sì → 1, resta 64. Contiene 64? Sì → 1, resta 0. Tutto il resto 0. Risultato: `11000000`. Allo stesso modo 255 = `11111111` e 168 = 128 + 32 + 8 = `10101000`.

### Le maschere più usate

| CIDR | Maschera | Bit per gli host | Indirizzi totali | Host utilizzabili |
| --- | --- | --- | --- | --- |
| /24 | 255.255.255.0 | 8 | 256 | 254 |
| /25 | 255.255.255.128 | 7 | 128 | 126 |
| /26 | 255.255.255.192 | 6 | 64 | 62 |
| /27 | 255.255.255.224 | 5 | 32 | 30 |
| /28 | 255.255.255.240 | 4 | 16 | 14 |
| /29 | 255.255.255.248 | 3 | 8 | 6 |
| /30 | 255.255.255.252 | 2 | 4 | 2 |

La formula: **host utilizzabili = 2^(bit per gli host) − 2**. Si tolgono due indirizzi perché in ogni rete:

- il **primo** indirizzo è l'**indirizzo di rete** (identifica la rete, non si assegna);
- l'**ultimo** è il **broadcast** (un messaggio inviato lì arriva a tutti).

### Il metodo del «blocco»

Per le maschere che cambiano l'ultimo ottetto c'è un trucco veloce: **blocco = 256 − valore della maschera nell'ultimo ottetto**. Le reti partono dai multipli del blocco.

Esempio: `192.168.1.100/26`. La maschera è 255.255.255.**192**, il blocco è 256 − 192 = **64**. Le reti partono da .0, .64, .128, .192. Il 100 sta tra 64 e 127, quindi:

- rete: `192.168.1.64`
- primo host: `192.168.1.65`
- ultimo host: `192.168.1.126`
- broadcast: `192.168.1.127`

### Indirizzi speciali

| Intervallo | Uso |
| --- | --- |
| `10.0.0.0/8` | privato |
| `172.16.0.0/12` (da 172.16 a 172.31) | privato |
| `192.168.0.0/16` | privato |
| `127.0.0.0/8` | loopback: il computer stesso (`127.0.0.1`) |
| `169.254.0.0/16` | APIPA: il PC non ha ricevuto un indirizzo dal DHCP |

Gli indirizzi **privati** si usano dentro case e aziende e non sono raggiungibili direttamente da Internet; tutti gli altri (salvo casi speciali) sono **pubblici**.

### Il gateway

Il **gateway predefinito** è il router a cui il PC consegna tutto ciò che è destinato **fuori** dalla propria rete. Prima di inviare, il PC fa un controllo:

1. la destinazione è nella mia rete (stessa parte di rete secondo la mia maschera)? → la consegna direttamente;
2. altrimenti → la consegna al gateway, che la inoltra.

Per questo il gateway deve stare **nella stessa rete del PC**. Un PC con IP `192.168.1.50/24` e gateway `192.168.2.1` non potrà mai uscire dalla propria rete.

### IPv6 in breve

Gli indirizzi IPv4 sono circa 4,3 miliardi: sono finiti da anni. **IPv6** usa 128 bit, scritti in 8 gruppi di 4 cifre esadecimali:

```text
2001:0db8:0000:0000:0000:ff00:0042:8329
```

Si può abbreviare togliendo gli zeri iniziali di ogni gruppo e sostituendo **una sola volta** una serie di gruppi tutti a zero con `::`:

```text
2001:db8::ff00:42:8329
```

Due tipi da riconoscere: gli indirizzi che iniziano con `fe80:` sono **link-local** (validi solo nella rete locale, ogni scheda ne ha uno), quelli che iniziano con 2 o 3 sono **globali**. Il loopback IPv6 è `::1`.

## Esempi pratici

Su Windows:

```cmd
ipconfig
```

Per la scheda in uso vedi *Indirizzo IPv4*, *Subnet mask* e *Gateway predefinito*. Su Ubuntu:

```bash
ip a
ip route
```

`ip a` mostra gli indirizzi (per esempio `inet 10.0.2.15/24`, già in notazione CIDR). `ip route` mostra la riga `default via 10.0.2.2`: quello è il gateway della VM.

## Nella vita reale

::: vitareale
Ticket: «Da stamattina il PC della reception non vede il server». Il tecnico guarda `ipconfig`: il PC ha `192.168.10.57/24`, il server sta in `192.168.1.0/24`. Qualcuno aveva impostato a mano un indirizzo «di prova» e dimenticato. Rimesso l'IP automatico, tutto torna a posto. Tempo: due minuti, perché il tecnico ha *letto* l'indirizzo invece di riavviare a caso.
::: fine

## Schema riassuntivo

- IPv4 = 32 bit, 4 ottetti da 0 a 255.
- Maschera / CIDR: quanti bit sono la rete.
- Host = 2^(32 − prefisso) − 2.
- Blocco = 256 − maschera nell'ultimo ottetto; le reti partono dai multipli del blocco.
- Primo indirizzo = rete, ultimo = broadcast.
- Privati: 10/8, 172.16/12, 192.168/16. Speciali: 127/8 loopback, 169.254/16 APIPA.
- Il gateway deve essere nella stessa rete del PC.

## Esercizi guidati

::: esercizio bin | Da decimale a binario
Converti in binario 172 e 10.
::: suggerimento
Parti da 128 e scendi: per ogni colonna chiediti se il numero la contiene.
::: soluzione
172 = 128 + 32 + 8 + 4 = `10101100`. 10 = 8 + 2 = `00001010` (gli zeri a sinistra servono per arrivare a 8 bit).
::: fine

::: esercizio rete24 | Una /24
Per `192.168.10.77/24` calcola rete, broadcast, primo e ultimo host, numero di host.
::: soluzione
Con /24 la parte di rete sono i primi tre ottetti. Rete `192.168.10.0`, broadcast `192.168.10.255`, host da `.1` a `.254`, cioè 254 host.
::: fine

::: esercizio quattro | Quattro reparti
Devi dividere `192.168.1.0/24` in 4 sottoreti uguali, una per reparto. Che prefisso usi? Scrivi le 4 reti con il loro intervallo di host.
::: suggerimento
Per avere 4 reti servono 2 bit in più per la rete (2² = 4): il prefisso passa da /24 a…
::: suggerimento
Con /26 il blocco è 64.
::: soluzione
Prefisso /26 (255.255.255.192), blocco 64, 62 host per rete:
- `192.168.1.0/26`: host .1–.62, broadcast .63
- `192.168.1.64/26`: host .65–.126, broadcast .127
- `192.168.1.128/26`: host .129–.190, broadcast .191
- `192.168.1.192/26`: host .193–.254, broadcast .255
::: fine

## Esercizi autonomi

::: esercizio venticinque | Una /25
Per `10.0.5.130/25` calcola maschera, rete, broadcast, intervallo di host e numero di host.
::: suggerimento
/25 → maschera 255.255.255.128 → blocco 128. Le reti partono da .0 e .128.
::: soluzione
Maschera `255.255.255.128`. Il 130 sta nel blocco che parte da 128: rete `10.0.5.128`, broadcast `10.0.5.255`, host da `.129` a `.254`, 126 host.
::: fine

::: esercizio dimensiona | Quanto grande?
Ti servono reti con almeno 50 host, e altre con almeno 10 host. Che prefisso scegli per ciascuna, sprecando meno indirizzi possibile?
::: soluzione
50 host → /26 (62 host; una /27 ne avrebbe solo 30). 10 host → /28 (14 host; una /29 ne avrebbe 6).
::: fine

::: esercizio privato | Privato o pubblico?
Indica se sono privati, pubblici o speciali: `172.20.1.1`, `172.32.0.1`, `10.255.0.9`, `169.254.3.4`, `8.8.8.8`, `127.0.0.1`.
::: suggerimento
L'intervallo privato 172 va da 172.16 a 172.31 compresi.
::: soluzione
`172.20.1.1` privato. `172.32.0.1` pubblico (fuori dall'intervallo 172.16–172.31). `10.255.0.9` privato. `169.254.3.4` APIPA (DHCP non raggiunto). `8.8.8.8` pubblico (un DNS di Google). `127.0.0.1` loopback.
::: fine

::: esercizio gateway | Il gateway sbagliato
Un PC ha IP `192.168.1.50`, maschera `255.255.255.0`, gateway `192.168.2.1`. Raggiunge la stampante `192.168.1.30`? Raggiunge Internet? Perché?
::: soluzione
La stampante sì: è nella stessa rete, e il PC la contatta direttamente senza usare il gateway. Internet no: il gateway `192.168.2.1` non è nella rete del PC, quindi il PC non riesce a consegnargli nulla. Va corretto con l'indirizzo del router della rete 192.168.1.0/24.
::: fine

::: esercizio ipv6 | Abbrevia
Abbrevia `fe80:0000:0000:0000:02a0:c9ff:fe12:3456`. Che tipo di indirizzo è?
::: soluzione
`fe80::2a0:c9ff:fe12:3456`. Inizia con `fe80`: è un indirizzo **link-local**, valido solo nella rete locale.
::: fine

## Laboratorio

Obiettivo: due reti collegate da un router in Packet Tracer. Tempo: 90 minuti.

1. Apri Packet Tracer e aggiungi un **router** (per esempio il modello *2911*), **due switch** e **quattro PC**.
2. Collega due PC al primo switch e due al secondo. Collega il primo switch alla porta `GigabitEthernet0/0` del router e il secondo alla `GigabitEthernet0/1` (cavo *Copper Straight-Through*).
3. Configura il router dalla scheda *CLI* (premi Invio per iniziare). Scrivi una riga alla volta:

```ios
enable
configure terminal
interface GigabitEthernet0/0
ip address 192.168.1.1 255.255.255.0
no shutdown
exit
interface GigabitEthernet0/1
ip address 192.168.2.1 255.255.255.0
no shutdown
end
show ip interface brief
```

`enable` e `configure terminal` entrano nella modalità di configurazione. Per ogni interfaccia assegni indirizzo e maschera; `no shutdown` la accende (sui router Cisco le interfacce partono spente). `show ip interface brief` mostra il riepilogo: le due interfacce devono risultare *up*. Il nome delle interfacce può cambiare con il modello di router: lo vedi passando il mouse sul cavo.

4. Configura i PC (*Desktop* → *IP Configuration*): nella prima rete `192.168.1.10` e `.11` con gateway `192.168.1.1`; nella seconda `192.168.2.10` e `.11` con gateway `192.168.2.1`. Maschera `255.255.255.0` per tutti.
5. Da un PC della prima rete fai `ping 192.168.2.10`. Il primo ping può fallire mentre il router impara i MAC: ripeti.
6. **Rompi qualcosa**: togli il gateway da un PC e riprova. Annota cosa succede e perché, poi rimettilo.
7. **Sfida**: cambia la maschera dei PC della seconda rete in `/26` con indirizzi compatibili. Funziona ancora? Perché?
8. Salva il file come `due-reti.pkt`.

## Verifica finale

::: quiz l04

## Collegamenti

- Argomenti: [Indirizzi IPv4 e IPv6](#/topic/B04), [Subnet mask e subnetting](#/topic/B05), [Gateway](#/topic/B06).
- Domenica: [allenamento di subnetting](#/quiz/pratica-subnetting), da rifare finché lo fai senza errori.
- Prossima lezione di reti: [DHCP, DNS, ARP e NAT](#/lesson/l06), dove userai tutto questo per diagnosticare i guasti.
