---
id: l71
order: 71
title: Sensori, attuatori e PWM
category: H
topics: H07, H08, H09
level: 2
minutes: 180
objectives: Leggere un sensore digitale con una libreria e gestire gli errori | Filtrare e calibrare le letture | Regolare luminosità e velocità con il PWM | Comandare un relè e un servomotore in sicurezza | Realizzare un termostato con isteresi | Scegliere lo stadio di potenza giusto per un carico
---

Un sistema embedded serve a **misurare** e ad **agire**: legge il mondo con i **sensori** e lo modifica con gli **attuatori**. Oggi leggi temperatura e umidità, regoli la luminosità di un LED, muovi un servomotore e comandi un relè con la logica di un termostato. È il cuore del progetto P14, e il punto in cui la tua esperienza di impianti conta di più.

## Perché ti serve

Termostati, controllo di ventole, apertura di serrande, allarmi su soglia: in automazione li fai ogni giorno con componenti industriali. Capire come si costruiscono con un microcontrollore ti permette di realizzare sistemi di monitoraggio e prototipi, e di dialogare con chi sviluppa dispositivi IoT. E ti insegna le stesse attenzioni del quadro elettrico: isteresi, protezioni, separazione tra comando e potenza.

## Spiegazione da zero

Un **sensore** trasforma una grandezza fisica in un segnale:

- **analogico**: una tensione proporzionale (un termistore in un partitore, un fotoresistore), letta con l'ADC (Lezione 69);
- **digitale**: un chip che misura e comunica il valore già convertito, su un protocollo (un filo dedicato, I2C, SPI).

Un **attuatore** trasforma un comando in azione: LED, relè, motori, servomotori, cicalini.

Tra il microcontrollore e un attuatore che assorbe più di qualche milliampere c'è sempre uno **stadio di potenza**: un transistor, un modulo relè, un driver per motori. Il piedino dà solo il comando.

## Concetti fondamentali

### Un sensore digitale: il DHT22

Il DHT22 (detto anche AM2302) misura temperatura e umidità e comunica con un solo filo di dati. Si usa con una libreria: nell'IDE, *Gestore librerie*, cerca «DHT sensor library» di Adafruit e installala insieme alla dipendenza che propone.

```cpp
#include <DHT.h>

DHT dht(4, DHT22);        // piedino dei dati e modello

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  float t = dht.readTemperature();
  float u = dht.readHumidity();
  if (isnan(t) || isnan(u)) {
    Serial.println("Errore di lettura del sensore");
  } else {
    Serial.print(t, 1);
    Serial.print(" C  ");
    Serial.print(u, 0);
    Serial.println(" %");
  }
  delay(2000);
}
```

Tre regole valide per tutti i sensori:

- **leggi la scheda tecnica**: alimentazione, intervallo di misura, precisione, frequenza massima di lettura (il DHT22 non va interrogato più di una volta ogni due secondi circa);
- **gestisci gli errori**: una lettura fallita restituisce `NaN` («non un numero»), che va scartato, mai usato per decidere;
- **non fidarti del singolo valore**: filtra e verifica.

### Filtrare e calibrare

Le letture oscillano per il rumore. Una **media mobile** sugli ultimi N valori le stabilizza:

```cpp
const int N = 10;
float letture[N];
int indice = 0;
int conteggio = 0;

float mediaMobile(float nuova) {
  letture[indice] = nuova;
  indice = (indice + 1) % N;
  if (conteggio < N) conteggio++;
  float somma = 0;
  for (int i = 0; i < conteggio; i++) somma += letture[i];
  return somma / conteggio;
}
```

La **calibrazione** confronta il sensore con uno strumento di riferimento: se il DHT22 segna sempre 0,6 gradi in più del termometro tarato, si sottrae l'**offset**. Si scartano anche i valori **impossibili** (un salto di 15 gradi in due secondi è quasi sempre un errore di lettura).

### PWM

Un piedino digitale è acceso o spento. Il **PWM** (*Pulse Width Modulation*) lo accende e spegne molto velocemente: la percentuale di tempo in cui è acceso, il **duty cycle**, determina l'effetto medio. Un LED al 25 % di duty cycle appare debole; un motore riceve in media un quarto della potenza.

