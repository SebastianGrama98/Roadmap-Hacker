---
id: l53
order: 53
title: Laboratori di cybersecurity: imparare a difendere giocando in regola
category: F
topics: F24
level: 1
minutes: 360
objectives: Conoscere i limiti legali ed etici della pratica di sicurezza | Scegliere piattaforme e laboratori autorizzati | Usare TryHackMe in modo efficace, con un piano | Prendere appunti tecnici che servono davvero | Riconoscere il proprio interesse tra difesa e attacco | Trasformare la pratica in prove per il portfolio
---

Inizia la Fase 4, quella dell'**esplorazione**: per sette mesi provi quattro strade (sicurezza, sviluppo web, elettronica ed embedded, intelligenza artificiale) per capire quale ti appassiona di più e su quale costruire la Fase 5. Si comincia dalla sicurezza, e prima di toccare qualsiasi strumento si fissa la regola che vale per tutto il resto del percorso: **si pratica solo dove si è autorizzati**.

## Perché ti serve

La sicurezza si impara facendo, ma farlo nel posto sbagliato è un reato, oltre che un danno per qualcuno. Le piattaforme di laboratorio risolvono il problema: ambienti costruiti apposta, legali, con esercizi guidati dal più semplice al più complesso. Usate con metodo, mettono insieme tutto quello che hai studiato finora (reti, Linux, Windows, web) e ti fanno capire se ti attira di più il lavoro di **difesa** (analista in un SOC, sistemista attento alla sicurezza) o quello di **verifica offensiva** (penetration tester).

## Spiegazione da zero

### La regola d'oro

Esegui scansioni, tentativi di accesso o qualsiasi tecnica di attacco **solo** su:

- macchine tue (le tue VM, il tuo server di laboratorio);
- laboratori costruiti per questo (TryHackMe, le applicazioni vulnerabili apposta che installi tu);
- sistemi per cui hai un'**autorizzazione esplicita e scritta** del proprietario, con perimetro e date.

Non contano «volevo solo vedere», «era aperto», «è il Wi-Fi del bar», «è il server della mia azienda e sono un dipendente». In Italia l'accesso abusivo a un sistema informatico è un reato previsto dall'articolo 615-ter del Codice penale, e anche una semplice scansione non autorizzata può creare problemi seri al lavoro. Un professionista della sicurezza si riconosce prima di tutto da questo: sa dove fermarsi.

### Difesa e attacco

| Lato | Cosa fa | Ruoli tipici |
| --- | --- | --- |
| **Difesa** (*blue team*) | monitora, rileva, risponde agli incidenti, rafforza i sistemi | analista SOC, addetto alla risposta agli incidenti, sistemista orientato alla sicurezza |
| **Attacco autorizzato** (*red team*, penetration test) | cerca le vulnerabilità prima dei criminali, con permesso e regole | penetration tester |

Per chi parte da helpdesk e sistemi, la difesa è di solito la porta d'ingresso più realistica. Ma capire come attacca un criminale serve a entrambi.

## Concetti fondamentali

### Le piattaforme di laboratorio

**TryHackMe** organizza il materiale in *stanze* (lezioni con esercizi pratici) e *percorsi* (sequenze di stanze). Le macchine da attaccare girano sui server della piattaforma, e c'è una macchina d'attacco utilizzabile dal browser (*AttackBox*): non devi installare nulla e non tocchi sistemi di nessuno. Molte stanze sono gratuite; altre richiedono l'abbonamento. Per partire, i percorsi indicati sono **Pre Security** (le basi: reti, web, Linux, Windows) e **Cyber Security 101** (i primi strumenti, sia di attacco sia di difesa). I contenuti cambiano nel tempo: controlla sul sito cosa include oggi ogni percorso.

Altre risorse autorizzate che incontrerai:

- **OverTheWire** (Bandit, che conosci dalla Lezione 15);
- la **Web Security Academy** di PortSwigger, gratuita, per la sicurezza web (Lezione 58);
- applicazioni **vulnerabili apposta** da installare nel tuo laboratorio, come OWASP Juice Shop.

### Il metodo per non «collezionare stanze»

Il rischio di queste piattaforme è completarle a ritmo, copiando le risposte, senza imparare nulla. Il metodo:

