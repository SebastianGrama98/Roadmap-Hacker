---
id: l77
order: 77
title: API web e API dei modelli AI da Python
category: G
topics: G06, G19
level: 2
minutes: 240
objectives: Chiamare un'API web da Python con parametri, intestazioni e tempi massimi | Gestire codici di errore, limiti di richieste e chiavi API | Chiamare un modello linguistico tramite il suo SDK | Mantenere la memoria di una conversazione | Misurare i token e stimare i costi | Costruire un chatbot da terminale robusto
---

Nella Lezione 63 hai **costruito** un'API; nella 72 un dispositivo l'ha **usata**. Ora la usi da Python, prima con un servizio web qualsiasi, poi con un **modello linguistico**: lo stesso meccanismo, una richiesta HTTP con dati JSON, ma con in più token, costi e risposte da verificare. Alla fine avrai il chatbot del progetto P15.

## Perché ti serve

Quasi ogni automazione moderna parla con un'API: il portale del fornitore, il servizio di posta, la piattaforma di ticket, GitHub, un modello AI. Saper scrivere un client robusto (che gestisce errori, limiti, chiavi e costi) è una competenza trasversale a sistemi, sicurezza e sviluppo. E capire come si chiama un modello da codice è il primo passo per integrarlo in un'applicazione, invece di copiare e incollare in una chat.

## Spiegazione da zero

Chiamare un'API da Python significa: costruire una richiesta (indirizzo, metodo, parametri, intestazioni, corpo), mandarla, controllare il codice di stato, leggere il JSON della risposta. La libreria più usata è **requests** (`pip install requests`), più comoda di `urllib` della Lezione 63.

Per i modelli AI, i fornitori offrono di solito un **SDK**: una libreria che costruisce le richieste per te, gestisce errori e nuovi tentativi, e restituisce oggetti Python. Sotto, è sempre HTTP.

## Concetti fondamentali

### Un client robusto con requests

```python
"""Elenca i repository pubblici di un utente GitHub usando l'API REST."""
import sys

import requests

API = "https://api.github.com"


def repository(utente):
    risposta = requests.get(
        f"{API}/users/{utente}/repos",
        params={"sort": "updated", "per_page": 10},
        headers={"Accept": "application/vnd.github+json"},
        timeout=10,
    )
    rimaste = risposta.headers.get("X-RateLimit-Remaining")
    if risposta.status_code == 404:
        raise SystemExit(f"Utente {utente} non trovato")
    risposta.raise_for_status()
    return risposta.json(), rimaste


if __name__ == "__main__":
    utente = sys.argv[1] if len(sys.argv) > 1 else "SebastianGrama98"
    try:
        elenco, rimaste = repository(utente)
    except requests.RequestException as errore:
        raise SystemExit(f"Richiesta fallita: {errore}")
    for r in elenco:
        print(f"{r['name']:<30} aggiornato il {r['updated_at'][:10]}  {r['html_url']}")
    print(f"Richieste rimaste in quest'ora: {rimaste}")
```

Le buone abitudini, una per riga:

- `params` costruisce la parte dopo il `?` con la codifica corretta, invece di incollare stringhe;
- `timeout` sempre: senza, uno script può restare appeso per sempre;
- i casi attesi (404) si gestiscono con un messaggio chiaro; `raise_for_status()` trasforma gli altri errori in eccezioni;
- `requests.RequestException` raccoglie tutti gli errori di rete e HTTP della libreria.

### Limiti di richieste e chiavi

Le API pubbliche limitano le richieste: l'API di GitHub, per esempio, senza autenticazione ne consente un numero limitato all'ora (indicato nella sua documentazione), e lo comunica nelle intestazioni `X-RateLimit-…`. Superato il limite si riceve un errore (spesso **429** *Too Many Requests*): il client corretto **aspetta** e riprova, con attese crescenti, invece di insistere.

Per le API che richiedono una **chiave**:

