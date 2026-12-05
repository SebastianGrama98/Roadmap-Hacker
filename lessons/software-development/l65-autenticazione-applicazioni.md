---
id: l65
order: 65
title: Autenticazione nelle applicazioni web
category: E
topics: E10
level: 2
minutes: 90
objectives: Salvare le password con un hash adatto | Gestire l'accesso con una sessione firmata | Proteggere pagine e API con un decoratore | Tenere la chiave segreta fuori dal codice | Evitare gli errori classici del login | Riconoscere cosa serve in più in produzione
---

Il mini helpdesk funziona, ma chiunque lo raggiunga può leggere e modificare tutti i ticket. Oggi aggiungi l'**accesso con utente e password**: è il momento in cui tutto ciò che hai studiato sulla sicurezza (Lezioni 46, 47, 58) diventa codice tuo. Ogni scelta di questa lezione corrisponde a un errore che, nelle applicazioni reali, ha causato violazioni.

## Perché ti serve

Il login è la porta di quasi ogni applicazione aziendale, ed è il punto più attaccato (categoria A07 dell'OWASP Top 10). Scriverne uno corretto ti insegna a riconoscere quelli sbagliati: password salvate male, sessioni prevedibili, chiavi segrete nel repository. Sono domande che un sistemista e un analista di sicurezza fanno a ogni nuovo fornitore.

## Spiegazione da zero

Il flusso di un accesso:

1. l'utente invia nome e password con un modulo (in **HTTPS**, in produzione);
2. il server cerca l'utente e confronta la password con l'**hash** salvato (Lezione 46), non con la password, che non è mai salvata;
3. se coincidono, il server crea una **sessione**: un'informazione «questo browser è l'utente 1» che il browser rimanda a ogni richiesta, in un **cookie**;
4. ogni pagina protetta controlla la sessione; senza, rimanda al login (o risponde 401 all'API);
5. l'uscita (*logout*) cancella la sessione.

In Flask la sessione è un cookie **firmato** con la chiave segreta `SECRET_KEY`: il browser può leggerne il contenuto, ma non modificarlo senza che il server se ne accorga. Quindi nella sessione si mette l'identificativo dell'utente, mai segreti.

## Concetti fondamentali

### Gli hash delle password

Werkzeug, la libreria su cui si basa Flask, offre due funzioni pronte:

```python
from werkzeug.security import check_password_hash, generate_password_hash

h = generate_password_hash("Prova-Lunga-2028")
check_password_hash(h, "Prova-Lunga-2028")   # True
check_password_hash(h, "sbagliata")          # False
```

L'hash prodotto inizia con il nome dell'algoritmo e i suoi parametri (nelle versioni recenti, `scrypt:…`), poi il **sale** e l'impronta: è un algoritmo lento apposta, con un sale diverso per ogni password, come richiesto nella Lezione 46. Due utenti con la stessa password hanno hash diversi.

### Lo schema degli utenti

```sql
DROP TABLE IF EXISTS ticket;
DROP TABLE IF EXISTS utenti;

CREATE TABLE utenti (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_utente   TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL
);
```

E nella tabella `ticket` una colonna in più, `autore_id INTEGER REFERENCES utenti (id)`, per sapere chi ha aperto ogni ticket.

Gli utenti si creano con un comando, che chiede la password due volte senza mostrarla:

```python
@app.cli.command("crea-utente")
@click.argument("nome_utente")
@click.password_option()
def crea_utente(nome_utente, password):
    """Crea un utente con la password salvata come hash."""
    try:
        db.get_db().execute("INSERT INTO utenti (nome_utente, password_hash) VALUES (?, ?)",
                            (nome_utente, generate_password_hash(password)))
        db.get_db().commit()
    except db.sqlite3.IntegrityError:
        raise click.ClickException(f"L'utente {nome_utente} esiste già.")
    click.echo(f"Utente {nome_utente} creato.")
```

### La chiave segreta

Chi conosce `SECRET_KEY` può fabbricare sessioni valide per qualsiasi utente. Quindi: lunga, casuale, **fuori dal codice e dal repository**.

```python
app.config.update(
    SECRET_KEY=os.environ.get("SEGRETO_FLASK", "solo-per-sviluppo"),
    DATABASE=os.environ.get("DATABASE_TICKET", "ticket.db"),
    SESSION_COOKIE_SAMESITE="Lax",
)
```

Una chiave adatta si genera con `python3 -c "import secrets; print(secrets.token_hex(32))"` e si passa all'applicazione come variabile d'ambiente (`export SEGRETO_FLASK=…` prima di avviarla, o in un file `.env` escluso dal repository, Lezione 47). Il valore di riserva `solo-per-sviluppo` va bene solo sul tuo computer: in produzione l'applicazione dovrebbe rifiutarsi di partire senza la variabile.

### Login, sessione e protezione delle rotte

```python
@app.before_request
def carica_utente():
    uid = session.get("utente_id")
    g.utente = None
    if uid is not None:
        g.utente = db.get_db().execute("SELECT id, nome_utente FROM utenti WHERE id = ?", (uid,)).fetchone()


def login_richiesto(vista):
    @functools.wraps(vista)
    def avvolta(**kwargs):
        if g.utente is None:
            if request.path.startswith("/api/"):
                return jsonify({"errore": "accesso richiesto"}), 401
            return redirect(url_for("login", prossima=request.path))
        return vista(**kwargs)
    return avvolta


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        nome = request.form.get("nome_utente", "")
        password = request.form.get("password", "")
        riga = db.get_db().execute("SELECT * FROM utenti WHERE nome_utente = ?", (nome,)).fetchone()
        if riga is None or not check_password_hash(riga["password_hash"], password):
            app.logger.warning("Accesso fallito per %r da %s", nome, request.remote_addr)
            flash("Nome utente o password non corretti.")
        else:
            session.clear()
            session["utente_id"] = riga["id"]
            app.logger.info("Accesso riuscito per %r", nome)
            prossima = request.args.get("prossima", "")
            if not prossima.startswith("/") or prossima.startswith("//"):
                prossima = url_for("elenco")
            return redirect(prossima)
    return render_template("login.html")


@app.post("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))
```

Si protegge una rotta mettendo il decoratore **sotto** `@app.route`:

```python
@app.route("/")
@login_richiesto
def elenco():
    ...
```

Ogni dettaglio ha un motivo:

| Scelta | Perché |
| --- | --- |
| messaggio unico «nome utente o password non corretti» | non rivela quali nomi utente esistono |
| `session.clear()` prima di registrare l'utente | una sessione preparata da un attaccante non sopravvive al login (*session fixation*) |
| controllo di `prossima` (deve iniziare con `/` ma non con `//`) | impedisce di usare il tuo login per rimandare a un sito esterno (*open redirect*, utile nel phishing) |
| log degli accessi falliti con indirizzo | permettono di vedere un attacco alle password (Lezione 56) |
| logout con **POST** | un'immagine o un link su un altro sito non possono farti uscire |
| `SameSite=Lax` sul cookie | il browser non manda la sessione nelle richieste POST che partono da altri siti |
| 401 in JSON per l'API, reindirizzamento per le pagine | ognuno riceve la risposta che sa gestire |

Il cookie di sessione di Flask è già `HttpOnly` (JavaScript non può leggerlo, utile contro l'XSS); in produzione, con HTTPS, si aggiunge `SESSION_COOKIE_SECURE=True`, perché il cookie viaggi solo su connessioni cifrate.

### Cosa manca per la produzione

Il login di questa lezione è corretto, ma un'applicazione esposta su Internet richiede anche:

- **protezione CSRF** per tutti i moduli, con un token per modulo (per Flask c'è l'estensione Flask-WTF); `SameSite=Lax` riduce molto il rischio, ma non lo sostituisce del tutto;
- **limiti ai tentativi** di accesso per indirizzo e per utente (per esempio con Flask-Limiter), e blocchi temporanei;
- **MFA** (Lezione 47), o meglio ancora l'accesso tramite il fornitore di identità aziendale (SSO), che sposta il problema delle password su un sistema progettato per questo;
- **permessi**: oggi ogni utente collegato può fare tutto; in un vero helpdesk un utente vede solo i propri ticket e solo i tecnici li chiudono (A01, Lezione 58).

## Esempi pratici

Provare l'API protetta con curl, salvando il cookie di sessione in un file:

```bash
curl -s -c sessione.txt -o /dev/null -w "%{http_code}\n" -d "nome_utente=seba&password=LaTuaPassword" http://127.0.0.1:5000/login
curl -s -b sessione.txt http://127.0.0.1:5000/api/ticket
curl -s http://127.0.0.1:5000/api/ticket
```

Il primo comando risponde 302 (reindirizzamento dopo il login riuscito) e salva il cookie; il secondo usa il cookie e riceve i ticket; il terzo, senza cookie, riceve `{"errore": "accesso richiesto"}` con codice 401. Cancella poi `sessione.txt`: contiene una sessione valida.

## Nella vita reale

::: vitareale
Un'azienda scopre che il suo portale clienti è stato violato: gli attaccanti si sono creati sessioni da amministratore senza conoscere nessuna password. L'analisi trova la causa in pochi minuti: la chiave segreta delle sessioni era scritta nel codice, e il codice era finito in un repository pubblico durante una collaborazione con un fornitore. Con la chiave, chiunque poteva firmare un cookie con l'identificativo dell'amministratore. Interventi: nuova chiave da variabile d'ambiente (che invalida tutte le sessioni), rimozione dei segreti dalla cronologia del repository, controllo automatico dei segreti prima di ogni push, verifica di tutte le operazioni fatte con le sessioni false.
:::

## Schema riassuntivo

- Password mai salvate: `generate_password_hash` e `check_password_hash` (algoritmo lento, sale).
- Sessione Flask = cookie **firmato** (leggibile, non modificabile): solo l'id dell'utente.
- `SECRET_KEY` lunga e casuale (`secrets.token_hex(32)`), da variabile d'ambiente, mai nel repository.
- `before_request` carica l'utente in `g`; il decoratore `login_richiesto` protegge pagine (reindirizzamento) e API (401).
- Login: messaggio d'errore unico, `session.clear()`, controllo del parametro `prossima`, log dei fallimenti. Logout con POST.
- Cookie: `HttpOnly` di serie, `SameSite=Lax`, `Secure` con HTTPS.
- Produzione: token CSRF, limiti ai tentativi, MFA o SSO, permessi per ruolo.

## Esercizi guidati

::: esercizio errore-login | Il messaggio rivelatore
Un login risponde «Utente inesistente» oppure «Password sbagliata». Cosa c'è che non va?
::: soluzione
Rivela quali nomi utente esistono: un attaccante può prima scoprire gli utenti validi e poi concentrare i tentativi sulle loro password. Il messaggio deve essere unico per entrambi i casi.
::: fine

::: esercizio sessione | Cosa c'è nel cookie?
Il cookie di sessione del mini helpdesk inizia con `eyJ1dGVudGVfaWQiOjF9`. Decodificando quella parte in Base64 si legge `{"utente_id":1}`. È un problema? E se un utente cambiasse 1 in 2?
::: soluzione
Che il contenuto sia leggibile non è un problema, purché non contenga segreti. Modificarlo invece non funziona: il cookie è **firmato** con la chiave segreta, e la firma non corrisponderebbe più; Flask ignorerebbe la sessione. Il rischio vero è perdere la chiave segreta: con quella chiunque può firmare `{"utente_id": 1}`.
::: fine

::: esercizio prossima | Il reindirizzamento pericoloso
Perché il codice rifiuta `prossima=//sito-falso.example/login`?
::: soluzione
Per il browser, un indirizzo che inizia con `//` porta a un altro sito, con lo stesso protocollo. Un attaccante potrebbe mandare un link al **vero** login dell'azienda con quel parametro: dopo l'accesso, la vittima finirebbe su una copia falsa che chiede di nuovo la password. Il controllo accetta solo percorsi interni.
::: fine

## Esercizi autonomi

::: esercizio permessi | Solo i propri ticket
Modifica `dettaglio` perché un utente veda solo i ticket che ha aperto lui, rispondendo 404 per quelli degli altri.
::: soluzione
In `trova_ticket` (o in una funzione nuova usata dalle rotte), filtra anche per autore:
```python
t = db.get_db().execute(
    "SELECT * FROM ticket WHERE id = ? AND autore_id = ?", (tid, g.utente["id"])).fetchone()
if t is None:
    abort(404)
```
Rispondere 404 invece di 403 non rivela nemmeno che il ticket esiste. In un helpdesk reale si aggiunge un ruolo «tecnico» (una colonna nella tabella utenti) che vede tutto.
::: fine

::: esercizio log-login | Gli accessi falliti
Fai cinque accessi sbagliati e guarda il terminale di Flask. Come useresti questi messaggi per rilevare un attacco?
::: soluzione
Ogni riga riporta nome utente e indirizzo: molte righe dallo stesso indirizzo in pochi minuti indicano un attacco alle password; lo stesso nome provato da molti indirizzi, un attacco distribuito. In produzione questi log vanno in un file o in un SIEM (Lezione 56), con un allarme sopra una soglia, e alimentano i limiti ai tentativi.
::: fine

## Laboratorio

Obiettivo: il mini helpdesk con accesso protetto, provato dal browser e da curl. Tempo: 70 minuti.

**Parte 1 — utenti e chiave (20 minuti).**

1. Aggiorna `schema.sql` con la tabella `utenti` e la colonna `autore_id`, poi `flask --app app init-db` (i dati di prova vengono cancellati).
2. Aggiungi ad `app.py` le importazioni (`functools`, `click`, `flash`, `g`, `session`, le due funzioni di Werkzeug), la configurazione con `SECRET_KEY` e il comando `crea-utente`. Crea il tuo utente.
3. Genera una chiave con `secrets.token_hex(32)` e avvia l'applicazione con la variabile d'ambiente `SEGRETO_FLASK` impostata.

**Parte 2 — login (30 minuti).**

4. Aggiungi `carica_utente`, `login_richiesto`, `login`, `logout` e il modello `login.html` (un modulo POST con i campi `nome_utente` e `password`, con `autocomplete="username"` e `autocomplete="current-password"`).
5. Metti `@login_richiesto` sotto ogni rotta delle pagine e dell'API. In `base.html` aggiungi i messaggi `get_flashed_messages()` e il pulsante «Esci» in un piccolo modulo POST.
6. In `inserisci`, salva anche `autore_id` con `g.utente["id"]`.
7. Prova: pagina protetta senza accesso, accesso sbagliato, accesso giusto, ritorno alla pagina chiesta, uscita.

**Parte 3 — verifiche (20 minuti).**

8. Prova i comandi curl degli esempi pratici.
9. F12 → *Applicazione* (*Application*) → *Cookie*: guarda il cookie `session` e le sue proprietà (`HttpOnly`, `SameSite`).
10. Riavvia l'applicazione con una **chiave diversa**: cosa succede alla tua sessione? Perché?

Commit: «Mini helpdesk v3: accesso con utente e password». Verifica che nel repository non ci siano `ticket.db`, `.env` o la chiave.

::: esercizio lab-auth | Le domande del laboratorio
Rispondi: cosa è successo al punto 10? Quale funzione del progetto P13 manca ancora, secondo la scheda del progetto?
::: soluzione
Al punto 10 la sessione non è più valida e torni al login: la firma del cookie era stata fatta con la chiave vecchia, e con la nuova non corrisponde. Cambiare la chiave segreta è il modo per invalidare tutte le sessioni, per esempio dopo un incidente. Rispetto alla scheda del P13 mancano di solito i commenti ai ticket (Lezione 64, esercizio autonomo), la modifica dei ticket e la cura dell'aspetto da telefono (riprendi lo stile della Lezione 61): completali prima di chiudere il progetto.
::: fine

## Verifica finale

::: quiz l65

## Collegamenti

- Argomento: [Autenticazione](#/topic/E10). Progetto: [P13 · Applicazione web con database](#/project/P13).
- Prima: [hash e crittografia](#/lesson/l46), [autenticazione e password](#/lesson/l47), [OWASP Top 10](#/lesson/l58), [database nelle applicazioni](#/lesson/l64).
- Dopo: [Git nei progetti](#/lesson/l66).
