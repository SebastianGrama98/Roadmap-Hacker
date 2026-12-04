---
id: l17
order: 17
title: PowerShell: i primi script per automatizzare i controlli
category: C
topics: C32
level: 1
minutes: 90
objectives: Usare variabili, array e tabelle di valori | Prendere decisioni con if e confronti | Ripetere azioni con foreach | Creare oggetti personalizzati per i risultati | Scrivere su file di log con data e ora | Organizzare uno script con parametri e funzioni
---

Nella Lezione 10 hai scritto il primo script, che eseguiva una serie di comandi in fila. Oggi gli dai un cervello: variabili, decisioni e cicli, le stesse idee di Python della Lezione 11 con la sintassi di PowerShell. Alla fine avrai uno script di controllo della rete da usare davvero.

## Perché ti serve

Un tecnico che sa scrivere script vale il doppio: controlla 30 PC in un minuto, prepara report senza copiare a mano, ripete ogni mattina gli stessi controlli senza dimenticarne uno. Negli annunci per sistemista junior PowerShell compare spesso, e gli strumenti di gestione Microsoft lo usano ovunque.

## Spiegazione da zero

Uno script PowerShell è un file di testo con estensione `.ps1` che contiene comandi. Le regole sono quelle che conosci già da Python, cambiano solo i simboli:

| Idea | Python | PowerShell |
| --- | --- | --- |
| variabile | `nome = "Seba"` | `$nome = "Seba"` |
| lista | `["a", "b"]` | `@("a", "b")` |
| condizione | `if x > 5:` | `if ($x -gt 5) { }` |
| ciclo | `for h in hosts:` | `foreach ($h in $hosts) { }` |
| stampa | `print(f"Ciao {nome}")` | `Write-Host "Ciao $nome"` |
| commento | `# testo` | `# testo` |

Al posto dell'indentazione, in PowerShell i blocchi si chiudono tra **parentesi graffe**. L'indentazione resta comunque buona educazione: rende lo script leggibile.

## Concetti fondamentali

### Variabili e testo

```powershell
$nome = "Seba"
$anni = 28
Write-Host "Ciao $nome, hai $anni anni"
Write-Host "Tra dieci anni: $($anni + 10)"
```

