---
id: l46
order: 46
title: Hash, crittografia e TLS
category: F
topics: F05, B15
level: 2
minutes: 210
objectives: Distinguere hash, cifratura simmetrica e asimmetrica | Verificare l'integrità di un file con SHA-256 | Spiegare come funziona una firma digitale | Leggere un certificato e la sua catena di fiducia | Descrivere cosa succede in una connessione HTTPS | Attivare HTTPS sul tuo server con un certificato di laboratorio
---

Il lucchetto nel browser, le password salvate dai siti, gli aggiornamenti di Windows firmati, la VPN aziendale: dietro c'è sempre la **crittografia**. Non serve essere matematici per usarla bene, ma serve sapere quale strumento risolve quale problema. È anche un tema che ritorna in ogni colloquio di sicurezza.

## Perché ti serve

Un tecnico deve saper verificare che un file scaricato sia quello originale, capire perché un browser dice «la connessione non è privata», rinnovare un certificato prima che scada e spiegare a un collega perché le password non si salvano «cifrate» ma con un hash. Sono attività quotidiane, non teoria.

## Spiegazione da zero

Tre strumenti diversi per tre problemi diversi:

| Strumento | Problema che risolve | Si torna indietro? |
| --- | --- | --- |
| **Hash** | il file è stato modificato? (integrità) | no: è a senso unico |
| **Cifratura simmetrica** | nessuno deve leggere i dati (riservatezza) | sì, con **la stessa chiave** |
| **Cifratura asimmetrica** | scambiarsi segreti e firmare senza essersi mai incontrati | sì, con l'**altra chiave** della coppia |

Un **hash** è un'impronta digitale di dimensione fissa: da qualsiasi quantità di dati, SHA-256 produce sempre 64 caratteri esadecimali. Cambia una virgola, e l'impronta cambia completamente. Dall'impronta non si risale ai dati.

La **cifratura** trasforma i dati in qualcosa di illeggibile, che torna leggibile solo con la chiave giusta.

## Concetti fondamentali

### Hash

```bash
echo "ciao" | sha256sum
echo "Ciao" | sha256sum
```

Due parole che differiscono per una maiuscola danno impronte completamente diverse. Gli usi:

- **verificare un download**: il sito pubblica l'hash SHA-256 del file; tu lo calcoli sul file scaricato e confronti. In PowerShell: `Get-FileHash file.iso -Algorithm SHA256`;
- **salvare le password**: i sistemi seri non salvano la password, ma il suo hash. Al login calcolano l'hash di ciò che scrivi e lo confrontano;
- **riconoscere file noti**: gli antivirus e gli analisti cercano malware per hash.

Gli algoritmi **MD5** e **SHA-1** sono considerati superati per la sicurezza: è possibile costruire due file diversi con la stessa impronta (una *collisione*). Per la sicurezza si usa SHA-256 o superiore.

Per le password non basta un hash veloce: si usano algoritmi **lenti apposta** (bcrypt, scrypt, Argon2) con un **sale** (*salt*), un valore casuale diverso per ogni utente. Il sale fa sì che due utenti con la stessa password abbiano hash diversi e rende inutili le tabelle di hash precalcolati.

### Cifratura simmetrica

Una sola chiave per cifrare e decifrare. È velocissima e si usa per i dati veri e propri: dischi (BitLocker su Windows, LUKS su Linux), archivi, il traffico di una connessione HTTPS. L'algoritmo standard è **AES**. Il problema: come faccio avere la chiave all'altra persona senza che qualcuno la intercetti?

### Cifratura asimmetrica

Ognuno ha una **coppia di chiavi** legate matematicamente: una **pubblica**, che dai a tutti, e una **privata**, che non esce mai dal tuo computer. Ciò che una chiave cifra, solo l'altra lo decifra. Algoritmi: RSA e quelli a curve ellittiche (come Ed25519, quello delle tue chiavi SSH).

Due usi:

