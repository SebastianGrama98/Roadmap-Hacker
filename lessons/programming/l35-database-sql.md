---
id: l35
order: 35
title: Database relazionali e SQL
category: D
topics: D19, E07
level: 2
minutes: 240
objectives: Spiegare tabelle, righe, colonne, chiavi primarie ed esterne | Progettare tre tabelle collegate per un inventario | Interrogare i dati con SELECT, WHERE, ORDER BY e LIKE | Unire tabelle con JOIN e riassumere con GROUP BY | Inserire, modificare ed eliminare righe in sicurezza | Usare SQLite da terminale e da Python | Spiegare la SQL injection e come si evita
---

Il CSV della Lezione 28 va bene per un elenco. Ma appena i dati crescono e si collegano tra loro (PC, reparti, ticket, utenti), serve un **database**. Quasi ogni programma aziendale, dal gestionale al sistema di ticket, ne ha uno sotto. Oggi impari a progettarne uno piccolo e a interrogarlo con **SQL**, il linguaggio dei database che si usa da più di quarant'anni.

## Perché ti serve

Anche in helpdesk e in sistemistica capita di dover leggere un database: un report che il gestionale non fa, un controllo su quanti PC hanno più di cinque anni, un'estrazione per il responsabile. In sicurezza, le applicazioni web che parlano con un database sono il terreno di uno degli attacchi più famosi, la SQL injection: capire SQL è il primo passo per capirlo e prevenirlo.

## Spiegazione da zero

Un **database relazionale** organizza i dati in **tabelle**. Ogni tabella è come un foglio di calcolo con regole precise: ogni **colonna** ha un nome e un tipo (testo, numero, data), ogni **riga** è un elemento (un PC, un ticket).

La parola chiave è **relazionale**: le tabelle sono **collegate**. Invece di scrivere «Contabilità» accanto a ogni PC, la tabella dei PC contiene il **numero** del reparto, che rimanda alla tabella dei reparti. Se un reparto cambia nome, lo cambi in un solo posto.

**SQL** (*Structured Query Language*) è il linguaggio con cui chiedi i dati al database: dici **cosa** vuoi, non **come** trovarlo.

## Concetti fondamentali

### Chiavi primarie ed esterne

- La **chiave primaria** identifica in modo univoco ogni riga: di solito una colonna `id` numerica.
- La **chiave esterna** è una colonna che contiene la chiave primaria di un'altra tabella: è il collegamento.

Un inventario con ticket, progettato in tre tabelle:

| Tabella | Colonne |
| --- | --- |
| `reparti` | `id` (chiave primaria), `nome` |
| `pc` | `id` (chiave primaria), `nome`, `ip`, `reparto_id` (chiave esterna → reparti), `anno` |
| `ticket` | `id` (chiave primaria), `pc_id` (chiave esterna → pc), `data`, `priorita`, `stato`, `titolo` |

Un reparto ha molti PC, un PC ha molti ticket: sono relazioni **uno a molti**, le più comuni.

### Creare le tabelle

```sql
CREATE TABLE reparti (
    id   INTEGER PRIMARY KEY,
    nome TEXT NOT NULL UNIQUE
);
CREATE TABLE pc (
    id         INTEGER PRIMARY KEY,
    nome       TEXT NOT NULL UNIQUE,
    ip         TEXT,
    reparto_id INTEGER REFERENCES reparti(id),
    anno       INTEGER
);
```

`NOT NULL` vieta i valori mancanti, `UNIQUE` i doppioni, `REFERENCES` dichiara la chiave esterna.

### Leggere i dati: SELECT

```sql
SELECT nome, ip FROM pc;
SELECT nome, ip FROM pc WHERE anno < 2020 ORDER BY anno;
SELECT nome FROM pc WHERE nome LIKE 'MAG%';
SELECT * FROM ticket WHERE stato = 'aperto' AND priorita IN ('P1', 'P2');
```

| Parte | Cosa fa |
| --- | --- |
| `SELECT colonne` | quali colonne vuoi (`*` = tutte) |
| `FROM tabella` | da quale tabella |
| `WHERE condizione` | quali righe: `=`, `<>`, `<`, `>`, `AND`, `OR`, `IN (...)`, `LIKE` |
| `ORDER BY colonna` | in che ordine (`DESC` per decrescente) |
| `LIMIT n` | al massimo n righe |

