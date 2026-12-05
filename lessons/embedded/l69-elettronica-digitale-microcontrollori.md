---
id: l69
order: 69
title: Elettronica digitale, segnali e microcontrollori
category: H
topics: H01, H02, H03
level: 1
minutes: 180
objectives: Collegare quello che sai di elettrotecnica ai livelli logici | Usare porte logiche e tabelle di verità | Spiegare perché un ingresso non va mai lasciato flottante | Calcolare la resistenza di un LED e i limiti di corrente dei piedini | Convertire una tensione in una lettura ADC e viceversa | Descrivere cosa c'è dentro un microcontrollore e quando non sostituisce un PLC
---

Comincia il modulo **embedded** della Fase 4: il punto in cui l'informatica tocca i fili. Qui parti avvantaggiato: come elettricista nell'automazione industriale conosci tensioni, correnti, contatti, ingressi e uscite dei PLC. Questa lezione traduce quelle conoscenze nel linguaggio dei **microcontrollori**, i piccoli computer che stanno dentro lavatrici, caldaie, sensori, contatori e schede come Arduino ed ESP32.

## Perché ti serve

L'embedded e l'IoT sono il ponte naturale tra il tuo lavoro attuale e l'informatica: monitoraggio di impianti, sensori in rete, piccoli automatismi. Per le prossime lezioni (Arduino, sensori, ESP32) servono pochi concetti di base, ma vanno chiari: sbagliare una tensione o una corrente significa bruciare una scheda, o peggio.

## Spiegazione da zero

Un circuito **digitale** ragiona con due soli stati: **alto** (1) e **basso** (0). In pratica sono due intervalli di tensione:

| Famiglia | Basso (0) | Alto (1) | Dove la trovi |
| --- | --- | --- | --- |
| logica a 5 V | vicino a 0 V | vicino a 5 V | Arduino UNO |
| logica a 3,3 V | vicino a 0 V | vicino a 3,3 V | ESP32, Raspberry Pi |
| ingressi PLC | 0 V | 24 V | il tuo quadro elettrico |

Tra i due intervalli c'è una zona incerta: una tensione lì in mezzo può essere letta come 0 o come 1. Collegare livelli di famiglie diverse senza adattarli è un errore classico: 5 V su un ingresso a 3,3 V possono danneggiarlo, 24 V distruggono qualsiasi microcontrollore all'istante.

Un segnale **analogico**, invece, può assumere qualsiasi valore in un intervallo: la tensione di un sensore di temperatura, il 4–20 mA o lo 0–10 V che conosci dagli impianti.

## Concetti fondamentali

### Porte logiche

Le operazioni di base dell'elettronica digitale sono le stesse che scrivi in ladder con contatti in serie e in parallelo:

| A | B | AND | OR | XOR | NAND |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 | 0 |

AND sono due contatti in serie, OR due in parallelo, NOT un contatto normalmente chiuso. Con le sole porte NAND si può costruire qualsiasi altra funzione logica: dentro un processore ci sono miliardi di transistor che fanno esattamente questo. In Python, `a and b`, `a or b`, `not a`; in C e C++ `&&`, `||`, `!`.

### Ingressi flottanti, pull-up e pull-down

Un ingresso digitale collegato a niente è **flottante**: capta disturbi e legge valori a caso. Per questo un pulsante si collega sempre con una resistenza che fissa lo stato quando è aperto:

- **pull-up**: resistenza verso il positivo; a pulsante aperto l'ingresso legge 1, premendo (verso massa) legge 0;
- **pull-down**: resistenza verso massa; a riposo 0, premendo 1.

I microcontrollori hanno di solito resistenze di pull-up **interne** da attivare via software (in Arduino `INPUT_PULLUP`, Lezione 70): il pulsante va tra il piedino e la massa, e la logica è **invertita** (premuto = 0).

### Correnti: LED e limiti dei piedini

Un piedino di uscita è un generatore debole. Due calcoli da saper fare:

