---
id: l73
order: 73
title: GPU, raffreddamento e compatibilità dei componenti
category: A
topics: A08, A10, A15
level: 1
minutes: 90
objectives: Distinguere scheda video integrata e dedicata | Spiegare perché le GPU servono anche all'intelligenza artificiale | Riconoscere il throttling termico e le sue cause | Controllare temperature e ventole con gli strumenti giusti | Verificare la compatibilità dei componenti prima di un acquisto | Evitare gli errori più comuni negli aggiornamenti
---

Nelle Lezioni 14, 22 e 24 hai smontato, riconosciuto e diagnosticato i componenti di un PC. Restano tre temi che in helpdesk e nei preventivi tornano spesso: la **scheda video**, che oggi non serve solo ai giochi ma anche all'intelligenza artificiale; il **calore**, causa silenziosa di lentezze e blocchi; la **compatibilità**, cioè come non comprare il pezzo sbagliato.

## Perché ti serve

«Il portatile rallenta dopo dieci minuti», «posso aggiungere RAM?», «che PC compriamo per il collega che usa programmi di AI?»: sono domande da tecnico, a cui si risponde con metodo e non a sensazione. E un ordine sbagliato (una CPU che non entra nella scheda madre, una RAM del tipo sbagliato) costa tempo, soldi e credibilità.

## Spiegazione da zero

La **GPU** (*Graphics Processing Unit*) è un processore specializzato in calcoli **paralleli**: invece di pochi core molto versatili come la CPU, ha migliaia di unità semplici che eseguono la stessa operazione su tanti dati insieme. È perfetta per disegnare milioni di pixel e, come si è scoperto, per le moltiplicazioni di matrici su cui si basano le reti neurali.

Ogni componente che lavora **scalda**: l'energia elettrica consumata diventa calore, che va portato fuori dal case. Quando non ci si riesce, il componente si protegge rallentando.

## Concetti fondamentali

### Integrata o dedicata

| | GPU integrata | GPU dedicata |
| --- | --- | --- |
| Dove sta | dentro il processore | su una scheda a parte (o un chip separato nei portatili) |
| Memoria | usa una parte della RAM di sistema | ha la sua **VRAM**, veloce |
| Consumo e calore | bassi | da alti a molto alti |
| Adatta a | ufficio, video, uso quotidiano | giochi, grafica 3D, montaggio video, AI |

Per l'intelligenza artificiale conta soprattutto la **VRAM**: un modello deve stare nella memoria della GPU per funzionare bene, e più grande è il modello, più memoria serve. Gran parte del software di AI è sviluppato per le GPU NVIDIA, tramite la piattaforma **CUDA**; AMD offre un'alternativa (**ROCm**), con un supporto più limitato. Nei portatili con due GPU, Windows sceglie quale usare per ogni programma (*Impostazioni* → *Sistema* → *Schermo* → *Grafica*). E i **driver** della GPU si installano dal sito del produttore o da Windows Update (Lezione 23), mai da siti di terze parti.

### Il calore e il throttling

Ogni processore ha una temperatura massima di funzionamento. Avvicinandosi, riduce frequenza e consumo per non danneggiarsi: è il **throttling termico**. Il sintomo tipico: il PC va bene all'accensione e rallenta dopo qualche minuto di lavoro pesante, oppure le ventole sono sempre al massimo.

Le cause più comuni, in ordine di frequenza:

1. **polvere** su dissipatori, filtri e ventole (nei portatili, nelle griglie);
2. **pasta termica** secca dopo anni, tra processore e dissipatore;
3. **flusso d'aria** sbagliato: case pieno di cavi, ventole che soffiano tutte nello stesso verso, portatile usato sul letto o sul divano che chiude le prese d'aria;
4. ventola rotta o rumorosa;
5. ambiente troppo caldo (un armadio rack senza ventilazione).

Un flusso d'aria ordinato: aria fresca che **entra** davanti e in basso, aria calda che **esce** dietro e in alto. La pulizia si fa a PC spento e scollegato, con aria compressa a brevi getti, tenendo ferme le ventole perché non girino a vuoto. Sostituire la pasta termica richiede di smontare il dissipatore: si fa con calma, pulendo bene la vecchia pasta e usandone poca.

### Misurare

| Strumento | Cosa mostra |
| --- | --- |
| Gestione attività di Windows → *Prestazioni* | uso di CPU e GPU; per molte GPU dedicate anche la temperatura |
| **HWiNFO** (gratuito) | temperature, frequenze, ventole, tensioni di tutti i sensori, con minimo e massimo |
| `sensors` su Linux (pacchetto `lm-sensors`) | temperature e ventole |
| `nvidia-smi` (con i driver NVIDIA) | uso, memoria, temperatura e consumo delle GPU NVIDIA |

