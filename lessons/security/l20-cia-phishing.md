---
id: l20
order: 20
title: Sicurezza: la triade CIA e il phishing
category: F
topics: F01, F04
level: 1
minutes: 90
objectives: Spiegare riservatezza, integrità e disponibilità con esempi | Classificare un incidente secondo la triade CIA | Riconoscere i tipi di phishing più diffusi | Analizzare un messaggio sospetto con una procedura fissa | Leggere le intestazioni essenziali di un'e-mail | Spiegare a un utente cosa fare, prima e dopo un clic
---

Inizia la parte di sicurezza vera e propria. Partiamo dalla domanda più semplice e più importante: **cosa** stiamo proteggendo? E dall'attacco più comune nella pratica, quello che passa dalle persone e non dai computer: il phishing. Su questo, in helpdesk, sarai la prima linea.

## Perché ti serve

Molti incidenti informatici nelle aziende iniziano da un messaggio ingannevole: una fattura falsa, un avviso di consegna, una richiesta urgente del «direttore». Chi lavora in helpdesk riceve le segnalazioni, aiuta gli utenti a capire e spesso è il primo ad accorgersi di un attacco. E la triade CIA è il linguaggio con cui si valuta qualsiasi rischio: la userai in tutte le lezioni di sicurezza.

## Spiegazione da zero

Proteggere un sistema significa proteggere tre proprietà delle informazioni, la cosiddetta **triade CIA** (dalle iniziali inglesi):

- **Riservatezza** (*Confidentiality*): solo chi è autorizzato può leggere i dati.
- **Integrità** (*Integrity*): i dati non vengono modificati senza autorizzazione, e se succede ce ne si accorge.
- **Disponibilità** (*Availability*): i dati e i servizi funzionano quando servono.

Il **phishing** è un inganno: un messaggio che si finge qualcuno di fidato per farti fare qualcosa che non faresti, come inserire la password in un sito falso, aprire un allegato infetto o pagare un IBAN sbagliato. Non sfrutta un difetto del computer, ma la fretta, la paura o la fiducia delle persone. Questo tipo di attacco si chiama **ingegneria sociale**.

## Concetti fondamentali

### La triade al lavoro

| Incidente | Proprietà colpita |
| --- | --- |
| un portatile con i dati dei clienti rubato e non cifrato | riservatezza |
| qualcuno cambia l'IBAN di un fornitore nel gestionale | integrità |
| il server di posta va fuori uso per ore | disponibilità |
| un ransomware cifra i file e minaccia di pubblicarli | disponibilità e riservatezza |
| un sito modificato da un attaccante | integrità (e spesso disponibilità) |

Ogni misura di sicurezza protegge una o più proprietà: la cifratura protegge la riservatezza, i backup la disponibilità, le firme e i controlli di modifica l'integrità. Davanti a qualsiasi problema chiediti: quale delle tre è a rischio?

### I tipi di phishing

| Tipo | Come arriva | Esempio tipico |
| --- | --- | --- |
| phishing generico | e-mail a migliaia di persone | «La tua casella è piena, accedi per non perdere la posta» |
| spear phishing | e-mail mirata, con dettagli veri | cita il tuo responsabile e un progetto reale |
| smishing | SMS | «Il tuo pacco è in giacenza, paga 1,99 € qui» |
| vishing | telefonata | un finto tecnico o un finto operatore della banca |
| QR code | locandine, e-mail, finte multe | il codice porta a un sito che ruba credenziali |
| frode del CEO / BEC | e-mail che sembra di un dirigente o di un fornitore | «Bonifico urgente e riservato, ti spiego dopo» |

### I segnali d'allarme

- **Urgenza o paura**: «entro 24 ore», «account bloccato», «sanzione».
- **Mittente**: il nome visualizzato è giusto ma l'indirizzo vero è diverso, o il dominio ha una lettera cambiata (`paypa1`, `rn` al posto di `m`).
- **Link**: passando sopra il collegamento senza cliccare (o tenendo premuto sul telefono), l'indirizzo vero non corrisponde a quello atteso.
- **Allegati**: file compressi, documenti che chiedono di «abilitare il contenuto», file `.html`, `.iso`, `.exe`, doppie estensioni (Lezione 13).
- **Richieste insolite**: password, codici di verifica arrivati via SMS, cambio di IBAN, carte regalo.
- **Tono e contesto**: un saluto generico, errori strani, un messaggio che non ti aspettavi.

Nessun segnale da solo è una prova, e un phishing ben fatto può non averne quasi nessuno. Per questo la regola d'oro è: **verifica con un canale diverso**. Se la banca ti scrive, apri l'app della banca da solo; se il direttore chiede un bonifico, lo chiami al numero che conosci.

### Le intestazioni di un'e-mail

