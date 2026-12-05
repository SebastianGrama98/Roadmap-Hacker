---
id: l66
order: 66
title: Git nei progetti: branch, pull request e revisione
category: E
topics: E13
level: 2
minutes: 60
objectives: Lavorare su una funzione in un branch separato | Unire i branch e risolvere un conflitto | Aprire una pull request su GitHub e descriverla bene | Fare e ricevere una revisione del codice utile | Tenere il repository pulito con gitignore e messaggi chiari
---

Nella Lezione 29 hai usato Git da solo, su un ramo unico: modifica, commit, push. Nei progetti veri si lavora in più persone, o anche da soli su più cose insieme, e il ramo principale deve restare **sempre funzionante**. Lo strumento per riuscirci sono i **branch** e le **pull request**. Li applichi al mini helpdesk.

## Perché ti serve

In qualsiasi azienda che sviluppa software, e in molti reparti IT che tengono script e configurazioni in Git, il flusso è questo: nessuno lavora direttamente sul ramo principale, ogni modifica passa da una pull request e da una revisione. Saperlo fare (e saper fare una revisione gentile e utile) è una competenza che si nota subito, anche in un portfolio.

## Spiegazione da zero

Un **branch** (ramo) è una linea di sviluppo separata. Il ramo principale si chiama di solito `main`. Per una nuova funzione crei un ramo, ci lavori con i tuoi commit, e quando è pronta la **unisci** (*merge*) a `main`. Nel frattempo `main` resta stabile, e puoi passare da un ramo all'altro in un istante.

Una **pull request** (PR) è la richiesta, su GitHub, di unire un ramo a `main`: mostra le differenze, permette di commentare riga per riga e di discutere prima dell'unione.

## Concetti fondamentali

### I comandi dei branch

