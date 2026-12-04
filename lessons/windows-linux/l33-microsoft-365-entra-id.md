---
id: l33
order: 33
title: Microsoft 365 ed Entra ID: l'identità e il lavoro nel cloud
category: C
topics: C15
level: 2
minutes: 180
objectives: Descrivere i servizi di Microsoft 365 e i centri di amministrazione | Spiegare cos'è Entra ID e in cosa differisce da Active Directory | Capire l'identità ibrida e la sincronizzazione | Gestire il ciclo di vita di un utente: ingresso, licenze, uscita | Configurare e spiegare l'autenticazione a più fattori | Risolvere i ticket più comuni di posta e accesso
---

Oggi molte aziende, soprattutto piccole e medie, non hanno più un server di posta in ufficio: usano **Microsoft 365**, con posta, file e Teams nel cloud. E le identità degli utenti vivono in **Microsoft Entra ID**, il «fratello cloud» di Active Directory. In helpdesk passerai molto tempo qui.

## Perché ti serve

Nuovi utenti da attivare, licenze da assegnare, password e autenticazione a più fattori da reimpostare, caselle condivise, posta che non arriva: sono tra i ticket più frequenti negli uffici di oggi. E dal punto di vista della sicurezza, gli account Microsoft 365 sono tra i bersagli preferiti del phishing (Lezione 20): proteggerli bene è parte del lavoro.

## Spiegazione da zero

**Microsoft 365** è un abbonamento che comprende, a seconda del piano, le app di Office e una serie di servizi online:

| Servizio | A cosa serve |
| --- | --- |
| **Exchange Online** | posta, calendari, contatti |
| **OneDrive** | i file personali di ogni utente |
| **SharePoint Online** | i siti e i file condivisi dei team e dei reparti |
| **Teams** | chat, riunioni, file di gruppo |
| **App di Office** | Word, Excel, PowerPoint, Outlook, sul PC e nel browser |

L'insieme dei servizi di un'azienda si chiama **tenant**. Gli utenti del tenant e le loro credenziali stanno in **Microsoft Entra ID** (prima del 2023 si chiamava Azure Active Directory).

## Concetti fondamentali

### Entra ID e Active Directory

Hanno nomi simili ma sono progettati per mondi diversi:

| | Active Directory (Lezione 32) | Microsoft Entra ID |
| --- | --- | --- |
| Dove sta | controller di dominio in azienda | nel cloud di Microsoft |
| Pensato per | PC e server della rete aziendale | servizi web e cloud, accesso da ovunque |
| Organizzazione | OU e criteri di gruppo | gruppi, criteri di accesso condizionale, gestione dei dispositivi (Intune) |
| Accesso | Kerberos sulla rete interna | protocolli web, da qualsiasi rete |

Molte aziende hanno **entrambi**: è l'**identità ibrida**. Uno strumento di sincronizzazione di Microsoft (Microsoft Entra Connect) copia utenti e gruppi da AD a Entra ID, così ogni persona ha **una sola identità** e una sola password per la rete interna e per Microsoft 365. In questo caso gli utenti si creano e si modificano in AD, e le modifiche arrivano nel cloud dopo la sincronizzazione.

### I centri di amministrazione

| Centro | Indirizzo | Per cosa |
| --- | --- | --- |
| Interfaccia di amministrazione di Microsoft 365 | `admin.microsoft.com` | utenti, licenze, gruppi, stato dei servizi |
| Interfaccia di amministrazione di Microsoft Entra | `entra.microsoft.com` | identità, accessi, autenticazione, registri di accesso |
| Interfaccia di amministrazione di Exchange | raggiungibile da quella di Microsoft 365 | caselle, regole, tracciamento dei messaggi |

Come in AD, i permessi di amministrazione si danno con dei **ruoli**: chi fa helpdesk riceve di solito un ruolo limitato (per esempio per reimpostare password e gestire utenti), non quello di amministratore globale.

### Le licenze

Ogni utente che usa i servizi ha bisogno di una **licenza** del piano acquistato: senza licenza non ha casella di posta né app. I piani più diffusi nelle piccole aziende sono le linee *Business*; nelle grandi le linee *Enterprise*. Prezzi e contenuti cambiano: si controllano sul sito di Microsoft. Le **caselle condivise** (per esempio `amministrazione@` letta da più persone) di norma non richiedono una licenza propria entro certi limiti di dimensione.

### L'autenticazione a più fattori

La **MFA** (*Multi-Factor Authentication*) chiede, oltre alla password, una seconda prova: un'approvazione nell'app Microsoft Authenticator, un codice, una chiave di sicurezza. Così una password rubata con il phishing da sola non basta più. È la singola misura più efficace contro il furto degli account.

