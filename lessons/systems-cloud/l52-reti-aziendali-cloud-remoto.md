---
id: l52
order: 52
title: Reti aziendali, cloud e amministrazione remota
category: I
topics: I04, I08, I10
level: 2
minutes: 210
objectives: Disegnare la rete di una piccola azienda con zone e VLAN | Scrivere un piano di indirizzamento e un inventario | Distinguere IaaS, PaaS e SaaS e la responsabilità condivisa | Riconoscere le voci di costo del cloud e come tenerle sotto controllo | Amministrare a distanza con SSH e PowerShell in sicurezza | Applicare le regole di base dell'accesso privilegiato
---

Questa lezione chiude la Fase 3 mettendo insieme i pezzi: VLAN, routing, firewall, Wi-Fi, VPN, server e container. Come si combinano nella rete di una vera piccola azienda? Cosa cambia quando una parte dei servizi sta nel **cloud**? E come si amministra tutto **a distanza** senza aprire porte pericolose? È anche la lezione del progetto **P11 «Rete aziendale simulata»**.

## Perché ti serve

Al colloquio per un ruolo di sistemista o tecnico di rete, la domanda «Disegnami la rete di un'azienda di 50 persone» è un classico: chi sa rispondere con zone, VLAN e motivazioni fa una grande impressione. Il cloud è ormai parte di quasi ogni azienda, almeno con Microsoft 365, e l'amministrazione remota è il modo normale di lavorare: raramente sarai fisicamente davanti al server.

## Spiegazione da zero

Una rete aziendale non è un insieme di cavi, ma un **progetto**: decide quali gruppi di dispositivi esistono, come si parlano, come si raggiunge Internet, come si lavora da fuori e come si recupera tutto se qualcosa si rompe. Le scelte vanno **documentate**, altrimenti dopo un anno nessuno sa più perché una regola esiste.

Il **cloud** è l'uso di risorse informatiche (server, archiviazione, applicazioni) di un fornitore, via Internet, pagando in base all'uso invece di comprare e gestire l'hardware.

## Concetti fondamentali

### L'architettura tipica di una piccola azienda

Dall'esterno verso l'interno:

1. **connessione Internet** (meglio due, di operatori diversi, se il lavoro non può fermarsi);
2. **firewall** perimetrale, con la **DMZ** per eventuali servizi esposti e la **VPN** per l'accesso remoto;
3. **switch principale** (*core*) di livello 3, che instrada tra le VLAN;
4. **switch di accesso** ai piani o nei reparti, collegati al core con trunk;
5. **access point** Wi-Fi collegati in trunk, con SSID per impiegati e ospiti.

E le zone, ciascuna nella sua VLAN, con le regole della Lezione 49:

| VLAN | Zona | Esempio di rete |
| --- | --- | --- |
| 10 | Utenti | 10.10.10.0/24 |
| 20 | Server | 10.10.20.0/24 |
| 30 | Stampanti e dispositivi | 10.10.30.0/24 |
| 40 | Telefonia (VoIP) | 10.10.40.0/24 |
| 50 | Ospiti | 10.10.50.0/24 |
| 99 | Gestione degli apparati | 10.10.99.0/24 |

Un **piano di indirizzamento** leggibile (qui il terzo ottetto ricorda il numero della VLAN) evita errori e fa capire al volo dove sta un indirizzo. Per ogni rete si decide: gateway (di solito il primo indirizzo), intervallo DHCP, indirizzi statici riservati a server e apparati.

La **documentazione** minima: lo schema della rete, il piano di indirizzamento, l'inventario degli apparati (modello, numero di serie, posizione, versione del firmware, scadenza della garanzia), le regole del firewall con i motivi, le procedure di backup e ripristino. Le password non stanno nella documentazione, ma in un gestore di password aziendale.

### Il cloud: IaaS, PaaS, SaaS

| Modello | Cosa ti dà il fornitore | Cosa gestisci tu | Esempi |
| --- | --- | --- | --- |
| **IaaS** | macchine virtuali, reti, dischi | sistema operativo, aggiornamenti, applicazioni, dati | una VM Linux in Azure o in AWS |
| **PaaS** | una piattaforma pronta (database gestito, hosting di applicazioni) | l'applicazione e i dati | un database gestito dal fornitore |
| **SaaS** | l'applicazione finita | utenti, configurazione, dati | Microsoft 365, un CRM online |