Ogni e-mail porta con sé delle intestazioni nascoste, che si vedono con «Mostra originale» in Gmail o «Visualizza origine messaggio» in Outlook. Le prime da guardare:

| Intestazione | Cosa dice |
| --- | --- |
| `From` | il mittente dichiarato: si può falsificare |
| `Reply-To` | a chi andrà la risposta: se è diverso dal mittente, sospetta |
| `Return-Path` | dove tornano gli errori di consegna |
| `Authentication-Results` | l'esito dei controlli SPF, DKIM e DMARC |
| `Received` | i server attraversati, dal più recente in alto al più vecchio in basso |

**SPF**, **DKIM** e **DMARC** sono controlli che verificano se un server era autorizzato a spedire per quel dominio e se il messaggio è stato modificato. Un `fail` è un forte campanello d'allarme; un `pass` dice solo che il dominio è quello dichiarato, non che il mittente sia onesto: chi fa phishing spesso registra un dominio simile e lo configura correttamente.

### Cosa dire all'utente

**Prima del clic**: non cliccare, non rispondere, segnala con il pulsante di segnalazione o all'IT, poi elimina.

**Dopo il clic** (nessuna vergogna: capita anche ai tecnici): avvisare **subito** l'IT. Se ha inserito la password, va cambiata da un dispositivo sicuro e vanno chiuse le sessioni aperte. Se ha aperto un allegato o avviato un programma, il PC va scollegato dalla rete in attesa del tecnico. Prima si interviene, meno danni.

Un utente che segnala un errore va ringraziato, non rimproverato: altrimenti la volta dopo starà zitto.

## Esempi pratici

Un messaggio di esempio, inventato per l'esercitazione (il dominio `.example` è riservato e non esiste):

```text
Da: Servizio Clienti Banca <assistenza@banca-sicurezza.example>
Rispondi a: verifica.conti@posta-rapida.example
Oggetto: ULTIMO AVVISO: il tuo conto verrà sospeso

Gentile cliente,
abbiamo rilevato un accesso anomalo. Per evitare la sospensione del
conto entro 24 ore, conferma i tuoi dati al seguente link:
https://banca-sicurezza.example/login
Se hai ricevuto un codice via SMS, inseriscilo nella pagina.
```

I segnali: urgenza e minaccia (24 ore, sospensione); saluto generico; dominio che non è quello della banca; risposta verso un indirizzo diverso; richiesta del codice SMS, che una banca non chiede mai di inserire su un link ricevuto. Verdetto: phishing, da segnalare.

## Nella vita reale

::: vitareale
Un'impiegata dell'amministrazione riceve un'e-mail da un fornitore abituale: stesso stile, stessa firma, una fattura vera in allegato e una riga in più, «abbiamo cambiato banca, ecco il nuovo IBAN». Il dominio del mittente ha una lettera diversa. Per fortuna la procedura aziendale prevede di confermare ogni cambio di IBAN con una telefonata al numero già in anagrafica: il fornitore non ne sa niente. Una telefonata ha evitato un bonifico verso un truffatore.
:::

## Schema riassuntivo

- CIA: riservatezza, integrità, disponibilità. Ogni incidente ne colpisce almeno una.
- Phishing = ingegneria sociale: generico, mirato, SMS, telefono, QR, frode del CEO.
- Segnali: urgenza, mittente e dominio, link, allegati, richieste insolite.
- Regola d'oro: verifica con un canale diverso.
- Intestazioni: From, Reply-To, Return-Path, Authentication-Results (SPF, DKIM, DMARC), Received.
- Dopo un clic: avvisare subito, cambiare password, scollegare il PC se ha aperto un file. Mai colpevolizzare chi segnala.

## Esercizi guidati

::: esercizio cia | Quale proprietà?
Classifica secondo la triade: (a) un dipendente legge le buste paga dei colleghi da una cartella condivisa male; (b) un attacco rende irraggiungibile il sito di prenotazioni; (c) un virus modifica le cifre in un foglio di calcolo; (d) si perde l'unico backup e poi si rompe il disco.
::: soluzione
(a) Riservatezza. (b) Disponibilità. (c) Integrità. (d) Disponibilità: i dati non ci sono più quando servono.
::: fine

::: esercizio dominio | Trova l'inganno
Quali di questi mittenti sono sospetti per una banca chiamata «Banca Esempio» con dominio `bancaesempio.it`? `avvisi@bancaesempio.it`, `avvisi@bancaesernpio.it`, `avvisi@bancaesempio.it.verifica-conto.example`, `avvisi@banca-esempio-sicurezza.example`.
::: suggerimento
Leggi il dominio da destra a sinistra: conta la parte finale.
::: soluzione
Il primo è plausibile (ma va comunque verificato se la richiesta è strana). Il secondo usa `rn` al posto di `m`. Il terzo finisce con `verifica-conto.example`: `bancaesempio.it` è solo una parte iniziale del nome. Il quarto è un dominio diverso che contiene parole rassicuranti. Gli ultimi tre sono sospetti.
::: fine