- I tenant nuovi hanno attive le **impostazioni predefinite per la sicurezza**, che richiedono la MFA a tutti.
- Le aziende più strutturate usano l'**accesso condizionale**: regole del tipo «da fuori dell'ufficio, MFA obbligatoria; dai paesi in cui non operiamo, accesso bloccato».
- Attenzione agli attacchi di **stanchezza da MFA**: il truffatore, che ha la password, invia decine di richieste sperando che l'utente prima o poi approvi. Regola per gli utenti: **mai approvare una richiesta che non hai avviato tu**, e segnalarla subito.

### Il ciclo di vita di un utente

**Ingresso**: creare l'utente (in AD se l'identità è ibrida, altrimenti nel centro di amministrazione), assegnare la licenza, aggiungerlo ai gruppi e ai team, fargli registrare la MFA al primo accesso.

**Uscita**, il giorno stesso: **bloccare l'accesso**, **revocare le sessioni** aperte (altrimenti telefoni e browser restano collegati), reimpostare la password, gestire la posta secondo la procedura (per esempio trasformare la casella in condivisa per il responsabile), recuperare i file importanti, togliere la licenza.

### I ticket più comuni

| Richiesta | Dove si risolve |
| --- | --- |
| Password dimenticata | reimpostazione nel centro di amministrazione, o da solo con il **reset self-service** se l'azienda l'ha attivato |
| Telefono nuovo, l'Authenticator non funziona | richiedere all'utente di **registrare di nuovo** i metodi di autenticazione, dopo averne verificato l'identità |
| «Non ricevo la posta di un cliente» | **tracciamento dei messaggi** in Exchange, cartella della posta indesiderata, regole della casella |
| Accesso alla casella di un collega | permessi delegati (*Accesso completo*, *Invia come*), su autorizzazione |
| Outlook non si collega | stato dei servizi nel centro di amministrazione, poi il profilo di Outlook sul PC |

## Esempi pratici

Dove guardare quando un utente dice «qualcuno è entrato nel mio account»: nel centro di amministrazione di Entra, i **registri di accesso** dell'utente mostrano data, applicazione, indirizzo IP, posizione approssimativa ed esito di ogni accesso. Un accesso riuscito da un paese mai visto, subito dopo un'e-mail sospetta, è un segnale da trattare come incidente: blocco dell'accesso, revoca delle sessioni, nuova password, controllo delle regole di inoltro create nella casella (un trucco tipico per spiare la posta), segnalazione.

## Nella vita reale

::: vitareale
Un'impiegata riceve sul telefono, alle 23, tre richieste di approvazione dell'Authenticator. Non ha fatto nessun accesso, e la terza volta, per farle smettere, sta quasi per toccare «Approva». Ricorda la formazione dell'IT e invece la segnala. Il tecnico verifica: la password era stata rubata con un falso avviso di casella piena. Reimposta la password, revoca le sessioni, controlla le regole della casella. Un clic di stanchezza avrebbe consegnato l'account.
:::

## Schema riassuntivo

- Microsoft 365: Exchange Online, OneDrive, SharePoint, Teams, app di Office; il tenant è l'insieme dei servizi dell'azienda.
- Entra ID = identità nel cloud (ex Azure AD); con AD si fa l'identità ibrida, sincronizzata.
- Centri di amministrazione: Microsoft 365, Entra, Exchange. Ruoli limitati per l'helpdesk.
- Licenze per utente; caselle condivise per gli indirizzi di reparto.
- MFA: la difesa più efficace contro il furto delle password; mai approvare richieste non avviate da te.
- Ingresso: utente, licenza, gruppi, MFA. Uscita: blocco, revoca sessioni, password, posta, file, licenza.
- Registri di accesso per indagare accessi sospetti.

## Esercizi guidati

::: esercizio ibrido | Dove si crea l'utente?
In un'azienda con identità ibrida, un tecnico crea il nuovo utente direttamente nel centro di amministrazione di Microsoft 365. Cosa c'è che non va?
::: soluzione
Con l'identità ibrida l'origine degli utenti è Active Directory: l'utente va creato in AD e arriva nel cloud con la sincronizzazione. Creato solo nel cloud, non avrebbe l'accesso ai PC e alle risorse della rete interna e resterebbe un'identità separata, fuori dalle procedure.
::: fine

::: esercizio uscita-m365 | L'uscita di un dipendente
Un dipendente viene licenziato oggi alle 12. Elenca in ordine le azioni su Microsoft 365, spiegando perché la revoca delle sessioni è importante.
::: soluzione
1. Bloccare l'accesso. 2. Revocare le sessioni: chi è già collegato da telefono o browser resterebbe dentro fino alla scadenza della sessione. 3. Reimpostare la password. 4. Gestire la posta (per esempio casella condivisa per il responsabile, risposta automatica), secondo la procedura e le norme sulla riservatezza. 5. Salvare i file importanti di OneDrive. 6. Togliere la licenza quando i dati sono al sicuro. In ambiente ibrido, il blocco va fatto anche in AD.
::: fine

