---
id: l14
order: 14
title: Dentro il computer: Von Neumann, CPU, memoria e dischi
category: A
topics: A01, A02, A03, A04, A07
level: 1
minutes: 240
objectives: Descrivere il percorso di un dato dall'input all'output | Spiegare il modello di Von Neumann e il ciclo delle istruzioni | Collegare il modello di Von Neumann a una classe di attacchi e alla sua difesa | Leggere la scheda tecnica di una CPU | Spiegare la gerarchia delle memorie e la memoria virtuale | Riconoscere dal Task Manager un problema di memoria | Scegliere un disco e controllarne lo stato di salute
---

A scuola state studiando Von Neumann e i componenti del PC. Questa lezione ti serve due volte: per Sistemi e reti, e per il lavoro. L'obiettivo non è imparare sigle a memoria, ma capire **perché** un computer è veloce o lento, e saperlo misurare.

## Perché ti serve

«Il PC è lento» è uno dei ticket più comuni. Per rispondere bene devi sapere dove guardare: processore al limite, memoria finita, disco vecchio o guasto. In più, quando ti chiedono un consiglio per un PC nuovo, devi saper leggere una scheda tecnica senza farti incantare dai numeri grandi. E in sicurezza, l'architettura spiega perché certi attacchi sono possibili.

## Spiegazione da zero

Ogni computer, dal PLC del tuo impianto al server di Google, fa quattro cose:

1. **input**: riceve dati (tastiera, rete, sensori);
2. **elaborazione**: il processore li trasforma eseguendo istruzioni;
3. **memoria**: tiene i dati e le istruzioni mentre lavora, e li conserva quando ha finito;
4. **output**: mostra o invia il risultato (schermo, rete, attuatori).

Quando premi un tasto: la tastiera invia un codice, il sistema operativo lo riceve, il programma lo elabora, la scheda video disegna la lettera e lo schermo la mostra. Tutto in pochi millesimi di secondo, migliaia di istruzioni dopo.

## Concetti fondamentali

### Il modello di Von Neumann

Quasi tutti i computer seguono lo schema descritto da John von Neumann nel 1945:

- una **CPU** con l'**unità di controllo** (legge le istruzioni e coordina), l'**ALU** (fa calcoli e confronti) e i **registri** (piccolissime memorie interne velocissime);
- una **memoria** unica che contiene **sia i dati sia le istruzioni**;
- i **bus** che collegano tutto: bus **indirizzi** (dove leggere o scrivere), bus **dati** (cosa), bus **controllo** (leggi o scrivi, quando);
- i dispositivi di **input e output**.

La CPU ripete all'infinito il **ciclo delle istruzioni**:

1. **fetch**: preleva dalla memoria l'istruzione indicata dal registro *program counter*;
2. **decode**: l'unità di controllo capisce cosa deve fare;
3. **execute**: l'ALU esegue, i risultati vanno nei registri o in memoria; il program counter passa all'istruzione successiva.

Il limite del modello: la CPU è molto più veloce della memoria e passa parte del tempo ad aspettare i dati (il cosiddetto **collo di bottiglia di Von Neumann**). Le cache, che vedrai tra poco, servono proprio a ridurre questa attesa.

::: nota Dal tuo mondo
Molti microcontrollori usano invece l'architettura **Harvard**, con memorie separate per programma e dati. Se hai visto schede con microcontrollori nei quadri di automazione, è facile che seguano questo schema.
:::

### Perché conta per la sicurezza

Se dati e istruzioni stanno nella stessa memoria, un attaccante può provare a inserire **dati** che il programma finisca per eseguire come **istruzioni**. È l'idea alla base di molti attacchi storici (per esempio quelli che sfruttano un *buffer overflow*). La difesa principale dei sistemi moderni è marcare le zone di memoria dei dati come **non eseguibili**: in Windows si chiama **DEP**, nei processori bit **NX**. Lo studierai in modo più approfondito nella parte di sicurezza.

### Leggere la scheda di una CPU