- la chiave sta in una **variabile d'ambiente** (o in un file `.env` escluso dal repository), mai nel codice (Lezione 47);
- se una chiave finisce in un commit, va **revocata** e sostituita subito: i repository pubblici vengono scansionati in cerca di chiavi;
- una chiave diversa per ogni progetto, con i permessi minimi, permette di revocarne una senza fermare tutto.

### Chiamare un modello linguistico

L'esempio usa l'SDK Python ufficiale di Anthropic per i modelli Claude; gli SDK di altri fornitori funzionano in modo simile. Si installa con `pip install anthropic`, e il client legge la chiave dalla variabile d'ambiente `ANTHROPIC_API_KEY`.

```python
import anthropic

client = anthropic.Anthropic()          # legge ANTHROPIC_API_KEY
risposta = client.messages.create(
    model=MODELLO,                      # nome del modello, dalla documentazione ufficiale
    max_tokens=800,
    system="Sei un tutor di reti. Spieghi in modo semplice.",
    messages=[{"role": "user", "content": "Cos'è una VLAN?"}],
)
for blocco in risposta.content:
    if blocco.type == "text":
        print(blocco.text)
print(risposta.usage.input_tokens, risposta.usage.output_tokens)
```

- `model`: i nomi dei modelli cambiano nel tempo, per questo il programma lo legge da una variabile e tu lo prendi dalla **documentazione ufficiale** del fornitore, al momento in cui lavori;
- `max_tokens`: il massimo di token della risposta, che limita lunghezza e costo;
- `system`: le istruzioni stabili (Lezione 76);
- `messages`: la conversazione, una lista di messaggi con ruolo `user` (tu) o `assistant` (il modello), alternati;
- la risposta è una lista di **blocchi** di contenuto; il testo sta nei blocchi di tipo `text`;
- `usage` riporta i **token** in ingresso e in uscita.

### La memoria è tua

Il modello non ricorda nulla tra una chiamata e l'altra: ogni richiesta è indipendente. Per avere una conversazione, il programma conserva la **cronologia** e la rimanda **tutta**, ogni volta, aggiungendo la nuova domanda. Conseguenze:

- i token in ingresso **crescono** a ogni scambio, e con loro il costo;
- la cronologia va **accorciata** (tenendo gli ultimi scambi, o un riassunto) prima di superare la finestra di contesto o il budget.

### Errori e nuovi tentativi

L'SDK distingue gli errori: `anthropic.APIConnectionError` se il servizio non è raggiungibile, `anthropic.APIStatusError` (con `status_code`) se il servizio risponde con un errore, per esempio 401 per una chiave non valida o 429 per troppe richieste; `anthropic.APIError` è la classe di base di tutti. Secondo la documentazione dell'SDK, i nuovi tentativi automatici sono già attivi (di serie due, per connessioni fallite, tempi scaduti, 429 ed errori 5xx), con un tempo massimo predefinito di dieci minuti per richiesta, modificabili quando crei il client.

### Costi

I modelli a consumo si pagano **a token**, con prezzi diversi per i token in ingresso e in uscita e per i diversi modelli. La stima:

```text
costo ≈ token in ingresso × prezzo in ingresso + token in uscita × prezzo in uscita
```

con i prezzi presi dalla **pagina ufficiale dei prezzi** del fornitore, annotando la **data**: cambiano nel tempo. Prima di tutto, nella console del fornitore si imposta un **limite di spesa**. Il programma registra i token usati, così la stima si basa su misure e non su supposizioni.

## Esempi pratici

Il chatbot del progetto P15, da terminale, con memoria, istruzioni di sistema, gestione degli errori e conteggio dei token:

```python
"""Chatbot da terminale con memoria della conversazione (progetto P15)."""
import os
import sys

import anthropic

MODELLO = os.environ.get("MODELLO_AI")          # il nome del modello, dalla documentazione ufficiale
MAX_TOKEN_RISPOSTA = 800
MAX_SCAMBI = 10                                  # quanti scambi tenere in memoria
SISTEMA = (
    "Sei un tutor di reti informatiche per uno studente italiano che lavora come elettricista. "
    "Spieghi in modo semplice, con esempi pratici, e fai una domanda di verifica alla fine. "
    "Se non sei sicuro di un dettaglio, dillo chiaramente."
)


def chiedi(client, cronologia):
    risposta = client.messages.create(
        model=MODELLO,
        max_tokens=MAX_TOKEN_RISPOSTA,
        system=SISTEMA,
        messages=cronologia,
    )
    testo = "".join(b.text for b in risposta.content if b.type == "text")
    return testo, risposta.usage.input_tokens, risposta.usage.output_tokens


def main():
    if not os.environ.get("ANTHROPIC_API_KEY") or not MODELLO:
        sys.exit("Imposta le variabili d'ambiente ANTHROPIC_API_KEY e MODELLO_AI.")
    client = anthropic.Anthropic()               # legge la chiave da ANTHROPIC_API_KEY
    cronologia = []
    totale_in = totale_out = 0
    print("Tutor di reti. Scrivi /esci per terminare.")
    while True:
        try:
            domanda = input("\nTu: ").strip()
        except (EOFError, KeyboardInterrupt):
            break
        if domanda in ("/esci", ""):
            if domanda == "/esci":
                break
            continue
        cronologia.append({"role": "user", "content": domanda})
        try:
            testo, t_in, t_out = chiedi(client, cronologia)
        except anthropic.APIConnectionError:
            print("Errore di connessione: controlla la rete e riprova.")
            cronologia.pop()
            continue
        except anthropic.APIStatusError as errore:
            print(f"Errore dell'API (codice {errore.status_code}).")
            cronologia.pop()
            continue
        cronologia.append({"role": "assistant", "content": testo})
        cronologia = cronologia[-2 * MAX_SCAMBI:]
        totale_in += t_in
        totale_out += t_out
        print(f"\nTutor: {testo}")
        print(f"[token: {t_in} in ingresso, {t_out} in uscita · totale sessione {totale_in + totale_out}]")
    print(f"\nSessione chiusa. Token in ingresso: {totale_in}, in uscita: {totale_out}.")


if __name__ == "__main__":
    main()
```

Tre dettagli che fanno la differenza: in caso di errore, la domanda viene **tolta** dalla cronologia (`pop`), così la conversazione resta coerente con ruoli alternati; la cronologia viene **accorciata** agli ultimi dieci scambi, tenendo sotto controllo token e costi; la funzione `chiedi` riceve il client come parametro, così si può **provare** con un client finto, senza spendere token (lo farai nel laboratorio).

## Nella vita reale

::: vitareale
Uno sviluppatore prova uno script che riassume con un modello AI i ticket della notte. Lo lascia girare in un ciclo, senza limite di spesa né controllo dei token: per un errore, lo script rimanda ogni volta tutti i ticket dell'anno invece di quelli nuovi. Il mattino dopo la fattura del servizio è di centinaia di euro. Le correzioni: limite di spesa nella console, conteggio dei token registrato a ogni chiamata con un tetto giornaliero nello script, una prova su dati finti prima di ogni modifica, e la chiave API spostata in un gestore di segreti con un nome che dice a quale progetto appartiene.
:::

## Schema riassuntivo

- `requests`: `params`, `headers`, `timeout` sempre, gestione dei casi attesi, `raise_for_status()`, `RequestException`.
- Limiti di richieste: intestazioni `X-RateLimit-…`, 429, attese crescenti.
- Chiavi in variabili d'ambiente, mai nel codice; revoca immediata se esposte; una chiave per progetto.
- SDK di un modello: `client.messages.create(model, max_tokens, system, messages)`; testo nei blocchi `text`; token in `usage`.
- Nome del modello dalla documentazione ufficiale, letto da una variabile.
- Il modello non ricorda: la cronologia la conserva e rimanda il programma; va accorciata.
- Errori: `APIConnectionError`, `APIStatusError` (con `status_code`), `APIError`; nuovi tentativi automatici già attivi nell'SDK.
- Costi a token con prezzi ufficiali datati; limite di spesa; registrare i token.

