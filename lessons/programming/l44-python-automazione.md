---
id: l44
order: 44
title: Python per l'automazione dei sistemi
category: D
topics: D20
level: 2
minutes: 180
objectives: Esplorare file e cartelle con pathlib | Controllare spazio e copiare file con shutil | Eseguire comandi di sistema con subprocess in modo sicuro | Estrarre informazioni dai log con le espressioni regolari | Creare script con argomenti usando argparse | Salvare un report in JSON da pianificare
---

Bash è perfetto per mettere in fila comandi. Quando però devi **elaborare** quello che i comandi restituiscono (contare, raggruppare, confrontare, produrre un report) Python è più chiaro e più robusto. In questa lezione unisci il Python che conosci (funzioni, file, dizionari, eccezioni: Lezioni 26–28) con il sistema: file, comandi e log del tuo server.

## Perché ti serve

Molti compiti da sistemista sono «leggi tanti dati, tirane fuori l'essenziale»: quali IP tentano di entrare via SSH, quali cartelle crescono, quali servizi sono fermi su dieci server. Uno script Python che lo fa in pochi secondi, e che puoi pianificare, vale ore di lavoro a mano. È anche il cuore del progetto **P10 «Analisi di log»**, un ottimo pezzo da portfolio.

## Spiegazione da zero

Quattro moduli della libreria standard, già presenti in Python senza installare nulla:

- **pathlib**: percorsi, cartelle e file come oggetti;
- **shutil**: operazioni «da Esplora file»: copiare, spostare, comprimere, spazio su disco;
- **subprocess**: eseguire comandi di sistema e leggerne il risultato;
- **re**: le espressioni regolari, per trovare schemi nel testo.

E due di supporto: **argparse** per gli argomenti da riga di comando, **json** per salvare i risultati.

## Concetti fondamentali

### pathlib: i percorsi come oggetti

```python
from pathlib import Path

p = Path("/var/log/syslog")
print(p.name, p.suffix, p.parent)   # syslog  /var/log
casa = Path.home()
report = casa / "report" / "oggi.txt"   # l'operatore / unisce i percorsi
```

| Metodo | Cosa fa |
| --- | --- |
| `p.exists()`, `p.is_file()`, `p.is_dir()` | controlli |
| `p.iterdir()` | il contenuto di una cartella |
| `p.glob("*.log")`, `p.rglob("*.log")` | file che corrispondono, nella cartella o anche nelle sottocartelle |
| `p.stat().st_size`, `p.stat().st_mtime` | dimensione in byte, data di ultima modifica |
| `p.read_text()`, `p.write_text(testo)` | leggere e scrivere in un colpo |
| `p.mkdir(parents=True, exist_ok=True)` | creare la cartella (e le intermedie) se manca |

### shutil

```python
import shutil

uso = shutil.disk_usage("/")
print(f"{uso.used / uso.total:.0%} usato")
shutil.copy2("config.yaml", "config.yaml.bak")       # copia mantenendo le date
shutil.make_archive("/srv/backup/sito", "gztar", "/var/www/html")
```

### subprocess: eseguire comandi

```python
import subprocess

r = subprocess.run(["systemctl", "is-active", "nginx"],
                   capture_output=True, text=True, timeout=10)
print(r.returncode, r.stdout.strip())
```

- Il comando si passa come **lista** di parole, non come stringa unica. Così Python non passa per la shell e un nome strano (con spazi o `;`) non può diventare un secondo comando. Evita `shell=True`, soprattutto con dati che arrivano dall'esterno.
- `capture_output=True` e `text=True` raccolgono l'output come testo in `r.stdout` e `r.stderr`.
- `r.returncode` è il codice di uscita (0 = successo), come `$?` in Bash.
- Con `check=True`, un codice diverso da 0 solleva `subprocess.CalledProcessError`, da gestire con `try`/`except` (Lezione 28).
- `timeout` evita che lo script resti bloccato per sempre.

### re: trovare schemi nel testo

Una riga di log di un accesso SSH fallito:

```text
Oct 16 09:12:01 srv-lab sshd[1201]: Failed password for invalid user admin from 203.0.113.5 port 52122 ssh2
```

L'espressione regolare per estrarre utente e IP:

```python
import re
FALLITO = re.compile(r"Failed password for (?:invalid user )?(\S+) from (\S+)")
m = FALLITO.search(riga)
if m:
    utente, ip = m.groups()
```

