---
id: l48
order: 48
title: VLAN, trunk e routing dinamico
category: B
topics: B17, B21
level: 2
minutes: 240
objectives: Spiegare perché si dividono le reti con le VLAN | Configurare porte access e trunk su uno switch Cisco | Far comunicare le VLAN con un router e le sottointerfacce | Leggere una tabella di routing con rotte di origine diversa | Configurare OSPF in un'area | Diagnosticare i guasti tipici di VLAN e routing
---

Nella Lezione 12 hai collegato due reti con due router e rotte statiche. In un'azienda vera, però, dietro uno stesso switch ci sono uffici, magazzino, telefoni, stampanti e ospiti, che **non** devono stare tutti nella stessa rete. Oggi impari a dividerli con le **VLAN** e a far parlare reti e router senza scrivere ogni rotta a mano, con **OSPF**. Riparti dal file `due-router.pkt` della Lezione 12.

## Perché ti serve

VLAN e routing sono il pane quotidiano di chi gestisce reti aziendali e la base della segmentazione di sicurezza (Lezione 49). Negli annunci per tecnici di rete e sistemisti compaiono quasi sempre, e un «il PC dell'ufficio nuovo non prende l'indirizzo» è spesso, in realtà, una porta nella VLAN sbagliata.

## Spiegazione da zero

Una **VLAN** (*Virtual LAN*) divide uno switch fisico in più switch logici. I PC nella VLAN 10 si vedono tra loro ma non vedono quelli nella VLAN 20, anche se sono attaccati allo stesso switch, come se fossero su due switch separati.

Perché dividere:

- **sicurezza**: il PC di un ospite o una telecamera non devono raggiungere il server della contabilità;
- **ordine**: ogni reparto ha la sua rete, i suoi indirizzi, le sue regole;
- **meno traffico inutile**: i broadcast (Lezione 6) restano dentro la propria VLAN.

Per passare da una VLAN all'altra serve un **router** (o uno switch di livello 3): ed è proprio lì che si mettono le regole su chi può parlare con chi.

## Concetti fondamentali

### Porte access e trunk

| Tipo di porta | A cosa si collega | Cosa trasporta |
| --- | --- | --- |
| **access** | un PC, una stampante, un telefono | una sola VLAN, senza etichette |
| **trunk** | un altro switch, un router, un access point | più VLAN, con un'**etichetta** su ogni frame |

L'etichetta è definita dallo standard **IEEE 802.1Q**: 4 byte aggiunti al frame Ethernet che contengono il numero della VLAN (da 1 a 4094). Su un trunk, la VLAN **nativa** (di solito la 1) viaggia senza etichetta; per sicurezza si usa una VLAN nativa inutilizzata e non si mettono dispositivi nella VLAN 1.

### Configurare le VLAN su uno switch Cisco

```ios
vlan 10
 name UFFICIO
vlan 20
 name MAGAZZINO
 exit
interface range fa0/1 - 10
 switchport mode access
 switchport access vlan 10
interface range fa0/11 - 20
 switchport mode access
 switchport access vlan 20
interface gi0/1
 switchport mode trunk
 end
show vlan brief
show interfaces trunk
```

`show vlan brief` mostra ogni VLAN con le sue porte; `show interfaces trunk` le porte trunk e le VLAN ammesse.

### Il router sulle VLAN: le sottointerfacce

Il modo più semplice per far comunicare le VLAN è un router con **una sola porta** collegata al trunk dello switch, divisa in **sottointerfacce**, una per VLAN. Si chiama *router-on-a-stick*.

```ios
interface g0/0
 no ip address
 no shutdown
interface g0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
interface g0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
```

Ogni sottointerfaccia è il **gateway** della sua VLAN. Nelle reti più grandi lo stesso lavoro lo fa uno **switch di livello 3**, con interfacce virtuali per VLAN (SVI): più veloce, stesso principio.

### Routing: da dove arrivano le rotte

