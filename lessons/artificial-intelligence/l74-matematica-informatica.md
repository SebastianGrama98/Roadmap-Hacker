---
id: l74
order: 74
title: La matematica che serve in informatica
category: G
topics: G01
level: 1
minutes: 120
objectives: Calcolare percentuali, variazioni e IVA senza errori | Usare potenze di 2 e logaritmi per ragionare su bit e ricerche | Leggere la notazione scientifica e le unità di misura dei dati | Distinguere crescita lineare ed esponenziale | Scegliere tra media e mediana e capire la dispersione | Calcolare la somiglianza tra due vettori
---

Comincia l'ultimo modulo esplorativo della Fase 4: l'**intelligenza artificiale**. Prima dei modelli, un po' di matematica. Niente dimostrazioni: solo gli strumenti che servono per leggere un grafico, un report o una documentazione tecnica senza farsi ingannare dai numeri, e per capire le idee su cui si basa l'AI (i vettori delle prossime lezioni). Gran parte la conosci già dal lavoro e dalla scuola: qui la colleghi all'informatica, con Python come calcolatrice.

## Perché ti serve

Un tecnico ragiona di continuo con i numeri: quanto spazio serve per i backup, di quanto è aumentato il traffico, se un servizio è più lento «del 10 %» o «di 10 volte», quanto costa un'API a consumo. Gli errori di matematica di base sono tra i più costosi e i più evitabili. E per capire come un modello linguistico «capisce» un testo, servono i vettori e la somiglianza tra vettori.

## Spiegazione da zero

Quattro idee guidano tutta la lezione:

1. **le percentuali sono rapporti**: «il 20 % di» è una moltiplicazione per 0,20;
2. **le potenze crescono in fretta**, i **logaritmi** le «disfano»;
3. **un numero da solo non dice molto**: conta come è distribuito un insieme di numeri;
4. **un elenco di numeri può rappresentare un significato**: è un vettore, e due vettori si possono confrontare.

## Concetti fondamentali

### Percentuali e variazioni

| Domanda | Calcolo | Esempio |
| --- | --- | --- |
| il 22 % di 400 | 400 × 0,22 | 88 |
| 400 più IVA al 22 % | 400 × 1,22 | 488 |
| imponibile da 488 IVA inclusa | 488 ÷ 1,22 | 400 (non 488 − 22 %!) |
| variazione da 400 a 450 | (450 − 400) ÷ 400 × 100 | +12,5 % |

Due trappole classiche:

- **togliere una percentuale** non è l'inverso di aggiungerla: +10 % e poi −10 % non riportano al valore iniziale (100 → 110 → 99);
- **punti percentuali e percentuale** sono cose diverse: un disco che passa dal 40 % al 50 % di occupazione cresce di 10 **punti percentuali**, ma del 25 % rispetto a prima.

### Potenze di 2 e logaritmi

Il computer conta in binario, quindi le potenze di 2 sono ovunque:

| Potenza | Valore | Dove la trovi |
| --- | --- | --- |
| 2^8 | 256 | valori di un byte (0–255), PWM della Lezione 71 |
| 2^10 | 1024 | valori di un ADC a 10 bit (0–1023) |
| 2^16 | 65 536 | porte TCP e UDP (0–65 535) |
| 2^32 | circa 4,3 miliardi | indirizzi IPv4 |

Con n bit si rappresentano 2^n valori. Il **logaritmo in base 2** risponde alla domanda opposta: «quanti bit mi servono?», oppure «quante volte posso dividere a metà?». log2(1024) = 10. Per un milione di valori servono 20 bit, perché 2^20 ≈ 1 048 576.

È anche il motivo per cui la **ricerca binaria** è così veloce: in un elenco ordinato di un milione di elementi, dimezzando ogni volta, trovi quello che cerchi in circa 20 passi. È lo stesso metodo che usi per trovare un guasto dividendo l'impianto a metà, poi ancora a metà.

### Notazione scientifica e unità dei dati

`6.02e23` significa 6,02 × 10^23; `1.2e-04` significa 0,00012. È il formato con cui Python e molti programmi scrivono numeri molto grandi o molto piccoli.

Le unità dei dati hanno due versioni:

| Decimale (SI) | Binaria (IEC) |
| --- | --- |
| 1 kB = 1000 byte | 1 KiB = 1024 byte |
| 1 MB = 1000² byte | 1 MiB = 1024² byte |
| 1 GB = 1000³ byte | 1 GiB = 1024³ byte |

Un disco venduto come «1 TB» (decimale) appare in Windows come circa 931 «GB», perché Windows conta in unità binarie pur scrivendo GB. Nessuno ha rubato spazio. E attenzione a **bit e byte**: una connessione da 100 Mbit/s trasferisce al massimo circa 12,5 MB al secondo (un byte = 8 bit).

### Crescita lineare ed esponenziale

