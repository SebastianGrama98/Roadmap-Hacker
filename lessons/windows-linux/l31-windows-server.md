---
id: l31
order: 31
title: Windows Server: installazione, ruoli e gestione
category: C
topics: C13
level: 2
minutes: 180
objectives: Spiegare le differenze tra Windows Server e Windows client | Scegliere tra Server Core ed Esperienza desktop | Installare Windows Server in valutazione in una macchina virtuale | Fare la configurazione iniziale: nome, indirizzo IP fisso, aggiornamenti | Aggiungere ruoli e funzionalità con Server Manager e PowerShell | Mettere in servizio un file server di prova
---

Fino a oggi hai lavorato su PC. Da questa lezione sali di livello: **Windows Server**, il sistema su cui girano i servizi di quasi tutte le aziende italiane che usano Microsoft. È la base per Active Directory, il tema della prossima lezione e una delle competenze più richieste negli annunci per tecnici e sistemisti junior.

## Perché ti serve

Anche in helpdesk ti capiterà di collegarti a un server per riavviare un servizio, controllare lo spazio dei dischi o leggere un registro eventi. Per un sistemista junior, installare e configurare un server è lavoro di tutti i giorni. E averlo fatto in laboratorio, documentandolo, è un punto forte del portfolio (progetto P07).

## Spiegazione da zero

Windows Server condivide con Windows 11 gran parte del sistema: stesso Esplora file, stessi comandi, stesso PowerShell. La differenza è nello scopo: un server è pensato per **offrire servizi** a molti utenti e computer, tutto il giorno, ogni giorno. Per questo include **ruoli** che un PC non ha, come il controller di dominio, il server DNS e DHCP, il file server su larga scala, l'hypervisor Hyper-V.

Microsoft offre una **versione di valutazione** gratuita a tempo di Windows Server, scaricabile dall'Evaluation Center: è legale e pensata proprio per laboratori e prove.

## Concetti fondamentali

### Edizioni e tipi di installazione

- **Edizioni**: *Standard* (la più diffusa nelle piccole e medie aziende) e *Datacenter* (per ambienti con molte macchine virtuali). Le licenze reali sono più complesse e dipendono dai core del server: in azienda se ne occupa chi gestisce gli acquisti, con il fornitore.
- **Esperienza desktop** (*Desktop Experience*): con l'interfaccia grafica, come un PC. La più comoda per imparare.
- **Server Core**: senza interfaccia grafica, solo riga di comando e lo strumento di configurazione `sconfig`. Usa meno risorse, ha meno componenti da aggiornare e quindi una **superficie d'attacco** più piccola. Si amministra a distanza.

### Le risorse per il laboratorio

Per una VM con Esperienza desktop sono ragionevoli: 2 processori virtuali, **4 GB di RAM** (3 GB come minimo pratico), un disco dinamico da 60 GB. La VM del server più una VM client Windows 11 richiedono insieme circa 8 GB: per questo per il laboratorio di dominio della prossima lezione è consigliato un PC con **16 GB di RAM**. Con 8 GB si può fare tutto il lavoro sul server, aggiungendo il client in un secondo momento.

### La configurazione iniziale

Le prime cose da fare su ogni server, sempre nello stesso ordine:

1. **nome del server** significativo (per esempio `SRV-DC01`), non quello casuale proposto;
2. **indirizzo IP fisso**: i client devono sempre trovarlo allo stesso indirizzo (e un controller di dominio sarà anche il loro DNS);
3. **fuso orario** e ora corretti;
4. **aggiornamenti**;
5. solo dopo, **ruoli** e servizi.

### Server Manager, ruoli e funzionalità

**Server Manager** si apre da solo all'accesso. Da *Gestione* → *Aggiungi ruoli e funzionalità* installi:

- i **ruoli**: i servizi principali (Servizi di dominio Active Directory, DNS, DHCP, File server, Hyper-V, IIS per i siti web…);
- le **funzionalità**: componenti di supporto (Backup di Windows Server, strumenti di amministrazione, client Telnet…).

Lo stesso si fa da PowerShell:

| Comando | Cosa fa |
| --- | --- |
| `Get-WindowsFeature` | elenca ruoli e funzionalità, con quelli installati segnati |
| `Install-WindowsFeature FS-FileServer -IncludeManagementTools` | installa il ruolo di file server con i suoi strumenti |
| `Rename-Computer -NewName SRV-DC01 -Restart` | rinomina e riavvia |
| `New-NetIPAddress` e `Set-DnsClientServerAddress` | indirizzo fisso e DNS da riga di comando |