Il metodo: misura a riposo, poi sotto il carico che causa il problema, e guarda se la **frequenza** cala quando la temperatura sale. HWiNFO segnala esplicitamente il throttling termico tra i suoi indicatori.

### Compatibilità: le domande da farsi prima di comprare

| Componente | Cosa verificare |
| --- | --- |
| CPU e scheda madre | stesso **socket**; il **chipset** supporta quella CPU; la versione del **BIOS/UEFI** la riconosce (a volte serve un aggiornamento prima di montarla) |
| RAM | tipo (**DDR4 e DDR5 non sono intercambiabili**, hanno tacche diverse), formato (DIMM per desktop, SO-DIMM per portatili), quantità massima e numero di slot |
| Scheda video | **lunghezza** e spessore nel case, potenza dell'alimentatore, **connettori** di alimentazione richiesti |
| Alimentatore | potenza con margine, connettori necessari, qualità (certificazione di efficienza, marca affidabile) |
| Case | formato della scheda madre (ATX, micro-ATX, mini-ITX), altezza massima del dissipatore, spazio per le ventole |
| Dischi M.2 | tipo supportato dallo slot (**NVMe** o SATA); su alcune schede, usare uno slot M.2 disattiva qualche porta SATA |
| Sistema operativo | requisiti (per Windows 11, per esempio, TPM 2.0 e processore supportato) |

La fonte affidabile è sempre il **sito del produttore della scheda madre**: l'elenco delle CPU supportate con la versione minima del BIOS, e l'elenco delle memorie provate (QVL). Siti come PCPartPicker aiutano a scartare gli errori più evidenti, ma non sostituiscono la verifica sui documenti ufficiali.

## Esempi pratici

La scheda di un aggiornamento ben preparata, per un PC dell'ufficio:

```text
PC:            PC-014, scheda madre (modello) con BIOS versione X
Richiesta:     da 8 a 16 GB di RAM
Situazione:    2 slot, 1 occupato da 8 GB DDR4 3200 MHz SO-DIMM? No: DIMM (desktop)
Scheda madre:  max 64 GB, DDR4, 2 slot (dal manuale del produttore)
Scelta:        1 modulo 8 GB DDR4 DIMM, stessa frequenza e tensione del presente,
               meglio se dello stesso modello (dual channel)
Verifiche:     CPU-Z o HWiNFO prima (modello e frequenza RAM), memtest dopo
               (Lezione 24), 16 GB visti in Gestione attività
```

Ogni riga si ricava da un documento o da una misura, non dalla memoria. Anche il «SO-DIMM? No: DIMM» è un controllo reale: un ordine con il formato sbagliato è uno degli errori più comuni.

## Nella vita reale

::: vitareale
Un architetto si lamenta che il suo portatile «potente» diventa lentissimo durante i rendering. Il tecnico avvia HWiNFO: dopo tre minuti la CPU tocca la temperatura massima e la frequenza scende di oltre metà, con il throttling termico segnalato. Dentro, le griglie del dissipatore sono intasate di polvere, e il portatile lavora sempre appoggiato su un cuscino in studio. Pulizia, pasta termica nuova e una base rialzata con ventola: il rendering successivo dura meno della metà. Nessun componente da comprare, solo una diagnosi fatta misurando.
:::

## Schema riassuntivo

- GPU: calcolo parallelo; integrata (RAM condivisa, poco consumo) o dedicata (VRAM, potenza).
- AI: conta la VRAM; ecosistema soprattutto NVIDIA CUDA, alternativa AMD ROCm; driver dai produttori.
- Throttling: il processore rallenta per non surriscaldarsi. Cause: polvere, pasta termica secca, flusso d'aria, ventole, ambiente.
- Flusso d'aria: dentro davanti e in basso, fuori dietro e in alto. Pulizia a PC spento, ventole ferme.
- Misure: Gestione attività, HWiNFO, `sensors`, `nvidia-smi`; confronta temperatura e frequenza sotto carico.
- Compatibilità: socket, chipset e BIOS; DDR4 e DDR5 non intercambiabili; DIMM e SO-DIMM; dimensioni e alimentazione della GPU; formato del case; NVMe o SATA; requisiti del sistema operativo. Fonte: il produttore della scheda madre.

## Esercizi guidati

::: esercizio ram | DDR4 o DDR5?
Un collega vuole spostare due moduli DDR4 da un PC vecchio in uno nuovo con scheda madre DDR5. Si può?
::: soluzione
No: DDR4 e DDR5 hanno tensioni, segnali e tacche diverse, e fisicamente non entrano negli slot dell'altra generazione. Il PC nuovo richiede moduli DDR5 del formato giusto (DIMM per desktop).
::: fine