```cpp
analogWrite(9, 64);    // circa 25 %
analogWrite(9, 255);   // sempre acceso
```

Su Arduino UNO `analogWrite` accetta valori da 0 a 255 e funziona solo sui piedini contrassegnati con la tilde `~` (sulla UNO: 3, 5, 6, 9, 10, 11). La funzione `map(valore, da_min, da_max, a_min, a_max)` converte un intervallo in un altro, per esempio la lettura di un potenziometro (0–1023) nel duty cycle (0–255). Il PWM è lo stesso principio degli inverter e dei variatori che conosci, in piccolo.

### Gli attuatori e il loro stadio di potenza

| Carico | Come si comanda |
| --- | --- |
| LED | direttamente, con resistenza, entro i limiti del piedino |
| relè | **modulo relè** con transistor e diodo di ricircolo già montati |
| motore in corrente continua | transistor MOSFET o un **driver** (ponte H) per il verso di rotazione, con diodo di ricircolo |
| servomotore | segnale dal piedino (libreria `Servo`), **alimentazione separata** con massa in comune |
| carichi a 230 V | solo con componenti certificati, in contenitore, secondo le norme e da personale qualificato |

Le bobine di relè e motori, quando si spengono, generano picchi di tensione inversa: il **diodo di ricircolo** li assorbe e protegge il transistor. Molti moduli relè per Arduino si attivano con il livello **basso** sull'ingresso: va verificato sul modulo.

::: attenzione La rete elettrica non è un laboratorio
Per gli esperimenti usa carichi a **bassa tensione**: un LED, una ventola a 5 o 12 V, una lampadina a 12 V con il suo alimentatore. Un modulo relè economico può riportare «250 V» sulla plastica, ma su breadboard, senza contenitore, senza distanze di isolamento e protezioni, non è un'installazione sicura. Le norme che applichi nel tuo lavoro valgono anche a casa.
:::

### Il servomotore

```cpp
#include <Servo.h>

Servo servo;

void setup() {
  servo.attach(9);
}

void loop() {
  int angolo = map(analogRead(A0), 0, 1023, 0, 180);
  servo.write(angolo);
  delay(15);
}
```

`servo.write(angolo)` porta l'albero tra 0 e 180 gradi. Un servo sotto sforzo assorbe picchi di corrente che possono far riavviare la scheda se alimentato dai suoi 5 V: con servo più grandi si usa un alimentatore separato, con le **masse collegate** tra loro.

## Esempi pratici

Il termostato del progetto P14: legge la temperatura ogni due secondi e comanda una ventola a bassa tensione tramite un modulo relè, con **isteresi**.

```cpp
#include <DHT.h>

const int PIN_DHT = 4;
const int PIN_RELE = 7;
const bool RELE_ATTIVO_BASSO = true;      // molti moduli relè si attivano con LOW: verifica il tuo
const float SOGLIA_ACCENSIONE = 26.0;      // gradi: sopra, accendi la ventola
const float ISTERESI = 1.0;                // si spegne sotto 25.0
const unsigned long INTERVALLO_MS = 2000;  // il DHT22 non va letto più spesso

DHT dht(PIN_DHT, DHT22);
bool ventolaAccesa = false;
unsigned long ultimaLettura = 0;

void comandaRele(bool acceso) {
  bool livello = RELE_ATTIVO_BASSO ? !acceso : acceso;
  digitalWrite(PIN_RELE, livello ? HIGH : LOW);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_RELE, OUTPUT);
  comandaRele(false);
  dht.begin();
}

void loop() {
  if (millis() - ultimaLettura < INTERVALLO_MS) {
    return;
  }
  ultimaLettura = millis();

  float t = dht.readTemperature();
  float u = dht.readHumidity();
  if (isnan(t) || isnan(u)) {
    Serial.println("Errore di lettura del sensore");
    return;
  }

  if (!ventolaAccesa && t >= SOGLIA_ACCENSIONE) {
    ventolaAccesa = true;
  } else if (ventolaAccesa && t <= SOGLIA_ACCENSIONE - ISTERESI) {
    ventolaAccesa = false;
  }
  comandaRele(ventolaAccesa);

  Serial.print(t, 1);
  Serial.print(" C  ");
  Serial.print(u, 0);
  Serial.print(" %  ventola ");
  Serial.println(ventolaAccesa ? "ACCESA" : "spenta");
}
```