| Comando | Cosa fa |
| --- | --- |
| `git switch -c funzione/commenti` | crea un ramo e ci passa |
| `git switch main` | torna a `main` |
| `git branch` | elenca i rami (l'asterisco indica quello attuale) |
| `git merge funzione/commenti` | unisce quel ramo a quello attuale |
| `git branch -d funzione/commenti` | cancella il ramo già unito |
| `git push -u origin funzione/commenti` | pubblica il ramo su GitHub |
| `git log --oneline --graph --all` | la storia di tutti i rami, disegnata |

Nomi dei rami chiari: `funzione/commenti`, `correzione/login-redirect`, `documentazione/api`.

### I conflitti

Se due rami modificano **le stesse righe** di un file, Git non può scegliere da solo e segnala un **conflitto**:

```text
<<<<<<< HEAD
Mini helpdesk per Officine Esempio
=======
Mini helpdesk
Con i commenti.
>>>>>>> funzione/commenti
```

Sopra `=======` c'è la versione del ramo attuale (`HEAD`), sotto quella del ramo che stai unendo. Risolvere significa: aprire il file, scrivere la versione giusta (spesso un insieme delle due), **togliere i segni** `<<<<<<<`, `=======`, `>>>>>>>`, poi `git add file` e `git commit`. `git status` mostra i file in conflitto. Non è un errore: è Git che chiede una decisione a te. Commit piccoli e rami di vita breve riducono i conflitti.

### Una buona pull request

Il titolo dice cosa cambia; la descrizione risponde a tre domande:

```text
Aggiunge i commenti ai ticket

Cosa: tabella commenti, API GET/POST /api/ticket/<id>/commenti, elenco nel dettaglio.
Perché: i tecnici devono annotare i passaggi fatti (richiesta della scheda P13).
Come provarlo: flask --app app init-db, crea un ticket, aggiungi due commenti
dal dettaglio e controlla GET /api/ticket/1/commenti.
```

Una PR piccola viene rivista in fretta e bene; una PR da 2000 righe viene approvata senza leggerla, che è peggio.

### La revisione del codice

Chi rivede legge le differenze e lascia commenti. Cosa cercare:

- **funziona?** Il caso normale e quelli limite (campo vuoto, risorsa inesistente);
- **è sicuro?** Query parametrizzate, controlli di accesso, nessun segreto nel codice (Lezioni 58 e 65);
- **si capisce?** Nomi chiari, funzioni brevi, niente codice duplicato;
- **è documentato?** README e API aggiornati.

Il tono conta quanto il contenuto: si commenta il **codice**, non la persona, con proposte concrete. «Questa query incolla `stato` nella stringa: proverei con un parametro `?`, così evitiamo l'iniezione» è utile; «codice pericoloso» no. E chi riceve la revisione risponde a ogni commento, correggendo o spiegando.

### Tenere pulito il repository

- `.gitignore` aggiornato: `.venv/`, `__pycache__/`, `*.db`, `.env`, file dell'editor;
- messaggi di commit che dicono **cosa** e, se serve, **perché**, al presente: «Aggiunge il controllo del parametro prossima nel login»;
- un commit = un cambiamento logico; non «modifiche varie»;
- su GitHub, nelle impostazioni del repository, si può **proteggere** `main` perché accetti modifiche solo tramite pull request.

## Esempi pratici

Il ciclo completo per una funzione:

```bash
git switch main
git pull
git switch -c funzione/commenti
git add schema.sql app.py templates/dettaglio.html
git commit -m "Aggiunge la tabella e l'API dei commenti"
git push -u origin funzione/commenti
```

Poi su GitHub: *Compare & pull request*, titolo e descrizione, *Create pull request*. Dopo la revisione e le eventuali correzioni (nuovi commit sullo stesso ramo, che aggiornano la PR da soli), *Merge pull request*. Infine, in locale:

```bash
git switch main
git pull
git branch -d funzione/commenti
```

## Nella vita reale

::: vitareale
In un reparto IT gli script di automazione stanno in un repository condiviso, ma tutti lavorano direttamente su `main`. Un venerdì, la modifica frettolosa di un collega a uno script di backup introduce un errore: lo script notturno fallisce per tre notti prima che qualcuno se ne accorga. Il responsabile introduce due regole: `main` protetto, modifiche solo con pull request rivista da un'altra persona, e una prova automatica che esegue gli script in modalità di simulazione a ogni PR. Le modifiche richiedono qualche minuto in più; gli errori di questo tipo spariscono.
:::

## Schema riassuntivo

- `main` sempre funzionante; un ramo per ogni funzione o correzione, con nomi chiari.
- `git switch -c`, `git switch`, `git branch`, `git merge`, `git branch -d`, `git push -u origin ramo`, `git log --oneline --graph --all`.
- Conflitto: scegli la versione giusta, togli i segni, `git add`, `git commit`.
- Pull request piccola: cosa, perché, come provarla.
- Revisione: funziona, è sicuro, si capisce, è documentato; commenti sul codice, non sulla persona.
- `.gitignore`, messaggi chiari, un commit per un cambiamento, `main` protetto.

## Esercizi guidati

::: esercizio conflitto | Risolvi il conflitto
Risolvi il conflitto mostrato nei concetti fondamentali mantenendo entrambe le informazioni.
::: soluzione
Il file diventa:
```text
Mini helpdesk per Officine Esempio
Con i commenti.
```
senza i segni `<<<<<<<`, `=======` e `>>>>>>>`. Poi `git add README.md` e `git commit` (Git propone già un messaggio per l'unione).
::: fine

::: esercizio messaggi | Messaggi di commit
Riscrivi in modo utile: «fix», «modifiche», «aggiornato app.py».
::: soluzione
Dipende da cosa è cambiato, ma per esempio: «Corregge il reindirizzamento dopo il login», «Aggiunge il filtro per stato all'elenco dei ticket», «Sposta la validazione dei ticket in una funzione comune». Il messaggio deve far capire la modifica senza aprire i file.
::: fine

::: esercizio revisione | Scrivi il commento
In una PR trovi `db.execute(f"SELECT * FROM ticket WHERE titolo LIKE '%{testo}%'")`. Scrivi il commento di revisione.
::: soluzione
Per esempio: «Qui `testo` arriva dalla ricerca dell'utente e viene inserito nella query: c'è il rischio di iniezione SQL (A05). Proposta: `db.execute("SELECT * FROM ticket WHERE titolo LIKE ?", (f"%{testo}%",))`, così il valore resta un parametro. Ti va di aggiungere anche un ticket di prova con un apice nel titolo?» Concreto, motivato, con una proposta.
::: fine

## Esercizi autonomi

::: esercizio flusso | Due funzioni in parallelo
Stai lavorando ai commenti in un ramo quando arriva una segnalazione urgente sul login. Come procedi con Git?
::: soluzione
Fai un commit (anche provvisorio) del lavoro sui commenti nel suo ramo, poi `git switch main`, `git pull`, `git switch -c correzione/login`, correggi, commit, push e PR. Dopo l'unione della correzione, torna a `funzione/commenti` e porta dentro le novità di `main` con `git merge main`, risolvendo eventuali conflitti. I due lavori non si mescolano mai.
::: fine

::: esercizio proteggi | Proteggere main
Perché proteggere `main` anche in un progetto in cui lavori da solo?
::: soluzione
Perché ti costringe a lavorare per pull request: ogni modifica ha una descrizione, puoi rileggerla nella vista delle differenze prima di unirla, e la storia del progetto diventa leggibile per chi la guarda (per esempio chi valuta il tuo portfolio). E se un giorno aggiungi prove automatiche, partiranno a ogni PR.
::: fine

## Laboratorio

Obiettivo: una funzione del mini helpdesk sviluppata con ramo, pull request e unione, più un conflitto risolto. Tempo: 50 minuti.

1. Nel repository del P13, crea il ramo `funzione/commenti` e realizza l'esercizio autonomo «La tabella dei commenti» della Lezione 64, con un modulo nel dettaglio per aggiungere un commento. Due o tre commit piccoli.
2. Pubblica il ramo e apri la pull request con la descrizione in tre parti.
3. Rileggi la PR nella scheda *Files changed* come se fosse di un altro e lascia almeno un commento a te stesso; poi correggi con un nuovo commit.
4. **Conflitto voluto**: prima di unire, su `main` (direttamente su GitHub, modificando il README dal browser) cambia la prima riga del README; nel ramo cambia la stessa riga in modo diverso. In locale, nel ramo, esegui `git pull origin main` e risolvi il conflitto.
5. Unisci la PR, aggiorna `main` in locale e cancella il ramo.
6. `git log --oneline --graph --all`: riconosci il ramo e l'unione?
7. Facoltativo: nelle impostazioni del repository proteggi `main` richiedendo una pull request.

::: esercizio lab-git | Le domande del laboratorio
Rispondi: perché al punto 4 il conflitto è comparso proprio nella prima riga del README? Cosa mostra il grafico del punto 6?
::: soluzione
Perché è l'unica riga cambiata in modo diverso in entrambi i rami: Git unisce da solo le modifiche a righe diverse, ma su righe uguali chiede a te. Il grafico mostra `main` e il ramo che si separano, i commit del ramo, il commit di unione in cui le due linee si ricongiungono: la storia del progetto, leggibile da chiunque.
::: fine

## Verifica finale

::: quiz l66

## Collegamenti

- Argomento: [Git nei progetti](#/topic/E13). Progetto: [P13 · Applicazione web con database](#/project/P13).
- Prima: [Git e GitHub](#/lesson/l29), [CV e portfolio](#/lesson/l36), [autenticazione nelle applicazioni](#/lesson/l65).
- Dopo: [programmazione orientata agli oggetti](#/lesson/l67).
