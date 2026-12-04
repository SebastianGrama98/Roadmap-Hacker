---
id: l36
order: 36
title: CV tecnico, portfolio e profilo GitHub
category: L
topics: L03, L05, L06
level: 1
minutes: 180
objectives: Scrivere un CV di una o due pagine per un ruolo IT junior | Valorizzare l'esperienza da elettricista con fatti e risultati | Presentare i progetti del laboratorio come prove di competenza | Scegliere e preparare tre progetti per il portfolio | Rendere il profilo GitHub una vetrina ordinata | Evitare gli errori che fanno scartare un CV in pochi secondi
---

Hai otto mesi di laboratorio, progetti e verifiche. Ora vanno **raccontati** in modo che un selezionatore li capisca in pochi secondi. Il CV, il portfolio e il profilo GitHub sono i tre documenti che parlano per te prima ancora del colloquio. Questa lezione è il cuore del progetto P08.

## Perché ti serve

Per un candidato senza esperienza IT, il CV non può puntare sugli anni di lavoro nel settore: deve puntare sulle **prove**. «Conoscenza delle reti» lo scrivono tutti; «Ho progettato e documentato due reti con router, DHCP e rotte statiche in Packet Tracer (link)» lo scrive solo chi l'ha fatto. E la tua esperienza da elettricista, raccontata bene, è un punto di forza, non un buco da nascondere.

## Spiegazione da zero

Chi seleziona legge un CV per pochi secondi la prima volta, spesso dopo un filtro automatico che cerca parole chiave dell'annuncio. Quindi il CV deve essere:

- **breve**: una pagina, al massimo due;
- **mirato**: adattato al ruolo, con le parole dell'annuncio quando sono vere per te;
- **concreto**: fatti, strumenti, risultati, link a prove;
- **leggibile**: titoli chiari, niente grafiche che i filtri automatici non sanno leggere.

Il **portfolio** è l'insieme delle prove: progetti documentati che chiunque può aprire. Su **GitHub** stanno il codice e la documentazione; il CV ci rimanda con i link.

## Concetti fondamentali

### La struttura del CV

