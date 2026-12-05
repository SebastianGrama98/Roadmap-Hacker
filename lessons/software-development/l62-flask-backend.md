---
id: l62
order: 62
title: Flask: il backend in Python
category: E
topics: E04
level: 2
minutes: 210
objectives: Preparare un ambiente virtuale e installare Flask | Definire rotte con parametri e metodi HTTP | Generare pagine con i modelli Jinja ed ereditarietà | Ricevere e validare i dati di un modulo | Applicare lo schema invio, reindirizzamento, visualizzazione | Usare la modalità di debug sapendo perché non va mai in produzione
---

Finora il server si limitava a consegnare file (nginx, `http.server`). Oggi scrivi un **backend vero**: un programma Python che riceve le richieste, decide cosa fare e costruisce le risposte. Usi **Flask**, un framework web leggero e molto diffuso, ideale per imparare perché mostra chiaramente ogni pezzo. Parti dal mini helpdesk del progetto P13: elenco dei ticket, dettaglio, modulo per aprirne uno nuovo.

## Perché ti serve

Con un backend scritto da te capisci davvero come funzionano le applicazioni che gestirai o proteggerai: dove nascono i controlli, dove vanno i dati, perché un errore diventa una pagina 500. E Flask serve anche a un sistemista: piccoli strumenti interni, un pannello per vedere lo stato dei backup, una pagina che riceve i dati di un sensore (Fase 4, modulo embedded).

## Spiegazione da zero

Un'applicazione Flask associa **rotte** (percorsi come `/` o `/ticket/2`) a **funzioni Python**. Quando arriva una richiesta, Flask chiama la funzione giusta e manda al browser ciò che restituisce.

```python
from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return "Ciao dal mini helpdesk!"
```

`@app.route("/")` è un **decoratore**: dice a Flask «quando qualcuno chiede `/`, esegui la funzione qui sotto». La funzione restituisce il corpo della risposta.

Per non mescolare le librerie dei progetti, ogni progetto Python ha il suo **ambiente virtuale**, una cartella con il suo Python e i suoi pacchetti:

```bash
sudo apt install python3-venv
mkdir mini-helpdesk && cd mini-helpdesk
python3 -m venv .venv
source .venv/bin/activate
pip install flask
```

Su Windows l'attivazione è `.venv\Scripts\Activate.ps1` in PowerShell. Quando l'ambiente è attivo, il prompt mostra `(.venv)`. La cartella `.venv` non va nel repository: si mette nel `.gitignore`, e le dipendenze si annotano con `pip freeze > requirements.txt`.

## Concetti fondamentali

### Rotte, parametri e metodi

```python
@app.route("/ticket/<int:tid>")
def dettaglio(tid):
    ...

@app.route("/nuovo", methods=["GET", "POST"])
def nuovo():
    ...
```

- `<int:tid>` è un **parametro** nel percorso: per `/ticket/2`, Flask chiama `dettaglio(tid=2)`; con `/ticket/abc` risponde 404 da solo, perché `int:` accetta solo numeri.
- Di serie una rotta risponde solo a **GET**; per ricevere un modulo serve anche **POST**.
- I parametri dopo il `?` (per esempio `/?stato=aperto`) si leggono con `request.args.get("stato")`; i campi di un modulo inviato in POST con `request.form`.

Avvio dell'applicazione, con il file `app.py`:

```bash
flask --app app run --debug
```

Si apre su `http://127.0.0.1:5000`. Con `--debug` l'applicazione si ricarica da sola a ogni modifica del codice e, in caso di errore, mostra una pagina dettagliata.

::: attenzione La modalità di debug solo sul tuo computer
La pagina di errore della modalità di debug contiene un **debugger interattivo** che permette di eseguire codice Python sul server. Su un'applicazione raggiungibile da altri sarebbe un accesso completo alla macchina. La modalità di debug si usa solo in sviluppo, in locale; in produzione si usa un server WSGI vero (per esempio Gunicorn) dietro nginx, e mai `--debug`.
:::

### I modelli Jinja

Scrivere l'HTML dentro le stringhe Python diventa presto illeggibile. Flask usa i **modelli** (*template*) di **Jinja**: file HTML nella cartella `templates/`, con segnaposto per i dati.

| Sintassi | Significato |
| --- | --- |
| `{{ t['titolo'] }}` | inserisce un valore, **con l'escape automatico** dei caratteri HTML |
| `{% for t in ticket %} … {% else %} … {% endfor %}` | ciclo, con il ramo `else` se l'elenco è vuoto |
| `{% if stato %} … {% endif %}` | condizione |
| `{% extends "base.html" %}` e `{% block contenuto %}` | ereditarietà: una pagina base con le parti comuni |
| `{{ url_for('dettaglio', tid=2) }}` | costruisce l'indirizzo di una rotta dal nome della funzione |

