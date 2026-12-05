---
id: l47
order: 47
title: Autenticazione, MFA, SSO e gestione delle credenziali
category: F
topics: F06, F07
level: 2
minutes: 120
objectives: Distinguere identificazione, autenticazione e autorizzazione | Confrontare i metodi MFA e i loro punti deboli | Spiegare come funziona un codice TOTP | Descrivere il single sign-on e i suoi vantaggi | Applicare le regole moderne sulle password | Gestire credenziali di servizio senza lasciarle in chiaro
---

Nella maggior parte delle violazioni, l'attaccante non «buca» niente: **entra con credenziali valide**, rubate con il phishing, comprate, indovinate o trovate in un file. Per questo l'autenticazione è il primo muro di difesa, e il più facile da rinforzare. Oggi vedi come funziona, perché la MFA cambia le cose e come si gestiscono password e credenziali in un'azienda.

## Perché ti serve

In helpdesk passerai molto tempo su accessi: reset di password, attivazione della MFA, telefoni cambiati, account bloccati. Saper spiegare all'utente **perché** serve la MFA, riconoscere un attacco di «stanchezza da notifiche» e sapere dove non vanno mai salvate le password sono competenze che ogni responsabile IT si aspetta da te.

## Spiegazione da zero

Tre passaggi che si confondono:

1. **Identificazione**: dici chi sei (il nome utente).
2. **Autenticazione**: lo dimostri (password, codice, impronta).
3. **Autorizzazione**: il sistema decide cosa puoi fare (i permessi, Lezioni 8 e 25).

I modi per dimostrare chi sei si dividono in tre **fattori**:

| Fattore | Esempi |
| --- | --- |
| qualcosa che **sai** | password, PIN |
| qualcosa che **hai** | telefono con un'app, chiavetta di sicurezza, smart card |
| qualcosa che **sei** | impronta, volto |

**MFA** (autenticazione a più fattori) significa usare almeno **due fattori diversi**. Password più domanda segreta non è MFA: sono due cose che sai.

## Concetti fondamentali

### I metodi MFA, dal più debole al più forte

| Metodo | Punto debole |
| --- | --- |
| **SMS** con codice | il numero può essere dirottato con lo scambio della SIM (*SIM swapping*); il codice si può farsi dettare con l'inganno |
| **App con codice** (TOTP) | un sito di phishing può chiedere il codice e usarlo subito |
| **Notifica push** da approvare | la «stanchezza da notifiche»: l'attaccante ne manda decine finché l'utente approva per sfinimento. Si mitiga chiedendo di digitare un numero mostrato a schermo |
| **Chiave di sicurezza** FIDO2 o **passkey** | resistente al phishing: la chiave risponde solo al dominio vero |

Anche l'SMS è molto meglio di nessuna MFA. Ma l'obiettivo, soprattutto per gli amministratori, sono i metodi **resistenti al phishing**. Le **passkey** sono credenziali FIDO2 salvate sul telefono o nel computer e sbloccate con impronta, volto o PIN: niente password da rubare, e la risposta vale solo per il sito autentico.

### Come funziona un codice TOTP

Quando attivi un'app di autenticazione, il QR code contiene un **segreto** condiviso tra il servizio e l'app. Ogni 30 secondi entrambi calcolano un codice dal segreto e dall'ora attuale (standard RFC 6238): se i codici coincidono, hai il telefono. Per questo l'**ora del telefono** deve essere giusta, e per questo il QR code va trattato come una password.

```python
import base64, hashlib, hmac, struct, time

def totp(segreto_b32, t=None, passo=30, cifre=6):
    chiave = base64.b32decode(segreto_b32, casefold=True)
    contatore = int((time.time() if t is None else t) // passo)
    mac = hmac.new(chiave, struct.pack(">Q", contatore), hashlib.sha1).digest()
    o = mac[-1] & 0x0F
    numero = int.from_bytes(mac[o:o + 4], "big") & 0x7FFFFFFF
    return str(numero % 10 ** cifre).zfill(cifre)
```

Non devi saperlo scrivere a memoria: serve a capire che non c'è magia, solo un hash (Lezione 46) del segreto e del tempo.

### Single sign-on (SSO)

Con il **single sign-on** l'utente si autentica una volta presso un **fornitore di identità** (per esempio Microsoft Entra ID, Lezione 33) e accede a molte applicazioni senza altre password. Le applicazioni si fidano del fornitore di identità grazie a protocolli standard come **SAML** e **OpenID Connect**.

Vantaggi: meno password da ricordare (e da riusare), MFA e regole di accesso applicate in un punto solo, e soprattutto **disattivazione immediata**: quando un dipendente lascia l'azienda, disattivi un account e perde l'accesso a tutto. Il rovescio: l'account SSO diventa preziosissimo, quindi va protetto con la MFA più forte.

### Le regole moderne sulle password