1. **riservatezza**: chiunque cifra con la tua chiave pubblica, solo tu decifri con la privata;
2. **firma digitale**: tu firmi con la privata (in pratica, firmi l'hash del documento), chiunque verifica con la pubblica. Se la verifica riesce, il documento viene da te **e** non è stato modificato.

La cifratura asimmetrica è lenta: per questo nella pratica si usa per scambiarsi una chiave simmetrica, che poi cifra i dati. Questo schema si chiama cifratura **ibrida** ed è quello di TLS.

### Certificati e catena di fiducia

Una chiave pubblica da sola non dice **di chi** è. Un **certificato** è un documento che lega una chiave pubblica a un nome (per esempio `www.example.com`), con date di validità, firmato da un'**autorità di certificazione** (CA).

Il browser si fida di una manciata di **CA radice** già installate nel sistema. Di solito la catena è: CA radice → CA intermedia → certificato del sito. Il browser verifica ogni firma della catena fino a una radice di cui si fida, poi controlla che il nome nel certificato (nel campo *Subject Alternative Name*) corrisponda al sito e che il certificato non sia scaduto né revocato.

Un certificato **autofirmato** è firmato da sé stesso: va bene in laboratorio, ma il browser avvisa, perché nessuno di cui si fida ne garantisce l'identità.

**Let's Encrypt** è una CA gratuita che rilascia certificati in modo automatico tramite il protocollo ACME (il programma più noto è `certbot`), per siti con un dominio pubblico. La durata massima dei certificati pubblici si sta riducendo per decisione del CA/Browser Forum (votazione SC-081v3 del 2025): 200 giorni dal 15 marzo 2026, 100 dal 15 marzo 2027, 47 dal 15 marzo 2029. Il rinnovo, quindi, va **automatizzato**.

### TLS: cosa succede quando apri un sito HTTPS

1. Il browser si collega alla porta 443 e dice quali versioni e algoritmi conosce.
2. Il server risponde con le sue scelte e il suo **certificato**.
3. Il browser verifica il certificato (catena, nome, date).
4. I due si accordano su una **chiave di sessione** simmetrica senza mai trasmetterla in chiaro (con uno scambio di chiavi chiamato Diffie-Hellman).
5. Da qui in poi tutto il traffico è cifrato con AES o un algoritmo equivalente.

Le versioni da usare sono **TLS 1.2** e **TLS 1.3**; SSL e TLS 1.0/1.1 sono superati. Si dice ancora «certificato SSL» per abitudine. Attenzione: HTTPS garantisce che la connessione sia cifrata e che tu stia parlando con il dominio scritto nel certificato, **non** che il sito sia onesto. Anche i siti di phishing hanno il lucchetto.

## Esempi pratici

Leggere il certificato di un sito da terminale:

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates
```

Mostra a chi è intestato (*subject*), chi l'ha firmato (*issuer*) e le date di validità (*notBefore*, *notAfter*). È il controllo che si automatizza per non farsi sorprendere da un certificato scaduto.

Cifrare e decifrare un file con una password (cifratura simmetrica):

```bash
openssl enc -aes-256-cbc -pbkdf2 -salt -in dati.txt -out dati.txt.enc
openssl enc -d -aes-256-cbc -pbkdf2 -in dati.txt.enc -out dati-decifrati.txt
```

`-pbkdf2` ricava la chiave dalla password con un algoritmo lento apposta, come si fa per le password.

## Nella vita reale

::: vitareale
Lunedì mattina il portale dei fornitori di un'azienda non si apre: tutti i browser mostrano «la connessione non è privata». Il certificato è scaduto domenica. Era stato rinnovato a mano un anno prima da un tecnico che nel frattempo ha cambiato lavoro, e nessuno aveva un promemoria. Il rinnovo richiede due ore tra ordine, verifica del dominio e installazione. Dopo l'incidente, il reparto IT mette i certificati in un inventario con le scadenze, attiva il rinnovo automatico dove possibile e uno script che ogni giorno controlla le date con `openssl` e avvisa 30 giorni prima.
:::

## Schema riassuntivo

- Hash: impronta a senso unico, integrità; SHA-256 sì, MD5 e SHA-1 no per la sicurezza; `sha256sum`, `Get-FileHash`.
- Password: hash lenti (bcrypt, scrypt, Argon2) con sale.
- Simmetrica: una chiave, veloce, AES; problema dello scambio della chiave.
- Asimmetrica: chiave pubblica e privata; riservatezza e firma digitale; RSA, Ed25519.
- Certificato = chiave pubblica + nome + date, firmato da una CA; catena fino a una radice fidata; autofirmato solo in laboratorio.
- Durata massima dei certificati pubblici in calo (200, 100, 47 giorni): rinnovo automatico.
- TLS: certificato, verifica, chiave di sessione, traffico cifrato; TLS 1.2 e 1.3. HTTPS non vuol dire sito onesto.

## Esercizi guidati

::: esercizio quale | Quale strumento?
Quale strumento usi per: (a) dimostrare che una ISO scaricata non è stata alterata; (b) proteggere i dati del portatile in caso di furto; (c) permettere a chiunque di verificare che uno script viene davvero dal tuo reparto?
::: soluzione
(a) Un hash, confrontato con quello pubblicato sul sito ufficiale. (b) Cifratura simmetrica del disco (BitLocker su Windows). (c) Una firma digitale con la chiave privata del reparto, verificabile con la chiave pubblica.
::: fine

::: esercizio md5 | Perché non MD5?
Un collega propone di salvare le password del gestionale interno con MD5, «tanto è un hash». Cosa gli rispondi?
::: soluzione
MD5 è velocissimo: un attaccante che ruba il database può provare miliardi di password al secondo con hardware comune. In più, senza sale, password uguali hanno hash uguali. Per le password si usano algoritmi lenti apposta e con sale, come bcrypt o Argon2, che le librerie dei linguaggi offrono già pronte.
::: fine

::: esercizio avviso | Il browser protesta
Tre siti mostrano un avviso di certificato. Nel primo il certificato è per `www.azienda.it` ma hai aperto `azienda.it`; nel secondo è scaduto ieri; nel terzo è firmato da «srv-lab». Qual è il problema in ogni caso?
::: soluzione
Primo: il **nome** non corrisponde (il certificato doveva includere anche `azienda.it` tra i nomi alternativi). Secondo: **scadenza**. Terzo: certificato **autofirmato** o di una CA non riconosciuta dal sistema. In nessun caso la soluzione è insegnare agli utenti a cliccare su «procedi comunque».
::: fine

## Esercizi autonomi

::: esercizio firma | Le chiavi della firma
Per firmare un documento usi la tua chiave pubblica o privata? E chi verifica, quale usa? Cosa succede alla verifica se il documento viene modificato di un carattere dopo la firma?
::: soluzione
Firmi con la **privata**, che solo tu possiedi; chi verifica usa la tua **pubblica**. Se il documento cambia anche di un carattere, cambia il suo hash e la verifica **fallisce**: la firma garantisce sia l'autore sia l'integrità.
::: fine

::: esercizio lucchetto | Il lucchetto
Un utente dice: «Il sito aveva il lucchetto, quindi era sicuro, e ci ho messo la password dell'ufficio». Il sito era `rnicrosoft-login.com`. Spiegagli cosa garantisce il lucchetto e cosa no.
::: soluzione
Il lucchetto garantisce che la connessione con **quel** dominio è cifrata e che il certificato è valido per **quel** nome. Non dice niente sull'onestà di chi possiede il dominio: chiunque può ottenere un certificato gratuito per un dominio che controlla, anche per uno che imita `microsoft` con `rn` al posto della `m`. Bisogna sempre controllare il nome del dominio (Lezione 20); e ora va cambiata la password e avvisata la sicurezza.
::: fine

## Laboratorio

Obiettivo: usare hash, cifratura e firme da terminale e attivare HTTPS su `srv-lab`. Tempo: 150 minuti in due sessioni.

**Parte 1 — hash (20 minuti).**

1. Sul server: `echo "ciao" | sha256sum` e `echo "Ciao" | sha256sum`. Confronta.
2. Verifica un download vero: scarica dal PC la ISO di Ubuntu Server (o usa quella della Lezione 41), calcola `Get-FileHash` in PowerShell e confrontala con l'hash pubblicato nel file `SHA256SUMS` della pagina ufficiale di download.
3. Crea un file, salva il suo hash con `sha256sum file > file.sha256`, verificalo con `sha256sum -c file.sha256`, poi modifica il file e verifica di nuovo.

**Parte 2 — cifratura e firma (30 minuti).**

4. Cifra un file con il comando degli esempi pratici. Guarda il contenuto cifrato con `od -c dati.txt.enc | head -3`: comincia con `Salted__`, poi è illeggibile. Decifralo.
5. Crea una coppia di chiavi Ed25519 e firma un file:

```bash
openssl genpkey -algorithm ed25519 -out firma.key
openssl pkey -in firma.key -pubout -out firma.pub
openssl pkeyutl -sign -inkey firma.key -rawin -in dati.txt -out dati.sig
openssl pkeyutl -verify -pubin -inkey firma.pub -rawin -in dati.txt -sigfile dati.sig
```

6. Aggiungi una riga a `dati.txt` e verifica di nuovo: deve fallire.

**Parte 3 — HTTPS su srv-lab (60 minuti).**

7. Crea un certificato autofirmato valido per il nome e l'indirizzo del server:

```bash
sudo openssl req -x509 -newkey rsa:2048 -nodes -days 365 -keyout /etc/ssl/private/srv-lab.key -out /etc/ssl/certs/srv-lab.crt -subj "/CN=srv-lab" -addext "subjectAltName=DNS:srv-lab,IP:192.168.60.10"
```

8. Leggilo: `openssl x509 -in /etc/ssl/certs/srv-lab.crt -noout -subject -issuer -dates -ext subjectAltName`. Perché *subject* e *issuer* coincidono?
9. Nel file `/etc/nginx/sites-available/default`, dentro il blocco `server`, aggiungi:

```text
listen 443 ssl;
ssl_certificate /etc/ssl/certs/srv-lab.crt;
ssl_certificate_key /etc/ssl/private/srv-lab.key;
```

10. `sudo nginx -t`, `sudo systemctl reload nginx`, `sudo ufw allow 'Nginx HTTPS'`. Nella rete `LabServer` aggiungi l'inoltro porta host `8443` → `192.168.60.10:443`.
11. Dal PC apri `https://localhost:8443`: il browser avvisa. Leggi l'avviso e i dettagli del certificato: è quello che hai creato? Confronta l'impronta SHA-256 mostrata dal browser con `openssl x509 -in /etc/ssl/certs/srv-lab.crt -noout -fingerprint -sha256`. Solo se coincidono, procedi.

**Parte 4 — controllo delle scadenze (20 minuti).** Scrivi uno script Bash o Python che legga la data `notAfter` del certificato con `openssl x509 -enddate -noout` e stampi quanti giorni mancano. Aggiungilo al README del progetto P09.

::: esercizio lab-tls | Le domande del laboratorio
Rispondi: perché la chiave privata va in `/etc/ssl/private/` e non nella cartella del sito? Perché l'avviso del browser al punto 11 non è un problema in laboratorio, ma lo sarebbe in azienda?
::: soluzione
`/etc/ssl/private/` è accessibile solo a root e al gruppo di sistema `ssl-cert`: chi ottiene la chiave privata può impersonare il server. Nella cartella del sito sarebbe scaricabile da chiunque. In laboratorio sai chi ha creato il certificato e puoi verificarne l'impronta a mano; in azienda gli utenti non possono farlo e, abituati a ignorare l'avviso, lo ignorerebbero anche durante un attacco. In azienda si usa un certificato di una CA pubblica o della **CA interna** aziendale, installata sui PC dai criteri di gruppo.
::: fine

## Verifica finale

::: quiz l46

## Collegamenti

- Argomenti: [Hash e crittografia](#/topic/F05), [TLS](#/topic/B15).
- Prima: [HTTP e porte](#/lesson/l09), [SSH e chiavi](#/lesson/l15), [Ubuntu Server](#/lesson/l42).
- Dopo: [autenticazione e password](#/lesson/l47).