1. **leggi** la teoria della stanza e fai le domande senza cercare le soluzioni online;
2. quando ti blocchi, usa i suggerimenti della stanza, poi la documentazione dello strumento; solo come ultima risorsa una soluzione scritta da altri, e in quel caso **rifai** il passaggio da solo il giorno dopo;
3. per ogni stanza scrivi una **scheda di appunti**;
4. ogni tanto **ripeti** una stanza dopo qualche settimana, senza appunti.

### Gli appunti tecnici

Una buona scheda per ogni stanza o esercizio contiene:

| Sezione | Contenuto |
| --- | --- |
| Obiettivo | cosa dovevi ottenere |
| Comandi | i comandi usati, con le opzioni spiegate a parole tue |
| Cosa ho osservato | output importanti, cosa significano |
| Dove mi sono bloccato | e come ne sono uscito |
| Difesa | come si sarebbe potuto evitare o rilevare l'attacco |

L'ultima riga è la più importante, anche se ti interessa l'attacco: chi assume vuole persone che sanno tradurre una tecnica in una **contromisura**.

### Pubblicare in modo corretto

Molte piattaforme chiedono di **non pubblicare** le soluzioni delle sfide attive, e vanno rispettate. Nel portfolio metti invece: l'elenco dei percorsi completati, i tuoi appunti rielaborati sui **concetti** (per esempio «come rilevare una scansione nei log»), i laboratori che hai costruito tu. Mai materiale che serva solo a copiare risposte.

## Esempi pratici

Una scheda di appunti ben fatta, su un esercizio di scansione nel tuo laboratorio:

```text
OBIETTIVO   Trovare i servizi aperti su srv-lab (192.168.60.10), VM mia.
COMANDI     nmap -sV 192.168.60.10   -> -sV = riconosce i servizi e le versioni
OSSERVATO   22/tcp ssh OpenSSH; 80/tcp http nginx; 443/tcp https nginx
BLOCCO      All'inizio nessun risultato: la VM di scansione era su un'altra rete.
            Risolto aggiungendo una scheda di rete su LabServer.
DIFESA      Solo le porte necessarie aperte (ufw). La scansione si vede nei log
            con 'ufw logging on': molte porte diverse dallo stesso IP in pochi secondi.
```

## Nella vita reale

::: vitareale
Uno studente appassionato di sicurezza prova uno scanner sulla rete della scuola, «solo per vedere quali PC ci sono». Il sistema di monitoraggio dell'istituto lo rileva, il tecnico lo segnala alla presidenza e lo studente rischia un provvedimento disciplinare serio. Un suo compagno, con la stessa passione, documenta per un anno il suo percorso su laboratori autorizzati e il server di prova che si è costruito in VM: al colloquio per uno stage in un'azienda di sicurezza porta i suoi appunti e un laboratorio spiegato bene, e viene preso. Stessa curiosità, scelte diverse.
:::

## Schema riassuntivo

- Pratica offensiva solo su sistemi tuoi, laboratori dedicati o con autorizzazione scritta. In Italia: art. 615-ter c.p.
- Difesa (SOC, risposta agli incidenti, hardening) e attacco autorizzato (penetration test).
- TryHackMe: stanze, percorsi, AttackBox nel browser; percorsi di partenza Pre Security e Cyber Security 101.
- Altre risorse: OverTheWire, Web Security Academy di PortSwigger, OWASP Juice Shop nel tuo laboratorio.
- Metodo: niente copia, suggerimenti prima delle soluzioni, una scheda per stanza, ripetizione.
- Scheda: obiettivo, comandi, osservazioni, blocchi, **difesa**.
- Rispetta le regole di pubblicazione delle piattaforme; nel portfolio concetti e laboratori tuoi.

## Esercizi guidati

::: esercizio autorizzato | Si può o non si può?
Quali di queste attività sono legittime? (a) Scansionare la tua VM `srv-lab`. (b) Scansionare la rete dell'azienda dove lavori «per aiutare l'IT», senza chiedere. (c) Attaccare la macchina di una stanza TryHackMe dalla AttackBox. (d) Provare password sul router Wi-Fi del vicino che non usa più la rete.
::: soluzione
(a) e (c) sì: sistemi tuoi o laboratori costruiti per questo. (b) No: senza un'autorizzazione esplicita del responsabile, anche con buone intenzioni è vietato e può costarti il lavoro. (d) No, è un accesso abusivo, qualunque sia lo stato della rete.
::: fine

