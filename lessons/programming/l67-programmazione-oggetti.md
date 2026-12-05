---
id: l67
order: 67
title: Programmazione orientata agli oggetti in Python
category: D
topics: D12
level: 2
minutes: 180
objectives: Definire classi con attributi e metodi | Creare oggetti e farli collaborare | Proteggere lo stato di un oggetto con metodi e proprietà | Usare l'ereditarietà e il polimorfismo con giudizio | Scrivere classi di dati con dataclass | Riconoscere quando le classi aiutano e quando no
---

Finora hai organizzato i programmi con **funzioni** e **dizionari**: un ticket era un dizionario, le regole stavano in funzioni separate. Funziona bene finché il programma è piccolo. Quando cresce, conviene tenere insieme i **dati** e le **operazioni** che li riguardano: è l'idea della **programmazione orientata agli oggetti** (OOP). La usano quasi tutte le librerie che hai incontrato, Flask compreso, e serve per leggere e scrivere programmi più grandi.

## Perché ti serve

Quando leggi codice altrui (una libreria, uno script aziendale, il codice di un'applicazione da gestire) trovi classi ovunque: `Path` di pathlib, `Flask`, le connessioni al database. Capire come sono fatte ti permette di usarle meglio e di correggerle. E nei progetti della Fase 5 i programmi saranno abbastanza grandi da beneficiare di una buona organizzazione.

## Spiegazione da zero

Una **classe** è un modello; un **oggetto** (o istanza) è una cosa concreta costruita da quel modello. La classe `Dispositivo` descrive cos'è un dispositivo dell'inventario; `PC-001` e `ST-001` sono due oggetti di quella classe.

Ogni oggetto ha:

- **attributi**: i suoi dati (codice, modello, data di acquisto);
- **metodi**: le operazioni che sa fare (calcolare l'età, essere assegnato a una persona).

```python
class Dispositivo:
    def __init__(self, codice, modello):
        self.codice = codice
        self.modello = modello

    def descrizione(self):
        return f"{self.codice} {self.modello}"


pc = Dispositivo("PC-001", "ThinkCentre")
print(pc.descrizione())
```

- `__init__` è il **costruttore**: viene chiamato quando crei l'oggetto e ne prepara gli attributi;
- `self` è l'oggetto stesso: dentro i metodi, `self.codice` è il codice di **quel** dispositivo;
- `Dispositivo("PC-001", "ThinkCentre")` crea l'oggetto; `pc.descrizione()` chiama un suo metodo (Python passa `pc` come `self` da solo).

## Concetti fondamentali

### Metodi che proteggono le regole

Il vantaggio principale delle classi è mettere le **regole** accanto ai dati. Invece di modificare un attributo da qualsiasi punto del programma, si passa da un metodo che controlla:

```python
def assegna(self, persona):
    if self.assegnato_a is not None:
        raise ValueError(f"{self.codice} è già assegnato a {self.assegnato_a}")
    self.assegnato_a = persona
```

In Python niente impedisce davvero di scrivere `pc.assegnato_a = "Marco"`, ma la convenzione è chiara: un nome che inizia con il trattino basso (`self._saldo`) è **interno** alla classe, da non toccare dall'esterno. Per offrire un valore in sola lettura si usa una **proprietà**:

```python
class Conto:
    def __init__(self, saldo=0):
        self._saldo = saldo

    @property
    def saldo(self):
        return self._saldo

    def preleva(self, importo):
        if importo <= 0 or importo > self._saldo:
            raise ValueError("Importo non valido")
        self._saldo -= importo
```

`conto.saldo` si legge come un attributo; `conto.saldo = 1000` dà errore, perché la proprietà non ha un modo per essere scritta. Il saldo cambia solo con `preleva`, che rispetta le regole.

### I metodi speciali

Alcuni metodi con i doppi trattini bassi permettono agli oggetti di comportarsi come i tipi di Python:

| Metodo | Si usa con | Esempio |
| --- | --- | --- |
| `__init__` | creazione | `Dispositivo(…)` |
| `__str__` | `print(oggetto)`, `str(oggetto)` | testo leggibile per l'utente |
| `__repr__` | console, debug | testo per lo sviluppatore |
| `__len__` | `len(oggetto)` | quanti elementi contiene |
| `__eq__` | `a == b` | quando due oggetti sono «uguali» |

### Classi di dati: dataclass

Per oggetti che sono soprattutto **dati**, il modulo `dataclasses` scrive da solo costruttore, `__repr__` e `__eq__`:

```python
from dataclasses import dataclass, field

@dataclass
class Ticket:
    id: int
    titolo: str
    priorita: str = "media"
    tag: list[str] = field(default_factory=list)

    def __post_init__(self):
        if self.priorita not in ("bassa", "media", "alta"):
            raise ValueError(f"Priorità non valida: {self.priorita}")
```

`Ticket(1, "Stampante ferma")` stampa `Ticket(id=1, titolo='Stampante ferma', priorita='media', tag=[])`. Le annotazioni (`id: int`) documentano il tipo atteso; `field(default_factory=list)` crea una lista **nuova** per ogni ticket (una lista scritta direttamente come valore predefinito sarebbe condivisa da tutti); `__post_init__` è il posto per le verifiche.

### Ereditarietà e polimorfismo

Una classe può **ereditare** da un'altra: riceve tutti i suoi attributi e metodi, e ne aggiunge o ne cambia alcuni.

```python
class PC(Dispositivo):
    def __init__(self, codice, modello, acquistato_il, ram_gb):
        super().__init__(codice, modello, acquistato_il)
        self.ram_gb = ram_gb

    def da_sostituire(self, oggi=None):
        return super().da_sostituire(oggi) or self.ram_gb < 8
```

`super()` chiama la versione della classe madre. Il **polimorfismo** è la conseguenza più utile: il codice che chiede `d.da_sostituire()` a ogni dispositivo non deve sapere se `d` è un PC o una stampante; ognuno risponde con la sua regola.

Una regola di prudenza: l'ereditarietà va bene quando vale davvero la frase «un PC **è un** dispositivo». Quando invece un oggetto **ha** altri oggetti (un inventario **ha** dei dispositivi), si usa la **composizione**: un attributo che li contiene. Le gerarchie profonde di classi rendono il codice difficile da seguire; nel dubbio, composizione.

### Quando usare le classi

- **sì**: quando dati e regole vanno insieme (un dispositivo e le sue regole di sostituzione), quando ci sono più varianti dello stesso concetto, quando serve uno stato che cambia nel tempo in modo controllato;
- **no**: per uno script di trenta righe che legge un file e stampa un riepilogo. Lì bastano le funzioni, e una classe aggiungerebbe solo cerimonia.

## Esempi pratici

L'inventario aziendale con classi, ereditarietà e composizione:

```python
"""Inventario dei dispositivi con le classi."""
from datetime import date


class Dispositivo:
    """Un dispositivo dell'inventario aziendale."""

    def __init__(self, codice, modello, acquistato_il):
        self.codice = codice
        self.modello = modello
        self.acquistato_il = acquistato_il
        self.assegnato_a = None

    def eta_anni(self, oggi=None):
        oggi = oggi or date.today()
        return (oggi - self.acquistato_il).days // 365

    def assegna(self, persona):
        if self.assegnato_a is not None:
            raise ValueError(f"{self.codice} è già assegnato a {self.assegnato_a}")
        self.assegnato_a = persona

    def da_sostituire(self, oggi=None):
        return self.eta_anni(oggi) >= 5

    def __str__(self):
        chi = self.assegnato_a or "nessuno"
        return f"{self.codice} {self.modello} (assegnato a: {chi})"


class PC(Dispositivo):
    def __init__(self, codice, modello, acquistato_il, ram_gb):
        super().__init__(codice, modello, acquistato_il)
        self.ram_gb = ram_gb

    def da_sostituire(self, oggi=None):
        return super().da_sostituire(oggi) or self.ram_gb < 8


class Stampante(Dispositivo):
    def __init__(self, codice, modello, acquistato_il, pagine):
        super().__init__(codice, modello, acquistato_il)
        self.pagine = pagine

    def da_sostituire(self, oggi=None):
        return self.eta_anni(oggi) >= 7 or self.pagine > 300_000


class Inventario:
    def __init__(self):
        self._dispositivi = {}

    def aggiungi(self, dispositivo):
        if dispositivo.codice in self._dispositivi:
            raise ValueError(f"Codice duplicato: {dispositivo.codice}")
        self._dispositivi[dispositivo.codice] = dispositivo

    def trova(self, codice):
        return self._dispositivi.get(codice)

    def da_sostituire(self, oggi=None):
        return [d for d in self._dispositivi.values() if d.da_sostituire(oggi)]

    def __len__(self):
        return len(self._dispositivi)


if __name__ == "__main__":
    oggi = date(2028, 5, 1)
    inv = Inventario()
    inv.aggiungi(PC("PC-001", "ThinkCentre", date(2025, 3, 10), ram_gb=16))
    inv.aggiungi(PC("PC-002", "OptiPlex", date(2024, 9, 1), ram_gb=4))
    inv.aggiungi(Stampante("ST-001", "LaserJet", date(2020, 1, 15), pagine=120_000))
    inv.trova("PC-001").assegna("Laura")
    print(f"Dispositivi: {len(inv)}")
    for d in inv.da_sostituire(oggi):
        print("Da sostituire:", d)
    try:
        inv.trova("PC-001").assegna("Marco")
    except ValueError as e:
        print("Errore:", e)
```

L'output:

```text
Dispositivi: 3
Da sostituire: PC-002 OptiPlex (assegnato a: nessuno)
Da sostituire: ST-001 LaserJet (assegnato a: nessuno)
Errore: PC-001 è già assegnato a Laura
```

Il PC-002 va sostituito per la poca RAM, la stampante per l'età: due regole diverse, una sola chiamata. Il parametro `oggi` rende i metodi **verificabili**: con una data fissa, il risultato non cambia a seconda del giorno in cui esegui il programma.

## Nella vita reale

::: vitareale
Uno script per gestire gli account dei dipendenti nasce come cento righe di funzioni e dizionari. In due anni diventa duemila righe: ogni funzione controlla a modo suo se un account è attivo, scaduto o sospeso, e le regole si contraddicono. Quando cambia la politica aziendale sulla scadenza delle utenze, il tecnico deve correggere undici punti e ne dimentica due. La riscrittura introduce una classe `Account` con un metodo `stato()` e uno `disattiva()` che registra chi e quando: le regole stanno in un posto solo, e la modifica successiva riguarda tre righe.
:::

## Schema riassuntivo

- Classe = modello; oggetto = istanza concreta; attributi = dati; metodi = operazioni.
- `__init__` costruisce; `self` è l'oggetto; `super()` chiama la classe madre.
- Le regole stanno nei metodi; `_nome` = interno per convenzione; `@property` per la sola lettura.
- Metodi speciali: `__str__`, `__repr__`, `__len__`, `__eq__`.
- `@dataclass` per gli oggetti di dati; `field(default_factory=list)`; verifiche in `__post_init__`.
- Ereditarietà per «è un», composizione per «ha un»; polimorfismo: stesso metodo, comportamenti diversi.
- Classi quando dati e regole vanno insieme; funzioni per gli script semplici.

## Esercizi guidati

::: esercizio self | A cosa serve self?
Cosa succede se nel costruttore scrivi `codice = codice` invece di `self.codice = codice`?
::: soluzione
Crei solo una variabile locale del costruttore, che sparisce alla fine del metodo: l'oggetto non ha l'attributo `codice`, e il primo `pc.codice` dà `AttributeError`. `self.` attacca il valore all'oggetto.
::: fine

::: esercizio eredita | È un o ha un?
Ereditarietà o composizione? (a) `Server` e `Dispositivo`; (b) `Ufficio` e `Dispositivo`; (c) `TicketUrgente` e `Ticket`; (d) `Rete` e `Switch`.
::: soluzione
(a) Ereditarietà: un server è un dispositivo. (b) Composizione: un ufficio ha dei dispositivi. (c) Di solito **né l'uno né l'altro**: l'urgenza è un valore dell'attributo `priorita`, non un tipo diverso. (d) Composizione: una rete ha degli switch.
::: fine

::: esercizio default | La lista condivisa
Perché in una dataclass si scrive `tag: list[str] = field(default_factory=list)` e non `tag: list[str] = []`?
::: soluzione
Un valore predefinito come `[]` verrebbe creato una volta sola e condiviso da tutti gli oggetti: aggiungendo un tag a un ticket, comparirebbe in tutti. Le dataclass, per evitarlo, rifiutano proprio `[]` come valore predefinito. `default_factory=list` crea una lista nuova per ogni oggetto.
::: fine

## Esercizi autonomi

::: esercizio monitor | Una classe nuova
Aggiungi all'inventario la classe `Monitor` con l'attributo `pollici`, che va sostituito dopo 8 anni. Il resto del programma deve funzionare senza modifiche.
::: soluzione
```python
class Monitor(Dispositivo):
    def __init__(self, codice, modello, acquistato_il, pollici):
        super().__init__(codice, modello, acquistato_il)
        self.pollici = pollici

    def da_sostituire(self, oggi=None):
        return self.eta_anni(oggi) >= 8
```
`Inventario.da_sostituire` non cambia: chiede a ogni oggetto il suo `da_sostituire`, e il monitor risponde con la sua regola. È il polimorfismo al lavoro.
::: fine

::: esercizio csv-classi | Dal CSV agli oggetti
Scrivi una funzione `carica_inventario(percorso)` che legga un CSV con le colonne `tipo,codice,modello,acquistato_il,valore` (dove `valore` è la RAM per i PC e le pagine per le stampanti) e restituisca un `Inventario`.
::: suggerimento
`csv.DictReader`, `date.fromisoformat(r["acquistato_il"])` e un dizionario che associa il tipo alla classe.
::: soluzione
```python
import csv
from datetime import date

def carica_inventario(percorso):
    inv = Inventario()
    with open(percorso, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            acquisto = date.fromisoformat(r["acquistato_il"])
            if r["tipo"] == "pc":
                d = PC(r["codice"], r["modello"], acquisto, ram_gb=int(r["valore"]))
            elif r["tipo"] == "stampante":
                d = Stampante(r["codice"], r["modello"], acquisto, pagine=int(r["valore"]))
            else:
                raise ValueError(f"Tipo sconosciuto: {r['tipo']}")
            inv.aggiungi(d)
    return inv
```
Gli errori (tipo sconosciuto, codice duplicato, data non valida) emergono come eccezioni con un messaggio chiaro, che chi chiama può gestire (Lezione 28).
::: fine

## Laboratorio

Obiettivo: l'inventario a oggetti completo, caricato da CSV e verificato. Tempo: 120 minuti in due sessioni.

**Parte 1 — le classi (40 minuti).**

1. Scrivi `inventario.py` degli esempi pratici ed eseguilo: l'output coincide?
2. Nella console di Python importa il modulo e prova: `print(repr(inv.trova("PC-001")))` e `print(inv.trova("PC-001"))`. Aggiungi un `__repr__` a `Dispositivo` che mostri classe e codice.
3. Aggiungi la classe `Monitor` dell'esercizio autonomo e un monitor all'inventario.

**Parte 2 — i dati (40 minuti).**

4. Crea `inventario.csv` con almeno otto dispositivi inventati di tipi diversi, e scrivi `carica_inventario`.
5. Aggiungi all'`Inventario` un metodo `per_persona(nome)` che restituisce i dispositivi assegnati a quella persona, e uno `riepilogo()` che conta i dispositivi per classe (suggerimento: `type(d).__name__`).

**Parte 3 — le prove (40 minuti).** Scrivi un file `prove.py` con funzioni di verifica che usano `assert`:

```python
from datetime import date
from inventario import PC, Stampante, Inventario

def prova_pc_poca_ram():
    pc = PC("X", "prova", date(2027, 1, 1), ram_gb=4)
    assert pc.da_sostituire(date(2028, 1, 1))

def prova_codice_duplicato():
    inv = Inventario()
    inv.aggiungi(PC("X", "a", date(2027, 1, 1), ram_gb=16))
    try:
        inv.aggiungi(PC("X", "b", date(2027, 1, 1), ram_gb=16))
    except ValueError:
        return
    raise AssertionError("il duplicato doveva essere rifiutato")

if __name__ == "__main__":
    prova_pc_poca_ram()
    prova_codice_duplicato()
    print("Tutte le prove superate.")
```

Aggiungi almeno tre prove tue (una stampante con troppe pagine, un'assegnazione doppia, un monitor di 9 anni). Metti tutto in un repository con un README: è un buon esempio di codice organizzato per il portfolio.

::: esercizio lab-oop | Le domande del laboratorio
Rispondi: perché i metodi `da_sostituire` accettano il parametro `oggi`? Cosa cambierebbe nelle prove senza di esso?
::: soluzione
Senza `oggi`, i metodi userebbero sempre la data reale: una prova che oggi passa, tra un anno potrebbe fallire (un PC «nuovo» diventa vecchio). Passando la data dall'esterno, le prove sono **ripetibili**: stessi dati, stesso risultato, sempre. È una tecnica generale: le cose che cambiano da sole (data, ora, numeri casuali, rete) si passano come parametri per poter verificare il codice.
::: fine

## Verifica finale

::: quiz l67

## Collegamenti

- Argomento: [Programmazione orientata agli oggetti](#/topic/D12).
- Prima: [funzioni](#/lesson/l26), [strutture dati](#/lesson/l27), [file ed errori](#/lesson/l28), [Python per l'automazione](#/lesson/l44).
- Dopo: [C e C++](#/lesson/l68).