| Simbolo | Significato |
| --- | --- |
| `\S+` | una o più lettere che non sono spazi (una «parola») |
| `\d+` | una o più cifre |
| `( … )` | un **gruppo**: la parte che vuoi estrarre |
| `(?: … )?` | un gruppo che non estrai, facoltativo |
| `.*` | qualsiasi cosa |

La `r` prima delle virgolette (*raw string*) evita che Python interpreti le barre rovesciate. Per provare le espressioni regolari ci sono siti come regex101.com: incolla una riga di log e vedi cosa viene catturato.

### argparse e Counter

`argparse` trasforma uno script in un vero comando, con argomenti, valori predefiniti e un aiuto automatico (`--help`). `collections.Counter` è un dizionario che conta: `conta[ip] += 1` e poi `conta.most_common(5)`.

## Esempi pratici

Lo script del progetto P10: legge un log SSH e riassume tentativi falliti e accessi riusciti.

```python
"""Riassume gli accessi SSH falliti e riusciti da un file di log."""
import argparse
import re
from collections import Counter
from pathlib import Path

FALLITO = re.compile(r"Failed password for (?:invalid user )?(\S+) from (\S+)")
RIUSCITO = re.compile(r"Accepted (\S+) for (\S+) from (\S+)")


def analizza(righe):
    ip_falliti = Counter()
    utenti_falliti = Counter()
    riusciti = []
    for riga in righe:
        if m := FALLITO.search(riga):
            utente, ip = m.groups()
            ip_falliti[ip] += 1
            utenti_falliti[utente] += 1
        elif m := RIUSCITO.search(riga):
            metodo, utente, ip = m.groups()
            riusciti.append((utente, ip, metodo))
    return ip_falliti, utenti_falliti, riusciti


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, help="file di log da analizzare")
    parser.add_argument("--soglia", type=int, default=3,
                        help="tentativi falliti da cui segnalare un IP")
    args = parser.parse_args()

    if not args.file.is_file():
        parser.error(f"il file {args.file} non esiste")

    with args.file.open(encoding="utf-8", errors="replace") as f:
        ip_falliti, utenti_falliti, riusciti = analizza(f)

    print(f"Tentativi falliti: {sum(ip_falliti.values())}")
    print("IP con più tentativi:")
    for ip, n in ip_falliti.most_common(5):
        segnale = "  <-- da controllare" if n >= args.soglia else ""
        print(f"  {ip:<16} {n:>4}{segnale}")
    print("Utenti più provati:", ", ".join(f"{u} ({n})" for u, n in utenti_falliti.most_common(5)))
    print(f"Accessi riusciti: {len(riusciti)}")
    for utente, ip, metodo in riusciti:
        print(f"  {utente} da {ip} con {metodo}")


if __name__ == "__main__":
    main()
```