**La resistenza di un LED.** Con la legge di Ohm: R = (tensione di alimentazione − tensione del LED) ÷ corrente. Per un LED rosso (circa 2 V) a 10 mA su 5 V: (5 − 2) ÷ 0,010 = 300 Ω, quindi il valore commerciale superiore, 330 Ω. Su 3,3 V: (3,3 − 2) ÷ 0,010 = 130 Ω, quindi 150 Ω o 220 Ω.

**I limiti del piedino.** Ogni scheda ha una corrente massima per piedino, e una totale. Esempi dalle schede tecniche ufficiali: sulla Arduino UNO R3 il valore indicato è 20 mA per piedino; sulla UNO R4 Minima la scheda tecnica indica che i piedini reggono **fino a 8 mA** e di non collegare direttamente dispositivi che assorbono di più. Lo stesso LED, quindi, sulla R4 va alimentato con meno corrente (resistenza più grande). Relè, motori e lampade non si collegano **mai** direttamente a un piedino: serve uno stadio di potenza (Lezione 71).

### Da analogico a digitale: l'ADC

Il **convertitore analogico-digitale** (ADC) trasforma una tensione in un numero. Due parametri:

- la **risoluzione** in bit: 10 bit danno valori da 0 a 1023, 12 bit da 0 a 4095;
- la **tensione di riferimento**: la tensione che corrisponde al valore massimo.

Lettura = tensione ÷ riferimento × valore massimo. Con 10 bit e riferimento 5 V, 2,5 V danno circa 512, e ogni passo vale 5 ÷ 1023 ≈ 4,9 mV. All'inverso: tensione = lettura × riferimento ÷ valore massimo.

```python
def adc(tensione, riferimento=5.0, bit=10):
    massimo = 2**bit - 1
    tensione = min(max(tensione, 0.0), riferimento)
    return round(tensione / riferimento * massimo)

def volt(lettura, riferimento=5.0, bit=10):
    return lettura * riferimento / (2**bit - 1)
```

Oltre il riferimento l'ADC satura (resta al massimo), e una tensione troppo alta può danneggiare l'ingresso. Per misurare tensioni più alte si usa un **partitore resistivo**; per i segnali industriali 4–20 mA o 0–10 V servono moduli di adattamento. Il percorso opposto, dal numero alla tensione, lo fa un DAC o, in modo approssimato, il PWM (Lezione 71).

### Il microcontrollore

Un **microcontrollore** (MCU) è un computer completo in un solo chip:

| Parte | Cosa fa |
| --- | --- |
| CPU | esegue il programma |
| memoria flash | conserva il programma, anche senza alimentazione |
| RAM | dati mentre il programma gira (pochi KB su un MCU piccolo) |
| GPIO | piedini di ingresso e uscita digitali |
| ADC | ingressi analogici |
| timer e PWM | tempi precisi e uscite «quasi analogiche» |
| UART, I2C, SPI | comunicazione con PC, sensori e altri chip |

Differenze con un **microprocessore** come quello di un Raspberry Pi: l'MCU non ha un sistema operativo completo, esegue **un solo programma** in un ciclo infinito, si avvia in un istante, consuma pochissimo ed è molto prevedibile nei tempi. Il Raspberry Pi è un piccolo PC con Linux: più potente, ma più lento ad avviarsi e meno adatto a comandare direttamente ingressi e uscite.

Le schede che incontrerai: **Arduino UNO** (R3 a 8 bit, R4 a 32 bit, logica a 5 V), ideale per imparare; **ESP32** (logica a 3,3 V, Wi-Fi e Bluetooth integrati) per i progetti in rete; **Raspberry Pi Pico** (logica a 3,3 V), economico e potente.

### MCU e PLC

Un microcontrollore non sostituisce un PLC in un impianto. Il PLC ha ingressi e uscite a 24 V protetti e isolati, è certificato per l'ambiente industriale, rispetta le norme, ha diagnostica e assistenza, e le funzioni di sicurezza delle macchine richiedono componenti dedicati e certificati. Le schede che userai sono per **imparare, prototipare e monitorare**: per esempio leggere una temperatura e mandarla in rete. Mai collegarle a circuiti di sicurezza, né direttamente a segnali di quadro o di rete elettrica.

## Esempi pratici

Due conti da laboratorio, con le funzioni Python dei concetti fondamentali:

```text
adc(2.5)                     -> 512   (10 bit, riferimento 5 V)
adc(3.3, 3.3, 12)            -> 4095  (12 bit, riferimento 3,3 V: fondo scala)
volt(512)                    -> 2.502 V
risoluzione 10 bit a 5 V     -> circa 4,89 mV per passo
risoluzione 12 bit a 3,3 V   -> circa 0,806 mV per passo
```

Un sensore di temperatura analogico che fornisce 10 mV per grado, letto da un ADC a 10 bit con riferimento 5 V, può distinguere al massimo circa mezzo grado (4,89 mV ÷ 10 mV per grado). Questo tipo di calcolo dice subito se il sensore e la scheda scelti bastano per il progetto.

## Nella vita reale

::: vitareale
Un manutentore vuole tenere d'occhio a distanza la temperatura di un locale tecnico e, per fare prima, collega il contatto di un termostato del quadro, alimentato a 24 V, direttamente a un ingresso di una scheda ESP32 comprata online. La scheda smette di funzionare al primo scatto del termostato. Il secondo tentativo è fatto bene: un sensore digitale di temperatura dedicato, alimentato a 3,3 V dalla scheda stessa, e per gli stati del quadro un modulo di ingresso optoisolato che separa i 24 V dalla logica. Costa qualche euro in più, ma è sicuro e non brucia nulla.
:::

## Schema riassuntivo

- Digitale: due stati, come intervalli di tensione; famiglie a 5 V e 3,3 V; mai mescolarle senza adattamento; i 24 V del PLC mai su un MCU.
- Porte logiche: AND (serie), OR (parallelo), NOT (contatto NC), XOR, NAND.
- Ingressi mai flottanti: pull-up o pull-down; con `INPUT_PULLUP` la logica è invertita.
- LED: R = (Valim − VLED) ÷ I; limiti di corrente per piedino dalla scheda tecnica (UNO R3: 20 mA; UNO R4 Minima: fino a 8 mA); carichi mai diretti sui piedini.
- ADC: lettura = V ÷ Vref × (2^bit − 1); 10 bit 0–1023, 12 bit 0–4095; saturazione e partitore.
- MCU: CPU, flash, RAM, GPIO, ADC, timer, UART/I2C/SPI; un programma in ciclo infinito. Microprocessore con Linux: Raspberry Pi.
- MCU per imparare e monitorare, non per sostituire PLC o circuiti di sicurezza.

## Esercizi guidati

::: esercizio porte | Il ladder in logica
Un motore deve partire se è premuto il pulsante di marcia **e** il fungo di emergenza **non** è premuto, **oppure** se c'è il comando da remoto. Scrivi l'espressione logica.
::: soluzione
`(marcia AND NOT emergenza) OR remoto`. Attenzione, però: in un impianto vero l'emergenza deve interrompere tutto, anche il comando remoto, e va realizzata con componenti di sicurezza certificati, non con la logica di un programma. L'espressione corretta per l'automazione sarebbe `(marcia OR remoto) AND NOT emergenza`, e anche così l'arresto di emergenza resta un circuito a parte.
::: fine

::: esercizio led | Le resistenze
Calcola la resistenza per un LED verde (circa 2,1 V) a 5 mA, alimentato da un'uscita a 3,3 V.
::: soluzione
(3,3 − 2,1) ÷ 0,005 = 240 Ω. Il valore commerciale vicino superiore è 270 Ω (con 220 Ω la corrente salirebbe a circa 5,5 mA, ancora accettabile per molte schede: va confrontata con la scheda tecnica).
::: fine

::: esercizio adc | Leggi l'ADC
Un ADC a 12 bit con riferimento 3,3 V restituisce 2048. Che tensione c'è sull'ingresso? E con un ADC a 10 bit e riferimento 5 V, quanto leggeresti la stessa tensione?
::: soluzione
2048 × 3,3 ÷ 4095 ≈ 1,65 V (metà del riferimento). Con 10 bit e 5 V: 1,65 ÷ 5 × 1023 ≈ 338.
::: fine

## Esercizi autonomi

