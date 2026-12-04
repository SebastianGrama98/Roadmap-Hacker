---
id: l18
order: 18
title: Python: le liste
category: D
topics: D06
level: 1
minutes: 120
objectives: Creare una lista e leggerne gli elementi con indici e fette | Aggiungere, inserire, togliere e cercare elementi | Scorrere una lista con for ed enumerate | Calcolare somma, minimo, massimo e ordinare | Trasformare testo in liste con split e liste in testo con join | Usare liste di liste per dati a tabella | Costruire un piccolo inventario con menu
---

Finora ogni variabile conteneva un solo valore: un voto, un prefisso, un nome. Ma i dati veri arrivano a gruppi: tutti i PC di un ufficio, tutte le righe di un log, tutti gli indirizzi da controllare. Per questo esistono le **liste**, la struttura di dati che userai più di tutte.

## Perché ti serve

Qualsiasi script di amministrazione lavora su elenchi: server da controllare, utenti da creare, righe di log da analizzare, porte da provare. Con le liste e i cicli della Lezione 11 puoi trattare dieci elementi o diecimila con lo stesso codice. È anche la base del progetto P06, l'inventario.

## Spiegazione da zero

Una **lista** è un elenco ordinato di valori, scritto tra parentesi quadre e separato da virgole:

```python
voti = [6.5, 8, 7, 9, 5.5]
server = ["srv-file", "srv-stampa", "srv-web"]
vuota = []
```

Ogni elemento ha una **posizione**, chiamata **indice**, e si conta da **0**: il primo elemento ha indice 0, il secondo 1, e così via. È come la numerazione dei morsetti in certe morsettiere: abituati a partire da zero.

Una lista può contenere qualsiasi tipo di valore, anche altre liste. E, a differenza di una stringa, si può **modificare**: aggiungere, togliere, cambiare elementi.

## Concetti fondamentali

### Leggere gli elementi

```python
voti = [6.5, 8, 7, 9, 5.5]
voti[0]      # 6.5, il primo
voti[-1]     # 5.5, l'ultimo
voti[1:3]    # [8, 7], dalla posizione 1 alla 3 esclusa
len(voti)    # 5, quanti elementi
```

Gli indici negativi contano dalla fine. Le **fette** (*slice*) `[inizio:fine]` seguono la regola di `range`: la fine è esclusa. Chiedere un indice che non esiste, come `voti[10]`, dà **IndexError**.

### Modificare una lista

| Operazione | Esempio | Effetto |
| --- | --- | --- |
| cambiare un elemento | `voti[0] = 7` | sostituisce il primo |
| aggiungere in fondo | `voti.append(10)` | la lista cresce di uno |
| inserire in una posizione | `voti.insert(0, 4)` | inserisce all'inizio |
| togliere per valore | `voti.remove(9)` | toglie il primo 9 trovato |
| togliere per posizione | `voti.pop()` / `voti.pop(0)` | toglie e restituisce l'ultimo / il primo |
| controllare se c'è | `9 in voti` | `True` o `False` |
| trovare la posizione | `voti.index(7)` | indice del primo 7 |

`remove` di un valore che non c'è dà **ValueError**: controlla prima con `in`.

### Scorrere una lista

```python
for v in voti:
    print(v)

for i, nome in enumerate(server, start=1):
    print(f"{i}. {nome}")
```

`enumerate` dà a ogni giro sia la posizione sia l'elemento: perfetto per gli elenchi numerati.

### Calcolare e ordinare

```python
sum(voti) / len(voti)          # media
max(voti), min(voti)           # massimo e minimo
sorted(voti)                   # nuova lista ordinata
sorted(voti, reverse=True)     # dal più grande
voti.sort()                    # ordina la lista stessa
```

La differenza tra `sorted()` e `.sort()` è importante: `sorted` **crea una nuova lista** e lascia l'originale com'è; `.sort()` **modifica la lista** e non restituisce niente. Scrivere `voti = voti.sort()` è un errore classico: `voti` diventa `None`.

### Da testo a lista e ritorno

```python
riga = "2027-01-09 08:15:02 10.0.0.66 admin FALLITO"
parti = riga.split()
parti[2]                       # '10.0.0.66'
"10.0.0.66".split(".")         # ['10', '0', '0', '66']
", ".join(["web", "posta", "dns"])   # 'web, posta, dns'
```

`split()` divide un testo in una lista (di default sugli spazi, oppure sul separatore che indichi). `join()` fa il contrario. È lo stesso lavoro di `cut` della Lezione 5, in Python.

### Liste di liste

```python
inventario = [
    ["CONT-01", "192.168.1.21", "Contabilità"],
    ["MAG-01", "192.168.1.51", "Magazzino"],
]
inventario[1][0]    # 'MAG-01': riga 1, colonna 0
```

Una lista di liste funziona come una tabella: il primo indice è la riga, il secondo la colonna.

### La forma breve per creare liste

```python
nomi = [pc[0] for pc in inventario]
doppi = [x * 2 for x in [1, 2, 3]]      # [2, 4, 6]
```

