---
id: l25
order: 25
title: Permessi NTFS e cartelle condivise
category: C
topics: C04
level: 1
minutes: 90
objectives: Leggere e modificare i permessi NTFS di una cartella | Spiegare l'ereditarietà e l'accesso effettivo | Distinguere permessi di condivisione e permessi NTFS | Applicare la regola del permesso più restrittivo | Assegnare i permessi ai gruppi e non alle persone | Usare icacls e i cmdlet SMB da riga di comando
---

Nella Lezione 8 hai visto i permessi di Linux: proprietario, gruppo, altri. Windows ragiona in modo più ricco: ogni cartella ha un elenco di chi può fare cosa. Oggi impari a preparare una **cartella condivisa** come in un ufficio vero, con accessi diversi per gruppi diversi.

## Perché ti serve

«Non vedo la cartella Acquisti», «Perché il nuovo collega può aprire le buste paga?», «Ho cancellato per sbaglio un file del reparto»: sono ticket quotidiani in qualsiasi azienda con un server di file. E in sicurezza i permessi sbagliati sulle cartelle condivise sono tra le prime cose che si controllano: è da lì che spesso escono i dati.

## Spiegazione da zero

Su un disco NTFS ogni file e cartella ha un **elenco di controllo di accesso** (ACL): una lista di righe del tipo «questo utente o gruppo può fare questo». Le vedi con tasto destro → **Proprietà** → scheda **Sicurezza**.

Quando una cartella viene **condivisa** in rete, si aggiunge un secondo controllo: i **permessi di condivisione**, che valgono solo per chi accede da un altro computer.

## Concetti fondamentali

### I permessi NTFS

| Permesso | Cosa consente |
| --- | --- |
| **Controllo completo** | tutto, compreso cambiare i permessi e diventare proprietario |
| **Modifica** | leggere, scrivere, creare ed eliminare |
| **Lettura ed esecuzione** | aprire file ed eseguire programmi |
| **Visualizzazione contenuto cartella** | vedere l'elenco dei file (solo cartelle) |
| **Lettura** | aprire e leggere |
| **Scrittura** | creare file e scrivere, senza eliminare |

Ogni permesso può essere **Consenti** o **Nega**. Un **Nega esplicito** prevale su un Consenti: per questo si usa raramente, solo per eccezioni precise. Di solito basta non dare il permesso.

### Ereditarietà

