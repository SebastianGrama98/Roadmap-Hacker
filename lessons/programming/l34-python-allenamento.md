---
id: l34
order: 34
title: Python: allenamento con esercizi da tecnico
category: D
topics: D15
level: 2
minutes: 120
objectives: Affrontare un esercizio nuovo con un metodo fisso | Scrivere funzioni piccole e provarle con assert | Usare insieme stringhe, liste, dizionari, cicli e condizioni | Conoscere il modulo ipaddress della libreria standard | Risolvere almeno otto esercizi senza guardare la soluzione
---

Hai studiato i mattoni di Python: variabili, condizioni, cicli, liste, funzioni, dizionari, file, errori. Ora serve **allenamento**: la programmazione si impara scrivendo programmi, non leggendo. Questa lezione è una palestra di esercizi presi dal lavoro di un tecnico, dal più facile al più impegnativo.

## Perché ti serve

Ai colloqui per ruoli con un po' di automazione capita di dover risolvere un piccolo esercizio, spesso ragionando ad alta voce. E nel lavoro, i problemi non arrivano con il titolo della lezione: arriva «mi servirebbe un elenco dei dischi quasi pieni», e devi capire da solo quali strumenti usare. Questo si allena solo risolvendo tanti problemi diversi.

## Spiegazione da zero

Per ogni esercizio segui sempre lo stesso metodo, quello di George Pólya adattato alla programmazione:

1. **Capisci il problema**: quali sono i dati in ingresso? Cosa deve uscire? Scrivi due o tre esempi concreti con il risultato atteso.
2. **Fai un piano** in italiano o in pseudocodice: quali passi? Quali strumenti (ciclo, dizionario, `split`…)?
3. **Scrivi una funzione** piccola, con un nome chiaro.
4. **Prova** con `assert` gli esempi del punto 1, compresi i casi limite (lista vuota, zero, testo strano).
5. **Rileggi** e semplifica.

Se sei bloccato per più di 20 minuti, apri **un** suggerimento, non la soluzione. E quando apri la soluzione, chiudila e riscrivi il programma da solo il giorno dopo: è lì che si impara davvero.

## Concetti fondamentali

### Un esempio svolto con il metodo

**Problema**: data una dimensione in byte, restituisci una forma leggibile: `1536` → `"1.5 KB"`.

1. **Esempi**: `512` → `"512 B"`; `1536` → `"1.5 KB"`; 5 GB → `"5.0 GB"`.
2. **Piano**: se è sotto 1024, restituisco i byte; altrimenti divido per 1024 passando da KB a MB a GB a TB, e mi fermo appena il valore è sotto 1024.
3. **Codice e prove**:

```python
def dimensione_leggibile(byte):
    if byte < 1024:
        return f"{byte} B"
    valore = byte
    for unita in ["KB", "MB", "GB", "TB"]:
        valore /= 1024
        if valore < 1024 or unita == "TB":
            return f"{valore:.1f} {unita}"

assert dimensione_leggibile(512) == "512 B"
assert dimensione_leggibile(1536) == "1.5 KB"
assert dimensione_leggibile(5 * 1024 ** 3) == "5.0 GB"
```

### Il modulo ipaddress

Hai scritto a mano il calcolatore di reti per **capire** il subnetting. Nel lavoro vero, Python ha già un modulo che lo fa, nella libreria standard:

```python
import ipaddress

i = ipaddress.ip_interface("192.168.1.100/26")
i.network                      # 192.168.1.64/26
i.network.broadcast_address    # 192.168.1.127
i.netmask                      # 255.255.255.192
ipaddress.ip_address("172.20.1.1").is_private        # True
list(ipaddress.ip_network("192.168.1.0/24").subnets(new_prefix=26))
```

L'ultima riga divide la /24 nelle quattro /26 della Lezione 4. Regola da professionista: per imparare, scrivi le cose a mano; per lavorare, usa la libreria collaudata.

### Funzioni utili che non hai ancora visto

