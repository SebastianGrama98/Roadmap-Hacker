---
id: l32
order: 32
title: Active Directory: dominio, utenti, gruppi e criteri
category: C
topics: C14
level: 2
minutes: 240
objectives: Spiegare dominio, controller di dominio, foresta e unità organizzative | Promuovere un server a controller di dominio | Creare utenti, gruppi e unità organizzative con la console e con PowerShell | Risolvere i ticket più comuni: reset della password, account bloccato, account disattivato | Collegare un PC al dominio e capire il ruolo del DNS | Creare e applicare un criterio di gruppo | Applicare le buone pratiche di sicurezza degli account amministrativi
---

**Active Directory** (AD) è il cuore della gestione di quasi tutte le aziende che usano Windows: chi può accedere, a quali PC, a quali cartelle, con quali regole. Negli annunci per helpdesk e sistemista junior compare continuamente, spesso tra i requisiti graditi. Oggi costruisci un dominio vero nel tuo laboratorio.

## Perché ti serve

I ticket più frequenti in un'azienda con dominio sono proprio di AD: «ho dimenticato la password», «mi dice account bloccato», «il nuovo assunto non ha l'accesso». Saperli risolvere in un minuto, e capire perché succedono, ti rende operativo dal primo giorno. E in sicurezza AD è il bersaglio principale degli attacchi nelle reti aziendali: chi lo controlla controlla tutto.

## Spiegazione da zero

Senza dominio, ogni PC ha i suoi utenti locali: con 30 PC e 30 persone, gli account da gestire sono centinaia. Con un **dominio**, gli account stanno in un unico archivio centrale e ogni persona entra con le stesse credenziali su qualsiasi PC dell'azienda.

L'archivio centrale è **Active Directory**, e il server che lo ospita è il **controller di dominio** (DC). Di solito i controller sono almeno due, per non fermare tutto se uno si guasta. Il DC fa anche da **DNS** per i client: è così che i PC trovano il dominio.

## Concetti fondamentali

### Le parole di AD

| Termine | Significato |
| --- | --- |
| **Dominio** | il confine di gestione, con un nome DNS come `lab.example.com` |
| **Controller di dominio** | il server che ospita AD e verifica gli accessi |
| **Foresta** | l'insieme di uno o più domini; il primo dominio crea la foresta |
| **Unità organizzativa** (OU) | una «cartella» per ordinare utenti, gruppi e computer, a cui applicare criteri e deleghe |
| **Oggetto** | ogni elemento di AD: utente, gruppo, computer, stampante |
| **Criterio di gruppo** (GPO) | un insieme di impostazioni applicate in automatico a utenti e computer |

### Utenti e gruppi

Ogni utente ha un nome di accesso (per esempio `mrossi`, o nella forma `mrossi@lab.example.com`), una password, uno stato (attivo o disattivato) e l'appartenenza ai gruppi.

I gruppi di **sicurezza** servono a dare permessi; quelli di **distribuzione** solo a liste di posta. Per l'ambito, la regola più diffusa si chiama **AGDLP**: gli **A**ccount vanno nei gruppi **G**lobali (per ruolo: «Contabilità»), i gruppi globali vanno nei gruppi **D**omain **L**ocal (per risorsa: «Cartella Fatture – Modifica»), e i **P**ermessi si danno a questi ultimi. È la Lezione 25 portata in grande.

### Gli strumenti

| Strumento | A cosa serve |
| --- | --- |
| **Utenti e computer di Active Directory** (`dsa.msc`) | utenti, gruppi, computer, OU |
| **Gestione Criteri di gruppo** (`gpmc.msc`) | creare e collegare i criteri |
| **DNS** (`dnsmgmt.msc`) | le zone del dominio |
| **Centro di amministrazione di Active Directory** | console più recente, con la cronologia dei comandi PowerShell corrispondenti |
| Modulo **ActiveDirectory** di PowerShell | tutto da riga di comando, anche in serie |

### I ticket di tutti i giorni

