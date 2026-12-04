---
id: l07
order: 7
title: Python: algoritmi, variabili, tipi e operatori
category: D
topics: D01, D02, D03
level: 1
minutes: 150
objectives: Scomporre un problema in input, elaborazione e output | Eseguire Python in modalità interattiva e da file | Usare variabili e i quattro tipi base | Convertire l'input dell'utente nel tipo giusto | Usare operatori aritmetici, di confronto e logici | Leggere un messaggio di errore e capire dove guardare
---

A scuola usate Flowgorithm: disegni un diagramma di flusso e il programma lo esegue. Oggi fai lo stesso passo con un linguaggio vero, **Python**. Le idee sono identiche (input, calcolo, output); cambia solo che scrivi parole invece di disegnare blocchi.

## Perché ti serve

Python è il linguaggio più usato per **automatizzare** lavori ripetitivi: un sistemista lo usa per controllare cento server con un solo script, un analista di sicurezza per leggere migliaia di righe di log, uno sviluppatore per costruire applicazioni e servizi. Anche molti strumenti di sicurezza sono scritti in Python. E ti aiuterà a scuola: la logica che impari qui è la stessa di Informatica.

## Spiegazione da zero

Un **algoritmo** è una sequenza di passi precisi che risolve un problema. Lo conosci già dal lavoro: una procedura di messa in servizio di un quadro è un algoritmo («verifica la continuità, poi l'isolamento, poi alimenta…»). L'ordine conta e ogni passo deve essere chiaro.

Quasi ogni programma ha tre parti:

| Parte | Domanda | Esempio |
| --- | --- | --- |
| **Input** | quali dati mi servono? | tensione e resistenza |
| **Elaborazione** | cosa ci devo fare? | corrente = tensione / resistenza |
| **Output** | cosa devo mostrare? | «Corrente: 2,30 A» |

Prima di scrivere codice, scrivi i passi in italiano (si chiama **pseudocodice**) o disegna il diagramma. Programmare è soprattutto ragionare: il linguaggio viene dopo.

Python si può usare in due modi:

- **interattivo**: scrivi `python3` nel terminale e compare il prompt `>>>`. Ogni riga viene eseguita subito. Perfetto per provare. Esci con `exit()` o Ctrl+D.
- **da file**: scrivi il programma in un file che finisce con `.py` e lo esegui con `python3 nomefile.py`. È il modo in cui si scrivono i programmi veri.

## Concetti fondamentali

### Variabili

Una **variabile** è un nome che si riferisce a un valore, come un'etichetta su un cassetto. Si crea con `=`:

```python
tensione = 230
nome = "Quadro QE1"
```

Il segno `=` non significa «è uguale»: significa **«metti il valore di destra nel nome di sinistra»**. Per questo `contatore = contatore + 1` ha senso: prende il valore attuale, aggiunge 1 e lo rimette nella variabile.

Regole per i nomi: lettere minuscole, numeri e trattino basso `_`; non possono iniziare con un numero e non contengono spazi. Python distingue maiuscole e minuscole: `nome` e `Nome` sono due variabili diverse. Usa nomi che spiegano cosa contengono: `potenza_kw` è meglio di `p`.

### I quattro tipi base

| Tipo | Nome in Python | Esempi |
| --- | --- | --- |
| numero intero | `int` | `28`, `-5`, `1024` |
| numero decimale | `float` | `3.14`, `0.25`, `230.0` |
| testo (stringa) | `str` | `"ciao"`, `'192.168.1.1'`, `"28"` |
| vero o falso | `bool` | `True`, `False` |

Attenzione: i decimali si scrivono con il **punto**, non con la virgola. E `"28"` tra virgolette è testo, non un numero. La funzione `type()` ti dice il tipo di un valore.

### Input e conversioni

`input("domanda")` mostra la domanda e restituisce ciò che l'utente scrive, **sempre come testo**. Se ti serve un numero, devi convertirlo:

| Funzione | Converte in | Esempio |
| --- | --- | --- |
| `int()` | intero | `int("28")` → `28` |
| `float()` | decimale | `float("7.5")` → `7.5` |
| `str()` | testo | `str(28)` → `"28"` |

Per stampare testo e valori insieme si usano le **f-string**: una `f` prima delle virgolette, e le variabili tra graffe. Con `:.2f` dopo il nome mostri 2 decimali:

```python
corrente = 2.3
print(f"Corrente: {corrente:.2f} A")
```

### Operatori

| Tipo | Operatori | Esempio | Risultato |
| --- | --- | --- | --- |
| aritmetici | `+ - *` | `2 + 3 * 4` | `14` (prima la moltiplicazione) |
| divisione | `/` | `7 / 2` | `3.5` (sempre decimale) |
| divisione intera | `//` | `7 // 2` | `3` |
| resto | `%` | `7 % 2` | `1` |
| potenza | `**` | `2 ** 10` | `1024` |
| confronto | `== != < > <= >=` | `10 > 3` | `True` |
| logici | `and or not` | `5 > 3 and 2 > 4` | `False` |

L'ordine di calcolo è quello della matematica: prima potenze, poi moltiplicazioni e divisioni, poi somme. Le parentesi lo cambiano: `(2 + 3) * 4` vale `20`.

Il **resto** `%` è più utile di quanto sembri: `n % 2 == 0` è vero se `n` è pari. Divisione intera e resto insieme convertono le unità: 135 minuti sono `135 // 60` = 2 ore e `135 % 60` = 15 minuti.

::: attenzione = e ==
`=` assegna un valore, `==` confronta due valori. `x = 5` mette 5 in x; `x == 5` chiede «x vale 5?» e risponde `True` o `False`. Confonderli è l'errore più comune all'inizio.
::: fine

## Esempi pratici

In modalità interattiva (dopo `>>>` scrivi tu, la riga sotto è la risposta di Python):

```python
>>> 7 / 2
3.5
>>> 7 // 2
3
>>> 7 % 2
1
>>> "5" + "3"
'53'
>>> int("5") + int("3")
8
>>> type(3.0)
<class 'float'>
```

Guarda `"5" + "3"`: con il testo il `+` **unisce**, non somma. È il motivo per cui l'input va convertito.

Un programma completo, `ohm.py`, che applica la legge di Ohm:

```python
# Legge di Ohm: calcola corrente e potenza
tensione = float(input("Tensione in volt: "))
resistenza = float(input("Resistenza in ohm: "))

corrente = tensione / resistenza
potenza = tensione * corrente

print(f"Corrente: {corrente:.2f} A")
print(f"Potenza: {potenza:.1f} W")
```

Con 230 V e 100 Ω stampa `Corrente: 2.30 A` e `Potenza: 529.0 W`. Le righe che iniziano con `#` sono **commenti**: Python le ignora, servono a chi legge.

### Leggere gli errori

Quando qualcosa va storto Python mostra un messaggio (*traceback*). **Leggi l'ultima riga**: dice il tipo di errore. Sopra trovi il numero di riga.

| Errore | Significato | Esempio che lo provoca |
| --- | --- | --- |
| `SyntaxError` | hai scritto qualcosa che Python non capisce | una parentesi o una virgoletta non chiusa |
| `NameError` | usi un nome che non esiste | `print(Nome)` se la variabile è `nome` |
| `TypeError` | operazione tra tipi incompatibili | `"Anni: " + 28` |
| `ValueError` | il valore non si può convertire | `int("ciao")`, `float("7,5")` |
| `ZeroDivisionError` | divisione per zero | `10 / 0` |

Gli errori non sono un fallimento: sono il modo in cui Python ti dice dove guardare. Chi programma da anni li vede ogni giorno.

## Nella vita reale

::: vitareale
Un tecnico deve calcolare ogni mese consumi e costi di 40 macchine. Con la calcolatrice ci mette un pomeriggio e rischia errori di battitura; con 15 righe di Python lo fa in un secondo, sempre allo stesso modo. Questo è il cuore dell'automazione: il primo script non deve essere elegante, deve evitarti di ripetere a mano lo stesso lavoro.
::: fine

## Schema riassuntivo

- Problema → input, elaborazione, output. Prima i passi in italiano, poi il codice.
- `python3` per provare al volo, `python3 file.py` per i programmi.
- Variabile = nome + valore. `=` assegna, `==` confronta.
- Tipi: `int`, `float` (con il punto), `str` (tra virgolette), `bool`.
- `input()` restituisce sempre testo: converti con `int()` o `float()`.
- `/` dà sempre un decimale; `//` divisione intera; `%` resto; `**` potenza.
- f-string: `f"Valore: {x:.2f}"`.
- Errore? Leggi l'ultima riga del messaggio.

## Esercizi guidati

::: esercizio tipi | Che tipo è?
Indica il tipo di ciascun valore: `42`, `"42"`, `4.2`, `False`, `"False"`, `0.0`.
::: suggerimento
Le virgolette trasformano qualsiasi cosa in testo.
::: soluzione
`42` int, `"42"` str, `4.2` float, `False` bool, `"False"` str, `0.0` float. Verifica in modalità interattiva con `type()`.
::: fine

::: esercizio prevedi | Prevedi il risultato
Senza eseguirli, scrivi il risultato di: `17 // 5`, `17 % 5`, `2 ** 3 + 1`, `10 / 4`, `(1 + 2) * 3 == 9`, `5 > 3 or 1 > 2`. Poi controlla in Python.
::: soluzione
`3` (5 sta 3 volte in 17), `2` (il resto), `9`, `2.5`, `True`, `True` (con `or` basta che una condizione sia vera).
::: fine

::: esercizio input-testo | L'errore classico
Questo programma, con 5 e 3, stampa `53` invece di `8`. Perché? Correggilo.

`a = input("Primo numero: ")`, `b = input("Secondo numero: ")`, `print(a + b)`
::: suggerimento
Che tipo di valore restituisce `input()`?
::: soluzione
`input()` restituisce testo, e tra due testi `+` li unisce. Converti: `a = int(input("Primo numero: "))` e lo stesso per `b`. Ora `a + b` vale `8`.
::: fine

## Esercizi autonomi

Questi sono gli esercizi della domenica. Ognuno è un piccolo programma da salvare in `~/lab/python`. Scrivi prima i passi in italiano, poi il codice.

::: esercizio secondi | Da secondi a ore, minuti e secondi
Chiedi un numero di secondi e stampalo come ore, minuti e secondi. Con 3725 deve stampare `1 h 2 min 5 s`.
::: suggerimento
Un'ora ha 3600 secondi. Usa `//` per le ore e `%` per ciò che avanza.
::: suggerimento
Con il resto delle ore fai lo stesso ragionamento con 60.
::: soluzione
```python
totale = int(input("Secondi: "))
ore = totale // 3600
resto = totale % 3600
minuti = resto // 60
secondi = resto % 60
print(f"{ore} h {minuti} min {secondi} s")
```
::: fine

::: esercizio temperatura | Celsius e Fahrenheit
Chiedi una temperatura in gradi Celsius e stampala in Fahrenheit con un decimale. Formula: F = C × 9 / 5 + 32. Con 25 deve stampare `77.0`.
::: soluzione
```python
celsius = float(input("Gradi Celsius: "))
fahrenheit = celsius * 9 / 5 + 32
print(f"{celsius} °C = {fahrenheit:.1f} °F")
```
::: fine

::: esercizio media | La media dei voti
Chiedi tre voti (anche con decimali) e stampa la media con un decimale. Con 6.5, 7 e 8 deve stampare `7.2`.
::: suggerimento
Attento alle parentesi: senza, Python divide solo l'ultimo voto.
::: soluzione
```python
v1 = float(input("Primo voto: "))
v2 = float(input("Secondo voto: "))
v3 = float(input("Terzo voto: "))
media = (v1 + v2 + v3) / 3
print(f"Media: {media:.1f}")
```
::: fine

::: esercizio host | Il subnetting in Python
Chiedi un prefisso (per esempio 26) e stampa quanti host utilizzabili ha la rete. Formula della Lezione 4: 2^(32 − prefisso) − 2.
::: soluzione
```python
prefisso = int(input("Prefisso (es. 26): "))
host = 2 ** (32 - prefisso) - 2
print(f"Una /{prefisso} ha {host} host utilizzabili")
```
Con 26 stampa 62, con 24 stampa 254. Nella Lezione 11 lo trasformerai in un calcolatore con menu.
::: fine

::: esercizio pari | Pari o dispari, senza if
Chiedi un numero intero e stampa `True` se è pari, `False` se è dispari. Non hai ancora studiato `if`: ti basta un confronto.
::: soluzione
```python
n = int(input("Numero: "))
print(n % 2 == 0)
```
Il confronto produce direttamente un valore `bool`.
::: fine

::: esercizio bug | Trova i tre errori
Questo programma dovrebbe stampare «Tra 10 anni avrai 38 anni, Seba». Ha tre errori: trovali leggendo i messaggi di Python, uno alla volta.

```python
nome = input("Come ti chiami? ")
anni = input("Quanti anni hai? ")
print("Tra 10 anni avrai " + anni + 10 + " anni, " + Nome
```
::: suggerimento
Il primo errore è di sintassi: conta le parentesi.
::: suggerimento
Gli altri due: un tipo sbagliato e un nome scritto in modo diverso.
::: soluzione
1. Manca la parentesi chiusa alla fine del `print` (`SyntaxError`).
2. `anni` è testo: `anni + 10` dà `TypeError`. Converti con `int(anni)`.
3. `Nome` con la maiuscola non esiste (`NameError`): la variabile è `nome`.

Versione corretta, più leggibile con una f-string:

```python
nome = input("Come ti chiami? ")
anni = int(input("Quanti anni hai? "))
print(f"Tra 10 anni avrai {anni + 10} anni, {nome}")
```
::: fine

## Laboratorio

Obiettivo: il tuo primo programma utile, dal diagramma al codice. Tempo: 90 minuti.

**1. Progetta (20 minuti).** Il programma calcola consumo e costo mensile di una macchina. Disegna il diagramma in Flowgorithm (o su carta) con: input del nome della macchina, potenza in kW, ore di funzionamento al giorno, giorni di lavoro al mese, prezzo dell'energia in euro al kWh; calcolo del consumo mensile (kW × ore × giorni) e del costo (consumo × prezzo); output di consumo, costo mensile e costo annuale.

**2. Prepara (10 minuti).** Nella VM Ubuntu:

```bash
python3 --version
mkdir -p ~/lab/python
cd ~/lab/python
nano consumi.py
```

Il primo comando mostra la versione installata (su Ubuntu 26.04 è una 3.14).

**3. Scrivi e prova (40 minuti).** Traduci il diagramma in Python, salva (Ctrl+O, Invio, Ctrl+X) ed esegui con `python3 consumi.py`. Controlla il risultato con la calcolatrice: con 7.5 kW, 8 ore, 22 giorni e 0.25 euro/kWh (valori di esempio) devi ottenere 1320 kWh, 330 euro al mese e 3960 euro all'anno.

::: esercizio lab-consumi | Il programma completo
Confronta con la tua versione solo dopo averla fatta funzionare.
::: suggerimento
Ti servono cinque `input`, quattro dei quali convertiti in numero.
::: soluzione
```python
# consumi.py - consumo e costo di una macchina
nome = input("Nome della macchina: ")
potenza_kw = float(input("Potenza in kW: "))
ore_giorno = float(input("Ore di funzionamento al giorno: "))
giorni = int(input("Giorni di lavoro al mese: "))
prezzo = float(input("Prezzo dell'energia in euro/kWh: "))

kwh_mese = potenza_kw * ore_giorno * giorni
costo_mese = kwh_mese * prezzo

print(f"--- {nome} ---")
print(f"Consumo mensile: {kwh_mese:.1f} kWh")
print(f"Costo mensile: {costo_mese:.2f} euro")
print(f"Costo annuale stimato: {costo_mese * 12:.2f} euro")
```
::: fine

**4. Rompi e osserva (20 minuti).** Prova a inserire `7,5` con la virgola come potenza: che errore compare e perché? Prova una lettera al posto di un numero. Annota negli appunti i messaggi e cosa significano.

**Sfida facoltativa.** Fai accettare anche la virgola: il testo ha un metodo che sostituisce caratteri, `testo.replace(",", ".")`. Applicalo prima di `float()`.

## Verifica finale

::: quiz l07

## Collegamenti

- Argomenti: [Algoritmi e problem solving](#/topic/D01), [Variabili e tipi](#/topic/D02), [Operatori](#/topic/D03).
- Prossima lezione di programmazione: [condizioni e cicli](#/lesson/l11), dove il programma inizierà a prendere decisioni.
- Per approfondire: il [tutorial ufficiale di Python](https://docs.python.org/it/3/tutorial/), in parte tradotto in italiano. Per questa lezione basta il capitolo 3; il capitolo 4 accompagna la Lezione 11.