Si legge: «crea una lista con `pc[0]` per ogni `pc` in `inventario`». È solo un modo compatto di scrivere un ciclo con `append`: se all'inizio ti confonde, usa il ciclo normale.

## Esempi pratici

Gli indirizzi che compaiono più volte in un log, con le liste:

```python
righe = [
    "08:15:02 10.0.0.66 admin FALLITO",
    "08:20:31 192.168.1.20 mario OK",
    "08:15:04 10.0.0.66 root FALLITO",
]
falliti = []
for r in righe:
    parti = r.split()
    if parti[3] == "FALLITO":
        falliti.append(parti[1])
print(falliti)                       # ['10.0.0.66', '10.0.0.66']
print(falliti.count("10.0.0.66"))    # 2
```

È la stessa analisi della Lezione 5, fatta in Python: e da qui puoi aggiungere quante regole vuoi.

## Nella vita reale

::: vitareale
Ogni lunedì un tecnico riceve un elenco di nuovi assunti in un file. Invece di creare a mano gli account, scrive uno script che legge il file riga per riga, divide nome e cognome con `split`, costruisce il nome utente secondo la regola aziendale e prepara un elenco da controllare prima di crearli davvero. Le liste trasformano un'ora di copia e incolla in un minuto di verifica.
:::

## Schema riassuntivo

- Lista: `[a, b, c]`, indici da 0, `-1` è l'ultimo, fette `[inizio:fine]` con fine esclusa.
- `append`, `insert`, `remove`, `pop`, `in`, `index`, `len`.
- `for x in lista`, `enumerate(lista, start=1)`.
- `sum`, `min`, `max`; `sorted()` crea una nuova lista, `.sort()` modifica e restituisce `None`.
- `split()` testo → lista, `join()` lista → testo.
- Lista di liste = tabella: `tabella[riga][colonna]`.
- `[espressione for x in lista]` crea una lista in una riga.

## Esercizi guidati

::: esercizio indici | Indici e fette
Con `porte = [22, 53, 80, 443, 3389]`, cosa vale: `porte[1]`, `porte[-2]`, `porte[1:4]`, `porte[:2]`, `len(porte)`, `443 in porte`?
::: suggerimento
`[:2]` parte dall'inizio. La fine della fetta è sempre esclusa.
::: soluzione
`53`, `443`, `[53, 80, 443]`, `[22, 53]`, `5`, `True`.
::: fine

::: esercizio sort | sorted o sort?
Questo codice stampa `None`. Perché? Correggilo in due modi.

```python
voti = [7, 5, 9]
voti = voti.sort()
print(voti)
```
::: soluzione
`.sort()` ordina la lista e restituisce `None`, che poi viene assegnato a `voti`. Correzione 1: `voti.sort()` da solo, senza assegnare, poi `print(voti)`. Correzione 2: `voti = sorted(voti)`.
::: fine

::: esercizio ottetti | Gli ottetti
Chiedi un indirizzo IP all'utente e stampa i quattro ottetti, uno per riga, numerati.
::: soluzione
```python
ip = input("Indirizzo IP: ").strip()
ottetti = ip.split(".")
for i, o in enumerate(ottetti, start=1):
    print(f"Ottetto {i}: {o}")
```
::: fine

## Esercizi autonomi

::: esercizio voti | Statistiche dei voti
Chiedi voti finché l'utente scrive `fine`, mettili in una lista e stampa: quanti sono, la media con un decimale, il voto più alto, il più basso e quanti sono sufficienti (almeno 6).
::: suggerimento
Ciclo `while True` della Lezione 11 con `break` quando arriva `fine`; per le sufficienze, un contatore.
::: soluzione
```python
voti = []
while True:
    t = input("Voto (o fine): ").strip()
    if t == "fine":
        break
    voti.append(float(t))
if voti:
    sufficienti = 0
    for v in voti:
        if v >= 6:
            sufficienti += 1
    print(f"Voti: {len(voti)}, media {sum(voti) / len(voti):.1f}")
    print(f"Massimo {max(voti)}, minimo {min(voti)}, sufficienti {sufficienti}")
else:
    print("Nessun voto inserito.")
```
`if voti:` è vero se la lista non è vuota: evita la divisione per zero.
::: fine

::: esercizio ip-valido | L'indirizzo è valido?
Scrivi un programma che chieda un indirizzo IPv4 e dica se è valido: quattro parti separate da punti, ognuna fatta solo di cifre e con un valore da 0 a 255.
::: suggerimento
`split(".")` e poi `len(...) == 4`; per ogni parte `isdigit()` e il controllo dell'intervallo.
::: soluzione
```python
ip = input("Indirizzo IP: ").strip()
parti = ip.split(".")
valido = len(parti) == 4
for p in parti:
    if not p.isdigit() or not 0 <= int(p) <= 255:
        valido = False
print("Valido" if valido else "Non valido")
```
`"Valido" if valido else "Non valido"` è un `if` in forma breve dentro un'espressione.
::: fine