| Richiesta | Console | PowerShell |
| --- | --- | --- |
| Password dimenticata | tasto destro sull'utente → **Reimposta password**, con «L'utente deve cambiare la password all'accesso successivo» | `Set-ADAccountPassword -Identity mrossi -Reset` |
| Account bloccato | Proprietà → *Account* → **Sblocca account** | `Unlock-ADAccount -Identity mrossi` |
| Chi è bloccato? | | `Search-ADAccount -LockedOut` |
| Dipendente che lascia l'azienda | **Disabilita account** (non eliminarlo subito) | `Disable-ADAccount -Identity mrossi` |
| Accesso a una cartella | aggiungere l'utente al gruppo giusto | `Add-ADGroupMember -Identity Contabilita -Members mrossi` |

L'**account bloccato** è diverso dalla password dimenticata: dopo un certo numero di tentativi sbagliati (stabilito da un criterio), AD blocca l'account per proteggerlo dagli attacchi a forza di tentativi. Sul controller di dominio l'evento di blocco è il **4740**. Un account che si blocca di continuo può dipendere da una vecchia password salvata su un telefono o in un programma, ma anche da un attacco: va sempre capito il perché.

Come sempre, prima di un reset: **verifica dell'identità** (Lezione 21).

### Collegare un PC al dominio

1. Il PC deve avere **Windows Pro, Enterprise o Education**: la versione Home non può entrare in un dominio.
2. Il PC deve usare come **DNS il controller di dominio**. È l'errore più comune: con un DNS pubblico il PC non trova il dominio.
3. Da Impostazioni → *Account* → *Accedi a lavoro o istituto*, oppure con `Add-Computer -DomainName lab.example.com -Restart`, usando le credenziali di un account autorizzato.
4. Dopo il riavvio si accede con un utente del dominio.

### I criteri di gruppo

Un **GPO** si crea in `gpmc.msc` e si **collega** a un dominio o a una OU: vale per gli utenti e i computer che stanno lì sotto. Esempi: la regola delle password e del blocco degli account, le unità di rete mappate, lo sfondo aziendale, il blocco del Pannello di controllo per certi utenti, le impostazioni del firewall.

I criteri si applicano all'avvio, all'accesso e poi periodicamente. Due comandi sul client:

- `gpupdate /force`: applica subito i criteri;
- `gpresult /r`: mostra quali criteri sono stati applicati all'utente e al computer.

### Sicurezza degli account amministrativi

- Il gruppo **Domain Admins** deve contenere pochissime persone.
- Gli amministratori usano un **account separato** per amministrare (per esempio `adm-mrossi`) e quello normale per posta e navigazione.
- Mai accedere con un account di amministratore del dominio sui PC degli utenti, se non serve davvero: le sue credenziali potrebbero essere rubate da quel PC.
- La password del ripristino dei servizi directory (DSRM), scelta durante la promozione, va custodita come le altre.

## Esempi pratici

Creare una struttura, un gruppo e un utente da PowerShell sul controller di dominio:

```powershell
New-ADOrganizationalUnit -Name "Azienda" -Path "DC=lab,DC=example,DC=com"
New-ADOrganizationalUnit -Name "Utenti" -Path "OU=Azienda,DC=lab,DC=example,DC=com"
New-ADGroup -Name "Contabilita" -GroupScope Global -GroupCategory Security -Path "OU=Utenti,OU=Azienda,DC=lab,DC=example,DC=com"
$pw = Read-Host "Password iniziale" -AsSecureString
New-ADUser -Name "Mario Rossi" -GivenName Mario -Surname Rossi -SamAccountName mrossi `
  -UserPrincipalName mrossi@lab.example.com -Path "OU=Utenti,OU=Azienda,DC=lab,DC=example,DC=com" `
  -AccountPassword $pw -ChangePasswordAtLogon $true -Enabled $true
Add-ADGroupMember -Identity Contabilita -Members mrossi
```

Il percorso `OU=Utenti,OU=Azienda,DC=lab,DC=example,DC=com` si legge da sinistra a destra, dal più interno al più esterno. L'accento grave alla fine di una riga in PowerShell dice che il comando continua sulla riga successiva. `Read-Host -AsSecureString` evita di scrivere la password nello script.

## Nella vita reale

::: vitareale
Lunedì mattina, sette ticket «account bloccato» dall'ufficio vendite in mezz'ora. Il tecnico li sblocca, ma si bloccano di nuovo. Sul controller di dominio cerca gli eventi 4740: tutti i blocchi arrivano dallo stesso computer, una vecchia postazione condivisa dove un programma prova ad accedere con le credenziali di un utente ormai uscito dall'azienda, e poi con quelle degli altri. Spento quel programma, i blocchi finiscono. Sbloccare senza capire avrebbe solo rimandato il problema.
:::

