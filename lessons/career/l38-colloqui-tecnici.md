---
id: l38
order: 38
title: Colloqui tecnici: prepararsi e rispondere bene
category: L
topics: L04
level: 1
minutes: 90
objectives: Conoscere le fasi tipiche di una selezione per un ruolo IT | Rispondere alle domande tecniche ragionando ad alta voce | Raccontare esperienze con il metodo STAR | Dire «non lo so» nel modo giusto | Prepararsi su 15 domande tipiche | Fare buone domande all'azienda e chiudere il colloquio
---

Il colloquio è il momento in cui tutto il lavoro di questi mesi diventa visibile. La buona notizia: per un ruolo junior nessuno si aspetta che tu sappia tutto. Si aspettano **metodo**, **onestà** e **voglia di imparare**. E tu hai una storia concreta da raccontare. Oggi impari a farlo bene.

## Perché ti serve

Due candidati con le stesse conoscenze possono avere esiti opposti: uno risponde a monosillabi o inventa, l'altro ragiona ad alta voce, ammette ciò che non sa e racconta un caso vero dal suo laboratorio. Il secondo viene assunto. Il colloquio si prepara come una verifica: con domande tipiche, prove a voce e simulazioni.

## Spiegazione da zero

Una selezione per un ruolo IT junior ha di solito queste fasi, non sempre tutte:

1. **contatto telefonico** breve: disponibilità, aspettative, motivazione;
2. **colloquio conoscitivo** con le risorse umane o il titolare: chi sei, perché questo cambio, come lavori;
3. **colloquio tecnico** con un tecnico o il responsabile IT: domande, scenari, a volte una prova pratica;
4. **proposta**: condizioni, contratto, data di inizio.

Nelle piccole aziende le fasi 2 e 3 sono spesso un unico incontro con il titolare.

## Concetti fondamentali

### Ragionare ad alta voce

Davanti a uno scenario («Un utente non riesce a navigare, cosa fai?») chi seleziona vuole sentire **il tuo metodo**, non solo la risposta finale. Parla mentre ragioni: «Prima chiederei se riguarda solo lui o tutto l'ufficio; poi controllerei con `ipconfig` se ha un indirizzo valido; se ha 169.254 il problema è il DHCP, se l'indirizzo è giusto provo il ping al gateway…». È esattamente il metodo dal basso verso l'alto della Lezione 6.

### Dire «non lo so» nel modo giusto

Inventare è il modo più veloce per perdere un colloquio tecnico: chi ti ascolta lo capisce subito. La risposta giusta ha tre parti:

1. **ammettere**: «Non l'ho mai configurato»;
2. **collegare** a ciò che sai: «So però che serve a… e ho lavorato con qualcosa di simile, cioè…»;
3. **dire come lo scopriresti**: «Partirei dalla documentazione ufficiale e lo proverei in laboratorio prima di toccare un sistema vero».

### Il metodo STAR

Per le domande come «Raccontami di una volta in cui hai risolto un problema difficile» si usa lo schema **STAR**:

- **S**ituazione: il contesto, in una frase;
- **T**ask (compito): cosa dovevi fare;
- **A**zione: cosa hai fatto **tu**, passo per passo;
- **R**isultato: com'è finita, con un fatto concreto, e cosa hai imparato.

Prepara 4–5 storie STAR: due dal lavoro da elettricista (un guasto difficile, un cliente complicato), due dal laboratorio (un errore che hai risolto), una sulla scelta di cambiare mestiere.

### Le domande tipiche

**Tecniche**, per un ruolo di supporto:

| Domanda | Dove l'hai studiata |
| --- | --- |
| Differenza tra switch e router? | Lezioni 3 e 12 |
| Cosa fanno DHCP e DNS? | Lezione 6 |
| Un PC ha 169.254.x.x: cosa significa? | Lezioni 4 e 6 |
| Differenza tra TCP e UDP? Porte di HTTP, HTTPS, DNS, RDP? | Lezione 9 |
| Un PC è lento: come procedi? | Lezioni 14 e 24 |
| Un utente non naviga: come procedi? | Lezioni 6 e 16 |
| Account bloccato e password dimenticata: differenze e procedura? | Lezioni 21 e 32 |
| Cos'è il phishing e cosa fai se un utente ha cliccato? | Lezione 20 |
| Cosa dice la regola 3-2-1? Il RAID è un backup? | Lezione 30 |
| Permessi di condivisione e NTFS: quale vale dalla rete? | Lezione 25 |

