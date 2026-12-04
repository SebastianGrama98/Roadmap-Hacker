---
id: l28
order: 28
title: Python: file, CSV e gestione degli errori
category: D
topics: D09, D11
level: 1
minutes: 180
objectives: Leggere e scrivere file di testo con with open | Scegliere la modalità giusta tra lettura, scrittura e aggiunta | Costruire percorsi che funzionano su Windows e Linux | Leggere e scrivere file CSV | Gestire gli errori con try, except, else e finally | Validare i dati invece di far chiudere il programma
---

I tuoi programmi finora dimenticavano tutto alla chiusura: l'inventario tornava quello iniziale, il log era incollato nel codice. Oggi impari a **leggere e scrivere file**, compreso il formato CSV che apre anche Excel, e a **gestire gli errori** in modo che un dato sbagliato non faccia crollare il programma.

## Perché ti serve

Uno script da sistemista legge quasi sempre un file (un log, un elenco di server, una configurazione) e ne scrive un altro (un report, un registro). E deve essere **robusto**: un file mancante o una riga malformata non possono fermare un controllo notturno. È anche l'ultimo pezzo che manca al progetto P06, l'inventario salvato su file.

## Spiegazione da zero

Per usare un file lo si **apre**, si legge o si scrive, e lo si **chiude**. In Python si fa con `with open(...)`, che chiude il file da solo alla fine del blocco, anche in caso di errore.

Quando qualcosa va storto (un file che non esiste, un testo dove serviva un numero), Python solleva un'**eccezione**: un oggetto che descrive l'errore. Se nessuno la gestisce, il programma si ferma con il traceback che conosci. Con `try` ed `except` puoi **intercettarla** e decidere cosa fare.

## Concetti fondamentali

### Leggere un file

```python
with open("accessi.log", encoding="utf-8") as f:
    for riga in f:
        riga = riga.rstrip("\n")
        if "FALLITO" in riga:
            print(riga)
```

Scorrere il file riga per riga con `for` funziona anche con file enormi, perché non li carica tutti in memoria. Ogni riga finisce con un ritorno a capo: `rstrip("\n")` lo toglie. In alternativa `f.read()` restituisce tutto il contenuto in una stringa.

Indica sempre `encoding="utf-8"`: senza, su Windows le lettere accentate possono diventare caratteri strani.

### Scrivere un file

| Modalità | Significato | Se il file esiste già |
| --- | --- | --- |
| `"r"` (predefinita) | lettura | lo legge |
| `"w"` | scrittura | **lo svuota e lo riscrive** |
| `"a"` | aggiunta | scrive in fondo |

```python
with open("report.txt", "w", encoding="utf-8") as f:
    f.write("Report del 12 marzo\n")
    f.write(f"Tentativi falliti: {n}\n")
```

`write` non aggiunge il ritorno a capo: lo scrivi tu con `\n`. È la stessa differenza tra `>` e `>>` della Lezione 5.

### Percorsi che funzionano ovunque

```python
from pathlib import Path

cartella = Path.home() / "lab" / "python"
cartella.mkdir(parents=True, exist_ok=True)
file = cartella / "report.txt"
file.exists()
```

`Path.home()` è la tua cartella personale, su Windows come su Linux. L'operatore `/` unisce i pezzi del percorso con il separatore giusto per il sistema. `mkdir(parents=True, exist_ok=True)` crea la cartella e quelle intermedie, senza errori se c'è già.

### I file CSV

Il **CSV** è un formato di testo per le tabelle: una riga per record, campi separati da virgole (o punti e virgola). Lo aprono Excel e LibreOffice. Il modulo `csv` di Python gestisce da solo virgolette, virgole nei campi e intestazioni:

```python
import csv

with open("inventario.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["nome", "ip", "reparto"])
    w.writeheader()
    w.writerow({"nome": "CONT-01", "ip": "192.168.1.21", "reparto": "Contabilità"})

with open("inventario.csv", encoding="utf-8", newline="") as f:
    for pc in csv.DictReader(f):
        print(pc["nome"], pc["ip"])
```

