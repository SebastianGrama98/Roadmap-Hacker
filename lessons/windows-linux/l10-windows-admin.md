---
id: l10
order: 10
title: Windows da amministratore: account, processi, servizi, eventi, CMD e PowerShell
category: C
topics: C03, C05, C09, C10, C11
level: 1
minutes: 150
objectives: Distinguere account standard e amministratore e capire l'UAC | Trovare e chiudere un processo | Gestire un servizio e il suo tipo di avvio | Cercare un evento nel Visualizzatore eventi | Usare i comandi CMD più utili in helpdesk | Comporre una pipeline PowerShell con filtri e ordinamenti | Scrivere ed eseguire il primo script PowerShell
---

Nel test di partenza su hardware e Windows avevi 3 su 5: la base c'è. Oggi la trasformi in competenza da tecnico: guardare **dentro** Windows con gli strumenti che si usano davvero in helpdesk, e iniziare con **PowerShell**, il linguaggio con cui si amministrano i sistemi Microsoft.

## Perché ti serve

Il primo lavoro in IT è quasi sempre sui PC Windows degli utenti: programmi bloccati, stampanti che non stampano, PC lenti, accessi falliti. Le domande dei colloqui per helpdesk e tecnico IT riguardano proprio processi, servizi, eventi e comandi. PowerShell, poi, è richiesto in moltissimi annunci per sistemisti junior.

## Spiegazione da zero

Quattro concetti che userai ogni giorno:

- un **account** è l'identità con cui si accede a Windows; può essere **standard** o **amministratore**;
- un **processo** è un programma in esecuzione (aprire due volte il Blocco note crea due processi);
- un **servizio** è un programma che lavora in sottofondo, senza finestra, spesso dall'avvio del PC (lo spooler di stampa, Windows Update, l'antivirus);
- un **evento** è una riga che Windows scrive nei suoi registri quando succede qualcosa: un avvio, un errore, un accesso.

Per lavorarci da tastiera hai due strumenti: il vecchio **prompt dei comandi (CMD)** e **PowerShell**. CMD lavora con il testo; PowerShell lavora con **oggetti**, cioè dati con proprietà (nome, PID, memoria…) che puoi filtrare e ordinare senza «ritagliare» il testo.

## Concetti fondamentali

### Account e UAC

Un account **standard** usa i programmi ma non può installare software per tutti o cambiare impostazioni di sistema. Un account **amministratore** può farlo, ma anche lui lavora normalmente con diritti limitati: quando serve di più compare la finestra del **Controllo dell'account utente (UAC)**, che chiede conferma. Su un account standard, l'UAC chiede la password di un amministratore.

Per le persone si usano account standard: se un utente apre un allegato infetto, il danno resta limitato a quello che quell'account può fare.

| Comando | Cosa mostra |
| --- | --- |
| `whoami` | il tuo account |
| `whoami /groups` | i gruppi a cui appartieni |
| `net user` | gli account locali |
| `net localgroup` | i gruppi locali |

### Processi

**Gestione attività** si apre con **Ctrl+Maiusc+Esc**. La scheda *Processi* mostra quanto usa ogni programma di CPU, memoria, disco e rete; la scheda *Dettagli* mostra il **PID**, il numero che identifica ogni processo.

| CMD | PowerShell | Cosa fa |
| --- | --- | --- |
| `tasklist` | `Get-Process` | elenca i processi |
| `taskkill /IM notepad.exe` | `Stop-Process -Name notepad` | chiude per nome |
| `taskkill /PID 4120 /F` | `Stop-Process -Id 4120 -Force` | chiude per PID, forzando |

Chiudere un processo a forza fa perdere i dati non salvati: prima prova a chiudere il programma normalmente.

### Servizi

Si gestiscono con la console **Servizi**: Win+R e scrivi `services.msc`. Ogni servizio ha un **nome** breve (per esempio `Spooler`), un **nome visualizzato** («Spooler di stampa»), uno **stato** (in esecuzione o arrestato) e un **tipo di avvio**:

| Tipo di avvio | Significato |
| --- | --- |
| Automatico | parte all'avvio di Windows |
| Automatico (avvio ritardato) | parte poco dopo l'avvio, per non rallentarlo |
| Manuale | parte quando un programma o un evento lo richiede |
| Disabilitato | non può partire |