Nella Lezione 12 hai visto le rotte `C` (collegate), `L` (locali) e `S` (statiche). Con un protocollo dinamico compaiono rotte apprese dagli altri router, per esempio `O` per OSPF. Quando due fonti propongono una rotta per la **stessa** rete, il router sceglie in base alla **distanza amministrativa**, cioè l'affidabilità della fonte: più bassa è, meglio è.

| Fonte | Distanza amministrativa (Cisco) |
| --- | --- |
| rete collegata | 0 |
| rotta statica | 1 |
| OSPF | 110 |

Ricorda l'ordine delle decisioni: prima vince il **prefisso più lungo** (la rotta più specifica); solo tra rotte con lo **stesso** prefisso conta la distanza amministrativa.

### OSPF in breve

**OSPF** (*Open Shortest Path First*) è il protocollo di routing dinamico più diffuso nelle reti aziendali. I router OSPF:

1. scoprono i **vicini** sulle interfacce in cui OSPF è attivo;
2. si scambiano la mappa delle reti che conoscono;
3. ciascuno calcola il percorso migliore verso ogni rete (in base al **costo**, legato alla velocità dei collegamenti);
4. se un collegamento cade, ricalcolano da soli.

```ios
router ospf 1
 network 192.168.10.0 0.0.0.255 area 0
 network 192.168.20.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
```

Il comando `network` dice su quali interfacce attivare OSPF. Il secondo numero è una **wildcard mask**, l'inverso della subnet mask: per una /24 (`255.255.255.0`) è `0.0.0.255`, per una /30 (`255.255.255.252`) è `0.0.0.3`. Le reti piccole usano una sola area, la **0**. Le verifiche: `show ip ospf neighbor` (i vicini devono essere in stato `FULL`) e `show ip route` (le rotte `O`).

Rotte statiche o OSPF? Con due o tre router e pochi cambiamenti, le statiche sono semplici e prevedibili. Con molte reti o più percorsi possibili, OSPF evita errori e trova da solo la strada alternativa quando un collegamento cade.

## Esempi pratici

Il metodo per «il PC non comunica» in una rete con VLAN:

1. **Il PC ha un indirizzo giusto?** Un indirizzo `169.254.x.x` o di un'altra rete fa pensare a una porta nella VLAN sbagliata: `show vlan brief` sullo switch, cercando la porta del PC.
2. **Il trunk porta la VLAN?** `show interfaces trunk`: la VLAN compare tra quelle ammesse e attive?
3. **Il gateway risponde?** Ping all'indirizzo della sottointerfaccia. Sul router, `show ip interface brief`: la sottointerfaccia è `up`? L'`encapsulation dot1Q` ha il numero giusto?
4. **Il router sa tornare indietro?** `show ip route` su **ogni** router del percorso.

## Nella vita reale

::: vitareale
Un'azienda installa un nuovo access point per gli ospiti. Il tecnico collega l'access point a una porta access configurata nella VLAN dell'ufficio, invece che a un trunk con la VLAN ospiti. Risultato: i telefoni dei visitatori finiscono nella rete degli impiegati, con accesso alle stampanti e alle cartelle condivise. Lo scopre una settimana dopo un collega che vede un telefono sconosciuto tra i dispositivi collegati. Correzione: porta in trunk con le VLAN dell'access point, regole sul router che bloccano la VLAN ospiti verso le reti interne, e una riga nuova nella checklist delle installazioni: verificare la VLAN con un dispositivo di prova.
:::

## Schema riassuntivo

- VLAN: switch logici separati dentro uno fisico; sicurezza, ordine, broadcast contenuti.
- Porta access: una VLAN, senza etichetta. Trunk: più VLAN con etichetta 802.1Q. VLAN nativa senza etichetta.
- `vlan N` + `name`, `switchport mode access` + `switchport access vlan N`, `switchport mode trunk`; `show vlan brief`, `show interfaces trunk`.
- Tra VLAN serve un router: sottointerfacce `g0/0.N` con `encapsulation dot1Q N` (router-on-a-stick) o switch di livello 3.
- Scelta della rotta: prima il prefisso più lungo, poi la distanza amministrativa (0 collegata, 1 statica, 110 OSPF).
- OSPF: vicini, mappa, costo, ricalcolo; `router ospf 1`, `network rete wildcard area 0`; `show ip ospf neighbor`.

