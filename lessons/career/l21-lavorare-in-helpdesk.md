---
id: l21
order: 21
title: Lavorare in helpdesk: ticket, priorità e comunicazione
category: L
topics: L02
level: 1
minutes: 150
objectives: Seguire un ticket dall'apertura alla chiusura | Distinguere incidente, richiesta di servizio e problema | Calcolare la priorità da impatto e urgenza | Spiegare cosa sono gli SLA e l'escalation | Verificare l'identità di chi chiede un reset della password | Comunicare con utenti tecnici e non tecnici, anche arrabbiati | Scrivere un articolo per la knowledge base
---

L'helpdesk è la porta d'ingresso più probabile per il tuo primo lavoro in IT. Non è solo «risolvere problemi»: è risolverli **nell'ordine giusto**, **lasciando traccia** e **trattando bene le persone**. Oggi impari come funziona davvero un servizio di supporto e come ci si muove dentro.

## Perché ti serve

Ai colloqui per helpdesk chiedono quasi sempre: «Come gestisci due chiamate urgenti insieme?», «Cosa fai se non sai risolvere un problema?», «Come tratti un utente arrabbiato?». Chi conosce priorità, SLA ed escalation risponde con sicurezza. E nel lavoro vero, un tecnico che documenta bene diventa presto quello a cui si affidano i casi difficili.

## Spiegazione da zero

Ogni richiesta di aiuto diventa un **ticket**: una scheda con chi ha chiesto, cosa, quando, con quale priorità, chi se ne occupa e cosa è stato fatto. Il ticket serve a non perdere niente, a lavorare nell'ordine giusto e a ricordare come si è risolto un problema la volta precedente.

Molte aziende organizzano il supporto secondo **ITIL**, una raccolta di buone pratiche per i servizi IT. Non serve impararla tutta per lavorare in helpdesk, ma il suo vocabolario si usa ovunque: incidente, richiesta, problema, cambiamento, SLA.

## Concetti fondamentali

### Che tipo di richiesta è?

| Tipo | Definizione | Esempio |
| --- | --- | --- |
| **Incidente** | qualcosa che funzionava e ora non funziona | «Outlook non si apre» |
| **Richiesta di servizio** | qualcosa di previsto che l'utente chiede | «Mi serve l'accesso alla cartella Acquisti» |
| **Problema** | la causa sconosciuta di uno o più incidenti ripetuti | la VPN cade ogni giorno alle 11 per tutti |
| **Cambiamento** | una modifica pianificata ai sistemi | aggiornare il firewall sabato notte |

Per un incidente l'obiettivo è **far ripartire** l'utente il prima possibile, anche con un rimedio provvisorio. Per un problema l'obiettivo è **trovare la causa** perché non si ripeta.

### La priorità: impatto per urgenza

La priorità non dipende da chi urla di più, ma da due domande:

- **impatto**: quante persone o quanta attività sono bloccate?
- **urgenza**: quanto in fretta il danno cresce?

