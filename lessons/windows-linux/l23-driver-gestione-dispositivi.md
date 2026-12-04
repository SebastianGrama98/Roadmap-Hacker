---
id: l23
order: 23
title: Periferiche, driver e Gestione dispositivi
category: C
topics: A11, C07, C08
level: 1
minutes: 90
objectives: Spiegare cos'è un driver e da dove prenderlo | Leggere Gestione dispositivi e i suoi codici di errore | Identificare un dispositivo sconosciuto dal suo ID hardware | Aggiornare, ripristinare e reinstallare un driver | Elencare i driver e i dispositivi con problemi da riga di comando | Usare la modalità provvisoria quando un driver impedisce l'avvio
---

Una stampante che non viene vista, una scheda di rete che sparisce dopo un aggiornamento, uno schermo nero dopo aver installato il driver della scheda video: sono problemi di **driver**, tra i più comuni in assistenza. Oggi impari a riconoscerli e a risolverli con ordine.

## Perché ti serve

Il driver è il punto in cui hardware e sistema operativo si parlano: quando qualcosa si rompe lì, l'utente vede un dispositivo «morto» anche se è perfettamente sano. Saper leggere Gestione dispositivi e trovare il driver giusto in pochi minuti è una competenza base di ogni tecnico. E in sicurezza i driver contano: girano con i massimi privilegi, per questo Windows pretende che siano firmati.

## Spiegazione da zero

Un **driver** è un piccolo programma che insegna al sistema operativo come comunicare con un dispositivo preciso: «per stampare con questa stampante, manda questi comandi». Senza driver, Windows vede che c'è «qualcosa» collegato ma non sa usarlo.

Quando colleghi un dispositivo, il **Plug and Play** lo riconosce e cerca un driver: prima tra quelli già presenti in Windows, poi su Windows Update. Per molti dispositivi (mouse, tastiere, chiavette) basta il **driver generico** di Windows. Per altri (schede video, stampanti multifunzione, schede audio professionali) serve il driver del produttore per avere tutte le funzioni.

## Concetti fondamentali

### Da dove prendere i driver

In ordine di preferenza:

1. **Windows Update** (anche negli *Aggiornamenti facoltativi*): driver verificati e firmati.
2. Il sito del **produttore del PC** (pagina di supporto del modello): driver adattati a quel modello, soprattutto per i portatili.
3. Il sito del **produttore del componente** (scheda video, stampante, chipset).

**Mai** da siti di «download di driver» o da programmi che promettono di aggiornarli tutti in un clic: sono una fonte classica di malware e di instabilità.

### La firma dei driver

Le versioni a 64 bit di Windows caricano nel cuore del sistema solo **driver firmati digitalmente**, cioè verificati e non modificati. Questo impedisce a un driver alterato di ottenere il controllo totale del sistema. Disattivare questo controllo «per far funzionare un vecchio dispositivo» è una pessima idea su un PC di lavoro.

### Gestione dispositivi

Si apre con tasto destro su Start → **Gestione dispositivi**, oppure con `devmgmt.msc`. I simboli da riconoscere:

| Simbolo | Significato |
| --- | --- |
| triangolo giallo con il punto esclamativo | il dispositivo ha un problema |
| freccia verso il basso | dispositivo disattivato |
| «Dispositivo sconosciuto» o «Altri dispositivi» | manca il driver |

Nelle **Proprietà** di un dispositivo, la scheda *Generale* mostra lo **stato** con un codice di errore. Alcuni dei più frequenti:

| Codice | Significato | Cosa provare |
| --- | --- | --- |
| 10 | il dispositivo non può essere avviato | aggiornare o reinstallare il driver |
| 22 | il dispositivo è disattivato | riattivarlo |
| 28 | i driver non sono installati | trovare e installare il driver |
| 43 | Windows ha fermato il dispositivo perché ha segnalato problemi | driver, cavo, porta; può essere un guasto hardware |

