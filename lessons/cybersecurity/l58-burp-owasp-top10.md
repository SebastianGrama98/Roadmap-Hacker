---
id: l58
order: 58
title: Sicurezza delle applicazioni web: Burp Suite e OWASP Top 10
category: F
topics: F14, F15
level: 2
minutes: 210
objectives: Descrivere le dieci categorie dell'OWASP Top 10:2025 | Intercettare e modificare richieste HTTP con Burp Suite | Riconoscere un controllo degli accessi difettoso | Spiegare l'iniezione SQL e come si previene | Installare un'applicazione vulnerabile nel proprio laboratorio | Collegare ogni vulnerabilità alla sua difesa
---

Le applicazioni web sono la porta d'ingresso più esposta di un'azienda: portali clienti, gestionali, negozi online. In questa lezione guardi il web come lo guarda chi lo attacca, per capire come si difende: con **Burp Suite** vedi e modifichi ogni richiesta tra browser e server, con l'**OWASP Top 10** hai la mappa dei problemi più frequenti. Tutto avviene su un'applicazione costruita apposta per essere vulnerabile, installata sul tuo server.

## Perché ti serve

Anche se non farai il penetration tester, ti capiterà di gestire applicazioni web, valutare un fornitore, leggere un report di vulnerabilità o scrivere codice tuo (Lezioni 59–65). L'OWASP Top 10 è il linguaggio comune tra sviluppatori, sistemisti e sicurezza; Burp Suite è lo strumento che ti fa capire, in concreto, che **tutto ciò che arriva dal browser può essere modificato**.

## Spiegazione da zero

Ricorda la Lezione 9: il browser manda **richieste** HTTP (metodo, indirizzo, intestazioni, a volte un corpo con i dati) e il server risponde. L'errore più comune di chi scrive applicazioni è fidarsi di ciò che il browser manda: un campo nascosto, un prezzo, il numero di un ordine, un controllo fatto solo in JavaScript. Chi attacca non usa il browser «normalmente»: mette in mezzo un **proxy** e modifica le richieste prima che arrivino al server.

**OWASP** (*Open Worldwide Application Security Project*) è una fondazione senza scopo di lucro che pubblica materiali gratuiti sulla sicurezza delle applicazioni. Il suo documento più noto è l'**OWASP Top 10**, l'elenco delle dieci categorie di rischio più importanti per le applicazioni web, aggiornato periodicamente; l'edizione attuale è quella del **2025**.

## Concetti fondamentali

### L'OWASP Top 10:2025

| N. | Categoria | In parole semplici | Difesa principale |
| --- | --- | --- | --- |
| A01 | Broken Access Control | un utente vede o fa ciò che non dovrebbe (i dati di un altro cliente, una funzione da amministratore) | controllo dei permessi **sul server**, a ogni richiesta, con rifiuto di default |
| A02 | Security Misconfiguration | impostazioni sbagliate: account predefiniti, messaggi d'errore dettagliati, servizi inutili | configurazioni standard, hardening (Lezione 57), revisione |
| A03 | Software Supply Chain Failures | componenti e librerie vulnerabili o compromessi | inventario dei componenti, aggiornamenti, fonti affidabili |
| A04 | Cryptographic Failures | dati sensibili senza cifratura o con algoritmi deboli | TLS ovunque, hash corretti per le password (Lezione 46) |
| A05 | Injection | dati dell'utente interpretati come comandi (SQL, comandi di sistema, script nel browser) | query parametrizzate, validazione, codifica dell'output |
| A06 | Insecure Design | il difetto è nel progetto, non nel codice | pensare agli abusi già in fase di progetto |
| A07 | Authentication Failures | login deboli, sessioni gestite male, niente protezione dai tentativi ripetuti | MFA, limiti ai tentativi, sessioni sicure (Lezione 47) |
| A08 | Software or Data Integrity Failures | aggiornamenti o dati accettati senza verificarne l'integrità | firme digitali, verifiche di integrità |
| A09 | Security Logging and Alerting Failures | attacchi che non lasciano traccia o non generano allarmi | log degli eventi importanti e allarmi (Lezione 56) |
| A10 | Mishandling of Exceptional Conditions | errori e situazioni impreviste gestiti male | gestione degli errori che non lascia il sistema in uno stato insicuro |