Senza isteresi, una temperatura che oscilla intorno a 26 gradi farebbe scattare il relè decine di volte al minuto, consumandolo. Con l'isteresi la ventola si accende a 26 e si spegne solo a 25: lo stesso principio del differenziale di un termostato da quadro. Nota anche che all'avvio il relè viene portato **spento** prima di tutto: lo stato sicuro si imposta subito, non quando arriva la prima lettura. E con una lettura fallita il programma non cambia nulla.

## Nella vita reale

::: vitareale
In un piccolo magazzino alimentare un sistema fai-da-te accende un condizionatore portatile quando la temperatura supera una soglia. Dopo un mese il relè si guasta: senza isteresi scattava in continuazione nelle giornate al limite, e il condizionatore stesso ne ha sofferto. La revisione, fatta da un tecnico, introduce isteresi e un tempo minimo tra due accensioni, un controllo che scarta le letture impossibili, un avviso se il sensore non risponde per più di un minuto e, soprattutto, un relè di potenza certificato in un contenitore a norma, comandato dalla scheda solo attraverso un modulo a bassa tensione.
:::

## Schema riassuntivo

- Sensori analogici (ADC) e digitali (protocollo, libreria). Scheda tecnica: alimentazione, intervallo, precisione, frequenza di lettura.
- DHT22 con la libreria Adafruit; `isnan` per scartare le letture fallite; non più di una lettura ogni 2 s circa.
- Media mobile contro il rumore; calibrazione con offset; scarto dei valori impossibili.
- PWM: duty cycle; `analogWrite(pin, 0–255)` sui piedini `~`; `map` per convertire intervalli.
- Stadi di potenza: modulo relè, transistor o driver con diodo di ricircolo; servo con alimentazione separata e masse comuni; 230 V solo con componenti certificati e secondo le norme.
- Termostato: isteresi, stato sicuro all'avvio, nessuna decisione su letture non valide.

## Esercizi guidati

::: esercizio duty | Il duty cycle
Che duty cycle e che tensione media ottieni con `analogWrite(pin, 191)` su una scheda a 5 V?
::: soluzione
191 ÷ 255 ≈ 75 %. Tensione media circa 0,75 × 5 = 3,75 V. Attenzione: è una **media**; il piedino in realtà passa continuamente da 0 a 5 V. Per un LED o un motore è l'effetto medio che conta; per un circuito che si aspetta davvero 3,75 V costanti no.
::: fine

::: esercizio isteresi | Segui l'isteresi
Con accensione a 26,0 e isteresi 1,0, la ventola è spenta e le letture sono: 25,5 – 26,0 – 26,4 – 25,6 – 25,1 – 25,0 – 24,8 – 26,1. Quando è accesa?
::: soluzione
25,5 spenta; 26,0 **accesa**; 26,4 accesa; 25,6 accesa; 25,1 accesa; 25,0 **spenta** (raggiunta la soglia di spegnimento); 24,8 spenta; 26,1 **accesa**. Senza isteresi, tra 25,6 e 25,1 si sarebbe già spenta, con continue commutazioni intorno a 26.
::: fine

::: esercizio servo | Il servo che fa riavviare
Collegato direttamente ai 5 V della scheda, un servo che sposta un piccolo carico fa riavviare la scheda a ogni movimento. Perché, e come risolvi?
::: soluzione
Il servo assorbe picchi di corrente che fanno calare la tensione di alimentazione della scheda sotto il minimo, e il microcontrollore si riavvia. Si alimenta il servo con un alimentatore separato adeguato, collegando la sua massa a quella della scheda (altrimenti il segnale di comando non ha un riferimento comune); un condensatore vicino al servo aiuta ad assorbire i picchi.
::: fine

## Esercizi autonomi