Novità da notare: `if m := …` (l'operatore «tricheco») assegna e controlla nella stessa riga; `errors="replace"` evita che un carattere strano nel log blocchi tutto; `parser.error` esce con un messaggio chiaro. Si usa così: `python3 analizza_ssh.py auth-esempio.log --soglia 3`.

Il file di prova `auth-esempio.log` lo crei tu, con righe come quella dei concetti fondamentali e indirizzi riservati agli esempi (`203.0.113.x`, `198.51.100.x`). Sul server, i log veri di SSH li esporti dal journal:

```bash
journalctl -u ssh --since "7 days ago" --no-pager > ~/ssh-settimana.log
```

## Nella vita reale

::: vitareale
Un tecnico di un'azienda con 12 server Linux deve ogni lunedì controllare spazio, servizi e accessi falliti. A mano: un'ora e mezza, e qualche server saltato quando c'è fretta. Scrive uno script Python che si collega a ogni server via SSH con una chiave, esegue tre comandi, raccoglie i risultati e produce un report con solo le anomalie. Il lunedì il controllo richiede cinque minuti di lettura. Lo script è nel repository Git del reparto, con un README: quando il tecnico è in ferie, lo usa un collega.
:::

## Schema riassuntivo

- `pathlib.Path`: `/` per unire, `glob`/`rglob`, `stat()`, `read_text`/`write_text`, `mkdir(parents=True, exist_ok=True)`.
- `shutil`: `disk_usage`, `copy2`, `move`, `make_archive`.
- `subprocess.run([…], capture_output=True, text=True, timeout=…)`: comando come lista, mai `shell=True` con dati esterni; `returncode`, `check=True`.
- `re`: `compile`, `search`, gruppi `( )`, `\S+`, `\d+`; stringhe `r"…"`.
- `argparse` per gli argomenti, `Counter` per contare, `json.dumps(…, indent=2)` per i report.
- Bash per mettere in fila comandi, Python per elaborare dati.

## Esercizi guidati

::: esercizio pathlib | Le parti di un percorso
Per `p = Path("/srv/backup/www-2027-10-16.tar.gz")`, cosa danno `p.name`, `p.parent`, `p.suffix` e `p.suffixes`?
::: soluzione
`p.name` → `www-2027-10-16.tar.gz`; `p.parent` → `/srv/backup`; `p.suffix` → `.gz` (solo l'ultima estensione); `p.suffixes` → `['.tar', '.gz']`.
::: fine

::: esercizio lista | Perché una lista?
Un collega scrive `subprocess.run(f"ls {cartella}", shell=True)`, dove `cartella` arriva da un modulo web. Cosa può andare storto?
::: soluzione
Se qualcuno scrive come cartella `x; rm -rf ~`, la shell esegue due comandi: è una **command injection**. Con `subprocess.run(["ls", cartella])` il valore arriva a `ls` come un unico argomento, qualunque cosa contenga. Ancora meglio, per elencare file si usa direttamente `Path(cartella).iterdir()`, senza comandi esterni.
::: fine

::: esercizio regex | Le righe riuscite
Scrivi l'espressione regolare che da `Accepted publickey for seba from 192.168.60.1 port 50500 ssh2` estrae metodo, utente e IP.
::: soluzione
`re.compile(r"Accepted (\S+) for (\S+) from (\S+)")`: i tre gruppi catturano `publickey`, `seba` e `192.168.60.1`. È la stessa usata nello script di esempio.
::: fine

## Esercizi autonomi

::: esercizio controllo | Il controllo del server
Scrivi uno script che: calcola la percentuale di disco usata su `/`; elenca i 5 file più grandi in `/var/log`; controlla se `ssh`, `nginx` e `cron` sono attivi; salva tutto in un file JSON nella cartella `~/report` con la data nel nome.
::: suggerimento
`shutil.disk_usage`, `Path.rglob("*")` con `stat().st_size`, `subprocess.run(["systemctl", "is-active", nome], …)`, `json.dumps`.
::: soluzione
```python
"""Controllo rapido del server: disco, file grandi, servizi. Scrive anche un report JSON."""
import json
import shutil
import subprocess
from datetime import datetime
from pathlib import Path

SERVIZI = ["ssh", "nginx", "cron"]
CARTELLA_LOG = Path("/var/log")


def spazio_disco(percorso="/"):
    uso = shutil.disk_usage(percorso)
    return round(uso.used / uso.total * 100, 1)


def file_piu_grandi(cartella, quanti=5):
    file = []
    for p in cartella.rglob("*"):
        try:
            if p.is_file():
                file.append((p.stat().st_size, p))
        except PermissionError:
            continue
    file.sort(reverse=True)
    return [(str(p), round(dim / 1_048_576, 2)) for dim, p in file[:quanti]]


def stato_servizio(nome):
    try:
        r = subprocess.run(["systemctl", "is-active", nome],
                           capture_output=True, text=True, timeout=10)
    except FileNotFoundError:
        return "systemctl non disponibile"
    return r.stdout.strip() or r.stderr.strip()


def main():
    report = {
        "data": datetime.now().isoformat(timespec="seconds"),
        "disco_percento": spazio_disco("/"),
        "file_piu_grandi_MB": file_piu_grandi(CARTELLA_LOG),
        "servizi": {s: stato_servizio(s) for s in SERVIZI},
    }
    print(f"Disco /: {report['disco_percento']}% usato")
    for percorso, mb in report["file_piu_grandi_MB"]:
        print(f"  {mb:>8} MB  {percorso}")
    for nome, stato in report["servizi"].items():
        print(f"  {nome:<8} {stato}")

    destinazione = Path.home() / "report"
    destinazione.mkdir(exist_ok=True)
    nome_file = destinazione / f"controllo-{datetime.now():%Y-%m-%d}.json"
    nome_file.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Report salvato in {nome_file}")


if __name__ == "__main__":
    main()
```
Le cartelle dei log che il tuo utente non può leggere vengono saltate: per un controllo completo eseguilo con `sudo`, ma in quel caso il report finisce nella cartella di root.
::: fine

::: esercizio vecchi | I backup vecchi
Scrivi una funzione `vecchi(cartella, giorni)` che restituisca i file `.tar.gz` più vecchi di N giorni, senza cancellarli.
::: soluzione
```python
import time
from pathlib import Path

def vecchi(cartella, giorni):
    limite = time.time() - giorni * 86400
    return sorted(p for p in Path(cartella).glob("*.tar.gz")
                  if p.stat().st_mtime < limite)
```
`st_mtime` è la data di ultima modifica in secondi dal 1970; un giorno sono 86 400 secondi. Restituire l'elenco invece di cancellare permette una **prova a secco**: prima lo stampi e controlli, poi aggiungi `p.unlink()` per cancellare davvero.
::: fine

## Laboratorio

Obiettivo: il progetto P10 sul server `srv-lab`, con dati veri del tuo laboratorio. Tempo: 120 minuti in due sessioni.

**Parte 1 — preparare i dati (20 minuti).**

1. Crea una cartella `~/p10` sul server e dentro il file `auth-esempio.log` con 6–8 righe inventate come quella dei concetti fondamentali, usando gli indirizzi `203.0.113.x` e `198.51.100.x` (riservati agli esempi, non appartengono a nessuno).
2. Genera qualche dato vero: dal PC tenta tre accessi SSH a `srv-lab` con un utente inesistente (`ssh -p 2223 prova@127.0.0.1`). Con le password disattivate (Lezione 42) vedrai righe diverse da «Failed password»: annotale.
3. Esporta i log veri: `journalctl -u ssh --since today --no-pager > ~/p10/ssh-oggi.log`.

**Parte 2 — lo script (50 minuti).**

4. Scrivi `analizza_ssh.py` dagli esempi pratici e provalo sul file di esempio, con `--help` e con un file che non esiste.
5. Provalo su `ssh-oggi.log`. Le righe dei tuoi tentativi del punto 2 vengono contate? Aggiungi un'espressione regolare per le righe `Invalid user NOME from IP` e contale insieme ai fallimenti.
6. Aggiungi l'opzione `--json` che, se presente, salva il riepilogo in un file JSON invece di stamparlo.
7. Confronto con Bash (Lezione 5), richiesto dal progetto: lo stesso conteggio degli IP in una riga sola.

```bash
grep "Failed password" auth-esempio.log | grep -oE "from [0-9.]+" | sort | uniq -c | sort -rn
```

Annota nel README pregi e limiti delle due soluzioni: la riga Bash è rapidissima per una domanda al volo; lo script Python è più facile da estendere, provare e riusare.

**Parte 3 — automazione (30 minuti).**

8. Scrivi il controllo del server dagli esercizi autonomi e pianificalo ogni giorno alle 7 con cron, ricordando il percorso completo di `python3` (lo trovi con `which python3`).
9. Dopo due giorni, controlla che in `~/report` ci siano due file.

**Parte 4 — portfolio (20 minuti).** Repository Git `p10-analisi-log` con lo script, il file di **esempio** (mai i log veri: contengono indirizzi e nomi reali), un README con lo scopo, come si usa, un esempio di output e cosa hai imparato.

::: esercizio lab-py | Le domande del laboratorio
Rispondi: quali righe hai visto nel log per i tentativi al punto 2, e perché sono diverse da «Failed password»? Perché nel repository va solo il file di esempio?
::: soluzione
Con le password disattivate, sshd rifiuta prima ancora di chiedere la password: compaiono righe come `Invalid user prova from …` e chiusure della connessione durante l'autenticazione, non «Failed password». Per questo l'analisi va adattata ai log reali, non solo a quelli di esempio. I log veri contengono indirizzi IP, nomi utente e orari: sono **dati personali e informazioni sul sistema** che non devono finire in un repository pubblico.
::: fine

## Verifica finale

::: quiz l44

## Collegamenti

- Argomento: [Python per l'automazione dei sistemi](#/topic/D20). Progetto: [P10 · Analisi di log](#/project/P10).
- Prima: [funzioni](#/lesson/l26), [strutture dati](#/lesson/l27), [file ed errori](#/lesson/l28), [Bash](#/lesson/l43).
- Dopo: [HTML e CSS](#/lesson/l45).
