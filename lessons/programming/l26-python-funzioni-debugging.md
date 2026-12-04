---
id: l26
order: 26
title: Python: funzioni e debugging
category: D
topics: D07, D13
level: 1
minutes: 210
objectives: Definire funzioni con parametri e valori di ritorno | Usare parametri con valore predefinito e argomenti con nome | Capire la visibilità delle variabili | Documentare una funzione e provarla con assert | Dividere un programma lungo in funzioni piccole | Trovare un errore con un metodo: traceback, stampe di controllo, debugger
---

Il calcolatore della Lezione 11 e l'inventario della Lezione 18 funzionano, ma sono un unico blocco lungo: difficile da leggere, da correggere e da riusare. Le **funzioni** risolvono questo problema. E visto che programmare significa anche sbagliare, oggi impari pure a **trovare gli errori con metodo**.

## Perché ti serve

Ogni script professionale è fatto di funzioni: «controlla un host», «leggi il log», «scrivi il report». Una funzione scritta e provata una volta si riusa ovunque. Quanto al debugging, è metà del lavoro di chiunque scriva codice, sistemisti compresi: chi ha un metodo trova l'errore in minuti, chi va a tentativi perde ore.

## Spiegazione da zero

Una **funzione** è un pezzo di codice con un nome, che fa un lavoro preciso. Ne usi già tante: `print()`, `input()`, `len()`, `sorted()`. Oggi scrivi le tue.

Pensa a una funzione come a un componente del quadro elettrico con morsetti di ingresso e di uscita: gli dai dei valori (**parametri**), lui fa il suo lavoro e ti restituisce un risultato (**valore di ritorno**). Non ti interessa come è fatto dentro, purché faccia bene il suo lavoro. E lo puoi provare da solo, prima di montarlo nell'impianto.

## Concetti fondamentali

### Definire e chiamare

```python
def host_utilizzabili(prefisso):
    return 2 ** (32 - prefisso) - 2

print(host_utilizzabili(26))      # 62
```

`def` definisce la funzione, tra parentesi i **parametri**, poi i due punti e il blocco rientrato. `return` restituisce il risultato e **termina** la funzione. Definire una funzione non la esegue: va **chiamata** con il suo nome e i valori tra parentesi (gli **argomenti**).

Una funzione senza `return` restituisce `None`. È un errore classico: la funzione **stampa** un risultato invece di **restituirlo**, e chi la chiama non può usarlo.

### Più parametri, valori predefiniti, argomenti con nome

```python
def saluta(nome, saluto="Ciao"):
    return f"{saluto} {nome}!"

saluta("Seba")                   # 'Ciao Seba!'
saluta("Seba", "Buongiorno")     # 'Buongiorno Seba!'
saluta(saluto="Salve", nome="Anna")
```

Un parametro con `=` ha un **valore predefinito** e si può omettere. Indicando il nome del parametro (`saluto="Salve"`) l'ordine non conta più e il codice si legge meglio.

### Visibilità delle variabili

Le variabili create **dentro** una funzione sono **locali**: esistono solo lì e spariscono quando la funzione finisce. Le funzioni dovrebbero ricevere ciò che serve dai parametri e comunicare il risultato con `return`, non modificare variabili esterne. Così ogni funzione è indipendente e si può provare da sola.

```python
def doppio(x):
    risultato = x * 2
    return risultato

doppio(5)
print(risultato)     # NameError: risultato esiste solo dentro doppio
```

### Documentare e provare

```python
def maschera(prefisso):
    """Restituisce la maschera decimale di un prefisso, es. 26 -> '255.255.255.192'."""
    ...

assert maschera(26) == "255.255.255.192"
```

La stringa tra triple virgolette subito dopo `def` è la **docstring**: spiega cosa fa la funzione, e la legge anche `help(maschera)`. `assert` controlla che una condizione sia vera: se non lo è, il programma si ferma con `AssertionError`. Una serie di `assert` sui casi noti è un modo semplice di **provare** le funzioni ogni volta che le modifichi.