**Personali**: perché vuoi cambiare lavoro; perché proprio l'IT; perché questa azienda; come gestisci lo stress e le priorità; cosa stai studiando ora; dove ti vedi tra qualche anno; quali sono i tuoi punti deboli (con un esempio di come ci lavori).

### Le tue domande all'azienda

Alla fine ti chiederanno: «Hai domande?». Averne è un segnale di interesse. Esempi: «Com'è organizzato il supporto: quanti tecnici, quali livelli?», «Che strumenti usate per i ticket e la gestione dei PC?», «Come avviene l'affiancamento nei primi mesi?», «Che possibilità ci sono di formazione o certificazioni?». Le domande su retribuzione e contratto sono legittime: se non ne parlano loro, falle con naturalezza nella fase finale.

### Prima e dopo

**Prima**: rileggi l'annuncio e il tuo CV; studia il sito dell'azienda; prepara le storie STAR; prova il tragitto o il collegamento video; tieni a portata il portfolio da mostrare.

**Dopo**: annota domande e risposte nel registro delle candidature (Lezione 37); un breve messaggio di ringraziamento è apprezzato; se l'esito è negativo, chiedi con garbo un riscontro su cosa migliorare.

## Esempi pratici

Una risposta STAR alla domanda «Raccontami un problema difficile che hai risolto»:

```text
S – In un impianto di confezionamento, una linea si fermava a caso due o
    tre volte al giorno, senza un allarme chiaro.
T – Dovevo trovare la causa senza fermare la produzione per giorni.
A – Ho raccolto orari e condizioni di ogni fermata, ho escluso prima le
    cause più semplici e ho isolato il quadro un pezzo alla volta nelle
    pause. Ho trovato un connettore che si allentava con le vibrazioni.
R – Sostituito il connettore e fissato il cavo, le fermate sono sparite.
    Da allora documento ogni intervento in una scheda per i colleghi.
    È lo stesso metodo che uso nel mio laboratorio IT.
```

Adatta l'esempio a un caso tuo, vero.

## Nella vita reale

::: vitareale
Al colloquio tecnico chiedono a un candidato junior: «Cos'è Kerberos?». Lui non lo sa bene e risponde: «So che è il protocollo con cui Active Directory autentica gli utenti sulla rete interna, ma non conosco i dettagli del funzionamento. Nel mio laboratorio ho visto il dominio funzionare, quindi partirei da lì e dalla documentazione Microsoft per approfondirlo». Il responsabile annota: onesto, sa collegare, sa come imparare. Viene richiamato per la seconda fase.
:::

## Schema riassuntivo

- Fasi: telefonata, colloquio conoscitivo, colloquio tecnico (a volte prova pratica), proposta.
- Scenari tecnici: ragiona ad alta voce con il metodo, dal semplice al complesso.
- «Non lo so»: ammetti, collega a ciò che sai, spiega come lo scopriresti. Mai inventare.
- STAR: Situazione, Compito, Azione, Risultato; 4–5 storie pronte.
- Ripassa le domande tecniche tipiche con le lezioni collegate.
- Fai domande all'azienda; contratto e retribuzione sono domande legittime.
- Prima: preparazione; dopo: annotazioni, ringraziamento, riscontro.

## Esercizi guidati

::: esercizio scenario | Ragiona ad alta voce
Scrivi come risponderesti, ad alta voce, a: «Un utente dice che la stampante di rete non stampa più. Cosa fai?».
::: soluzione
«Prima capisco l'ambito: succede solo a lui o a tutti? Se a tutti, il problema è la stampante o la rete: controllo che sia accesa, senza errori sul pannello, e che risponda al ping o con la sua pagina web; se ha cambiato indirizzo, lo vedo dalla pagina di configurazione. Se riguarda solo lui, guardo la coda di stampa sul suo PC, riavvio lo spooler, controllo il driver e la porta configurata. Alla fine verifico con una stampa di prova e documento nel ticket». Ordine, ambito, prove, verifica, documentazione.
::: fine

