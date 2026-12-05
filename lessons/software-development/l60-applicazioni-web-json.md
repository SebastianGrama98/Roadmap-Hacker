---
id: l60
order: 60
title: Come funziona un'applicazione web: frontend, backend e JSON
category: E
topics: E01, E02, E06
level: 1
minutes: 150
objectives: Riconoscere i tre strati di ogni applicazione | Distinguere il lavoro del frontend da quello del backend | Spiegare cos'è un'API | Scrivere e correggere file JSON | Leggere e scrivere JSON in Python e in JavaScript | Caricare dati con fetch da una pagina web
---

Nella Lezione 59 i ticket vivevano dentro la pagina: ricaricandola, sparivano. Un'applicazione vera tiene i dati su un **server**, li condivide tra più utenti e li conserva. Prima di costruirne una (Lezioni 62–65), serve la mappa: chi fa cosa, come si parlano le parti, in che formato viaggiano i dati.

## Perché ti serve

Che tu diventi sviluppatore, sistemista o analista, ti troverai a dire «il problema è nel frontend o nel backend?». Per un sistemista significa sapere dove guardare (browser, server web, applicazione, database); per chi sviluppa, dove mettere ogni pezzo di logica. E il **JSON** è ovunque: nelle API, nei file di configurazione, nei log moderni (Lezione 56), nelle risposte dei modelli di intelligenza artificiale.

## Spiegazione da zero

Quasi ogni applicazione ha tre **strati**:

| Strato | Cosa fa | Esempio nel mini helpdesk |
| --- | --- | --- |
| **Presentazione** (interfaccia) | mostra i dati e raccoglie le azioni dell'utente | la pagina con l'elenco dei ticket |
| **Logica** | applica le regole | «un ticket deve avere un titolo», «solo un tecnico può chiuderlo» |
| **Dati** | conserva le informazioni | la tabella dei ticket nel database |

In un'applicazione web, lo strato di presentazione gira nel **browser** (il **frontend**), logica e dati stanno sul **server** (il **backend**). Si parlano con richieste **HTTP** (Lezione 9).

## Concetti fondamentali

### Frontend e backend

| | Frontend | Backend |
| --- | --- | --- |
| Dove gira | nel browser dell'utente | sul server |
| Linguaggi | HTML, CSS, JavaScript | Python, JavaScript (Node.js), Java, C#, PHP… |
| Di chi ti puoi fidare | di nessuno: l'utente può modificare tutto (Lezione 58) | è l'unico posto dove i controlli contano |
| Esempi di compiti | disegnare la pagina, controlli di comodità sui moduli | validare i dati, controllare i permessi, leggere e scrivere il database |

La regola che la Lezione 58 ti ha mostrato dal punto di vista della sicurezza diventa una regola di progetto: un controllo nel frontend serve a **comodità** dell'utente (un messaggio immediato), lo stesso controllo nel backend serve a **sicurezza**. Si fanno entrambi.

Le pagine si possono costruire in due modi:

- **sul server**: il backend produce l'HTML completo e lo manda al browser (è quello che farai con Flask nella Lezione 62);
- **nel browser**: il backend manda solo i dati, e JavaScript costruisce la pagina (come nella Lezione 59, ma con dati presi dal server).

Molte applicazioni usano entrambi i modi.

### API

Un'**API** (*Application Programming Interface*) è un insieme di «porte» che un programma offre ad altri programmi. Un'API web risponde a richieste HTTP con **dati**, non con pagine:

```text
GET /api/ticket/2   →   {"id": 2, "titolo": "Nuovo account per Laura", "stato": "in corso"}
```

Con un'API, lo stesso backend serve la pagina web, un'app per il telefono, uno script di automazione (come quelli della Lezione 44) o un'altra applicazione aziendale. Le API le progetterai nella Lezione 63.

### JSON

**JSON** (*JavaScript Object Notation*) è il formato più usato per scambiare dati. È testo, leggibile da persone e programmi:

```json
[
  {"id": 1, "titolo": "Stampante del magazzino ferma", "priorita": "media", "stato": "aperto", "tag": ["stampanti"]},
  {"id": 2, "titolo": "Nuovo account per Laura", "priorita": "alta", "stato": "in corso", "tag": ["account", "nuovi assunti"]},
  {"id": 3, "titolo": "Wi-Fi lento in sala riunioni", "priorita": "bassa", "stato": "chiuso", "tag": []}
]
```

| Tipo JSON | Esempio | In Python | In JavaScript |
| --- | --- | --- | --- |
| oggetto | `{"id": 1}` | dizionario | oggetto |
| array | `[1, 2, 3]` | lista | array |
| stringa | `"testo"` | `str` | stringa |
| numero | `3`, `2.5` | `int`, `float` | numero |
| booleano | `true`, `false` | `True`, `False` | `true`, `false` |
| nullo | `null` | `None` | `null` |

Le regole che fanno sbagliare tutti, all'inizio:

- le chiavi e le stringhe vogliono le **virgolette doppie** (`'id'` non è valido);
- **niente virgola** dopo l'ultimo elemento;
- **niente commenti**;
- `true`, `false` e `null` in minuscolo.