| | Lineare | Esponenziale |
| --- | --- | --- |
| Regola | aggiunge sempre la stessa quantità | moltiplica sempre per lo stesso fattore |
| Esempio | +5 GB di log al mese | +5 % di dati al mese |
| Da 100 dopo 10 passi | 100 + 5 × 10 = 150 | 100 × 1,05^10 ≈ 162,9 |

All'inizio sembrano simili, poi l'esponenziale stacca: dopo 50 passi la lineare arriva a 350, l'esponenziale supera 1100. Quando pianifichi spazio o capacità, chiediti sempre quale delle due crescite hai davanti. Un grafico con l'asse verticale **logaritmico** mostra una crescita esponenziale come una retta: leggi sempre la scala degli assi prima di interpretare un grafico.

### Media, mediana, dispersione

Tempi di risposta di un servizio in secondi: 12, 15, 14, 13, 90.

- **media**: 28,8 secondi. Ma nessuna richiesta ha impiegato 28,8 secondi;
- **mediana** (il valore centrale dopo averli ordinati): 14 secondi, molto più rappresentativa;
- **deviazione standard**: circa 30, cioè i valori sono molto sparpagliati.

Un solo valore anomalo sposta la media ma non la mediana. Per questo i report sulle prestazioni usano spesso la mediana e i **percentili** («il 95 % delle richieste sotto i 2 secondi»), che mostrano anche i casi lenti invece di nasconderli in una media.

### Vettori e somiglianza

Un **vettore** è un elenco ordinato di numeri: `[1, 2, 3]`. Può rappresentare un punto nello spazio, ma anche, come vedrai nella Lezione 75, il **significato** di una parola o di una frase (un *embedding*).

Per dire quanto due vettori «puntano nella stessa direzione» si usa la **somiglianza del coseno**: vale 1 se sono allineati, 0 se non hanno niente in comune, −1 se sono opposti.

```python
import math

def coseno(a, b):
    prodotto = sum(x * y for x, y in zip(a, b))
    lunghezza_a = math.sqrt(sum(x * x for x in a))
    lunghezza_b = math.sqrt(sum(y * y for y in b))
    return prodotto / (lunghezza_a * lunghezza_b)

print(coseno([1, 2, 3], [2, 4, 6]))    # 1.0: stessa direzione
print(coseno([1, 2, 3], [3, -1, 0]))   # circa 0.085: quasi niente in comune
```

Il **prodotto scalare** (`prodotto`) somma i prodotti dei valori corrispondenti; dividendo per le lunghezze, conta solo la direzione e non la grandezza. È il calcolo con cui un sistema di ricerca trova i documenti «più simili» a una domanda.

## Esempi pratici

Python come calcolatrice per le domande di tutti i giorni:

```python
import math
import statistics as st

print(math.log2(1024))                    # 10.0: bit per 1024 valori
print(math.ceil(math.log2(1_000_000)))    # 20: bit per un milione di valori
tempi = [12, 15, 14, 13, 90]
print(st.mean(tempi), st.median(tempi))   # 28.8 14
print(round(st.pstdev(tempi), 1))         # 30.6: dispersione
print(1e9 / 1024**3)                      # un GB decimale in GiB: circa 0.93
print((450 - 400) / 400 * 100)            # 12.5: variazione percentuale
```

## Nella vita reale

::: vitareale
Un responsabile vede nel report mensile che «il tempo medio di apertura delle pagine del gestionale è di 1,2 secondi» e considera tutto a posto. Gli utenti però si lamentano. Il tecnico riprende i dati e calcola la mediana (0,8 secondi) e il 95° percentile (9 secondi): la maggior parte delle pagine è veloce, ma una su venti impiega quasi dieci secondi, sempre la stessa pagina dei report. La media nascondeva il problema. Il report da quel mese mostra mediana e percentili, e la pagina dei report viene ottimizzata.
:::

## Schema riassuntivo

- Percentuali: × 0,22 per il 22 %; IVA inclusa → ÷ 1,22; variazione = (nuovo − vecchio) ÷ vecchio; punti percentuali ≠ percentuale.
- Potenze di 2: 256, 1024, 65 536, circa 4,3 miliardi; n bit → 2^n valori; log2 = bit necessari o dimezzamenti; ricerca binaria in circa 20 passi su un milione.
- Notazione scientifica `6.02e23`; kB e KiB; un «TB» appare come circa 931 GB; bit ≠ byte (÷ 8).
- Lineare aggiunge, esponenziale moltiplica; leggi sempre la scala degli assi.
- Media, mediana, deviazione standard, percentili: la mediana resiste ai valori anomali.
- Vettori; prodotto scalare; somiglianza del coseno (1 allineati, 0 indipendenti, −1 opposti).

## Esercizi guidati