::: esercizio non-so | Il «non lo so» ben fatto
Rispondi alla domanda: «Hai mai configurato una VLAN?», sapendo che l'hai solo letto.
::: soluzione
«Non ancora sul campo: so che una VLAN divide uno switch in più reti logiche separate, per esempio per tenere gli ospiti lontani dalla rete aziendale, e che il traffico tra VLAN passa da un router o da uno switch di livello 3. Nella mia Roadmap è uno dei prossimi argomenti: lo proverò in Packet Tracer, come ho fatto con le reti con due router».
::: fine

::: esercizio perche | Perché cambi lavoro?
Scrivi una risposta di 5–6 righe a «Perché vuoi lasciare il lavoro da elettricista per l'IT?», senza parlare male del lavoro attuale.
::: soluzione
Una buona risposta racconta un fatto concreto che ti ha avvicinato all'IT (per esempio le reti e i PLC dell'automazione), mostra l'impegno messo (ITIS serale, laboratorio, progetti documentati, risultati delle verifiche) e indica cosa porti (metodo nella ricerca guasti, sicurezza, rapporto con i clienti). Chiudi guardando avanti: cosa vuoi imparare in quel ruolo.
::: fine

## Esercizi autonomi

::: esercizio storie | Le tue storie STAR
Scrivi tre storie STAR: un guasto difficile al lavoro, un errore risolto nel laboratorio IT, un momento in cui hai gestito un cliente o un collega difficile.
::: soluzione
Controlla per ognuna: la situazione sta in una frase? Nell'azione si capisce cosa hai fatto **tu**? Il risultato è un fatto concreto? C'è una frase su cosa hai imparato? Raccontata a voce, dura meno di due minuti?
::: fine

::: esercizio domande | Le tue domande
Prepara cinque domande da fare all'azienda alla fine di un colloquio per un posto da tecnico helpdesk.
::: soluzione
Esempi: come è organizzato il supporto e quanti ticket gestisce in media un tecnico; quali strumenti usano (ticketing, gestione remota, Microsoft 365); come funziona l'affiancamento all'inizio; se ci sono turni o reperibilità; quali percorsi di crescita e formazione offrono. Evita domande la cui risposta è già sul sito o nell'annuncio.
::: fine

## Laboratorio

Obiettivo: una simulazione di colloquio completa. Tempo: è incluso nell'ora e mezza della lezione; ripetila prima di ogni colloquio vero.

1. Scegli 10 domande tra quelle tecniche e personali di questa lezione.
2. Chiedi a una persona di fartele, oppure leggile tu e rispondi ad alta voce **registrandoti** con il telefono.
3. Riascolta e annota: hai ragionato ad alta voce? Hai usato termini precisi? Hai inventato qualcosa? Quanto sono durate le risposte (l'ideale è tra 1 e 2 minuti)?
4. Per le due risposte peggiori, ripassa la lezione collegata e rifai la registrazione.
5. Salva negli **Appunti** le domande che ti mettono più in difficoltà: le rifarai prima di ogni colloquio.

::: esercizio lab-colloquio | Come valutarti
Quando sei pronto per i colloqui veri?
::: soluzione
Quando rispondi a 8 domande tecniche su 10 con un metodo chiaro e senza inventare, hai 4–5 storie STAR che racconti in meno di due minuti, sai spiegare in una frase ciascun progetto del portfolio e hai le tue domande per l'azienda. Il primo colloquio vero sarà comunque un allenamento: annota tutto e migliora.
::: fine

## Verifica finale

::: quiz l38

## Collegamenti

- Argomento: [Come affrontare colloqui tecnici](#/topic/L04).
- Prima: [CV e portfolio](#/lesson/l36), [trovare opportunità](#/lesson/l37).
- Ripasso mirato: [diagnosi di rete](#/lesson/l06), [helpdesk](#/lesson/l21), [Active Directory](#/lesson/l32), [backup](#/lesson/l30).
