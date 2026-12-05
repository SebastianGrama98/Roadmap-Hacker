---
id: l54
order: 54
title: Nmap e Wireshark per la sicurezza
category: F
topics: F12, F13
level: 2
minutes: 180
objectives: Scoprire host e porte di una rete di laboratorio con Nmap | Riconoscere servizi e versioni e leggere gli stati delle porte | Usare Nmap per verificare le regole di un firewall | Trovare credenziali in chiaro in una cattura | Riconoscere una scansione nel traffico | Trasformare i risultati in azioni di difesa
---

Nella Lezione 16 hai usato Wireshark per diagnosticare problemi di rete. Oggi lo usi con gli occhi della sicurezza, insieme a **Nmap**, lo strumento più famoso per scoprire cosa c'è in una rete. Sono strumenti che usano sia gli attaccanti sia i difensori: un sistemista li usa per **verificare** che dalla rete si veda solo ciò che deve essere visibile.

## Perché ti serve

«Quali porte sono davvero aperte sul server?» è una domanda che la configurazione non basta a risolvere: hai visto nella Lezione 51 che Docker può aprire porte che ufw non vede. Nmap risponde guardando dall'esterno, come farebbe un attaccante. Wireshark, invece, mostra cosa viaggia in chiaro e cosa no, e aiuta a riconoscere comportamenti sospetti.

## Spiegazione da zero

::: attenzione Solo nel tuo laboratorio
Nmap e le catture di rete si usano solo su reti e macchine tue o per cui hai un'autorizzazione scritta (Lezione 53). Anche una semplice scansione sulla rete dell'azienda, della scuola o di un vicino è vietata senza permesso. In questa lezione lavori esclusivamente sulla rete `LabServer` delle tue VM.
:::

**Nmap** manda pacchetti verso indirizzi e porte e, dalle risposte, deduce quali host sono accesi, quali porte accettano connessioni e quali programmi le gestiscono.

Ricordi l'handshake TCP della Lezione 9 (SYN, SYN-ACK, ACK)? Nmap lo usa così: manda un SYN; se arriva un SYN-ACK la porta è **aperta**, se arriva un RST è **chiusa**, se non arriva nulla probabilmente un firewall la **filtra**.

## Concetti fondamentali

### Gli stati delle porte

| Stato | Significato |
| --- | --- |
| `open` | un programma accetta connessioni |
| `closed` | l'host risponde, ma nessun programma ascolta su quella porta |
| `filtered` | nessuna risposta: un firewall scarta i pacchetti |

Per un difensore, `filtered` sulle porte che non servono è il risultato desiderato: chi scansiona non impara nemmeno se la porta esiste.

### I comandi essenziali

| Comando | Cosa fa |
| --- | --- |
| `nmap -sn 192.168.60.0/24` | scopre gli host accesi, senza scansionare le porte |
| `nmap 192.168.60.10` | le 1000 porte TCP più comuni |
| `nmap -p 22,80,443 192.168.60.10` | solo le porte indicate |
| `nmap -p- 192.168.60.10` | tutte le 65 535 porte TCP (più lento) |
| `nmap -sV 192.168.60.10` | riconosce servizi e versioni |
| `sudo nmap -sU --top-ports 20 192.168.60.10` | le 20 porte UDP più comuni (lento) |
| `nmap -oN risultato.txt …` | salva il risultato in un file |

Con `sudo`, Nmap usa la scansione **SYN** (più rapida, non completa la connessione); senza, usa la connessione TCP completa. Le versioni rilevate con `-sV` vanno confrontate con le vulnerabilità note (Lezione 39): un servizio vecchio esposto è una priorità.

### Leggere un risultato

```text
Nmap scan report for 192.168.60.10
Host is up (0.00045s latency).
Not shown: 997 filtered tcp ports (no-response)
PORT    STATE SERVICE  VERSION
22/tcp  open  ssh      OpenSSH (protocollo 2.0)
80/tcp  open  http     nginx
443/tcp open  ssl/http nginx
```

997 porte filtrate (il firewall fa il suo lavoro), tre aperte e attese. La domanda del difensore è sempre: **ogni porta aperta ha un motivo documentato?**

### Wireshark con gli occhi della sicurezza

Tre cose da saper trovare in una cattura:

1. **Credenziali in chiaro**: protocolli come HTTP, FTP e Telnet trasmettono nomi utente e password leggibili. Con HTTP e autenticazione *Basic*, l'intestazione `Authorization: Basic …` contiene utente e password solo codificati in Base64, che **non è cifratura**: Wireshark li decodifica da solo.
2. **Una scansione**: molti pacchetti SYN dallo stesso indirizzo verso tante porte diverse in pochi secondi, quasi tutti seguiti da RST. Filtro: `tcp.flags.syn == 1 && tcp.flags.ack == 0`.
3. **Chi parla con chi**: *Statistiche* → *Conversazioni* mostra le coppie di indirizzi e quanti dati si scambiano. Un PC che parla molto con un indirizzo sconosciuto, magari a orari strani, è da indagare.