I nomi originali sono in inglese e si usano così anche nei documenti italiani. Il documento completo, con esempi e riferimenti, è gratuito sul sito di OWASP.

### Due vulnerabilità da capire bene

**Controllo degli accessi difettoso (A01).** Un negozio online mostra il carrello con una richiesta come `GET /api/carrello/41`. Se cambiando 41 in 42 vedi il carrello di un altro cliente, il server non controlla **di chi** è il carrello: si fida del numero. La difesa: il server ricava l'utente dalla sessione e verifica che la risorsa gli appartenga, sempre.

**Iniezione SQL (A05).** Se il codice costruisce la query incollando il testo dell'utente:

```python
query = f"SELECT * FROM utenti WHERE email = '{email}' AND password_hash = '{h}'"
```

un apice nel campo email cambia la struttura della query: il testo dell'utente diventa **codice SQL**. La difesa è quella della Lezione 35, la query parametrizzata, in cui i valori viaggiano separati dal comando:

```python
cur.execute("SELECT id, password_hash FROM utenti WHERE email = ?", (email,))
```

Lo stesso principio vale per tutte le iniezioni: mai costruire comandi incollando dati esterni.

### Burp Suite

**Burp Suite Community Edition** di PortSwigger è gratuita e si scarica dal sito ufficiale (portswigger.net). Le funzioni che userai:

| Funzione | A cosa serve |
| --- | --- |
| **Proxy** → *Intercept* | ferma ogni richiesta e ti permette di leggerla e modificarla prima di inoltrarla |
| **Proxy** → *HTTP history* | lo storico di tutte le richieste e risposte |
| **Repeater** | rimanda una richiesta modificata tutte le volte che vuoi, per confrontare le risposte |
| **Target** → *Scope* | limita il lavoro agli indirizzi del tuo laboratorio |

Burp include un **browser già configurato** (*Open browser* nella scheda Proxy), così non devi cambiare le impostazioni del tuo browser. Imposta sempre lo *scope* sul tuo laboratorio: è anche una protezione contro gli errori.

### Le applicazioni vulnerabili apposta

**OWASP Juice Shop** è un negozio online pieno di vulnerabilità volute, con decine di sfide di difficoltà crescente e una tabella dei punteggi da scoprire. Si installa come container (Lezione 51), sul tuo server, ed è il posto giusto per esercitarsi. Per approfondire c'è la **Web Security Academy** di PortSwigger: teoria e laboratori gratuiti, ospitati da loro, sulle stesse categorie.

## Esempi pratici

La stessa richiesta vista da Burp, prima e dopo la modifica nel Repeater:

```text
GET /rest/basket/1 HTTP/1.1
Host: localhost:3000
Authorization: Bearer eyJ0eXAiOiJKV1Qi...
```

