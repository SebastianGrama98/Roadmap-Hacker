---
id: l70
order: 70
title: Arduino: primi programmi, GPIO e monitor seriale
category: H
topics: H04, H06, H10
level: 1
minutes: 240
objectives: Installare l'ambiente di sviluppo e caricare uno sketch | Capire la struttura setup e loop | Comandare uscite e leggere ingressi digitali | Gestire un pulsante con pull-up interno e antirimbalzo | Usare il monitor seriale per capire cosa fa il programma | Fare più cose insieme con millis invece di delay
---

Hai i concetti (Lezione 69) e le basi del C++ (Lezione 68). Ora li metti in una scheda vera: **Arduino**. Accendi un LED, leggi un pulsante, mandi messaggi al PC e impari il modo giusto di far fare più cose insieme a un microcontrollore. Sono le fondamenta di ogni progetto embedded, compreso il P14.

## Perché ti serve

Arduino è il modo più rapido e documentato per imparare a programmare l'hardware: per ogni componente esistono esempi, librerie e schemi. Le tecniche di questa lezione (ingressi con pull-up, antirimbalzo, temporizzazioni senza blocchi, messaggi di diagnosi sulla seriale) valgono identiche su ESP32 e su qualsiasi altro microcontrollore. Per te sono anche l'equivalente, in piccolo, della logica di un PLC: leggere ingressi, decidere, comandare uscite, in un ciclo continuo.

## Spiegazione da zero

L'ambiente di sviluppo ufficiale è **Arduino IDE 2**, gratuito, da scaricare dal sito arduino.cc. Il flusso di lavoro:

1. colleghi la scheda al PC con il cavo USB;
2. nell'IDE scegli la **scheda** (per esempio *Arduino UNO R4 Minima*) e la **porta** (su Windows una `COM`);
3. scrivi lo **sketch** (il programma);
4. premi **Carica** (*Upload*): l'IDE compila il codice C++ e lo trasferisce nella memoria flash della scheda;
5. la scheda esegue il programma da sola, anche staccata dal PC, finché è alimentata.

Se la scheda scelta è una UNO R4 e non compare nell'elenco, l'IDE propone di installare il pacchetto della scheda dal *Gestore schede* (*Boards Manager*).

## Concetti fondamentali

### Struttura di uno sketch

```cpp
const int PIN_LED = LED_BUILTIN;

void setup() {
  pinMode(PIN_LED, OUTPUT);
}

void loop() {
  digitalWrite(PIN_LED, HIGH);
  delay(500);
  digitalWrite(PIN_LED, LOW);
  delay(500);
}
```

- `setup()` viene eseguita **una volta** all'accensione: qui si configurano piedini e comunicazioni;
- `loop()` viene eseguita **all'infinito**, una volta dopo l'altra: è il ciclo di scansione, come quello di un PLC;
- `LED_BUILTIN` è il LED montato sulla scheda; `const int` dà un nome ai piedini, così il codice si legge e si modifica facilmente.

### GPIO: le funzioni di base

| Funzione | Cosa fa |
| --- | --- |
| `pinMode(pin, OUTPUT)` | il piedino diventa un'uscita |
| `pinMode(pin, INPUT_PULLUP)` | ingresso con resistenza di pull-up interna |
| `digitalWrite(pin, HIGH)` / `LOW` | porta l'uscita alla tensione logica alta o a 0 V |
| `digitalRead(pin)` | legge un ingresso: `HIGH` o `LOW` |
| `analogRead(A0)` | legge un ingresso analogico (0–1023 sulla UNO, con 10 bit) |
| `delay(ms)` | ferma il programma per quei millisecondi |
| `millis()` | millisecondi trascorsi dall'accensione |

Collegamenti di un LED esterno: piedino → resistenza (calcolata nella Lezione 69) → anodo del LED (gamba lunga) → catodo → GND. Un pulsante con `INPUT_PULLUP`: un contatto al piedino, l'altro a GND; premuto, legge `LOW`.

::: attenzione Prima di collegare
Lavora a scheda **scollegata** quando cambi i collegamenti, controlla due volte prima di dare alimentazione, e ricorda i limiti di corrente della tua scheda (Lezione 69). Non collegare mai al microcontrollore carichi, tensioni di quadro o di rete: per i carichi, la Lezione 71.
:::

### Il monitor seriale

La scheda può mandare testo al PC attraverso la stessa porta USB. È lo strumento di diagnosi principale: stampi i valori e vedi cosa sta facendo il programma.

