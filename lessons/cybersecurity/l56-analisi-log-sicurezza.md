---
id: l56
order: 56
title: Analisi dei log di sicurezza
category: F
topics: F10
level: 2
minutes: 150
objectives: Riconoscere gli eventi di sicurezza più importanti di Windows | Estrarre eventi con Get-WinEvent ed esportarli | Trovare gli accessi sospetti nei log di Linux | Costruire una cronologia unendo più fonti | Spiegare a cosa servono un SIEM e la sincronizzazione degli orologi | Scrivere una breve nota di analisi
---

Ogni sistema racconta quello che gli succede nei **log**. Un attaccante può nascondersi bene, ma quasi sempre lascia tracce: tentativi di accesso falliti, un account creato di notte, un servizio nuovo, un registro cancellato. Saperle trovare e metterle in fila è il lavoro quotidiano di un analista di sicurezza, ed è utilissimo anche a un sistemista per capire «cosa è successo stanotte».

## Perché ti serve

Nella Lezione 10 hai aperto il Visualizzatore eventi, nella 40 hai usato `journalctl`, nella 44 hai scritto uno script per i log SSH. Qui metti tutto insieme con un obiettivo preciso: **rispondere a domande di sicurezza**. Chi ha provato ad accedere? Da dove? Ci è riuscito? Cosa ha fatto dopo? È il cuore del lavoro in un SOC e del progetto P12.

## Spiegazione da zero

Un'analisi dei log segue sempre lo stesso schema:

1. **la domanda**: che cosa voglio sapere? («Ci sono stati accessi riusciti dopo molti tentativi falliti?»);
2. **le fonti**: quali log possono rispondere? (registro Sicurezza di Windows, journal di Linux, firewall, VPN);
3. **il filtro**: estrarre solo gli eventi utili, nel periodo giusto;
4. **la correlazione**: mettere in fila eventi di fonti diverse in una **cronologia**;
5. **la conclusione**: cosa è successo, con quale certezza, cosa fare.

## Concetti fondamentali

### Gli eventi di Windows da conoscere

Nel registro **Sicurezza** di Windows:

| ID | Evento |
| --- | --- |
| **4624** | accesso riuscito |
| **4625** | accesso fallito |
| **4634** | disconnessione |
| **4672** | accesso con privilegi speciali (un amministratore) |
| **4720** | account utente creato |
| **4728** / **4732** | utente aggiunto a un gruppo di sicurezza globale / locale |
| **4740** | account bloccato (Lezione 32) |
| **1102** | il registro di controllo è stato cancellato |

Nel registro **Sistema**, l'evento **7045** segnala l'installazione di un nuovo servizio: un classico dei malware che vogliono ripartire a ogni avvio (Lezione 39).

Negli eventi di accesso, il **tipo di accesso** (*Logon Type*) dice come è avvenuto: **2** al computer (tastiera), **3** dalla rete (per esempio una cartella condivisa), **10** con desktop remoto. Un 4625 di tipo 10 da un indirizzo esterno, ripetuto centinaia di volte, è un attacco alle password via RDP.

Un 1102 merita sempre attenzione: chi cancella il registro di sicurezza, se non è una manutenzione documentata, vuole cancellare le proprie tracce.

### Quali eventi vengono registrati

Windows registra solo ciò che i **criteri di controllo** gli chiedono. `auditpol /get /category:*` (da amministratore) mostra cosa è attivo. In azienda i criteri si impostano con i GPO, e i registri hanno una **dimensione massima**: se è piccola, gli eventi vecchi vengono sovrascritti in poche ore.

### Get-WinEvent

```powershell
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625; StartTime=(Get-Date).AddDays(-1)} |
  Select-Object TimeCreated, Id -First 10
```

Per leggere i campi interni dell'evento (utente, indirizzo, tipo di accesso), si legge la sua versione XML:

```powershell
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625; StartTime=(Get-Date).AddDays(-1)} -ErrorAction SilentlyContinue |
  ForEach-Object {
    $dati = @{}
    ([xml]$_.ToXml()).Event.EventData.Data | ForEach-Object { $dati[$_.Name] = $_.'#text' }
    [pscustomobject]@{
      Ora    = $_.TimeCreated.ToString('yyyy-MM-dd HH:mm:ss')
      Utente = $dati['TargetUserName']
      IP     = $dati['IpAddress']
      Tipo   = $dati['LogonType']
    }
  } | Export-Csv accessi-falliti.csv -NoTypeInformation -Encoding UTF8
```

Serve una console come amministratore: il registro Sicurezza è protetto.

### Linux

| Domanda | Comando |
| --- | --- |
| Tentativi SSH falliti di oggi | `journalctl -u ssh --since today \| grep -Ei "invalid user\|failed"` |
| Accessi riusciti | `journalctl -u ssh --since today \| grep Accepted` |
| Uso di sudo | `journalctl _COMM=sudo --since today` |
| Ultimi accessi alla macchina | `last -n 20` |
| Blocchi del firewall | `journalctl -k \| grep "UFW BLOCK"` |
| Esportare per un'analisi | `journalctl -u ssh --since today -o json > ssh.json` |