Per controllare un file: `python3 -m json.tool file.json` lo stampa ben formattato, oppure indica la riga e la colonna dell'errore.

### JSON in Python e in JavaScript

| Operazione | Python (`import json`) | JavaScript |
| --- | --- | --- |
| testo → dati | `json.loads(testo)` | `JSON.parse(testo)` |
| dati → testo | `json.dumps(dati, indent=2, ensure_ascii=False)` | `JSON.stringify(dati, null, 2)` |
| da un file | `json.load(f)` | — |
| in un file | `json.dump(dati, f)` | — |

`ensure_ascii=False` scrive le lettere accentate così come sono: senza, `città` diventa `città` (corretto, ma illeggibile).

### fetch: chiedere dati dalla pagina

In JavaScript, `fetch` fa una richiesta HTTP senza ricaricare la pagina. Le richieste di rete richiedono tempo, quindi si usano `async` e `await`: la funzione «aspetta» la risposta senza bloccare il browser.

```javascript
async function caricaTicket(indirizzo) {
  const risposta = await fetch(indirizzo);
  if (!risposta.ok) {
    throw new Error(`errore HTTP ${risposta.status}`);
  }
  return risposta.json();
}
```

`risposta.ok` è vero per i codici 200–299; `risposta.json()` trasforma il testo JSON in dati. Gli errori si gestiscono con `try` e `catch`, come in Python.

## Esempi pratici

Leggere il file dei ticket in Python, filtrare quelli aperti, aggiungerne uno e salvare:

```python
import json
from pathlib import Path

ticket = json.loads(Path("ticket.json").read_text(encoding="utf-8"))
aperti = [t for t in ticket if t["stato"] != "chiuso"]
print(f"{len(aperti)} ticket aperti su {len(ticket)}")
for t in aperti:
    print(f"  #{t['id']} {t['titolo']} ({t['priorita']})")

ticket.append({"id": 4, "titolo": "Monitor che sfarfalla", "priorita": "media", "stato": "aperto", "tag": ["hardware"]})
Path("ticket.json").write_text(json.dumps(ticket, indent=2, ensure_ascii=False), encoding="utf-8")
print("Salvato.")
```

E la pagina che mostra lo stesso file, con il file `carica.js`:

```javascript
"use strict";

async function caricaTicket(indirizzo) {
  const risposta = await fetch(indirizzo);
  if (!risposta.ok) {
    throw new Error(`errore HTTP ${risposta.status}`);
  }
  return risposta.json();
}

async function avvia() {
  const stato = document.querySelector("#stato");
  const elenco = document.querySelector("#elenco");
  try {
    const ticket = await caricaTicket("ticket.json");
    for (const t of ticket) {
      const voce = document.createElement("li");
      voce.textContent = `#${t.id} ${t.titolo} — ${t.stato}`;
      elenco.append(voce);
    }
    stato.textContent = `${ticket.length} ticket caricati.`;
  } catch (errore) {
    stato.textContent = `Impossibile caricare i dati: ${errore.message}`;
  }
}

avvia();
```

Nell'`index.html` servono solo un `<p id="stato">`, un `<ul id="elenco">` e lo `<script src="carica.js">` in fondo al body.

## Nella vita reale

::: vitareale
Un'azienda segnala che l'app del gestionale sul telefono mostra gli ordini, ma il sito no. Il tecnico ragiona per strati: app e sito usano la stessa API, e l'app funziona, quindi backend e database sono a posto. Apre il sito con F12 → *Rete*: la richiesta all'API risponde 200 con i dati giusti, ma in console c'è un errore JavaScript introdotto dall'ultimo aggiornamento del frontend. Il problema è nello strato di presentazione del sito, e il ticket va al gruppo del frontend con la riga dell'errore, invece di rimbalzare tra sistemisti e sviluppatori per giorni.
:::

## Schema riassuntivo

- Tre strati: presentazione, logica, dati.
- Frontend nel browser (HTML, CSS, JavaScript; nessuna fiducia); backend sul server (validazione, permessi, database).
- Pagine costruite sul server o nel browser con i dati di un'API.
- API web: risposte con dati, usabili da pagine, app, script.
- JSON: oggetti, array, stringhe, numeri, booleani, `null`; virgolette doppie, niente virgole finali né commenti; `python3 -m json.tool`.
- Python: `json.loads`, `json.dumps(…, indent=2, ensure_ascii=False)`; JavaScript: `JSON.parse`, `JSON.stringify`.
- `fetch` con `async`/`await`, `risposta.ok`, `risposta.json()`, `try`/`catch`. Serve un server: da `file://` il browser blocca le richieste.

## Esercizi guidati

::: esercizio strati | Quale strato?
A quale strato appartiene: (a) la regola «una fattura non può avere importo negativo»; (b) il colore rosso dei ticket urgenti; (c) la tabella dei clienti; (d) il controllo che l'utente possa vedere quella fattura?
::: soluzione
(a) Logica (nel backend; nel frontend al massimo come comodità). (b) Presentazione. (c) Dati. (d) Logica, nel backend: è un controllo di sicurezza (Lezione 58).
::: fine