### Dividere un programma

Un buon programma ha funzioni **piccole**, ognuna con **un solo compito**, con un nome che dice cosa fa (un verbo: `leggi_intero`, `calcola_media`, `stampa_report`). Una regola pratica: se per spiegare una funzione devi usare «e poi», forse sono due funzioni.

Lo schema che userai sempre:

```python
def main():
    ...  # il programma vero e proprio

if __name__ == "__main__":
    main()
```

L'ultima riga dice: «esegui `main()` solo se questo file è stato avviato direttamente». Se un altro programma importa il file per riusarne le funzioni, `main()` non parte.

### Il debugging con metodo

1. **Leggi il traceback dal basso** (Lezione 7): tipo di errore, messaggio, riga. Spesso basta.
2. **Riproduci** l'errore con l'input più semplice possibile.
3. **Stampe di controllo**: aggiungi `print()` temporanei per vedere i valori delle variabili nei punti chiave. Quando trovi il valore sbagliato, sai dove guardare.
4. **Dividi a metà**: se non sai dove nasce il problema, controlla a metà del programma; poi a metà della metà giusta. Come cercare un guasto su una linea lunga.
5. **Spiega il codice ad alta voce**, riga per riga (anche a nessuno): spesso l'errore salta fuori mentre lo spieghi.
6. **Il debugger**: in un editor come Visual Studio Code puoi mettere un **punto di interruzione** su una riga, eseguire il programma fino a lì e guardare tutte le variabili, poi avanzare un passo alla volta.

Gli errori che non producono traceback sono i più insidiosi: il programma funziona ma il risultato è sbagliato. Per questi servono le stampe di controllo, il debugger e i test con `assert`.

## Esempi pratici

Una funzione per l'input sicuro, riusabile in tutti i tuoi programmi:

```python
def leggi_intero(domanda, minimo, massimo):
    """Chiede un intero finché è valido e compreso tra minimo e massimo."""
    while True:
        testo = input(domanda).strip()
        if testo.isdigit() and minimo <= int(testo) <= massimo:
            return int(testo)
        print(f"Scrivi un numero da {minimo} a {massimo}.")

eta = leggi_intero("Età: ", 14, 99)
```

Il `return` dentro il ciclo esce dalla funzione appena il dato è valido: non serve `break`.

## Nella vita reale

::: vitareale
Un tecnico ha tre script diversi che controllano server, stampanti e firewall, e in tutti e tre ha copiato le stesse 15 righe per «provare se un host risponde». Quando deve cambiare il modo di controllare, deve correggerle in tre posti, e ne dimentica uno. Con una sola funzione `risponde(host)` in un file comune, importata dai tre script, la correzione si fa una volta. Funzioni piccole e riusabili sono ciò che rende gestibile il codice dopo mesi.
:::

## Schema riassuntivo

- `def nome(parametri):` + blocco; `return` restituisce e termina. Senza `return` → `None`.
- Parametri con valore predefinito; argomenti con nome per chiarezza.
- Variabili locali: esistono solo dentro la funzione. Ingresso dai parametri, uscita con `return`.
- Docstring per documentare, `assert` per provare.
- Funzioni piccole, un compito, nome con un verbo; `main()` e `if __name__ == "__main__":`.
- Debugging: traceback dal basso, riprodurre, stampe di controllo, dividere a metà, spiegare ad alta voce, debugger.

## Esercizi guidati

::: esercizio return | Stampa o restituisce?
Perché questo codice stampa `62` e poi `None`?

```python
def host(prefisso):
    print(2 ** (32 - prefisso) - 2)

risultato = host(26)
print(risultato)
```
::: soluzione
La funzione **stampa** il valore ma non lo **restituisce**: senza `return` restituisce `None`, che finisce in `risultato`. Correzione: `return 2 ** (32 - prefisso) - 2` e la stampa la fa chi chiama.
::: fine