| Funzione | Esempio | Risultato |
| --- | --- | --- |
| `divmod(a, b)` | `divmod(3725, 3600)` | `(1, 125)`: quoziente e resto insieme |
| `any()` e `all()` | `any(c.isdigit() for c in pw)` | vero se almeno un carattere è una cifra |
| `int(testo, 16)` | `int("1A", 16)` | `26`: da esadecimale a decimale |
| `bin(n)` | `bin(192)` | `'0b11000000'` |
| `ord(c)` e `chr(n)` | `ord("A")`, `chr(66)` | `65`, `'B'`: carattere ↔ numero |

## Esempi pratici

Il metodo vale anche per capire codice scritto da altri: leggi gli `assert` prima del codice, e sai subito cosa deve fare la funzione. Per questo gli esercizi qui sotto hanno sempre degli esempi con il risultato atteso: sono la tua specifica.

## Nella vita reale

::: vitareale
Il responsabile IT chiede al tecnico junior: «Mi prepari un controllo che ci avvisi quando un disco dei server supera il 90%?». Il junior non cerca subito il codice: scrive tre righe di esempio dell'output del comando, decide cosa deve uscire («punto di montaggio e percentuale»), scrive una funzione e la prova con gli esempi. Mezz'ora dopo ha un controllo affidabile, perché sa esattamente cosa fa in ogni caso. È l'esercizio 8 qui sotto.
:::

## Schema riassuntivo

- Metodo: esempi con risultato atteso, piano in italiano, funzione piccola, `assert`, rilettura.
- Bloccato da 20 minuti? Un suggerimento, non la soluzione; e riscrivi il giorno dopo.
- `ipaddress` per lavorare sulle reti; il calcolo a mano per capirle.
- Strumenti nuovi: `divmod`, `any`, `all`, `int(x, 16)`, `bin`, `ord`, `chr`.

## Esercizi guidati

::: esercizio password | 1 · La password robusta
Scrivi `problemi_password(pw)` che restituisce la lista dei requisiti mancanti tra: almeno 12 caratteri, una maiuscola, una minuscola, una cifra. Con `"ciao"` deve restituire `["almeno 12 caratteri", "una maiuscola", "una cifra"]`; con `"Cavallo-Batteria-7"` una lista vuota.
::: suggerimento
Un `if` per ogni requisito, e `any(c.isupper() for c in pw)` per controllare se almeno un carattere è maiuscolo.
::: soluzione
```python
def problemi_password(pw):
    problemi = []
    if len(pw) < 12:
        problemi.append("almeno 12 caratteri")
    if not any(c.isupper() for c in pw):
        problemi.append("una maiuscola")
    if not any(c.islower() for c in pw):
        problemi.append("una minuscola")
    if not any(c.isdigit() for c in pw):
        problemi.append("una cifra")
    return problemi

assert problemi_password("ciao") == ["almeno 12 caratteri", "una maiuscola", "una cifra"]
assert problemi_password("Cavallo-Batteria-7") == []
```
Nota: la lunghezza conta più di tutto il resto (Lezione 20). Questi controlli sono solo il minimo.
::: fine

::: esercizio maschera | 2 · Dalla maschera al prefisso
Scrivi `prefisso_da_maschera(m)`: `"255.255.255.192"` → `26`, `"255.255.240.0"` → `20`.
::: suggerimento
Il prefisso è il numero di bit a 1 nella maschera. `bin(192)` è `'0b11000000'`: conta gli `"1"`.
::: soluzione
```python
def prefisso_da_maschera(maschera):
    return sum(bin(int(o)).count("1") for o in maschera.split("."))

assert prefisso_da_maschera("255.255.255.192") == 26
assert prefisso_da_maschera("255.255.240.0") == 20
```
::: fine

::: esercizio uptime | 3 · Da quanto è acceso?
Scrivi `uptime(secondi)`: `273900` → `"3 giorni, 4 ore, 5 minuti"`.
::: soluzione
```python
def uptime(secondi):
    giorni, resto = divmod(secondi, 86400)
    ore, resto = divmod(resto, 3600)
    minuti = resto // 60
    return f"{giorni} giorni, {ore} ore, {minuti} minuti"

assert uptime(273900) == "3 giorni, 4 ore, 5 minuti"
```
::: fine

