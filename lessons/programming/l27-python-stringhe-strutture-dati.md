---
id: l27
order: 27
title: Python: stringhe, dizionari, insiemi e tuple
category: D
topics: D08, D10
level: 1
minutes: 210
objectives: Pulire, cercare e trasformare il testo con i metodi delle stringhe | Estrarre un dato da una riga di log | Formattare il testo in colonne | Usare i dizionari per associare e contare | Usare gli insiemi per eliminare i duplicati e confrontare elenchi | Usare le tuple e lo spacchettamento | Scegliere la struttura di dati giusta per il problema
---

Le liste sono ottime per gli elenchi in ordine. Ma molti problemi sono diversi: «quante volte compare ogni indirizzo?», «quali utenti sono comparsi almeno una volta?», «qual è l'IP di questo PC?». Oggi aggiungi alla tua cassetta degli attrezzi le **stringhe** usate sul serio e tre nuove strutture: **dizionari**, **insiemi** e **tuple**.

## Perché ti serve

Quasi tutto ciò che un sistemista o un analista di sicurezza elabora è **testo**: log, output di comandi, file di configurazione, elenchi di indirizzi. Estrarre l'informazione giusta da una riga e contarla per gruppi è il cuore dell'analisi dei log, e del progetto P10 che farai in Fase 3. Il dizionario è lo strumento che lo rende facile.

## Spiegazione da zero

Una **stringa** è una sequenza di caratteri. Si comporta in parte come una lista (indici, fette, `len`, `for`), ma è **immutabile**: i suoi metodi non la modificano, **restituiscono una stringa nuova**.

Un **dizionario** associa **chiavi** a **valori**, come una rubrica: dal nome trovi il numero. Un **insieme** è una raccolta **senza doppioni** e senza ordine. Una **tupla** è come una lista che non si può modificare, utile per dati che vanno insieme (un indirizzo e la sua porta).

## Concetti fondamentali

### I metodi delle stringhe