::: esercizio media | La tua funzione
Scrivi `media(valori)` che restituisce la media di una lista di numeri, oppure `0` se la lista è vuota. Provala con tre `assert`.
::: soluzione
```python
def media(valori):
    """Media dei numeri della lista; 0 se è vuota."""
    if not valori:
        return 0
    return sum(valori) / len(valori)

assert media([6, 8]) == 7
assert media([]) == 0
assert media([5]) == 5
```
::: fine

::: esercizio default | Valori predefiniti
Scrivi `formatta_ip(ip, porta=None)` che restituisce `"10.0.0.1"` se la porta non c'è e `"10.0.0.1:22"` se c'è.
::: soluzione
```python
def formatta_ip(ip, porta=None):
    if porta is None:
        return ip
    return f"{ip}:{porta}"

assert formatta_ip("10.0.0.1") == "10.0.0.1"
assert formatta_ip("10.0.0.1", 22) == "10.0.0.1:22"
```
`is None` è il modo corretto di controllare se un valore è `None`.
::: fine

## Esercizi autonomi

::: esercizio bug-media | Il bug silenzioso
Questa funzione non dà errori, ma con `[6, 7, 8]` restituisce `2.0` invece di `7.0`. Trova l'errore con una stampa di controllo.

```python
def media(valori):
    totale = 0
    for v in valori:
        totale = v
    return totale / len(valori)
```
::: suggerimento
Stampa `totale` a ogni giro del ciclo.
::: soluzione
La stampa mostra 6, 7, 8: `totale` viene **sostituito** a ogni giro invece di accumulare. Correzione: `totale += v`. È un errore senza traceback: lo trovi solo guardando i valori.
::: fine

::: esercizio dividi | Dividi in funzioni
Riprendi il programma «Statistiche dei voti» della Lezione 18 e dividilo in tre funzioni: `leggi_voti()` (restituisce la lista), `calcola_statistiche(voti)` (restituisce media, massimo, minimo e sufficienti), `stampa_report(...)`. Aggiungi `main()`.
::: soluzione
```python
def leggi_voti():
    voti = []
    while True:
        t = input("Voto (o fine): ").strip()
        if t == "fine":
            return voti
        voti.append(float(t))


def calcola_statistiche(voti):
    sufficienti = 0
    for v in voti:
        if v >= 6:
            sufficienti += 1
    return sum(voti) / len(voti), max(voti), min(voti), sufficienti


def stampa_report(media, massimo, minimo, sufficienti):
    print(f"Media {media:.1f}, massimo {massimo}, minimo {minimo}, sufficienti {sufficienti}")


def main():
    voti = leggi_voti()
    if voti:
        stampa_report(*calcola_statistiche(voti))
    else:
        print("Nessun voto.")


if __name__ == "__main__":
    main()
```
Una funzione può restituire più valori separati da virgola; l'asterisco in `stampa_report(*...)` li passa uno per parametro.
::: fine

## Laboratorio

Obiettivo: riscrivere il calcolatore di reti della Lezione 11 con funzioni, test e un menu pulito, e imparare a usare un debugger. Tempo: 150 minuti in due sessioni.

**Parte 1 — le funzioni (60 minuti).** Nella VM, crea `~/lab/python/calcolatore2.py` con queste funzioni, ognuna con la sua docstring:

- `leggi_intero(domanda, minimo, massimo)`: come negli esempi, accettando anche la barra iniziale (`/26`);
- `host_utilizzabili(prefisso)`;
- `prefisso_per_host(richiesti)`;
- `maschera(prefisso)`: restituisce la stringa, per esempio `"255.255.255.192"`;
- `menu()`: il ciclo con le scelte;
- `test()`: una serie di `assert` sui casi che conosci.

Alla fine: `if __name__ == "__main__":`, poi `test()` e `menu()`.

**Parte 2 — prova i test (30 minuti).** Esegui il programma: deve stampare «Tutti i test superati». Poi **rompi apposta** una funzione (per esempio cambia `- 2` in `- 1` in `host_utilizzabili`) e guarda cosa succede: il test ti dice subito quale caso non torna.

