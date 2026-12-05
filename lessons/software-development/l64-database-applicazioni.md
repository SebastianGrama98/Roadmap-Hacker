---
id: l64
order: 64
title: Il database nelle applicazioni: SQLite e PostgreSQL
category: E
topics: E08, E09
level: 2
minutes: 150
objectives: Collegare un'applicazione Flask a SQLite | Scrivere solo query parametrizzate | Usare vincoli e transazioni per proteggere i dati | Creare lo schema con un comando dedicato | Spiegare quando passare a un database server come PostgreSQL | Collegarsi a PostgreSQL in modo sicuro da Python
---

Nella Lezione 62 i ticket sparivano a ogni riavvio. Un'applicazione vera conserva i dati in un **database**. Nella Lezione 35 hai imparato SQL con SQLite; oggi lo colleghi al mini helpdesk, con le regole che rendono il codice sicuro e i dati affidabili. Poi fai un passo verso i database usati nelle aziende: **PostgreSQL**.

## Perché ti serve

Quasi ogni applicazione aziendale è «un database con un'interfaccia sopra». Saper collegare codice e database in modo sicuro è la competenza che separa un esercizio da un'applicazione utilizzabile. E per un sistemista, sapere come un'applicazione usa il suo database (file o server, credenziali, backup, permessi) è indispensabile per gestirla e proteggerla.

## Spiegazione da zero

Due modelli di database:

| | SQLite | PostgreSQL |
| --- | --- | --- |
| Dove stanno i dati | in **un file** accanto all'applicazione | in un **server** separato, raggiunto in rete |
| Installazione | nessuna: è già in Python | un servizio da installare, configurare e aggiornare |
| Utenti e permessi | quelli del file sul disco | utenti del database con permessi precisi |
| Più utenti che scrivono insieme | limitato | progettato per questo |
| Adatto a | sviluppo, piccole applicazioni, programmi su un singolo computer | applicazioni con molti utenti, più server, dati importanti |

Si parte spesso con SQLite e si passa a PostgreSQL quando l'applicazione cresce. Se si scrive SQL standard, il passaggio richiede poche modifiche.

## Concetti fondamentali

### Lo schema in un file

Le tabelle si descrivono in un file `schema.sql`, che fa parte del progetto:

```sql
DROP TABLE IF EXISTS ticket;

CREATE TABLE ticket (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    titolo      TEXT    NOT NULL,
    descrizione TEXT    NOT NULL DEFAULT '',
    priorita    TEXT    NOT NULL CHECK (priorita IN ('bassa', 'media', 'alta')),
    stato       TEXT    NOT NULL DEFAULT 'aperto' CHECK (stato IN ('aperto', 'in corso', 'chiuso')),
    creato_il   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);
```

I **vincoli** sono una seconda linea di difesa: anche se un giorno il codice sbagliasse la validazione, il database rifiuterebbe una priorità «urgentissima» con un errore di integrità. `DEFAULT` riempie i campi non indicati, `PRIMARY KEY` garantisce un identificativo unico.

### Il collegamento in Flask

Il file `db.py` apre una connessione per ogni richiesta, la conserva nell'oggetto `g` di Flask (che vive per la durata della richiesta) e la chiude alla fine:

```python
"""Collegamento al database SQLite per l'app dei ticket."""
import sqlite3
from pathlib import Path

import click
from flask import current_app, g
from flask.cli import with_appcontext


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON")
    return g.db


def chiudi_db(e=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


@click.command("init-db")
@with_appcontext
def init_db_comando():
    """Crea (o ricrea da zero) le tabelle."""
    schema = Path(__file__).with_name("schema.sql").read_text(encoding="utf-8")
    get_db().executescript(schema)
    click.echo("Database inizializzato.")


def registra(app):
    app.teardown_appcontext(chiudi_db)
    app.cli.add_command(init_db_comando)
```

- `row_factory = sqlite3.Row` permette di leggere le colonne per nome (`t["titolo"]`), e `dict(riga)` trasforma una riga in dizionario per `jsonify`;
- `PRAGMA foreign_keys = ON` attiva in SQLite il controllo delle chiavi esterne, che di serie è spento (ti servirà nella Lezione 65);
- `init-db` diventa un comando: `flask --app app init-db` crea le tabelle. Attenzione: lo schema inizia con `DROP TABLE`, quindi **cancella** i dati esistenti. È un comando da sviluppo.

### Query parametrizzate, sempre

Ogni valore che arriva da fuori va passato con un **segnaposto**, mai incollato nella stringa SQL (Lezioni 35 e 58):

```python
db.get_db().execute("SELECT * FROM ticket WHERE id = ?", (tid,))
```