::: esercizio partitore | Il partitore
Devi leggere con un ADC a 3,3 V una tensione che arriva al massimo a 12 V. Progetta un partitore con due resistenze e verifica la tensione in uscita a 12 V.
::: soluzione
Il partitore dà Vout = Vin × R2 ÷ (R1 + R2). Serve un rapporto di circa 3,3 ÷ 12 ≈ 0,275, con un po' di margine: per esempio R1 = 30 kΩ e R2 = 10 kΩ danno 0,25, cioè 3 V a 12 V. Resistenze di decine di kΩ limitano la corrente assorbita. In un'applicazione reale si aggiunge protezione (per esempio un diodo o uno zener) contro i picchi, e la lettura va convertita in software moltiplicando per 4.
::: fine

::: esercizio scelta | Quale scheda?
Quale sceglieresti per: (a) imparare a programmare ingressi e uscite con molti esempi; (b) un sensore che manda la temperatura in Wi-Fi ogni minuto; (c) un piccolo server con una pagina web e un database?
::: soluzione
(a) Arduino UNO: enorme quantità di esempi e documentazione. (b) ESP32: Wi-Fi integrato, consumo basso, logica a 3,3 V. (c) Raspberry Pi: serve un sistema operativo completo (Linux) per server web e database.
::: fine

## Laboratorio

Obiettivo: verificare i concetti con un simulatore e con Python, senza ancora hardware. Tempo: 120 minuti.

**Parte 1 — Python (30 minuti).** Scrivi le funzioni `adc` e `volt` e una funzione `resistenza_led(valim, vled, corrente)` che restituisca anche il valore commerciale superiore della serie E12 (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 e i loro multipli). Verifica gli esempi della lezione.

**Parte 2 — il simulatore (60 minuti).** Apri un simulatore online di circuiti con Arduino, come **Wokwi** (wokwi.com) o **Tinkercad Circuits** di Autodesk: entrambi permettono di provare circuiti e codice gratuitamente con un account.

1. Crea un progetto con Arduino UNO, un LED con resistenza e un pulsante.
2. Collega il pulsante tra un piedino e la massa, **senza** resistenza, e carica un programma di esempio che legga il piedino come semplice ingresso (`INPUT`) e lo stampi sul monitor seriale: cosa leggi a pulsante aperto?
3. Cambia in `INPUT_PULLUP`: cosa leggi ora a pulsante aperto e premuto?
4. Aggiungi un potenziometro su A0 e stampa `analogRead(A0)` mentre lo ruoti: quali valori minimo e massimo vedi?

Non preoccuparti di capire ogni riga del codice: è il tema della prossima lezione.

**Parte 3 — il kit (30 minuti).** Prepara l'elenco del materiale per le Lezioni 70–72 e il progetto P14, controllando sulle schede tecniche ufficiali le caratteristiche: una scheda Arduino UNO (o compatibile), una scheda ESP32 di sviluppo, breadboard, cavetti, LED e resistenze assortite, pulsanti, un potenziometro, un sensore di temperatura e umidità, un modulo relè per carichi a bassa tensione, un piccolo servomotore. Annota per ogni scheda: tensione logica, corrente massima per piedino, risoluzione dell'ADC.

::: esercizio lab-sim | Le domande del laboratorio
Rispondi: cosa hai letto al punto 2, e perché? Quali valori del potenziometro hai visto al punto 4?
::: soluzione
Al punto 2, con l'ingresso flottante, la lettura è instabile o casuale (nel simulatore può anche restare fissa, ma su una scheda vera cambia toccando i fili): nessuno fissa lo stato del piedino. Con `INPUT_PULLUP` legge 1 a pulsante aperto e 0 premuto. Al punto 4 i valori vanno da 0 a 1023 (ADC a 10 bit della UNO), con il cursore agli estremi.
::: fine

## Verifica finale

::: quiz l69

## Collegamenti

- Argomenti: [Elettronica digitale](#/topic/H01), [Segnali analogici e digitali](#/topic/H02), [Microcontrollori](#/topic/H03).
- Prima: [dentro il computer](#/lesson/l14), [C e C++](#/lesson/l68).
- Dopo: [Arduino: GPIO e monitor seriale](#/lesson/l70).