Il principio chiave è la **responsabilità condivisa**: il fornitore protegge l'infrastruttura, ma la configurazione, gli account e i dati restano del cliente. Una VM nel cloud non aggiornata, un archivio di file lasciato pubblico per errore, un amministratore senza MFA sono problemi **tuoi**, non del fornitore. E anche con il SaaS i dati vanno protetti: cancellazioni accidentali, ransomware che si sincronizza, account compromessi.

### I costi del cloud

Il cloud si paga a consumo, e questo è insieme il vantaggio e il rischio. Le voci tipiche: tempo di accensione delle VM e loro dimensione, spazio occupato, **traffico in uscita** dal cloud, servizi gestiti, licenze. Errori classici: risorse di prova dimenticate accese, dischi e indirizzi pubblici rimasti dopo aver cancellato una VM, VM sovradimensionate.

Le difese: **budget con avvisi** impostati fin dal primo giorno, etichette (*tag*) che dicono a chi appartiene ogni risorsa, spegnimento automatico delle macchine di prova, revisione mensile della fattura. I prezzi cambiano e dipendono da regione e contratto: si consultano sempre i calcolatori ufficiali dei fornitori, con la data.

C'è poi la scelta della **regione**: dove stanno fisicamente i dati conta anche per gli obblighi di protezione dei dati personali (GDPR).

### Amministrare a distanza in sicurezza

Le regole d'oro:

- **niente servizi di amministrazione esposti su Internet**: RDP e SSH si raggiungono attraverso la VPN o un server intermedio dedicato (*bastion host* o *jump host*), protetto e controllato;
- **chiavi e MFA**, mai solo password (Lezioni 42 e 47);
- **account amministrativi separati** e con i permessi minimi, e accessi **registrati**;
- per i server fisici, la scheda di **gestione fuori banda** (iDRAC su Dell, iLO su HPE) permette di accendere, spegnere e vedere la console anche a sistema bloccato: va in una VLAN di gestione, mai su Internet.

Strumenti:

| Strumento | Per |
| --- | --- |
| **SSH** con `~/.ssh/config` e `ssh -J` (salto attraverso un jump host) | server Linux e apparati di rete |
| **PowerShell Remoting** (`Enter-PSSession`, `Invoke-Command`) | server e PC Windows, anche molti insieme |
| **Desktop remoto (RDP)** | quando serve l'interfaccia grafica, sempre dietro VPN o gateway |
| **RMM** (strumenti di monitoraggio e gestione remota) | aziende di assistenza che gestiscono i PC di molti clienti |
| **Gestione della configurazione** (per esempio Ansible) | applicare la stessa configurazione a decine di server |

Il file `~/.ssh/config` evita di ricordare porte e utenti:

```text
Host srv-lab
    HostName 127.0.0.1
    Port 2223
    User seba
    IdentityFile ~/.ssh/id_ed25519

Host server-interno
    HostName 10.10.20.15
    User seba
    ProxyJump bastion.example.com
```

Ora basta `ssh srv-lab`. Il secondo blocco passa automaticamente dal jump host per raggiungere un server interno.

PowerShell Remoting su più computer in un colpo solo:

```powershell
Invoke-Command -ComputerName SRV01, SRV02 -ScriptBlock { Get-Service Spooler | Select-Object Status, Name }
Enter-PSSession -ComputerName SRV01
```

Funziona di serie tra computer dello stesso dominio, sulle reti consentite dal firewall.

## Esempi pratici

Il controllo veloce di più server Linux da una sola postazione, con un ciclo Bash (Lezione 43) e il file `~/.ssh/config`:

```bash
for h in srv-lab; do
    echo "== $h"
    ssh "$h" 'hostname; uptime; df -h / | tail -n 1'
done
```

Con dieci server basta aggiungere i nomi all'elenco. Quando i server diventano molti, o le modifiche devono essere identiche ovunque, si passa a uno strumento di gestione della configurazione.

## Nella vita reale