Nota la virgola in `(tid,)`: i parametri sono una **tupla**, anche quando è uno solo. In SQLite il segnaposto è `?`; in PostgreSQL, con la libreria psycopg, è `%s`. Non va confuso con la formattazione delle stringhe di Python: è la libreria a mandare il valore separato dal comando.

### Transazioni

Le modifiche (`INSERT`, `UPDATE`, `DELETE`) diventano definitive solo con `commit()`. Se qualcosa va storto prima, `rollback()` annulla tutto ciò che non è stato confermato. È ciò che rende sicure le operazioni in più passi: «crea il ticket **e** registra il commento» o tutte e due, o nessuna.

### PostgreSQL

PostgreSQL è un database server open source molto usato. Le differenze pratiche:

- ci si collega con indirizzo, porta (5432), nome del database, **utente e password**;
- ogni applicazione ha il **suo utente**, con i permessi minimi sul **suo** database, mai l'amministratore `postgres`;
- le credenziali non stanno nel codice: si leggono da una variabile d'ambiente, di solito nella forma `postgresql://utente:password@host:5432/database`;
- il server va **aggiornato, monitorato e salvato** (con `pg_dump` per i backup logici): è un servizio come quelli della Fase 3.

Lo schema in PostgreSQL cambia poco:

```sql
CREATE TABLE ticket (
    id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titolo      TEXT        NOT NULL,
    descrizione TEXT        NOT NULL DEFAULT '',
    priorita    TEXT        NOT NULL CHECK (priorita IN ('bassa', 'media', 'alta')),
    stato       TEXT        NOT NULL DEFAULT 'aperto' CHECK (stato IN ('aperto', 'in corso', 'chiuso')),
    creato_il   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

`GENERATED ALWAYS AS IDENTITY` sostituisce l'`AUTOINCREMENT` di SQLite; `TIMESTAMPTZ` è un vero tipo data e ora con fuso orario.

E da Python, con la libreria **psycopg** (`pip install "psycopg[binary]"`):

```python
import os
import psycopg

with psycopg.connect(os.environ["DATABASE_URL"]) as conn:
    with conn.cursor() as cur:
        cur.execute("INSERT INTO ticket (titolo, priorita) VALUES (%s, %s) RETURNING id",
                    ("Stampante ferma", "media"))
        nuovo_id = cur.fetchone()[0]
        cur.execute("SELECT id, titolo, stato FROM ticket WHERE id = %s", (nuovo_id,))
        print(cur.fetchone())
```

All'uscita dal blocco `with`, psycopg esegue il `commit` se non ci sono stati errori, altrimenti il `rollback`. `RETURNING id` restituisce l'identificativo appena creato.

## Esempi pratici

Il mini helpdesk passa da lista a database. Le funzioni principali di `app.py` diventano:

```python
"""Mini helpdesk, versione 2: i ticket stanno in SQLite."""
import os

from flask import Flask, abort, jsonify, redirect, render_template, request, url_for

import db

PRIORITA = ("bassa", "media", "alta")
STATI = ("aperto", "in corso", "chiuso")

app = Flask(__name__)
app.config["DATABASE"] = os.environ.get("DATABASE_TICKET", "ticket.db")
db.registra(app)


def trova_ticket(tid):
    t = db.get_db().execute("SELECT * FROM ticket WHERE id = ?", (tid,)).fetchone()
    if t is None:
        abort(404)
    return t


def inserisci(dati):
    cur = db.get_db().execute(
        "INSERT INTO ticket (titolo, descrizione, priorita) VALUES (?, ?, ?)",
        (dati["titolo"].strip(), str(dati.get("descrizione", "")).strip(), dati["priorita"]))
    db.get_db().commit()
    return cur.lastrowid


@app.route("/")
def elenco():
    stato = request.args.get("stato", "")
    if stato in STATI:
        righe = db.get_db().execute("SELECT * FROM ticket WHERE stato = ? ORDER BY id DESC", (stato,)).fetchall()
    else:
        righe = db.get_db().execute("SELECT * FROM ticket ORDER BY id DESC").fetchall()
    return render_template("elenco.html", ticket=righe, stato=stato, stati=STATI)


@app.get("/api/ticket")
def api_elenco():
    righe = db.get_db().execute("SELECT * FROM ticket ORDER BY id").fetchall()
    return jsonify([dict(r) for r in righe])


@app.patch("/api/ticket/<int:tid>")
def api_aggiorna(tid):
    trova_ticket(tid)
    dati = request.get_json(silent=True) or {}
    if dati.get("stato") not in STATI:
        return jsonify({"errori": ["Stato non valido."]}), 400
    db.get_db().execute("UPDATE ticket SET stato = ? WHERE id = ?", (dati["stato"], tid))
    db.get_db().commit()
    return jsonify(dict(trova_ticket(tid)))
