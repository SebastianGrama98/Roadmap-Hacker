---
id: l75
order: 75
title: Machine learning e modelli linguistici: come funzionano e dove sbagliano
category: G
topics: G07, G08, G15, G16, G17
level: 1
minutes: 240
objectives: Distinguere usare un modello esistente e addestrarne uno | Spiegare cosa significa imparare dai dati | Riconoscere classificazione, regressione e raggruppamento | Descrivere come un modello linguistico produce il testo | Spiegare token, finestra di contesto ed embedding | Riconoscere allucinazioni, limiti e rischi per la privacy
---

L'intelligenza artificiale è entrata in ogni ufficio: assistenti che scrivono, riassumono, rispondono ai ticket. Per usarla bene, e per consigliare un'azienda su come usarla, serve sapere **come funziona** e soprattutto **dove sbaglia**. Questa lezione non richiede matematica avanzata: le idee contano più delle formule. E l'autore di queste lezioni è esso stesso un modello linguistico: un motivo in più per imparare a verificarle.

## Perché ti serve

In helpdesk ti chiederanno se si può usare un assistente AI con i dati dei clienti; da sistemista, come integrarlo; da analista di sicurezza, quali rischi porta. Chi capisce i meccanismi di base sa quando un modello è utile, quando inventa, e quali dati non devono mai uscire dall'azienda. È anche la base per i progetti P15 e, nella Fase 5, per quelli più avanzati.

## Spiegazione da zero

Nella programmazione classica **scrivi le regole**: «se il ticket riguarda più di 10 utenti, priorità alta». Nel **machine learning** (apprendimento automatico) dai al computer molti **esempi** già risolti, e un algoritmo ricava da solo una regola che li riproduce, sperando che funzioni anche su casi nuovi.

| Programmazione classica | Machine learning |
| --- | --- |
| dati + regole → risposte | dati + risposte → regole (il **modello**) |
| regole scritte e leggibili | regole apprese, spesso difficili da leggere |
| adatta quando le regole sono chiare | adatta quando le regole sono troppe o sfumate (riconoscere lo spam, una voce, un volto) |

Un **modello linguistico di grandi dimensioni** (LLM, *Large Language Model*) è un modello di machine learning addestrato su enormi quantità di testo per un compito solo in apparenza semplice: **prevedere il pezzo di testo successivo**.

## Concetti fondamentali

### Usare un modello o addestrarlo

Due strade molto diverse:

| | Usare un modello esistente | Addestrare (o adattare) un modello |
| --- | --- | --- |
| Come | tramite un'applicazione o un'API (Lezione 77) | raccogliendo dati, scegliendo un algoritmo, addestrando e valutando |
| Serve | saper scrivere istruzioni chiare e integrare | molti dati di qualità, competenze, potenza di calcolo |
| Tempi e costi | bassi per iniziare, a consumo | alti |
| Quando | quasi sempre, all'inizio | quando nessun modello esistente risolve il problema |

Per la grande maggioranza dei progetti aziendali, e per tutti i tuoi progetti della Fase 4, si **usa** un modello esistente. Addestrare un modello linguistico da zero è un'impresa da grandi organizzazioni.

### Imparare dai dati

I tipi principali di machine learning:

- **supervisionato**: esempi con la risposta giusta (l'**etichetta**). Se la risposta è una categoria si chiama **classificazione** (spam o non spam, priorità bassa/media/alta); se è un numero, **regressione** (prevedere i consumi del mese);
- **non supervisionato**: esempi senza risposta, e l'algoritmo cerca gruppi o anomalie (raggruppare i ticket simili, trovare un traffico di rete insolito).

Le regole del gioco:

- i dati si dividono in **addestramento** e **prova**: il modello si valuta sui casi che **non** ha visto, altrimenti sembra bravo solo perché ha memorizzato;
- l'**overfitting** (sovradattamento) è proprio questo: il modello impara a memoria gli esempi, rumore compreso, e sbaglia sui casi nuovi;
- il modello eredita i **difetti dei dati**: se gli esempi sono pochi, vecchi o sbilanciati, lo saranno anche le sue risposte.

### Un esempio da toccare con mano: i vicini più vicini

L'algoritmo **k-NN** (*k nearest neighbors*) classifica un caso nuovo guardando i k esempi più simili e scegliendo la risposta più frequente tra loro:

```python
"""Un classificatore k-NN scritto a mano: impara dagli esempi, non da regole."""
import math
from collections import Counter

# (minuti di lavoro sul ticket, numero di utenti coinvolti) -> priorità decisa da un tecnico
ESEMPI = [
    ((5, 1), "bassa"), ((10, 1), "bassa"), ((15, 2), "bassa"), ((8, 1), "bassa"),
    ((30, 3), "media"), ((45, 5), "media"), ((40, 4), "media"), ((25, 6), "media"),
    ((90, 20), "alta"), ((120, 35), "alta"), ((60, 15), "alta"), ((150, 40), "alta"),
]


def distanza(a, b):
    return math.dist(a, b)


def classifica(nuovo, esempi, k=3):
    vicini = sorted(esempi, key=lambda e: distanza(nuovo, e[0]))[:k]
    voti = Counter(etichetta for _, etichetta in vicini)
    return voti.most_common(1)[0][0]


def accuratezza(prova, esempi, k=3):
    giusti = sum(classifica(x, esempi, k) == atteso for x, atteso in prova)
    return giusti / len(prova)


if __name__ == "__main__":
    for ticket in [(12, 1), (50, 8), (100, 25)]:
        print(ticket, "->", classifica(ticket, ESEMPI))
    prova = [((7, 1), "bassa"), ((35, 4), "media"), ((80, 18), "alta"), ((20, 10), "media")]
    print(f"Accuratezza sui casi di prova: {accuratezza(prova, ESEMPI):.0%}")
```

Nessuna regola «se più di 10 utenti allora…» è scritta da nessuna parte: il comportamento nasce dagli esempi. Un dettaglio importante: le due misure hanno scale diverse (i minuti arrivano a 150, gli utenti a 40), quindi i minuti pesano di più nella distanza. Nei progetti veri i dati si **normalizzano** prima. Le librerie come scikit-learn offrono questi algoritmi già pronti, e piattaforme come Kaggle hanno dati e corsi per esercitarsi.

### Come un LLM produce il testo

1. **Pre-addestramento**: il modello legge quantità enormi di testo e impara a prevedere il pezzo successivo. Per farlo bene deve cogliere grammatica, fatti, stili, ragionamenti ricorrenti.
2. **Adattamento**: con esempi di conversazioni e con valutazioni di persone (e di altri sistemi), il modello impara a seguire istruzioni, a essere utile e a rifiutare richieste dannose.
3. **Generazione**: alla tua domanda, il modello calcola le probabilità del pezzo successivo, ne sceglie uno, lo aggiunge al testo e ripete, un pezzo alla volta.

Ne derivano alcune conseguenze pratiche: il modello non «consulta» un archivio di fatti, ma produce il testo **più plausibile**; una certa casualità nella scelta (regolata da parametri come la *temperatura*) fa sì che la stessa domanda possa avere risposte diverse; e il modello sa solo ciò che c'era nei dati fino alla data di addestramento, a meno che gli si forniscano informazioni nuove nella richiesta o tramite strumenti come la ricerca web.

### Token, contesto ed embedding

I modelli non lavorano con lettere o parole, ma con **token**: pezzi di testo, spesso parti di parola. Una parola comune può essere un token solo; una rara, o in una lingua meno presente nei dati, può essere divisa in più token. I token contano perché:

- i servizi a consumo si **pagano a token**, separando di solito quelli in ingresso (la tua richiesta) da quelli in uscita (la risposta);
- la **finestra di contesto** (quanto testo il modello considera insieme: istruzioni, conversazione, documenti allegati) si misura in token, e ha un limite.

Un **embedding** è un **vettore** di numeri (Lezione 74) che rappresenta il significato di un testo: testi con significato simile hanno vettori vicini, misurabili con la somiglianza del coseno. È la base della **ricerca semantica** («trova i ticket simili a questo», anche se usano parole diverse) e dei sistemi che rispondono usando i documenti di un'azienda, che studierai nella Fase 5.

### Limiti e rischi

| Limite | Cosa significa | Cosa fare |
| --- | --- | --- |
| **Allucinazioni** | risposte false ma scritte con sicurezza: comandi inesistenti, fonti inventate, numeri sbagliati | verificare fatti, comandi e citazioni su fonti ufficiali, provare prima in laboratorio |
| Conoscenza datata | non sa ciò che è successo dopo l'addestramento | dare le informazioni aggiornate, o usare strumenti di ricerca |
| Calcoli e conteggi | può sbagliare operazioni anche semplici | far fare i calcoli a un programma |
| **Privacy** | ciò che scrivi viene inviato al fornitore del servizio | mai dati personali, di clienti o riservati in servizi non approvati dall'azienda |
| Pregiudizi | ripete squilibri presenti nei dati | controllo umano sulle decisioni che riguardano persone |
| **Prompt injection** | istruzioni nascoste in un documento o una pagina che il modello legge possono deviarne il comportamento | trattare i testi esterni come dati, limitare cosa può fare il modello |

La regola di fondo: un modello linguistico è uno strumento potente per **bozze, riassunti, spiegazioni, idee**, e un pessimo **oracolo**. La responsabilità di ciò che usi resta tua.

## Esempi pratici

Lo stesso compito affrontato nei due modi:

```text
Compito: assegnare la priorità ai ticket in arrivo.

Con le regole:   if utenti > 10 or "server" in testo: priorità = "alta"
                 Chiaro, prevedibile, ma rigido: manca sempre qualche caso.

Con il ML:       2000 ticket già classificati dai tecnici -> modello addestrato
                 Si adatta ai casi sfumati, ma va valutato su ticket mai visti,
                 sbaglia in modi meno prevedibili e va ricontrollato nel tempo.

Con un LLM:      istruzioni + esempi nel prompt (Lezione 76), nessun addestramento
                 Veloce da provare, legge il testo libero del ticket, ma i ticket
                 vengono inviati a un servizio esterno: serve l'ok dell'azienda.
```

Spesso la soluzione migliore è una combinazione: regole per i casi certi, il modello per suggerire, una persona per decidere.

## Nella vita reale

::: vitareale
Un tecnico chiede a un assistente AI il comando PowerShell per esportare le caselle di posta di un gruppo di utenti. La risposta è sicura e ben formattata, ma un parametro non esiste: il modello l'ha «ricostruito» da comandi simili. Il tecnico lo nota perché prova sempre i comandi prima su un utente di test e controlla la documentazione ufficiale del cmdlet. Un collega, nella stessa azienda, aveva incollato nell'assistente l'elenco completo dei clienti con indirizzi e telefoni per «farlo ordinare»: un problema di protezione dei dati da segnalare al responsabile. Due errori diversi, una stessa lezione: verificare ciò che esce, controllare ciò che entra.
:::

## Schema riassuntivo

- Programmazione classica: regole → risposte. ML: esempi con risposte → modello.
- Usare un modello esistente (quasi sempre) o addestrarne uno (dati, competenze, costi).
- Supervisionato (classificazione, regressione) e non supervisionato (gruppi, anomalie); addestramento e prova separati; overfitting; i difetti dei dati diventano difetti del modello.
- k-NN: decide in base agli esempi più vicini; normalizzare le scale.
- LLM: pre-addestramento a prevedere il testo, adattamento con esempi e valutazioni, generazione un pezzo alla volta; produce il plausibile, non consulta fatti.
- Token: unità di costo e di contesto. Finestra di contesto. Embedding: vettori di significato per la ricerca semantica.
- Limiti: allucinazioni, conoscenza datata, calcoli, privacy, pregiudizi, prompt injection. Verificare ciò che esce, controllare ciò che entra.

## Esercizi guidati

::: esercizio tipo | Che tipo di problema?
Classifica: (a) prevedere quanti ticket arriveranno lunedì; (b) decidere se un'e-mail è phishing; (c) raggruppare i PC in base a come vengono usati, senza categorie decise prima.
::: soluzione
(a) Regressione (un numero). (b) Classificazione (due categorie). (c) Apprendimento non supervisionato: raggruppamento (*clustering*).
::: fine

::: esercizio overfitting | Il modello perfetto
Un modello indovina il 100 % dei ticket con cui è stato addestrato e il 60 % di quelli nuovi. Cosa sta succedendo?
::: soluzione
Overfitting: ha imparato a memoria gli esempi, compresi i dettagli casuali, invece di regole generali. Per questo si valuta sempre su dati di **prova** separati. Rimedi tipici: più dati, un modello più semplice, meno variabili inutili.
::: fine

::: esercizio allucinazione | La citazione inventata
Un assistente AI ti cita «l'articolo 12 della norma X» a sostegno di una risposta. Cosa fai prima di usarla in un documento?
::: soluzione
La verifichi sulla fonte ufficiale: esiste la norma? L'articolo dice davvero quello? È la versione in vigore? I modelli possono produrre riferimenti plausibili ma inesistenti o sbagliati. Se non riesci a verificarla, non la usi.
::: fine

## Esercizi autonomi

::: esercizio knn | Prova il k-NN
Con lo script degli esempi, classifica il ticket (20, 10) con k = 1 e con k = 3. Poi aggiungi agli esempi il caso ((20, 12), "alta") e ripeti. Cosa cambia, e cosa ti dice?
::: soluzione
Prima dell'aggiunta, con k = 1 e k = 3 la risposta è «media»: il vicino più vicino è (25, 6), «media», e tra i tre più vicini ci sono due «media» e un «bassa». Aggiungendo (20, 12) «alta», quello diventa il vicino più vicino: con k = 1 la risposta diventa «alta», con k = 3 dipende dagli altri due vicini. Un singolo esempio può cambiare la decisione: la qualità e la quantità degli esempi contano quanto l'algoritmo.
::: fine

::: esercizio regole-ai | La politica d'uso
Scrivi cinque regole per l'uso degli assistenti AI in un piccolo ufficio.
::: soluzione
Un esempio: 1. Usare solo i servizi approvati dall'azienda. 2. Mai inserire dati personali di clienti o colleghi, password, dati contrattuali o riservati, salvo servizi approvati per quell'uso. 3. Verificare fatti, numeri, comandi e citazioni prima di usarli; provare i comandi in un ambiente di test. 4. Le decisioni che riguardano persone le prende una persona. 5. Segnalare risposte strane o comportamenti inattesi all'IT. Le regole vere vanno decise con il responsabile e, per i dati personali, con chi si occupa della loro protezione.
::: fine

## Laboratorio

Obiettivo: toccare con mano apprendimento dai dati, token e allucinazioni. Tempo: 160 minuti in due sessioni.

**Parte 1 — k-NN (45 minuti).**

1. Esegui lo script degli esempi e l'esercizio autonomo.
2. Aggiungi una funzione che **normalizza** le due misure dividendo ciascuna per il valore massimo negli esempi, e confronta le classificazioni prima e dopo su cinque ticket inventati.
3. Crea un insieme di prova di dieci casi decisi da te e calcola l'accuratezza con k = 1, 3, 5.

**Parte 2 — token (30 minuti).** Apri un visualizzatore di tokenizer pubblico (per esempio quello nella documentazione di uno dei fornitori di modelli) e incolla: una frase italiana, la stessa in inglese, un comando PowerShell, un indirizzo IP, una parola inventata. Annota quanti token produce ciascuna e come vengono spezzate. Quale testo «costa» di più a parità di significato?

**Parte 3 — allucinazioni e verifiche (45 minuti).** Con un assistente AI:

4. Chiedi il comando per una cosa precisa che conosci bene (per esempio una regola ufw o un cmdlet PowerShell di questa accademia) e verifica la risposta sulla documentazione ufficiale.
5. Chiedi notizie su un argomento molto recente o molto specifico, e chiedi le fonti: le fonti esistono? Dicono quello che il modello afferma?
6. Chiedi un calcolo con molti passaggi e rifallo in Python.

**Parte 4 — la politica d'uso (40 minuti).** Scrivi negli **Appunti** la politica dell'esercizio autonomo, e una tabella con quello che hai osservato nella Parte 3: domanda, risposta, verifica, esito.

::: esercizio lab-ml | Le domande del laboratorio
Rispondi: la normalizzazione ha cambiato qualche classificazione? Nella Parte 3, hai trovato almeno un errore o una fonte non verificabile?
::: soluzione
Di solito sì: senza normalizzazione i minuti dominano la distanza, e due ticket con pochi minuti ma molti utenti risultano «vicini» a ticket a bassa priorità; normalizzando, il numero di utenti pesa come i minuti. Nella Parte 3 è comune trovare almeno un dettaglio impreciso, un parametro inesistente o una fonte che non dice quello che il modello afferma. Anche quando tutto è corretto, il punto è l'abitudine: verificare prima di usare.
::: fine

## Verifica finale

::: quiz l75

## Collegamenti

- Argomenti: [Usare un modello oppure addestrarlo](#/topic/G07), [Cos'è il machine learning](#/topic/G08), [Modelli linguistici](#/topic/G15), [Token ed embedding](#/topic/G16), [LLM: capacità e limiti](#/topic/G17).
- Prima: [CIA e phishing](#/lesson/l20), [autenticazione e password](#/lesson/l47), [matematica per l'informatica](#/lesson/l74).
- Dopo: [prompt engineering](#/lesson/l76).