::: esercizio scheda | Completa la scheda
Hai trovato, in una stanza, che un servizio FTP accetta l'accesso anonimo e contiene un file con delle note. Scrivi la riga «Difesa» della scheda.
::: soluzione
Disattivare l'accesso anonimo se non serve; se serve, limitarlo a una cartella di sola lettura senza file sensibili; preferire protocolli cifrati (SFTP) all'FTP; esporre il servizio solo alle reti che ne hanno bisogno; controllare periodicamente con una scansione autorizzata quali servizi sono raggiungibili.
::: fine

::: esercizio ruolo | Quale lato?
Leggi le descrizioni: (a) «Monitori gli allarmi della piattaforma di sicurezza, analizzi gli eventi e segnali gli incidenti»; (b) «Esegui test autorizzati sulle applicazioni dei clienti e scrivi report con le vulnerabilità trovate». A quale lato appartengono?
::: soluzione
(a) Difesa: analista SOC. (b) Attacco autorizzato: penetration tester. Entrambi richiedono basi solide di reti e sistemi, e capacità di scrivere in modo chiaro.
::: fine

## Esercizi autonomi

::: esercizio piano | Il tuo piano di stanze
Organizza le 6 ore di questa lezione in quattro sessioni del weekend: cosa fai in ciascuna?
::: soluzione
Un esempio: sessione 1 (90 minuti) iscrizione, regole, prime stanze del percorso Pre Security sugli argomenti che conosci già (reti, web), per prendere confidenza; sessione 2 (90 minuti) stanze su Linux e Windows; sessione 3 (90 minuti) prime stanze di Cyber Security 101; sessione 4 (90 minuti) ripetizione senza appunti di una stanza già fatta e riscrittura delle schede. Il ritmo giusto è quello in cui riesci a scrivere la scheda di ogni stanza.
::: fine

::: esercizio interesse | Difesa o attacco?
Dopo le prime stanze, rispondi per iscritto: quali esercizi ti sono piaciuti di più? Ti ha dato più soddisfazione trovare una debolezza o capire come rilevarla? Cosa ti ha annoiato?
::: soluzione
Non c'è una risposta giusta: è materiale per la Lezione 78, in cui sceglierai la specializzazione. Conserva queste risposte negli Appunti con la data: tra qualche mese, confrontarle con quello che penserai allora ti dirà molto.
::: fine

## Laboratorio

Obiettivo: partire su TryHackMe con metodo e preparare il quaderno di sicurezza. Tempo: 300 minuti in quattro sessioni.

**Sessione 1 — preparazione (60 minuti).**

1. Crea un account gratuito su TryHackMe (tryhackme.com) con un indirizzo e una password generata dal password manager (Lezione 47), e attiva la MFA se la piattaforma la offre.
2. Leggi le regole d'uso della piattaforma, in particolare cosa si può pubblicare.
3. Crea nel repository Git una cartella `quaderno-sicurezza` con un file `modello-scheda.md` (le cinque sezioni dei concetti fondamentali) e un `README.md` con la regola d'oro scritta in cima.

**Sessione 2 — Pre Security (90 minuti).** Apri il percorso Pre Security e completa le stanze sugli argomenti che conosci meglio. Per ogni stanza, una scheda.

**Sessione 3 — Cyber Security 101 (90 minuti).** Inizia il percorso Cyber Security 101 dalle prime stanze. Anche qui: una scheda per stanza, con la riga «Difesa» sempre compilata.

**Sessione 4 — ripasso e bilancio (60 minuti).**

4. Ripeti senza appunti una stanza della sessione 2.
5. Rileggi le schede e riscrivi le parti che oggi capisci meglio.
6. Rispondi all'esercizio autonomo «Difesa o attacco?» e salvalo negli **Appunti** dell'app.

::: esercizio lab-thm | Le domande del laboratorio
Rispondi: quante stanze hai completato e quante schede hai scritto? Se i due numeri non coincidono, cosa cambi nella prossima sessione?
::: soluzione
Il numero che conta è quello delle schede: una stanza senza scheda è quasi sempre una stanza dimenticata in un mese. Se sono meno delle stanze, rallenta: meglio due stanze capite e annotate che sei completate di corsa.
::: fine

## Verifica finale

::: quiz l53

## Collegamenti

- Argomento: [Laboratori introduttivi di cybersecurity](#/topic/F24). Progetto: [P12 · Laboratorio di cybersecurity](#/project/P12).
- Prima: [CIA e phishing](#/lesson/l20), [minacce e malware](#/lesson/l39), [Bandit](#/lesson/l15).
- Dopo: [Nmap e Wireshark per la sicurezza](#/lesson/l54).