Le linee guida del NIST americano (SP 800-63B-4, versione finale di luglio 2025), riferimento per molte politiche aziendali, hanno superato vecchie abitudini:

- **lunghezza** prima di tutto: almeno 15 caratteri se la password è l'unico fattore, almeno 8 se fa parte di una MFA; e i sistemi devono accettare password di almeno 64 caratteri;
- **niente regole di composizione obbligatorie** (una maiuscola, un numero, un simbolo): producono `Estate2027!` e simili, prevedibili;
- **niente cambio periodico forzato**: la password si cambia quando c'è un sospetto di compromissione;
- **controllo contro elenchi** di password note, comuni o già comparse in violazioni.

In pratica: una **frase lunga** (*passphrase*) come `cavallo-tegola-fiume-lampone` è facile da ricordare e difficile da indovinare. Ma la soluzione vera è non doverle ricordare: un **password manager** (per esempio Bitwarden o KeePassXC) genera e conserva una password diversa per ogni sito. Ricordi solo la password principale, lunga, protetta dalla MFA.

Il pericolo più grande è il **riuso**: quando un sito viene violato, gli attaccanti provano automaticamente le stesse coppie e-mail e password su tutti gli altri servizi (*credential stuffing*). Il servizio gratuito *Have I Been Pwned* (haveibeenpwned.com) permette di verificare se un indirizzo compare in violazioni note.

### Credenziali di servizio e segreti

Script, servizi e programmi hanno bisogno di credenziali: la password di un database, una chiave per un servizio cloud. Regole:

- **mai nel codice** e mai in un repository Git, nemmeno privato: un segreto finito in un commit resta nella cronologia anche se poi lo cancelli, e va considerato compromesso e **sostituito**;
- in un file separato con permessi restrittivi (per esempio `.env` con `chmod 600`, escluso con `.gitignore`), o meglio in un **gestore di segreti**;
- un account diverso per ogni servizio, con i **permessi minimi**;
- password degli amministratori locali **diverse su ogni PC**: su Windows lo fa **Windows LAPS**, integrato nel sistema, che le genera e le ruota salvandole in Active Directory o in Entra ID;
- account amministrativi **separati** da quelli di ogni giorno: con l'account personale leggi la posta, con quello amministrativo amministri.

## Esempi pratici

Un file `.env` per uno script e il `.gitignore` che lo esclude:

```text
# .env — permessi 600, MAI nel repository
DB_UTENTE=report_lettura
DB_PASSWORD=sostituisci-con-un-segreto-vero
```

```text
# .gitignore
.env
*.key
```

Nel repository metti invece un `.env.esempio` con i nomi delle variabili e valori finti, così chi usa lo script sa cosa configurare.

## Nella vita reale

::: vitareale
Alle 23 un'impiegata amministrativa riceve sul telefono una richiesta di approvazione dell'accesso, poi un'altra, poi venti. Pensa a un guasto e alla fine preme «Approva» per farle smettere. Era un attaccante che aveva la sua password, trovata in una vecchia violazione di un sito di e-commerce dove l'aveva riusata. Il mattino dopo la sicurezza nota un accesso da un altro Paese e una regola di inoltro della posta creata di notte. Interventi: password cambiata e sessioni revocate, regola eliminata, MFA con **inserimento del numero** per tutti, password manager distribuito e un messaggio chiaro agli utenti: una richiesta di approvazione che non hai fatto tu va **rifiutata e segnalata**.
:::

## Schema riassuntivo

- Identificazione (chi dici di essere), autenticazione (lo dimostri), autorizzazione (cosa puoi fare).
- Fattori: sai, hai, sei. MFA = almeno due fattori **diversi**.
- MFA dal più debole: SMS, TOTP, push (con numero da digitare), FIDO2 e passkey resistenti al phishing.
- TOTP = hash di segreto + tempo, ogni 30 secondi; l'ora deve essere giusta.
- SSO: un fornitore di identità, SAML e OpenID Connect; disattivazione in un punto.
- Password (NIST SP 800-63B-4, luglio 2025): lunghezza (15 da sola, 8 con MFA), niente composizione forzata, niente cambio periodico, controllo contro elenchi; passphrase e password manager; il nemico è il riuso.
- Segreti: mai nel codice né in Git; file con permessi stretti o gestore di segreti; LAPS; account amministrativi separati.

## Esercizi guidati

::: esercizio fattori | È MFA?
Quali di queste sono MFA? (a) password + PIN; (b) password + codice da app; (c) badge + impronta; (d) password + domanda segreta.
::: soluzione
(b) e (c). (a) e (d) usano due cose che **sai**: è un solo fattore ripetuto.
::: fine

::: esercizio push | Le venti notifiche
Un utente ti chiama: «Mi arrivano richieste di approvazione dell'accesso ma io non sto facendo niente». Cosa gli dici e cosa fai?
::: soluzione
All'utente: **rifiutare** ogni richiesta e non approvarne nessuna. Significa che qualcuno conosce la sua password. Tu: fai cambiare subito la password (da un dispositivo sicuro), revochi le sessioni attive, controlli gli accessi recenti e le regole della casella di posta, avvisi la sicurezza. E chiedi se ha usato la stessa password altrove.
::: fine