## Schema riassuntivo

- Dominio = gestione centralizzata; AD = l'archivio; DC = il server, che fa anche da DNS.
- Foresta, dominio, OU, oggetti, GPO.
- Gruppi di sicurezza e di distribuzione; AGDLP per i permessi.
- `dsa.msc`, `gpmc.msc`, modulo PowerShell ActiveDirectory.
- Ticket: reset con verifica dell'identità, sblocco (evento 4740), disattivazione per chi lascia.
- Unione al dominio: Windows Pro o superiore, DNS = controller di dominio.
- GPO collegati a dominio o OU; `gpupdate /force` e `gpresult /r`.
- Pochi Domain Admins, account amministrativi separati.

## Esercizi guidati

::: esercizio bloccato | Bloccato o password dimenticata?
Un utente dice: «Ho inserito la password giusta ma dice che l'account è bloccato». Cosa significa e cosa fai?
::: soluzione
L'account è stato bloccato dopo troppi tentativi sbagliati, magari fatti da un altro dispositivo con la vecchia password. Verifichi l'identità, sblocchi l'account e chiedi all'utente se ha cambiato password di recente e se usa la posta aziendale su telefono o tablet. Se si ripete, cerchi gli eventi 4740 sul controller di dominio per scoprire da quale computer arrivano i tentativi.
::: fine

::: esercizio dns-dominio | Il PC che non trova il dominio
Provi a collegare un PC al dominio `lab.example.com` e ricevi un errore: il dominio non può essere contattato. Il PC ha come DNS 8.8.8.8. Cosa correggi?
::: soluzione
Il DNS: un server pubblico non conosce il dominio interno. Imposti come DNS del PC l'indirizzo del controller di dominio, verifichi con `nslookup lab.example.com` e riprovi. È la causa più frequente di questo errore.
::: fine

::: esercizio agdlp | Applica AGDLP
Gli utenti di Contabilità e Direzione devono poter modificare la cartella Fatture. Descrivi gruppi e permessi secondo AGDLP.
::: soluzione
Gli utenti stanno nei gruppi globali di ruolo **Contabilità** e **Direzione**. Si crea un gruppo domain local di risorsa, per esempio **Fatture-Modifica**, che contiene i due gruppi globali. I permessi NTFS (Modifica) sulla cartella si danno solo a **Fatture-Modifica**. Se un domani anche il Commerciale deve accedere, basta aggiungere il suo gruppo globale a Fatture-Modifica.
::: fine

## Esercizi autonomi

::: esercizio uscita | Il dipendente che lascia
Un dipendente lascia l'azienda venerdì. Elenca le azioni sul suo account e perché non lo elimini subito.
::: soluzione
Disattivi l'account alla fine dell'ultimo giorno, cambi la password, lo togli dai gruppi che danno accesso a dati sensibili, gestisci la sua posta (inoltro o casella condivisa per il responsabile, secondo le regole aziendali e la normativa), recuperi i dispositivi. Non lo elimini subito perché servono i suoi file, la sua posta e la traccia di ciò che ha fatto; l'eliminazione avviene dopo un periodo definito dalla procedura.
::: fine

::: esercizio gpo | Quale criterio?
Scrivi dove collegheresti e cosa conterrebbe un GPO per: (a) bloccare l'account dopo 5 tentativi sbagliati; (b) mappare l'unità S: sulla cartella comune per tutti gli utenti dell'azienda; (c) impedire l'accesso al Pannello di controllo solo agli utenti del magazzino.
::: soluzione
(a) Nel criterio a livello di dominio (di solito il *Default Domain Policy*): Criteri account → Criterio di blocco account → soglia 5. (b) In un GPO collegato all'OU che contiene gli utenti, nelle *Preferenze* → *Mapping unità*. (c) In un GPO collegato solo all'OU degli utenti del magazzino, nelle impostazioni utente dei Modelli amministrativi → Pannello di controllo.
::: fine

## Laboratorio