## Esercizi guidati

::: esercizio timeout | Perché il timeout?
Uno script di monitoraggio che chiama un'API ogni cinque minuti, una notte, smette di produrre risultati senza errori. Il processo è ancora vivo. Cosa sospetti?
::: soluzione
Una richiesta senza `timeout` rimasta in attesa per sempre, per esempio per un problema di rete a metà della connessione. Con `timeout=10` la richiesta fallisce dopo dieci secondi con un'eccezione, che lo script registra e gestisce, e al giro successivo riprova.
::: fine

::: esercizio memoria | La conversazione che costa
In una conversazione ogni domanda è di circa 50 token e ogni risposta di circa 300. Quanti token in ingresso manda il programma al decimo scambio, senza accorciare la cronologia (ignora le istruzioni di sistema)?
::: soluzione
Al decimo scambio il programma manda le 9 domande e 9 risposte precedenti più la nuova domanda: 9 × (50 + 300) + 50 = **3200** token in ingresso, contro i 50 del primo scambio. Per questo si accorcia la cronologia, o la si sostituisce con un riassunto.
::: fine

::: esercizio errori | Quale errore?
Il chatbot stampa «Errore dell'API (codice 401)». Cosa controlli? E con «codice 404»?
::: soluzione
401: la chiave non è valida o non è impostata correttamente nella variabile `ANTHROPIC_API_KEY` (o è stata revocata). 404: spesso il **nome del modello** in `MODELLO_AI` non esiste (scritto male o non più disponibile): si controlla nella documentazione ufficiale il nome corrente.
::: fine

## Esercizi autonomi

::: esercizio comandi | I comandi del chatbot
Aggiungi al chatbot i comandi `/nuova` (cancella la cronologia) e `/costo`, che stima la spesa della sessione usando due prezzi per milione di token letti da variabili d'ambiente.
::: soluzione
Nel ciclo, prima di aggiungere la domanda:
```python
if domanda == "/nuova":
    cronologia = []
    print("Conversazione azzerata.")
    continue
if domanda == "/costo":
    prezzo_in = float(os.environ.get("PREZZO_IN_MILIONE", "0"))
    prezzo_out = float(os.environ.get("PREZZO_OUT_MILIONE", "0"))
    costo = totale_in / 1_000_000 * prezzo_in + totale_out / 1_000_000 * prezzo_out
    print(f"Stima della sessione: {costo:.4f} (prezzi impostati da te, con la loro data)")
    continue
```
I prezzi vengono dalla pagina ufficiale del fornitore e vanno aggiornati quando cambiano: per questo stanno in una configurazione e non nel codice.
::: fine

::: esercizio attesa | Riprovare con calma
Scrivi una funzione `get_con_tentativi(url, tentativi=3)` per requests che, in caso di risposta 429 o 5xx, aspetti 1, 2, 4 secondi prima di riprovare.
::: soluzione
```python
import time
import requests

def get_con_tentativi(url, tentativi=3, **kwargs):
    attesa = 1
    for n in range(tentativi + 1):
        risposta = requests.get(url, timeout=10, **kwargs)
        if risposta.status_code != 429 and risposta.status_code < 500:
            return risposta
        if n < tentativi:
            time.sleep(attesa)
            attesa *= 2
    return risposta
```
Le attese che raddoppiano (*backoff esponenziale*) danno al servizio il tempo di riprendersi. Molte API indicano anche quanto aspettare nell'intestazione `Retry-After`: quando c'è, si usa quella.
::: fine

## Laboratorio