::: vitareale
Una società di servizi con 40 dipendenti lascia il desktop remoto del server raggiungibile da Internet «per comodità del consulente esterno». Per mesi i log mostrano migliaia di tentativi di accesso. Un venerdì sera uno riesce, con una password riusata: il lunedì i file sono cifrati. Nella ricostruzione, il nuovo responsabile IT rifà la rete come un progetto: VPN con MFA per tutti gli accessi da fuori, consulente compreso; VLAN e firewall tra utenti, server e gestione; backup in una zona isolata e una copia fuori sede; un inventario e uno schema aggiornati. E una regola semplice scritta in testa alla documentazione: nessun servizio di amministrazione esposto su Internet, nessuna eccezione senza autorizzazione scritta.
:::

## Schema riassuntivo

- Rete aziendale: Internet (anche doppia), firewall con DMZ e VPN, core di livello 3, switch di accesso in trunk, access point.
- Zone in VLAN: utenti, server, dispositivi, VoIP, ospiti, gestione; regole tra zone.
- Piano di indirizzamento leggibile; documentazione: schema, IP, inventario, regole con motivi, backup. Password nel gestore, non nei documenti.
- IaaS (gestisci dal sistema operativo in su), PaaS (gestisci applicazione e dati), SaaS (gestisci utenti, configurazione, dati). Responsabilità condivisa.
- Costi: a consumo, traffico in uscita, risorse dimenticate; budget con avvisi, tag, spegnimenti automatici. Regione e GDPR.
- Amministrazione remota: niente gestione esposta su Internet; VPN o jump host; chiavi e MFA; account separati; gestione fuori banda in VLAN dedicata.
- `~/.ssh/config`, `ProxyJump`, `Invoke-Command`, `Enter-PSSession`, RMM, Ansible.

## Esercizi guidati

::: esercizio modello | IaaS, PaaS o SaaS?
Classifica: (a) una VM Windows Server in Azure su cui installi il gestionale; (b) Microsoft 365; (c) un database gestito dal fornitore cloud, di cui non vedi il sistema operativo.
::: soluzione
(a) IaaS: il sistema operativo e i suoi aggiornamenti sono tuoi. (b) SaaS: usi l'applicazione finita, gestisci utenti, configurazione e dati. (c) PaaS: il fornitore gestisce piattaforma e aggiornamenti del database, tu gestisci gli schemi, i dati e gli accessi.
::: fine

::: esercizio responsabilita | Di chi è la colpa?
Un archivio di file nel cloud, contenente fatture dei clienti, risulta leggibile da chiunque conosca l'indirizzo. Il fornitore ha sbagliato?
::: soluzione
No: è un errore di **configurazione** del cliente. Nella responsabilità condivisa, il fornitore garantisce l'infrastruttura e offre gli strumenti per proteggere i dati; chi decide i permessi di accesso è il cliente. Serve correggere subito i permessi, verificare nei log chi ha scaricato i file e valutare con il responsabile se si tratta di una violazione dei dati da notificare.
::: fine

::: esercizio piano | Il piano di indirizzamento
Con lo schema delle VLAN dei concetti fondamentali, quale indirizzo daresti al gateway della VLAN ospiti, e quale intervallo DHCP alla VLAN utenti, riservando i primi 20 indirizzi?
::: soluzione
Gateway della VLAN ospiti: `10.10.50.1`. DHCP della VLAN utenti: da `10.10.10.21` a `10.10.10.254`, riservando `10.10.10.1` per il gateway e gli indirizzi fino al `.20` per dispositivi con indirizzo statico.
::: fine

## Esercizi autonomi

::: esercizio rdp | Il consulente esterno
Un consulente chiede di poter accedere al server via desktop remoto «aprendo la porta 3389 sul router, tanto la password è complicata». Cosa proponi in alternativa?
::: soluzione
Un account **personale** per il consulente, con permessi limitati a ciò che deve fare, accesso tramite **VPN con MFA** (o un gateway per il desktop remoto), possibilmente abilitato solo nelle finestre di intervento concordate, e con accessi registrati. La porta 3389 esposta su Internet è uno dei punti d'ingresso più sfruttati dai gruppi ransomware: una password complicata non basta contro password riusate, rubate o vulnerabilità del servizio.
::: fine