**Parte 3 — il debugger (60 minuti).** Installa Visual Studio Code nella VM con `sudo snap install code --classic` (oppure usa le stampe di controllo, se preferisci restare nel terminale). Apri la cartella `~/lab/python`, installa l'estensione Python proposta dall'editor e:

1. metti un punto di interruzione (clic a sinistra del numero di riga) dentro `maschera`;
2. avvia con il debugger (F5) e scegli l'opzione 3 del menu;
3. avanza riga per riga (F10) e guarda come cambiano `resto` e `ottetti` nel pannello delle variabili.

::: esercizio lab-funzioni | La soluzione
Confrontala con la tua solo dopo averla fatta funzionare.
::: suggerimento
In `maschera`, per ogni ottetto: `bit = min(resto, 8)` bit di rete; l'ottetto vale `256 - 2 ** (8 - bit)`.
::: soluzione
```python
# calcolatore2.py - il calcolatore di reti diviso in funzioni


def leggi_intero(domanda, minimo, massimo):
    """Chiede un numero intero finché non è valido e compreso tra minimo e massimo."""
    while True:
        testo = input(domanda).strip().lstrip("/")
        if testo.isdigit() and minimo <= int(testo) <= massimo:
            return int(testo)
        print(f"Scrivi un numero da {minimo} a {massimo}.")


def host_utilizzabili(prefisso):
    """Numero di host utilizzabili in una rete con quel prefisso."""
    return 2 ** (32 - prefisso) - 2


def prefisso_per_host(richiesti):
    """Il prefisso più alto (la rete più piccola) che contiene almeno quegli host."""
    prefisso = 30
    while prefisso > 1 and host_utilizzabili(prefisso) < richiesti:
        prefisso -= 1
    return prefisso


def maschera(prefisso):
    """La maschera in formato decimale puntato, per esempio 255.255.255.192."""
    ottetti = []
    resto = prefisso
    for _ in range(4):
        bit = min(resto, 8)
        ottetti.append(str(256 - 2 ** (8 - bit)))
        resto -= bit
    return ".".join(ottetti)


def menu():
    while True:
        print()
        print("1) Host di un prefisso  2) Prefisso per N host  3) Maschera  0) Esci")
        scelta = input("Scelta: ").strip()
        if scelta == "0":
            break
        elif scelta == "1":
            p = leggi_intero("Prefisso: ", 1, 30)
            print(f"/{p}: {host_utilizzabili(p)} host")
        elif scelta == "2":
            n = leggi_intero("Host richiesti: ", 1, 2 ** 31 - 2)
            p = prefisso_per_host(n)
            print(f"Serve almeno una /{p} ({host_utilizzabili(p)} host)")
        elif scelta == "3":
            p = leggi_intero("Prefisso: ", 0, 32)
            print(f"/{p} = {maschera(p)}")
        else:
            print("Scelta non valida.")


def test():
    assert host_utilizzabili(24) == 254
    assert host_utilizzabili(26) == 62
    assert prefisso_per_host(50) == 26
    assert prefisso_per_host(2) == 30
    assert maschera(26) == "255.255.255.192"
    assert maschera(20) == "255.255.240.0"
    assert maschera(0) == "0.0.0.0"
    assert maschera(32) == "255.255.255.255"
    print("Tutti i test superati.")


if __name__ == "__main__":
    test()
    menu()
```

Confronta la lunghezza di `maschera` con la versione della Lezione 11: con `min` e `join` è più corta, e i test assicurano che faccia la stessa cosa. Il `_` nel `for` indica una variabile che non serve.
::: fine

## Verifica finale

::: quiz l26

## Collegamenti

- Argomenti: [Funzioni](#/topic/D07), [Debugging](#/topic/D13).
- Prima: [condizioni e cicli](#/lesson/l11), [le liste](#/lesson/l18).
- Dopo: [stringhe e strutture dati](#/lesson/l27), poi [file ed errori](#/lesson/l28) per completare il progetto P06.