La scheda **Driver** offre quattro azioni: **Aggiorna driver**, **Ripristina driver** (torna alla versione precedente: utilissimo dopo un aggiornamento che ha rotto qualcosa), **Disabilita**, **Disinstalla** (con l'opzione per rimuovere anche il pacchetto del driver, così Windows non lo reinstalla uguale).

### L'ID hardware: identificare l'ignoto

Ogni dispositivo ha un codice che dice chi l'ha prodotto e che modello è. In Proprietà → scheda **Dettagli** → *Proprietà*: **ID hardware**. Un esempio per un dispositivo PCI:

```text
PCI\VEN_10EC&DEV_8168&SUBSYS_...
```

`VEN` è il produttore (*vendor*), `DEV` il modello. Alcuni produttori da riconoscere: `8086` Intel, `10DE` NVIDIA, `1002` AMD, `10EC` Realtek. Con questi codici cerchi il driver giusto sul sito del produttore. Per i dispositivi USB trovi invece `VID` e `PID`.

### La riga di comando

| Comando | Cosa fa |
| --- | --- |
| `driverquery` | elenca i driver caricati (con `/v` più dettagli) |
| `pnputil /enum-drivers` | elenca i pacchetti di driver installati nel sistema |
| `Get-PnpDevice -PresentOnly \| Where-Object Status -ne 'OK'` | in PowerShell, i dispositivi presenti con un problema |

### Quando il driver impedisce l'avvio

Se dopo un aggiornamento del driver video lo schermo resta nero o Windows si riavvia in continuazione, la **modalità provvisoria** avvia Windows con il minimo dei driver. Ci arrivi da **Avvio avanzato** (Lezione 22) → **Risoluzione dei problemi** → **Opzioni avanzate** → **Impostazioni di avvio** → **Riavvia**, poi scegli la modalità provvisoria. Da lì ripristini o disinstalli il driver colpevole. Se Windows non riesce ad avviarsi più volte di seguito, propone da solo l'ambiente di ripristino.

### E su Linux?

Linux include la maggior parte dei driver direttamente nel kernel, sotto forma di **moduli**. `lspci -nn` mostra i dispositivi PCI con gli stessi codici produttore e modello tra parentesi quadre (per esempio `[10ec:8168]`), e `lsmod` elenca i moduli caricati. Prova nella tua VM: vedrai i dispositivi virtuali di VirtualBox.

## Esempi pratici

Trovare in un colpo solo tutti i dispositivi con problemi e il loro codice:

```powershell
Get-PnpDevice -PresentOnly | Where-Object Status -ne 'OK' | Select-Object Status, Class, FriendlyName, InstanceId
```

`InstanceId` contiene l'ID del dispositivo, con i codici produttore e modello. Se il comando non restituisce niente, nessun dispositivo presente ha problemi.

## Nella vita reale

::: vitareale
Dopo un aggiornamento di Windows, il Wi-Fi di un portatile non funziona più: in Gestione dispositivi la scheda ha il triangolo giallo e il codice 10. Il tecnico apre le proprietà, sceglie **Ripristina driver** e riavvia: il Wi-Fi torna. Poi scarica dal sito del produttore del portatile la versione indicata per quel modello e la annota nel ticket, così se il problema tocca altri portatili uguali la soluzione è pronta.
:::

## Schema riassuntivo

- Driver = traduttore tra Windows e un dispositivo. Plug and Play lo cerca da solo.
- Fonti: Windows Update, produttore del PC, produttore del componente. Mai siti di download generici.
- Windows a 64 bit carica nel kernel solo driver firmati.
- Gestione dispositivi (`devmgmt.msc`): triangolo giallo = problema; codici 10, 22, 28, 43.
- Aggiorna, Ripristina, Disabilita, Disinstalla.
- ID hardware: VEN/DEV (PCI) o VID/PID (USB) per trovare il driver giusto.
- `driverquery`, `pnputil /enum-drivers`, `Get-PnpDevice`.
- Driver che blocca l'avvio → modalità provvisoria.

## Esercizi guidati

::: esercizio codici | Leggi il codice
Per ogni caso indica cosa fai per primo: (a) codice 28 su un «Controller Ethernet»; (b) codice 22 sulla webcam; (c) codice 43 su una chiavetta USB, solo su una porta.
::: soluzione
(a) Mancano i driver della scheda di rete: senza rete Windows Update non aiuta, quindi scarichi il driver da un altro PC (sito del produttore, cercando con l'ID hardware) e lo copi con una chiavetta. (b) È disattivata: la riattivi. (c) Prova la chiavetta su altre porte e la porta con un altro dispositivo: se il problema segue la porta, è la porta (o il suo driver); se segue la chiavetta, è la chiavetta.
::: fine

::: esercizio id | Identifica il dispositivo
Un dispositivo sconosciuto ha ID `PCI\VEN_8086&DEV_15B8`. Di quale produttore è e come trovi il driver?
::: soluzione
`VEN_8086` è Intel. Cerchi «8086 15B8» sul sito di supporto di Intel o, meglio, scarichi dal sito del produttore del PC i driver del chipset e della rete per quel modello. (Quel codice corrisponde a una scheda di rete Ethernet Intel, ma la ricerca è il metodo da imparare.)
::: fine

::: esercizio aggiornamento | L'aggiornamento che rompe
Dopo aver aggiornato il driver della scheda video, lo schermo diventa nero subito dopo il logo di Windows. Cosa fai?
::: soluzione
Avvii in **modalità provvisoria** dall'ambiente di ripristino (dopo due o tre avvii falliti Windows lo propone da solo), apri Gestione dispositivi e usi **Ripristina driver** sulla scheda video, oppure disinstalli il driver: al riavvio Windows userà il driver video di base. Poi installi la versione consigliata dal produttore del PC.
::: fine

## Esercizi autonomi

::: esercizio inventario-driver | L'elenco dei driver
Esporta in un file l'elenco dei driver del tuo PC e trova quanti sono di terze parti, cioè non Microsoft.
::: suggerimento
`driverquery /v /fo csv > driver.csv` crea un file che puoi aprire con Excel; in alternativa `pnputil /enum-drivers` mostra per ogni pacchetto il nome del provider.
::: soluzione
Con `pnputil /enum-drivers` ogni pacchetto installato mostra *Nome del provider* (o *Provider Name*): quelli diversi da Microsoft sono di terze parti (Intel, Realtek, NVIDIA, il produttore del PC…). È un controllo utile anche in sicurezza: un driver di un produttore che non riconosci va indagato.
::: fine

::: esercizio stampante | La stampante «sconosciuta»
Colleghi via USB una vecchia stampante multifunzione: stampa, ma lo scanner non funziona. Perché, e cosa fai?
::: soluzione
Windows ha usato un driver generico che gestisce solo la stampa. Per lo scanner serve il pacchetto completo del produttore: lo cerchi sul suo sito per il modello esatto e per la tua versione di Windows. Se il produttore non lo fornisce più, cerchi un'alternativa ufficiale (per esempio la scansione via rete o il driver universale del produttore), non un driver da siti sconosciuti.
::: fine

## Laboratorio

Obiettivo: fare il punto su periferiche e driver del tuo PC e della VM. Tempo: 30 minuti.

1. Apri Gestione dispositivi. Dal menu **Visualizza** attiva **Mostra dispositivi nascosti**: compaiono i dispositivi collegati in passato (chiavette, telefoni) che non sono presenti ora.
2. Apri le proprietà della scheda di rete che usi: annota versione e data del driver (scheda *Driver*) e l'ID hardware (scheda *Dettagli*). Risali al produttore con il codice VEN o VID.
3. In PowerShell esegui il comando degli esempi pratici. Ci sono dispositivi con problemi?
4. Esegui `pnputil /enum-drivers` e conta i driver di terze parti più importanti (video, rete, audio, chipset).
5. Nella VM Ubuntu esegui `lspci -nn` e `lsmod | head`: riconosci la scheda di rete virtuale e il suo codice produttore?
6. Aggiungi alla «carta d'identità» del PC: versioni dei driver di rete e video, e se hai trovato dispositivi con problemi.

::: esercizio lab-driver | Riflessione
Perché è meglio annotare la versione del driver di rete **prima** di aggiornarlo?
::: soluzione
Perché se l'aggiornamento crea problemi sai a quale versione tornare e puoi verificare di esserci tornato davvero. «Ripristina driver» funziona solo per l'ultima versione precedente: con l'annotazione hai un riferimento anche dopo più aggiornamenti, e puoi riportarlo nel ticket.
::: fine

## Verifica finale

::: quiz l23

## Collegamenti

- Argomenti: [Periferiche e driver](#/topic/A11), [Driver](#/topic/C07), [Gestione dispositivi](#/topic/C08).
- Prima: [scheda madre e firmware](#/lesson/l22). Dopo: [assemblaggio e diagnostica](#/lesson/l24).