## Esercizi autonomi

::: esercizio nome-utente | 4 · I nomi utente
Scrivi `nome_utente(nome_completo, esistenti)` che crea il nome utente con l'iniziale del nome e il cognome, in minuscolo, aggiungendo `2`, `3`… se esiste già. `"Mario Rossi"` → `"mrossi"`; se `"mrossi"` esiste, `"Marco Rossi"` → `"mrossi2"`.
::: suggerimento
Con `split()` prendi la prima parola e l'ultima. Poi un `while` finché il candidato è nell'insieme degli esistenti.
::: soluzione
```python
def nome_utente(nome_completo, esistenti):
    parti = nome_completo.lower().split()
    base = parti[0][0] + parti[-1]
    candidato, n = base, 2
    while candidato in esistenti:
        candidato = f"{base}{n}"
        n += 1
    return candidato

assert nome_utente("Mario Rossi", set()) == "mrossi"
assert nome_utente("Marco Rossi", {"mrossi"}) == "mrossi2"
```
Con i cognomi composti («Maria De Luca») questa regola dà `mluca`: in azienda la regola va decisa e scritta, e il programma la segue.
::: fine

::: esercizio mac | 5 · Il MAC è valido?
Scrivi `mac_valido(mac)` che accetta sei coppie esadecimali separate da `:` o `-`, in maiuscolo o minuscolo.
::: suggerimento
Normalizza i separatori con `replace`, poi controlla che ci siano 6 parti di 2 caratteri, e che `int(parte, 16)` non dia errore.
::: soluzione
```python
def mac_valido(mac):
    parti = mac.replace("-", ":").split(":")
    if len(parti) != 6:
        return False
    for p in parti:
        if len(p) != 2:
            return False
        try:
            int(p, 16)
        except ValueError:
            return False
    return True

assert mac_valido("3C:52:82:1A:2B:3C")
assert mac_valido("3c-52-82-1a-2b-3c")
assert not mac_valido("3C:52:82:1A:2B")
assert not mac_valido("3C:52:82:1A:2B:ZZ")
```
::: fine

::: esercizio rot13 | 6 · ROT13 come in Bandit
Scrivi `rot13(testo)` che sposta di 13 posizioni le lettere, maiuscole e minuscole, e lascia uguale tutto il resto. Applicata due volte deve restituire il testo originale.
::: suggerimento
`ord(c) - ord("a")` dà la posizione della lettera nell'alfabeto (da 0 a 25). Aggiungi 13, prendi il resto della divisione per 26 e torna a un carattere con `chr`.
::: soluzione
```python
def rot13(testo):
    risultato = ""
    for c in testo:
        if "a" <= c <= "z":
            risultato += chr((ord(c) - ord("a") + 13) % 26 + ord("a"))
        elif "A" <= c <= "Z":
            risultato += chr((ord(c) - ord("A") + 13) % 26 + ord("A"))
        else:
            risultato += c
    return risultato

assert rot13("Ciao") == "Pvnb"
assert rot13(rot13("Bandit 11")) == "Bandit 11"
```
È il comando `tr` della Lezione 8, scritto in Python. E ricorda: è una codifica, non una cifratura.
::: fine

::: esercizio livelli | 7 · I livelli del log
Data una lista di righe come `"2027-05-02 10:00:05 WARNING disco al 85%"`, scrivi `conta_livelli(righe)` che restituisce un dizionario con quante righe ci sono per ogni livello (INFO, WARNING, ERROR…).
::: soluzione
```python
def conta_livelli(righe):
    conteggi = {}
    for r in righe:
        livello = r.split()[2]
        conteggi[livello] = conteggi.get(livello, 0) + 1
    return conteggi

log = ["2027-05-02 10:00:01 INFO avvio", "2027-05-02 10:00:05 WARNING disco al 85%",
       "2027-05-02 10:01:00 ERROR backup fallito", "2027-05-02 10:02:00 INFO fine"]
assert conta_livelli(log) == {"INFO": 2, "WARNING": 1, "ERROR": 1}
```
::: fine