## Esercizi guidati

::: esercizio access-trunk | Access o trunk?
Che tipo di porta configuri per: (a) un PC del magazzino; (b) il collegamento tra lo switch del primo piano e quello del piano terra; (c) un access point che trasmette due reti Wi-Fi, una per gli impiegati e una per gli ospiti; (d) la stampante dell'ufficio?
::: soluzione
(a) Access nella VLAN del magazzino. (b) Trunk, perché deve portare tutte le VLAN da un piano all'altro. (c) Trunk, con le due VLAN delle reti Wi-Fi. (d) Access nella VLAN dell'ufficio (o in una VLAN dedicata alle stampanti, se l'azienda la prevede).
::: fine

::: esercizio wildcard | Le wildcard mask
Scrivi le wildcard per: una /24, una /30, una /16, una /28.
::: soluzione
/24 → `0.0.0.255`; /30 → `0.0.0.3`; /16 → `0.0.255.255`; /28 (`255.255.255.240`) → `0.0.0.15`. Ogni ottetto della wildcard è 255 meno l'ottetto della subnet mask.
::: fine

::: esercizio scelta | Quale rotta vince?
Il router ha: una rotta OSPF per `172.16.0.0/16`, una rotta statica per `172.16.5.0/24` e la rotta predefinita. Arriva un pacchetto per `172.16.5.20` e un altro per `172.16.9.1`. Quale rotta usa per ciascuno?
::: soluzione
Per `172.16.5.20` vince la statica `/24`, perché è la più specifica (prefisso più lungo), anche se OSPF copre la stessa zona. Per `172.16.9.1` la `/24` non corrisponde: vince la rotta OSPF `/16`, più specifica della predefinita `/0`.
::: fine

## Esercizi autonomi

::: esercizio diagnosi-vlan | Il PC nuovo
Un PC nuovo collegato alla porta Fa0/7 riceve l'indirizzo `192.168.20.31` invece di un indirizzo dell'ufficio (`192.168.10.x`). Cosa è successo e come lo correggi?
::: soluzione
La porta Fa0/7 è nella VLAN 20 (magazzino), quindi il PC riceve l'indirizzo dal pool di quella VLAN. Lo verifichi con `show vlan brief`; correggi con `interface fa0/7`, `switchport mode access`, `switchport access vlan 10`, poi sul PC rinnovi l'indirizzo (`ipconfig /renew`). Infine aggiorni la documentazione delle porte.
::: fine

::: esercizio ospf-vicini | I vicini che non si vedono
Dopo aver configurato OSPF su R1 e R2, `show ip ospf neighbor` è vuoto. Elenca tre cause possibili.
::: soluzione
(1) Il comando `network` non copre l'interfaccia del collegamento tra i router (wildcard o rete sbagliata), quindi OSPF non è attivo lì. (2) L'interfaccia è spenta o i due indirizzi non sono nella stessa rete. (3) I due router sono in aree diverse. Altre cause più avanzate: timer o autenticazione diversi tra i due lati.
::: fine

## Laboratorio

Obiettivo: trasformare la rete della Lezione 12 in una rete con due VLAN e routing OSPF. Tempo: 180 minuti in due o tre sessioni. Apri `due-router.pkt` e salvalo subito come `vlan-ospf.pkt`.

**Lo schema.**

| Rete | VLAN | Indirizzi | Gateway |
| --- | --- | --- | --- |
| Ufficio | 10 | 192.168.10.0/24 | 192.168.10.1 (R1, g0/0.10) |
| Magazzino | 20 | 192.168.20.0/24 | 192.168.20.1 (R1, g0/0.20) |
| Collegamento R1–R2 | | 10.0.0.0/30 | |
| LAN2 | | 192.168.2.0/24 | 192.168.2.1 (R2) |

**Parte 1 — lo switch (40 minuti).**

1. Aggiungi due PC allo switch della LAN1 (in tutto quattro). Collega due PC alle porte Fa0/1 e Fa0/2, due alle porte Fa0/11 e Fa0/12, e il router alla porta Gi0/1.
2. Sullo switch crea le VLAN 10 e 20, assegna le porte e metti Gi0/1 in trunk, come nei concetti fondamentali. Controlla con `show vlan brief` e `show interfaces trunk`.

**Parte 2 — R1 sulle VLAN (40 minuti).**

3. Su R1 togli la vecchia configurazione della LAN1: `no ip dhcp pool LAN1` e `no ip dhcp excluded-address 192.168.1.1 192.168.1.9`.
4. Configura `g0/0` senza indirizzo e le sottointerfacce `.10` e `.20`.
5. Crea due pool DHCP, `UFFICIO` e `MAGAZZINO`, ciascuno con la sua rete, il suo gateway e gli indirizzi da .1 a .9 esclusi (come nella Lezione 12).
6. Sui PC: *IP Configuration* → *DHCP*. Ognuno riceve un indirizzo della sua VLAN? Un PC dell'ufficio raggiunge con il ping uno del magazzino? Perché sì?

**Parte 3 — da statico a OSPF (40 minuti).**

7. Su R1 togli la rotta statica (`no ip route 192.168.2.0 255.255.255.0 10.0.0.2`); su R2 togli la vecchia rotta verso 192.168.1.0/24.
8. Su R1 attiva OSPF sulle reti `192.168.10.0/24`, `192.168.20.0/24` e `10.0.0.0/30`; su R2 sulle reti `192.168.2.0/24` e `10.0.0.0/30`.
9. Verifica: `show ip ospf neighbor` (stato `FULL`) e `show ip route` su R2. Ci sono le rotte `O` verso le due VLAN?
10. Ping e `tracert` da un PC del magazzino a un PC della LAN2.

**Parte 4 — rompi e ripara (30 minuti).** Uno alla volta:

11. Sposta la porta Fa0/11 nella VLAN 10 e rinnova l'indirizzo del PC collegato: cosa riceve?
12. Su R1 cambia `encapsulation dot1Q 20` in `dot1Q 30`: cosa smette di funzionare?
13. Togli il trunk (`switchport mode access` su Gi0/1): cosa succede ai PC delle due VLAN?
14. Su R2 togli la riga `network 10.0.0.0 0.0.0.3 area 0`: cosa mostrano `show ip ospf neighbor` e `show ip route`?

**Parte 5 — documentazione (30 minuti).** Aggiorna lo schema e il README del progetto P03 (o inizia il P11, se preferisci tenerli separati): tabella delle VLAN, porte, indirizzi, configurazioni principali, e i quattro guasti con sintomo, causa e comando che lo ha rivelato.

::: esercizio lab-vlan | Le domande del laboratorio
Rispondi: perché al punto 6 i PC delle due VLAN si raggiungono? Cosa hai osservato al punto 13?
::: soluzione
Si raggiungono perché R1 fa da gateway per entrambe le VLAN e instrada tra le sottointerfacce: le VLAN separano il livello 2, ma il router collega il livello 3. Per **bloccare** questo traffico servono regole (liste di controllo degli accessi o firewall), che vedrai nella Lezione 49. Al punto 13, senza trunk la porta trasporta una sola VLAN senza etichette, mentre il router si aspetta frame etichettati: le sottointerfacce non ricevono più nulla e i PC di entrambe le VLAN perdono il gateway.
::: fine

::: esercizio lab-ospf-r1 | La configurazione OSPF
Confronta con la tua solo dopo averla provata.
::: soluzione
```ios
router ospf 1
 network 192.168.10.0 0.0.0.255 area 0
 network 192.168.20.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
```
Su R2:
```ios
router ospf 1
 network 192.168.2.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
```
::: fine

## Verifica finale

::: quiz l48

## Collegamenti

- Argomenti: [VLAN](#/topic/B17), [Routing](#/topic/B21).
- Prima: [indirizzi IP e subnetting](#/lesson/l04), [switch, router e Packet Tracer](#/lesson/l12).
- Dopo: [firewall e segmentazione](#/lesson/l49).
