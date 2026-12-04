---
id: l09
order: 9
title: TCP, UDP, porte e HTTP
category: B
topics: B12, B13, B14
level: 1
minutes: 150
objectives: Spiegare la differenza tra TCP e UDP e quando si usa ciascuno | Descrivere il three-way handshake | Riconoscere le porte più comuni | Vedere quali servizi sono in ascolto su un sistema | Leggere una richiesta e una risposta HTTP | Spiegare cosa protegge HTTPS e cosa no
---

Nella Lezione 3 hai visto i livelli. Oggi sali al livello 4, il **trasporto**, e al livello 7 con il protocollo che usi di più senza saperlo: **HTTP**. Alla fine saprai leggere una conversazione tra browser e server riga per riga.

## Perché ti serve

Le porte sono il linguaggio comune di sistemisti e analisti: «il firewall blocca la 443», «sul server è aperta la 3389», «il servizio non ascolta sulla 22». In sicurezza, la prima cosa che si fa su un sistema autorizzato è scoprire quali porte sono aperte. E HTTP è ovunque: siti, app, API, pannelli di stampanti e macchine industriali.

## Spiegazione da zero

L'indirizzo IP porta i dati al **computer** giusto. Ma sul computer girano molti programmi: browser, posta, aggiornamenti. Il livello di trasporto consegna i dati al **programma** giusto usando le **porte**: numeri da 0 a 65535.

Se l'indirizzo IP è l'indirizzo di un condominio, la porta è il numero dell'interno. La coppia IP + porta (per esempio `93.184.215.14:443`) si chiama **socket**.

Per il trasporto esistono due protocolli principali, con filosofie opposte:

- **TCP** è come una raccomandata con ricevuta di ritorno: prima di parlare si stabilisce un collegamento, ogni pezzo viene confermato e, se si perde, rispedito. Affidabile, ma con un po' di lavoro in più.
- **UDP** è come una cartolina: la spedisci e basta. Nessuna conferma, nessun ordine garantito. Ma è veloce e leggero.

## Concetti fondamentali

### TCP

TCP garantisce che i dati arrivino **tutti, in ordine e senza errori**. Prima di trasmettere, i due computer si mettono d'accordo con il **three-way handshake**:

1. il client invia **SYN** («vorrei parlare con te»);
2. il server risponde **SYN-ACK** («va bene, anch'io»);
3. il client conferma con **ACK** («ricevuto, iniziamo»).

Poi i dati viaggiano e ogni segmento ricevuto viene confermato. Alla fine la connessione si chiude con i segnali **FIN**. Se la porta è chiusa, il server risponde con **RST** («qui non c'è nessuno»); se un firewall scarta i pacchetti, non arriva nessuna risposta e il client va in *timeout*. Questa differenza tornerà quando studierai la scansione delle porte.

### UDP

UDP invia e basta: niente handshake, niente conferme. Si usa quando **la velocità conta più della perfezione** o quando i messaggi sono brevi: un pacchetto perso in una telefonata via Internet è un attimo di silenzio, mentre aspettarlo creerebbe ritardo.

| | TCP | UDP |
| --- | --- | --- |
| connessione | sì (handshake) | no |
| consegna garantita e in ordine | sì | no |
| velocità e leggerezza | minore | maggiore |
| usi tipici | web, e-mail, SSH, trasferimento file | DNS, DHCP, voce e video, giochi online |

Anche il web moderno usa UDP: **HTTP/3** viaggia su **QUIC**, un protocollo costruito sopra UDP che aggiunge da sé affidabilità e cifratura.

### Le porte da conoscere

Le porte da 0 a 1023 sono le **porte note**, riservate ai servizi standard.

| Porta | Protocollo | Servizio |
| --- | --- | --- |
| 20, 21 | TCP | FTP, trasferimento file (non cifrato) |
| 22 | TCP | SSH, terminale remoto cifrato |
| 23 | TCP | Telnet, terminale remoto in chiaro (da non usare) |
| 25 | TCP | SMTP, invio di posta tra server |
| 53 | UDP e TCP | DNS |
| 67, 68 | UDP | DHCP |
| 80 | TCP | HTTP |
| 123 | UDP | NTP, sincronizzazione dell'ora |
| 143 / 993 | TCP | IMAP / IMAP cifrato, lettura della posta |
| 443 | TCP (e UDP per HTTP/3) | HTTPS |
| 445 | TCP | SMB, cartelle condivise di Windows |
| 3389 | TCP | RDP, desktop remoto di Windows |

::: nota Dal tuo mondo
Anche l'automazione industriale usa porte TCP: **502** per Modbus TCP, **102** per la comunicazione con i PLC Siemens (S7), **4840** per OPC UA. Un PLC raggiungibile da Internet su queste porte è uno dei problemi più gravi della sicurezza industriale.
:::

Quando il tuo browser si collega a un server, usa come porta di **destinazione** quella del servizio (443) e come porta di **origine** un numero alto scelto a caso (**porta effimera**), diverso per ogni connessione. Così il computer sa a quale scheda del browser consegnare ogni risposta.

### HTTP

**HTTP** è il protocollo del web: il client invia una **richiesta**, il server restituisce una **risposta**. Ogni richiesta è indipendente dalle altre (HTTP è *senza stato*); per ricordarsi di te tra una pagina e l'altra, i siti usano i **cookie**.

Una richiesta:

```text
GET /index.html HTTP/1.1
Host: example.com
User-Agent: Mozilla/5.0 ...
Accept: text/html
```

La prima riga contiene **metodo**, **percorso** e **versione**. Seguono le **intestazioni** (*header*), una per riga.

| Metodo | Uso |
| --- | --- |
| `GET` | chiedere una risorsa (aprire una pagina) |
| `POST` | inviare dati (un modulo, un login) |
| `PUT` / `PATCH` | modificare una risorsa |
| `DELETE` | eliminare una risorsa |
| `HEAD` | come GET, ma solo le intestazioni |

Una risposta inizia con un **codice di stato**:

| Classe | Significato | Esempi |
| --- | --- | --- |
| 2xx | tutto bene | `200 OK`, `201 Created` |
| 3xx | vai altrove | `301 Moved Permanently`, `302 Found`, `304 Not Modified` |
| 4xx | errore del client | `400 Bad Request`, `401 Unauthorized` (serve l'accesso), `403 Forbidden` (accesso negato), `404 Not Found` |
| 5xx | errore del server | `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable` |

### HTTPS

**HTTPS** è HTTP dentro un tunnel cifrato **TLS**. Garantisce tre cose:

- **riservatezza**: chi intercetta vede solo dati cifrati;
- **integrità**: nessuno può modificare i dati durante il viaggio senza che ce ne si accorga;
- **autenticazione del server**: un **certificato** firmato da un'autorità riconosciuta dimostra che stai parlando davvero con quel dominio.

Cosa **non** nasconde: l'indirizzo IP del server, di solito il nome del dominio (che passa nella richiesta DNS e all'inizio della connessione TLS), quanto traffico scambi e quando.

::: attenzione Il lucchetto non vuol dire «sito onesto»
Il lucchetto significa che la connessione con *quel dominio* è cifrata. Un sito di phishing con un nome simile a quello della tua banca può avere un certificato valido e il lucchetto. Controlla sempre il **nome del dominio**, non solo il lucchetto.
:::

## Esempi pratici

**Vedere le porte in ascolto.** Su Linux:

```bash
ss -tuln
```

`-t` TCP, `-u` UDP, `-l` solo in ascolto, `-n` numeri invece dei nomi. Su Ubuntu vedrai probabilmente la porta 53 sull'indirizzo `127.0.0.53`: è il risolutore DNS locale del sistema.

**Provare se una porta risponde.** Su Windows, in PowerShell:

```powershell
Test-NetConnection example.com -Port 443
```

Se la riga `TcpTestSucceeded` vale `True`, la connessione TCP è riuscita. Su una porta chiusa o filtrata vale `False` (dopo qualche secondo di attesa).

## Nella vita reale

::: vitareale
«Il gestionale non si apre da casa, in ufficio sì.» Il sistemista verifica che il server ascolti sulla porta giusta (`ss -tln`), poi prova la connessione da fuori con `Test-NetConnection`: `False`. Il servizio funziona, ma il firewall non lascia passare quella porta dall'esterno. In dieci minuti il problema è localizzato: non serve reinstallare niente.
:::

## Schema riassuntivo

- Porta = quale programma, da 0 a 65535. IP + porta = socket.
- TCP: handshake SYN, SYN-ACK, ACK; affidabile e ordinato. RST = porta chiusa; nessuna risposta = filtrata.
- UDP: niente connessione, veloce. DNS, DHCP, voce, video, QUIC.
- Porte: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 445 SMB, 3389 RDP.
- HTTP: richiesta (metodo, percorso, header) e risposta (codice di stato, header, contenuto).
- Codici: 2xx ok, 3xx reindirizzamento, 4xx errore del client, 5xx errore del server.
- HTTPS = HTTP + TLS: riservatezza, integrità, identità del server. Il lucchetto non garantisce l'onestà del sito.

## Esercizi guidati

::: esercizio tcp-udp | TCP o UDP?
Quale protocollo di trasporto useresti per: (a) scaricare un file di installazione; (b) una videochiamata; (c) una richiesta DNS; (d) un collegamento SSH a un server?
::: suggerimento
Chiediti: se si perde un pezzo, è meglio aspettarlo o andare avanti?
::: soluzione
(a) TCP: un file con un pezzo mancante è corrotto. (b) UDP: meglio perdere un fotogramma che accumulare ritardo. (c) UDP: messaggi brevi, se non arriva risposta si ripete la domanda (per risposte molto grandi il DNS passa a TCP). (d) TCP: ogni carattere digitato deve arrivare e in ordine.
::: fine

::: esercizio porte | Riconosci le porte
A quale servizio corrispondono le porte 22, 53, 443, 3389, 445, 80?
::: soluzione
22 SSH, 53 DNS, 443 HTTPS, 3389 desktop remoto (RDP), 445 condivisioni di Windows (SMB), 80 HTTP.
::: fine

::: esercizio codici | Leggi il codice
Cosa significano questi codici, e di chi è probabilmente il problema? `404`, `403`, `500`, `301`, `503`.
::: soluzione
`404`: la pagina non esiste (indirizzo sbagliato o pagina rimossa). `403`: la pagina esiste ma non hai il permesso. `500`: errore interno del server, il problema è dal lato del sito. `301`: la pagina si è spostata in modo permanente, il browser segue il nuovo indirizzo da solo. `503`: servizio temporaneamente non disponibile (sovraccarico o manutenzione).
::: fine

## Esercizi autonomi

::: esercizio handshake | Ricostruisci l'handshake
Metti in ordine e indica chi invia cosa: ACK, SYN-ACK, SYN. Poi rispondi: se il client invia SYN e riceve RST, cosa deduci?
::: soluzione
Client → SYN, server → SYN-ACK, client → ACK. Se arriva RST, il computer è raggiungibile ma su quella porta non c'è nessun servizio in ascolto: la porta è chiusa.
::: fine

::: esercizio https-vede | Cosa vede chi sta in mezzo?
Sei sul Wi-Fi di un bar e visiti `https://www.esempio.it/area-riservata/fatture`. Cosa può vedere chi controlla la rete del bar e cosa no?
::: suggerimento
Separa ciò che serve per far arrivare i pacchetti da ciò che viaggia dentro il tunnel TLS.
::: soluzione
Può vedere: il tuo dispositivo, l'indirizzo IP del server, di solito il nome `www.esempio.it` (dalla richiesta DNS e dall'inizio della connessione TLS), quanto traffico scambi e quando. Non può vedere: il percorso `/area-riservata/fatture`, il contenuto delle pagine, i cookie, le password inserite. Alcune tecnologie recenti nascondono anche il nome del dominio, ma non sono ancora ovunque.
::: fine

::: esercizio dal-tuo-pc | Le connessioni del tuo PC
Apri il prompt di Windows ed esegui `netstat -ano`. Trova una connessione verso la porta 443. Cosa indicano le colonne? A cosa serve l'ultima?
::: soluzione
Le colonne sono: protocollo, indirizzo e porta locali, indirizzo e porta remoti, stato della connessione, PID. Una connessione verso la 443 ha come porta locale una porta effimera alta. Il **PID** è il numero del processo: con Gestione attività (scheda Dettagli) o con `tasklist` scopri quale programma ha aperto la connessione. È così che si capisce «chi parla con chi».
::: fine

## Laboratorio

Obiettivo: vedere TCP e HTTP al lavoro, dal lato client e dal lato server. Tempo: 90 minuti.

**Parte 1 — il client: curl (30 minuti).** Nella VM Ubuntu installa curl, un programma che fa richieste web dal terminale (se è già presente, apt te lo dirà):

```bash
sudo apt install curl
curl -v http://example.com
```

Con `-v` curl mostra tutta la conversazione. Le righe che iniziano con `>` sono la **richiesta**, quelle con `<` la **risposta**, quelle con `*` le informazioni di curl (a quale indirizzo si collega, l'esito). Dopo le intestazioni arriva il codice HTML della pagina.

1. Trova nella richiesta il metodo, il percorso e l'header `Host`.
2. Trova nella risposta il codice di stato e il `Content-Type`.
3. Esegui `curl -I http://google.com`: che codice ricevi? Cosa c'è nell'header `Location`?
4. Esegui `curl -v https://example.com -o /dev/null`. Cerca le righe sulla connessione TLS e sul certificato del server: chi l'ha emesso e quando scade?

**Parte 2 — il server (40 minuti).** Python contiene un piccolo server web, utile per i test.

5. Crea una cartella e una pagina:

```bash
mkdir -p ~/lab/web && cd ~/lab/web
echo "<h1>Il mio primo server</h1>" > index.html
python3 -m http.server 8080
```

Il server resta in esecuzione e occupa il terminale.

6. Apri un **secondo terminale** e guarda le porte in ascolto con `ss -tln`: trovi la riga della porta 8080?
7. Sempre nel secondo terminale: `curl -v http://localhost:8080`. Ricevi la tua pagina. Guarda il primo terminale: il server ha registrato la richiesta, con il codice di stato.
8. Chiedi una pagina che non esiste: `curl -I http://localhost:8080/non-esiste`. Che codice ricevi?
9. Apri il browser della VM su `http://localhost:8080`: vedi la pagina. Nel primo terminale compaiono altre richieste: oltre alla pagina, il browser chiede anche `/favicon.ico` (l'icona del sito), che non esiste.
10. Ferma il server con Ctrl+C nel primo terminale e rifai `ss -tln`: la porta 8080 è sparita.

::: attenzione Solo per prove
`python3 -m http.server` mostra a chiunque possa raggiungere la VM tutti i file della cartella da cui lo avvii. Usalo solo per test, in una cartella di prova, e fermalo appena finito.
:::

**Parte 3 — dal lato Windows (20 minuti).** In PowerShell:

11. `Test-NetConnection example.com -Port 443` e poi `Test-NetConnection example.com -Port 23`. Confronta i risultati e i tempi di attesa.
12. Annota negli appunti: quale porta risponde, quale no, e cosa ti dice il tempo di attesa sulla seconda.

### Wireshark: DNS e HTTPS

Pratica di domenica: vedere con i tuoi occhi la differenza tra HTTP e HTTPS. Tutto sul tuo PC, nella tua rete.

1. Avvia la cattura in Wireshark sulla scheda che usi per navigare.
2. Nel **prompt dei comandi** (non PowerShell, dove `curl` ha un altro significato) esegui in ordine:

```cmd
ipconfig /flushdns
nslookup example.com
curl.exe -I http://example.com
curl.exe -I https://example.com
```

3. Ferma la cattura e applica i filtri uno alla volta, scrivendoli nella barra in alto:
   - `dns`: trova la domanda per `example.com` e la risposta con gli indirizzi. Quale protocollo di trasporto e quale porta usa?
   - `tcp.flags.syn == 1`: vedi i SYN e i SYN-ACK delle connessioni: il three-way handshake.
   - `http`: vedi la richiesta `HEAD / HTTP/1.1` e la risposta, in chiaro. Tasto destro sul pacchetto → *Follow* → *TCP Stream* mostra l'intera conversazione leggibile (se Wireshark è in italiano, la voce è nello stesso menu con il nome tradotto).
   - `tls.handshake.type == 1`: è il *Client Hello*, il primo messaggio TLS. Apri la sezione *Transport Layer Security* fino all'estensione *server_name*: c'è scritto `example.com`.
   - `tls`: dopo l'handshake vedi solo pacchetti *Application Data*: il contenuto è cifrato.

::: esercizio ws-https | Cosa hai imparato dalla cattura
Rispondi: (a) quale porta e quale protocollo di trasporto usa il DNS che hai visto? (b) Nella conversazione HTTP, cosa potrebbe leggere chi intercetta? (c) Nella conversazione HTTPS, cosa resta visibile?
::: soluzione
(a) UDP, porta 53. (b) Tutto: metodo, percorso, intestazioni e contenuto; con un modulo di login anche le credenziali. (c) Gli indirizzi IP, le porte, il nome del dominio nella richiesta DNS e nel Client Hello, la quantità di dati e i tempi. Il resto viaggia cifrato.
::: fine

## Verifica finale

::: quiz l09

## Collegamenti

- Argomenti: [TCP e UDP](#/topic/B12), [Porte e protocolli](#/topic/B13), [HTTP e HTTPS](#/topic/B14).
- Prima: [DHCP, DNS e diagnosi](#/lesson/l06). In PowerShell rivedrai `Test-NetConnection` nella [Lezione 10](#/lesson/l10).
- HTTP è la base della sicurezza web: lo ritroverai quando studierai le applicazioni web e i loro errori più comuni.