| Voce | Significato | Cosa conta davvero |
| --- | --- | --- |
| Core | unità di calcolo fisiche | più core = più lavori in parallelo |
| Thread | flussi di istruzioni gestibili insieme | con l'Hyper-Threading (o SMT) ogni core ne gestisce 2 |
| Frequenza (GHz) | cicli al secondo | base e massima (*boost*); conta solo a parità di generazione |
| Cache L1, L2, L3 | memorie velocissime nel processore | più cache aiuta, soprattutto la L3 |
| Generazione e architettura | quanto lavoro fa in ogni ciclo | una CPU recente a 3 GHz può battere una vecchia a 4 GHz |
| TDP / potenza | quanto calore produce | conta per portatili e dissipazione |
| Socket | il tipo di attacco sulla scheda madre | deve corrispondere alla scheda madre |

Molti processori Intel recenti sono **ibridi**: core *Performance* (P-core, potenti) e core *Efficient* (E-core, a basso consumo). Una scheda come «10 core (6P + 4E), 16 thread» vuol dire che solo i P-core hanno 2 thread ciascuno: 6 × 2 + 4 = 16.

### La gerarchia delle memorie

Più una memoria è veloce, più è piccola e costosa. Gli ordini di grandezza:

| Livello | Tempo di accesso tipico | Capacità tipica |
| --- | --- | --- |
| Registri | meno di 1 nanosecondo | pochi byte |
| Cache L1–L3 | da 1 a qualche decina di nanosecondi | da KB a qualche decina di MB |
| RAM | circa 100 nanosecondi | 8–64 GB |
| SSD NVMe | decine di microsecondi | 0,5–4 TB |
| Disco rigido (HDD) | millisecondi | 1–20 TB |

Tra RAM e HDD ci sono circa **cinque ordini di grandezza**: come passare da un secondo a più di un giorno.

La **RAM** è volatile: si svuota allo spegnimento. Oggi si usano moduli **DDR4** e **DDR5** (non sono intercambiabili: la scheda madre ne supporta un tipo). Con due moduli uguali in **dual channel** la banda raddoppia: due moduli da 8 GB vanno meglio di uno da 16 GB.

### La memoria virtuale

Quando la RAM non basta, il sistema operativo sposta su disco le parti di memoria usate meno di recente: in Windows nel **file di paging** (`pagefile.sys`), in Linux nella **swap**. Così i programmi non si bloccano, ma ogni volta che servono quei dati bisogna riprenderli dal disco, migliaia di volte più lento. Il sintomo tipico: memoria vicina al 100%, disco sempre al lavoro, tutto lentissimo.

### I dischi

| Tipo | Collegamento | Velocità indicativa | Note |
| --- | --- | --- | --- |
| HDD | SATA | 100–250 MB/s | parti meccaniche, delicato agli urti, economico per tanti dati |
| SSD SATA | SATA | fino a circa 550 MB/s | limitato dall'interfaccia SATA |
| SSD NVMe | PCIe, slot M.2 | migliaia di MB/s | il più veloce; dipende dalla generazione PCIe |

**M.2** è il **formato** dello slot, non la velocità: in uno slot M.2 può esserci un SSD SATA o un SSD NVMe. Prima di comprare un disco, controlla nel manuale della scheda madre quale tipo supporta lo slot.