L'**escape automatico** è una protezione importante: se un titolo contiene `<script>`, Jinja lo trasforma in testo innocuo (`&lt;script&gt;`). È la difesa contro l'XSS della Lezione 59, già attiva. `url_for` evita di scrivere gli indirizzi a mano: se cambi una rotta, i collegamenti si aggiornano da soli.

### Moduli: validare e reindirizzare

Lo schema corretto per un modulo si chiama **Post/Redirect/Get**:

1. `GET /nuovo` mostra il modulo vuoto;
2. `POST /nuovo` riceve i dati e li **valida sul server**;
3. se ci sono errori, mostra di nuovo il modulo con i messaggi e i valori già inseriti;
4. se va tutto bene, salva e risponde con un **reindirizzamento** (codice 302) alla pagina del nuovo ticket.

Il reindirizzamento evita che, ricaricando la pagina, il browser invii di nuovo il modulo creando un doppione.

## Esempi pratici

La struttura del progetto:

```text
mini-helpdesk/
├── app.py
├── templates/
│   ├── base.html
│   ├── elenco.html
│   ├── dettaglio.html
│   └── nuovo.html
└── .venv/            (non va nel repository)
```

Il file `app.py`, con i ticket in una lista in memoria (nella Lezione 64 passeranno a un database):

```python
"""Mini helpdesk, versione 1: i ticket stanno in una lista in memoria."""
from flask import Flask, abort, redirect, render_template, request, url_for

PRIORITA = ("bassa", "media", "alta")
STATI = ("aperto", "in corso", "chiuso")

app = Flask(__name__)

TICKET = [
    {"id": 1, "titolo": "Stampante del magazzino ferma", "descrizione": "Errore carta inceppata",
     "priorita": "media", "stato": "aperto"},
    {"id": 2, "titolo": "Nuovo account per Laura", "descrizione": "Assunta da lunedì, reparto acquisti",
     "priorita": "alta", "stato": "in corso"},
]


def trova_ticket(tid):
    for t in TICKET:
        if t["id"] == tid:
            return t
    abort(404)


def valida(dati):
    errori = []
    if not str(dati.get("titolo", "")).strip():
        errori.append("Il titolo è obbligatorio.")
    if dati.get("priorita") not in PRIORITA:
        errori.append("Priorità non valida.")
    return errori


@app.route("/")
def elenco():
    stato = request.args.get("stato", "")
    ticket = [t for t in TICKET if stato not in STATI or t["stato"] == stato]
    return render_template("elenco.html", ticket=ticket, stato=stato, stati=STATI)


@app.route("/ticket/<int:tid>")
def dettaglio(tid):
    return render_template("dettaglio.html", t=trova_ticket(tid))


@app.route("/nuovo", methods=["GET", "POST"])
def nuovo():
    errori = []
    if request.method == "POST":
        errori = valida(request.form)
        if not errori:
            nuovo_id = max((t["id"] for t in TICKET), default=0) + 1
            TICKET.append({"id": nuovo_id, "titolo": request.form["titolo"].strip(),
                           "descrizione": request.form.get("descrizione", "").strip(),
                           "priorita": request.form["priorita"], "stato": "aperto"})
            return redirect(url_for("dettaglio", tid=nuovo_id))
    return render_template("nuovo.html", errori=errori, form=request.form, priorita=PRIORITA)
```

La funzione `valida` riceve un oggetto con il metodo `get` (il modulo, e nella prossima lezione un dizionario JSON): la stessa regola per tutte le strade d'ingresso.

`templates/base.html`:

```html
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block titolo %}Mini helpdesk{% endblock %}</title>
</head>
<body>
  <header>
    <a href="{{ url_for('elenco') }}">Mini helpdesk</a> · <a href="{{ url_for('nuovo') }}">Nuovo ticket</a>
  </header>
  <main>
    {% block contenuto %}{% endblock %}
  </main>
</body>
</html>
```

`templates/elenco.html`:

```html
{% extends "base.html" %}
{% block contenuto %}
<h1>Ticket</h1>
<p>
  <a href="{{ url_for('elenco') }}">Tutti</a>
  {% for s in stati %} · <a href="{{ url_for('elenco', stato=s) }}">{{ s }}</a>{% endfor %}
</p>
<ul>
  {% for t in ticket %}
    <li><a href="{{ url_for('dettaglio', tid=t['id']) }}">#{{ t['id'] }} {{ t['titolo'] }}</a>
        — {{ t['stato'] }}, priorità {{ t['priorita'] }}</li>
  {% else %}
    <li>Nessun ticket.</li>
  {% endfor %}
</ul>
{% endblock %}
```