::: esercizio costo | La fattura che cresce
La fattura cloud di un cliente è raddoppiata in due mesi senza nuovi progetti. Cosa controlli?
::: soluzione
Il dettaglio dei costi per risorsa e per servizio: VM di prova lasciate accese, dischi e snapshot rimasti dopo la cancellazione delle VM, indirizzi IP pubblici non usati, traffico in uscita aumentato (un backup verso l'esterno?), dimensioni delle VM aumentate. Poi si impostano budget e avvisi, si etichettano le risorse con il responsabile e si programma una revisione mensile.
::: fine

## Laboratorio

Obiettivo: il progetto P11 sulla carta e in Packet Tracer, e l'amministrazione remota del tuo laboratorio. Tempo: 150 minuti in due sessioni.

**Parte 1 — il progetto della rete (50 minuti).** Un'azienda immaginaria, «Officine Esempio», ha 35 dipendenti su due piani, un magazzino, un server, stampanti, telefoni VoIP, Wi-Fi per impiegati e ospiti, e quattro persone che lavorano spesso da casa.

1. Disegna lo schema (su carta, con un programma di diagrammi o in Packet Tracer): Internet, firewall, core, switch di piano, access point, server.
2. Scrivi il piano di indirizzamento: VLAN, rete, gateway, intervallo DHCP, indirizzi statici.
3. Scrivi la tabella dei flussi consentiti tra le zone (Lezione 49).
4. Decidi come lavorano i dipendenti da casa e come accede il consulente esterno.

**Parte 2 — la simulazione (40 minuti).** In Packet Tracer, realizza una parte del progetto: uno switch di livello 3 (modello 3560) come core, con le interfacce virtuali delle VLAN (`interface vlan 10`, `ip address …`, e il comando `ip routing` per attivare l'instradamento), due switch di accesso in trunk, almeno tre VLAN con un PC ciascuna e un server. Verifica che le VLAN comunichino solo come previsto dalla tua tabella, con un'ACL sul core.

**Parte 3 — amministrazione remota (40 minuti).**

5. Sul PC crea il file `~/.ssh/config` (in Windows è `C:\Users\tuonome\.ssh\config`) con il blocco `srv-lab` degli esempi e prova `ssh srv-lab`.
6. Esegui il ciclo degli esempi pratici in Git Bash o adattalo in PowerShell: `ssh srv-lab 'hostname; uptime'`.
7. Se hai la VM Windows Server della Lezione 31 con il client nel dominio, prova `Invoke-Command -ComputerName` dal server verso il client con un comando innocuo (`Get-Service Spooler`).

**Parte 4 — il README del P11 (20 minuti).** Schema, piano di indirizzamento, flussi, scelte motivate (perché quella VLAN, perché la VPN con MFA, dove vanno i backup), cosa hai simulato e cosa no. Nessun dato di aziende reali.

::: esercizio lab-p11 | Le domande del laboratorio
Rispondi: perché sullo switch di livello 3 serve il comando `ip routing`? Quale zona del tuo progetto ha le regole più restrittive, e perché?
::: soluzione
Uno switch di livello 3 di serie si comporta come uno switch normale: `ip routing` attiva l'instradamento tra le interfacce virtuali delle VLAN, facendogli fare il lavoro che nella Lezione 48 faceva il router con le sottointerfacce. Le regole più restrittive di solito sono quelle della zona **ospiti** (solo Internet) e della zona di **gestione** (raggiungibile solo dalle postazioni degli amministratori): la prima perché i dispositivi sono sconosciuti, la seconda perché da lì si controlla tutta la rete.
::: fine

## Verifica finale

::: quiz l52

## Collegamenti

- Argomenti: [Reti aziendali](#/topic/I04), [Cloud computing](#/topic/I08), [Amministrazione remota](#/topic/I10). Progetto: [P11 · Rete aziendale simulata](#/project/P11).
- Prima: [Microsoft 365](#/lesson/l33), [VLAN e routing](#/lesson/l48), [firewall](#/lesson/l49), [VPN](#/lesson/l50), [Docker](#/lesson/l51).
- Risorse: [Microsoft Learn e altre risorse](#/resources).
