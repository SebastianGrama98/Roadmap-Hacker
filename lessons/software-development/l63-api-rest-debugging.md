---
id: l63
order: 63
title: API REST e debugging delle applicazioni
category: E
topics: E05, E15
level: 2
minutes: 150
objectives: Progettare un'API REST con risorse, metodi e codici di stato | Restituire e ricevere JSON con Flask | Validare i dati in ingresso e rispondere con errori chiari | Provare un'API con curl e dal browser | Documentare un'API in modo utilizzabile | Trovare un errore usando log, codici di stato e strumenti del browser
---

Il mini helpdesk ha le sue pagine. Ora gli aggiungi una **API**: indirizzi che rispondono con dati JSON invece che con HTML, così che il cruscotto della Lezione 61, uno script Python o un'altra applicazione possano leggere e modificare i ticket. E impari a fare ciò che occupa metà del tempo di chi sviluppa: capire **perché qualcosa non funziona**.

## Perché ti serve

Le API collegano tutto: il gestionale al sito, l'app del telefono al server, gli strumenti di monitoraggio ai sistemi, i servizi cloud tra loro (Lezione 52). Saperne progettare una piccola, e soprattutto saperne **usare e diagnosticare** una, è utile in ogni ruolo IT. Un sistemista che sa leggere «risponde 401» o «risponde 500» e sa dove guardare risolve in minuti ciò che altri rimbalzano per giorni.

## Spiegazione da zero

**REST** è uno stile per progettare API web. Le idee principali:

1. il sistema è fatto di **risorse** (ticket, utenti, ordini), ognuna con un indirizzo: `/api/ticket` è l'insieme dei ticket, `/api/ticket/2` il ticket 2;
2. **cosa** fare lo dice il **metodo** HTTP, non l'indirizzo: non si scrive `/api/chiudiTicket?id=2`, ma `PATCH /api/ticket/2`;
3. **com'è andata** lo dice il **codice di stato**;
4. i dati viaggiano in **JSON**.

## Concetti fondamentali

### Metodi e indirizzi

| Richiesta | Significato | Risposta tipica |
| --- | --- | --- |
| `GET /api/ticket` | elenco dei ticket | 200 con un array JSON |
| `GET /api/ticket/2` | il ticket 2 | 200 con l'oggetto, o 404 |
| `POST /api/ticket` | crea un ticket con i dati nel corpo | 201 con il ticket creato |
| `PATCH /api/ticket/2` | modifica **alcuni** campi del ticket 2 | 200 con il ticket aggiornato |
| `PUT /api/ticket/2` | sostituisce **tutto** il ticket 2 | 200 |
| `DELETE /api/ticket/2` | cancella il ticket 2 | 204 (nessun contenuto) |

GET non deve mai modificare nulla: i browser, i motori di ricerca e i sistemi di cache si sentono liberi di ripeterlo. GET, PUT e DELETE sono **idempotenti**: ripeterli dà lo stesso risultato; POST no (due POST creano due ticket).

### I codici di stato che contano