| Metodo | Esempio | Risultato |
| --- | --- | --- |
| `strip()` | `"  web01  ".strip()` | `'web01'` |
| `lower()`, `upper()` | `"WEB01".lower()` | `'web01'` |
| `replace(a, b)` | `"web01".replace("01", "02")` | `'web02'` |
| `startswith()`, `endswith()` | `"report.csv".endswith(".csv")` | `True` |
| `find(x)` | `"srv.azienda.local".find(".")` | `3` (−1 se non c'è) |
| `count(x)` | `"10.0.0.1".count(".")` | `3` |
| `split()`, `join()` | Lezione 18 | |
| `in` | `"invalid user" in riga` | `True` o `False` |

Ricorda l'immutabilità: `nome.upper()` da solo non cambia `nome`; serve `nome = nome.upper()`.

Fette e indici funzionano come nelle liste: `"Server-WEB01"[:6]` è `'Server'`, `[-5:]` gli ultimi cinque caratteri.

### Estrarre un dato da una riga

Una riga tipica del log di SSH su Linux:

```text
Jan 12 10:01:22 srv sshd[812]: Failed password for invalid user admin from 203.0.113.7 port 51022 ssh2
```

Per prendere l'indirizzo: dividi in parole e prendi quella dopo `from`.

```python
parti = riga.split()
ip = parti[parti.index("from") + 1]      # '203.0.113.7'
```

È lo stesso ragionamento di `cut` nella Lezione 5, ma più flessibile: la posizione si trova cercando una parola, anche se il numero di campi cambia da riga a riga.

### Formattare in colonne

Nelle f-string, dopo i due punti puoi indicare **allineamento** e **larghezza**: `<` a sinistra, `>` a destra, `^` al centro.

```python
print(f"{'HOST':<15}{'TENTATIVI':>10}")
print(f"{'10.0.0.66':<15}{5:>10}")
```

### Dizionari

```python
porte = {"ssh": 22, "http": 80, "https": 443}
porte["ssh"]                 # 22
porte["rdp"] = 3389          # aggiunge una coppia
"dns" in porte               # False: controlla le chiavi
porte.get("dns", 53)         # 53: valore predefinito se la chiave manca
for nome, numero in porte.items():
    print(nome, numero)
```

Le chiavi sono uniche. Chiedere una chiave che non esiste con le quadre dà **KeyError**: usa `in` o `get` quando non sei sicuro.

Lo schema più utile in assoluto, **contare**:

```python
conteggi = {}
for ip in ["10.0.0.66", "192.168.1.41", "10.0.0.66"]:
    conteggi[ip] = conteggi.get(ip, 0) + 1
# {'10.0.0.66': 2, '192.168.1.41': 1}
```

Per ordinare un dizionario per valore, dal più grande:

```python
sorted(conteggi.items(), key=lambda coppia: coppia[1], reverse=True)
```

`key=` dice a `sorted` **in base a cosa** ordinare: qui il secondo elemento di ogni coppia (il conteggio). `lambda` crea una piccola funzione senza nome, in una riga.

### Insiemi

```python
utenti = {"anna", "luca", "anna"}       # {'anna', 'luca'}
ieri = {22, 80, 443}
oggi = {22, 443, 3389}
oggi - ieri      # {3389}: le nuove
ieri - oggi      # {80}: le sparite
ieri & oggi      # {22, 443}: in comune
ieri | oggi      # tutte
```

Un insieme si scrive tra graffe come un dizionario, ma senza i due punti. Un insieme vuoto si crea con `set()`, perché `{}` è un dizionario vuoto. L'esercizio sulle porte della Lezione 18 diventa una riga.

### Tuple

```python
servizio = ("10.0.0.5", 443)
ip, porta = servizio          # spacchettamento
```

Una tupla si scrive tra parentesi tonde e **non si può modificare**. Lo **spacchettamento** assegna i suoi elementi a più variabili in una volta: lo usi già, senza saperlo, in `for nome, numero in porte.items()`.

### Quale struttura scegliere?

| Ti serve… | Usa |
| --- | --- |
| un elenco in ordine, con possibili doppioni | lista |
| associare un'informazione a una chiave, o contare | dizionario |
| togliere i doppioni, controllare l'appartenenza, confrontare elenchi | insieme |
| un piccolo gruppo fisso di valori che vanno insieme | tupla |

## Esempi pratici

Contare le parole più frequenti di un testo (minuscole, senza punteggiatura):

```python
testo = "Il server non risponde. Il server di posta non risponde."
pulito = testo.lower().replace(".", "")
conteggi = {}
for parola in pulito.split():
    conteggi[parola] = conteggi.get(parola, 0) + 1
for parola, n in sorted(conteggi.items(), key=lambda c: c[1], reverse=True)[:3]:
    print(f"{parola:<10}{n}")
```

Stampa `il`, `server`, `non` (2 volte ciascuna): la stessa tecnica conta indirizzi, utenti, errori.

## Nella vita reale

::: vitareale
Un server Linux esposto a Internet registra migliaia di accessi SSH falliti al giorno. L'analista scrive 20 righe di Python: per ogni riga con «Failed password» estrae l'indirizzo con `split`, conta i tentativi per indirizzo con un dizionario e raccoglie i nomi utente provati in un insieme. In un secondo ha la classifica degli indirizzi più aggressivi e scopre che provano sempre gli stessi nomi: admin, root, test. Da lì decide le regole del firewall.
:::

## Schema riassuntivo

- Stringhe immutabili: i metodi restituiscono stringhe nuove (`strip`, `lower`, `replace`, `find`, `count`, `startswith`, `split`, `join`).
- Estrarre un campo: `split()` e la parola dopo un riferimento (`index("from") + 1`).
- f-string con larghezza e allineamento: `{x:<15}`, `{n:>5}`.
- Dizionario: chiave → valore; `get(chiave, predefinito)`; contare con `d[k] = d.get(k, 0) + 1`.
- Ordinare per valore: `sorted(d.items(), key=lambda c: c[1], reverse=True)`.
- Insieme: niente doppioni; `-`, `&`, `|`. Vuoto con `set()`.
- Tupla: valori fissi, spacchettamento `a, b = t`.

## Esercizi guidati

::: esercizio pulisci | Pulisci il nome
Un utente scrive il nome del PC come `"  cont-02 "`. Trasformalo in `"CONT-02"` con una riga.
::: soluzione
`nome = nome.strip().upper()`. I metodi si possono concatenare: ognuno lavora sul risultato del precedente.
::: fine

::: esercizio estrai | Estrai l'utente
Dalla riga `Jan 12 10:01:22 srv sshd[812]: Failed password for invalid user admin from 203.0.113.7 port 51022 ssh2` estrai il nome utente provato.
::: suggerimento
Il nome utente è la parola prima di `from`.
::: soluzione
```python
parti = riga.split()
utente = parti[parti.index("from") - 1]     # 'admin'
```
Attenzione: per un utente esistente la riga non contiene «invalid user», ma il nome resta comunque la parola prima di `from`.
::: fine

::: esercizio dizionario | Rubrica dei servizi
Crea un dizionario che associa i nomi `ssh`, `dns`, `https`, `rdp` alle loro porte. Poi chiedi un nome all'utente e stampa la porta, oppure «servizio sconosciuto».
::: soluzione
```python
porte = {"ssh": 22, "dns": 53, "https": 443, "rdp": 3389}
nome = input("Servizio: ").strip().lower()
print(porte.get(nome, "servizio sconosciuto"))
```
::: fine

## Esercizi autonomi

::: esercizio inverso | Dalla porta al nome
Con lo stesso dizionario, costruisci il dizionario inverso (porta → nome) con un ciclo, poi cerca la porta 3389.
::: soluzione
```python
inverso = {}
for nome, porta in porte.items():
    inverso[porta] = nome
print(inverso.get(3389))    # 'rdp'
```
::: fine

::: esercizio unici | Visitatori unici
Hai una lista di indirizzi IP con molti doppioni. Stampa quanti indirizzi diversi ci sono e l'elenco ordinato.
::: soluzione
```python
ip = ["10.0.0.1", "10.0.0.2", "10.0.0.1", "10.0.0.3", "10.0.0.2"]
unici = set(ip)
print(len(unici), sorted(unici))     # 3 ['10.0.0.1', '10.0.0.2', '10.0.0.3']
```
::: fine

::: esercizio tabella | Report in colonne
Dato `conteggi = {"10.0.0.66": 5, "192.168.1.41": 1, "203.0.113.7": 12}`, stampa una tabella con intestazione, indirizzi allineati a sinistra e numeri a destra, dal più grande al più piccolo.
::: soluzione
```python
print(f"{'INDIRIZZO':<16}{'TENTATIVI':>10}")
for ip, n in sorted(conteggi.items(), key=lambda c: c[1], reverse=True):
    print(f"{ip:<16}{n:>10}")
```
::: fine

## Laboratorio

Obiettivo: un analizzatore di log che conta i tentativi falliti per indirizzo, raccoglie gli utenti provati e segnala gli indirizzi sospetti. Usa lo stesso log della Lezione 5, così puoi confrontare Python con i comandi Linux. Tempo: 150 minuti in due sessioni.

**Parte 1 — prepara (20 minuti).** Crea `~/lab/python/analisi_log.py` e incolla in cima il log come stringa su più righe (i file li userai nella prossima lezione):

```python
LOG = """2027-01-09 08:01:12 192.168.1.20 mario OK
2027-01-09 08:03:45 192.168.1.35 anna OK
2027-01-09 08:15:02 10.0.0.66 admin FALLITO
2027-01-09 08:15:04 10.0.0.66 admin FALLITO
2027-01-09 08:15:07 10.0.0.66 root FALLITO
2027-01-09 08:20:31 192.168.1.20 mario OK
2027-01-09 09:02:10 192.168.1.41 luca FALLITO
2027-01-09 09:02:30 192.168.1.41 luca OK
2027-01-09 09:47:55 10.0.0.66 admin FALLITO
2027-01-09 10:12:08 192.168.1.35 anna OK
2027-01-09 11:30:44 172.16.5.9 backup OK
2027-01-09 11:31:02 10.0.0.66 test FALLITO"""
```

**Parte 2 — analizza (80 minuti).** Per ogni riga (`LOG.splitlines()`), spacchetta i cinque campi. Costruisci:

1. un dizionario `falliti_per_ip` con il numero di tentativi falliti per indirizzo;
2. un dizionario `utenti_provati` che per ogni indirizzo raccoglie in un **insieme** i nomi utente provati nei tentativi falliti;
3. un insieme `utenti_ok` con gli utenti che hanno avuto almeno un accesso riuscito.

Poi stampa: la tabella dei tentativi falliti per indirizzo, dal più alto, con accanto i nomi provati; gli utenti con accessi riusciti; l'elenco degli **indirizzi sospetti**, cioè quelli con almeno 3 fallimenti **oppure** almeno 2 nomi utente diversi.

**Parte 3 — confronta (50 minuti).** Esegui nella VM la pipeline della Lezione 5 sullo stesso log: i numeri coincidono? Poi aggiungi tu una regola in Python che con una sola riga di Bash sarebbe difficile, per esempio segnalare gli indirizzi che hanno avuto un accesso riuscito **dopo** almeno un fallimento (come `192.168.1.41`).

::: esercizio lab-log2 | La soluzione
Aprila dopo aver provato da solo.
::: suggerimento
`dizionario.setdefault(chiave, set())` restituisce l'insieme di quella chiave, creandolo vuoto se non c'è: poi ci aggiungi il nome con `.add()`.
::: soluzione
```python
falliti_per_ip = {}
utenti_provati = {}
utenti_ok = set()

for riga in LOG.splitlines():
    data, ora, ip, utente, esito = riga.split()
    if esito == "FALLITO":
        falliti_per_ip[ip] = falliti_per_ip.get(ip, 0) + 1
        utenti_provati.setdefault(ip, set()).add(utente)
    else:
        utenti_ok.add(utente)

print("Tentativi falliti per indirizzo:")
for ip, n in sorted(falliti_per_ip.items(), key=lambda coppia: coppia[1], reverse=True):
    nomi = ", ".join(sorted(utenti_provati[ip]))
    print(f"  {ip:<15} {n}  ({nomi})")

print("Utenti con almeno un accesso riuscito:", ", ".join(sorted(utenti_ok)))
sospetti = [ip for ip, n in falliti_per_ip.items() if n >= 3 or len(utenti_provati[ip]) >= 2]
print("Indirizzi sospetti:", sospetti)
```

Risultato: `10.0.0.66` con 5 tentativi (admin, root, test) e `192.168.1.41` con 1 (luca); sospetto solo `10.0.0.66`. Gli stessi numeri della pipeline Bash.
::: fine

## Verifica finale

::: quiz l27

## Collegamenti

- Argomenti: [Stringhe](#/topic/D08), [Strutture dati](#/topic/D10).
- Prima: [funzioni](#/lesson/l26), [le liste](#/lesson/l18), [la pipeline della Lezione 5](#/lesson/l05).
- Dopo: [file ed errori](#/lesson/l28), per leggere log veri da file.