```cpp
void setup() {
  Serial.begin(115200);
  Serial.println("Avvio");
}
```

Nell'IDE apri *Strumenti* → *Monitor seriale* e imposta la **stessa velocità** (115200 baud). Se le velocità non coincidono, vedi caratteri senza senso: è il guasto più comune. `Serial.print` scrive senza andare a capo, `Serial.println` va a capo; `Serial.print(valore, 2)` stampa un decimale con due cifre. Il *Plotter seriale* disegna in un grafico i numeri stampati, utile con i sensori.

### Il rimbalzo dei contatti

Un pulsante meccanico, quando si chiude, **rimbalza**: per qualche millisecondo apre e chiude più volte. Il microcontrollore è abbastanza veloce da vedere ogni rimbalzo come una pressione diversa. La soluzione software è l'**antirimbalzo** (*debounce*): si accetta un nuovo stato solo se resta stabile per un certo tempo, per esempio 30 ms. È lo stesso problema che negli impianti si risolve con il filtro sugli ingressi del PLC.

### delay blocca, millis no

`delay(500)` ferma **tutto** per mezzo secondo: in quel tempo il programma non legge pulsanti né sensori. Con un solo LED che lampeggia va bene; appena devi fare due cose con tempi diversi, non funziona più. La soluzione è controllare il tempo con `millis()`: a ogni giro del `loop` guardi quanto tempo è passato dall'ultima volta, e agisci solo quando serve.

```cpp
const int PIN_LED = LED_BUILTIN;
const unsigned long INTERVALLO_LED_MS = 500;
const unsigned long INTERVALLO_STAMPA_MS = 2000;

unsigned long ultimoLed = 0;
unsigned long ultimaStampa = 0;
bool statoLed = false;

void setup() {
  pinMode(PIN_LED, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  unsigned long adesso = millis();

  if (adesso - ultimoLed >= INTERVALLO_LED_MS) {
    ultimoLed = adesso;
    statoLed = !statoLed;
    digitalWrite(PIN_LED, statoLed ? HIGH : LOW);
  }

  if (adesso - ultimaStampa >= INTERVALLO_STAMPA_MS) {
    ultimaStampa = adesso;
    Serial.print("Acceso da ");
    Serial.print(adesso / 1000);
    Serial.println(" secondi");
  }
}
```

Il `loop` gira migliaia di volte al secondo e non si ferma mai: ogni attività controlla «è ora?». La forma `adesso - ultimo >= intervallo`, con variabili `unsigned long`, continua a funzionare anche quando `millis()` riparte da zero (dopo circa 49 giorni).

## Esempi pratici

Un pulsante che accende e spegne un LED a ogni pressione, con antirimbalzo e messaggi sulla seriale:

```cpp
const int PIN_PULSANTE = 2;
const int PIN_LED = 8;
const unsigned long ANTIRIMBALZO_MS = 30;

bool ledAcceso = false;
int ultimoStatoLetto = HIGH;
int statoStabile = HIGH;
unsigned long ultimoCambio = 0;

void setup() {
  pinMode(PIN_PULSANTE, INPUT_PULLUP);
  pinMode(PIN_LED, OUTPUT);
  Serial.begin(115200);
  Serial.println("Pronto: premi il pulsante");
}

void loop() {
  int lettura = digitalRead(PIN_PULSANTE);
  if (lettura != ultimoStatoLetto) {
    ultimoCambio = millis();
    ultimoStatoLetto = lettura;
  }
  if (millis() - ultimoCambio > ANTIRIMBALZO_MS && lettura != statoStabile) {
    statoStabile = lettura;
    if (statoStabile == LOW) {
      ledAcceso = !ledAcceso;
      digitalWrite(PIN_LED, ledAcceso ? HIGH : LOW);
      Serial.print("LED ");
      Serial.println(ledAcceso ? "acceso" : "spento");
    }
  }
}
```

Ogni volta che la lettura cambia, si fa ripartire il cronometro; quando la lettura resta uguale per più di 30 ms ed è diversa dallo stato stabile, la si accetta. L'azione avviene sul **fronte**, cioè al passaggio da non premuto a premuto (`LOW` con il pull-up): tenere premuto non fa lampeggiare il LED. È il rilevamento del fronte di salita che conosci dal PLC.

## Nella vita reale