::: esercizio mfa | La stanchezza da MFA
Spiega a un utente, in quattro righe senza termini tecnici, cosa fare se riceve richieste di approvazione che non ha avviato.
::: soluzione
«Se il telefono ti chiede di approvare un accesso che non stai facendo tu, tocca **Nega** o ignora, non approvare mai. Vuol dire che qualcuno conosce la tua password e sta provando a entrare. Avvisa subito l'assistenza: cambieremo la password e controlleremo l'account. Non è colpa tua, e segnalarlo è la cosa giusta.»
::: fine

## Esercizi autonomi

::: esercizio posta | La posta che non arriva
Un cliente dice di aver mandato ieri un'offerta all'indirizzo vendite@ dell'azienda, ma nessuno l'ha vista. Elenca le verifiche, in ordine.
::: soluzione
1. Chiedere al cliente data, ora, indirizzo esatto del mittente e se ha ricevuto errori di consegna. 2. Usare il **tracciamento dei messaggi** di Exchange per vedere se il messaggio è arrivato, è stato messo in quarantena o rifiutato. 3. Controllare la **posta indesiderata** e la **quarantena**. 4. Controllare le **regole** della casella che potrebbero spostarlo o inoltrarlo. 5. Verificare chi ha accesso alla casella condivisa. Documentare l'esito nel ticket.
::: fine

::: esercizio accesso-sospetto | L'accesso dall'estero
Nei registri di accesso di un utente compare un accesso riuscito da un paese in cui l'azienda non lavora, alle 3 di notte. Cosa fai?
::: soluzione
Lo tratti come una compromissione finché non è dimostrato il contrario: blocchi l'accesso, revochi le sessioni, reimposti la password, controlli i metodi MFA registrati (un attaccante può aggiungere il suo), le regole di inoltro e i messaggi inviati, avvisi l'utente con un canale sicuro e segnali l'incidente. Poi si valuta un criterio di accesso condizionale per bloccare i paesi non necessari.
::: fine

## Laboratorio

Obiettivo: mettere in pratica identità e MFA sul tuo account personale e conoscere gli strumenti di amministrazione con i percorsi ufficiali di Microsoft. Tempo: 120 minuti. Un tenant aziendale di prova non è sempre disponibile gratuitamente; quando ne avrai uno (al lavoro, in un corso o con una prova gratuita), ripeterai le parti 3 e 4 sul tenant vero.

**Parte 1 — la MFA sul tuo account (30 minuti).**

1. Installa sul telefono l'app **Microsoft Authenticator**.
2. Accedi al tuo account Microsoft personale, nella sezione **Sicurezza**, e attiva la **verifica in due passaggi** con l'app.
3. Salva i codici di ripristino in un posto sicuro (non nello stesso telefono).
4. Guarda l'**attività di accesso** recente: riconosci tutti gli accessi?

**Parte 2 — il tuo GitHub (15 minuti).** Attiva l'autenticazione a due fattori anche su GitHub, dove ora hai il portfolio e il sito dell'Accademia (*Settings* → *Password and authentication*).

**Parte 3 — gli strumenti di amministrazione (45 minuti).** Su **Microsoft Learn** segui i moduli gratuiti introduttivi su Microsoft 365 e su Microsoft Entra ID (il percorso «Microsoft 365 Fundamentals» è un buon punto di partenza). Annota negli appunti: dove si crea un utente, dove si assegna una licenza, dove si reimposta la password, dove si leggono i registri di accesso.

**Parte 4 — le procedure (30 minuti).** Scrivi due procedure da usare in helpdesk, in passi numerati: «Ingresso di un nuovo utente» e «Uscita di un utente». Indica per ogni passo in quale centro di amministrazione si fa e come si verifica che sia stato fatto.

::: esercizio lab-m365 | Controlla le tue procedure
Confronta la tua procedura di uscita con questi punti.
::: soluzione
Non devono mancare: autorizzazione scritta del responsabile; blocco dell'accesso e revoca delle sessioni (in AD e in Entra, se ibrido); nuova password; gestione della posta e risposta automatica; salvataggio dei file; rimozione dai gruppi e dai ruoli; recupero dei dispositivi e dei token; licenza rimossa quando i dati sono al sicuro; data, ora e autore di ogni azione nel ticket. Queste due procedure sono ottime da mostrare a un colloquio.
::: fine

## Verifica finale

::: quiz l33

## Collegamenti

- Argomento: [Microsoft 365 ed Entra ID](#/topic/C15).
- Prima: [Active Directory](#/lesson/l32), [phishing](#/lesson/l20), [helpdesk](#/lesson/l21).
- Risorse: i percorsi gratuiti di [Microsoft Learn](#/resources) nelle Risorse esterne.