`templates/dettaglio.html`:

```html
{% extends "base.html" %}
{% block titolo %}#{{ t['id'] }} · Mini helpdesk{% endblock %}
{% block contenuto %}
<h1>#{{ t['id'] }} {{ t['titolo'] }}</h1>
<p>Priorità <strong>{{ t['priorita'] }}</strong> · stato <strong>{{ t['stato'] }}</strong></p>
<p>{{ t['descrizione'] }}</p>
{% endblock %}
```

`templates/nuovo.html`:

```html
{% extends "base.html" %}
{% block titolo %}Nuovo ticket · Mini helpdesk{% endblock %}
{% block contenuto %}
<h1>Nuovo ticket</h1>
{% for e in errori %}<p class="errore">{{ e }}</p>{% endfor %}
<form method="post">
  <label for="titolo">Titolo</label>
  <input id="titolo" name="titolo" value="{{ form.get('titolo', '') }}" required maxlength="120">
  <label for="descrizione">Descrizione</label>
  <textarea id="descrizione" name="descrizione" rows="5">{{ form.get('descrizione', '') }}</textarea>
  <label for="priorita">Priorità</label>
  <select id="priorita" name="priorita">
    {% for p in priorita %}<option {% if p == form.get('priorita', 'media') %}selected{% endif %}>{{ p }}</option>{% endfor %}
  </select>
  <button>Crea ticket</button>
</form>
{% endblock %}
```

Nel modulo, `required` e `maxlength` sono i controlli di comodità del browser; quelli che contano sono in `valida`, sul server.

## Nella vita reale

