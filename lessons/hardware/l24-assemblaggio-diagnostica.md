---
id: l24
order: 24
title: Assemblaggio, diagnostica hardware e prestazioni
category: A
topics: A12, A13, A14
level: 1
minutes: 210
objectives: Montare un PC nell'ordine giusto e in sicurezza | Riconoscere i segnali del POST: codici sonori e LED di diagnosi | Isolare un guasto con la configurazione minima e la sostituzione incrociata | Usare gli strumenti di test di memoria, disco e temperature | Leggere Monitoraggio affidabilità e gli eventi hardware | Misurare le prestazioni prima e dopo un intervento
---

Questa è la lezione più «da banco di lavoro». Montare un PC non è difficile; farlo partire **al primo colpo** e saper capire **perché non parte** quando non parte è ciò che distingue un tecnico. Il metodo è lo stesso che usi sui quadri elettrici: isolare, sostituire, misurare.

## Perché ti serve

Nel lavoro da tecnico IT capita di sostituire dischi e RAM, preparare postazioni, diagnosticare PC che si bloccano o non si accendono. Al colloquio la domanda classica è: «Un PC non si accende. Cosa fai?». E il progetto P01 del tuo portfolio è proprio un assemblaggio documentato.

## Spiegazione da zero

Un PC si monta in un ordine preciso, pensato per lavorare comodi e non danneggiare niente: prima i componenti che vanno sulla scheda madre fuori dal case, poi la scheda madre nel case, poi alimentazione, dischi e scheda video, infine i cavi.

La **diagnostica** è il metodo per trovare il componente guasto quando qualcosa non va. Il principio è quello che conosci: **ridurre il sistema al minimo indispensabile**, verificare che funzioni, poi aggiungere un pezzo alla volta. E quando hai un sospetto, **sostituire con un pezzo sicuramente funzionante** (sostituzione incrociata).

## Concetti fondamentali

### Sicurezza prima di tutto

- PC **scollegato** dalla presa; premi il pulsante di accensione qualche secondo per scaricare l'energia residua.
- **Elettricità statica**: usa un braccialetto antistatico collegato al telaio, oppure tocca spesso una parte metallica non verniciata del case. Lavora su un tavolo, non sul tappeto.
- Prendi i componenti dai **bordi**, senza toccare contatti e chip.
- Mai forzare: CPU, RAM e connettori entrano solo nel verso giusto.

### L'ordine di montaggio

1. **Processore** nel socket: allinea il triangolino dorato con il segno sul socket, appoggialo senza premere, chiudi la leva.
2. **Pasta termica e dissipatore**: molti dissipatori hanno la pasta già applicata; altrimenti ne basta una goccia grande come un pisello al centro. Collega la ventola del dissipatore al connettore *CPU_FAN*.
3. **RAM**: con due moduli usa gli slot indicati dal manuale per il dual channel (spesso il secondo e il quarto). Premi fino al «clic» dei fermi.
4. **SSD M.2** nello slot, con la sua vite o il fermo.
5. **Distanziali** nel case (devono corrispondere ai fori della scheda madre), poi la **mascherina** posteriore e la **scheda madre**.
6. **Alimentatore**, poi i cavi: **24 pin** della scheda madre e **8 pin** della CPU.
7. **Scheda video** nello slot PCIe x16, con i suoi cavi di alimentazione.
8. **Pannello frontale**, USB e audio frontali, ventole del case.
9. **Primo avvio** con il minimo: senza dischi secondari né periferiche inutili. Entra nel firmware, controlla che vengano riconosciuti CPU, RAM e disco, e le temperature.

### Il POST e i suoi segnali

All'accensione il firmware esegue il **POST**. Se qualcosa non va, lo comunica:

- **codici sonori** (*beep*) da un piccolo altoparlante, se presente: il loro significato cambia da produttore a produttore e si legge nel manuale;
- **LED di diagnosi** sulla scheda madre (spesso quattro: CPU, DRAM, VGA, BOOT): resta acceso quello della fase che fallisce;
- su alcune schede, un **display a due cifre** con un codice da cercare nel manuale.

| LED acceso | Problema in genere legato a |
| --- | --- |
| CPU | processore, alimentazione 8 pin, firmware non compatibile |
| DRAM | RAM non inserita bene, slot sbagliati, modulo guasto |
| VGA | scheda video, cavi di alimentazione, monitor collegato all'uscita sbagliata |
| BOOT | nessun disco avviabile trovato |

### Il metodo della diagnosi

1. **Raccogli i sintomi**: cosa succede esattamente, da quando, dopo quale cambiamento. Si accende? Le ventole girano? Compare qualcosa a video?
2. **Comincia dal semplice**: presa, cavo, interruttore dell'alimentatore, monitor acceso e sull'ingresso giusto.
3. **Configurazione minima**: scheda madre, CPU con dissipatore, un solo modulo di RAM, alimentatore. Niente dischi, niente schede aggiuntive (se il processore ha la grafica integrata, anche senza scheda video).
4. **Aggiungi un componente alla volta** fino a quando il problema ricompare: l'ultimo aggiunto è il sospettato.
5. **Sostituzione incrociata**: prova il sospettato su un PC funzionante, o metti un pezzo funzionante al suo posto.
6. **Una modifica alla volta**, e **annota** tutto.