### Correlazione, orologi e SIEM

Correlare significa mettere in fila eventi di fonti diverse: «alle 2:14 il firewall registra connessioni dall'IP X; alle 2:16 un accesso VPN riuscito con l'utente Y; alle 2:20 sul file server un nuovo servizio». Ma funziona solo se **tutti gli orologi sono sincronizzati**: per questo in azienda ogni sistema prende l'ora da un server NTP (i PC del dominio dal controller di dominio), e nelle analisi si annota sempre il **fuso orario** dei log.

Con decine di sistemi, nessuno legge i log macchina per macchina: si raccolgono tutti in un **SIEM** (*Security Information and Event Management*), che li conserva, li rende cercabili e genera allarmi con regole del tipo «più di 20 accessi falliti in 5 minuti seguiti da un accesso riuscito». Esistono prodotti commerciali e soluzioni open source come Wazuh. Il principio è quello che fai a mano in questa lezione.

## Esempi pratici

Uno script Python che unisce in una sola cronologia gli eventi SSH di Linux, esportati in JSON, e quelli di Windows, esportati in CSV con lo script PowerShell qui sopra:

```python
"""Unisce eventi Linux (journalctl -o json) e Windows (CSV esportato) in un'unica cronologia."""
import csv
import json
import sys
from datetime import datetime


def eventi_linux(percorso):
    with open(percorso, encoding="utf-8") as f:
        for riga in f:
            if not riga.strip():
                continue
            e = json.loads(riga)
            ora = datetime.fromtimestamp(int(e["__REALTIME_TIMESTAMP"]) / 1_000_000)
            yield ora, e.get("_HOSTNAME", "linux"), e.get("MESSAGE", "")


def eventi_windows(percorso, formato="%Y-%m-%d %H:%M:%S"):
    with open(percorso, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            ora = datetime.strptime(r["Ora"], formato)
            yield ora, "windows", f"Accesso fallito: utente {r['Utente']}, IP {r['IP']}, tipo {r['Tipo']}"


def main(file_linux, file_windows):
    tutti = sorted([*eventi_linux(file_linux), *eventi_windows(file_windows)])
    for ora, origine, testo in tutti:
        print(f"{ora:%Y-%m-%d %H:%M:%S}  {origine:<8}  {testo}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("Uso: python3 cronologia.py ssh.json windows.csv")
    main(sys.argv[1], sys.argv[2])
```

`__REALTIME_TIMESTAMP` è in microsecondi dal 1970, in UTC: `fromtimestamp` lo converte nell'ora locale del computer su cui esegui lo script. `utf-8-sig` gestisce il carattere invisibile che Windows mette all'inizio dei file UTF-8 esportati.

## Nella vita reale

::: vitareale
Lunedì mattina un'utente segnala che dalla sua casella sono partite e-mail che non ha scritto. L'analista mette in fila tre fonti: i log di accesso del servizio di posta mostrano un accesso riuscito alle 3:12 di domenica da un Paese straniero; poco prima, 40 tentativi falliti dallo stesso indirizzo; alle 3:15 la creazione di una regola che inoltra la posta all'esterno. Nei log della VPN e dei PC non c'è nulla: l'attacco ha riguardato solo l'account cloud. Conclusione nella nota: password indovinata o riusata, MFA non attiva per quell'utente. Azioni: reset, revoca delle sessioni, rimozione della regola, MFA obbligatoria, controllo degli altri account senza MFA.
:::

## Schema riassuntivo

- Metodo: domanda, fonti, filtro, correlazione, conclusione.
- Windows Sicurezza: 4624, 4625, 4634, 4672, 4720, 4728/4732, 4740, 1102; Sistema: 7045. Tipo di accesso 2, 3, 10.
- `auditpol /get /category:*`; dimensione dei registri.
- `Get-WinEvent -FilterHashtable @{LogName=…; Id=…; StartTime=…}`; campi interni dall'XML; `Export-Csv`.
- Linux: `journalctl -u ssh`, `_COMM=sudo`, `last`, `UFW BLOCK`, `-o json`.
- Correlazione solo con orologi sincronizzati (NTP) e fuso orario annotato. SIEM per raccogliere e generare allarmi.

## Esercizi guidati