::: esercizio dopo-clic | L'utente ha cliccato
Un utente chiama: «Ho cliccato su un link in un'e-mail e ho inserito la password della posta, poi mi sono accorto che il sito era strano». Elenca in ordine cosa fai.
::: soluzione
1. Lo ringrazi per aver chiamato subito. 2. Fai cambiare la password della posta da un dispositivo sicuro (e anche altrove, se la usava per altri servizi). 3. Chiudi le sessioni aperte dell'account e controlli che l'autenticazione a più fattori sia attiva. 4. Controlli regole di inoltro della posta create di recente e accessi anomali. 5. Blocchi il dominio del sito falso, se puoi, e avvisi i colleghi del messaggio. 6. Registri tutto nel ticket e segnali l'incidente secondo la procedura aziendale.
::: fine

## Esercizi autonomi

::: esercizio intestazioni | Leggi le intestazioni
In un'e-mail che dice di arrivare da `fatture@fornitore.example`, le intestazioni mostrano `Reply-To: pagamenti@fornitore-italia.example` e `Authentication-Results: ... spf=fail ... dmarc=fail`. Cosa ne deduci?
::: soluzione
Due segnali forti: la risposta andrebbe a un dominio diverso, e i controlli SPF e DMARC falliscono, cioè il server che ha inviato il messaggio non è autorizzato a spedire per `fornitore.example`. Molto probabilmente è un messaggio falsificato: va segnalato e non bisogna rispondere né pagare.
::: fine

::: esercizio smishing | Il pacco in giacenza
Ricevi un SMS: «Il tuo pacco non è stato consegnato per indirizzo incompleto. Aggiorna qui: [link]». Non aspetti nessun pacco. Cosa fai, e cosa diresti a tua madre se ricevesse lo stesso messaggio?
::: soluzione
Non apri il link: lo cancelli e, se vuoi, lo segnali come spam. Se aspetti davvero un pacco, controlli lo stato dall'app o dal sito del corriere aprendoli da solo, con il codice di spedizione ricevuto dal negozio. A tua madre: «Nessun corriere ti chiede soldi o dati con un link via SMS. Se hai dubbi, chiamami prima di toccare qualcosa».
::: fine

::: esercizio formazione | Spiegalo in 5 righe
Scrivi un messaggio di 5 righe per i colleghi di un ufficio che spieghi come riconoscere e segnalare il phishing, senza termini tecnici.
::: soluzione
Esempio: «Se un messaggio ti mette fretta, chiede password o codici o parla di pagamenti, fermati. Controlla l'indirizzo vero del mittente e, prima di cliccare, guarda dove porta il link. Nel dubbio non aprire allegati e non rispondere. Verifica chiamando la persona o l'azienda a un numero che conosci già. Segnala sempre all'IT: anche se hai già cliccato, avvisarci subito limita i danni».
::: fine

## Laboratorio

Obiettivo: costruirti una procedura fissa di analisi e provarla. Tempo: 30 minuti.

1. Scrivi negli **Appunti** una lista di controllo di 8 punti per analizzare un messaggio sospetto, usando i segnali di questa lezione. Ti servirà sul lavoro.
2. Apri una tua e-mail **normale** (una newsletter o una conferma d'ordine) e guarda le intestazioni con «Mostra originale» (Gmail) o «Visualizza origine messaggio» (Outlook). Trova `From`, `Return-Path`, `Authentication-Results` e il primo `Received` in basso.
3. Se nella cartella spam hai un messaggio di phishing vero, analizzalo con la tua lista **senza cliccare niente e senza aprire allegati**. Annota quali segnali trovi.
4. Applica la lista al messaggio di esempio degli esempi pratici e confrontati con il verdetto.

::: attenzione Analisi sì, clic no
Analizza i messaggi sospetti solo leggendo testo e intestazioni. Non aprire i link e gli allegati sul tuo PC: l'analisi di link e file sospetti si fa in ambienti isolati, che imparerai a preparare più avanti.
:::

## Verifica finale

::: quiz l20

## Collegamenti

- Argomenti: [Principi CIA](#/topic/F01), [Phishing](#/topic/F04).
- Collegate: [le estensioni dei file](#/lesson/l13), [HTTPS e il lucchetto](#/lesson/l09).
- Il lavoro di helpdesk, dove applicherai tutto questo, è il prossimo argomento della Roadmap: [Come lavorare nell'helpdesk](#/topic/L02).