::: esercizio iva | L'imponibile
Una fattura riporta 732 € IVA inclusa al 22 %. Qual è l'imponibile? Perché è sbagliato calcolare 732 − 22 %?
::: soluzione
732 ÷ 1,22 = 600 €. Togliere il 22 % di 732 (161,04) darebbe 570,96 €: sbagliato, perché il 22 % si calcola sull'imponibile, non sul totale. Verifica: 600 × 1,22 = 732.
::: fine

::: esercizio bit | Quanti bit?
Quanti bit servono per numerare 5000 dispositivi? E quanti valori diversi ha un ADC a 12 bit?
::: soluzione
2^12 = 4096 non basta, 2^13 = 8192 sì: servono **13 bit** (in Python `math.ceil(math.log2(5000))`). Un ADC a 12 bit ha 2^12 = **4096** valori (da 0 a 4095), come hai visto con l'ESP32.
::: fine

::: esercizio connessione | Quanto ci mette?
Un backup di 45 GB deve viaggiare su una connessione da 100 Mbit/s. Quanto tempo serve, come minimo?
::: soluzione
45 GB = 45 000 MB = 360 000 Mbit (× 8). 360 000 ÷ 100 = 3600 secondi = **1 ora**, come minimo teorico: nella pratica la velocità reale è più bassa, quindi conviene stimare con un margine.
::: fine

## Esercizi autonomi

::: esercizio crescita | Lo spazio dei backup
Lo spazio dei backup è oggi di 2 TB e cresce del 4 % al mese. Il disco è da 4 TB. Tra quanti mesi sarà pieno? E se crescesse di 80 GB al mese?
::: suggerimento
Esponenziale: cerca n con 2 × 1,04^n ≥ 4, cioè 1,04^n ≥ 2; con i logaritmi n = log(2) ÷ log(1,04). Lineare: (4000 − 2000) ÷ 80.
::: soluzione
Esponenziale: n = log(2) ÷ log(1,04) ≈ 17,7, quindi circa **18 mesi**. Lineare: 2000 GB ÷ 80 GB al mese = **25 mesi**. Le due crescite partono quasi uguali (4 % di 2 TB sono 80 GB) ma l'esponenziale accelera. In entrambi i casi, il momento per ordinare il disco nuovo è molto prima del giorno in cui si riempie.
::: fine

::: esercizio mediana | Il valore rappresentativo
Gli stipendi di un piccolo team sono 1600, 1700, 1650, 1750 e 6000 €. Quale valore rappresenta meglio «lo stipendio tipico», e perché?
::: soluzione
La **mediana**, 1700 €: la media (2540 €) è trascinata in alto da un solo valore molto diverso e non descrive nessuno dei cinque. È lo stesso motivo per cui, nelle notizie su redditi e prezzi delle case, conviene sempre chiedersi se il numero citato è una media o una mediana, e su quali dati e quale data si basa.
::: fine

## Laboratorio

Obiettivo: un piccolo modulo Python di «calcoli da tecnico» con le prove. Tempo: 80 minuti.

1. Crea `calcoli.py` con le funzioni: `variazione_percentuale(vecchio, nuovo)`, `scorpora_iva(totale, aliquota=0.22)`, `bit_necessari(valori)`, `tempo_trasferimento(gb, mbit_al_secondo)`, `mesi_fino_al_pieno(attuale, capienza, crescita_mensile)` (crescita in percentuale), `coseno(a, b)`.
2. Scrivi in `prove.py` almeno due verifiche con `assert` per ogni funzione, usando gli esempi della lezione (per i decimali confronta con una tolleranza: `abs(a - b) < 1e-9` o `math.isclose`).
3. Usa `statistics` per analizzare i tempi di risposta del tuo mini helpdesk o di un servizio del laboratorio: misura venti richieste con `curl -w "%{time_total}\n" -o /dev/null -s URL`, salva i tempi in un file e calcola media, mediana, deviazione standard e massimo.
4. Scrivi negli **Appunti** tre situazioni del tuo lavoro attuale in cui hai usato, magari senza chiamarli così, percentuali, crescita o media.

::: esercizio lab-mat | Le domande del laboratorio
Rispondi: nei tempi del punto 3, media e mediana erano vicine o lontane? Cosa ti dice la differenza?
::: soluzione
Se sono vicine, i tempi sono omogenei. Se la media è molto più alta della mediana, ci sono alcune richieste molto lente: vale la pena guardarle una per una (la prima richiesta dopo un avvio, una pagina più pesante, un momento di carico sul server). È il primo passo di qualsiasi analisi delle prestazioni.
::: fine

## Verifica finale

::: quiz l74

## Collegamenti

- Argomento: [Matematica di base per l'informatica](#/topic/G01).
- Prima: [indirizzi IP e binario](#/lesson/l04), [elettronica digitale e ADC](#/lesson/l69).
- Dopo: [machine learning e modelli linguistici](#/lesson/l75).