::: esercizio json-errori | Correggi il JSON
Trova gli errori: `{'id': 1, "titolo": "Stampante", "chiuso": False, "note": "verificare toner",}`.
::: soluzione
Chiave `'id'` con apici singoli (servono le doppie); `False` maiuscolo (in JSON è `false`); virgola dopo l'ultimo elemento. Corretto: `{"id": 1, "titolo": "Stampante", "chiuso": false, "note": "verificare toner"}`.
::: fine

::: esercizio dove | Frontend o backend?
Un campo «quantità» non deve accettare numeri negativi. Dove metti il controllo?
::: soluzione
In entrambi: nel frontend (per esempio `min="0"` sul campo e un messaggio immediato) per comodità dell'utente; nel backend per sicurezza, perché qualsiasi richiesta può arrivare modificata. Se ne fai uno solo, deve essere quello nel backend.
::: fine

## Esercizi autonomi

::: esercizio conteggio-json | Riepilogo da JSON
Scrivi in Python una funzione che, dal file `ticket.json`, restituisca un dizionario con il numero di ticket per stato, per esempio `{"aperto": 1, "in corso": 1, "chiuso": 1}`, e lo salvi in `riepilogo.json`.
::: soluzione
```python
import json
from collections import Counter
from pathlib import Path

def riepilogo(percorso):
    ticket = json.loads(Path(percorso).read_text(encoding="utf-8"))
    return dict(Counter(t["stato"] for t in ticket))

dati = riepilogo("ticket.json")
Path("riepilogo.json").write_text(json.dumps(dati, indent=2, ensure_ascii=False), encoding="utf-8")
print(dati)
```
::: fine

::: esercizio file-locale | Il fetch che non va
Apri `index.html` con un doppio clic e la pagina dice «Impossibile caricare i dati: Failed to fetch». Perché, e come risolvi?
::: soluzione
Aperta da file (`file://`), la pagina non ha un'origine web, e il browser blocca per sicurezza le richieste `fetch` verso altri file del disco: in console compare un errore che cita la politica CORS. Si risolve servendo la cartella con un piccolo server web, per esempio `python3 -m http.server 8000`, e aprendo `http://localhost:8000`.
::: fine

## Laboratorio

Obiettivo: lo stesso file JSON letto e scritto da Python e mostrato da una pagina con `fetch`. Tempo: 100 minuti.

**Parte 1 — il file JSON (20 minuti).**

1. In una cartella `ticket-json` crea `ticket.json` con i tre ticket degli esempi.
2. Verificalo con `python3 -m json.tool ticket.json`. Poi aggiungi apposta una virgola dopo l'ultimo elemento e rilancia: leggi il messaggio con riga e colonna, e correggi.

**Parte 2 — Python (25 minuti).**

3. Scrivi lo script degli esempi pratici ed eseguilo due volte: cosa succede al ticket con id 4? Come lo eviteresti?
4. Scrivi la funzione dell'esercizio autonomo «Riepilogo da JSON».

**Parte 3 — la pagina (35 minuti).**

5. Crea `index.html` e `carica.js`. Apri prima `index.html` con un doppio clic: leggi l'errore nella pagina e in console.
6. Ora avvia `python3 -m http.server 8000` nella cartella e apri `http://localhost:8000`. In F12 → *Rete* trovi la richiesta a `ticket.json`: guarda la risposta e le intestazioni (`Content-Type`).
7. Rinomina `ticket.json` e ricarica: quale messaggio compare? Rimetti il nome giusto.

**Parte 4 — lo schema (20 minuti).** Disegna lo schema dei tre strati dell'applicazione che costruirai nelle prossime lezioni (il mini helpdesk del progetto P13): cosa va nel browser, cosa nel server, cosa nel database, quali dati passano in JSON. Mettilo nel README del repository.

::: esercizio lab-json | Le domande del laboratorio
Rispondi: cosa è successo al punto 3 eseguendo due volte lo script? Quale codice HTTP hai visto al punto 7?
::: soluzione
Al punto 3 il ticket con id 4 viene aggiunto **due volte**, con lo stesso id: lo script non controlla se esiste già. Si evita calcolando il nuovo id come il massimo esistente più uno, o controllando prima con `any(t["id"] == 4 for t in ticket)`; nei database ci pensa la chiave primaria (Lezione 64). Al punto 7 il server risponde **404**: `risposta.ok` è falso, la funzione lancia l'errore e la pagina mostra «errore HTTP 404».
::: fine

## Verifica finale

::: quiz l60

## Collegamenti

- Argomenti: [Come funziona un'applicazione](#/topic/E01), [Frontend e backend](#/topic/E02), [JSON](#/topic/E06).
- Prima: [HTTP](#/lesson/l09), [file ed errori in Python](#/lesson/l28), [JavaScript](#/lesson/l59).
- Dopo: [pagine interattive e responsive](#/lesson/l61).