Obiettivo: creare il dominio `lab.example.com`, popolarlo, risolvere i ticket tipici e, se la RAM lo permette, collegare un client. Tempo: 180 minuti, in due o tre sessioni. Il dominio `example.com` è riservato agli esempi: in laboratorio evita conflitti con domini reali. In azienda si usa un sottodominio del proprio dominio, come `ad.nomeazienda.it`.

**Parte 1 — la rete del laboratorio (20 minuti).** In VirtualBox, da *Strumenti* → *Rete*, crea una **Rete con NAT** (*NAT Network*) chiamata `LabDominio` con prefisso `192.168.50.0/24` e **DHCP disattivato**. Collega a questa rete la VM del server. Nella VM imposta: IP `192.168.50.10/24`, gateway `192.168.50.1` (il router virtuale di VirtualBox), DNS `127.0.0.1`.

**Parte 2 — il controller di dominio (40 minuti).** Riparti dallo snapshot «Server pulito» se vuoi un ambiente pulito, poi in PowerShell come amministratore:

```powershell
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSForest -DomainName "lab.example.com" -DomainNetbiosName "LAB" -InstallDns
```

Ti chiede la password della modalità di ripristino (DSRM): sceglila robusta e salvala. Il server si riavvia; ora accedi come `LAB\Administrator`.

**Parte 3 — struttura e utenti (40 minuti).**

1. Crea le OU `Azienda`, `Utenti` e `Computer` e il gruppo `Contabilita` come negli esempi pratici.
2. Crea tre utenti (uno con PowerShell, due con `dsa.msc`) e mettine due in Contabilità.
3. Imposta il blocco dell'account: in `gpmc.msc`, modifica il *Default Domain Policy* → *Configurazione computer* → *Criteri* → *Impostazioni di Windows* → *Impostazioni sicurezza* → *Criteri account* → *Criterio di blocco account*: soglia **5** tentativi. Poi `gpupdate /force`.

**Parte 4 — i ticket (40 minuti).** Simula e risolvi, prima dalla console e poi da PowerShell:

4. reset della password di un utente, con cambio obbligatorio al prossimo accesso;
5. un account bloccato: se hai il client, sbaglia apposta 5 volte la password; altrimenti esercitati con `Search-ADAccount -LockedOut` e `Unlock-ADAccount`;
6. disattivazione dell'account di un utente che lascia l'azienda;
7. per ogni caso, scrivi il ticket con la struttura in sei punti (Lezione 16).

**Parte 5 — il client (40 minuti, se hai 16 GB di RAM).** Crea una VM con **Windows 11 Enterprise** in valutazione (anch'essa dall'Evaluation Center), 4 GB di RAM, sulla rete `LabDominio`: IP `192.168.50.20/24`, gateway `192.168.50.1`, DNS `192.168.50.10`. Collegala al dominio con `Add-Computer -DomainName lab.example.com -Restart`, accedi con un utente di Contabilità e verifica con `whoami` e `gpresult /r`. Sposta l'oggetto computer nell'OU `Computer`.

::: esercizio lab-ad | Le domande del laboratorio
Rispondi: perché il server usa come DNS `127.0.0.1`? Cosa vedi in `gpresult /r` sul client? Dove trovi l'evento del blocco dell'account?
::: soluzione
Il controller di dominio ospita il DNS del dominio: punta a sé stesso (`127.0.0.1`, o al proprio indirizzo), mentre i client puntano al suo indirizzo. In `gpresult /r` vedi il dominio, l'OU, i gruppi di sicurezza dell'utente e i criteri applicati (almeno il *Default Domain Policy*). L'evento di blocco è il **4740** nel registro **Sicurezza** del controller di dominio, con il nome del computer da cui sono arrivati i tentativi.
::: fine

Questo laboratorio, documentato con schemi, schermate e ticket, è il progetto **P07** del tuo portfolio.

## Verifica finale

::: quiz l32

## Collegamenti

- Argomento: [Active Directory](#/topic/C14).
- Prima: [Windows Server](#/lesson/l31), [permessi NTFS](#/lesson/l25), [DNS](#/lesson/l06), [helpdesk](#/lesson/l21).
- Dopo: [Microsoft 365 ed Entra ID](#/lesson/l33), l'identità nel cloud. Progetto: [P07](#/project/P07).