| | Urgenza alta | Urgenza media | Urgenza bassa |
| --- | --- | --- | --- |
| **Impatto alto** (tutta l'azienda, un servizio critico) | P1 critica | P2 alta | P3 media |
| **Impatto medio** (un reparto) | P2 alta | P3 media | P4 bassa |
| **Impatto basso** (una persona, con alternative) | P3 media | P4 bassa | P4 bassa |

Il PC del direttore che non stampa ha impatto basso se può stampare su un'altra stampante; il server della posta fermo per tutti è una P1, anche se lo segnala lo stagista.

### Il ciclo di vita di un ticket

1. **Apertura**: dal portale, da un'e-mail, da una telefonata. Annota subito i dati di contatto.
2. **Classificazione**: tipo, categoria (stampa, posta, rete…), priorità.
3. **Diagnosi**: le domande giuste e le prove in ordine, con il metodo delle Lezioni 6 e 16.
4. **Risoluzione** o **escalation**.
5. **Conferma**: chiedi all'utente se funziona davvero. Non chiudere il ticket «sulla fiducia».
6. **Chiusura**: con la descrizione di causa e soluzione, comprensibile a un collega.

### SLA ed escalation

Uno **SLA** (*Service Level Agreement*) è un impegno sui tempi, per esempio: «per le P1, presa in carico entro 15 minuti e soluzione o rimedio entro 4 ore». Ogni azienda ha i propri valori. Rispettarli significa anche **aggiornare l'utente** mentre lavori, non solo risolvere.

L'**escalation** è il passaggio del ticket a chi può risolverlo:

- **funzionale**: a un gruppo più specializzato (2° o 3° livello), quando servono competenze o permessi che non hai;
- **gerarchica**: al responsabile, quando un caso rischia di sforare gli SLA o è delicato.

Fare escalation non è una sconfitta. Lo è farla senza aver raccolto le informazioni: chi riceve il ticket deve trovare sintomo, prove fatte e risultati, così non ricomincia da zero.

### Prima di resettare una password: chi sei?

Il reset della password è la richiesta più comune, ed è anche la preferita da chi tenta l'**ingegneria sociale** (Lezione 20): un truffatore chiama fingendosi un collega in difficoltà. Prima di qualsiasi reset si **verifica l'identità** secondo la procedura aziendale: richiamare il numero interno registrato, una domanda di verifica, la conferma del responsabile, l'uso del portale di autoservizio con l'autenticazione a più fattori. Mai fidarsi solo del nome e della fretta.

### Comunicare bene

- **Ascolta fino in fondo**, poi **riformula**: «Quindi da stamattina Outlook si chiude appena lo apri, giusto?».
- Usa **domande aperte** per capire («Cosa succede quando…?») e **chiuse** per verificare («Compare un messaggio di errore?»).
- **Niente gergo** con chi non è tecnico: «riavvio il programma che gestisce le stampe» invece di «riavvio lo spooler».
- Con un utente **arrabbiato**: non prenderla sul personale, riconosci il disagio («Capisco che senza posta sei bloccato»), spiega cosa farai e quando lo aggiornerai.
- **Non promettere** tempi che non controlli. Meglio «ti aggiorno entro le 11» e farlo davvero.
- In assistenza remota, **chiedi il permesso** prima di prendere il controllo e prima di chiudere i suoi programmi.

### La knowledge base

Ogni soluzione che ritorna va scritta in un **articolo della knowledge base**: titolo con il sintomo, a chi si applica, passi numerati, come verificare, quando fare escalation. Così il prossimo collega, o un utente, risolve in due minuti.

## Esempi pratici

Una telefonata gestita bene, in breve:

```text
Utente:  Non mi funziona niente, devo mandare un'offerta entro le 12!
Tecnico: Ti aiuto subito. Sono Seba dell'assistenza. Mi dici il tuo nome
         e il numero del PC sull'etichetta?
         [apre il ticket mentre parla]
Tecnico: Cosa vedi esattamente sullo schermo quando provi?
Utente:  Outlook dice «Impossibile connettersi».
Tecnico: Il browser apre i siti? [sì] E i colleghi vicini ricevono posta? [sì]
Tecnico: Bene, il problema riguarda solo il tuo Outlook. Ti chiedo il
         permesso di collegarmi al tuo PC per qualche minuto.
         [...]
Tecnico: Fatto: ho ricreato il profilo di posta, ora ti arrivano i messaggi.
         Puoi provare a inviare l'offerta mentre resto in linea?
```

In pochi minuti il tecnico ha: identificato l'utente, aperto il ticket, stabilito l'ambito (solo lui), chiesto il permesso e verificato la soluzione insieme all'utente.

## Nella vita reale

::: vitareale
Alle 9:05 arrivano insieme tre chiamate: il commerciale non stampa un documento, l'amministratore delegato non riesce ad aprire un allegato, e il magazzino segnala che i lettori di codici a barre non registrano le spedizioni. Il tecnico esperto non segue l'ordine di arrivo né il grado di chi chiama: il magazzino fermo blocca le consegne di tutta l'azienda, quindi è la priorità più alta. Avvisa gli altri due con un tempo realistico e li richiama appena possibile.
:::

## Schema riassuntivo

- Incidente (ripristinare), richiesta (fornire), problema (trovare la causa), cambiamento (modifica pianificata).
- Priorità = impatto × urgenza, non chi chiama o chi urla.
- Ciclo: apertura, classificazione, diagnosi, risoluzione o escalation, conferma, chiusura documentata.
- SLA = impegni sui tempi, compresi gli aggiornamenti all'utente.
- Escalation funzionale o gerarchica, sempre con le prove già raccolte.
- Reset della password solo dopo aver verificato l'identità.
- Ascolta, riformula, niente gergo, non promettere tempi che non controlli.

## Esercizi guidati

::: esercizio tipo | Che tipo di richiesta?
Classifica: (a) «Ho bisogno di Visio installato»; (b) «Da stamattina la stampante del secondo piano non stampa»; (c) «Ogni lunedì il gestionale è lentissimo per tutti»; (d) «Sabato sostituiamo lo switch del magazzino».
::: soluzione
(a) Richiesta di servizio. (b) Incidente. (c) Problema: un difetto ricorrente di cui va cercata la causa (ogni lunedì sarà anche un incidente da gestire). (d) Cambiamento.
::: fine

::: esercizio priorita | Dai la priorità
Usa la tabella impatto × urgenza: (a) tutto l'ufficio vendite non accede al CRM a fine trimestre; (b) a un utente si è rotto il mouse, ce n'è uno di scorta nell'armadio; (c) il sito di e-commerce dell'azienda è irraggiungibile; (d) un utente vuole uno sfondo diverso sul PC aziendale.
::: soluzione
(a) Impatto medio-alto, urgenza alta: P2 (P1 se il CRM è vitale e il blocco riguarda gli ordini). (b) Impatto basso, urgenza bassa: P4. (c) Impatto alto, urgenza alta: P1. (d) Richiesta a priorità bassa, o non ammessa se la politica aziendale la vieta.
::: fine

::: esercizio identita | La telefonata sospetta
Un uomo chiama: «Sono Rossi della direzione, sono in aeroporto, ho dimenticato la password e tra 10 minuti ho una riunione importante. Me la resetti e me la dici per telefono?». Cosa fai?
::: soluzione
Mantieni la calma e la gentilezza, ma segui la procedura: non comunichi password per telefono a chi non hai verificato. Richiami il numero di Rossi registrato in rubrica aziendale, oppure usi il metodo di verifica previsto (portale di autoservizio con autenticazione a più fattori, conferma del responsabile). Fretta, autorità e pressione sono proprio i segnali dell'ingegneria sociale. Se non riesci a verificarlo, lo annoti nel ticket e lo segnali.
::: fine

## Esercizi autonomi

::: esercizio escalation | Un'escalation fatta bene
Non riesci a risolvere un problema di VPN e devi passare il ticket al secondo livello. Scrivi la nota di escalation.
::: soluzione
Esempio: «Utente M. Bianchi (PC VEN-07), da ieri la VPN si connette ma dopo circa 2 minuti cade, con l'errore 809. Ambito: solo questo utente, da casa; dall'ufficio funziona. Verifiche: rete di casa stabile (speedtest e ping costante), client VPN reinstallato all'ultima versione, stesso problema con l'hotspot del telefono. Ipotesi: configurazione del client o problema lato server con il suo account. Allego il registro del client. Utente disponibile dalle 9 alle 13». Chi riceve sa già cosa è stato escluso.
::: fine

::: esercizio arrabbiato | L'utente arrabbiato
Un utente ti scrive: «È la terza volta questo mese che la stampante non va, siete inutili!». Scrivi una risposta di 4–5 righe.
::: soluzione
Esempio: «Buongiorno Marco, ha ragione: tre volte in un mese sono troppe e capisco il fastidio. Oggi alle 14 passo a sistemare la stampante e le faccio sapere appena funziona. Ho aperto anche una segnalazione per capire la causa dei guasti ripetuti, così da risolverla una volta per tutte. Se nel frattempo deve stampare, può usare la stampante della sala riunioni». Riconosci il disagio, dai un tempo preciso, offri un'alternativa e tratti il problema ricorrente come un problema.
::: fine

::: esercizio kb | Il tuo primo articolo
Scrivi un articolo di knowledge base: «La stampante non stampa e i documenti restano in coda». Usa la struttura: sintomo, a chi si applica, passi, verifica, quando fare escalation.
::: soluzione
Esempio di passi: 1) controllare che la stampante sia accesa, con carta e senza errori sul pannello; 2) verificare che risponda al ping o che la sua pagina web si apra; 3) annullare i documenti bloccati nella coda; 4) riavviare il servizio Spooler di stampa (con i permessi necessari); 5) stampare una pagina di prova. Verifica: la pagina di prova esce. Escalation: se la stampante non risponde in rete, se l'errore riguarda tutti i PC o se si ripete più volte nella settimana.
::: fine