Ogni disco moderno registra dati sulla propria salute: si chiamano **SMART** (ore di funzionamento, settori riallocati, errori, per gli SSD l'usura). Un disco con settori riallocati in aumento va sostituito **prima** che muoia, dopo aver salvato i dati.

## Esempi pratici

Su Windows, in PowerShell:

```powershell
Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors, MaxClockSpeed
Get-CimInstance Win32_PhysicalMemory | Select-Object Capacity, Speed, Manufacturer
Get-PhysicalDisk | Select-Object FriendlyName, MediaType, BusType, HealthStatus, Size
```

Il primo mostra processore, core, thread (processori logici) e frequenza in MHz. Il secondo un modulo di RAM per riga, con capacità in byte. Il terzo i dischi, con tipo (SSD/HDD), collegamento (SATA, NVMe) e stato di salute.

Sulla VM Ubuntu:

```bash
lscpu
free -h
lsblk
df -h
```

`lscpu` descrive il processore, `free -h` la memoria e la swap, `lsblk` i dischi e le partizioni, `df -h` lo spazio libero di ogni file system.

## Nella vita reale

::: vitareale
«Il PC della contabilità è lentissimo da quando abbiamo aggiornato il gestionale.» Il tecnico apre Gestione attività: CPU al 20%, memoria al 95%, disco al 100%. Il PC ha 4 GB di RAM e un disco rigido meccanico: il sistema usa di continuo il file di paging, sul componente più lento del computer. La soluzione più efficace è aggiungere RAM e passare a un SSD, non cambiare tutto il PC. Il tecnico lo dimostra con i numeri, non a sensazione.
:::

## Schema riassuntivo

- Input, elaborazione, memoria, output.
- Von Neumann: CPU (controllo, ALU, registri), memoria unica per dati e istruzioni, bus, I/O. Ciclo fetch, decode, execute.
- Dati eseguiti come istruzioni → attacchi; difesa: memoria dei dati non eseguibile (DEP/NX).
- CPU: core, thread, frequenza, cache, generazione. La frequenza da sola non basta.
- Registri > cache > RAM > SSD > HDD: più veloce = più piccola.
- Poca RAM → file di paging → disco sempre al lavoro → lentezza.
- M.2 è un formato; NVMe è il collegamento veloce. SMART dice la salute del disco.

## Esercizi guidati

::: esercizio percorso | Il percorso di un dato
Descrivi, in 5 passaggi, cosa succede quando scrivi una lettera in un documento e la vedi comparire sullo schermo.
::: soluzione
1. La tastiera invia il codice del tasto (input). 2. Il sistema operativo lo riceve e lo passa al programma attivo. 3. La CPU esegue le istruzioni del programma, che aggiorna il documento in RAM (elaborazione e memoria). 4. Il programma chiede di ridisegnare la parte di finestra modificata. 5. La scheda video prepara l'immagine e lo schermo la mostra (output). Il documento arriva sul disco solo quando salvi.
::: fine

::: esercizio scheda-cpu | Due processori
CPU A: 4 core / 8 thread, 4,2 GHz, cache L3 8 MB, di sei anni fa. CPU B: 8 core / 16 thread, 3,6 GHz di base e 5,0 GHz massima, cache L3 32 MB, recente. Quale scegli per un PC che deve far girare macchine virtuali? Perché la frequenza base più bassa di B non è un problema?
::: soluzione
B: le macchine virtuali hanno bisogno di core e memoria, e B ha il doppio dei core e dei thread e quattro volte la cache. La frequenza base è solo una parte della storia: B è di una generazione più recente, fa più lavoro per ogni ciclo e in carico sale fino a 5 GHz.
::: fine

::: esercizio ordini | Quanto è lento il disco?
Se una lettura dalla RAM durasse 1 secondo, quanto durerebbe, in proporzione, una lettura da un disco rigido da 10 millisecondi? (RAM = 100 nanosecondi.)
::: suggerimento
10 millisecondi diviso 100 nanosecondi: quante volte?
::: soluzione
10 ms = 10.000.000 ns; diviso 100 ns fa 100.000. Quindi circa 100.000 secondi: più di 27 ore. Ecco perché il file di paging su un disco rigido rende il PC inutilizzabile.
::: fine

## Esercizi autonomi

::: esercizio ram | Diagnosi dal Task Manager
Gestione attività, scheda Prestazioni: CPU 15%, memoria 7,6 GB su 8 GB (95%), disco 100% costante. Qual è il collo di bottiglia e cosa proponi, in ordine di costo?
::: soluzione
La memoria: è quasi piena e il disco lavora di continuo per il file di paging. In ordine di costo: chiudere i programmi in avvio automatico che non servono, controllare se c'è un processo che usa memoria in modo anomalo, aggiungere RAM (con un secondo modulo uguale anche per il dual channel), e passare a un SSD se il disco è meccanico.
::: fine

::: esercizio m2 | Lo slot M.2
Un cliente compra un SSD NVMe per il suo portatile, che ha uno slot M.2, ma il disco non viene riconosciuto. Qual è la causa più probabile?
::: soluzione
Lo slot M.2 del portatile supporta solo SSD SATA, non NVMe. M.2 indica solo la forma e il connettore. Prima dell'acquisto va controllato nel manuale quali protocolli supporta lo slot.
::: fine

::: esercizio von-neumann | Dati e istruzioni
Spiega in quattro righe perché il fatto che dati e istruzioni stiano nella stessa memoria rende possibili certi attacchi, e qual è la difesa principale.
::: soluzione
In memoria non c'è una differenza fisica tra un dato e un'istruzione: sono byte. Se un programma copia dati forniti dall'esterno senza controllarne la lunghezza, un attaccante può sovrascrivere zone vicine e far saltare l'esecuzione sui propri byte, trasformando dati in istruzioni. La difesa principale è marcare la memoria dei dati come non eseguibile (DEP/NX), insieme a controlli sulla lunghezza dei dati e ad altre protezioni del sistema operativo.
::: fine

## Laboratorio

Obiettivo: fare la «carta d'identità» completa del tuo PC e della VM, e osservare la memoria sotto sforzo. Tempo: 180 minuti, in due sessioni.

**Parte 1 — la carta d'identità del PC (60 minuti).** Compila negli appunti una tabella con: modello di CPU, core, thread, frequenza base, cache L3, virtualizzazione attiva; RAM totale, velocità, numero di moduli e slot usati; dischi con tipo, collegamento, capacità, spazio libero e stato di salute; scheda video; versione di Windows.

Dove trovare i dati:

1. Gestione attività → **Prestazioni**: CPU (core, processori logici, cache, virtualizzazione), Memoria (velocità, slot usati, fattore di forma), Disco (tipo).
2. Win+R → `msinfo32`: modello del PC, versione del firmware, modalità di avvio.
3. PowerShell: i tre comandi degli esempi pratici.
4. Per il dettaglio della salute dei dischi, PowerShell **come amministratore**:

```powershell
Get-PhysicalDisk | Get-StorageReliabilityCounter | Select-Object Temperature, Wear, ReadErrorsTotal, PowerOnHours
```

Alcuni dischi non forniscono tutti i valori: un campo vuoto non è un guasto.

**Parte 2 — la VM a confronto (30 minuti).** Nella VM Ubuntu esegui `lscpu`, `free -h`, `lsblk` e `df -h`. Confronta con la tabella del PC: la VM vede solo le risorse che le hai assegnato in VirtualBox (Lezione 1). Il disco virtuale compare come un disco vero.

**Parte 3 — la memoria sotto sforzo (60 minuti).**

5. Apri Gestione attività sulla scheda Prestazioni → Memoria e annota il valore *In uso*.
6. Avvia la VM, poi apri nel browser dell'host 20–30 schede con siti pesanti (video, mappe). Osserva come cambiano *In uso* e *Di cui è stato eseguito il commit* (la memoria promessa ai programmi, comprensiva del file di paging).
7. Nella VM esegui `free -h` mentre apri programmi: compare uso della swap?
8. Chiudi tutto e annota quanto tempo serve perché la memoria torni ai valori iniziali.

**Parte 4 — la tua scelta (30 minuti).** Immagina di avere 600 euro per un PC da laboratorio (VM, Packet Tracer, Python). Senza comprare niente, scrivi quali caratteristiche minime cercheresti (core, RAM, tipo di disco) e perché, usando quello che hai imparato. Annota anche cosa miglioreresti del tuo PC attuale, in ordine di priorità.

::: esercizio lab-pc | Cosa dovresti aver trovato
Confronta le tue conclusioni con questi criteri.
::: soluzione
Per un PC da laboratorio contano soprattutto: almeno 16 GB di RAM (le VM la consumano), un SSD NVMe da almeno 500 GB (le VM scrivono molto sul disco), un processore con almeno 6 core e virtualizzazione supportata. La scheda video conta poco per questo uso. Se il tuo PC attuale ha 8 GB e un disco SATA, il primo miglioramento con il miglior rapporto costo/beneficio è quasi sempre la RAM, poi il disco.
::: fine

## Verifica finale

::: quiz l14

## Collegamenti

- Argomenti: [Come funziona un computer](#/topic/A01), [Von Neumann](#/topic/A02), [CPU](#/topic/A03), [RAM e memoria virtuale](#/topic/A04), [SSD, HDD e file system](#/topic/A07).
- Il [test di posizionamento sull'hardware](#/quiz/posizionamento-hardware) ti dice cosa sai già degli altri componenti.
- Collegate: [la VM della Lezione 1](#/lesson/l01), [Windows e il file system](#/lesson/l13).
