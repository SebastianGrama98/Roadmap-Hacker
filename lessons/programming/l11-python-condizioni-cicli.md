---
id: l11
order: 11
title: Python: condizioni e cicli
category: D
topics: D04, D05
level: 1
minutes: 150
objectives: Far prendere decisioni a un programma con if, elif ed else | Scrivere condizioni composte con and, or e not | Ripetere istruzioni con while e for | Usare range, contatori e accumulatori | Controllare un ciclo con break e continue | Validare l'input dell'utente | Costruire un programma a menu
---

Nella Lezione 7 i tuoi programmi eseguivano le istruzioni una dopo l'altra, sempre uguali. Oggi imparano due cose: **decidere** (se succede questo, fai quello) e **ripetere** (fallo finché serve). Con queste due idee si costruisce praticamente qualsiasi programma.

## Perché ti serve

Ogni script utile prende decisioni e ripete azioni: controlla 50 server uno alla volta, ritenta una connessione tre volte, avvisa solo se il disco è quasi pieno, chiede di nuovo un dato finché non è valido. Sono anche i blocchi «selezione» e «ciclo» di Flowgorithm: a scuola li disegni, qui li scrivi.

## Spiegazione da zero

Una **condizione** è una domanda a cui si risponde vero o falso: `temperatura > 70`, `scelta == "0"`. Con `if` il programma esegue un blocco di istruzioni **solo se** la condizione è vera.

Un **ciclo** ripete un blocco di istruzioni. Python ne ha due:

- `while` ripete **finché** una condizione è vera, quando non sai in anticipo quante volte servirà (per esempio: chiedi la password finché non è giusta);
- `for` ripete **per ogni** elemento di una sequenza, quando sai su cosa lavorare (per esempio: per ogni numero da 1 a 10).

In Python i blocchi si riconoscono dall'**indentazione**: le righe che appartengono a un `if` o a un ciclo sono spostate a destra di 4 spazi. Non è una questione di stile: se sbagli i rientri, il programma cambia significato o non parte.

## Concetti fondamentali

### if, elif, else

```python
temperatura = float(input("Temperatura del motore: "))

if temperatura > 90:
    print("ALLARME: ferma la macchina")
elif temperatura > 70:
    print("Attenzione: temperatura alta")
else:
    print("Temperatura nella norma")
```

Python controlla le condizioni **dall'alto verso il basso** ed esegue **solo il primo blocco** la cui condizione è vera. `elif` (abbreviazione di *else if*) aggiunge altri casi, `else` raccoglie tutto il resto. Dopo ogni condizione ci vogliono i **due punti** `:`.

### Condizioni composte

| Operatore | È vero quando | Esempio |
| --- | --- | --- |
| `and` | entrambe le condizioni sono vere | `eta >= 18 and eta <= 65` |
| `or` | almeno una è vera | `scelta == "s" or scelta == "S"` |
| `not` | la condizione è falsa | `not testo.isdigit()` |

Python permette anche i confronti a catena, comodi per gli intervalli: `1 <= prefisso <= 30`.

### while

```python
tentativi = 0
while tentativi < 3:
    print(f"Tentativo numero {tentativi + 1}")
    tentativi += 1
print("Fine")
```

`tentativi += 1` è la forma breve di `tentativi = tentativi + 1`. Se ti dimentichi di farlo, la condizione resta sempre vera e il ciclo non finisce più: è un **ciclo infinito**. Si interrompe con **Ctrl+C**.

### for e range

```python
for i in range(1, 6):
    print(f"Host 192.168.1.{i}")
```

`range(1, 6)` produce i numeri da 1 a 5: **il secondo numero è escluso**. Le forme di range:

| Forma | Produce |
| --- | --- |
| `range(5)` | 0, 1, 2, 3, 4 |
| `range(1, 6)` | 1, 2, 3, 4, 5 |
| `range(0, 20, 5)` | 0, 5, 10, 15 |
| `range(10, 0, -1)` | 10, 9, … 1 |

`for` funziona anche sui caratteri di una stringa: `for lettera in "rete":` ripete il blocco per `r`, `e`, `t`, `e`.

### Contatori e accumulatori

Due schemi che userai sempre:

```python
somma = 0
pari = 0
for n in range(1, 11):
    somma += n
    if n % 2 == 0:
        pari += 1
print(f"Somma: {somma}, numeri pari: {pari}")
```

Un **accumulatore** (`somma`) raccoglie un totale; un **contatore** (`pari`) conta quante volte succede qualcosa. Entrambi partono da 0 **prima** del ciclo. Il programma stampa `Somma: 55, numeri pari: 5`.

### break e continue

- `break` esce subito dal ciclo;
- `continue` salta il resto del giro e passa al successivo.

Lo schema più usato per i menu e per l'input è `while True` con `break`: «ripeti per sempre, finché non decido di uscire».

```python
while True:
    testo = input("Numero da 1 a 10: ")
    if testo.isdigit() and 1 <= int(testo) <= 10:
        break
    print("Non valido, riprova.")
numero = int(testo)
print(f"Hai scelto {numero}")
```

`testo.isdigit()` è vero se il testo contiene solo cifre: così controlli il dato **prima** di convertirlo e il programma non si blocca con un `ValueError`.

## Esempi pratici

Tre tentativi per indovinare un PIN (solo come esercizio: le password vere non si scrivono mai nel codice):

```python
PIN_GIUSTO = "2468"
tentativi = 0
while tentativi < 3:
    pin = input("PIN: ")
    tentativi += 1
    if pin == PIN_GIUSTO:
        print("Accesso consentito")
        break
    print(f"PIN errato. Tentativi rimasti: {3 - tentativi}")
else:
    print("Bloccato: troppi tentativi")
```

Il ciclo `while` ha un `else` facoltativo che viene eseguito solo se il ciclo finisce **senza** `break`: qui, quando i tentativi sono esauriti. È anche la logica del blocco dopo troppi tentativi falliti, che protegge gli account dagli attacchi che provano password a ripetizione.

Da decimale a binario, con il metodo della Lezione 4:

```python
n = int(input("Numero da 0 a 255: "))
peso = 128
binario = ""
while peso >= 1:
    if n >= peso:
        binario += "1"
        n -= peso
    else:
        binario += "0"
    peso //= 2
print(binario)
```

Con 192 stampa `11000000`, con 10 stampa `00001010`.

## Nella vita reale

::: vitareale
Uno script di controllo notturno fa proprio questo: per ogni server dell'elenco (`for`) prova a collegarsi; se non risponde ritenta fino a tre volte (`while` con contatore); se il disco supera il 90% (`if`) aggiunge una riga al report. Venti righe di Python sostituiscono un'ora di controlli a mano ogni mattina.
:::

## Schema riassuntivo

- `if` / `elif` / `else`: viene eseguito solo il primo blocco vero. Ricorda i due punti e i 4 spazi.
- `and`, `or`, `not`; confronti a catena `1 <= x <= 30`.
- `while condizione:` ripete finché è vera. Aggiorna sempre la variabile, o il ciclo è infinito (Ctrl+C).
- `for x in range(a, b):` da a fino a b **escluso**.
- Contatori e accumulatori partono da 0 prima del ciclo.
- `break` esce dal ciclo, `continue` passa al giro successivo.
- `while True` + `break` per menu e input validato; controlla con `isdigit()` prima di convertire.

## Esercizi guidati

::: esercizio prevedi-range | Cosa stampa?
Senza eseguirli: (a) `for i in range(1, 10, 3): print(i)`; (b) `for i in range(3): print(i * 2)`; (c) quante volte viene eseguito il blocco di `for i in range(5, 5):`?
::: soluzione
(a) 1, 4, 7 (da 1, a passi di 3, fermandosi prima di 10). (b) 0, 2, 4. (c) Zero volte: l'intervallo da 5 a 5 escluso è vuoto.
::: fine

::: esercizio ordine | L'ordine delle condizioni
Questo programma dà «Sufficiente» anche a chi prende 9. Perché? Correggilo.

```python
voto = float(input("Voto: "))
if voto >= 6:
    print("Sufficiente")
elif voto >= 9:
    print("Ottimo")
else:
    print("Insufficiente")
```
::: suggerimento
Python si ferma al primo blocco vero. Con 9, quale condizione incontra per prima?
::: soluzione
Con 9 la prima condizione `voto >= 6` è già vera, quindi Python stampa «Sufficiente» e salta il resto. Le condizioni più restrittive vanno prima:

```python
voto = float(input("Voto: "))
if voto < 0 or voto > 10:
    print("Voto non valido")
elif voto >= 9:
    print("Ottimo")
elif voto >= 6:
    print("Sufficiente")
else:
    print("Insufficiente")
```

Ho aggiunto anche il controllo dei voti fuori scala.
::: fine

::: esercizio somma | La somma da 1 a 100
Calcola con un ciclo la somma dei numeri da 1 a 100.
::: suggerimento
Un accumulatore che parte da 0 e un `range` che arrivi a 100 compreso.
::: soluzione
```python
somma = 0
for n in range(1, 101):
    somma += n
print(somma)
```
Stampa 5050. Nota il 101: con `range(1, 100)` ti fermeresti a 99.
::: fine

## Esercizi autonomi

::: esercizio tabellina | La tabellina
Chiedi un numero e stampa la sua tabellina da 1 a 10, nel formato `7 x 3 = 21`.
::: soluzione
```python
n = int(input("Numero: "))
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
```
::: fine

::: esercizio conto | Conto alla rovescia
Con un `while`, stampa un conto alla rovescia da un numero scelto dall'utente fino a 1, poi «Via!».
::: soluzione
```python
n = int(input("Da quanto parto? "))
while n > 0:
    print(n)
    n -= 1
print("Via!")
```
::: fine

::: esercizio pari-dispari | Pari e dispari in un intervallo
Chiedi due numeri, inizio e fine, e conta quanti numeri pari e quanti dispari ci sono tra i due (estremi compresi).
::: suggerimento
Due contatori e il resto della divisione per 2.
::: soluzione
```python
inizio = int(input("Inizio: "))
fine = int(input("Fine: "))
pari = 0
dispari = 0
for n in range(inizio, fine + 1):
    if n % 2 == 0:
        pari += 1
    else:
        dispari += 1
print(f"Pari: {pari}, dispari: {dispari}")
```
Da 1 a 10: 5 pari e 5 dispari.
::: fine

::: esercizio valida | Input a prova di errore
Chiedi l'età finché l'utente non inserisce un numero intero tra 14 e 99. Poi stampa «Età registrata: …».
::: soluzione
```python
while True:
    testo = input("Età: ").strip()
    if testo.isdigit() and 14 <= int(testo) <= 99:
        break
    print("Inserisci un numero tra 14 e 99.")
print(f"Età registrata: {int(testo)}")
```
::: fine

::: esercizio massimo | La temperatura più alta
Chiedi 5 temperature e stampa la più alta, senza usare la funzione `max`.
::: suggerimento
Tieni una variabile con il massimo visto finora: alla prima lettura il massimo è quel valore, poi lo aggiorni solo se arriva un valore più grande.
::: soluzione
```python
massimo = float(input("Temperatura 1: "))
for i in range(2, 6):
    t = float(input(f"Temperatura {i}: "))
    if t > massimo:
        massimo = t
print(f"La più alta è {massimo}")
```
Partire dalla prima lettura evita di scegliere un valore iniziale arbitrario, che sbaglierebbe con temperature tutte negative.
::: fine

## Laboratorio

Obiettivo: un **calcolatore di reti** con menu, che mette insieme tutto quello che hai studiato su Python e sul subnetting. Tempo: 90 minuti.

Il programma mostra un menu e ripete finché l'utente non sceglie di uscire:

```text
=== CALCOLATORE DI RETI ===
1) Host utilizzabili di un prefisso
2) Prefisso minimo per un numero di host
3) Maschera di un prefisso
0) Esci
```

Requisiti:

1. Il menu si ripete dopo ogni operazione (`while True`); con `0` il programma saluta ed esce (`break`).
2. **Opzione 1**: chiede un prefisso da 1 a 30 (accetta anche `/26`) e stampa gli host utilizzabili.
3. **Opzione 2**: chiede quanti host servono e trova la rete più piccola che li contiene, cioè il prefisso più alto possibile (partendo da /30 e scendendo con un `while`).
4. **Opzione 3**: chiede un prefisso da 0 a 32 e costruisce la maschera ottetto per ottetto con un `for` su 4 giri.
5. Ogni input viene **controllato**: se non è valido, il programma lo dice e torna al menu (`continue`) invece di bloccarsi.
6. Una scelta che non esiste nel menu produce un messaggio d'errore.