```

`valida`, i modelli e le altre rotte restano quasi uguali: in `nuovo` e in `api_crea` l'aggiunta alla lista diventa una chiamata a `inserisci(...)`, che restituisce l'id per il reindirizzamento o per la risposta 201. È il vantaggio di aver separato bene le funzioni. Nota anche che `elenco` non inserisce mai `stato` nella query: lo passa come parametro, e solo dopo aver verificato che sia uno degli stati ammessi.

## Nella vita reale

::: vitareale
Un piccolo gestionale per un'associazione nasce con SQLite su un PC dell'ufficio. Funziona bene finché sono in due a usarlo; quando diventa accessibile a quindici volontari via web, compaiono errori «database is locked» nelle ore di punta. Il sistemista che lo prende in carico lo porta su PostgreSQL in un server dell'associazione: un utente dedicato con permessi solo sul suo database, la password in una variabile d'ambiente, un backup notturno con `pg_dump` copiato altrove e provato. Il codice cambia in poche righe, perché era scritto in SQL standard e con query parametrizzate.
:::

## Schema riassuntivo

- SQLite: un file, zero installazione, per sviluppo e piccole applicazioni. PostgreSQL: server, utenti e permessi, molti utenti insieme.
- `schema.sql` con vincoli (`NOT NULL`, `CHECK`, `DEFAULT`, `PRIMARY KEY`): seconda linea di difesa.
- Flask: connessione in `g`, chiusa a fine richiesta; `row_factory = sqlite3.Row`; comando `init-db` (cancella i dati!).
- Query **sempre** parametrizzate: `?` in SQLite, `%s` in psycopg; parametri in una tupla `(x,)`.
- Modifiche confermate con `commit()`, annullate con `rollback()`.
- PostgreSQL: utente dedicato con permessi minimi, credenziali in `DATABASE_URL`, `GENERATED ALWAYS AS IDENTITY`, `TIMESTAMPTZ`, `RETURNING`, backup con `pg_dump`.

## Esercizi guidati

::: esercizio parametri | Trova l'errore
Cosa non va in `db.execute("SELECT * FROM ticket WHERE stato = '" + stato + "'")` e in `db.execute("SELECT * FROM ticket WHERE id = ?", tid)`?
::: soluzione
La prima incolla un valore esterno nella query: iniezione SQL possibile. La seconda usa il segnaposto, ma passa `tid` invece della tupla `(tid,)`: sqlite3 dà un errore perché si aspetta una sequenza di parametri. Corretto: `db.execute("SELECT * FROM ticket WHERE id = ?", (tid,))`.
::: fine

::: esercizio commit | Il ticket sparito
Un collega aggiunge una rotta che esegue `UPDATE ticket SET stato = 'chiuso' WHERE id = ?` ma, riaprendo la pagina, lo stato non è cambiato. Cosa manca?
::: soluzione
Il `commit()` dopo l'`UPDATE`: senza conferma, alla chiusura della connessione a fine richiesta la modifica viene scartata.
::: fine

::: esercizio scelta | SQLite o PostgreSQL?
Quale scegli? (a) Uno script che registra le letture di un sensore su un Raspberry Pi; (b) il gestionale degli ordini di un'azienda con 40 utenti; (c) il prototipo del mini helpdesk.
::: soluzione
(a) SQLite: un solo programma che scrive, nessun server da gestire. (b) PostgreSQL: molti utenti contemporanei, dati importanti, backup e permessi seri. (c) SQLite per sviluppare in fretta, scrivendo SQL standard per poter passare a PostgreSQL in seguito.
::: fine

## Esercizi autonomi

::: esercizio commenti | La tabella dei commenti
Aggiungi allo schema una tabella `commenti` (id, ticket_id collegato al ticket, testo, data) e una rotta `GET /api/ticket/<id>/commenti` che restituisce i commenti del ticket.
::: soluzione
```sql
CREATE TABLE commenti (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id INTEGER NOT NULL REFERENCES ticket (id) ON DELETE CASCADE,
    testo     TEXT    NOT NULL,
    scritto_il TEXT   NOT NULL DEFAULT (datetime('now', 'localtime'))
);
```
In cima allo schema aggiungi `DROP TABLE IF EXISTS commenti;` **prima** di quello dei ticket. La rotta:
```python
@app.get("/api/ticket/<int:tid>/commenti")
def api_commenti(tid):
    trova_ticket(tid)
    righe = db.get_db().execute(
        "SELECT * FROM commenti WHERE ticket_id = ? ORDER BY id", (tid,)).fetchall()
    return jsonify([dict(r) for r in righe])