Filtri utili:

| Filtro | Mostra |
| --- | --- |
| `http.authorization` | richieste HTTP con credenziali |
| `http.request.method == "POST"` | invii di moduli |
| `tcp.flags.reset == 1` | connessioni rifiutate |
| `dns` | le richieste DNS: quali nomi cerca il PC |
| `ip.addr == 192.168.60.10` | tutto il traffico da e verso un host |

## Esempi pratici

Verificare con Nmap una regola del firewall, prima e dopo:

```bash
nmap -p 8082 192.168.60.10
sudo ufw allow 8082/tcp
nmap -p 8082 192.168.60.10
sudo ufw delete allow 8082/tcp
```

Se nessun programma ascolta sulla 8082, prima vedrai `filtered` (il firewall scarta) e dopo `closed` (il firewall lascia passare, ma nessuno risponde). È il modo più rapido per capire se un problema di connessione dipende dal firewall o dal servizio.

## Nella vita reale

::: vitareale
Un'azienda fa eseguire ogni trimestre una scansione autorizzata dei propri indirizzi pubblici. Un giorno compare una porta che nessuno ricordava: un pannello di gestione di un NAS, esposto su Internet da un tecnico per un intervento a distanza due anni prima e mai richiuso, con una versione del firmware piena di vulnerabilità note. Nessun attacco era ancora avvenuto, ma solo per fortuna. La porta viene chiusa, il NAS aggiornato, e la scansione trimestrale diventa un punto fisso del registro delle attività, con il confronto rispetto alla scansione precedente.
:::

## Schema riassuntivo

- Solo sulle tue reti o con autorizzazione scritta.
- Stati: `open`, `closed`, `filtered` (il preferito per le porte inutili).
- `-sn` scoperta host, `-p` porte, `-p-` tutte, `-sV` versioni, `-sU` UDP, `-oN` salva; con `sudo` scansione SYN.
- Ogni porta aperta deve avere un motivo documentato; le versioni si confrontano con le vulnerabilità note.
- Wireshark: credenziali in chiaro (HTTP Basic, FTP, Telnet; Base64 non è cifratura), scansioni (molti SYN, molti RST), *Conversazioni*.
- Filtri: `http.authorization`, `tcp.flags.syn == 1 && tcp.flags.ack == 0`, `tcp.flags.reset == 1`, `dns`.

## Esercizi guidati

::: esercizio stati | Che cosa significa?
Su un server vedi: 22 `open`, 3389 `filtered`, 8080 `closed`. Interpreta ciascuna riga.
::: soluzione
22 aperta: SSH accetta connessioni. 3389 filtrata: un firewall scarta i pacchetti, non sai se il desktop remoto è attivo (bene). 8080 chiusa: il firewall lascia passare ma nessun programma ascolta; meglio sarebbe filtrarla, perché «chiusa» dice comunque a chi scansiona che l'host risponde su quella porta.
::: fine

::: esercizio base64 | Base64 non è cifratura
In una cattura trovi `Authorization: Basic c2ViYTpwcm92YTEyMw==`. Cosa contiene? Prova a decodificarla.
::: suggerimento
In Python: `import base64; base64.b64decode("c2ViYTpwcm92YTEyMw==")`.
::: soluzione
`seba:prova123`: utente e password separati da due punti. Chiunque intercetti il traffico li legge in un secondo. Per questo l'autenticazione Basic si usa solo dentro una connessione HTTPS (Lezione 46).
::: fine

::: esercizio scansione | Riconosci la scansione
In una cattura, l'indirizzo 192.168.60.4 manda in 3 secondi pacchetti SYN alle porte 21, 22, 23, 25, 80, 110, 139, 443, 445, 3389 di 192.168.60.10, che risponde con RST quasi sempre. Cosa sta succedendo?
::: soluzione
Una scansione di porte da 192.168.60.4: tante porte diverse, pochissimo tempo, quasi tutte chiuse. In laboratorio sei tu; in un'azienda sarebbe un segnale da segnalare, soprattutto se l'origine è un PC degli utenti, che potrebbe essere compromesso.
::: fine

## Esercizi autonomi

::: esercizio priorita | Le porte da sistemare
La scansione autorizzata di un server mostra: 22 (OpenSSH aggiornato), 21 (FTP con accesso anonimo), 80 (nginx), 3306 (MySQL), 23 (Telnet). Ordina gli interventi.
::: soluzione
1. **Telnet (23)**: trasmette tutto in chiaro, va spento e sostituito da SSH. 2. **FTP anonimo (21)**: disattivare l'anonimo o il servizio, usare SFTP. 3. **MySQL (3306)**: un database non deve essere raggiungibile dalla rete se non dalle applicazioni che lo usano; firewall o ascolto solo su `127.0.0.1`. 4. **80**: verificare che reindirizzi a HTTPS. 5. **22**: lasciare, ma solo con chiavi e solo dalle reti di amministrazione.
::: fine