| Codice | Significato | Quando |
| --- | --- | --- |
| 200 | OK | lettura o modifica riuscita |
| 201 | Created | risorsa creata |
| 204 | No Content | riuscito, niente da restituire |
| 400 | Bad Request | dati mancanti o non validi |
| 401 | Unauthorized | non autenticato (manca o è scaduto l'accesso) |
| 403 | Forbidden | autenticato, ma senza permesso |
| 404 | Not Found | risorsa inesistente |
| 405 | Method Not Allowed | metodo non previsto per quell'indirizzo |
| 409 | Conflict | conflitto con lo stato attuale (per esempio un nome già usato) |
| 500 | Internal Server Error | errore nel codice del server |

La prima cifra dice già molto: **2xx** tutto bene, **4xx** il problema è nella richiesta (di chi chiama), **5xx** il problema è nel server. Un sistemista che legge un 5xx nei log sa che deve guardare l'applicazione, non l'utente.

### L'API in Flask

`jsonify` trasforma dizionari e liste in una risposta JSON con l'intestazione giusta; `request.get_json(silent=True)` legge il corpo JSON della richiesta (restituisce `None` se manca o non è valido). Una funzione può restituire anche il codice di stato: `return jsonify(t), 201`.

```python
from flask import jsonify

# ------------------------------------------------ API JSON
@app.get("/api/ticket")
def api_elenco():
    return jsonify(TICKET)


@app.get("/api/ticket/<int:tid>")
def api_dettaglio(tid):
    return jsonify(trova_ticket(tid))


@app.post("/api/ticket")
def api_crea():
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict):
        return jsonify({"errori": ["Corpo JSON mancante o non valido."]}), 400
    errori = valida(dati)
    if errori:
        return jsonify({"errori": errori}), 400
    nuovo_id = max((t["id"] for t in TICKET), default=0) + 1
    t = {"id": nuovo_id, "titolo": dati["titolo"].strip(), "descrizione": str(dati.get("descrizione", "")).strip(),
         "priorita": dati["priorita"], "stato": "aperto"}
    TICKET.append(t)
    return jsonify(t), 201


@app.patch("/api/ticket/<int:tid>")
def api_aggiorna(tid):
    t = trova_ticket(tid)
    dati = request.get_json(silent=True) or {}
    if dati.get("stato") not in STATI:
        return jsonify({"errori": ["Stato non valido."]}), 400
    t["stato"] = dati["stato"]
    return jsonify(t)


@app.errorhandler(404)
def non_trovato(e):
    if request.path.startswith("/api/"):
        return jsonify({"errore": "non trovato"}), 404
    return "<h1>Non trovato</h1>", 404
```

Nota tre scelte: la **stessa** funzione `valida` della Lezione 62 controlla i dati delle pagine e dell'API (una regola, un posto); gli errori sono restituiti come JSON con un elenco leggibile; il gestore del 404 risponde in JSON alle richieste dell'API e in HTML alle pagine.

### Provare un'API con curl

```bash
curl -s http://127.0.0.1:5000/api/ticket
curl -s http://127.0.0.1:5000/api/ticket/2
curl -s -X POST http://127.0.0.1:5000/api/ticket -H "Content-Type: application/json" -d '{"titolo": "VPN non si collega", "priorita": "alta"}'
curl -s -X PATCH http://127.0.0.1:5000/api/ticket/1 -H "Content-Type: application/json" -d '{"stato": "chiuso"}'
curl -i http://127.0.0.1:5000/api/ticket/99
```

`-X` sceglie il metodo, `-H` aggiunge un'intestazione, `-d` manda il corpo, `-i` mostra anche codice di stato e intestazioni della risposta, `-v` tutto lo scambio. Su Windows, in PowerShell, `curl.exe` funziona allo stesso modo ma le virgolette del JSON vanno gestite con attenzione; in alternativa c'è `Invoke-RestMethod`.

### Documentare l'API

Un'API senza documentazione è inutilizzabile da chiunque non l'abbia scritta. Il minimo, nel README:

| Metodo e indirizzo | Corpo | Risposte |
| --- | --- | --- |
| `GET /api/ticket` | — | 200: array di ticket |
| `GET /api/ticket/{id}` | — | 200: ticket; 404 |
| `POST /api/ticket` | `{"titolo": "…", "priorita": "bassa\|media\|alta", "descrizione": "…"}` | 201: ticket creato; 400: `{"errori": […]}` |
| `PATCH /api/ticket/{id}` | `{"stato": "aperto\|in corso\|chiuso"}` | 200: ticket aggiornato; 400; 404 |

con un esempio di richiesta e di risposta per ciascuno. Per API più grandi esiste lo standard **OpenAPI**, che descrive l'API in un file leggibile anche dai programmi.

### Il metodo del debugging

Quando qualcosa non funziona, si procede come nella diagnosi di rete (Lezione 6): **dal sintomo alle prove, un livello alla volta**.

1. **Riproduci** il problema in modo affidabile: quali passi, quali dati.
2. **Guarda il codice di stato** (F12 → *Rete*, o `curl -i`): 4xx o 5xx?
3. **Leggi i log**: con un 500 il terminale di Flask mostra la **traccia** (*traceback*); leggila dal basso: l'ultima riga dice il tipo di errore, quelle sopra in quale riga del **tuo** file è successo.
4. **Isola**: il problema è nel browser (errore in console), nella richiesta (corpo o intestazioni sbagliati), nel server (eccezione), nei dati?
5. **Un'ipotesi alla volta**, verificata con una prova; non cambiare dieci cose insieme.
6. **Correggi e riprova** il caso iniziale, poi un caso vicino.

I log si scrivono con `app.logger.info(…)` o `app.logger.warning(…)`, e restano utili anche dopo la correzione: per esempio, registrare ogni creazione di ticket.

## Esempi pratici

Il cruscotto della Lezione 61 che legge l'API invece del file: copia `cruscotto.js`, `stile.css` e la pagina dentro la cartella `static/cruscotto/` del progetto Flask, e cambia l'indirizzo nel `fetch`:

```javascript
const risposta = await fetch("/api/ticket");
```

I ticket dell'API non hanno il campo `tag`: nel cruscotto sostituisci `t.tag` con `(t.tag ?? [])` (in `filtra` e in `creaScheda`). L'operatore `??` usa il valore a destra quando quello a sinistra è `null` o `undefined`. Apri `http://127.0.0.1:5000/static/cruscotto/index.html`: stessa pagina, dati vivi.

## Nella vita reale

::: vitareale
Un'integrazione tra il sito di un'azienda e il gestionale smette di creare gli ordini. Il sito dice «errore», il fornitore del gestionale dice «da noi funziona». Il tecnico ripete la chiamata con `curl -i` usando gli stessi dati: risposta **400** con `{"errori": ["Il campo cap deve avere 5 cifre"]}`. Il sito aveva iniziato a mandare il CAP come numero, perdendo lo zero iniziale di `00184`. Nessuno dei due sistemi era «rotto»: lo era il contratto tra i due. Il messaggio d'errore chiaro dell'API ha trasformato un rimpallo di settimane in una correzione di dieci minuti.
:::

## Schema riassuntivo

- REST: risorse con indirizzi (nomi, non verbi), metodi HTTP per le azioni, codici di stato per gli esiti, JSON per i dati.
- GET legge e non modifica; POST crea (201); PATCH modifica in parte; PUT sostituisce; DELETE cancella (204). GET, PUT, DELETE idempotenti.
- 2xx bene, 4xx problema della richiesta (400, 401, 403, 404, 405, 409), 5xx problema del server.
- Flask: `jsonify`, `request.get_json(silent=True)`, `return dati, codice`, `@app.errorhandler(404)`; la stessa validazione per pagine e API.
- curl: `-X`, `-H "Content-Type: application/json"`, `-d`, `-i`, `-v`.
- Documentazione: metodo, indirizzo, corpo, risposte, esempi; OpenAPI per le API grandi.
- Debugging: riproduci, codice di stato, log e traceback (dal basso), isola, un'ipotesi alla volta, verifica.

## Esercizi guidati

::: esercizio rest | Progetta gli indirizzi
Per i commenti dei ticket, scrivi metodo e indirizzo per: elencare i commenti del ticket 5; aggiungerne uno; cancellare il commento 12 del ticket 5.
::: soluzione
`GET /api/ticket/5/commenti`; `POST /api/ticket/5/commenti` con il testo nel corpo (risposta 201); `DELETE /api/ticket/5/commenti/12` (risposta 204). Nessun verbo negli indirizzi: l'azione la dice il metodo.
::: fine

::: esercizio codici | Quale codice?
Quale codice restituisci se: (a) manca il titolo; (b) l'utente non ha fatto l'accesso; (c) l'utente ha fatto l'accesso ma il ticket è di un altro reparto; (d) il codice va in errore per un bug?
::: soluzione
(a) 400. (b) 401. (c) 403 (o 404, se non vuoi nemmeno rivelare che il ticket esiste). (d) 500, che non va mai costruito apposta: è ciò che succede quando un'eccezione non è gestita, e va corretto.
::: fine

::: esercizio traceback | Leggi la traccia
L'ultima riga di una traccia è `KeyError: 'priorita'` e, poco sopra, `File "app.py", line 58, in api_crea`. Qual è l'ipotesi più probabile?
::: soluzione
Alla riga 58 di `api_crea` il codice legge `dati["priorita"]`, ma la richiesta non conteneva il campo: la validazione non è avvenuta prima di usarlo, oppure non controlla quel campo. Si riproduce con curl mandando un JSON senza `priorita`, si corregge facendo validare prima (o usando `dati.get`) e si verifica che ora la risposta sia **400** con un messaggio chiaro, non 500.
::: fine

## Esercizi autonomi

::: esercizio delete | Cancellare un ticket
Aggiungi `DELETE /api/ticket/<id>`: 204 se cancellato, 404 se non esiste.
::: soluzione
```python
@app.delete("/api/ticket/<int:tid>")
def api_cancella(tid):
    t = trova_ticket(tid)
    TICKET.remove(t)
    return "", 204
```
`trova_ticket` restituisce già 404 se il ticket non esiste. Prova con `curl -i -X DELETE http://127.0.0.1:5000/api/ticket/2`, poi ripeti: la seconda volta deve rispondere 404. In un'applicazione vera, cancellare richiede permessi precisi (Lezione 65) e spesso si preferisce segnare come «archiviato».
::: fine

::: esercizio script | Un client in Python
Scrivi uno script che usa l'API per stampare i titoli dei ticket ad alta priorità non chiusi, usando solo la libreria standard.
::: soluzione
```python
import json
from urllib.request import urlopen

with urlopen("http://127.0.0.1:5000/api/ticket") as risposta:
    ticket = json.load(risposta)

for t in ticket:
    if t["priorita"] == "alta" and t["stato"] != "chiuso":
        print(f"#{t['id']} {t['titolo']}")
```
Per API più complesse si usa di solito la libreria `requests` (`pip install requests`), più comoda per intestazioni, autenticazione e corpi JSON.
::: fine

## Laboratorio

Obiettivo: l'API del mini helpdesk, provata, documentata e usata dal cruscotto, più un guasto da diagnosticare. Tempo: 110 minuti.

**Parte 1 — l'API (35 minuti).**

1. Aggiungi ad `app.py` l'importazione di `jsonify` e le funzioni dei concetti fondamentali.
2. Prova tutte le richieste curl della lezione, guardando i codici con `-i`.
3. Prova i casi d'errore: corpo vuoto, JSON non valido (`-d '{titolo:'`), priorità sbagliata, ticket inesistente, metodo sbagliato (`curl -i -X DELETE …` prima di aver fatto l'esercizio autonomo).

**Parte 2 — il cruscotto sull'API (25 minuti).** Segui l'esempio pratico. Crea un ticket con curl e ricarica il cruscotto: compare?

**Parte 3 — la caccia all'errore (30 minuti).** Chiedi a qualcuno, oppure fallo tu dimenticandotene per un giorno, di introdurre **uno** di questi errori: un nome di campo sbagliato in `api_crea`, `return jsonify(t), 210` invece di 201, un indirizzo sbagliato nel `fetch` del cruscotto. Poi trovalo con il metodo del debugging, annotando ogni passo: sintomo, codice di stato, log, ipotesi, prova.

**Parte 4 — la documentazione (20 minuti).** Scrivi nel README la tabella dell'API con un esempio per ogni chiamata. Commit: «Mini helpdesk: API REST e cruscotto».

::: esercizio lab-api | Le domande del laboratorio
Rispondi: cosa ha restituito il JSON non valido al punto 3, e perché non un 500? Nella Parte 3, quale passo del metodo ti ha portato più vicino all'errore?
::: soluzione
Con il JSON non valido `get_json(silent=True)` restituisce `None`, il controllo `isinstance(dati, dict)` lo intercetta e la risposta è **400** con un messaggio. Senza `silent=True` e senza controllo, il codice si sarebbe rotto più avanti con un 500. Nella Parte 3 il passo decisivo è di solito il **codice di stato** insieme ai **log**: un 404 nel cruscotto porta subito all'indirizzo del `fetch`, un 500 alla traccia nel terminale, un 210 lo vedi in F12 → *Rete*.
::: fine

## Verifica finale

::: quiz l63

## Collegamenti

- Argomenti: [API REST](#/topic/E05), [Debugging delle applicazioni](#/topic/E15). Progetto: [P13 · Applicazione web con database](#/project/P13).
- Prima: [HTTP](#/lesson/l09), [Python per l'automazione](#/lesson/l44), [frontend, backend e JSON](#/lesson/l60), [Flask](#/lesson/l62).
- Dopo: [database nelle applicazioni](#/lesson/l64).