Tra virgolette **doppie** le variabili vengono sostituite; tra virgolette **singole** no (`'$nome'` resta così com'è). Per un calcolo o una proprietà dentro il testo serve `$( )`, come nell'ultima riga.

### Array e tabelle di valori

```powershell
$server = @("srv-file", "srv-stampa", "srv-web")
$server[0]
$server.Count
$server += "srv-backup"

$pc = @{ Nome = "CONT-02"; Ip = "192.168.1.40"; Reparto = "Contabilità" }
$pc.Ip
```

Un **array** è un elenco (si parte da 0, come in Python). Una **tabella hash** (`@{ }`) associa nomi a valori, come un piccolo schedario.

### Decisioni

```powershell
$libero = 8
if ($libero -lt 10) {
    Write-Host "Disco quasi pieno" -ForegroundColor Red
} elseif ($libero -lt 25) {
    Write-Host "Da tenere d'occhio" -ForegroundColor Yellow
} else {
    Write-Host "Tutto a posto" -ForegroundColor Green
}
```

Gli operatori di confronto sono quelli della Lezione 10: `-eq`, `-ne`, `-gt`, `-ge`, `-lt`, `-le`, `-like`; per combinarli `-and`, `-or`, `-not`.

### Cicli

```powershell
foreach ($s in $server) {
    Write-Host "Controllo $s"
}

1..5 | ForEach-Object { "Riga $_" }
```

`foreach` scorre un elenco. In una pipeline si usa `ForEach-Object`, dove `$_` è l'elemento corrente. `1..5` crea i numeri da 1 a 5.

### Oggetti per i risultati

Il modo più «PowerShell» di raccogliere risultati è creare **oggetti** con le proprietà che ti servono. Poi li puoi mostrare in tabella, ordinare, filtrare o esportare in CSV con i cmdlet che già conosci:

```powershell
$risultato = [PSCustomObject]@{
    Ora      = Get-Date -Format 'HH:mm:ss'
    Host     = "8.8.8.8"
    Risponde = Test-Connection -ComputerName "8.8.8.8" -Count 1 -Quiet
}
$risultato | Format-Table
```

`Test-Connection` è il ping di PowerShell; con `-Quiet` restituisce solo `True` o `False`, perfetto per gli script.

### Parametri e funzioni

```powershell
function Test-Porta {
    param([string]$Destinazione, [int]$Porta)
    $r = Test-NetConnection -ComputerName $Destinazione -Port $Porta -WarningAction SilentlyContinue
    return $r.TcpTestSucceeded
}

Test-Porta -Destinazione "example.com" -Porta 443
```

Una **funzione** dà un nome a un blocco di codice riusabile; `param()` dichiara i suoi parametri, con il tipo tra parentesi quadre. Per convenzione anche le tue funzioni si chiamano Verbo-Nome.

### Scrivere un log

```powershell
$log = Join-Path $HOME 'lab\controlli.log'
"$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') Controllo completato" | Add-Content -Path $log
```

`Add-Content` aggiunge righe in fondo al file, come `>>` su Linux. Con la data in formato anno-mese-giorno le righe si ordinano da sole.

## Esempi pratici

Lo spazio libero di ogni disco, con un giudizio:

```powershell
foreach ($d in Get-PSDrive -PSProvider FileSystem) {
    if ($d.Used -eq $null) { continue }
    $totale = $d.Used + $d.Free
    $perc = [math]::Round($d.Free / $totale * 100)
    $stato = if ($perc -lt 10) { "CRITICO" } elseif ($perc -lt 25) { "attenzione" } else { "ok" }
    Write-Host "$($d.Name): $perc% libero - $stato"
}
```

Le unità senza dati di spazio (per esempio un lettore vuoto) vengono saltate con `continue`, come in Python.

## Nella vita reale

::: vitareale
In un piccolo studio il tecnico esterno passa una volta a settimana. Ha uno script che, all'accensione del server, controlla i dischi, verifica che il backup della notte abbia creato il file di oggi e prova a raggiungere stampanti e firewall. Scrive tutto in un log e, se qualcosa non va, mostra un avviso rosso. Venti righe che gli fanno trovare i problemi prima che li trovino i clienti.
:::

## Schema riassuntivo

- Variabili con `$`; testo tra virgolette doppie con sostituzione, `$( )` per i calcoli.
- Array `@( )`, tabelle hash `@{ }`.
- `if / elseif / else` con `-eq`, `-lt`, `-gt`…; blocchi tra graffe.
- `foreach ($x in $elenco) { }` e `ForEach-Object` con `$_`.
- `[PSCustomObject]@{ }` per i risultati; poi `Format-Table`, `Sort-Object`, `Export-Csv`.
- `function Verbo-Nome { param(...) }`.
- Log con `Add-Content` e data `yyyy-MM-dd HH:mm:ss`.

## Esercizi guidati

::: esercizio virgolette | Doppie o singole?
Con `$utente = "anna"`, cosa stampano `Write-Host "Ciao $utente"`, `Write-Host 'Ciao $utente'` e `Write-Host "Lettere: $($utente.Length)"`?
::: soluzione
`Ciao anna`; `Ciao $utente` (le singole non sostituiscono); `Lettere: 4`.
::: fine

::: esercizio da-python | Traduci da Python
Traduci in PowerShell: `for n in range(1, 6): print(n * 2)`.
::: soluzione
`foreach ($n in 1..5) { Write-Host ($n * 2) }`, oppure in pipeline `1..5 | ForEach-Object { $_ * 2 }`. Attenzione: `1..5` include il 5, mentre `range(1, 6)` di Python esclude il 6. Il risultato è lo stesso.
::: fine

::: esercizio servizi | Controlla tre servizi
Scrivi un ciclo che, per i servizi `Spooler`, `W32Time` e `WinDefend`, stampi nome e stato.
::: soluzione
```powershell
foreach ($s in @("Spooler", "W32Time", "WinDefend")) {
    $svc = Get-Service -Name $s -ErrorAction SilentlyContinue
    if ($svc) { Write-Host "$s : $($svc.Status)" } else { Write-Host "$s : non trovato" }
}
```
`-ErrorAction SilentlyContinue` evita l'errore rosso se un servizio non esiste: lo gestisci tu con l'`if`.
::: fine

## Esercizi autonomi

::: esercizio cartella | La cartella più pesante
Scrivi uno script che, per ogni sottocartella della tua cartella utente, calcoli la dimensione in MB e mostri le 5 più grandi.
::: suggerimento
`Get-ChildItem -Directory` elenca le cartelle; `Get-ChildItem -Recurse -File` elenca tutti i file dentro una cartella; `Measure-Object -Property Length -Sum` somma le dimensioni.
::: soluzione
```powershell
$righe = foreach ($c in Get-ChildItem $HOME -Directory) {
    $byte = (Get-ChildItem $c.FullName -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    [PSCustomObject]@{ Cartella = $c.Name; MB = [math]::Round($byte / 1MB) }
}
$righe | Sort-Object MB -Descending | Select-Object -First 5
```
Su cartelle grandi impiega qualche minuto: è normale.
::: fine

::: esercizio funzione | La tua funzione
Scrivi una funzione `Get-Saluto` con un parametro `Nome` che restituisca «Buongiorno» prima delle 13 e «Buonasera» dopo, seguito dal nome.
::: soluzione
```powershell
function Get-Saluto {
    param([string]$Nome)
    if ((Get-Date).Hour -lt 13) { $s = "Buongiorno" } else { $s = "Buonasera" }
    return "$s $Nome"
}
Get-Saluto -Nome "Seba"
```
::: fine

## Laboratorio

Obiettivo: uno script di controllo della rete che registra i risultati e avvisa se qualcosa non va. Tempo: 30 minuti, più eventuali miglioramenti di domenica.

1. Apri il Blocco note su un nuovo file: `notepad $HOME\lab\controllo-rete.ps1`.
2. Scrivi lo script, riga per riga e capendo ogni riga:

```powershell
# controllo-rete.ps1 - controlla se alcuni host rispondono e registra il risultato
$gateway = (Get-NetRoute -DestinationPrefix '0.0.0.0/0' | Sort-Object RouteMetric | Select-Object -First 1).NextHop
$destinazioni = @($gateway, '1.1.1.1', '8.8.8.8', 'www.google.it')
$log = Join-Path $HOME 'lab\controllo-rete.log'
New-Item -ItemType Directory -Force -Path (Split-Path $log) | Out-Null

$risultati = foreach ($d in $destinazioni) {
    [PSCustomObject]@{
        Ora      = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
        Host     = $d
        Risponde = Test-Connection -ComputerName $d -Count 1 -Quiet
    }
}

$risultati | Format-Table -AutoSize
$risultati | ForEach-Object { "$($_.Ora) $($_.Host) $($_.Risponde)" } | Add-Content -Path $log

if ($risultati.Risponde -contains $false) {
    Write-Host "Attenzione: almeno un host non risponde. Applica il metodo della Lezione 6." -ForegroundColor Yellow
} else {
    Write-Host "Tutti gli host rispondono." -ForegroundColor Green
}
```

3. Eseguilo da PowerShell con `& "$HOME\lab\controllo-rete.ps1"` e poi apri il log.
4. Staccati dalla rete (Wi-Fi spento) ed eseguilo di nuovo: cosa cambia nel risultato e nel log?

::: esercizio lab-ps | Capire lo script
Rispondi: (a) come trova lo script l'indirizzo del gateway? (b) Cosa contiene `$risultati.Risponde`? (c) Un `False` significa sempre che l'host è irraggiungibile?
::: soluzione
(a) Prende dalla tabella di routing del PC la rotta predefinita (`0.0.0.0/0`, come la `S*` dei router della Lezione 12) e legge il suo *next hop*; se ce ne sono più di una, sceglie quella con la metrica più bassa. (b) Un elenco con il valore `Risponde` di ogni oggetto, cioè una serie di `True` e `False`: per questo `-contains $false` funziona. (c) No: alcuni server e firewall bloccano il ping (ICMP) pur funzionando. Per un servizio web conta di più `Test-NetConnection` sulla porta 443.
::: fine

**Miglioramento facoltativo.** Aggiungi la funzione `Test-Porta` degli esempi e controlla anche la porta 443 di `www.google.it`.

## Verifica finale

::: quiz l17

## Collegamenti

- Argomento: [PowerShell: script di base](#/topic/C32).
- Prima: [Windows da amministratore](#/lesson/l10), [Python: condizioni e cicli](#/lesson/l11).
- Il metodo per interpretare i risultati è nella [Lezione 6](#/lesson/l06).
