---
id: l22
order: 22
title: Scheda madre, firmware UEFI e alimentatore
category: A
topics: A05, A06, A09
level: 1
minutes: 120
objectives: Riconoscere i componenti e i connettori di una scheda madre | Scegliere componenti compatibili tra loro | Entrare nel firmware UEFI e cambiare l'ordine di avvio | Distinguere GPT e MBR e sapere quale usa il tuo disco | Attivare in sicurezza virtualizzazione e profili della memoria | Dimensionare un alimentatore e capire l'efficienza
---

Nella Lezione 14 hai visto cosa succede dentro il processore e la memoria. Oggi guardi **dove** stanno e **come** si collegano: la scheda madre, il firmware che la fa partire e l'alimentatore che dà energia a tutto. Sull'alimentatore giochi in casa: è elettrotecnica.

## Perché ti serve

Montare RAM aggiuntiva, sostituire un disco, avviare un PC da chiavetta, attivare la virtualizzazione per le VM: sono lavori da tecnico IT di tutti i giorni, e passano tutti da qui. E capire un alimentatore ti permette di diagnosticare PC che si spengono sotto carico, un guasto che molti tecnici scambiano per un problema di software.

## Spiegazione da zero

La **scheda madre** è il circuito principale del computer: tutti i componenti ci si collegano, direttamente o con un cavo. Il **chipset** è il componente che gestisce le comunicazioni tra processore e periferiche (USB, SATA, slot aggiuntivi), e decide molte delle possibilità della scheda.

Il **firmware** (oggi **UEFI**, un tempo **BIOS**) è il piccolo programma salvato sulla scheda madre che parte per primo quando premi il pulsante: controlla l'hardware (il **POST**, *Power-On Self-Test*), poi cerca un sistema operativo da avviare.

L'**alimentatore** trasforma la tensione alternata della rete in tensioni continue (12 V, 5 V, 3,3 V) per i componenti.

## Concetti fondamentali

### La scheda madre

| Componente | A cosa serve | Da sapere |
| --- | --- | --- |
| **Socket** | alloggia il processore | deve corrispondere esattamente alla CPU |
| **Slot RAM** (DIMM) | moduli di memoria | DDR4 e DDR5 non sono intercambiabili; nei portatili si usano moduli più piccoli (SO-DIMM) o RAM saldata |
| **Slot PCIe** | scheda video, schede di rete, controller | x16 per la scheda video, x1 o x4 per le altre |
| **Slot M.2** | SSD (SATA o NVMe) | controlla nel manuale quale tipo supporta |
| **Porte SATA** | dischi e SSD SATA | con un cavo dati e un cavo di alimentazione |
| **Connettore ATX 24 pin** | alimentazione principale | |
| **Connettore EPS 8 pin** (CPU) | alimentazione del processore | vicino al socket, in alto a sinistra di solito |
| **Pannello frontale** | pulsante di accensione, LED, USB e audio frontali | segui lo schema del manuale |
| **Batteria a bottone** (CR2032) | mantiene data e impostazioni del firmware | scarica = orologio sbagliato a ogni avvio |

I **formati** più comuni sono ATX (grande), micro-ATX e mini-ITX (piccola): il case deve supportare il formato della scheda.