## Laboratorio

Obiettivo: simulare una mattina di helpdesk. Tempo: 90 minuti.

**Parte 1 — il tuo sistema di ticket (20 minuti).** Crea negli **Appunti** dell'app (o in un foglio di calcolo) un registro con queste colonne: numero, data e ora, utente, tipo, categoria, impatto, urgenza, priorità, descrizione, prove, soluzione, stato. È ciò che fanno sistemi di ticketing come GLPI, osTicket o ServiceNow, in versione semplice.

**Parte 2 — la mattina (50 minuti).** Ricevi questi otto messaggi, tutti alle 8:30. Per ognuno crea il ticket, decidi la priorità e l'ordine in cui li affronti, e scrivi cosa chiederesti o faresti per primo:

1. «Non riesco ad accedere al PC, dice che la password è scaduta.»
2. «Il server dei file non risponde, nessuno in amministrazione vede le cartelle.»
3. «Mi serve un secondo monitor.»
4. «Ho cliccato su un link in un'e-mail della banca e ho inserito la password.»
5. «Teams non mi fa sentire l'audio nelle riunioni.»
6. «Il nuovo collega inizia lunedì, serve un account.»
7. «Il Wi-Fi della sala riunioni è lentissimo, tra un'ora c'è un cliente.»
8. «La stampante del magazzino stampa le etichette tutte storte.»

