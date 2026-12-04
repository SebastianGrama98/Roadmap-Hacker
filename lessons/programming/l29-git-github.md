---
id: l29
order: 29
title: Git e GitHub: versionare e pubblicare i tuoi progetti
category: D
topics: D14
level: 1
minutes: 150
objectives: Spiegare a cosa servono Git e GitHub e in cosa sono diversi | Creare un repository e registrare le modifiche con i commit | Leggere lo stato, le differenze e la cronologia | Lavorare su un ramo e unirlo | Collegarti a GitHub con una chiave SSH e pubblicare | Scrivere un README e un .gitignore | Non pubblicare mai password e dati riservati
---

I tuoi programmi crescono: il calcolatore ha già tre versioni, l'inventario due. Come tieni traccia delle modifiche? Come torni indietro se rompi qualcosa? E come li mostri a chi ti deve assumere? La risposta, in tutto il mondo dell'informatica, è **Git**, e il posto dove si pubblica è **GitHub**. Lo conosci già: è dove vive la tua Accademia.

## Perché ti serve

Git è uno standard: lo usano sviluppatori, sistemisti (per script e configurazioni) e team di sicurezza. Un profilo GitHub con progetti ordinati è il tuo **portfolio**: per un candidato senza esperienza IT, è la prova concreta di ciò che sai fare. Molti selezionatori lo guardano prima del colloquio.

## Spiegazione da zero

**Git** è un programma che registra la storia di una cartella di progetto. Ogni volta che sei soddisfatto di una modifica, fai un **commit**: una fotografia dei file, con un messaggio che spiega cosa hai cambiato. Puoi rivedere ogni fotografia, confrontarle, tornare indietro.

**GitHub** è un servizio online che ospita i repository Git: una copia del progetto su Internet, da cui altri possono vederlo, scaricarlo e (se lo permetti) contribuire. Git funziona anche senza GitHub; GitHub senza Git no.

## Concetti fondamentali

### Le tre zone

Un file in un progetto Git passa per tre zone:

1. la **cartella di lavoro**: i file come li vedi e li modifichi;
2. l'**area di preparazione** (*staging*): le modifiche che hai scelto di includere nel prossimo commit, con `git add`;
3. il **repository**: la storia dei commit, con `git commit`.

L'area di preparazione ti permette di fare commit piccoli e ordinati: se hai modificato tre file per due motivi diversi, fai due commit separati.

### I comandi di base

| Comando | Cosa fa |
| --- | --- |
| `git init -b main` | trasforma la cartella corrente in un repository, con il ramo principale chiamato `main` |
| `git status` | cosa è cambiato, cosa è pronto per il commit |
| `git add file` / `git add .` | prepara un file / tutte le modifiche |
| `git commit -m "messaggio"` | registra un commit |
| `git log --oneline` | la cronologia, un commit per riga |
| `git diff` | le differenze non ancora preparate |
| `git restore file` | annulla le modifiche non salvate di un file |

`git status` è il comando da usare più spesso: ti dice sempre dove sei e cosa fare dopo.

### Messaggi di commit utili

Un buon messaggio dice **cosa** cambia e, se serve, **perché**, all'imperativo e in poche parole: «Aggiungi la validazione dell'IP», «Correggi la maschera per /0». Messaggi come «modifiche» o «aaa» rendono inutile la cronologia.

### I rami

Un **ramo** (*branch*) è una linea di sviluppo separata: puoi provare una nuova funzione senza toccare la versione che funziona. Quando è pronta, la **unisci** (*merge*) al ramo principale.

```bash
git switch -c esporta-csv
# ... modifiche e commit ...
git switch main
git merge esporta-csv
```

`git switch -c` crea un ramo e ci passa; `git switch main` torna al principale; `git merge` porta lì le modifiche del ramo.

### Collegarsi a GitHub

Per pubblicare su GitHub serve un'identità. Il modo più comodo e sicuro è una **chiave SSH**, come nella Lezione 15: la chiave pubblica va nel tuo profilo GitHub (*Settings* → *SSH and GPG keys* → *New SSH key*), la privata resta nella VM.

| Comando | Cosa fa |
| --- | --- |
| `git remote add origin git@github.com:UTENTE/progetto.git` | collega il repository locale a quello su GitHub |
| `git push -u origin main` | invia i commit (la prima volta, con `-u`, ricorda il collegamento) |
| `git push` | le volte successive |
| `git pull` | scarica e integra le modifiche fatte altrove |
| `git clone indirizzo` | scarica un repository esistente |