```
`REFERENCES` crea la chiave esterna; con `PRAGMA foreign_keys = ON`, cancellando un ticket si cancellano i suoi commenti (`ON DELETE CASCADE`).
::: fine

::: esercizio backup-db | Il backup del database
Come fai il backup del file SQLite del mini helpdesk senza fermare l'applicazione, e come quello di un database PostgreSQL?
::: soluzione
SQLite: copiare il file mentre qualcuno scrive può produrre una copia incoerente; si usa il comando `.backup` dello strumento `sqlite3` (si installa con `sudo apt install sqlite3`; poi `sqlite3 ticket.db ".backup copia.db"`) o il metodo `backup` del modulo Python, che producono una copia coerente. PostgreSQL: `pg_dump -U helpdesk -h localhost helpdesk > helpdesk.sql` (o il formato personalizzato con `-Fc`), poi la copia altrove e la prova di ripristino in un database di test, come per ogni backup (Lezione 42).
::: fine

## Laboratorio

Obiettivo: il mini helpdesk su SQLite, poi una prova con PostgreSQL in container sul tuo server. Tempo: 110 minuti in due sessioni.

**Parte 1 — SQLite (50 minuti).**

1. Crea `schema.sql` e `db.py` come nei concetti fondamentali.
2. Modifica `app.py` come negli esempi pratici (ricorda di aggiornare anche `dettaglio`, `nuovo`, `api_dettaglio` e `api_crea`, e la rotta del cambio di stato della Lezione 62 con un `UPDATE` e un `commit`).
3. `flask --app app init-db`, poi avvia l'applicazione: crea qualche ticket dalle pagine e qualcuno con curl.
4. Riavvia l'applicazione: i ticket ci sono ancora?
5. Prova il vincolo: con curl manda una priorità sbagliata. Risponde la validazione (400). Poi, in Python, prova un `INSERT` diretto con una priorità sbagliata: risponde il database con un `IntegrityError`.
6. Aggiungi `*.db` al `.gitignore`: i dati non vanno nel repository, lo schema sì.

**Parte 2 — PostgreSQL in container (45 minuti).** Su `srv-lab` (Lezione 51):

7. Avvia PostgreSQL, pubblicato solo in locale e con i dati in un volume:

```bash
docker run -d --name pg -e POSTGRES_PASSWORD=UnaPasswordLunga-Lab -p 127.0.0.1:5432:5432 -v pgdati:/var/lib/postgresql/data postgres:17
docker exec -it pg psql -U postgres
```

8. Nella console di `psql` crea utente e database dedicati, poi esci con `\q`:

```sql
CREATE USER helpdesk WITH PASSWORD 'UnAltraPasswordLunga-Lab';
CREATE DATABASE helpdesk OWNER helpdesk;
```

9. Collegati come `helpdesk` (`docker exec -it pg psql -U helpdesk -d helpdesk`), crea la tabella nella versione PostgreSQL e inserisci un ticket. Prova `\dt` e una `SELECT`.
10. Backup e ripristino: `docker exec pg pg_dump -U helpdesk helpdesk > helpdesk.sql`; leggi il file; poi cancella la tabella e ripristinala con `docker exec -i pg psql -U helpdesk -d helpdesk < helpdesk.sql`.

**Parte 3 — chiusura (15 minuti).** Commit: «Mini helpdesk v2: SQLite». Nel README annota cosa servirebbe per passare a PostgreSQL. Ferma il container con `docker stop pg`.

::: esercizio lab-db | Le domande del laboratorio
Rispondi: perché al punto 5 rispondono due difese diverse? Perché nel punto 8 crei un utente `helpdesk` invece di usare `postgres` nell'applicazione?
::: soluzione
Al punto 5 la richiesta HTTP passa prima dalla validazione dell'applicazione, che la ferma con un 400 e un messaggio chiaro; l'`INSERT` diretto salta l'applicazione e trova il vincolo `CHECK` del database. Sono due livelli: il primo per l'utente, il secondo per proteggere i dati da qualsiasi errore. L'utente `postgres` è l'amministratore di tutto il server: se l'applicazione venisse compromessa, l'attaccante avrebbe in mano tutti i database. Con un utente dedicato, il danno resta limitato al database dell'applicazione (privilegio minimo).
::: fine

## Verifica finale

::: quiz l64

## Collegamenti

- Argomenti: [SQL nelle applicazioni](#/topic/E08), [SQLite e introduzione a PostgreSQL](#/topic/E09). Progetto: [P13 · Applicazione web con database](#/project/P13).
- Prima: [database e SQL](#/lesson/l35), [backup](#/lesson/l42), [Docker](#/lesson/l51), [OWASP Top 10](#/lesson/l58), [API REST](#/lesson/l63).
- Dopo: [autenticazione nelle applicazioni](#/lesson/l65).
