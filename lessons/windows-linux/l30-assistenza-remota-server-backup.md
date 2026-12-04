---
id: l30
order: 30
title: Assistenza remota, server e backup
category: C
topics: C12, I01, I05
level: 1
minutes: 180
objectives: Assistere un utente a distanza in modo sicuro | Distinguere assistenza remota e Desktop remoto e sapere quando usarli | Riconoscere le truffe del falso supporto tecnico | Spiegare cosa fa un server e in cosa differisce da un PC | Applicare la regola 3-2-1 e distinguere i tipi di backup | Definire RPO e RTO | Fare un backup e soprattutto provare il ripristino
---

Tre argomenti che nel lavoro vanno insieme: aiutare gli utenti **senza muoverti**, capire cosa fanno i **server** che reggono l'ufficio, e proteggere i dati con i **backup**. L'ultimo è forse il più importante di tutta la Fase 2: quando tutto il resto fallisce, è il backup che salva l'azienda.

## Perché ti serve

L'assistenza remota è la quotidianità dell'helpdesk: la maggior parte dei ticket si risolve collegandosi al PC dell'utente. I server li incontrerai dal primo giorno, anche solo per riavviare un servizio o controllare un disco. E sui backup la regola è semplice: un tecnico che sa impostarli **e verificarli** vale oro, perché contro guasti, errori e ransomware è l'ultima difesa.

## Spiegazione da zero

L'**assistenza remota** permette di vedere lo schermo dell'utente e, con il suo permesso, controllarlo: lui resta davanti al PC e guarda cosa fai. Il **Desktop remoto** è diverso: ti colleghi a un computer come se ci fossi seduto davanti, in genere senza nessuno dall'altra parte (tipico per i server).

Un **server** è un computer che offre **servizi** ad altri computer: file, stampa, posta, indirizzi, accessi, programmi gestionali. Deve funzionare sempre, per questo ha hardware e cure diverse da un PC.

Un **backup** è una copia dei dati, conservata separatamente, da cui puoi **ripristinare** ciò che hai perso. Un backup che non hai mai provato a ripristinare è solo una speranza.

## Concetti fondamentali

### Gli strumenti di assistenza

| Strumento | Uso tipico | Da sapere |
| --- | --- | --- |
| **Assistenza rapida** (*Quick Assist*) di Windows | aiutare un utente che è davanti al PC | inclusa in Windows; l'utente ti comunica un codice e autorizza il controllo |
| **Desktop remoto** (RDP) | amministrare server e PC senza nessuno davanti | porta 3389; il PC a cui ti colleghi deve avere Windows Pro o superiore |
| Programmi commerciali di assistenza remota | aziende e fornitori di servizi IT | registrano le sessioni e gestiscono gli accessi dei tecnici |
| **SSH** | server Linux e apparati di rete | Lezione 15 |

### Le regole di una sessione corretta

1. **Verifica** chi sei e chi è l'utente, secondo la procedura aziendale.
2. **Chiedi il permesso** prima di collegarti e prima di prendere il controllo.
3. **Spiega** cosa stai facendo, e non aprire file o e-mail personali che non servono.
4. **Chiudi** la sessione alla fine e annota nel ticket cosa hai fatto.

Il Desktop remoto **non va mai esposto direttamente su Internet**: i servizi RDP raggiungibili da fuori ricevono di continuo tentativi di accesso automatici. Da fuori ci si collega attraverso una **VPN** o un gateway apposito, con l'autenticazione a più fattori.

### Il falso supporto tecnico

Una truffa diffusissima: una telefonata o una finestra nel browser dice «Il tuo PC è infetto, chiama questo numero», oppure un finto tecnico «di Microsoft» o della banca chiede di installare un programma di assistenza remota. Una volta dentro, il truffatore ruba dati e credenziali o chiede soldi. Le regole da insegnare agli utenti:

- nessuna azienda seria chiama di sua iniziativa per «riparare» il tuo PC;
- non si installa un programma di controllo remoto su richiesta di chi ti ha contattato;
- l'assistenza la chiedi **tu**, ai contatti ufficiali che già conosci.