::: esercizio politica | La vecchia politica
La politica aziendale dice: «8 caratteri, una maiuscola, un numero, un simbolo, cambio ogni 60 giorni». Cosa proporresti di cambiare, e su quale base?
::: soluzione
Sulla base delle linee guida NIST SP 800-63B-4 (luglio 2025): aumentare la lunghezza minima (15 caratteri dove la password è l'unico fattore, comunque MFA ovunque possibile), togliere le regole di composizione, togliere il cambio periodico e cambiare la password solo in caso di sospetta compromissione, aggiungere il controllo contro password comuni e compromesse, distribuire un password manager. La decisione spetta ai responsabili, che valutano anche eventuali obblighi contrattuali o normativi.
::: fine

## Esercizi autonomi

::: esercizio segreto-git | Il segreto nel commit
Ti accorgi di aver fatto il push su GitHub di uno script con la password del database del laboratorio scritta dentro. Cancelli la riga e fai un nuovo commit. Basta?
::: soluzione
No. La password resta nella **cronologia** del repository, e i repository pubblici vengono scansionati automaticamente in cerca di segreti in pochi minuti. Bisogna **cambiare la password** (è compromessa), poi spostarla in un file `.env` escluso da `.gitignore`. Riscrivere la cronologia aiuta a ripulire, ma non sostituisce il cambio della password.
::: fine

::: esercizio totp-ora | Il codice rifiutato
Un utente dice che i codici della sua app di autenticazione «sono sempre sbagliati», anche se li digita subito. Cosa controlli?
::: soluzione
L'**ora del telefono**: il TOTP dipende dal tempo, e un orologio impostato a mano e sbagliato di qualche minuto produce codici diversi da quelli del server. Si attiva la data e l'ora automatiche. Poi verifichi che stia usando la voce giusta nell'app (un account vecchio, magari di prima di un cambio telefono).
::: fine

## Laboratorio

Obiettivo: capire il TOTP dall'interno, mettere in ordine le tue credenziali e preparare il materiale per l'helpdesk. Tempo: 90 minuti.

**Parte 1 — il TOTP in Python (30 minuti).**

1. Copia la funzione `totp` in un file `totp.py`. Verificala con i valori di prova dello standard RFC 6238: con il segreto `GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ`, `t=59` e `cifre=8`, il risultato deve essere `94287082`; con `t=1111111109` deve essere `07081804`.
2. Genera un segreto casuale: `base64.b32encode(secrets.token_bytes(20)).decode()` (modulo `secrets`). Aggiungilo a mano nella tua app di autenticazione sul telefono (inserimento manuale della chiave, tipo «basato sul tempo»). Confronta per un minuto il codice dell'app con quello del tuo script: devono coincidere.
3. Cancella la voce di prova dall'app.

**Parte 2 — le tue credenziali (40 minuti).**

4. Installa un password manager (Bitwarden o KeePassXC, dai siti ufficiali) e scegli una password principale lunga, a frase.
5. Fai l'elenco dei tuoi 10 account più importanti (posta, banca, GitHub, account Microsoft, scuola…). Per ognuno: password unica? MFA attiva? Che tipo?
6. Inizia dalla posta personale: password unica generata dal manager e MFA con app o passkey. La posta è la chiave di tutto: da lì si reimpostano le altre password.
7. Controlla i tuoi indirizzi su haveibeenpwned.com.

**Parte 3 — per l'helpdesk (20 minuti).** Scrivi negli **Appunti** due mini-guide da una pagina: «Come attivare l'app di autenticazione» e «Cosa fare se ricevi richieste di approvazione che non hai fatto». Linguaggio semplice, adatto a un collega non tecnico.

::: esercizio lab-totp | Le domande del laboratorio
Rispondi: perché il codice del tuo script e quello dell'app coincidono senza che il telefono e il PC si parlino? Perché il segreto del QR code va trattato come una password?
::: soluzione
Perché entrambi hanno lo **stesso segreto** e la **stessa ora**: calcolano lo stesso hash in modo indipendente. Chi possiede il segreto può generare i codici per sempre, da qualsiasi dispositivo: per questo il QR code non va fotografato, inviato o salvato in giro, e se è stato esposto si rigenera disattivando e riattivando la MFA.
::: fine

## Verifica finale

::: quiz l47

## Collegamenti

- Argomenti: [Autenticazione](#/topic/F06), [Password e credenziali](#/topic/F07).
- Prima: [phishing](#/lesson/l20), [Microsoft 365 ed Entra ID](#/lesson/l33), [hash e crittografia](#/lesson/l46).
- Dopo: [VLAN e routing](#/lesson/l48).