### Gli strumenti di test

| Cosa | Strumento |
| --- | --- |
| RAM | **Diagnostica memoria Windows** (`mdsched.exe`, riavvia e testa); MemTest86, da chiavetta, per test più lunghi |
| Disco | dati SMART (Lezione 14), `chkdsk` per il file system |
| Temperature e sensori | il firmware; programmi di monitoraggio dei sensori |
| Stabilità nel tempo | **Monitoraggio affidabilità**: Win+R → `perfmon /rel` |
| Errori hardware | Visualizzatore eventi, registro Sistema: eventi *WHEA-Logger* (errori segnalati dall'hardware) e *Kernel-Power* 41 |

**Monitoraggio affidabilità** è uno strumento sottovalutato: un grafico giorno per giorno con arresti anomali, errori delle applicazioni, aggiornamenti e driver installati. Spesso mostra a colpo d'occhio che i problemi sono iniziati il giorno di un certo aggiornamento.

### Misurare le prestazioni

Prima di dire «ora va più veloce», **misura**. Il metodo:

1. scegli cosa misurare (tempo di avvio, apertura di un programma, copia di un file grande, un'operazione del gestionale);
2. misura **prima** dell'intervento, più volte, nelle stesse condizioni;
3. intervieni (più RAM, SSD, rimozione di programmi all'avvio);
4. misura **dopo**, allo stesso modo, e confronta.

Strumenti: **Gestione attività** e **Monitoraggio risorse** (`resmon`), che mostra quali processi usano disco e rete; il tempo di avvio è registrato in *Registri applicazioni e servizi* → *Microsoft* → *Windows* → *Diagnostics-Performance* → *Operativo*, evento **100**. Per cronometrare un comando in PowerShell: `Measure-Command { ... }`.

## Esempi pratici

Cronometrare la copia di un file grande, prima e dopo un intervento:

```powershell
Measure-Command { Copy-Item "$HOME\Downloads\file-grande.iso" "$HOME\Desktop\copia.iso" }
Remove-Item "$HOME\Desktop\copia.iso"
```

La riga *TotalSeconds* è il tempo impiegato. Ripeti tre volte e usa la media: la prima copia può essere più lenta o più veloce per effetto della cache.

## Nella vita reale

::: vitareale
Un PC si blocca con schermata blu due o tre volte a settimana, sempre in momenti diversi. Il tecnico apre Monitoraggio affidabilità: i blocchi sono iniziati il giorno in cui è stato aggiunto un secondo modulo di RAM. La diagnostica della memoria trova errori; togliendo il modulo nuovo i blocchi spariscono. Il modulo era di un tipo diverso da quello già montato. Tempo totale: mezz'ora, invece di giorni a reinstallare Windows.
:::

## Schema riassuntivo

- Sicurezza: scollegare, scaricare, antistatico, prendere dai bordi, mai forzare.
- Ordine: CPU, dissipatore, RAM, M.2, scheda madre nel case, alimentatore e cavi, scheda video, pannello frontale, primo avvio minimo.
- POST: codici sonori, LED CPU/DRAM/VGA/BOOT, codici a due cifre. Il manuale li spiega.
- Diagnosi: sintomi, cose semplici, configurazione minima, un pezzo alla volta, sostituzione incrociata, annotare.
- Strumenti: `mdsched`, SMART, `chkdsk`, `perfmon /rel`, eventi WHEA-Logger e Kernel-Power 41.
- Prestazioni: misurare prima e dopo, nelle stesse condizioni, più volte.

## Esercizi guidati

::: esercizio non-si-accende | Il PC non si accende
Premi il pulsante e non succede niente: nessuna ventola, nessuna luce. Elenca in ordine le prime cinque verifiche.
::: soluzione
1. Presa e ciabatta funzionanti (prova con un altro apparecchio). 2. Cavo di alimentazione e interruttore posteriore dell'alimentatore acceso. 3. Collegamento del pulsante di accensione al pannello frontale della scheda madre (si può provare a cortocircuitare per un attimo i due pin *Power SW* con un cacciavite, secondo il manuale). 4. Connettori 24 pin e 8 pin ben inseriti. 5. L'alimentatore stesso: provarne uno funzionante (sostituzione incrociata). Nessuna luce e nessuna ventola indicano quasi sempre un problema di alimentazione, non di RAM o disco.
::: fine

::: esercizio led | Il LED DRAM
Dopo aver aggiunto RAM, il PC si accende ma resta il LED DRAM acceso e non compare niente a video. Cosa fai?
::: soluzione
Scolleghi e riapri: controlli che i moduli siano inseriti fino in fondo e negli slot indicati dal manuale. Poi provi con un solo modulo alla volta, nello slot consigliato per un modulo singolo: se un modulo funziona da solo e l'altro no, il secondo è guasto o incompatibile. Controlli anche nel sito del produttore che quella RAM sia supportata e che il firmware sia aggiornato.
::: fine

::: esercizio misura | Prima e dopo
Un utente dice che dopo la sostituzione del disco con un SSD «il PC non è più veloce». Come lo verifichi in modo oggettivo?
::: soluzione
Con dati misurati: tempo di avvio (evento 100 del registro Diagnostics-Performance, confrontando le date prima e dopo il cambio), tempo di apertura dei programmi che usa, copia di un file grande con `Measure-Command`. Se i numeri sono migliorati ma l'utente percepisce lentezza, si guarda dove: magari il collo di bottiglia ora è la RAM (Lezione 14) o un programma all'avvio.
::: fine

## Esercizi autonomi

::: esercizio schermate-blu | Schermate blu casuali
Un PC va in schermata blu in momenti diversi, anche con programmi diversi, da circa due settimane. Descrivi come procedi con il metodo e gli strumenti di questa lezione.
::: soluzione
Raccogli i sintomi (codice di arresto mostrato, frequenza, cosa è cambiato due settimane fa). Apri **Monitoraggio affidabilità** e guarda cosa è successo all'inizio: aggiornamenti, driver, nuovi programmi. Controlli gli eventi **WHEA-Logger** e **Kernel-Power** nel registro Sistema. Esegui la **diagnostica della memoria** e controlli i dati **SMART** del disco e le **temperature**. Errori casuali senza un software comune fanno pensare all'hardware (RAM, alimentazione, surriscaldamento); errori sempre con lo stesso driver o programma puntano al software.
::: fine

::: esercizio surriscaldamento | Si spegne d'estate
Un PC di un magazzino si spegne da solo nei pomeriggi d'estate, sotto carico. Cosa sospetti e come lo verifichi?
::: soluzione
Surriscaldamento: polvere nel dissipatore e nelle ventole, pasta termica secca, ventola ferma, ambiente caldo. Verifica: temperature nel firmware o con un programma di monitoraggio, sotto carico; ispezione visiva a PC spento. Soluzione: pulizia con aria compressa (tenendo ferme le ventole), sostituzione della pasta termica o della ventola guasta, posizione del PC lontano da fonti di calore e con aria libera intorno.
::: fine

## Laboratorio

Obiettivo: mettere in pratica metodo e strumenti, sul tuo PC e, se ne hai uno, su un vecchio PC da smontare. Tempo: 150 minuti in due sessioni.

**Parte 1 — gli strumenti sul tuo PC (60 minuti).**

1. Apri **Monitoraggio affidabilità** (`perfmon /rel`). Scorri le ultime settimane: ci sono eventi critici? Clicca su un giorno e leggi i dettagli.
2. Nel Visualizzatore eventi, registro **Sistema**, filtra per origine *WHEA-Logger* e per l'ID 41: ci sono eventi?
3. Trova i tuoi tempi di avvio: Visualizzatore eventi → *Registri applicazioni e servizi* → *Microsoft* → *Windows* → *Diagnostics-Performance* → *Operativo*, eventi con ID 100. Annota la durata degli ultimi avvii (campo *BootTime*, in millisecondi).
4. Avvia la **Diagnostica memoria Windows** (`mdsched.exe`) scegliendo di riavviare subito: il test dura alcuni minuti. Al riavvio il risultato compare in una notifica, o nel registro Sistema con origine *MemoryDiagnostics-Results*.
5. Misura con `Measure-Command` la copia di un file grande (almeno 1 GB): tre volte, poi la media.

**Parte 2 — il progetto P01 (90 minuti, facoltativo ma consigliato).** Se hai accesso a un vecchio PC fisso (anche guasto: parenti, amici, mercatini), smontalo e rimontalo seguendo l'ordine della lezione. Fotografa ogni passaggio, annota i componenti (modello, capacità, connettori) e documenta il primo avvio e le prove. Se non ce l'hai ora, la parte resta pianificata con il progetto P01 nel calendario.

::: esercizio lab-hw | Le domande del laboratorio
Rispondi: il tuo PC ha eventi critici in Monitoraggio affidabilità nelle ultime settimane? Quanto dura in media l'avvio? La diagnostica della memoria ha trovato errori?
::: soluzione
Non c'è una risposta unica. Conta che tu sappia **dove** trovare ogni informazione e come interpretarla: alcuni arresti anomali di applicazioni sono normali, mentre arresti di Windows ripetuti, eventi WHEA o errori di memoria vanno sempre approfonditi. Tieni questi dati nella «carta d'identità» del PC: sono il tuo termine di confronto per il futuro.
::: fine

## Verifica finale

::: quiz l24

## Collegamenti

- Argomenti: [Assemblaggio PC](#/topic/A12), [Diagnostica hardware](#/topic/A13), [Benchmark e troubleshooting](#/topic/A14).
- Prima: [dentro il computer](#/lesson/l14), [scheda madre e alimentatore](#/lesson/l22), [driver](#/lesson/l23).
- Progetto collegato: [P01 · Assemblaggio e diagnostica di un PC, documentati](#/project/P01).