::: vitareale
Un piccolo studio commissiona un portale per prenotare le sale riunioni. Lo sviluppatore, per comodità, lo pubblica lasciando la modalità di debug attiva. Mesi dopo, un errore su una pagina mostra a un visitatore la schermata di debug con il debugger interattivo: da lì si potrebbero eseguire comandi sul server. Fortunatamente lo nota un consulente durante una verifica e lo segnala. La correzione richiede dieci minuti (debug spento, Gunicorn dietro nginx, pagine d'errore generiche), ma la lezione resta: le impostazioni di sviluppo non devono mai arrivare in produzione, e una lista di controllo per la pubblicazione lo impedisce.
:::

## Schema riassuntivo

- Ambiente virtuale per ogni progetto: `python3 -m venv .venv`, attivazione, `pip install flask`, `requirements.txt`; `.venv` fuori dal repository.
- Rotte con `@app.route`; parametri `<int:tid>`; `methods=["GET", "POST"]`; `request.args` e `request.form`.
- `flask --app app run --debug` solo in sviluppo: il debugger permette di eseguire codice.
- Jinja: `{{ }}` con escape automatico, `{% for %}…{% else %}`, `{% if %}`, `extends` e `block`, `url_for`.
- Moduli: validazione sul server, messaggi d'errore con i valori già inseriti, poi Post/Redirect/Get.
- `abort(404)` per le risorse che non esistono.

## Esercizi guidati

::: esercizio rotte | Quale funzione risponde?
Con le rotte del mini helpdesk, chi risponde a: (a) `GET /`; (b) `GET /ticket/2`; (c) `GET /ticket/due`; (d) `POST /nuovo`; (e) `POST /`?
::: soluzione
(a) `elenco`. (b) `dettaglio(tid=2)`. (c) Nessuna: `int:` non accetta testo, Flask risponde 404. (d) `nuovo`, nel ramo `POST`. (e) Nessuna: la rotta `/` accetta solo GET, Flask risponde **405** (metodo non consentito).
::: fine

::: esercizio prg | Perché il reindirizzamento?
Cosa succederebbe se, dopo aver salvato il ticket, `nuovo` restituisse direttamente la pagina del dettaglio invece di un `redirect`, e l'utente premesse F5?
::: soluzione
Il browser chiederebbe di **inviare di nuovo il modulo**: la richiesta POST verrebbe ripetuta e il ticket creato due volte. Con il reindirizzamento, l'ultima richiesta è un GET alla pagina del dettaglio, e ricaricarla non crea nulla.
::: fine

::: esercizio escape | L'escape automatico
Un utente crea un ticket con titolo `<script>alert(1)</script>`. Cosa vede nella pagina del dettaglio, e perché?
::: soluzione
Vede il testo `<script>alert(1)</script>` scritto così com'è: Jinja trasforma `<` e `>` in `&lt;` e `&gt;`, e il browser li mostra come caratteri invece di eseguirli. L'escape si disattiva solo con il filtro `|safe`, da usare esclusivamente con HTML scritto da te.
::: fine

## Esercizi autonomi

::: esercizio chiudi | Il pulsante «Cambia stato»
Aggiungi alla pagina del dettaglio un piccolo modulo con un menu degli stati e un pulsante, e una rotta `POST /ticket/<int:tid>/stato` che aggiorna lo stato e reindirizza al dettaglio. Uno stato non valido deve dare errore 400.
::: soluzione
```python
@app.post("/ticket/<int:tid>/stato")
def cambia_stato(tid):
    t = trova_ticket(tid)
    stato = request.form.get("stato")
    if stato not in STATI:
        abort(400)
    t["stato"] = stato
    return redirect(url_for("dettaglio", tid=tid))
```
Nel modello: un `<form method="post" action="{{ url_for('cambia_stato', tid=t['id']) }}">` con un `<select name="stato">` e un `<button>`. `@app.post` è la forma breve di `@app.route(…, methods=["POST"])`; per passare l'elenco degli stati al modello, aggiungi `stati=STATI` nel `render_template` del dettaglio.
::: fine

::: esercizio memoria | Dove sono finiti?
Crei tre ticket, poi modifichi una riga di `app.py` e salvi. I tre ticket sono spariti. Perché?
::: soluzione
In modalità di debug Flask **riavvia** l'applicazione a ogni modifica del codice, e la lista `TICKET` vive nella memoria del processo: al riavvio si riparte dai due ticket scritti nel codice. Per conservare i dati servono un file o, meglio, un database: è il tema della Lezione 64.
::: fine

## Laboratorio

Obiettivo: il mini helpdesk versione 1 funzionante, nel repository del progetto P13. Tempo: 150 minuti in due sessioni. Lavora nella VM Ubuntu Desktop (o sul PC, adattando i comandi di attivazione).

**Parte 1 — l'ambiente (20 minuti).**

1. Crea la cartella e l'ambiente virtuale, attivalo e installa Flask come nella spiegazione.
2. Scrivi l'applicazione minima «Ciao dal mini helpdesk!» e avviala con `flask --app app run --debug`. Apri `http://127.0.0.1:5000`.
3. Crea un `.gitignore` con `.venv/` e `__pycache__/`, e `pip freeze > requirements.txt`.

**Parte 2 — il mini helpdesk (60 minuti).**

4. Scrivi `app.py` e i quattro modelli degli esempi pratici.
5. Prova: elenco, filtri per stato, dettaglio, creazione di un ticket. Prova anche un ticket senza titolo (togli per un momento `required` dal campo con gli strumenti per sviluppatori, per vedere la validazione del server).
6. Visita `/ticket/999` e `/ticket/abc`: cosa ottieni? In F12 → *Rete* guarda i codici di stato.

**Parte 3 — estensioni (40 minuti).**

7. Realizza il cambio di stato dell'esercizio autonomo.
8. Aggiungi una cartella `static` con il foglio di stile delle schede della Lezione 61 e collegalo in `base.html` con `{{ url_for('static', filename='stile.css') }}`.

**Parte 4 — l'errore voluto (30 minuti).**

9. Introduci un errore: in `dettaglio`, scrivi `t["titoloo"]` in una riga di prova prima del `return`. Apri un dettaglio: leggi la pagina di debug, trova la riga e il tipo di errore. Poi correggi.
10. Ora avvia **senza** `--debug` e ripeti l'errore: cosa vede l'utente? E nel terminale?

Fai il commit: «Mini helpdesk v1: elenco, dettaglio, nuovo ticket».

::: esercizio lab-flask | Le domande del laboratorio
Rispondi: quali codici hai visto al punto 6? Cosa cambia tra i punti 9 e 10, e perché è giusto così?
::: soluzione
`/ticket/999` → **404** (la rotta corrisponde, ma `trova_ticket` chiama `abort(404)`); `/ticket/abc` → **404** (nessuna rotta accetta testo dopo `/ticket/`). Al punto 9 la pagina di debug mostra la traccia completa con `KeyError: 'titoloo'` e il debugger; al punto 10 l'utente vede solo «Internal Server Error» (codice **500**), mentre i dettagli finiscono nel terminale, cioè nei log del server. È giusto: l'utente non deve vedere dettagli interni (Security Misconfiguration, Lezione 58), il tecnico li trova nei log.
::: fine

## Verifica finale

::: quiz l62

## Collegamenti

- Argomento: [Python per il backend](#/topic/E04). Progetto: [P13 · Applicazione web con database](#/project/P13).
- Prima: [funzioni Python](#/lesson/l26), [frontend, backend e JSON](#/lesson/l60), [pagine interattive](#/lesson/l61).
- Dopo: [API REST](#/lesson/l63).