In `LIKE`, `%` sta per «qualsiasi sequenza di caratteri», come `*` nella shell. I testi si scrivono tra apici singoli.

### Unire le tabelle: JOIN

```sql
SELECT pc.nome, reparti.nome
FROM pc
JOIN reparti ON pc.reparto_id = reparti.id;
```

`JOIN ... ON` affianca a ogni riga di `pc` la riga di `reparti` collegata. Con `LEFT JOIN` tieni anche le righe senza corrispondenza: per esempio i PC senza nessun ticket.

### Riassumere: GROUP BY

```sql
SELECT reparti.nome, COUNT(*) AS numero_pc
FROM pc JOIN reparti ON pc.reparto_id = reparti.id
GROUP BY reparti.nome
ORDER BY numero_pc DESC, reparti.nome;
```

`GROUP BY` raggruppa le righe con lo stesso valore; le funzioni di aggregazione lavorano su ogni gruppo: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. `AS` dà un nome alla colonna calcolata. Per filtrare i **gruppi** (non le righe) si usa `HAVING`, per esempio `HAVING COUNT(*) >= 2`. Il secondo criterio dell'`ORDER BY` decide l'ordine a parità di conteggio: senza, l'ordine dei pari non è garantito.

### Modificare i dati

```sql
INSERT INTO reparti (nome) VALUES ('Vendite');
UPDATE ticket SET stato = 'chiuso' WHERE id = 3;
DELETE FROM ticket WHERE id = 3;
```

::: attenzione Il WHERE dimenticato
`UPDATE` e `DELETE` **senza** `WHERE` agiscono su **tutte** le righe della tabella. Prima di eseguirli, fai la stessa interrogazione con `SELECT` e lo stesso `WHERE` per vedere quali righe toccherai. Sui database veri, prima delle modifiche importanti si fa un backup.
:::

### SQLite

**SQLite** è un database completo che sta in un singolo file, senza server da installare: lo usano telefoni, browser e moltissimi programmi. È perfetto per imparare e per piccoli strumenti. I grandi database aziendali (Microsoft SQL Server, PostgreSQL, MySQL) usano lo stesso linguaggio SQL, con piccole differenze.

Dal terminale: `sqlite3 inventario.db` apre (o crea) il database; i comandi che iniziano con il punto sono di SQLite, per esempio `.tables` (elenca le tabelle), `.schema` (mostra come sono fatte), `.headers on` e `.mode column` (risultati leggibili), `.quit` (esce).

### SQL da Python e la SQL injection

```python
import sqlite3

con = sqlite3.connect("inventario.db")
nome = input("Nome del PC: ")
for riga in con.execute("SELECT nome, ip FROM pc WHERE nome = ?", (nome,)):
    print(riga)
```

Il `?` è un **segnaposto**: il valore viene passato a parte e il database lo tratta sempre come un dato. Se invece il programma **incollasse** l'input dentro la query con una f-string, un utente potrebbe scrivere qualcosa come `CONT-01' OR '1'='1` e cambiare il significato della query, ottenendo tutte le righe. È la **SQL injection**: con il segnaposto non può succedere. La regola vale in ogni linguaggio: **mai costruire query incollando testo fornito dall'utente**.

## Esempi pratici

Quali PC hanno più ticket, compresi quelli che non ne hanno nessuno:

```sql
SELECT pc.nome, COUNT(ticket.id) AS ticket
FROM pc LEFT JOIN ticket ON ticket.pc_id = pc.id
GROUP BY pc.id
ORDER BY ticket DESC, pc.nome;
```

`COUNT(ticket.id)` conta solo i ticket esistenti: per i PC senza ticket dà 0, grazie al `LEFT JOIN`.

## Nella vita reale

::: vitareale
Il responsabile chiede: «Quali PC hanno più di cinque anni e hanno avuto almeno due ticket hardware quest'anno? Voglio sostituirli per primi». Il gestionale dei ticket non ha questo report, ma il tecnico ha accesso in sola lettura al database: con una query con `JOIN`, `WHERE` e `GROUP BY ... HAVING` produce l'elenco in dieci minuti. Una richiesta che a mano avrebbe richiesto un pomeriggio di fogli di calcolo.
:::

## Schema riassuntivo