**Come procedere.** Scrivi prima lo scheletro con il menu e l'uscita, provalo, poi aggiungi un'opzione alla volta, provando ogni volta. Controlla i risultati con le tabelle della [Lezione 4](#/lesson/l04): /26 → 62 host e maschera 255.255.255.192; 50 host → /26; /20 → 255.255.240.0.

Per togliere spazi e la barra iniziale da un testo: `testo.strip().lstrip("/")`.

::: esercizio lab-calcolatore | La soluzione completa
Aprila solo dopo aver fatto funzionare almeno il menu e un'opzione.
::: suggerimento
Opzione 3, per ogni ottetto: se restano almeno 8 bit di rete l'ottetto vale 255 e togli 8; altrimenti vale 256 − 2^(8 − bit rimasti) e i bit rimasti diventano 0.
::: suggerimento
Opzione 2: parti da `prefisso = 30` e, finché gli host di quel prefisso sono meno di quelli richiesti, diminuisci il prefisso di 1.
::: soluzione
```python
# calcolatore.py - calcolatore di reti con menu
while True:
    print()
    print("=== CALCOLATORE DI RETI ===")
    print("1) Host utilizzabili di un prefisso")
    print("2) Prefisso minimo per un numero di host")
    print("3) Maschera di un prefisso")
    print("0) Esci")
    scelta = input("Scelta: ").strip()

    if scelta == "0":
        print("Alla prossima!")
        break

    elif scelta == "1":
        testo = input("Prefisso (da 1 a 30): ").strip().lstrip("/")
        if not testo.isdigit() or not 1 <= int(testo) <= 30:
            print("Prefisso non valido.")
            continue
        prefisso = int(testo)
        host = 2 ** (32 - prefisso) - 2
        print(f"Una /{prefisso} ha {host} host utilizzabili.")

    elif scelta == "2":
        testo = input("Quanti host ti servono? ").strip()
        if not testo.isdigit() or int(testo) < 1:
            print("Numero non valido.")
            continue
        richiesti = int(testo)
        prefisso = 30
        while prefisso > 1 and 2 ** (32 - prefisso) - 2 < richiesti:
            prefisso -= 1
        host = 2 ** (32 - prefisso) - 2
        if host < richiesti:
            print("Troppi host per una sola rete IPv4.")
        else:
            print(f"Ti serve almeno una /{prefisso} ({host} host).")

    elif scelta == "3":
        testo = input("Prefisso (da 0 a 32): ").strip().lstrip("/")
        if not testo.isdigit() or int(testo) > 32:
            print("Prefisso non valido.")
            continue
        resto = int(testo)
        maschera = ""
        for i in range(4):
            if resto >= 8:
                ottetto = 255
                resto -= 8
            else:
                ottetto = 256 - 2 ** (8 - resto)
                resto = 0
            maschera += str(ottetto)
            if i < 3:
                maschera += "."
        print(f"/{testo} = {maschera}")

    else:
        print("Scelta non valida: scrivi 0, 1, 2 o 3.")
```

Nota l'ultimo `else` dell'opzione 3: quando i bit rimasti sono 0, `256 - 2 ** 8` vale 0, quindi gli ottetti finali diventano correttamente 0.
::: fine

**Sfida facoltativa.** Aggiungi l'opzione 4: dato un numero da 0 a 255, stampa il binario (riusa il codice degli esempi pratici).

**Salva il progetto.** Questo calcolatore è il primo pezzo del tuo portfolio: tienilo in `~/lab/python`. Quando nella Fase 2 imparerai Git e GitHub, sarà uno dei primi progetti da pubblicare.

## Verifica finale

::: quiz l11

## Collegamenti

- Argomenti: [Condizioni](#/topic/D04), [Cicli](#/topic/D05).
- Prima: [Python: variabili, tipi e operatori](#/lesson/l07). Il subnetting che hai automatizzato è nella [Lezione 4](#/lesson/l04).
- Domenica: la [verifica di fine blocco](#/quiz/verifica-blocco-1) sulle prime 11 lezioni.
- Nel [tutorial ufficiale di Python](https://docs.python.org/it/3/tutorial/) il capitolo 4 tratta `if`, `for`, `range`, `break` e `continue`.