**Parte 3 — chiusura e knowledge base (20 minuti).** Scegli due ticket e scrivi per ciascuno la chiusura completa (causa e soluzione inventate ma plausibili). Poi trasforma uno dei due in un articolo di knowledge base.

::: esercizio lab-ordine | Un ordine ragionevole
Confronta il tuo ordine con questo, e soprattutto con le motivazioni.
::: soluzione
Un ordine ragionevole: **4** (possibile compromissione di un account: ogni minuto conta, Lezione 20), **2** (un reparto intero fermo), **7** (impatto su un cliente con scadenza vicina), **1** (una persona bloccata, ma si risolve in pochi minuti dopo la verifica dell'identità), **8** (il magazzino lavora ancora, ma male), **5**, **6** (richiesta con scadenza lunedì), **3** (richiesta senza urgenza). Altri ordini possono essere giusti se motivati: conta che tu abbia ragionato su impatto e urgenza e non sull'ordine di arrivo. Per il 4 e il 2 è corretto avvisare subito anche il responsabile.
::: fine

## Verifica finale

::: quiz l21

## Collegamenti

- Argomento: [Come lavorare nell'helpdesk](#/topic/L02).
- Prima: [i ruoli d'ingresso](#/lesson/l19), [il ticket ben scritto](#/lesson/l16), [il phishing](#/lesson/l20).
- L'assistenza a distanza in sicurezza è nella [Lezione 30](#/lesson/l30).