**Regola d'oro della compatibilità**: CPU ↔ socket e chipset; RAM ↔ tipo supportato dalla scheda; SSD ↔ tipo di slot M.2; scheda madre ↔ formato del case; tutto ↔ potenza e connettori dell'alimentatore. Il manuale della scheda madre e il sito del produttore (con l'elenco delle CPU supportate e della versione di firmware necessaria) sono la fonte da consultare.

### Entrare nel firmware

Durante l'accensione si preme un tasto, di solito **Canc** (Del) o **F2**. Un altro tasto (spesso **F12**, F11, F8 o Esc) apre il **menu di avvio** per scegliere una volta sola da cosa partire, per esempio la chiavetta di installazione. I tasti cambiano da produttore a produttore: li trovi sul manuale o nella schermata di avvio.

Da Windows puoi arrivarci senza indovinare il momento giusto: **Impostazioni** → **Sistema** → **Ripristino** → **Avvio avanzato: Riavvia ora**, poi **Risoluzione dei problemi** → **Opzioni avanzate** → **Impostazioni firmware UEFI**.

### Le impostazioni che toccherai davvero

| Impostazione | Quando |
| --- | --- |
| **Ordine di avvio** (*Boot order*) | per installare un sistema da chiavetta |
| **Virtualizzazione** (Intel VT-x, AMD SVM o AMD-V) | per le macchine virtuali (Lezione 1) |
| **Secure Boot** | lasciarlo attivo; serve a Windows 11 |
| **TPM** (fTPM su AMD, PTT su Intel) | lasciarlo attivo; serve a Windows 11 e alla cifratura |
| **Profilo della memoria** (XMP o EXPO) | per far lavorare la RAM alla velocità dichiarata |

Due regole di prudenza: cambia **una cosa alla volta** e annota cosa hai cambiato; non interrompere mai un **aggiornamento del firmware** (niente spegnimenti, portatile collegato alla corrente). Un aggiornamento interrotto può rendere la scheda inutilizzabile.

Se una modifica impedisce l'avvio, si può riportare il firmware alle impostazioni di fabbrica con il **reset della CMOS**: un ponticello o un pulsante sulla scheda (vedi il manuale), oppure togliendo per qualche minuto la batteria a bottone, a PC scollegato.

### GPT e MBR

Il disco ha una tabella che descrive le sue partizioni. Ne esistono due tipi:

| | MBR (vecchio) | GPT (moderno) |
| --- | --- | --- |
| Dimensione massima del disco | circa 2 TB | praticamente illimitata |
| Partizioni | 4 principali | fino a 128 in Windows |
| Avvio | BIOS tradizionale (o modalità di compatibilità CSM) | UEFI |

Windows 11 si avvia in modalità UEFI da dischi GPT. Un disco di dati MBR più grande di 2 TB mostra solo una parte della sua capacità: va convertito in GPT (dopo aver salvato i dati).

### L'alimentatore

**Dimensionamento**: somma i consumi massimi dei componenti (il processore e la scheda video pesano più di tutto) e aggiungi un margine, di solito tra il 30 e il 50%. Un alimentatore lavora meglio, più fresco e più silenzioso intorno al 50–60% del carico.

**Efficienza**: è il rapporto tra la potenza fornita ai componenti e quella presa dalla rete. Un alimentatore al 90% che fornisce 400 W preleva circa 444 W dalla presa: i 44 W di differenza diventano calore. La certificazione **80 PLUS** (Bronze, Silver, Gold, Platinum, Titanium) garantisce efficienze minime crescenti; i valori esatti dipendono dal carico e dalla tensione di rete.

**Altri criteri**: i connettori necessari (le schede video recenti possono usare il connettore 12V-2x6, detto anche 12VHPWR), le protezioni (sovratensione, sovracorrente, cortocircuito), la qualità del produttore. Un alimentatore scadente è il componente che più spesso danneggia gli altri.

::: attenzione Sicurezza elettrica
Non aprire mai un alimentatore: i condensatori possono restare carichi anche a spina staccata. Si sostituisce intero. Prima di lavorare dentro un PC, scollegalo dalla presa e premi il pulsante di accensione qualche secondo per scaricare l'energia residua.
:::

Per i server e i PC importanti si usa un **gruppo di continuità** (UPS): mantiene l'alimentazione durante un'interruzione e permette uno spegnimento ordinato. Si dimensiona in VA e in W.

## Esempi pratici

Scoprire da Windows in che modalità si è avviato il PC e che tabella usa il disco:

```powershell
Get-Disk | Select-Object Number, FriendlyName, PartitionStyle, @{n='GB';e={[math]::Round($_.Size/1GB)}}
Confirm-SecureBootUEFI
```

`PartitionStyle` vale GPT o MBR. `Confirm-SecureBootUEFI` (in PowerShell come amministratore) risponde `True` se Secure Boot è attivo; su un PC avviato in modalità BIOS tradizionale dà errore. Lo stesso lo trovi in `msinfo32`: *Modalità BIOS* e *Stato avvio protetto*.

## Nella vita reale

::: vitareale
Un PC da ufficio si spegne di colpo solo quando l'utente apre un software di grafica pesante. Nessun errore, nessuna schermata blu: si spegne e basta. Nel registro eventi c'è solo l'evento 41 (Kernel-Power). Il tecnico controlla temperature e driver, poi guarda l'alimentatore: un modello economico, ormai vecchio, che sotto carico non regge più la richiesta della scheda video. Con un alimentatore di qualità della potenza giusta, il problema sparisce.
:::

## Schema riassuntivo

- Scheda madre: socket, chipset, slot RAM, PCIe, M.2, SATA, connettori 24 e 8 pin, pannello frontale, batteria CR2032.
- Compatibilità: CPU-socket-chipset, tipo di RAM, tipo di M.2, formato del case, potenza dell'alimentatore.
- Firmware UEFI: Canc o F2 per entrare, F12 (o simili) per il menu di avvio, oppure da Windows con Avvio avanzato.
- Impostazioni utili: ordine di avvio, virtualizzazione, Secure Boot, TPM, XMP/EXPO. Una alla volta; mai interrompere un aggiornamento del firmware.
- MBR: 2 TB, 4 partizioni, BIOS. GPT: grandi dischi, UEFI.
- Alimentatore: consumi + margine, efficienza 80 PLUS, connettori, protezioni; non si apre mai.

## Esercizi guidati

::: esercizio compatibile | Compatibili o no?
Una scheda madre supporta solo RAM DDR5 e ha uno slot M.2 che accetta SSD NVMe e SATA. Il cliente ha due moduli DDR4 e un SSD NVMe. Cosa puoi riusare?
::: soluzione
L'SSD NVMe sì: lo slot lo supporta. I moduli DDR4 no: hanno una tacca in posizione diversa e non entrano negli slot DDR5. Va comprata RAM DDR5.
::: fine

::: esercizio avvio | Installare da chiavetta
Hai creato la chiavetta di Windows, ma il PC avvia sempre il vecchio sistema. Elenca due modi per avviare dalla chiavetta.
::: soluzione
1. Durante l'accensione premi il tasto del **menu di avvio** (spesso F12, F11, F8 o Esc) e scegli la chiavetta. 2. Entra nel firmware e metti la chiavetta in cima all'**ordine di avvio**. Se la chiavetta non compare: controlla che sia stata creata per UEFI e prova un'altra porta USB.
::: fine

::: esercizio alimentatore | Dimensiona l'alimentatore
Processore da 125 W, scheda video da 220 W, scheda madre, dischi, ventole e periferiche per circa 75 W. Che potenza scegli?
::: suggerimento
Somma i consumi e aggiungi un margine del 30–50%.
::: soluzione
Totale 125 + 220 + 75 = 420 W. Con un margine del 30–50% si arriva a circa 550–630 W: un buon alimentatore da 600–650 W, con certificazione almeno 80 PLUS Bronze (meglio Gold) e i connettori richiesti dalla scheda video.
::: fine

## Esercizi autonomi

::: esercizio mbr | Il disco da 4 TB
Un cliente collega un disco da 4 TB come disco dati e Windows ne mostra solo 2 TB circa. Perché? Cosa fai?
::: soluzione
Il disco è stato inizializzato con una tabella **MBR**, che arriva al massimo a circa 2 TB. Se il disco è vuoto, in Gestione disco elimini i volumi e lo converti in **GPT**; se contiene dati, prima li salvi altrove. Con GPT tutta la capacità è disponibile.
::: fine

::: esercizio orologio | L'orologio che torna indietro
Un PC fisso di 8 anni, a ogni accensione dopo la notte, ha data e ora sbagliate e il firmware ha perso le impostazioni. Qual è la causa più probabile?
::: soluzione
La batteria a bottone (CR2032) della scheda madre è scarica: senza alimentazione dalla presa, il firmware non conserva orologio e impostazioni. Si sostituisce con il PC scollegato, poi si rimettono data, ora e impostazioni del firmware.
::: fine

::: esercizio efficienza | Il conto del calore
Un server consuma in media 300 W lato componenti, 24 ore su 24. Confronta un alimentatore all'82% e uno al 92% di efficienza: quanta energia in più all'anno preleva il primo dalla rete?
::: suggerimento
Potenza prelevata = potenza fornita / efficienza. Un anno ha 8760 ore.
::: soluzione
All'82%: 300 / 0,82 ≈ 366 W. Al 92%: 300 / 0,92 ≈ 326 W. Differenza ≈ 40 W, cioè 40 × 8760 ≈ 350 kWh all'anno, che diventano calore da smaltire in più. Moltiplica per il prezzo della tua bolletta per vedere il costo: in un locale server, anche il condizionamento lavora di più.
::: fine

## Laboratorio

Obiettivo: conoscere scheda madre, firmware e disco del tuo PC senza cambiare niente. Tempo: 60 minuti.

1. **Il modello della scheda madre**: in PowerShell `Get-CimInstance Win32_BaseBoard | Select-Object Manufacturer, Product` e `Get-CimInstance Win32_BIOS | Select-Object SMBIOSBIOSVersion, ReleaseDate`. Cerca sul sito del produttore il manuale della tua scheda (o del modello del portatile) e scarica il PDF.
2. **Dal manuale**: quanti slot RAM ha e qual è il massimo supportato? Che tipo di M.2? Quali tasti per firmware e menu di avvio? Come si resetta la CMOS?
3. **Modalità di avvio**: in `msinfo32` leggi *Modalità BIOS* e *Stato avvio protetto*; con `Get-Disk` controlla se il disco è GPT.
4. **Entra nel firmware** con Avvio avanzato. Senza modificare niente, trova: l'ordine di avvio, la voce della virtualizzazione (dovresti averla attiva dalla Lezione 1), Secure Boot, TPM e il profilo della memoria. Fai foto con il telefono per i tuoi appunti. Esci con **Esci senza salvare** (*Discard changes and exit*).
5. **L'alimentatore**: se il PC è fisso, la potenza e la certificazione sono scritte sull'etichetta dell'alimentatore (a PC spento e scollegato, guardando dal lato del case). Se è un portatile, leggi i valori sull'alimentatore esterno: tensione, corrente e potenza in uscita.
6. Aggiorna la «carta d'identità» del PC della Lezione 14 con scheda madre, versione del firmware, modalità di avvio, tabella del disco e alimentatore.

::: esercizio lab-uefi | Cosa hai trovato
Rispondi: il tuo PC si avvia in UEFI con Secure Boot? Il disco è GPT? La virtualizzazione è attiva? Il profilo della memoria è attivo?
::: soluzione
Su un PC con Windows 11 installato correttamente le prime risposte sono quasi sempre: UEFI, Secure Boot attivo, disco GPT. Se la virtualizzazione fosse disattivata, le VM della Lezione 1 non partirebbero. Il profilo della memoria spesso è disattivato di fabbrica sui PC assemblati: attivarlo è sicuro con RAM e scheda compatibili, ma fallo solo dopo aver letto il manuale, e annota la modifica.
::: fine

## Verifica finale

::: quiz l22

## Collegamenti

- Argomenti: [Schede madri e chipset](#/topic/A05), [BIOS e UEFI](#/topic/A06), [Alimentatori e consumi](#/topic/A09).
- Prima: [dentro il computer](#/lesson/l14), [installazione di Windows](#/lesson/l13).
- Prossima: [driver e Gestione dispositivi](#/lesson/l23), poi [l'assemblaggio](#/lesson/l24).