::: esercizio id | Che evento è?
Cosa indicano: 4625 di tipo 3 ripetuto 300 volte in 10 minuti; un 4720 alle 23:40 di sabato; un 1102 senza ticket di manutenzione?
::: soluzione
Il primo: tentativi di accesso dalla rete con password sbagliate, un attacco alle password (o un servizio configurato con una password vecchia: si verifica l'origine). Il secondo: un account creato fuori orario, da verificare subito con chi l'ha creato. Il terzo: il registro di sicurezza cancellato, segnale grave di qualcuno che copre le tracce.
::: fine

::: esercizio sequenza | La sequenza sospetta
Quale sequenza è la più preoccupante? (a) dieci 4625 per lo stesso utente, poi nulla; (b) dieci 4625 e poi un 4624 per lo stesso utente dallo stesso IP; (c) un 4624 di tipo 2 alle 8:30.
::: soluzione
La (b): dopo molti tentativi falliti, uno è **riuscito**. Potrebbe essere l'utente che alla fine ricorda la password, ma va verificato con lui e controllato cosa è successo dopo l'accesso. La (a) è un tentativo fallito; la (c) è un normale accesso al mattino.
::: fine

::: esercizio orologi | L'orologio sbagliato
Nella cronologia, il PC risulta infettato **prima** di aver aperto l'allegato. Qual è la spiegazione più probabile?
::: soluzione
Gli orologi non sono sincronizzati, oppure due fonti usano fusi orari diversi (una in UTC, una in ora locale). Prima di trarre conclusioni si verificano ora e fuso di ogni fonte: per questo la sincronizzazione NTP e l'annotazione del fuso sono requisiti, non dettagli.
::: fine

## Esercizi autonomi

::: esercizio domande | Le domande giuste
Un responsabile ti chiede: «Controlla se qualcuno è entrato nel server stanotte». Scrivi le domande precise che trasformi in ricerche nei log.
::: soluzione
Ci sono stati accessi riusciti tra le 20 e le 7, e da quali indirizzi e utenti? Sono preceduti da tentativi falliti? Gli utenti e gli indirizzi sono noti e attesi? Dopo l'accesso: uso di sudo o accessi con privilegi, nuovi account, nuovi servizi o attività pianificate, registri cancellati? Le connessioni risultano anche nei log del firewall o della VPN? Ogni domanda corrisponde a una ricerca con un filtro di tempo preciso.
::: fine

::: esercizio nota | La nota di analisi
Scrivi la struttura di una nota di analisi di una pagina.
::: soluzione
1. Domanda e richiedente. 2. Periodo analizzato e fonti (con fuso orario). 3. Cronologia degli eventi rilevanti. 4. Conclusione, con il **livello di certezza** («confermato», «probabile», «non determinabile con i log disponibili»). 5. Azioni consigliate. 6. Limiti dell'analisi (log mancanti, sovrascritti, orologi). Niente supposizioni presentate come fatti.
::: fine

## Laboratorio

Obiettivo: generare eventi nel tuo laboratorio, estrarli da Windows e da Linux e scrivere una nota di analisi. Tempo: 110 minuti in due sessioni.

**Parte 1 — gli eventi Windows (40 minuti).** Sul tuo PC Windows, in PowerShell come amministratore (oppure sul client Windows della Lezione 32; non sul controller di dominio, dove gli utenti normali non possono accedere localmente):

1. `auditpol /get /category:*`: gli accessi riusciti e falliti sono registrati?
2. Crea un utente di prova: `net user prova UnaPasswordLunga-2028 /add`.
3. Genera tre accessi falliti: `runas /user:prova cmd` e scrivi una password sbagliata, tre volte. Poi uno riuscito con quella giusta.
4. Estrai i 4625 con lo script PowerShell dei concetti fondamentali e apri il CSV. Trovi i tre tentativi? Che tipo di accesso risulta?
5. Cerca anche il 4624 dell'accesso riuscito e il 4720 della creazione dell'utente. Infine cancella l'utente: `net user prova /delete`.

**Parte 2 — gli eventi Linux (30 minuti).**

6. Dalla VM Desktop, sulla rete `LabServer`, prova tre accessi SSH a `srv-lab` con un utente inesistente, poi uno con il tuo utente e la chiave.
7. Sul server: `journalctl -u ssh --since today -o json > ssh.json`, e `journalctl _COMM=sudo --since today`.

**Parte 3 — la cronologia (25 minuti).** Copia i due file nella stessa cartella e usa `cronologia.py`. Gli eventi delle due macchine sono in ordine credibile? Confronta gli orologi: `timedatectl` su Linux, `w32tm /query /status` su Windows.

**Parte 4 — la nota (15 minuti).** Scrivi la nota di analisi con la struttura dell'esercizio autonomo, come se gli eventi fossero reali. Mettila nel quaderno di sicurezza del progetto P12.

::: esercizio lab-log | Le domande del laboratorio
Rispondi: che tipo di accesso risultava negli eventi generati con `runas`? Gli orologi delle due VM erano allineati?
::: soluzione
Con `runas` l'accesso risulta di tipo **2** (interattivo), anche se avviene da una finestra già aperta: è un accesso con le credenziali dell'utente su quella macchina. Gli orologi delle VM prendono l'ora dal PC tramite VirtualBox o da Internet con NTP: di solito differiscono di pochi secondi. Se trovi differenze maggiori, annotale nella sezione «Limiti» della nota: è esattamente il tipo di dettaglio che in un'analisi vera cambia le conclusioni.
::: fine

## Verifica finale

::: quiz l56

## Collegamenti

- Argomento: [Analisi dei log](#/topic/F10). Progetto: [P12 · Laboratorio di cybersecurity](#/project/P12).
- Prima: [Visualizzatore eventi](#/lesson/l10), [Active Directory](#/lesson/l32), [systemd e log](#/lesson/l40), [Python per l'automazione](#/lesson/l44).
- Dopo: [hardening di Windows e Linux](#/lesson/l57).