Obiettivo: un client web robusto e il chatbot del progetto P15, provato prima senza spendere. Tempo: 180 minuti in due o tre sessioni.

**Parte 1 — un'API web (40 minuti).**

1. In un ambiente virtuale installa `requests` ed esegui lo script di GitHub con il tuo nome utente. Prova anche un utente inesistente e osserva il messaggio.
2. Esegui lo script più volte e guarda come cala il numero di richieste rimaste.
3. Aggiungi `get_con_tentativi` dell'esercizio autonomo e usala nello script.

**Parte 2 — il chatbot senza spendere (40 minuti).**

4. Scrivi `chatbot.py` degli esempi pratici.
5. Provalo con un **client finto**, in un file `prova_chatbot.py`:

```python
import types

import chatbot


class FintoBlocco:
    def __init__(self, testo):
        self.type = "text"
        self.text = testo


class FintiMessaggi:
    def create(self, **parametri):
        n = len(parametri["messages"])
        return types.SimpleNamespace(content=[FintoBlocco(f"risposta {n}")],
                                     usage=types.SimpleNamespace(input_tokens=10 * n, output_tokens=5))


client = types.SimpleNamespace(messages=FintiMessaggi())
chatbot.MODELLO = "modello-di-prova"
print(chatbot.chiedi(client, [{"role": "user", "content": "Cos'è una VLAN?"}]))
```

6. Esegui il chatbot **senza** variabili d'ambiente: deve fermarsi con un messaggio chiaro.

**Parte 3 — il chatbot vero (60 minuti).** Solo se decidi di usare un servizio a pagamento o con prova gratuita, e dopo averne letto condizioni e prezzi:

7. Crea un account sulla console del fornitore, imposta un **limite di spesa** basso, genera una chiave e salvala nel password manager.
8. Imposta `ANTHROPIC_API_KEY` e `MODELLO_AI` (nome del modello preso dalla documentazione) solo nella sessione del terminale.
9. Fai una conversazione di dieci scambi e annota i token: come crescono quelli in ingresso?
10. Aggiungi i comandi `/nuova` e `/costo`, e calcola il costo stimato di 100 messaggi tipici (la scheda del P15 lo chiede), con i prezzi ufficiali e la loro data.

**Parte 4 — il repository (40 minuti).** Repository `p15-chatbot` con il codice, `prova_chatbot.py`, un `.gitignore` (`.env`, `.venv/`), un `.env.esempio` con i nomi delle variabili e valori finti, e un README: cosa fa, come si avvia, quanto costa più o meno e su quali prezzi (con data), limiti (le risposte vanno verificate). Prima del commit, `git status` e una ricerca della chiave nei file: non deve comparire da nessuna parte.

::: esercizio lab-api-ai | Le domande del laboratorio
Rispondi: perché la funzione `chiedi` riceve il client come parametro invece di crearlo al suo interno? Come sono cresciuti i token in ingresso al punto 9?
::: soluzione
Perché così si può sostituire il client vero con uno **finto** nelle prove: verifichi la logica del programma (cronologia, formato, conteggi) senza connessione, senza chiave e senza spesa. È la stessa idea del parametro `oggi` della Lezione 67. Al punto 9 i token in ingresso crescono a ogni scambio, perché ogni richiesta contiene tutta la conversazione precedente; dopo dieci scambi, con la cronologia limitata, smettono di crescere oltre una certa soglia.
::: fine

## Verifica finale

::: quiz l77

## Collegamenti

- Argomenti: [Usare API web da Python](#/topic/G06), [API di modelli AI](#/topic/G19). Progetto: [P15 · Chatbot personale](#/project/P15).
- Prima: [Python per l'automazione](#/lesson/l44), [API REST](#/lesson/l63), [programmazione a oggetti](#/lesson/l67), [prompt engineering](#/lesson/l76).
- Dopo: [crescere e scegliere la specializzazione](#/lesson/l78).