`DictReader` restituisce ogni riga come un **dizionario** con le chiavi prese dall'intestazione: per questo hai studiato i dizionari nella lezione precedente. `newline=""` è richiesto dal modulo `csv` per gestire bene i ritorni a capo. Ricorda che dal CSV tutto arriva come **testo**: i numeri vanno convertiti.

### Gestire gli errori

```python
try:
    eta = int(input("Età: "))
except ValueError:
    print("Non è un numero.")
else:
    print(f"Hai {eta} anni.")
finally:
    print("Fine della domanda.")
```

| Blocco | Quando viene eseguito |
| --- | --- |
| `try` | il codice che potrebbe fallire |
| `except TipoDiErrore` | solo se si verifica quell'errore |
| `else` | solo se nel `try` non c'è stato nessun errore |
| `finally` | sempre, alla fine |

Le eccezioni che incontrerai più spesso: `ValueError` (valore non convertibile), `FileNotFoundError`, `PermissionError`, `KeyError` (chiave mancante), `IndexError`, `ZeroDivisionError`. Con `except ValueError as e:` puoi leggere il messaggio dell'errore in `e`.

::: attenzione Non nascondere gli errori
Un `except:` senza tipo, seguito da `pass`, «inghiotte» qualsiasi errore, anche quelli che non avevi previsto: il programma sembra funzionare e i problemi restano invisibili. Intercetta solo gli errori che sai gestire, e lascia che gli altri si vedano.
:::

### Validare prima, intercettare quando serve

Ci sono due strategie, e si usano entrambe:

- **controllare prima**: `if testo.isdigit():` (Lezione 11), `if file.exists():`;
- **provare e gestire**: `try` / `except`, utile quando i casi possibili sono tanti (un numero con il segno, un file che esiste ma non si può leggere).

Due funzioni di Python aiutano a validare in una riga: `all(...)` è vero se tutte le condizioni sono vere, `any(...)` se almeno una lo è. Per esempio `all(0 <= int(p) <= 255 for p in parti)`.

## Esempi pratici

Un registro con data e ora, come l'`Add-Content` di PowerShell della Lezione 17:

```python
from datetime import datetime
from pathlib import Path

def registra(messaggio):
    log = Path.home() / "lab" / "eventi.log"
    log.parent.mkdir(parents=True, exist_ok=True)
    with open(log, "a", encoding="utf-8") as f:
        f.write(f"{datetime.now():%Y-%m-%d %H:%M:%S} {messaggio}\n")

registra("Controllo completato")
```

Nelle f-string, dopo i due punti si può indicare il formato della data: anno-mese-giorno ore:minuti:secondi.

## Nella vita reale

::: vitareale
Uno script notturno legge un elenco di 200 server da un file CSV e controlla lo spazio disco di ciascuno. Una notte uno dei server è spento e la connessione fallisce. Nella prima versione lo script si fermava al primo errore e il report arrivava vuoto. Nella versione corretta, ogni controllo è in un `try`: il server spento finisce nel report come «non raggiungibile» e gli altri 199 vengono controllati lo stesso.
:::

## Schema riassuntivo

- `with open(file, modalità, encoding="utf-8") as f:` chiude il file da solo.
- `"r"` legge, `"w"` svuota e scrive, `"a"` aggiunge. `write` non va a capo da solo.
- Leggere riga per riga con `for riga in f`; `rstrip("\n")`.
- `Path.home() / "cartella" / "file"`; `mkdir(parents=True, exist_ok=True)`; `exists()`.
- CSV: `csv.DictWriter` (con `writeheader`) e `csv.DictReader`, `newline=""`; i valori arrivano come testo.
- `try` / `except Tipo` / `else` / `finally`; mai `except:` con `pass`.
- `all()` e `any()` per validare in una riga.

## Esercizi guidati