1. **Intestazione**: nome, città, telefono, e-mail professionale, link a GitHub (e a LinkedIn se lo usi). La foto in Italia è ancora comune, ma non necessaria.
2. **Profilo** (3–4 righe): chi sei, cosa cerchi, cosa porti. Per esempio: «Tecnico elettrico nell'automazione industriale in transizione verso l'IT. Diploma di perito informatico (serale) atteso a giugno 2029. Laboratorio personale documentato su reti, Windows, Linux e Python. Cerco un ruolo di helpdesk o tecnico IT».
3. **Competenze tecniche**, raggruppate e oneste: *Sistemi* (Windows 10/11, Windows Server in laboratorio, Active Directory di base, Linux Ubuntu), *Reti* (TCP/IP, subnetting, DHCP, DNS, Packet Tracer, Wireshark), *Strumenti* (PowerShell, Python, Git), *Supporto* (diagnosi, ticket, documentazione).
4. **Progetti** (la sezione più importante per te): 3 progetti, ognuno con una riga di cosa, come, risultato e link.
5. **Esperienza lavorativa**: il lavoro attuale, tradotto con le competenze trasferibili (Lezione 19).
6. **Formazione**: l'ITIS serale in corso, eventuali corsi e certificazioni.
7. **Lingue**: il livello di inglese, onesto (l'inglese tecnico di lettura conta molto).
8. In fondo, la dicitura sul trattamento dei dati personali secondo il GDPR, che molti selezionatori in Italia si aspettano.

### Scrivere i punti: azione e risultato

Ogni riga di progetti ed esperienza segue lo schema **verbo d'azione + cosa + come + risultato**:

| Debole | Forte |
| --- | --- |
| «Conoscenza di Active Directory» | «Creato in laboratorio un dominio Active Directory con 3 OU, gruppi e criteri; simulati e documentati 10 ticket tipici (reset, sblocco, disattivazione)» |
| «Uso di Python» | «Sviluppato un inventario dei PC in Python con salvataggio CSV, validazione degli IP e test (GitHub)» |
| «Elettricista» | «Ricerca guasti su linee di automazione industriale con metodo sistematico, documentando gli interventi per il cliente» |

Mai inventare o gonfiare: al colloquio ti chiederanno di raccontare ogni riga. «In laboratorio» è una formula onesta e apprezzata.

### Il portfolio: tre progetti scelti

Meglio tre progetti curati che dieci abbozzati. Per un ruolo di supporto o sistemistica, una buona combinazione:

1. **Rete**: il laboratorio Packet Tracer con due router e DHCP (P03), con schema e analisi Wireshark (P04);
2. **Sistemi**: il dominio Active Directory con i ticket simulati (P07), oppure il laboratorio Linux documentato (P02);
3. **Automazione**: uno script PowerShell o un programma Python utile (calcolatore, inventario, controllo della rete, analizzatore di log).

Per ognuno, un **README** con: obiettivo, schema o schermate, cosa hai fatto passo per passo, problemi incontrati e come li hai risolti, cosa hai imparato. La parte «problemi e soluzioni» è quella che i tecnici leggono con più interesse: mostra il tuo modo di ragionare.

### Il profilo GitHub

- **Foto o avatar** e **nome** riconoscibili; una breve **bio** (la riga del profilo del CV).
- Un **README del profilo**: un repository con lo stesso nome del tuo utente mostra il suo README in cima al profilo. Tre o quattro righe e i link ai progetti migliori.
- **Repository fissati** (*pinned*): i tre progetti del portfolio in evidenza.
- Ogni repository con **descrizione**, README e **commit leggibili** (Lezione 29).
- **Niente dati sensibili**: indirizzi, password, nomi di clienti o della tua azienda attuale.

Il repository della tua Accademia è pubblico: puoi lasciarlo, ma non è un tuo progetto e non va presentato come tale.

### Gli errori che fanno scartare

- refusi e frasi sgrammaticate (fai rileggere a qualcuno);
- competenze elencate senza nessuna prova;
- livelli gonfiati («esperto di cybersecurity» dopo qualche mese di studio);
- e-mail poco professionali;
- CV identico per ogni annuncio;
- link rotti o progetti vuoti.

## Esempi pratici

La sezione progetti di un CV, pronta da adattare:

```text
PROGETTI (laboratorio personale, documentati su GitHub)
• Rete aziendale simulata – Cisco Packet Tracer
  Due sottoreti con router, DHCP e rotte statiche; diagnosi di 4 guasti
  simulati con il metodo a livelli e ticket documentati.
  github.com/UTENTE/rete-packet-tracer
• Dominio Active Directory – Windows Server in VM
  OU, gruppi secondo AGDLP, criterio di blocco account, PC client nel
  dominio; procedure di ingresso e uscita degli utenti.
  github.com/UTENTE/laboratorio-ad
• Inventario dei PC – Python
  Programma da terminale con salvataggio CSV, validazione degli IP e test;
  versione successiva con database SQLite.
  github.com/UTENTE/laboratorio-python
```

## Nella vita reale

::: vitareale
Una piccola azienda di assistenza IT riceve 80 candidature per un posto da tecnico. Il titolare apre i link GitHub solo dei CV che lo incuriosiscono. In uno trova un README con lo schema di una rete, i comandi usati e una sezione «Cosa è andato storto»: il candidato racconta che il ping non tornava perché mancava la rotta di ritorno, e come l'ha scoperto. Lo chiama il giorno stesso. Non per la tecnologia, che è semplice, ma perché ha visto come ragiona.
:::

## Schema riassuntivo

- CV: una pagina (due al massimo), mirato, concreto, leggibile anche dai filtri automatici.
- Struttura: intestazione con GitHub, profilo, competenze raggruppate, progetti, esperienza tradotta, formazione, lingue, dicitura GDPR.
- Ogni punto: verbo d'azione + cosa + come + risultato. Mai gonfiare.
- Portfolio: tre progetti curati (rete, sistemi, automazione) con README e sezione problemi e soluzioni.
- GitHub: bio, README del profilo, repository fissati, commit leggibili, niente dati sensibili.

## Esercizi guidati

::: esercizio riscrivi | Rendi forte la riga
Riscrivi con lo schema azione + cosa + come + risultato: (a) «Conoscenza di Wireshark»; (b) «Uso di PowerShell»; (c) «Lavoro in squadra».
::: soluzione
(a) «Analizzato con Wireshark il traffico DHCP, DNS e HTTPS del mio laboratorio, documentando handshake e differenze tra HTTP e HTTPS». (b) «Scritto uno script PowerShell che controlla la raggiungibilità di gateway e servizi e registra l'esito in un log». (c) «Coordinato con altri tre installatori la messa in servizio di un impianto di automazione, rispettando i tempi del cliente». Per il punto (c) servono fatti del tuo lavoro vero.
::: fine

::: esercizio profilo | Il tuo profilo
Scrivi il tuo profilo in 3–4 righe per un annuncio da tecnico IT junior.
::: soluzione
Deve contenere: chi sei oggi (mestiere tecnico, automazione industriale), la transizione e come la stai facendo (ITIS serale, laboratorio documentato), le aree principali (reti, Windows, Linux, script), il ruolo che cerchi. Tono semplice, niente aggettivi vuoti come «dinamico» o «appassionato» senza prove.
::: fine

::: esercizio errori-cv | Trova gli errori
Un CV ha: e-mail `superhacker99@...`, «Esperto di cybersecurity e reti», tre pagine, nessun link, la stessa versione mandata a 50 annunci. Elenca i problemi.
::: soluzione
E-mail poco professionale; livello gonfiato e impossibile da sostenere al colloquio; troppo lungo; nessuna prova delle competenze; nessun adattamento agli annunci. Correzioni: e-mail con nome e cognome, livelli onesti con prove, una pagina, link ai progetti, una versione per tipo di ruolo.
::: fine

## Esercizi autonomi

::: esercizio readme-progetto | Il README da portfolio
Scegli il tuo progetto migliore e scrivi il README con le sezioni: obiettivo, schema o schermate, cosa ho fatto, problemi e soluzioni, cosa ho imparato.
::: soluzione
Controlla: un estraneo capisce in 30 secondi cosa hai fatto? C'è almeno un'immagine (schema di rete, schermata)? La sezione «problemi e soluzioni» racconta almeno un errore vero? Non ci sono password, indirizzi pubblici o dati reali? Se sì, è pronto.
::: fine

::: esercizio lettore | La prova del lettore
Fai leggere il tuo CV a una persona che non lavora in IT per un minuto, poi chiedile: «Cosa sa fare questa persona?». Confronta la risposta con quello che volevi comunicare.
::: soluzione
Se la persona ripete le cose giuste, il CV è chiaro. Se cita solo «elettricista» o non sa rispondere, la parte IT non si vede abbastanza: sposta in alto profilo e progetti, accorcia il resto, rendi i punti più concreti.
::: fine

## Laboratorio

Obiettivo: la prima versione completa di CV, portfolio e profilo GitHub (progetto P08). Tempo: 120 minuti in due sessioni.

1. **Il CV (50 minuti).** Scrivi il CV in un editor di testo (o come documento) seguendo la struttura: una pagina, con i progetti in evidenza. Salvalo anche in PDF. Non mandarlo ancora a nessuno: sarà la base da adattare agli annunci della prossima lezione.
2. **I tre progetti (40 minuti).** Controlla che i tre repository del portfolio abbiano descrizione, README completo, almeno un'immagine e nessun dato sensibile. Se un progetto non è ancora pronto, scrivilo nella lista delle cose da fare con una data.
3. **Il profilo GitHub (30 minuti).** Aggiungi foto o avatar, nome e bio. Crea il repository con lo stesso nome del tuo utente e scrivi il README del profilo (tre o quattro righe e i link). Fissa i tre progetti in evidenza.

::: esercizio lab-cv | La lista di controllo finale
Prima di considerare chiuso il progetto P08, verifica questi punti.
::: soluzione
Il CV sta in una pagina? Ogni competenza tecnica ha almeno una prova (progetto o lavoro)? I link funzionano da un altro dispositivo? Il profilo GitHub mostra i tre progetti fissati? I README spiegano il problema e la soluzione? L'ha riletto una seconda persona? Hai salvato una copia del CV con la data, per vedere come migliora nei prossimi mesi?
::: fine

## Verifica finale

::: quiz l36

## Collegamenti

- Argomenti: [Come preparare un CV IT](#/topic/L03), [Come creare un portfolio](#/topic/L05), [Come usare GitHub professionalmente](#/topic/L06).
- Prima: [ruoli d'ingresso](#/lesson/l19), [Git e GitHub](#/lesson/l29). Dopo: [trovare opportunità](#/lesson/l37) e [colloqui](#/lesson/l38).
- Progetto: [P08 · Portfolio GitHub e CV tecnico](#/project/P08).