Una sottocartella **eredita** i permessi della cartella che la contiene (nell'elenco li vedi in grigio). È comodo: imposti i permessi una volta in alto e valgono per tutto ciò che sta sotto. Per dare a una sottocartella permessi diversi si **disattiva l'ereditarietà** (pulsante *Avanzate*) e si impostano da capo.

Quando un utente appartiene a più gruppi, i suoi permessi si **sommano**. Per sapere cosa può fare davvero una persona c'è la scheda **Accesso effettivo**, in *Avanzate*: scegli l'utente e vedi il risultato finale.

### Permessi di condivisione

Sono solo tre: **Lettura**, **Modifica**, **Controllo completo**. Quando un utente accede **dalla rete**, Windows applica **sia** quelli di condivisione **sia** quelli NTFS, e vale **il più restrittivo** dei due.

| Condivisione | NTFS | Accesso effettivo dalla rete |
| --- | --- | --- |
| Modifica | Lettura | Lettura |
| Lettura | Modifica | Lettura |
| Modifica | Modifica | Modifica |

La pratica più diffusa: nella condivisione dai **Modifica** (o Controllo completo) ai gruppi che devono accedere, e gestisci il dettaglio con i **permessi NTFS**, che valgono anche per chi lavora direttamente su quel computer. Un solo punto in cui ragionare, meno errori.

### Gruppi, non persone

I permessi si assegnano ai **gruppi** (Contabilità, Acquisti, Direzione), e le persone si mettono nei gruppi. Quando qualcuno cambia reparto si cambia il gruppo, non decine di cartelle. È la stessa regola della Lezione 8, e in un dominio Active Directory diventerà ancora più importante.

### Le condivisioni da riga di comando

| Comando | Cosa fa |
| --- | --- |
| `icacls C:\Dati\Contabilita` | mostra i permessi NTFS |
| `icacls C:\Dati\Contabilita /grant "Contabilita:(OI)(CI)M"` | dà Modifica al gruppo, ereditata da file `(OI)` e sottocartelle `(CI)` |
| `net share` | elenca le cartelle condivise |
| `Get-SmbShare` | lo stesso in PowerShell |
| `New-SmbShare -Name Contabilita -Path C:\Dati\Contabilita -ChangeAccess Contabilita` | crea una condivisione con Modifica per il gruppo |

Nelle sigle di `icacls`: `F` controllo completo, `M` modifica, `RX` lettura ed esecuzione, `R` lettura, `W` scrittura.

Si accede a una cartella condivisa con il percorso di rete `\\NOMEPC\Condivisione`, da Esplora file o da Win+R.

::: nota Le condivisioni nascoste
Windows crea da solo alcune condivisioni amministrative, come `C$` e `ADMIN$`, accessibili solo agli amministratori. Il simbolo `$` finale nasconde una condivisione dall'elenco, ma non la protegge: la protezione vera sono i permessi.
:::

## Esempi pratici

L'ufficio di un piccolo studio, tradotto in permessi:

| Cartella | Contabilità | Commerciale | Direzione |
| --- | --- | --- | --- |
| `\\SERVER\Contabilita` | Modifica | nessuno | Lettura |
| `\\SERVER\Commerciale` | nessuno | Modifica | Lettura |
| `\\SERVER\Comune` | Modifica | Modifica | Modifica |
| `\\SERVER\Direzione` | nessuno | nessuno | Modifica |

Chi non deve accedere non riceve nessun permesso: non serve «negare». Prima di costruire le cartelle, si scrive sempre una tabella come questa e la si fa approvare da chi è responsabile dei dati.

## Nella vita reale

::: vitareale
Un dipendente dell'ufficio commerciale riesce ad aprire i file della contabilità. Il tecnico guarda la scheda **Accesso effettivo**: l'utente è finito per errore nel gruppo Contabilità durante un cambio di ruolo di due anni prima, e nessuno l'aveva tolto. Lo rimuove, verifica di nuovo l'accesso effettivo e propone un controllo periodico dei membri dei gruppi. Il permesso sbagliato non era sulla cartella, ma nella composizione dei gruppi.
:::

## Schema riassuntivo

- NTFS: controllo completo, modifica, lettura ed esecuzione, visualizzazione, lettura, scrittura.
- Nega esplicito prevale su Consenti: usalo raramente.
- Ereditarietà dall'alto; i permessi di più gruppi si sommano; **Accesso effettivo** mostra il risultato.
- Condivisione: lettura, modifica, controllo completo. Dalla rete vale il più restrittivo tra condivisione e NTFS.
- Pratica comune: condivisione larga ai gruppi giusti, dettaglio con NTFS.
- Permessi ai gruppi, persone nei gruppi.
- `icacls`, `net share`, `Get-SmbShare`, `New-SmbShare`, percorso `\\PC\Condivisione`.

## Esercizi guidati

::: esercizio restrittivo | Il più restrittivo
Anna accede dalla rete alla cartella Progetti. Condivisione: Lettura per Tutti. NTFS: Modifica per il gruppo Tecnici, di cui Anna fa parte. Può salvare un file? E se lavorasse direttamente sul server?
::: soluzione
Dalla rete no: tra Lettura (condivisione) e Modifica (NTFS) vale il più restrittivo, cioè Lettura. Seduta al server sì: lì la condivisione non entra in gioco e valgono solo i permessi NTFS, cioè Modifica. Per farla lavorare dalla rete va cambiata la condivisione.
::: fine

::: esercizio somma | Più gruppi
Luca è nei gruppi Commerciale (Lettura sulla cartella Listini) e Responsabili (Modifica sulla stessa cartella). Che permessi ha? E se il gruppo Commerciale avesse un Nega in scrittura?
::: soluzione
Senza Nega i permessi si sommano: Luca ha Modifica. Con un Nega esplicito sulla scrittura per Commerciale, il Nega prevale: Luca non può scrivere, anche se Responsabili lo consente. Ecco perché il Nega va usato con estrema cautela.
::: fine

::: esercizio icacls | Leggi icacls
`icacls C:\Dati\Acquisti` mostra la riga `PC01\Acquisti:(OI)(CI)(M)`. Cosa significa?
::: soluzione
Il gruppo locale Acquisti del computer PC01 ha il permesso **Modifica** sulla cartella, ereditato dai file (`OI`, *object inherit*) e dalle sottocartelle (`CI`, *container inherit*).
::: fine

## Esercizi autonomi

::: esercizio progetta | Progetta le cartelle
Un'officina ha tre reparti: Amministrazione, Officina, Titolare. Servono: una cartella per i preventivi (l'officina li scrive, l'amministrazione li legge e li modifica, il titolare li legge), una per le fatture (solo amministrazione e titolare), una comune per tutti. Scrivi la tabella dei permessi.
::: soluzione
Preventivi: Officina Modifica, Amministrazione Modifica, Titolare Lettura. Fatture: Amministrazione Modifica, Titolare Modifica (o Lettura, se non deve toccarle), Officina nessuno. Comune: tutti Modifica. Tutti i permessi ai **gruppi**; le persone vengono aggiunte ai gruppi. Nella condivisione, Modifica ai tre gruppi; il dettaglio con NTFS.
::: fine

::: esercizio cancellato | Il file cancellato
Un utente ha cancellato per errore un file da una cartella condivisa: dal suo cestino non si recupera. Perché? Cosa puoi fare, e cosa previeni per il futuro?
::: soluzione
I file eliminati da una condivisione di rete non passano dal cestino del PC dell'utente. Si recupera dalle **versioni precedenti** della cartella (copie shadow, se attive sul server) o dal **backup** (Lezione 30). Per il futuro: backup verificati e copie shadow attive sul server; e valutare se quell'utente debba davvero poter eliminare file in quella cartella.
::: fine

## Laboratorio

Obiettivo: costruire sul tuo PC una cartella condivisa con permessi per gruppo, provarla con un utente di prova e poi rimuovere tutto. Tempo: 30 minuti. Serve PowerShell **come amministratore**.

1. Crea gruppo, utente di prova e cartelle (scegli tu una password di prova che non usi altrove):

```powershell
net localgroup Contabilita /add
net user provalab Prova!Lab2027 /add
mkdir C:\LabDati\Contabilita, C:\LabDati\Comune
```

2. Imposta i permessi NTFS della cartella Contabilità: togli l'ereditarietà e dai controllo completo a SYSTEM e agli amministratori (indicati con i loro identificativi fissi, che funzionano in qualsiasi lingua di Windows) e Modifica al gruppo:

```powershell
icacls C:\LabDati\Contabilita /inheritance:r /grant:r "*S-1-5-18:(OI)(CI)F" "*S-1-5-32-544:(OI)(CI)F" "Contabilita:(OI)(CI)M"
icacls C:\LabDati\Contabilita
```

3. Prova come utente di prova: `runas /user:provalab cmd` apre un prompt come provalab. Nel nuovo prompt prova `dir C:\LabDati\Contabilita`: accesso negato, perché provalab non è nel gruppo. Chiudi quel prompt.
4. Aggiungi l'utente al gruppo con `net localgroup Contabilita provalab /add` e ripeti il punto 3: ora funziona, e puoi anche creare un file con `echo prova > C:\LabDati\Contabilita\test.txt`.
5. Condividi la cartella e provala dalla «rete» (il tuo stesso PC):

```powershell
New-SmbShare -Name Contabilita -Path C:\LabDati\Contabilita -ChangeAccess Contabilita
Get-SmbShare
```

Dal prompt di provalab: `dir \\localhost\Contabilita`.

6. Apri le proprietà della cartella → **Sicurezza** → **Avanzate** → **Accesso effettivo**, scegli provalab e controlla il risultato.
7. **Riordina**: `Remove-SmbShare -Name Contabilita -Force`, `net user provalab /delete`, `net localgroup Contabilita /delete`, e poi elimina `C:\LabDati`.

::: esercizio lab-ntfs | Cosa è successo al punto 4
Perché al punto 3 l'accesso era negato e al punto 4 funziona, senza toccare la cartella?
::: soluzione
I permessi della cartella non sono cambiati: è cambiata la composizione del gruppo. Dando i permessi al gruppo, basta aggiungere o togliere persone dal gruppo per cambiare chi accede. `runas` crea un nuovo accesso, quindi vede subito la nuova appartenenza al gruppo; un utente già collegato dovrebbe invece disconnettersi e riconnettersi.
::: fine

## Verifica finale

::: quiz l25

## Collegamenti

- Argomento: [Permessi NTFS e condivisioni](#/topic/C04).
- Prima: [permessi in Linux](#/lesson/l08), [account e gruppi di Windows](#/lesson/l10).
- Nella Fase 2 gli stessi concetti tornano in un dominio, con [Active Directory](#/topic/C14).