::: esercizio throttling | Lento dopo dieci minuti
Un PC desktop va bene all'avvio ma rallenta molto dopo dieci minuti di lavoro pesante. Quali misure fai, e cosa ti aspetti di vedere se è un problema termico?
::: soluzione
Con HWiNFO (o Gestione attività) registri temperature e frequenze di CPU e GPU a riposo e durante il lavoro. Se è termico, vedi la temperatura salire fino al limite e, nello stesso momento, la frequenza calare (con l'indicatore di throttling attivo). Poi apri il case: polvere, ventole ferme, dissipatore mal montato o pasta secca.
::: fine

::: esercizio bios | La CPU nuova che non parte
Una CPU nuova, dello stesso socket della scheda madre, non fa avviare il PC. Il manuale dice che la scheda la supporta. Cosa controlli?
::: soluzione
La **versione minima del BIOS** indicata nell'elenco delle CPU supportate sul sito del produttore: spesso le CPU più recenti richiedono un aggiornamento del BIOS che va fatto **prima**, con la vecchia CPU montata o, se la scheda lo prevede, con la funzione di aggiornamento senza CPU. Si verifica anche il montaggio (Lezione 24).
::: fine

## Esercizi autonomi

::: esercizio ai | Il PC per l'AI
Un collega chiede un PC per provare in locale modelli di intelligenza artificiale. Quali caratteristiche consideri e quali domande gli fai?
::: soluzione
Domande: quali programmi e quali modelli, che dimensione hanno, servono davvero in locale o si possono usare servizi in cloud (Lezione 52 e Lezione 77)? Caratteristiche: GPU dedicata con molta **VRAM** (il fattore che limita di più la dimensione dei modelli), supportata dal software scelto (spesso NVIDIA con CUDA); RAM di sistema abbondante; SSD NVMe capiente; alimentatore e raffreddamento adeguati al consumo della GPU. I prezzi e i modelli si verificano al momento dell'acquisto, con fonti e data.
::: fine

::: esercizio checklist | La checklist di acquisto
Scrivi la checklist che useresti prima di ordinare una nuova scheda video per un PC esistente.
::: soluzione
1. Slot PCIe libero e adatto. 2. Lunghezza, altezza e spessore della scheda rispetto allo spazio nel case (dal manuale del case e dalla scheda tecnica della GPU). 3. Potenza dell'alimentatore rispetto a quella consigliata dal produttore della GPU, con margine. 4. Connettori di alimentazione richiesti e presenti sull'alimentatore. 5. Uscite video compatibili con i monitor. 6. Flusso d'aria del case. 7. Driver disponibili per il sistema operativo in uso.
::: fine

## Laboratorio

Obiettivo: l'inventario termico e di compatibilità del tuo PC. Tempo: 60 minuti.

1. Installa **HWiNFO** dal sito ufficiale e avvialo in modalità *Sensori*. Annota a riposo: temperature di CPU, GPU e dischi, velocità delle ventole.
2. Avvia per dieci minuti un lavoro pesante che usi normalmente (una compilazione, un video da esportare, un gioco). Annota i valori massimi e controlla se compare il throttling termico.
3. Dalla finestra *Riepilogo* (*Summary*) di HWiNFO ricava: modello della scheda madre e versione del BIOS, tipo e frequenza della RAM, slot occupati e liberi, modello della GPU e VRAM.
4. Sul sito del produttore della scheda madre trova: la quantità massima di RAM, l'elenco delle CPU supportate e l'ultima versione del BIOS. Il tuo BIOS è aggiornato? (Non aggiornarlo ora: l'aggiornamento del BIOS si fa solo quando serve, seguendo le istruzioni del produttore e con l'alimentazione garantita.)
5. Scrivi la scheda di un **aggiornamento ipotetico** del tuo PC (RAM o disco) con lo schema degli esempi pratici.
6. Se il PC ha qualche anno e temperature alte, programma una pulizia: a PC spento e scollegato, con aria compressa e ventole bloccate.

::: esercizio lab-hw | Le domande del laboratorio
Rispondi: di quanti gradi è salita la CPU sotto carico? Il tuo PC ha ancora margine per un aggiornamento della RAM, e da quale documento lo hai ricavato?
::: soluzione
La risposta dipende dal tuo PC: conta il metodo. Un aumento di qualche decina di gradi sotto carico è normale; un PC che arriva subito al limite e riduce la frequenza ha un problema di raffreddamento. Il margine sulla RAM si ricava dal **manuale o dalla pagina delle specifiche** della scheda madre (quantità massima, tipo, slot), confrontato con quanto è già montato secondo HWiNFO.
::: fine

## Verifica finale

::: quiz l73

## Collegamenti

- Argomenti: [GPU e accelerazione hardware](#/topic/A08), [Temperature e raffreddamento](#/topic/A10), [Compatibilità dei componenti](#/topic/A15).
- Prima: [dentro il computer](#/lesson/l14), [scheda madre, UEFI e alimentatore](#/lesson/l22), [driver](#/lesson/l23), [assemblaggio e diagnostica](#/lesson/l24).
- Dopo: [la matematica che serve in informatica](#/lesson/l74).