| CMD | PowerShell (come amministratore per modificare) |
| --- | --- |
| `sc query Spooler` | `Get-Service Spooler` |
| `net stop Spooler` / `net start Spooler` | `Stop-Service Spooler` / `Start-Service Spooler` |
| | `Restart-Service Spooler` |

### Il Visualizzatore eventi

Si apre con Win+R e `eventvwr.msc`. In *Registri di Windows* trovi soprattutto:

- **Applicazione**: errori e messaggi dei programmi;
- **Sistema**: driver, servizi, avvii e spegnimenti;
- **Sicurezza**: accessi riusciti e falliti (per leggerlo servono i diritti di amministratore).

Ogni evento ha un **livello** (Critico, Errore, Avviso, Informazioni), un'**origine** e un **ID evento**. Alcuni ID da conoscere:

| ID | Registro | Significato |
| --- | --- | --- |
| 4624 | Sicurezza | accesso riuscito |
| 4625 | Sicurezza | accesso fallito |
| 6005 / 6006 | Sistema | avvio / arresto regolare del servizio registro eventi, cioè accensione e spegnimento |
| 6008 | Sistema | l'arresto precedente è stato imprevisto |
| 41 (Kernel-Power) | Sistema | riavvio senza spegnimento regolare (blackout, blocco, tasto di accensione) |
| 7036 | Sistema | un servizio è stato avviato o arrestato |

### CMD: i comandi da helpdesk

| Comando | A cosa serve |
| --- | --- |
| `ipconfig /all`, `ping`, `tracert`, `nslookup` | diagnosi di rete (Lezione 6) |
| `netstat -ano` | connessioni e porte, con il PID (Lezione 9) |
| `systeminfo` | versione di Windows, ultimo avvio, memoria, aggiornamenti |
| `hostname` | nome del computer |
| `sfc /scannow` | controlla e ripara i file di sistema (come amministratore) |
| `shutdown /r /t 0` | riavvia subito |
| `comando /?` | l'aiuto di qualsiasi comando |

### PowerShell: verbi, nomi e oggetti

I comandi di PowerShell si chiamano **cmdlet** e hanno sempre la forma **Verbo-Nome**: `Get-Process`, `Stop-Service`, `Get-WinEvent`. I verbi più comuni: `Get` (leggi), `Set` (imposta), `New` (crea), `Remove` (elimina), `Start`, `Stop`, `Restart`.

Tre comandi per orientarti da solo:

```powershell
Get-Command *service*
Get-Help Get-Service -Examples
Get-Process | Get-Member
```

`Get-Command` trova i comandi (qui tutti quelli che contengono «service»), `Get-Help` mostra l'aiuto e gli esempi, `Get-Member` elenca le proprietà degli oggetti.

La forza di PowerShell è la **pipeline di oggetti**:

```powershell
Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, Id
```

Prendi i processi, ordinali per memoria usata (`WorkingSet64`, in byte) dal più grande, tieni i primi 5 e mostra solo nome e PID. Nessun ritaglio di testo: ogni comando passa al successivo oggetti completi.

Per filtrare si usa `Where-Object` con gli operatori di confronto di PowerShell, che sono parole: `-eq` (uguale), `-ne` (diverso), `-gt` (maggiore), `-lt` (minore), `-like` (somiglia, con `*`).

```powershell
Get-Service | Where-Object Status -eq 'Running'
Get-Process | Where-Object Name -like 'chrome*'
```

::: nota Gli alias ingannano
In PowerShell funzionano `ls`, `dir`, `cd`, `cat`: sono **alias** di `Get-ChildItem`, `Set-Location` e `Get-Content`. Ma solo il nome è uguale a Linux: `ls -la` dà errore, perché i parametri sono quelli di PowerShell.
:::

## Esempi pratici

Gli ultimi 10 errori del registro di Sistema:

```powershell
Get-WinEvent -FilterHashtable @{LogName='System'; Level=2} -MaxEvents 10
```

Nel filtro, `Level` vale 1 per Critico, 2 per Errore, 3 per Avviso, 4 per Informazioni.