::: esercizio dischi | 8 · I dischi quasi pieni
L'output di `df -h` è una lista di righe (la prima è l'intestazione). Scrivi `dischi_pieni(righe, soglia=90)` che restituisce le coppie (punto di montaggio, percentuale) con uso almeno pari alla soglia.

```text
Filesystem Size Used Avail Use% Mounted
/dev/sda2 59G 55G 1.9G 97% /
/dev/sdb1 916G 400G 470G 46% /dati
tmpfs 2.0G 0 2.0G 0% /run/user/1000
```
::: suggerimento
Salta la prima riga con `righe[1:]`. La percentuale è il quinto campo: togli il `%` con `rstrip("%")` e convertila.
::: soluzione
```python
def dischi_pieni(righe, soglia=90):
    allarmi = []
    for riga in righe[1:]:
        campi = riga.split()
        uso = int(campi[4].rstrip("%"))
        if uso >= soglia:
            allarmi.append((campi[5], uso))
    return allarmi

df = ["Filesystem Size Used Avail Use% Mounted",
      "/dev/sda2 59G 55G 1.9G 97% /",
      "/dev/sdb1 916G 400G 470G 46% /dati",
      "tmpfs 2.0G 0 2.0G 0% /run/user/1000"]
assert dischi_pieni(df) == [("/", 97)]
```
Nella VM puoi ottenere le righe vere con il modulo `subprocess`: `subprocess.run(["df", "-h"], capture_output=True, text=True).stdout.splitlines()`.
::: fine

::: esercizio subnet-lib | 9 · Le sottoreti con ipaddress
Usando il modulo `ipaddress`, scrivi un programma che chiede una rete (per esempio `10.0.0.0/24`) e un nuovo prefisso (per esempio `27`) e stampa tutte le sottoreti con primo host, ultimo host e broadcast.
::: suggerimento
`ip_network(...).subnets(new_prefix=...)`; per ogni sottorete, `hosts()` restituisce gli host utilizzabili: il primo e l'ultimo si ottengono convertendolo in lista.
::: soluzione
```python
import ipaddress

rete = ipaddress.ip_network(input("Rete (es. 10.0.0.0/24): ").strip())
nuovo = int(input("Nuovo prefisso: ").strip())
for s in rete.subnets(new_prefix=nuovo):
    host = list(s.hosts())
    print(f"{str(s):<18} {str(host[0]):<15} {str(host[-1]):<15} {s.broadcast_address}")
```
Con un prefisso più piccolo di quello della rete, `subnets` dà errore: aggiungi un controllo o un `try` (Lezione 28).
::: fine

## Laboratorio

Obiettivo: risolvere gli esercizi in un unico file con i test, e misurare i tuoi progressi. Tempo: 60 minuti, più le domeniche che vuoi.

1. Crea `~/lab/python/allenamento.py`. Per ogni esercizio: la funzione e, subito sotto, i suoi `assert`. In fondo, `print("Tutti i test superati")`.
2. Risolvi gli esercizi in ordine. Annota per ognuno: tempo impiegato, suggerimenti aperti (0, 1, 2), se hai guardato la soluzione.
3. Il giorno dopo, riscrivi da zero gli esercizi in cui hai guardato la soluzione.
4. Quando passano tutti i test, fai commit e push nel repository `laboratorio-python` della Lezione 29.

::: esercizio lab-allenamento | Come valutarti
Quando puoi dire di aver superato questa lezione?
::: soluzione
Quando risolvi almeno **8 esercizi su 9 senza guardare la soluzione** e con al massimo un suggerimento ciascuno, e sai spiegare a voce cosa fa ogni riga. Se non ci sei ancora, è normale: ripeti gli esercizi a distanza di qualche giorno. Altri esercizi gratuiti, graduati e in inglese, li trovi nelle risorse di Python della Roadmap.
::: fine

## Verifica finale

::: quiz l34

## Collegamenti

- Argomento: [Python: esercizi e mini-progetti](#/topic/D15).
- Ripassa: [funzioni](#/lesson/l26), [stringhe e dizionari](#/lesson/l27), [file ed errori](#/lesson/l28).
- Pubblica: [Git e GitHub](#/lesson/l29).
