# Accademia Informatica · da principiante a professionista

La tua piattaforma di studio personale da dicembre 2026 al diploma di giugno 2029, e oltre.
È una web app installabile (PWA): funziona su Android e su Windows, anche senza internet, e salva i progressi sul dispositivo.

---

## Cosa contiene la versione 1.0

- **Home**: la prossima attività, il programma del weekend, i ripassi del giorno, il tempo di studio.
- **Calendario**: 135 weekend dal 5 dicembre 2026 al 30 giugno 2029. Di questi, 116 sono di studio e 19 di recupero. I primi 12 weekend sono dettagliati attività per attività. Quello che salti scivola avanti da solo, e puoi segnare un weekend come riposo o spostare una singola attività.
- **Roadmap**: 219 argomenti in 12 categorie (dalla A alla L), divisi in 7 fasi. Ogni argomento ha livello da 0 a 4, prerequisiti, tempo ideale e minimo, obiettivo, verifica e risorse. C'è anche il bilancio delle ore fase per fase.
- **79 lezioni complete**, che coprono le Fasi 1, 2, 3 e 4 (fino a settembre 2028): metodo di studio, laboratorio con VM e Ubuntu, Linux (terminale, file, permessi, processi, SSH), reti (OSI, IP e subnetting, DHCP e DNS, TCP/UDP/HTTP, switch e router, Wireshark), Windows (amministrazione, installazione, driver, permessi NTFS e condivisioni), hardware (CPU, memoria, dischi, scheda madre, UEFI, alimentatore, assemblaggio e diagnostica), Python (dalle basi a funzioni, strutture dati, file ed errori, con una palestra di esercizi), database e SQL, PowerShell, Git e GitHub, Windows Server, Active Directory, Microsoft 365 ed Entra ID, helpdesk, assistenza remota e backup, triade CIA e phishing, e la carriera: ruoli d'ingresso, CV, portfolio, ricerca del lavoro e colloqui. Con la Fase 3: minacce e malware, registro di Windows, systemd e log, rete su Linux, Ubuntu Server (SSH, ufw, aggiornamenti, backup), script Bash, Python per l'automazione, HTML e CSS, hash, crittografia e TLS, autenticazione, MFA e password, VLAN e OSPF, firewall e segmentazione, Wi-Fi e VPN (WireGuard), Docker, reti aziendali, cloud e amministrazione remota. Con la Fase 4 (sicurezza): laboratori autorizzati e TryHackMe, Nmap e Wireshark, attacchi alla rete locale e contromisure, analisi dei log, hardening, Burp Suite e OWASP Top 10:2025. Con la Fase 4 (sviluppo web): JavaScript, frontend e backend, JSON, pagine responsive, Flask, API REST e debugging, SQLite e PostgreSQL, autenticazione, Git con branch e pull request, tutto applicato al mini helpdesk del progetto P13. Poi programmazione a oggetti, C e C++, elettronica digitale e microcontrollori, Arduino, sensori, attuatori e PWM, ESP32 in rete (progetto P14), GPU, raffreddamento e compatibilità dei componenti; infine la matematica che serve, machine learning e modelli linguistici, prompt engineering, API web e dei modelli AI da Python (progetto P15) e la scelta motivata della specializzazione.
- **Esercizi e verifiche**: 83 verifiche con 659 domande in tutto. Ognuna si può fare in modalità allenamento, senza aiuti o a tempo. Ci sono anche esercizi con suggerimenti progressivi, e la soluzione si apre solo dopo un tentativo.
- **Ripasso** a ripetizione dilazionata: 567 schede, più quelle che crei tu.
- **Appunti e dubbi**, **Segnalibri** (lezioni intere o singole sezioni), **Ricerca** in tutto il contenuto.
- **Progetti e portfolio**: 23 progetti guidati, più i tuoi, con immagini e link.
- **Glossario** italiano e inglese (111 termini), **Risorse** esterne verificate (49), **Statistiche** che distinguono lezioni completate e argomenti davvero padroneggiati.
- Tema scuro antracite e tema chiaro, dimensione del testo regolabile.

Gli argomenti che non hanno ancora una lezione interna mostrano obiettivo, prerequisiti, tempi, risorse verificate e un metodo per studiarli subito («Come studiarlo adesso»). Le lezioni successive si aggiungono con lo stesso formato: vedi più sotto.

---

## Pubblicarla gratis con GitHub Pages (consigliato)

Per installare l'app sul telefono serve un indirizzo `https://`. GitHub Pages lo dà gratis. Fai tutto dal PC:

1. Crea un account su [github.com](https://github.com).
2. In alto a destra premi **+** → **New repository**. Nome: `accademia`, visibilità **Public**, poi **Create repository**.
3. Nella pagina del repository vuoto clicca **uploading an existing file**. Trascina nella pagina **il contenuto** della cartella `accademia`, non la cartella stessa: `index.html`, `manifest.json`, `service-worker.js`, `.nojekyll`, `README.md` e le cartelle `assets`, `css`, `data`, `js`, `lessons`, `tools`. Poi premi **Commit changes**.
4. Controlla che nell'elenco dei file ci sia **`.nojekyll`**: serve perché GitHub pubblichi le lezioni `.md` così come sono. Se manca, crealo così: **Add file** → **Create new file**, nome `.nojekyll`, contenuto vuoto, **Commit changes**.
5. Vai in **Settings** → **Pages**. In *Build and deployment* scegli *Source*: **Deploy from a branch**, *Branch*: **main**, cartella **/ (root)**, poi **Save**.
6. Dopo uno o due minuti l'app è online su `https://TUONOME.github.io/accademia/`. L'indirizzo esatto compare in cima alla pagina Pages.

**Privacy.** Con l'account gratuito GitHub Pages funziona con repository pubblici: chiunque può vedere il codice e le lezioni. I tuoi dati (progressi, appunti, progetti, risultati) restano invece nel browser del dispositivo e non vengono mai caricati su GitHub.

## Pubblicarla solo dal telefono (Cloudflare)

Se non hai il PC a portata di mano, puoi usare Cloudflare Drop:

1. Scarica `Accademia-da-pubblicare.zip`: contiene solo i file dell'app, con `index.html` nella radice dell'archivio. Non estrarlo.
2. In Chrome apri `cloudflare.com/drop` e scegli lo zip.
3. Cloudflare pubblica subito un'anteprima che resta online per un'ora. Per tenerla premi **Claim** e crea un account gratuito (serve confermare l'email).
4. Apri l'indirizzo che ti dà Cloudflare e installa l'app come spiegato sotto.

Per pubblicare una versione nuova, carica lo zip aggiornato nello stesso progetto dalla dashboard di Cloudflare.

**Un indirizzo solo.** I dati sono legati all'indirizzo da cui apri l'app. Scegli GitHub Pages o Cloudflare e resta lì. Se un giorno cambi, sposta i dati con Esporta e Importa backup.

## Provarla sul PC senza pubblicarla

Il doppio clic su `index.html` non basta: l'app va aperta da un indirizzo web. Con Python installato:

```
cd accademia
python -m http.server 8000
```

Poi apri `http://localhost:8000` nel browser. Ferma il server con Ctrl+C.

---

## Installarla

**Android (Chrome).** Apri l'indirizzo di GitHub Pages, tocca il menu ⋮ e scegli **Installa app** (su alcuni telefoni **Aggiungi a schermata Home**). L'Accademia si apre a schermo intero dalla sua icona.

**Windows (Edge o Chrome).** Apri lo stesso indirizzo e clicca l'icona di installazione a destra nella barra degli indirizzi. In Edge c'è anche la strada dal menu: ⋯ → **App** → **Installa questo sito come app**. L'app compare nel menu Start e si può fissare sulla barra delle applicazioni.

**Offline.** La prima apertura deve avvenire con internet: l'app scarica lezioni e dati. Da quel momento funziona anche senza rete. I link alle risorse esterne invece richiedono internet.

**Aggiornamenti.** Quando carichi file nuovi su GitHub, l'app scarica la versione nuova in sottofondo e mostra il messaggio «È disponibile una nuova versione dell'Accademia». Premi **Aggiorna**: i tuoi dati restano dove sono.

---

## I tuoi dati e il backup

- I dati stanno **solo nel browser del dispositivo** su cui studi: IndexedDB per i contenuti, localStorage solo per le impostazioni semplici.
- **Non esiste una sincronizzazione automatica** tra telefono e PC: sono due archivi separati. Per passare da uno all'altro usi il backup.
- **Esportare**: **Impostazioni e backup** → **Esporta backup completo (.json)**. Fallo ogni domenica e salva il file su Google Drive, OneDrive o una chiavetta. Il backup comprende anche le immagini dei progetti.
- **Importare**: **Importa un backup**, poi scegli tra due modi. **Sostituisci** cancella i dati attuali e usa quelli del backup: serve quando passi a un nuovo dispositivo, e prima di procedere l'app chiede conferma. **Unisci** aggiunge e aggiorna senza cancellare.
- **Appunti in Markdown**: **Esporta appunti (.md)** produce un file leggibile con qualsiasi editor.
- **Protezione dei dati**: in Impostazioni puoi chiedere al browser di non cancellare i dati in automatico. Su Android viene concessa più facilmente se l'app è installata.
- Attenzione: se cancelli i dati di navigazione del sito o disinstalli l'app, i dati di quel dispositivo si perdono. Prima fai un backup.

---

## Struttura delle cartelle

```
accademia/
├── index.html            guscio dell'app
├── manifest.json         installazione: nome, icone, colori
├── service-worker.js     funzionamento offline (generato da tools/build.py)
├── .nojekyll             fa servire i file così come sono su GitHub Pages
├── css/app.css           grafica, tema scuro e chiaro, versione mobile
├── js/
│   ├── app.js            avvio, menu, navigazione, aggiornamenti
│   ├── db.js             salvataggio con IndexedDB
│   ├── settings.js       impostazioni (localStorage)
│   ├── content.js        caricamento dei contenuti
│   ├── markdown.js       lettore delle lezioni
│   ├── progress.js       stato di lezioni e argomenti, cronometro
│   ├── srs.js            ripetizione dilazionata
│   ├── schedule.js       calcolo del calendario
│   ├── backup.js         esportazione e importazione
│   ├── ui.js             componenti grafici e funzioni comuni
│   ├── components/       verifiche, attività del calendario
│   └── views/            una pagina per file (home, roadmap, lezione…)
├── lessons/              lezioni in Markdown, una cartella per area
├── data/                 contenuti generati in JSON (non modificarli a mano)
├── assets/icons/         icone dell'app
└── tools/                strumenti per chi modifica i contenuti
    ├── build.py          genera data/ e service-worker.js e controlla tutto
    ├── sw-template.js    modello del service worker
    ├── make_icons.py     genera le icone (richiede Pillow)
    └── src/              curriculum, calendario, verifiche, schede, glossario, risorse, progetti
```

---

## Modificare o aggiungere contenuti

Serve Python 3.10 o superiore. Dopo ogni modifica esegui dalla cartella `accademia`:

```
python tools/build.py
```

Lo script rigenera i JSON, l'indice di ricerca e il service worker, e controlla tutto prima di scrivere. Controlla che i link interni puntino a pagine e sezioni esistenti, che i prerequisiti stiano in fasi precedenti e nell'ordine giusto, che ogni lezione abbia almeno 600 parole e la sua verifica, e che ogni fase resti sotto il 92% delle ore disponibili. Se trova un errore non scrive niente e dice dove sta il problema. Poi carica su GitHub i file cambiati.

**Aggiungere una lezione.** Crea `lessons/<area>/lNN-nome.md` con questa intestazione:

```
---
id: l12
order: 12
title: Titolo della lezione
category: C
topics: C23
level: 1
minutes: 150
objectives: Primo obiettivo | Secondo obiettivo
---
```

Segui la struttura delle altre lezioni: introduzione, Perché ti serve, Spiegazione da zero, Concetti fondamentali, Esempi pratici, Nella vita reale, Schema riassuntivo, Esercizi guidati, Esercizi autonomi, Laboratorio, Verifica finale, Collegamenti. I blocchi speciali si scrivono così:

```
::: attenzione Titolo facoltativo
Testo (tipi: nota, consiglio, attenzione, vitareale, importante)
::: fine

::: esercizio id-unico | Titolo
Testo dell'esercizio
::: suggerimento
Primo aiuto
::: suggerimento
Secondo aiuto
::: soluzione
Soluzione spiegata
::: fine

::: quiz l12
```

La verifica della lezione va in `tools/src/quizzes.py` e le schede di ripasso in `tools/src/flashcards.py`. Argomenti, fasi e ordine di studio stanno in `tools/src/curriculum.py`, mentre i weekend dettagliati stanno in `tools/src/schedule_src.py`. I blocchi di codice vanno scritti senza rientro e fuori dagli elenchi numerati.

---

## Limiti onesti della versione 1

- Le 79 lezioni complete coprono le Fasi 1, 2, 3 e 4. Per la Fase 5 (la specializzazione) gli argomenti hanno già obiettivo, tempi, verifica e risorse verificate, e le lezioni interne arriveranno in blocchi successivi.
- I tempi sono stime: se un argomento ti richiede più tempo, il calendario si adatta e lo vedi nel ritardo sul piano.
- Fino a giugno 2029 hai circa 609 ore, comprese verifiche e ripassi. Bastano per fondamenta solide e una buona specializzazione, ma non per diventare esperto in tutte e nove le aree. I livelli avanzati delle aree che non scegli sono nella fase «Dopo il diploma».
- L'app non promette stipendi né assunzioni. Le lezioni di carriera insegnano a leggere il mercato con fonti e date di riferimento.

## Regola di sicurezza

Tutti gli esercizi di attacco si svolgono **solo** su macchine tue, su laboratori didattici o su sistemi per cui hai un'autorizzazione esplicita e scritta. In Italia l'accesso abusivo a un sistema informatico è un reato (art. 615-ter del codice penale), anche se lo fai «solo per provare». Nei progetti pubblicati non devono mai comparire password, chiavi o dati di clienti.