- Tabelle, righe, colonne; chiave primaria (identifica) e chiave esterna (collega).
- `SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT`; `LIKE` con `%`; testi tra apici singoli.
- `JOIN ... ON` per unire; `LEFT JOIN` per tenere anche chi non ha corrispondenze.
- `GROUP BY` con `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`; `HAVING` filtra i gruppi.
- `INSERT`, `UPDATE`, `DELETE`: mai senza `WHERE`, prima prova con `SELECT`.
- SQLite: un database in un file; `.tables`, `.schema`, `.quit`.
- Da Python: segnaposto `?`, mai input incollato nelle query (SQL injection).

## Esercizi guidati

::: esercizio chiavi | Chiave primaria o esterna?
Nella tabella `ticket`, cosa sono `id` e `pc_id`? Perché nella tabella `pc` si salva `reparto_id` e non il nome del reparto?
::: soluzione
`id` è la chiave primaria del ticket, `pc_id` è una chiave esterna verso la tabella `pc`. Si salva `reparto_id` perché il nome del reparto sta in un solo posto: se cambia, lo modifichi una volta e tutti i PC lo vedono aggiornato, senza errori di battitura diversi da riga a riga.
::: fine

::: esercizio select | Scrivi la query
Scrivi le query per: (a) nome e IP dei PC acquistati prima del 2020, dal più vecchio; (b) i ticket aperti con priorità P1 o P2; (c) i PC il cui nome inizia con `MAG`.
::: soluzione
(a) `SELECT nome, ip FROM pc WHERE anno < 2020 ORDER BY anno;` (b) `SELECT * FROM ticket WHERE stato = 'aperto' AND priorita IN ('P1', 'P2');` (c) `SELECT nome FROM pc WHERE nome LIKE 'MAG%';`
::: fine

::: esercizio injection | Il segnaposto
Perché questa riga è pericolosa e come la correggi? `con.execute(f"SELECT * FROM pc WHERE nome = '{nome}'")`
::: soluzione
Il testo scritto dall'utente entra nella query: con un input preparato apposta, la query cambia significato (SQL injection). Correzione: `con.execute("SELECT * FROM pc WHERE nome = ?", (nome,))`. Il valore viaggia separato e viene sempre trattato come un dato.
::: fine

## Esercizi autonomi

::: esercizio join | Ticket con reparto
Scrivi una query che elenchi, per ogni ticket aperto, il titolo, il nome del PC e il nome del reparto.
::: suggerimento
Servono due `JOIN`: ticket → pc → reparti.
::: soluzione
```sql
SELECT ticket.titolo, pc.nome, reparti.nome
FROM ticket
JOIN pc ON ticket.pc_id = pc.id
JOIN reparti ON pc.reparto_id = reparti.id
WHERE ticket.stato = 'aperto';
```
::: fine

::: esercizio having | I reparti con più problemi
Scrivi una query che mostri i reparti con almeno 2 ticket in totale, con il numero di ticket.
::: soluzione
```sql
SELECT reparti.nome, COUNT(ticket.id) AS ticket
FROM reparti
JOIN pc ON pc.reparto_id = reparti.id
LEFT JOIN ticket ON ticket.pc_id = pc.id
GROUP BY reparti.nome
HAVING COUNT(ticket.id) >= 2;
```
::: fine

::: esercizio progetta | Aggiungi gli utenti
Aggiungi al database gli utenti: ogni utente ha nome, cognome, e-mail e un reparto; ogni PC può essere assegnato a un utente. Descrivi le modifiche alle tabelle.
::: soluzione
Nuova tabella `utenti` con `id` (chiave primaria), `nome`, `cognome`, `email` (UNIQUE), `reparto_id` (chiave esterna → reparti). Nella tabella `pc` si aggiunge `utente_id` (chiave esterna → utenti), che può restare vuota per i PC non assegnati. Il reparto del PC si può allora ricavare dall'utente, ma conviene tenerlo anche sul PC per i computer condivisi.
::: fine

## Laboratorio

Obiettivo: creare il database dell'inventario con i ticket, interrogarlo da terminale e collegarlo a Python. Tempo: 180 minuti in due sessioni, nella VM Ubuntu.

**Parte 1 — crea il database (30 minuti).**

```bash
sudo apt install sqlite3
mkdir -p ~/lab/sql && cd ~/lab/sql
nano schema.sql
```

Nel file `schema.sql` scrivi la creazione delle tre tabelle e i dati di prova:

```sql
CREATE TABLE reparti (
    id   INTEGER PRIMARY KEY,
    nome TEXT NOT NULL UNIQUE
);
CREATE TABLE pc (
    id         INTEGER PRIMARY KEY,
    nome       TEXT NOT NULL UNIQUE,
    ip         TEXT,
    reparto_id INTEGER REFERENCES reparti(id),
    anno       INTEGER
);
CREATE TABLE ticket (
    id       INTEGER PRIMARY KEY,
    pc_id    INTEGER REFERENCES pc(id),
    data     TEXT,
    priorita TEXT,
    stato    TEXT,
    titolo   TEXT
);
INSERT INTO reparti (nome) VALUES ('Contabilità'), ('Magazzino'), ('Vendite');
INSERT INTO pc (nome, ip, reparto_id, anno) VALUES
    ('CONT-01', '192.168.1.21', 1, 2021),
    ('CONT-02', '192.168.1.40', 1, 2018),
    ('MAG-01',  '192.168.1.51', 2, 2017),
    ('MAG-02',  '192.168.1.52', 2, 2023),
    ('VEN-01',  '192.168.1.61', 3, 2022);
INSERT INTO ticket (pc_id, data, priorita, stato, titolo) VALUES
    (2, '2027-03-01', 'P3', 'chiuso', 'Stampante non stampa'),
    (2, '2027-03-08', 'P2', 'chiuso', 'Conflitto di indirizzi IP'),
    (3, '2027-03-09', 'P3', 'aperto', 'PC lentissimo'),
    (5, '2027-03-10', 'P4', 'aperto', 'Secondo monitor'),
    (3, '2027-03-12', 'P2', 'aperto', 'Si spegne da solo');
```

Poi crea il database ed entra:

```bash
sqlite3 inventario.db < schema.sql
sqlite3 inventario.db
```

**Parte 2 — interroga (60 minuti).** Dentro `sqlite3` attiva `.headers on` e `.mode column`, poi scrivi le query di tutti gli esercizi di questa lezione e controlla i risultati: i PC prima del 2020 sono `MAG-01` e `CONT-02`; l'unico ticket aperto P2 è «Si spegne da solo» su `MAG-01`; `CONT-02` e `MAG-01` hanno 2 ticket ciascuno.

**Parte 3 — modifica in sicurezza (30 minuti).** Chiudi il ticket 3: prima `SELECT * FROM ticket WHERE id = 3;`, poi `UPDATE ticket SET stato = 'chiuso' WHERE id = 3;`, poi verifica. Aggiungi un PC e un ticket nuovi con `INSERT`.

**Parte 4 — da Python (60 minuti).** Scrivi `~/lab/sql/report.py` che si collega a `inventario.db` e stampa: il numero di PC per reparto, i ticket aperti con PC e reparto, e cerca un PC per nome chiesto all'utente **con il segnaposto**. Prova a cercare `CONT-01' OR '1'='1`: con il segnaposto non trova niente, come deve essere.

::: esercizio lab-sql | La soluzione di report.py
Una versione possibile.
::: soluzione
```python
# report.py - report dell'inventario dal database SQLite
import sqlite3

con = sqlite3.connect("inventario.db")

print("PC per reparto:")
for nome, n in con.execute("""
        SELECT reparti.nome, COUNT(*) AS n
        FROM pc JOIN reparti ON pc.reparto_id = reparti.id
        GROUP BY reparti.nome ORDER BY n DESC, reparti.nome"""):
    print(f"  {nome:<12} {n}")

print("Ticket aperti:")
for titolo, pc, reparto in con.execute("""
        SELECT ticket.titolo, pc.nome, reparti.nome
        FROM ticket JOIN pc ON ticket.pc_id = pc.id
        JOIN reparti ON pc.reparto_id = reparti.id
        WHERE ticket.stato = 'aperto'"""):
    print(f"  {pc:<8} {reparto:<12} {titolo}")

cercato = input("Cerca un PC per nome: ").strip().upper()
righe = con.execute("SELECT nome, ip FROM pc WHERE nome = ?", (cercato,)).fetchall()
print(righe if righe else "Nessun PC con questo nome.")
con.close()
```

Le triple virgolette permettono di scrivere la query su più righe, così resta leggibile.
::: fine

## Verifica finale

::: quiz l35

## Collegamenti

- Argomenti: [SQL](#/topic/D19), [Database relazionali](#/topic/E07).
- Prima: [file e CSV](#/lesson/l28), [dizionari](#/lesson/l27).
- La SQL injection tornerà nella parte di sicurezza delle applicazioni web, sempre e solo in laboratori autorizzati.