### README e .gitignore

Il **README.md** è la prima cosa che si vede aprendo un progetto su GitHub. Per un progetto da portfolio: cosa fa, perché l'hai fatto, come si usa (con un esempio), cosa hai imparato, eventuali schermate. È scritto in **Markdown**, lo stesso formato delle lezioni di questa app.

Il file **.gitignore** elenca ciò che Git deve ignorare: file generati (`__pycache__/`), file personali dell'editor (`.vscode/`), dati e registri (`*.log`).

::: attenzione Mai segreti nei repository
Password, chiavi private, token e dati di clienti non vanno **mai** in un repository, nemmeno privato. Se succede, cancellarli con un nuovo commit non basta: restano nella cronologia. Vanno considerati compromessi e **cambiati subito**. Nei progetti di esempio usa dati inventati e indirizzi privati o riservati alla documentazione.
:::

## Esempi pratici

Il ciclo di lavoro di tutti i giorni:

```bash
git status
git add calcolatore2.py
git commit -m "Dividi il calcolatore in funzioni con test"
git push
```

E per vedere la storia di un file con i dettagli delle modifiche:

```bash
git log --oneline -- inventario2.py
git show HEAD
```

`HEAD` è l'ultimo commit del ramo in cui ti trovi.

## Nella vita reale

::: vitareale
Un sistemista modifica lo script che crea gli account dei nuovi assunti e, il lunedì dopo, gli account escono con il nome sbagliato. Con Git guarda `git log`, trova il commit del venerdì con il messaggio «Cambia formato del nome utente», vede con `git show` esattamente quale riga è cambiata e la corregge in cinque minuti. Senza Git avrebbe confrontato a occhio due versioni di un file, ammesso di avere ancora quella vecchia.
:::

## Schema riassuntivo

- Git registra la storia di un progetto; GitHub la ospita online.
- Cartella di lavoro → `git add` → area di preparazione → `git commit` → repository.
- `git status` sempre; `git log --oneline`, `git diff`, `git restore`.
- Messaggi di commit brevi e chiari, all'imperativo.
- Rami: `git switch -c nome`, poi `git switch main` e `git merge nome`.
- GitHub con chiave SSH; `git remote add origin`, `git push -u origin main`, poi `git push`.
- README per spiegare, `.gitignore` per escludere; mai segreti nei commit.

## Esercizi guidati

::: esercizio zone | Dove si trova la modifica?
Hai modificato `a.py` e `b.py`, poi hai eseguito `git add a.py`. Cosa mostra `git status`? Cosa entra nel commit se ora esegui `git commit -m "..."`?
::: soluzione
`git status` mostra `a.py` tra le modifiche pronte per il commit e `b.py` tra quelle non preparate. Il commit contiene solo `a.py`; la modifica a `b.py` resta nella cartella di lavoro, pronta per un commit successivo.
::: fine

::: esercizio messaggi | Migliora i messaggi
Riscrivi questi messaggi di commit: «modifiche», «fix», «ho cambiato un po' di cose nel menu e nel salvataggio».
::: soluzione
«modifiche» e «fix» non dicono niente: per esempio «Aggiungi l'opzione Cerca al menu» e «Correggi l'errore con l'IP vuoto». Il terzo mescola due cambiamenti: meglio due commit, «Riordina le voci del menu» e «Salva l'inventario dopo ogni modifica».
::: fine