::: esercizio dimmer | Il dimmer
Regola la luminosità di un LED con un potenziometro, e stampa sulla seriale la percentuale.
::: soluzione
```cpp
const int PIN_POT = A0;
const int PIN_LED = 9;   // un piedino con PWM (contrassegnato con ~)

void setup() {
  pinMode(PIN_LED, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  int lettura = analogRead(PIN_POT);           // 0..1023
  int luminosita = map(lettura, 0, 1023, 0, 255);
  analogWrite(PIN_LED, luminosita);            // 0 = spento, 255 = sempre acceso
  Serial.print(luminosita * 100 / 255);
  Serial.println(" %");
  delay(100);
}
```
L'occhio non percepisce la luminosità in modo lineare: a metà del potenziometro il LED sembra già quasi al massimo. Per una regolazione più naturale si usa una curva (per esempio elevando il valore al quadrato prima di convertirlo).
::: fine

::: esercizio sensore-muto | Il sensore che non risponde
Modifica il termostato perché, se il sensore fallisce per 30 secondi di fila, spenga la ventola e stampi un allarme ogni volta.
::: soluzione
Una variabile `unsigned long ultimaLetturaValida`, aggiornata a `millis()` a ogni lettura riuscita. Nel ramo dell'errore: se `millis() - ultimaLetturaValida > 30000`, allora `ventolaAccesa = false; comandaRele(false);` e `Serial.println("ALLARME: sensore muto, ventola spenta");`. È la logica del **guasto sicuro**: quando il sistema non sa, si porta nello stato che non fa danni (quale sia dipende dall'impianto: per un frigorifero, magari, la scelta sicura sarebbe opposta).
::: fine

## Laboratorio

Obiettivo: il prototipo del progetto P14 su breadboard, a bassa tensione. Tempo: 120 minuti in due sessioni.

**Parte 1 — il sensore (35 minuti).**

1. Installa la libreria DHT di Adafruit e collega il DHT22 secondo la sua scheda tecnica (alimentazione, massa, dati sul piedino 4; molti moduli hanno già la resistenza di pull-up sui dati).
2. Carica lo sketch di lettura e osserva i valori. Soffia vicino al sensore: cosa succede all'umidità?
3. Confronta per dieci minuti con un termometro di riferimento e calcola l'offset medio.

**Parte 2 — PWM e servo (35 minuti).**

4. Realizza il dimmer dell'esercizio autonomo.
5. Collega un piccolo servo e muovilo con il potenziometro. Se la scheda si riavvia, applica la soluzione dell'esercizio guidato.

**Parte 3 — il termostato (50 minuti).**

6. Collega il modulo relè (alimentazione dalla scheda o separata, secondo il modulo; ingresso al piedino 7) e come carico una ventolina a 5 o 12 V con il suo alimentatore, sul contatto normalmente aperto.
7. Verifica se il tuo modulo è attivo basso o alto, e imposta `RELE_ATTIVO_BASSO` di conseguenza.
8. Carica il termostato. Per provarlo senza aspettare l'estate, abbassa temporaneamente la soglia di accensione poco sopra la temperatura ambiente e scalda il sensore con le dita.
9. Aggiungi la media mobile sulle letture, l'offset di calibrazione e l'allarme del sensore muto.

Documenta schema elettrico, foto del montaggio, sketch e una tabella delle prove (temperatura, stato atteso, stato osservato) nel repository del P14.

::: esercizio lab-term | Le domande del laboratorio
Rispondi: il tuo modulo relè era attivo basso o alto, e come l'hai scoperto? Cosa succede alla ventola se scolleghi il filo dei dati del sensore?
::: soluzione
Lo scopri dalla documentazione del modulo o con una prova: con `comandaRele(false)` all'avvio, se il relè scatta subito (LED del modulo acceso, clic) la logica è invertita rispetto a quella impostata. Scollegando i dati, le letture diventano `NaN`: il termostato non cambia stato per i primi 30 secondi, poi, con l'allarme del sensore muto, spegne la ventola e lo segnala. Senza quella modifica, la ventola resterebbe nello stato in cui era, potenzialmente accesa per sempre.
::: fine

## Verifica finale

::: quiz l71

## Collegamenti

- Argomenti: [Sensori](#/topic/H07), [Attuatori](#/topic/H08), [PWM](#/topic/H09). Progetto: [P14 · Sensore intelligente con Arduino o ESP32](#/project/P14).
- Prima: [elettronica digitale](#/lesson/l69), [Arduino](#/lesson/l70).
- Dopo: [ESP32 e Wi-Fi](#/lesson/l72).