Le ultime 5 accensioni del PC:

```powershell
Get-WinEvent -FilterHashtable @{LogName='System'; Id=6005} -MaxEvents 5
```

Gli amministratori del PC, qualunque sia la lingua di Windows (`S-1-5-32-544` è l'identificativo fisso del gruppo Administrators):

```powershell
Get-LocalGroupMember -SID S-1-5-32-544
```

Esportare i servizi in un file che Excel apre correttamente (in italiano Excel usa il punto e virgola, e `-UseCulture` lo sceglie da solo):

```powershell
Get-Service | Select-Object Name, DisplayName, Status, StartType | Export-Csv servizi.csv -UseCulture -NoTypeInformation
```

## Nella vita reale

::: vitareale
«La stampante non stampa, i documenti restano in coda.» Un classico dell'helpdesk. Il tecnico controlla che la stampante sia accesa e raggiungibile, poi riavvia il servizio **Spooler di stampa** (da `services.msc` o con `Restart-Service Spooler` come amministratore) e nel Visualizzatore eventi cerca gli errori dell'origine *PrintService*. Se il problema si ripete ogni giorno, sono proprio gli eventi a raccontare quando e perché.
:::

## Schema riassuntivo

- Account standard per le persone; l'UAC chiede conferma per le azioni da amministratore.
- Processi: Ctrl+Maiusc+Esc, `tasklist`/`taskkill`, `Get-Process`/`Stop-Process`.
- Servizi: `services.msc`, tipi di avvio, `Get-Service`, `Restart-Service`.
- Eventi: `eventvwr.msc`, registri Applicazione, Sistema, Sicurezza; ID 4624, 4625, 6005, 6006, 41.
- CMD: `ipconfig`, `netstat -ano`, `systeminfo`, `sfc /scannow`, `/?`.
- PowerShell: Verbo-Nome, `Get-Help`, `Get-Member`, pipeline di oggetti, `Where-Object`, `Sort-Object`, `Select-Object`.

## Esercizi guidati

::: esercizio processo | Trova e chiudi
Apri il Blocco note. Trovalo con `tasklist` nel prompt dei comandi, poi chiudilo con un comando. Riaprilo e chiudilo con PowerShell.
::: suggerimento
`tasklist` è lungo: filtralo. In CMD si usa `findstr`, l'equivalente di `grep`.
::: soluzione
CMD: `tasklist | findstr /i notepad` mostra il processo con il PID; `taskkill /IM notepad.exe` lo chiude. PowerShell: `Get-Process notepad` e `Stop-Process -Name notepad`. Se il Blocco note ha un documento non salvato, `taskkill` senza `/F` gli chiede di chiudersi come se premessi la X.
::: fine

::: esercizio tipo-avvio | Il tipo di avvio
In `services.msc` apri le proprietà di «Spooler di stampa». Qual è il nome del servizio, il tipo di avvio e da quali servizi dipende (scheda Dipendenze)? Verifica gli stessi dati con `Get-Service Spooler | Select-Object *`.
::: soluzione
Il nome è `Spooler`, di solito con avvio Automatico. Nella scheda Dipendenze vedi i servizi di cui ha bisogno per funzionare. `Select-Object *` mostra tutte le proprietà dell'oggetto, comprese `StartType` e `ServicesDependedOn`.
::: fine

::: esercizio pipeline | La tua prima pipeline
Scrivi un comando PowerShell che mostri i 5 processi che hanno usato più tempo di CPU, con nome, PID e CPU.
::: suggerimento
La proprietà si chiama `CPU`. La struttura è la stessa dell'esempio sulla memoria.
::: soluzione
`Get-Process | Sort-Object CPU -Descending | Select-Object -First 5 Name, Id, CPU`. Il valore CPU è in secondi di utilizzo del processore dall'avvio del processo.
::: fine

## Esercizi autonomi

::: esercizio servizi-fermi | Servizi automatici fermi
Elenca con PowerShell i servizi con avvio automatico che non sono in esecuzione. Sono tutti guasti?
::: suggerimento
Ti servono due condizioni insieme: in `Where-Object` con le graffe puoi usare `-and`, e `$_` indica l'oggetto corrente.
::: soluzione
`Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' }`. Non sono guasti per forza: alcuni servizi partono, fanno il loro lavoro e si fermano, altri partono solo quando serve. Diventa un indizio quando nell'elenco c'è un servizio che dovrebbe sempre funzionare, come l'antivirus.
::: fine

::: esercizio spegnimenti | Il PC si è spento da solo?
Un utente dice che il PC «si spegne da solo». Quali eventi cerchi e con quale comando?
::: soluzione
Nel registro Sistema: ID 41 (Kernel-Power, riavvio senza spegnimento regolare) e 6008 (arresto imprevisto), da confrontare con 6006 (spegnimento regolare). Comando: `Get-WinEvent -FilterHashtable @{LogName='System'; Id=41,6008} -MaxEvents 10`. Se ci sono, guardi date e orari e cerchi una causa: alimentazione, surriscaldamento, driver. Se non ci sono eventi di quel tipo, PowerShell risponde con un errore che dice che non ha trovato eventi corrispondenti: è una buona notizia.
::: fine

::: esercizio accessi | Chi è entrato?
Da amministratore, mostra gli ultimi 10 accessi riusciti al PC. Perché senza diritti di amministratore il comando fallisce?
::: soluzione
`Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624} -MaxEvents 10` in PowerShell aperto come amministratore. Il registro Sicurezza contiene informazioni sensibili (chi accede, quando, da dove), quindi è protetto. Molti accessi 4624 sono di sistema: account di servizio che si autenticano in automatico.
::: fine

## Laboratorio

Obiettivo: usare gli strumenti di oggi su un caso concreto e scrivere il primo script. Tempo: 90 minuti, sul tuo PC Windows.

**Parte 1 — servizi ed eventi (40 minuti).**

1. Apri PowerShell **come amministratore**: tasto destro su Start (o Win+X) e scegli il Terminale o PowerShell nella versione amministratore. L'UAC ti chiede conferma.
2. Guarda lo stato dello spooler con `Get-Service Spooler`, poi riavvialo con `Restart-Service Spooler`.
3. Apri `eventvwr.msc` → *Registri di Windows* → *Sistema* e cerca gli eventi 7036 appena registrati: dicono che lo spooler si è arrestato e poi avviato.
4. Nello stesso registro usa *Filtra registro corrente* (pannello a destra): livelli Critico ed Errore, ultimi 7 giorni. Scegli un errore, leggi origine e ID e cerca online cosa significa. Annota se è un problema reale o un errore innocuo: molti lo sono.
5. Ripeti la ricerca con `Get-WinEvent` e confronta con quello che vedi nel Visualizzatore.

**Parte 2 — il prompt dei comandi (20 minuti).**

6. Esegui `systeminfo` e annota: versione di Windows, data di installazione originale, ultimo avvio, memoria fisica totale.
7. Esegui `netstat -ano`, scegli una connessione stabilita e risali al programma che l'ha aperta tramite il PID (con `tasklist /FI "PID eq numero"`, sostituendo il numero).

**Parte 3 — il primo script (30 minuti).** Prosegue domenica con la sezione qui sotto: oggi prepari la cartella e controlli la politica di esecuzione.

8. In PowerShell (anche non amministratore): `Get-ExecutionPolicy -List`. Su Windows client, se nessuno l'ha cambiata, la politica effettiva è *Restricted*: gli script `.ps1` non possono essere eseguiti.
9. Consenti l'esecuzione degli script scritti da te solo per il tuo utente:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Con *RemoteSigned* gli script creati sul tuo PC partono, quelli scaricati da Internet devono essere firmati. La politica di esecuzione non è una barriera di sicurezza vera, ma evita di eseguire script per sbaglio.

### PowerShell: il tuo primo report

Pratica di domenica: uno script che raccoglie lo stato del PC in un file di testo sul Desktop. È il genere di strumento che un tecnico si porta dietro su una chiavetta.

1. Crea la cartella e apri il file nel Blocco note (conferma la creazione del file):

```powershell
mkdir $HOME\lab -Force
notepad $HOME\lab\report.ps1
```

2. Scrivi lo script, **riga per riga e capendo ogni riga**: copiarlo a occhi chiusi non ti insegna niente.

```powershell
# report.ps1 - stato del PC in un file di testo sul Desktop
$file = Join-Path ([Environment]::GetFolderPath('Desktop')) 'report-pc.txt'
$os = Get-CimInstance Win32_OperatingSystem

$testo = @(
  "REPORT DEL PC $env:COMPUTERNAME - $(Get-Date -Format 'dd/MM/yyyy HH:mm')"
  "Sistema: $($os.Caption) - build $($os.BuildNumber)"
  "Ultimo avvio: $($os.LastBootUpTime.ToString('dd/MM/yyyy HH:mm'))"
  ""
  "== Dischi (GB) =="
  Get-PSDrive -PSProvider FileSystem |
    Select-Object Name, @{n='Usato';e={[math]::Round($_.Used/1GB,1)}}, @{n='Libero';e={[math]::Round($_.Free/1GB,1)}} |
    Format-Table -AutoSize | Out-String
  "== I 5 processi che usano più memoria (MB) =="
  Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, Id,
    @{n='MB';e={[math]::Round($_.WorkingSet64/1MB)}} | Format-Table -AutoSize | Out-String
  "== Servizi automatici non in esecuzione =="
  Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } |
    Select-Object Name, DisplayName | Format-Table -AutoSize | Out-String
  "== Ultimi 5 errori del registro Sistema =="
  Get-WinEvent -FilterHashtable @{LogName='System'; Level=2} -MaxEvents 5 -ErrorAction SilentlyContinue |
    Format-List TimeCreated, Id, ProviderName, Message | Out-String
)

$testo | Out-File -FilePath $file -Encoding utf8
Write-Host "Report salvato in $file"
```

3. Salva, poi eseguilo da PowerShell:

```powershell
cd $HOME\lab
.\report.ps1
```

4. Apri `report-pc.txt` dal Desktop e controlla che ogni sezione abbia senso.

::: esercizio ps-report | Capire e migliorare lo script
(a) Cosa fa `@{n='Libero';e={...}}`? (b) Perché ogni tabella finisce con `Out-String`? (c) Aggiungi una sezione con l'indirizzo IPv4 e il gateway del PC.
::: suggerimento
Per (c), il cmdlet `Get-NetIPConfiguration` restituisce indirizzo, gateway e DNS di ogni scheda. L'indirizzo è dentro la proprietà `IPv4Address.IPAddress`, il gateway dentro `IPv4DefaultGateway.NextHop`: usa due proprietà calcolate.
::: soluzione
(a) È una **proprietà calcolata**: crea una colonna con nome `Libero` il cui valore è calcolato dall'espressione (byte divisi per 1 GB, arrotondati a un decimale). (b) `Format-Table` produce istruzioni di formattazione, non testo; `Out-String` le trasforma in testo, così si possono mettere nella stessa lista delle altre righe. (c) Aggiungi dentro `@( ... )`, per esempio prima della chiusura:

```powershell
  "== Rete =="
  Get-NetIPConfiguration | Select-Object InterfaceAlias, @{n='IPv4';e={$_.IPv4Address.IPAddress}},
    @{n='Gateway';e={$_.IPv4DefaultGateway.NextHop}} | Format-Table -AutoSize | Out-String
```
::: fine

::: attenzione Uno script è un programma
Esegui solo script che hai scritto tu o che hai letto e capito riga per riga. Un report può contenere informazioni sul PC: non pubblicarlo e non lasciarlo sul PC di un cliente.
:::

## Verifica finale

::: quiz l10

## Collegamenti

- Argomenti: [Account e gruppi locali](#/topic/C03), [Processi e servizi](#/topic/C05), [Visualizzatore eventi](#/topic/C09), [CMD](#/topic/C10), [PowerShell](#/topic/C11).
- Collegate: [utenti e permessi in Linux](#/lesson/l08), per confrontare i due sistemi; [TCP, UDP e porte](#/lesson/l09) per `netstat`.
- Prossima lezione: [Python: condizioni e cicli](#/lesson/l11). Più avanti PowerShell tornerà per automatizzare l'amministrazione.