::: esercizio porte-aperte | Unire due elenchi
Hai `aperte_ieri = [22, 80, 443]` e `aperte_oggi = [22, 443, 3389]`. Stampa le porte nuove di oggi e quelle chiuse rispetto a ieri.
::: soluzione
```python
aperte_ieri = [22, 80, 443]
aperte_oggi = [22, 443, 3389]
nuove = [p for p in aperte_oggi if p not in aperte_ieri]
chiuse = [p for p in aperte_ieri if p not in aperte_oggi]
print("Nuove:", nuove)     # [3389]
print("Chiuse:", chiuse)   # [80]
```
Confrontare due inventari di porte nel tempo è un controllo di sicurezza vero: una porta nuova va sempre spiegata.
::: fine

## Laboratorio

Obiettivo: un inventario dei PC con menu, che mette insieme liste, cicli e controllo dell'input. È la prima versione del progetto P06. Tempo: 60 minuti.

Requisiti:

1. L'inventario è una lista di liste `[nome, ip, reparto]`, con tre PC di esempio già inseriti.
2. Menu ripetuto: **1** elenca (numerato), **2** aggiungi, **3** cerca, **4** rimuovi, **5** riepilogo per reparto, **0** esci.
3. **Aggiungi**: il nome va in maiuscolo e non può essere vuoto o già presente; l'IP deve avere tre punti (o meglio: usa il controllo dell'esercizio «L'indirizzo è valido?»).
4. **Cerca**: un testo che può comparire nel nome, nell'IP o nel reparto, senza badare a maiuscole e minuscole.
5. **Rimuovi**: per nome; se non esiste, un messaggio chiaro.
6. **Riepilogo**: totale dei PC e quanti per ogni reparto.

Procedi come nella Lezione 11: prima il menu con l'uscita, poi un'opzione alla volta, provando ogni volta. Salva in `~/lab/python/inventario.py`.

::: esercizio lab-inventario | La soluzione completa
Aprila solo dopo aver fatto funzionare almeno elenco e aggiunta.
::: suggerimento
Per il riepilogo, costruisci prima la lista dei reparti senza ripetizioni (aggiungi un reparto solo se non è già nella lista), poi conta i PC di ciascuno.
::: soluzione
```python
# inventario.py - inventario dei PC con le liste
inventario = [
    ["CONT-01", "192.168.1.21", "Contabilità"],
    ["CONT-02", "192.168.1.40", "Contabilità"],
    ["MAG-01", "192.168.1.51", "Magazzino"],
]

while True:
    print()
    print("=== INVENTARIO PC ===")
    print("1) Elenca  2) Aggiungi  3) Cerca  4) Rimuovi  5) Riepilogo  0) Esci")
    scelta = input("Scelta: ").strip()

    if scelta == "0":
        break

    elif scelta == "1":
        if len(inventario) == 0:
            print("Inventario vuoto.")
        for i, pc in enumerate(inventario, start=1):
            print(f"{i}. {pc[0]:<10} {pc[1]:<15} {pc[2]}")

    elif scelta == "2":
        nome = input("Nome del PC: ").strip().upper()
        ip = input("Indirizzo IP: ").strip()
        reparto = input("Reparto: ").strip().capitalize()
        nomi = [pc[0] for pc in inventario]
        if nome == "" or nome in nomi:
            print("Nome vuoto o già presente.")
        elif ip.count(".") != 3:
            print("Indirizzo IP non valido.")
        else:
            inventario.append([nome, ip, reparto])
            print(f"{nome} aggiunto.")

    elif scelta == "3":
        testo = input("Cerca (nome, IP o reparto): ").strip().lower()
        trovati = 0
        for pc in inventario:
            if testo in " ".join(pc).lower():
                print(f"{pc[0]:<10} {pc[1]:<15} {pc[2]}")
                trovati += 1
        print(f"Trovati: {trovati}")

    elif scelta == "4":
        nome = input("Nome del PC da rimuovere: ").strip().upper()
        for pc in inventario:
            if pc[0] == nome:
                inventario.remove(pc)
                print(f"{nome} rimosso.")
                break
        else:
            print("PC non trovato.")

    elif scelta == "5":
        reparti = []
        for pc in inventario:
            if pc[2] not in reparti:
                reparti.append(pc[2])
        print(f"PC totali: {len(inventario)}")
        for r in sorted(reparti):
            n = 0
            for pc in inventario:
                if pc[2] == r:
                    n += 1
            print(f"- {r}: {n}")

    else:
        print("Scelta non valida.")
```

Due dettagli: `{pc[0]:<10}` allinea il testo a sinistra in 10 caratteri, per avere colonne ordinate; il `for ... else` dell'opzione 4 funziona come il `while ... else` della Lezione 11: l'`else` scatta solo se il ciclo finisce senza `break`.
::: fine

Il limite di questa versione: quando chiudi il programma, l'inventario torna quello iniziale. Per salvarlo servono i **file**, che imparerai in Fase 2: sarà la seconda versione del progetto.

## Verifica finale

::: quiz l18

## Collegamenti

- Argomento: [Array e liste](#/topic/D06).
- Prima: [condizioni e cicli](#/lesson/l11). L'analisi del log in Bash è nella [Lezione 5](#/lesson/l05).
- Progetto collegato: [P06 · Programma per gestire un inventario](#/project/P06).