### Cos'è un server

| | PC | Server |
| --- | --- | --- |
| Funzionamento | qualche ora al giorno | 24 ore su 24 |
| Memoria | normale | spesso **ECC**, che corregge gli errori |
| Dischi | uno | più dischi in **RAID**, sostituibili a caldo |
| Alimentazione | un alimentatore | spesso **due alimentatori** ridondanti, più il gruppo di continuità |
| Gestione | davanti allo schermo | **gestione remota fuori banda** (IPMI e simili), anche a sistema spento |
| Forma | case da scrivania | spesso in **rack**, misurato in unità (U) |

Oggi molti server sono **virtuali**: un server fisico con un hypervisor di tipo 1 (Lezione 1) ospita più macchine virtuali, ognuna con il suo servizio. In un piccolo ufficio un solo server fisico può fare file server, controller di dominio e gestionale.

Il **RAID** unisce più dischi perché la rottura di uno non fermi il servizio. Attenzione: il RAID protegge dai guasti dei dischi, **non è un backup**. Se un utente cancella un file o un ransomware cifra tutto, il RAID copia fedelmente il danno su tutti i dischi.

### La regola 3-2-1

- **3** copie dei dati (l'originale più due backup);
- su **2** supporti diversi (per esempio un NAS e un disco esterno, o il cloud);
- **1** copia fuori sede (in un altro edificio o nel cloud).

Contro il ransomware si aggiunge spesso una copia **non modificabile** o **scollegata** (offline), e la verifica che i ripristini funzionino senza errori.

### Tipi di backup

| Tipo | Cosa copia | Per ripristinare serve |
| --- | --- | --- |
| **Completo** | tutto | solo quel backup |
| **Incrementale** | ciò che è cambiato dall'**ultimo backup di qualsiasi tipo** | l'ultimo completo + **tutti** gli incrementali successivi |
| **Differenziale** | ciò che è cambiato dall'**ultimo completo** | l'ultimo completo + **l'ultimo** differenziale |

Gli incrementali sono veloci e piccoli ma rendono il ripristino più lungo; i differenziali crescono giorno dopo giorno ma si ripristinano con due soli pezzi.

### RPO e RTO

- **RPO** (*Recovery Point Objective*): quanti dati al massimo l'azienda accetta di perdere, misurati in tempo. Con un backup ogni notte, l'RPO è 24 ore.
- **RTO** (*Recovery Time Objective*): quanto tempo al massimo il servizio può restare fermo prima di tornare in funzione.

Li decide chi conosce l'attività (il titolare, i responsabili), non il tecnico: il tecnico propone le soluzioni e i costi per rispettarli.

### Sincronizzare non è fare il backup

Una cartella sincronizzata nel cloud (OneDrive, Google Drive) copia **anche** le cancellazioni e i file cifrati da un ransomware. Le versioni precedenti e il cestino del servizio aiutano, ma per un tempo limitato. La sincronizzazione è comoda, il backup è un'altra cosa.

## Esempi pratici

Una copia di backup di una cartella con **robocopy**, lo strumento di copia robusto di Windows:

```cmd
robocopy "%USERPROFILE%\Documents" "E:\Backup\Documenti" /E /R:1 /W:1 /LOG:"E:\Backup\backup.log"
```

`/E` copia anche le sottocartelle, `/R:1 /W:1` ritenta una sola volta dopo un secondo sui file bloccati, `/LOG` scrive un registro. Esiste anche l'opzione `/MIR`, che rende la destinazione **identica** all'origine: **cancella** nella destinazione i file che non esistono più nell'origine. Usala solo sapendo cosa fa.

Su Linux lo strumento classico è `rsync -a origine/ destinazione/`, oppure un archivio compresso con `tar czf backup.tar.gz cartella`.

## Nella vita reale

::: vitareale
Un venerdì sera un ransomware cifra il server di uno studio di commercialisti. Il backup sul NAS sempre collegato è cifrato anch'esso. Si salvano solo grazie al disco esterno che la segretaria, secondo la procedura, porta a casa ogni venerdì e che era scollegato: perdono una settimana di lavoro invece di tutto. Il lunedì il tecnico rivede il piano: copia fuori sede ogni giorno, una copia non modificabile e una prova di ripristino al mese.
:::

## Schema riassuntivo

- Assistenza rapida per l'utente presente; Desktop remoto (3389) per amministrare; SSH per Linux e apparati.
- Sessione corretta: verifica, permesso, spiegazione, chiusura, ticket. RDP mai esposto su Internet: VPN e autenticazione a più fattori.
- Falso supporto tecnico: l'assistenza la chiedi tu, ai contatti ufficiali.
- Server: servizi per altri computer; ECC, RAID, alimentatori ridondanti, gestione remota, rack, spesso virtuali.
- RAID e sincronizzazione non sono backup.
- 3-2-1 (+ una copia offline o non modificabile); completo, incrementale, differenziale.
- RPO = dati che si accetta di perdere; RTO = tempo di fermo accettabile. Il ripristino va provato.

## Esercizi guidati

::: esercizio ripristino | Quali pezzi servono?
Backup completo la domenica, poi un backup ogni sera. Il giovedì mattina devi ripristinare tutto. Quali backup servono se i giornalieri sono incrementali? E se sono differenziali?
::: soluzione
Incrementali: il completo di domenica + gli incrementali di lunedì, martedì e mercoledì, in ordine. Differenziali: il completo di domenica + solo il differenziale di mercoledì, che contiene già tutte le modifiche dalla domenica.
::: fine

::: esercizio rpo | RPO e RTO
Il titolare di un negozio online dice: «Possiamo perdere al massimo un'ora di ordini, e il sito non può stare fermo più di mezza giornata». Quali sono RPO e RTO? Un backup notturno basta?
::: soluzione
RPO = 1 ora, RTO = circa 4 ore. Un backup notturno no: con un guasto alle 18 si perderebbero fino a 18 ore di ordini. Servono copie frequenti (almeno ogni ora) dei dati degli ordini, e una procedura di ripristino provata che stia nelle 4 ore.
::: fine

::: esercizio truffa | La telefonata
Un'anziana collega racconta: «Mi ha chiamato un tecnico di Microsoft, il mio PC manda virus, mi ha fatto installare un programma e ora vede il mio schermo». Cosa fai subito?
::: soluzione
Chiudi la sessione e **scolleghi il PC dalla rete**. Disinstalli il programma di controllo remoto. Da un altro dispositivo fai cambiare le password usate su quel PC (posta, banca) e avvisi la banca se ha inserito dati di pagamento. Controlli il PC alla ricerca di altri programmi installati, segnali l'incidente secondo la procedura, e spieghi con calma alla collega che non è colpa sua e come riconoscere la truffa la prossima volta.
::: fine

## Esercizi autonomi

::: esercizio piano | Il piano di backup di un piccolo ufficio
Uno studio con 6 PC e un NAS su cui tutti salvano i documenti. Nessun backup oggi. Proponi un piano che rispetti la regola 3-2-1, con frequenza e prova di ripristino.
::: soluzione
Esempio: i documenti stanno sul NAS (copia 1). Backup notturno del NAS su un disco USB collegato solo durante la copia (copia 2, supporto diverso). Backup giornaliero cifrato su un servizio cloud o su un secondo NAS in un'altra sede (copia 3, fuori sede), con conservazione di più versioni. Il NAS usa il RAID per i guasti dei dischi, ma non conta come backup. Una volta al mese si ripristina un file e una cartella a caso e si annota l'esito. RPO e RTO concordati con il titolare.
::: fine

::: esercizio raid | RAID o backup?
Un cliente dice: «Ho due dischi in RAID 1, quindi ho già il backup». Spiegagli in tre righe perché non è così.
::: soluzione
Il RAID 1 scrive gli stessi dati su due dischi: se uno si rompe, l'altro continua. Ma se cancelli un file, lo cancella da entrambi; se un ransomware cifra i dati, li cifra su entrambi; se il server si brucia o viene rubato, li perdi entrambi. Il backup è una copia separata e conservata nel tempo.
::: fine

## Laboratorio

Obiettivo: fare un backup vero e provarne il ripristino, verificando che i file siano identici. Tempo: 120 minuti.

**Parte 1 — il backup (40 minuti).** Ti serve una chiavetta o un disco esterno (in alternativa una seconda cartella, sapendo che per un backup vero serve un altro supporto).

1. Prepara una cartella di prova `%USERPROFILE%\lab\dati` con qualche file e una sottocartella.
2. Fai il backup con robocopy verso la chiavetta (sostituisci `E:` con la sua lettera):

```cmd
robocopy "%USERPROFILE%\lab\dati" "E:\Backup\dati" /E /R:1 /W:1 /LOG:"E:\Backup\backup.log"
```

3. Apri il registro: quanti file copiati, quanti saltati, eventuali errori?
4. Modifica un file e aggiungine uno nuovo, poi ripeti il comando: robocopy copia solo ciò che è cambiato.

**Parte 2 — il disastro e il ripristino (40 minuti).**

5. Calcola l'impronta di un file prima del «disastro» (PowerShell):

```powershell
Get-FileHash "$HOME\lab\dati\note.txt"
```

6. Elimina la cartella `lab\dati` (è il disastro simulato).
7. Ripristinala dalla chiavetta con robocopy invertendo origine e destinazione.
8. Ricalcola l'impronta con `Get-FileHash`: deve essere **identica**. Se lo è, il file ripristinato è uguale bit per bit all'originale.

**Parte 3 — un backup automatico (40 minuti).** Trasforma il backup in uno script PowerShell (`$HOME\lab\backup.ps1`) che: controlla che la chiavetta sia collegata (`Test-Path`), esegue robocopy, scrive in un registro data, ora ed esito (Lezione 17). Se vuoi, pianificalo con l'**Utilità di pianificazione** di Windows (`taskschd.msc`), che avvia programmi e script a orari stabiliti.

::: esercizio lab-backup | La soluzione dello script
Una versione possibile, da adattare alla lettera della tua chiavetta.
::: suggerimento
robocopy restituisce un codice di uscita in `$LASTEXITCODE`: da 0 a 7 indica successo (con o senza file copiati), da 8 in su ci sono stati errori.
::: soluzione
```powershell
# backup.ps1 - copia la cartella dati sulla chiavetta e registra l'esito
$origine = "$HOME\lab\dati"
$destinazione = "E:\Backup\dati"
$registro = "$HOME\lab\backup-esiti.log"
$ora = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'

if (-not (Test-Path "E:\")) {
    Add-Content $registro "$ora ERRORE: chiavetta non collegata"
    Write-Host "Chiavetta non collegata." -ForegroundColor Red
    exit 1
}

robocopy $origine $destinazione /E /R:1 /W:1 /NP /LOG+:"E:\Backup\robocopy.log" | Out-Null
if ($LASTEXITCODE -lt 8) {
    Add-Content $registro "$ora OK (codice $LASTEXITCODE)"
    Write-Host "Backup completato." -ForegroundColor Green
} else {
    Add-Content $registro "$ora ERRORE robocopy (codice $LASTEXITCODE)"
    Write-Host "Backup con errori: leggi il registro di robocopy." -ForegroundColor Red
}
```

`/LOG+` aggiunge al registro di robocopy invece di sovrascriverlo, `/NP` toglie la percentuale di avanzamento dal registro. Il registro degli esiti ti dice a colpo d'occhio se i backup stanno funzionando: controllarlo è parte del lavoro.
::: fine

## Verifica finale

::: quiz l30

## Collegamenti

- Argomenti: [Gestione remota](#/topic/C12), [Server: cos'è e cosa fa](#/topic/I01), [Backup](#/topic/I05).
- Prima: [SSH](#/lesson/l15), [script PowerShell](#/lesson/l17), [CIA e phishing](#/lesson/l20).
- Dopo, nella Roadmap: [Windows Server](#/topic/C13) e [Active Directory](#/topic/C14).