::: vitareale
Un tecnico costruisce con un Arduino un contapezzi per una piccola linea di confezionamento, con un finecorsa meccanico. In prova i conteggi risultano sempre più alti del reale, a volte del doppio: ogni chiusura del finecorsa rimbalza e viene contata più volte. Aggiunge l'antirimbalzo software e conta solo i fronti: i numeri tornano. Poi aggiunge un messaggio sulla seriale a ogni pezzo con il tempo dal precedente: scopre che due pezzi a meno di 80 ms sono impossibili per la linea, e usa quel dato come ulteriore filtro. Il monitor seriale, durante la messa a punto, gli ha detto più di qualsiasi ipotesi.
:::

## Schema riassuntivo

- Arduino IDE 2: scheda, porta, Carica; il programma resta nella flash.
- `setup()` una volta, `loop()` all'infinito (come la scansione di un PLC).
- `pinMode` (`OUTPUT`, `INPUT_PULLUP`), `digitalWrite`, `digitalRead`, `analogRead`, `delay`, `millis`.
- Pulsante con `INPUT_PULLUP` verso GND: premuto = `LOW`.
- Monitor seriale: `Serial.begin(115200)` e stessa velocità nell'IDE; `print`, `println`; plotter seriale.
- Antirimbalzo: accetta un nuovo stato solo se stabile per alcuni ms; agisci sul fronte.
- `delay` blocca tutto; con `millis()` e `adesso - ultimo >= intervallo` fai più cose insieme.

## Esercizi guidati

::: esercizio pullup | Che cosa legge?
Pulsante tra il piedino 2 e GND, piedino configurato con `INPUT_PULLUP`. Cosa restituisce `digitalRead(2)` a pulsante aperto e premuto?
::: soluzione
Aperto: `HIGH`, perché la resistenza interna porta il piedino verso la tensione logica. Premuto: `LOW`, perché il contatto lo collega a massa. La logica è invertita rispetto all'intuito: nel codice si scrive `if (digitalRead(2) == LOW)` per «premuto».
::: fine

::: esercizio baud | Caratteri strani
Nel monitor seriale compaiono simboli senza senso invece dei messaggi. Qual è la causa più probabile?
::: soluzione
La velocità del monitor seriale non coincide con quella di `Serial.begin` (per esempio 9600 nel monitor e 115200 nello sketch). Si imposta nel menu a tendina del monitor la stessa velocità del codice.
::: fine

::: esercizio blocco | Il pulsante che non risponde
Uno sketch fa lampeggiare un LED con due `delay(1000)` e nello stesso `loop` legge un pulsante. Spesso la pressione non viene vista. Perché?
::: soluzione
Per due secondi su ogni giro il programma è fermo nei `delay`: la lettura del pulsante avviene solo per un istante tra un giro e l'altro. Una pressione breve cade quasi sempre durante un `delay`. Si riscrive il lampeggio con `millis()`, così il `loop` gira continuamente e legge il pulsante migliaia di volte al secondo.
::: fine

## Esercizi autonomi

::: esercizio semaforo | Il semaforo
Con tre LED (rosso, giallo, verde) realizza un semaforo: verde 5 s, giallo 2 s, rosso 5 s, usando `millis()` e una variabile di stato. Stampa sulla seriale ogni cambio.
::: suggerimento
Una variabile `int fase` (0 verde, 1 giallo, 2 rosso) e un array con le durate; quando è passato il tempo della fase, passi alla successiva con `fase = (fase + 1) % 3`.
::: soluzione
```cpp
const int PIN_LED[] = {10, 9, 8};              // verde, giallo, rosso
const unsigned long DURATA_MS[] = {5000, 2000, 5000};
const char* NOMI[] = {"verde", "giallo", "rosso"};

int fase = 0;
unsigned long inizioFase = 0;

void accendiSolo(int f) {
  for (int i = 0; i < 3; i++) {
    digitalWrite(PIN_LED[i], i == f ? HIGH : LOW);
  }
  Serial.print("Fase: ");
  Serial.println(NOMI[f]);
}

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < 3; i++) {
    pinMode(PIN_LED[i], OUTPUT);
  }
  accendiSolo(fase);
  inizioFase = millis();
}

void loop() {
  if (millis() - inizioFase >= DURATA_MS[fase]) {
    fase = (fase + 1) % 3;
    inizioFase = millis();
    accendiSolo(fase);
  }
}
```
È una piccola **macchina a stati**: lo stesso schema della programmazione dei PLC con le fasi di un ciclo. Il `loop` resta libero per altre attività, per esempio un pulsante pedonale.
::: fine