::: esercizio modalita | Quale modalità?
Quale modalità usi per: (a) leggere un log; (b) creare ogni giorno un nuovo report che sostituisce il precedente; (c) aggiungere una riga a un registro senza perdere le precedenti?
::: soluzione
(a) `"r"` (o nessuna, è la predefinita). (b) `"w"`. (c) `"a"`. Usare `"w"` al posto di `"a"` è un errore classico: il registro viene svuotato a ogni esecuzione.
::: fine

::: esercizio conta-righe | Conta le righe con errore
Scrivi una funzione `conta(file, parola)` che restituisce quante righe del file contengono la parola, e che restituisce `None` (con un messaggio) se il file non esiste.
::: soluzione
```python
def conta(file, parola):
    try:
        with open(file, encoding="utf-8") as f:
            return sum(1 for riga in f if parola in riga)
    except FileNotFoundError:
        print(f"Il file {file} non esiste.")
        return None
```
`sum(1 for ...)` conta gli elementi che soddisfano la condizione.
::: fine

::: esercizio media-sicura | La media che non si rompe
Chiedi numeri separati da spazi (per esempio `6 7,5 8`) e calcola la media. Gestisci la virgola come separatore decimale, i valori non numerici e la lista vuota.
::: soluzione
```python
testo = input("Voti separati da spazi: ")
voti = []
for parte in testo.split():
    try:
        voti.append(float(parte.replace(",", ".")))
    except ValueError:
        print(f"Ignoro «{parte}»: non è un numero.")
if voti:
    print(f"Media: {sum(voti) / len(voti):.2f}")
else:
    print("Nessun voto valido.")
```
::: fine

## Esercizi autonomi