### Amministrare a distanza

I server veri stanno in una sala macchine o nel cloud: non ci si siede davanti. Si amministrano con **Desktop remoto** (Lezione 30), con **PowerShell remoto** e con gli strumenti di amministrazione installati sul PC del tecnico, come Windows Admin Center, un'interfaccia web gratuita di Microsoft. Il principio non cambia: accessi protetti, solo dalla rete interna o tramite VPN.

### Buone pratiche

- Un server, **pochi ruoli**: ogni servizio in più è una cosa in più che può rompersi o essere attaccata. Con la virtualizzazione si separano i ruoli in VM diverse.
- **Niente navigazione e niente posta** sui server: si usano solo per amministrarli.
- **Snapshot o backup** prima di ogni modifica importante (Lezione 30).
- **Documentare**: nome, indirizzo, ruoli, password custodite nel gestore aziendale, data di installazione.

## Esempi pratici

La configurazione di rete di un server da PowerShell (adatta indirizzi e nome della scheda a quelli della tua VM; li vedi con `Get-NetIPConfiguration`):

```powershell
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 192.168.50.10 -PrefixLength 24 -DefaultGateway 192.168.50.1
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses 192.168.50.1
Get-NetIPConfiguration
```

`PrefixLength 24` è la notazione CIDR della Lezione 4: equivale alla maschera 255.255.255.0.

## Nella vita reale

::: vitareale
In un'azienda di 25 persone il vecchio server fa tutto: file, stampe, gestionale, posta e anche da PC per scaricare i documenti dei fornitori. Un giorno un allegato infetto aperto proprio sul server cifra tutto. Il nuovo progetto del tecnico: un server fisico con due macchine virtuali (una per il dominio e i file, una per il gestionale), niente posta né navigazione sui server, backup secondo la regola 3-2-1. Stessa spesa di prima, rischi molto più bassi.
:::

## Schema riassuntivo