::: esercizio contatore | Il contapezzi
Modifica lo sketch del pulsante perché conti le pressioni e stampi il totale; un secondo pulsante azzera il conteggio.
::: soluzione
Si duplica la logica di antirimbalzo per il secondo pulsante (con le sue variabili), oppure la si sposta in una funzione o in una piccola classe C++ (Lezione 68) con il piedino e lo stato come attributi e un metodo `premuto()` che restituisce vero solo sul fronte. Al fronte del primo pulsante `conteggio++` e stampa; al fronte del secondo `conteggio = 0` e stampa. La classe evita di copiare il codice, ed è il modo in cui lavorano molte librerie per i pulsanti.
::: fine

## Laboratorio

Obiettivo: i primi circuiti reali (o nel simulatore, se non hai ancora la scheda) con ingressi, uscite e seriale. Tempo: 180 minuti in due o tre sessioni.

**Parte 1 — l'ambiente (30 minuti).**

1. Installa Arduino IDE 2 dal sito ufficiale e collega la scheda. Scegli scheda e porta.
2. Apri *File* → *Esempi* → *01.Basics* → *Blink* e caricalo: il LED della scheda lampeggia? Cambia i tempi e ricarica.

Se non hai ancora la scheda, fai tutto il laboratorio su **Wokwi** (Lezione 69) e passa all'hardware appena arriva.

**Parte 2 — LED e pulsante (50 minuti).**

3. Collega un LED esterno al piedino 8 con la sua resistenza e un pulsante al piedino 2 verso GND.
4. Carica lo sketch del pulsante degli esempi pratici e apri il monitor seriale a 115200.
5. Prova a togliere l'antirimbalzo (accetta subito ogni cambio di lettura) e premi il pulsante una ventina di volte: il LED cambia stato sempre una volta per pressione? Rimetti l'antirimbalzo.

**Parte 3 — millis (40 minuti).**

6. Carica lo sketch con `millis()` dei concetti fondamentali.
7. Realizza il semaforo dell'esercizio autonomo, poi aggiungi il pulsante pedonale: se premuto durante il verde, il verde dura al massimo ancora 2 secondi.

**Parte 4 — analogico e plotter (30 minuti).**

8. Collega un potenziometro: estremi a 5 V e GND, cursore ad A0. Stampa lettura e tensione:

```cpp
const int PIN_POT = A0;

void setup() {
  Serial.begin(115200);
}

void loop() {
  int lettura = analogRead(PIN_POT);
  float tensione = lettura * 5.0 / 1023.0;
  Serial.print("Lettura: ");
  Serial.print(lettura);
  Serial.print("  Tensione: ");
  Serial.print(tensione, 2);
  Serial.println(" V");
  delay(500);
}
```

9. Apri il *Plotter seriale* stampando solo il numero (`Serial.println(lettura);`) e ruota il potenziometro.

**Parte 5 — documentazione (30 minuti).** Per ogni circuito: schema (anche disegnato a mano e fotografato, o fatto con il simulatore), elenco dei collegamenti, sketch nel repository del progetto P14.

::: esercizio lab-ard | Le domande del laboratorio
Rispondi: cosa hai osservato al punto 5 senza antirimbalzo? Al punto 8, la tensione calcolata corrisponde a quella che misuri con il tester sul cursore?
::: soluzione
Al punto 5, con alcune pressioni il LED cambia stato due o più volte, oppure sembra non cambiare: sono i rimbalzi contati come pressioni. Al punto 8 la tensione calcolata è vicina a quella del tester, ma non identica: il calcolo presuppone un riferimento di esattamente 5 V, mentre l'alimentazione da USB è spesso un po' più bassa (sulla R4 la scheda tecnica parla di circa 4,7 V). Misurare il riferimento reale e usarlo nel calcolo migliora la precisione: è la differenza tra «leggere un numero» e **misurare**.
::: fine

## Verifica finale

::: quiz l70

## Collegamenti

- Argomenti: [Arduino](#/topic/H04), [GPIO](#/topic/H06), [Comunicazione seriale](#/topic/H10). Progetto: [P14 · Sensore intelligente con Arduino o ESP32](#/project/P14).
- Prima: [C e C++](#/lesson/l68), [elettronica digitale e microcontrollori](#/lesson/l69).
- Dopo: [sensori, attuatori e PWM](#/lesson/l71).