::: esercizio log-file | Il log da file
Salva il log della Lezione 5 in `~/lab/accessi.log` (se non l'hai più, ricrealo con il comando della Lezione 5). Modifica l'analizzatore della Lezione 27 perché lo legga dal file, con un messaggio chiaro se il file non esiste.
::: soluzione
Sostituisci la stringa `LOG` con la lettura del file:

```python
from pathlib import Path

file = Path.home() / "lab" / "accessi.log"
try:
    righe = file.read_text(encoding="utf-8").splitlines()
except FileNotFoundError:
    print(f"Non trovo {file}: crealo come nella Lezione 5.")
    righe = []
for riga in righe:
    ...
```
`read_text` legge tutto il file in una stringa: comodo per file piccoli come questo.
::: fine

::: esercizio righe-malformate | La riga rotta
Aggiungi al file del log una riga incompleta, per esempio `2027-01-09 12:00:00 10.0.0.9`. Cosa succede all'analizzatore? Rendilo robusto, contando le righe scartate.
::: soluzione
Lo spacchettamento `data, ora, ip, utente, esito = riga.split()` dà `ValueError` perché i campi sono 3 e non 5. Soluzione:

```python
scartate = 0
for riga in righe:
    try:
        data, ora, ip, utente, esito = riga.split()
    except ValueError:
        scartate += 1
        continue
    ...
print(f"Righe scartate: {scartate}")
```
In un report vero le righe scartate vanno sempre dichiarate: un'analisi che le ignora in silenzio può nascondere proprio l'evento interessante.
::: fine

## Laboratorio

Obiettivo: la seconda versione dell'inventario, che salva i PC in un file CSV e sopravvive agli input sbagliati. Tempo: 120 minuti in due sessioni.

Requisiti:

1. All'avvio carica `~/lab/python/inventario.csv`; se non esiste parte da un inventario vuoto, senza errori.
2. Ogni PC è un dizionario con le chiavi `nome`, `ip`, `reparto`.
3. Menu: elenca, aggiungi, rimuovi, esci. Ogni modifica viene **salvata subito** nel file.
4. L'IP viene validato con una funzione `ip_valido(ip)`: quattro parti numeriche da 0 a 255.
5. Il programma non si chiude mai per un input sbagliato.
6. Dopo averlo usato, apri `inventario.csv` con un editor di testo e poi con LibreOffice Calc (o Excel, copiandolo su Windows): vedi la tabella.

Organizza il codice in funzioni: `carica()`, `salva(inventario)`, `ip_valido(ip)`, `aggiungi(...)`, `elenca(...)`, `rimuovi(...)`, `main()`.

::: esercizio lab-csv | La soluzione
Confronta solo dopo aver provato: chiudi e riapri il programma per verificare che i dati restino.
::: suggerimento
In `carica()` intercetta `FileNotFoundError` e restituisci una lista vuota. In `salva()` crea prima la cartella con `mkdir(parents=True, exist_ok=True)`.
::: soluzione
```python
# inventario2.py - inventario dei PC salvato in un file CSV
import csv
from pathlib import Path

FILE = Path.home() / "lab" / "python" / "inventario.csv"
CAMPI = ["nome", "ip", "reparto"]


def carica():
    """Legge l'inventario dal file; se il file non c'è, parte da una lista vuota."""
    try:
        with open(FILE, encoding="utf-8", newline="") as f:
            return list(csv.DictReader(f))
    except FileNotFoundError:
        return []


def salva(inventario):
    """Scrive tutto l'inventario nel file CSV."""
    FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(FILE, "w", encoding="utf-8", newline="") as f:
        scrittore = csv.DictWriter(f, fieldnames=CAMPI)
        scrittore.writeheader()
        scrittore.writerows(inventario)


def ip_valido(ip):
    parti = ip.split(".")
    if len(parti) != 4:
        return False
    try:
        return all(0 <= int(p) <= 255 for p in parti)
    except ValueError:
        return False


def aggiungi(inventario):
    nome = input("Nome del PC: ").strip().upper()
    ip = input("Indirizzo IP: ").strip()
    reparto = input("Reparto: ").strip().capitalize()
    if not nome or any(pc["nome"] == nome for pc in inventario):
        print("Nome vuoto o già presente.")
    elif not ip_valido(ip):
        print("Indirizzo IP non valido.")
    else:
        inventario.append({"nome": nome, "ip": ip, "reparto": reparto})
        salva(inventario)
        print(f"{nome} aggiunto e salvato.")


def elenca(inventario):
    if not inventario:
        print("Inventario vuoto.")
    for i, pc in enumerate(inventario, start=1):
        print(f"{i}. {pc['nome']:<10} {pc['ip']:<15} {pc['reparto']}")


def rimuovi(inventario):
    nome = input("Nome del PC da rimuovere: ").strip().upper()
    for pc in inventario:
        if pc["nome"] == nome:
            inventario.remove(pc)
            salva(inventario)
            print(f"{nome} rimosso.")
            return
    print("PC non trovato.")


def main():
    inventario = carica()
    print(f"Caricati {len(inventario)} PC da {FILE}")
    while True:
        scelta = input("\n1) Elenca  2) Aggiungi  3) Rimuovi  0) Esci\nScelta: ").strip()
        if scelta == "0":
            break
        elif scelta == "1":
            elenca(inventario)
        elif scelta == "2":
            aggiungi(inventario)
        elif scelta == "3":
            rimuovi(inventario)
        else:
            print("Scelta non valida.")


if __name__ == "__main__":
    main()
```

Nota `ip_valido`: il `try` intercetta le parti non numeriche (come `x`), mentre il controllo dell'intervallo scarta valori come `300`. Questo programma, con un README e qualche schermata, è il progetto P06 pronto per GitHub: lo pubblicherai nella prossima lezione.
::: fine

## Verifica finale

::: quiz l28

## Collegamenti

- Argomenti: [File](#/topic/D09), [Gestione degli errori](#/topic/D11).
- Prima: [funzioni](#/lesson/l26), [stringhe e strutture dati](#/lesson/l27).
- Progetto collegato: [P06 · Programma per gestire un inventario](#/project/P06). Dopo: [Git e GitHub](#/lesson/l29).