::: esercizio docker-nmap | La prova del nove
Come useresti Nmap per verificare il problema della Lezione 51, cioè le porte pubblicate da Docker che aggirano ufw?
::: soluzione
Da un'altra macchina del laboratorio, `nmap -p 8080 192.168.60.10` con il container pubblicato su `8080:80`: la porta risulta `open` anche se ufw non la consente. Dopo averlo ripubblicato su `127.0.0.1:8080:80`, la stessa scansione la mostra `filtered`. È la verifica **dall'esterno** che la Lezione 51 raccomandava.
::: fine

## Laboratorio

Obiettivo: scansionare e osservare il tuo laboratorio da una seconda macchina. Tempo: 120 minuti in due sessioni.

**Parte 1 — la macchina di analisi (20 minuti).** Spegni la VM Ubuntu Desktop. In VirtualBox, nelle sue impostazioni di rete, attiva la **Scheda 2** collegata a *Rete con NAT* → `LabServer`. Riavvia: con `ip -br a` vedi una seconda interfaccia con un indirizzo `192.168.60.x` assegnato dal DHCP. Installa gli strumenti: `sudo apt install nmap wireshark`. Quando l'installazione chiede se gli utenti non amministratori possono catturare pacchetti, rispondi **Sì**; poi aggiungi il tuo utente al gruppo: `sudo usermod -aG wireshark $USER`, esci e rientra.

**Parte 2 — Nmap (45 minuti).**

1. `nmap -sn 192.168.60.0/24`: quali host trovi? Riconosci il router virtuale, il server e la VM stessa.
2. `nmap 192.168.60.10`, poi `nmap -sV 192.168.60.10`. Confronta con le porte che hai aperto con ufw nelle Lezioni 42 e 46.
3. `nmap -p- 192.168.60.10 -oN scansione-completa.txt`: ci sono porte inattese?
4. Esegui l'esempio pratico con la porta 8082: osserva il passaggio da `filtered` a `closed`.
5. Avvia sul server il container della Lezione 51 con `-p 8080:80` e scansiona la 8080; poi ripubblicalo su `127.0.0.1` e ripeti.

**Parte 3 — Wireshark (40 minuti).** Avvia Wireshark sulla seconda interfaccia (quella su `LabServer`).

6. **Credenziali in chiaro**: dalla VM Desktop esegui `curl -u seba:prova123 http://192.168.60.10/`. Ferma la cattura, filtra `http.authorization` e trova utente e password nei dettagli del pacchetto.
7. Ripeti con HTTPS: `curl -k -u seba:prova123 https://192.168.60.10/` (`-k` accetta il certificato autofirmato del tuo laboratorio). Riesci a vedere le credenziali? Cosa vedi invece?
8. **La scansione vista da sotto**: avvia una nuova cattura, lancia `nmap 192.168.60.10` e applica il filtro dei SYN. Poi *Statistiche* → *Conversazioni*.
9. Sul server, con `ufw logging on`, trova le stesse prove nei log (Lezione 49).

**Parte 4 — il report (15 minuti).** Nel quaderno di sicurezza (Lezione 53): porte trovate, motivo di ciascuna, porte da chiudere, cosa hai visto in chiaro e cosa no. È il primo pezzo del progetto P12.

::: esercizio lab-nmap | Le domande del laboratorio
Rispondi: perché al punto 7 non vedi le credenziali? Al punto 9, quali campi del log ti dicono che si tratta di una scansione?
::: soluzione
Al punto 7 la richiesta HTTP, con l'intestazione `Authorization`, viaggia dentro TLS: Wireshark mostra l'handshake (con il nome del server e il certificato) e poi solo *Application Data* cifrati. Al punto 9 molte righe `UFW BLOCK` con lo stesso `SRC`, lo stesso `DST` e valori di `DPT` sempre diversi in pochi secondi: è la firma di una scansione di porte.
::: fine

## Verifica finale

::: quiz l54

## Collegamenti

- Argomenti: [Nmap](#/topic/F12), [Wireshark per la sicurezza](#/topic/F13). Progetto: [P12 · Laboratorio di cybersecurity](#/project/P12).
- Prima: [TCP e UDP](#/lesson/l09), [Wireshark](#/lesson/l16), [firewall](#/lesson/l49), [Docker](#/lesson/l51), [laboratori di sicurezza](#/lesson/l53).
- Dopo: [attacchi di rete e contromisure](#/lesson/l55).