- Windows Server = servizi per molti utenti; ruoli che un PC non ha.
- Valutazione gratuita a tempo dall'Evaluation Center di Microsoft per i laboratori.
- Esperienza desktop (comoda) o Server Core (leggera, superficie d'attacco ridotta, `sconfig`).
- Prima: nome, IP fisso, ora, aggiornamenti. Poi i ruoli.
- Server Manager o `Install-WindowsFeature` per ruoli e funzionalità.
- Amministrazione a distanza: Desktop remoto, PowerShell remoto, Windows Admin Center, via rete interna o VPN.
- Pochi ruoli per server, niente posta e navigazione, backup prima delle modifiche, documentazione.

## Esercizi guidati

::: esercizio core | Core o desktop?
Per ciascun caso scegli tra Server Core ed Esperienza desktop: (a) il tuo primo laboratorio; (b) un server DNS in un'azienda con un sistemista esperto; (c) un server dove gira un vecchio gestionale che richiede l'interfaccia grafica.
::: soluzione
(a) Esperienza desktop: per imparare vedi ruoli e strumenti. (b) Server Core: pochi componenti, meno aggiornamenti, meno superficie d'attacco, amministrato a distanza. (c) Esperienza desktop, perché il programma la richiede.
::: fine

::: esercizio ordine | La sequenza giusta
Metti in ordine: installare il ruolo DNS, impostare l'IP fisso, installare gli aggiornamenti, rinominare il server, scattare uno snapshot.
::: soluzione
Rinominare il server, impostare l'IP fisso, installare gli aggiornamenti, scattare uno snapshot (punto di ripristino pulito), installare il ruolo DNS. Il nome e l'indirizzo vanno decisi prima dei ruoli, perché molti servizi li registrano.
::: fine

::: esercizio ruolo-funzionalita | Ruolo o funzionalità?
Classifica: Servizi di dominio Active Directory, Backup di Windows Server, DHCP, Hyper-V, strumenti di amministrazione remota.
::: soluzione
Ruoli: Servizi di dominio Active Directory, DHCP, Hyper-V. Funzionalità: Backup di Windows Server, strumenti di amministrazione remota.
::: fine

## Esercizi autonomi

::: esercizio ip-fisso | Perché l'IP fisso?
Spiega in tre righe cosa succederebbe se il server che fa da DNS e da file server ricevesse un indirizzo diverso dal DHCP dopo un riavvio.
::: soluzione
I client continuerebbero a cercare il DNS e le cartelle condivise al vecchio indirizzo: niente nomi risolti, niente accesso ai file, e in un dominio niente accessi degli utenti. Un server deve avere un indirizzo fisso (o una prenotazione DHCP stabile, mai per un controller di dominio).
::: fine

::: esercizio pochi-ruoli | Il server tuttofare
Il titolare vuole risparmiare: «Mettiamo dominio, file, gestionale, posta e antivirus centralizzato sullo stesso server, e ci navighiamo anche». Rispondi con tre argomenti e una proposta.
::: soluzione
1. Un solo guasto o aggiornamento sbagliato ferma tutti i servizi insieme. 2. Navigazione e posta sul server portano malware proprio dove stanno i dati più importanti. 3. Più ruoli significa più superficie d'attacco e aggiornamenti più complicati. Proposta: un server fisico con virtualizzazione, i ruoli separati in VM, e la navigazione solo dai PC.
::: fine

## Laboratorio

Obiettivo: installare Windows Server in valutazione in VirtualBox, configurarlo e mettere in servizio un file server di prova. Tempo: 120 minuti. Controlla prima la RAM del PC (Lezione 14).

**Parte 1 — la VM (40 minuti).**

1. Scarica dall'**Evaluation Center** di Microsoft l'immagine ISO di Windows Server (la versione più recente disponibile, in italiano o in inglese). Ti chiede alcuni dati di registrazione.
2. In VirtualBox crea una nuova VM: tipo Windows, la versione di Windows Server corrispondente, 2 processori, 4 GB di RAM (3 se il PC ne ha 8), disco dinamico da 60 GB. Se VirtualBox propone l'installazione automatica (*non presidiata*), disattivala: vuoi vedere e scegliere tu ogni passaggio.
3. Rete della VM: per ora lascia **NAT**. Nella prossima lezione la sposterai su una rete interna insieme al client.
4. Avvia e installa scegliendo l'edizione **Standard Evaluation (Esperienza desktop)**. Imposta una password robusta per l'Administrator e annotala nel tuo gestore di password.

**Parte 2 — la configurazione iniziale (40 minuti).** Da PowerShell come amministratore, oppure dalla sezione *Server locale* di Server Manager:

5. Rinomina il server in `SRV-DC01` e riavvia.
6. Installa gli aggiornamenti (Impostazioni → Windows Update) e riavvia quante volte serve.
7. Controlla fuso orario e ora.
8. Spegni la VM e scatta uno **snapshot** chiamato «Server pulito»: sarà il punto di partenza della prossima lezione.

L'indirizzo fisso lo imposterai nella prossima lezione, quando la VM sarà sulla rete interna del laboratorio.

**Parte 3 — un file server (40 minuti).**

9. Installa il ruolo: `Install-WindowsFeature FS-FileServer -IncludeManagementTools`.
10. Crea la cartella `C:\Dati\Comune`, condividila come nella Lezione 25 e controlla in Server Manager → *Servizi file e archiviazione* → *Condivisioni*.
11. Esegui `Get-WindowsFeature | Where-Object Installed` e annota i ruoli e le funzionalità installati.
12. Apri il **registro eventi** del server e trova gli eventi dell'installazione del ruolo.

::: esercizio lab-server | La scheda del server
Scrivi la scheda di documentazione del server che hai creato.
::: soluzione
Una scheda minima: nome (SRV-DC01), sistema ed edizione (Windows Server Standard in valutazione, con la data di scadenza), risorse della VM (processori, RAM, disco), rete (per ora NAT, poi interna con IP fisso), ruoli installati (File server), cartelle condivise e permessi, dove è custodita la password, snapshot disponibili, data e autore dell'installazione. È la prima pagina del progetto P07.
::: fine

## Verifica finale

::: quiz l31

## Collegamenti

- Argomento: [Windows Server](#/topic/C13).
- Prima: [la VM della Lezione 1](#/lesson/l01), [permessi e condivisioni](#/lesson/l25), [server e backup](#/lesson/l30).
- Dopo: [Active Directory](#/lesson/l32). Progetto collegato: [P07 · Mini dominio Active Directory in laboratorio](#/project/P07).