Cambi `1` in `2` e premi *Send*. Se la risposta contiene il carrello di un altro utente, hai dimostrato un controllo degli accessi difettoso. Nel report non scrivi «ho bucato il sito», ma: richiesta, modifica, risposta ottenuta, impatto (dati di altri clienti visibili), difesa consigliata (verifica sul server che il carrello appartenga all'utente della sessione).

## Nella vita reale

::: vitareale
Un'azienda di servizi pubblica un portale dove i clienti scaricano le proprie fatture con indirizzi del tipo `/fatture/download?id=10452`. Un cliente curioso cambia il numero e scarica la fattura di un'altra azienda, poi lo segnala. L'analisi conferma il problema: il server controllava che l'utente fosse collegato, ma non che la fattura fosse sua. Correzione nel codice, verifica nei log di chi aveva scaricato fatture altrui, valutazione con il responsabile della protezione dei dati sull'obbligo di notifica. Un classico A01, il primo della lista per un motivo.
:::

## Schema riassuntivo

- Tutto ciò che arriva dal browser può essere modificato: i controlli veri stanno sul server.
- OWASP Top 10:2025: A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of Exceptional Conditions.
- A01: il server verifica a ogni richiesta che la risorsa appartenga all'utente.
- A05: query parametrizzate, mai comandi costruiti incollando dati esterni.
- Burp Suite Community: Proxy (Intercept, HTTP history), Repeater, Scope; browser integrato.
- Esercitarsi solo su applicazioni vulnerabili apposta nel proprio laboratorio (Juice Shop) o sui laboratori della Web Security Academy.

## Esercizi guidati

::: esercizio categoria | Quale categoria?
Classifica: (a) il pannello di amministrazione risponde a chiunque conosca l'indirizzo `/admin`; (b) l'applicazione usa una libreria con una vulnerabilità nota da due anni; (c) un errore mostra all'utente l'intera query SQL e il percorso dei file sul server; (d) dopo 10 000 tentativi di password sullo stesso account, nessun blocco e nessun allarme.
::: soluzione
(a) A01 Broken Access Control. (b) A03 Software Supply Chain Failures. (c) A02 Security Misconfiguration (messaggi d'errore dettagliati in produzione), con un legame con A10 nella gestione degli errori. (d) A07 Authentication Failures per l'assenza di limiti, e A09 per l'assenza di allarmi.
::: fine

::: esercizio javascript | Il controllo in JavaScript
Un modulo d'ordine impedisce, con JavaScript, di inserire una quantità negativa. È sufficiente?
::: soluzione
No. Il controllo nel browser serve solo alla comodità dell'utente: con Burp (o con qualsiasi programma che invia richieste) si manda direttamente al server `quantita=-5`. Il server deve rifare **tutti** i controlli, come se il browser non esistesse.
::: fine

::: esercizio parametri | Correggi la query
Riscrivi in modo sicuro: `cur.execute(f"SELECT * FROM ordini WHERE cliente = '{nome}'")`.
::: soluzione
`cur.execute("SELECT * FROM ordini WHERE cliente = ?", (nome,))`. Con la query parametrizzata il valore di `nome` resta un dato, qualunque carattere contenga. Il segnaposto dipende dalla libreria: `?` per SQLite, `%s` per PostgreSQL con psycopg.
::: fine

## Esercizi autonomi

::: esercizio report | La riga del report
Scrivi la voce di report per il problema del portale fatture della «Vita reale».
::: soluzione
Titolo: accesso alle fatture di altri clienti modificando l'identificativo. Categoria: A01 Broken Access Control. Gravità: alta (dati di altri clienti, possibili dati personali). Descrizione: la richiesta `GET /fatture/download?id=N` restituisce la fattura indicata a qualsiasi utente collegato. Riproduzione: accedere come cliente A, scaricare una propria fattura, cambiare `id` con quello di un'altra fattura. Impatto: esposizione di documenti di tutti i clienti. Raccomandazione: verificare sul server che la fattura appartenga all'utente della sessione; registrare e allarmare i tentativi di accesso a risorse altrui.
::: fine

::: esercizio difese | Difese per uno sviluppatore
Sei tu a scrivere l'applicazione del progetto P13. Scegli quattro categorie della Top 10 e scrivi per ciascuna una regola concreta che seguirai.
::: soluzione
Un esempio: A01, ogni rotta che restituisce dati controlla che appartengano all'utente collegato; A04, password salvate con un hash adatto alle password e sito solo in HTTPS; A05, solo query parametrizzate; A09, registro degli accessi riusciti e falliti e delle operazioni importanti. Le ritroverai nelle Lezioni 62–65.
::: fine

## Laboratorio

Obiettivo: Juice Shop sul tuo server, Burp Suite sul PC, due vulnerabilità dimostrate e documentate. Tempo: 160 minuti in due o tre sessioni.

**Parte 1 — Juice Shop sul server (25 minuti).**

1. Su `srv-lab` avvia il container, pubblicato solo in locale (Lezione 51):

```bash
docker run -d --name juice-shop -p 127.0.0.1:3000:3000 bkimminich/juice-shop
```

2. Dal PC crea un **tunnel SSH** che porta la porta 3000 del server sul tuo PC, senza aprirla nella rete:

```powershell
ssh -L 3000:localhost:3000 srv-lab
```

Lascia aperta la finestra e apri `http://localhost:3000`: vedi il negozio. L'applicazione è raggiungibile solo da te, attraverso SSH.

**Parte 2 — Burp Suite (35 minuti).**

3. Installa Burp Suite Community Edition dal sito ufficiale di PortSwigger e avvialo con un progetto temporaneo.
4. Nella scheda *Target* → *Scope* aggiungi `http://localhost:3000`.
5. Scheda *Proxy* → *Open browser*: nel browser di Burp apri `http://localhost:3000` e naviga. In *HTTP history* vedi ogni richiesta, comprese quelle che il browser fa «da solo» verso le API.
6. Attiva *Intercept*, cerca un prodotto nel negozio e guarda la richiesta ferma. Inoltrala e disattiva *Intercept*.

**Parte 3 — due vulnerabilità (60 minuti).**

7. Registra due utenti nel negozio e aggiungi un prodotto al carrello di ciascuno.
8. **A01**: collegato come primo utente, trova in *HTTP history* la richiesta del carrello (`/rest/basket/…`), mandala al *Repeater* e cambia il numero. Cosa ottieni?
9. **A05**: nella pagina di accesso, Juice Shop contiene una sfida di iniezione SQL sul campo e-mail. Cerca di capire **perché** un apice nel campo genera un errore diverso da una password sbagliata, osservando la risposta in Burp. Se ti blocchi, la documentazione ufficiale delle sfide di Juice Shop spiega il ragionamento.
10. Trova la tabella dei punteggi (*Score Board*) di Juice Shop: è essa stessa una sfida. Guarda quali sfide hai risolto.

**Parte 4 — il report (30 minuti).** Per ciascuna vulnerabilità, la voce di report come nell'esercizio autonomo: categoria, richiesta, modifica, risposta, impatto, difesa. Mettila nel progetto P12, senza schermate di sistemi diversi dal tuo laboratorio. Alla fine: `docker stop juice-shop`.

**Parte 5 — per continuare (10 minuti).** Iscriviti alla Web Security Academy di PortSwigger e scegli, per le prossime settimane, gli argomenti *Access control* e *SQL injection*.

::: esercizio lab-burp | Le domande del laboratorio
Rispondi: perché il container è pubblicato su `127.0.0.1` e raggiunto con un tunnel SSH? Cosa dimostra il punto 8 sulle difese dell'applicazione?
::: soluzione
Juice Shop è vulnerabile per definizione: esporlo sulla rete, anche solo del laboratorio, lo renderebbe raggiungibile da chiunque arrivi a quella rete. Con `127.0.0.1` e il tunnel SSH, l'unico modo per raggiungerlo è autenticarsi al server con la tua chiave. Il punto 8 dimostra che il server accetta l'identificativo del carrello così com'è, senza verificare che appartenga all'utente collegato: il controllo degli accessi manca **sul server**, ed è inutile qualsiasi controllo nel browser.
::: fine

## Verifica finale

::: quiz l58

## Collegamenti

- Argomenti: [Burp Suite](#/topic/F14), [OWASP Top 10](#/topic/F15). Progetto: [P12 · Laboratorio di cybersecurity](#/project/P12).
- Prima: [HTTP](#/lesson/l09), [SQL](#/lesson/l35), [crittografia e TLS](#/lesson/l46), [Docker](#/lesson/l51), [hardening](#/lesson/l57).
- Dopo: [JavaScript](#/lesson/l59).