::: esercizio segreto | La password nel commit
Ti accorgi di aver pubblicato su GitHub uno script con dentro la password di un servizio di prova. Cosa fai?
::: soluzione
1. **Cambi subito la password** del servizio: va considerata compromessa, perché resta nella cronologia e potrebbe essere già stata letta da programmi automatici che cercano segreti nei repository pubblici. 2. Togli la password dal codice (leggila da un file escluso dal `.gitignore` o da una variabile d'ambiente) e fai un commit. 3. Se il caso è serio, ripulisci anche la cronologia seguendo la guida ufficiale di GitHub, sapendo che il passo 1 resta comunque obbligatorio.
::: fine

## Esercizi autonomi

::: esercizio ramo | Prova su un ramo
Nel tuo repository crea un ramo `prova`, modifica un messaggio del menu, fai un commit, torna su `main` e controlla che lì il messaggio sia quello vecchio. Poi unisci il ramo e verifica di nuovo.
::: soluzione
`git switch -c prova`, modifica, `git add .`, `git commit -m "Cambia il titolo del menu"`, `git switch main` (il file torna com'era), `git merge prova` (ora contiene la modifica). Con `git branch -d prova` cancelli il ramo ormai unito. `git log --oneline --graph` mostra la storia.
::: fine

::: esercizio readme | Il README del calcolatore
Scrivi il README del calcolatore di reti: titolo, una frase su cosa fa, come si avvia, un esempio di uso, cosa hai imparato.
::: soluzione
Esempio di struttura in Markdown: `# Calcolatore di reti` · «Programma da terminale che calcola host, prefisso e maschera di una rete IPv4.» · `## Come si usa` con `python3 calcolatore2.py` in un blocco di codice · `## Esempio` con un pezzo di output · `## Cosa ho imparato`: funzioni, validazione dell'input, test con assert, subnetting. Breve, concreto, senza promesse.
::: fine

## Laboratorio

Obiettivo: pubblicare su GitHub i tuoi programmi Python, con cronologia, README e chiave SSH. Tempo: 90 minuti, nella VM Ubuntu.

**Parte 1 — prepara Git (15 minuti).**

```bash
sudo apt install git
git config --global user.name "Il tuo nome"
git config --global user.email "la-tua-email"
```

Per non mostrare l'e-mail personale nei commit pubblici, GitHub ti offre un indirizzo «noreply»: lo trovi in *Settings* → *Emails* attivando l'opzione per mantenere privato l'indirizzo.

**Parte 2 — il repository locale (25 minuti).**

```bash
cd ~/lab/python
git init -b main
nano .gitignore
```

Nel `.gitignore` scrivi tre righe: `__pycache__/`, `.vscode/` e `*.log`. Poi crea un `README.md` breve (vedi l'esercizio autonomo) e fai il primo commit:

```bash
git status
git add .
git commit -m "Primi programmi Python: calcolatore e inventario"
git log --oneline
```

Fai poi una piccola modifica a un programma, guarda `git diff`, e fai un secondo commit con un messaggio chiaro.

**Parte 3 — la chiave per GitHub (20 minuti).**

```bash
ssh-keygen -t ed25519 -C "la-tua-email"
cat ~/.ssh/id_ed25519.pub
```

Se nella Lezione 15 avevi già creato una chiave nella VM, puoi usare quella. Copia la riga della chiave **pubblica** e incollala su GitHub in *Settings* → *SSH and GPG keys* → *New SSH key*. Poi verifica:

```bash
ssh -T git@github.com
```

Alla prima connessione conferma l'impronta del server (GitHub pubblica le impronte ufficiali nella sua documentazione). La risposta deve salutarti con il tuo nome utente.

**Parte 4 — pubblica (30 minuti).**

1. Su GitHub crea un repository **vuoto** chiamato `laboratorio-python` (senza README, che hai già).
2. Nella VM, sostituendo il tuo nome utente:

```bash
git remote add origin git@github.com:UTENTE/laboratorio-python.git
git push -u origin main
```

3. Apri il repository su GitHub: vedi file, README e cronologia.
4. Modifica qualcosa, fai commit e `git push`: la modifica compare online.

::: esercizio lab-git | Verifica finale del laboratorio
Controlla: su GitHub c'è il README? Il `.gitignore` ha escluso `__pycache__`? Ci sono almeno due commit con messaggi chiari? Nessun file contiene password o dati veri?
::: soluzione
Se tutte le risposte sono sì, hai il primo progetto pubblico del portfolio. Il file `inventario.csv` contiene solo dati di esempio inventati: va bene pubblicarlo come esempio, ma in un progetto vero i dati reali restano fuori dal repository (aggiungi `*.csv` al `.gitignore` e pubblica un file di esempio con un altro nome).
::: fine

## Verifica finale

::: quiz l29

## Collegamenti

- Argomento: [Git e GitHub](#/topic/D14).
- Prima: [SSH e chiavi](#/lesson/l15), [file e CSV](#/lesson/l28).
- Più avanti nella Fase 2: [Come creare un portfolio](#/topic/L05) e [Come usare GitHub professionalmente](#/topic/L06).
