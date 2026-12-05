---
id: l72
order: 72
title: ESP32: il microcontrollore in rete
category: H
topics: H05
level: 2
minutes: 150
objectives: Preparare l'ambiente per programmare l'ESP32 | Rispettare la logica a 3,3 V e i piedini con limitazioni | Collegare la scheda al Wi-Fi e gestire le disconnessioni | Inviare letture a un'API con una richiesta HTTP | Tenere le credenziali fuori dal codice pubblicato | Valutare sicurezza e consumi di un dispositivo connesso
---

Il termostato della Lezione 71 funziona, ma i suoi dati restano sul monitor seriale. L'**ESP32** di Espressif aggiunge al microcontrollore il **Wi-Fi** e il **Bluetooth**: il sensore può mandare le letture a un server, e tu puoi vederle da qualsiasi PC. È il passo che trasforma un circuito in un dispositivo **IoT** (*Internet of Things*), e quello che chiude il progetto P14 collegandolo al mondo delle API (Lezione 63).

## Perché ti serve

Monitoraggio di temperature, consumi, livelli, stati di macchine: sempre più impianti hanno sensori connessi. Saperli realizzare in prototipo, e soprattutto saperli **mettere in rete in modo sicuro**, unisce le tue competenze di elettricista con quelle di sistemista e sviluppatore. I dispositivi IoT mal configurati, poi, sono un classico ingresso per gli attaccanti (Lezione 39): sapere come si fanno bene serve anche a chi li deve proteggere.

## Spiegazione da zero

L'ESP32 si programma con lo stesso Arduino IDE e quasi lo stesso codice di Arduino, dopo aver aggiunto il supporto per le schede Espressif. Le differenze che contano:

| | Arduino UNO | ESP32 (classico) |
| --- | --- | --- |
| Logica | 5 V | **3,3 V**: i piedini non tollerano 5 V |
| ADC | 10 bit (0–1023) | 12 bit (0–4095), meno lineare agli estremi |
| Rete | nessuna | Wi-Fi a 2,4 GHz e Bluetooth |
| Memoria | pochi KB di RAM | centinaia di KB di RAM |
| Particolarità | | alcuni piedini sono «di avvio» o solo ingresso |

Esistono molte varianti (ESP32-S3, ESP32-C3, ESP32-C6…) e molte schede di sviluppo di produttori diversi, con disposizioni dei piedini diverse: si lavora sempre con lo **schema dei piedini della propria scheda** davanti.

## Concetti fondamentali

### Preparare l'ambiente

Secondo la documentazione ufficiale di Espressif per Arduino-ESP32:

1. in Arduino IDE apri *File* → *Preferenze* e, nel campo degli URL aggiuntivi del gestore schede, aggiungi `https://espressif.github.io/arduino-esp32/package_esp32_index.json`;
2. nel *Gestore schede* cerca **esp32** di *Espressif Systems* e installalo;
3. scegli la scheda (per le schede di sviluppo più comuni, *ESP32 Dev Module*) e la porta.

Su alcuni PC serve il driver del convertitore USB-seriale montato sulla scheda (indicato dal produttore). Se il caricamento non parte, molte schede richiedono di tenere premuto il pulsante **BOOT** quando compare «Connecting…».

### I piedini da conoscere

- **3,3 V**: per collegare un modulo a 5 V serve un adattatore di livello o un partitore sul segnale verso l'ESP32;
- sull'ESP32 classico, i piedini **da 34 a 39** sono **solo ingressi** e senza pull-up interni;
- alcuni piedini (per esempio 0, 2, 12, 15) influenzano la modalità di **avvio**: collegarci componenti sbagliati può impedire alla scheda di partire;
- gli ingressi analogici del gruppo **ADC2** non sono utilizzabili quando il Wi-Fi è attivo: per i sensori analogici si usano quelli dell'ADC1 (per esempio i piedini 32–39).

Per i primi progetti, piedini «tranquilli» come 4, 18, 19, 21, 22, 23, 25, 26, 27, 32 e 33 evitano sorprese (su alcuni moduli, come i WROVER, i piedini 16 e 17 sono occupati dalla memoria aggiuntiva); controlla comunque lo schema della tua scheda.

### Il Wi-Fi

```cpp
#include <WiFi.h>

WiFi.mode(WIFI_STA);                  // stazione: si collega a una rete esistente
WiFi.begin(WIFI_NOME, WIFI_PASSWORD);
while (WiFi.status() != WL_CONNECTED) {
  delay(250);
}
Serial.println(WiFi.localIP());
```

Due attenzioni da progetto vero: il collegamento può **fallire** o **cadere** (router riavviato, segnale debole), quindi va gestito con un tempo massimo e un nuovo tentativo, senza bloccare il programma per sempre; e l'ESP32 classico lavora solo a **2,4 GHz** (Lezione 50), quindi non vede le reti solo a 5 GHz.

### Le credenziali fuori dal codice

Nome e password del Wi-Fi, indirizzo del server e chiavi non vanno scritti nello sketch che pubblichi. Si mettono in un file a parte, escluso dal repository:

```cpp
// segreti.h — NON va nel repository (aggiungilo al .gitignore)
#pragma once
const char* WIFI_NOME = "NomeDellaTuaRete";
const char* WIFI_PASSWORD = "PasswordDellaTuaRete";
const char* URL_SERVER = "http://192.168.1.20:5000/api/letture";
const char* CHIAVE_SENSORE = "una-chiave-lunga-e-casuale";
```

Nel repository metti invece `segreti.esempio.h` con valori finti, così chi usa il progetto sa cosa compilare. È la stessa regola della Lezione 47, e la scheda del P14 la indica tra gli errori da evitare.

### Inviare dati a un'API

Il dispositivo manda le letture con una richiesta **POST** in JSON (Lezioni 60 e 63), usando la libreria `HTTPClient` inclusa nel supporto ESP32. Il server le riceve, le valida e le conserva. Una **chiave** nell'intestazione (`X-Chiave`) fa sì che il server accetti dati solo dai tuoi sensori. In laboratorio, sulla rete di casa, si usa HTTP; un dispositivo vero userebbe HTTPS, una chiave diversa per ogni dispositivo e la possibilità di revocarla.

### Consumi

Un ESP32 con il Wi-Fi acceso assorbe molto più di un Arduino. Per un sensore a batteria si usa il **sonno profondo** (*deep sleep*): la scheda si sveglia, misura, invia, e torna a dormire per minuti, consumando pochissimo nel frattempo. Per un sensore alimentato dalla rete, basta non interrogare il sensore e la rete più del necessario.

## Esempi pratici

Il sensore del magazzino: ogni minuto legge il DHT22 e invia la lettura a un'API, ricollegandosi al Wi-Fi se serve.

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include "segreti.h"

const int PIN_DHT = 4;
const unsigned long INTERVALLO_MS = 60000;      // una lettura al minuto
const unsigned long TIMEOUT_WIFI_MS = 15000;

DHT dht(PIN_DHT, DHT22);
unsigned long ultimoInvio = 0;

bool collegaWiFi() {
  if (WiFi.status() == WL_CONNECTED) return true;
  Serial.print("Collegamento a ");
  Serial.println(WIFI_NOME);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NOME, WIFI_PASSWORD);
  unsigned long inizio = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - inizio < TIMEOUT_WIFI_MS) {
    delay(250);
  }
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Wi-Fi non disponibile, riprovo al prossimo giro");
    return false;
  }
  Serial.print("Collegato, indirizzo ");
  Serial.println(WiFi.localIP().toString());
  return true;
}

void inviaLettura(float t, float u) {
  String corpo = String("{\"sensore\":\"esp32-magazzino\",\"temperatura\":") + String(t, 1) +
                 ",\"umidita\":" + String(u, 0) + "}";
  HTTPClient http;
  http.begin(URL_SERVER);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Chiave", CHIAVE_SENSORE);
  int codice = http.POST(corpo);
  http.end();
  Serial.print("Inviato ");
  Serial.print(corpo.c_str());
  Serial.print(" -> codice ");
  Serial.println(codice);
}

void setup() {
  Serial.begin(115200);
  dht.begin();
  collegaWiFi();
}

void loop() {
  if (millis() - ultimoInvio < INTERVALLO_MS && ultimoInvio != 0) {
    return;
  }
  ultimoInvio = millis();

  float t = dht.readTemperature();
  float u = dht.readHumidity();
  if (isnan(t) || isnan(u)) {
    Serial.println("Errore di lettura del sensore");
    return;
  }
  if (collegaWiFi()) {
    inviaLettura(t, u);
  }
}
```

E il server che le riceve, un piccolo Flask (Lezioni 62–63) sul tuo PC, `ricevitore.py`:

```python
"""Riceve le letture dei sensori ESP32 e le mostra (laboratorio della Lezione 72)."""
import os
from datetime import datetime

from flask import Flask, jsonify, request

app = Flask(__name__)
CHIAVE = os.environ.get("CHIAVE_SENSORI", "")
LETTURE = []


@app.post("/api/letture")
def ricevi():
    if not CHIAVE or request.headers.get("X-Chiave") != CHIAVE:
        return jsonify({"errore": "chiave mancante o errata"}), 401
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict) or not isinstance(dati.get("temperatura"), (int, float)):
        return jsonify({"errore": "dati non validi"}), 400
    lettura = {
        "sensore": str(dati.get("sensore", "sconosciuto"))[:40],
        "temperatura": float(dati["temperatura"]),
        "umidita": dati.get("umidita"),
        "ricevuta_il": datetime.now().isoformat(timespec="seconds"),
    }
    LETTURE.append(lettura)
    del LETTURE[:-500]                      # tiene solo le ultime 500
    return jsonify(lettura), 201


@app.get("/api/letture")
def elenco():
    return jsonify(LETTURE[-50:])
```

Il server non si fida del dispositivo più di quanto si fiderebbe di un browser: controlla la chiave, il tipo dei dati e la lunghezza del nome. L'ora della lettura la mette il server, perché l'ESP32 non ha un orologio affidabile senza sincronizzazione.

## Nella vita reale

::: vitareale
Un'azienda installa venti sensori di temperatura economici nei magazzini, collegati al Wi-Fi aziendale, con l'interfaccia web di configurazione accessibile senza password e il firmware mai aggiornato. Un'analisi di sicurezza li trova con una scansione autorizzata (Lezione 54): da uno di questi si potrebbero leggere le credenziali del Wi-Fi aziendale. La correzione: i sensori passano in una **VLAN dedicata** ai dispositivi (Lezione 48), con il firewall che consente solo l'invio dei dati al server (Lezione 49), credenziali uniche per ogni dispositivo, interfaccia di configurazione disattivata e un responsabile degli aggiornamenti. Lo stesso approccio vale per il tuo P14.
:::

## Schema riassuntivo

- ESP32: logica a **3,3 V** (non tollera 5 V), ADC a 12 bit, Wi-Fi a 2,4 GHz, Bluetooth; molte varianti: usa lo schema della tua scheda.
- Ambiente: URL `https://espressif.github.io/arduino-esp32/package_esp32_index.json`, pacchetto esp32 di Espressif, *ESP32 Dev Module*; pulsante BOOT se il caricamento non parte.
- Piedini: 34–39 solo ingressi; alcuni piedini di avvio da evitare; ADC2 non disponibile con il Wi-Fi.
- Wi-Fi: `WiFi.mode(WIFI_STA)`, `WiFi.begin`, `WL_CONNECTED`; tempo massimo e nuovi tentativi.
- Credenziali in `segreti.h` escluso dal repository, con un file d'esempio.
- Invio con `HTTPClient`: POST in JSON, chiave nell'intestazione; il server valida tutto e mette l'ora.
- Produzione: HTTPS, chiave per dispositivo, VLAN dedicata, aggiornamenti. Batteria: deep sleep.

## Esercizi guidati

::: esercizio livelli | Il modulo a 5 V
Hai un modulo sensore che lavora a 5 V e manda il suo segnale digitale a 5 V. Puoi collegarlo direttamente a un ingresso dell'ESP32?
::: soluzione
No: i piedini dell'ESP32 lavorano a 3,3 V e non sono progettati per 5 V. Serve un adattatore di livello (un piccolo modulo bidirezionale) o, per un segnale in sola entrata verso l'ESP32, un partitore resistivo che porti 5 V a circa 3,3 V. In alternativa si cerca una versione del sensore che funzioni a 3,3 V.
::: fine

::: esercizio adc2 | L'ingresso analogico muto
Un potenziometro collegato al piedino 25 legge correttamente, finché non attivi il Wi-Fi: poi le letture falliscono. Perché?
::: soluzione
Sull'ESP32 classico il piedino 25 appartiene all'ADC2, che non è disponibile per le letture mentre il Wi-Fi è attivo. Si sposta il potenziometro su un piedino dell'ADC1, per esempio il 34 (solo ingresso, va benissimo per un segnale analogico).
::: fine

::: esercizio codici | Il codice di risposta
Sul monitor seriale l'ESP32 stampa «-> codice 401». Cosa significa e cosa controlli?
::: soluzione
Il server ha ricevuto la richiesta ma ha rifiutato la chiave (Lezione 63: 401, non autenticato). Si controlla che `CHIAVE_SENSORE` in `segreti.h` sia identica alla variabile `CHIAVE_SENSORI` con cui hai avviato il server, e che il server sia stato avviato **con** quella variabile (se è vuota, rifiuta tutto). Un codice negativo, invece, indica che la connessione non è nemmeno riuscita: indirizzo, porta o firewall.
::: fine

## Esercizi autonomi

::: esercizio pagina | Le letture nel cruscotto
Aggiungi al ricevitore una pagina che mostri le ultime letture in una tabella, aggiornata da sola ogni 30 secondi.
::: soluzione
Una pagina statica con uno script come quello della Lezione 60 che fa `fetch("/api/letture")` e riempie una tabella con `textContent`, più `setInterval(carica, 30000)` per ripetere il caricamento ogni 30 secondi. Per la lettura serve la stessa protezione dell'invio, se la pagina è raggiungibile da altri: per il laboratorio basta che il server sia in ascolto solo sulla rete di casa.
::: fine

::: esercizio riconnessione | Il router che si riavvia
Spiega cosa succede allo sketch degli esempi se il router di casa si riavvia per due minuti.
::: soluzione
Per uno o due giri, `collegaWiFi()` prova per 15 secondi, non riesce, stampa il messaggio e restituisce `false`: la lettura di quel minuto non viene inviata, ma il programma non si blocca. Quando il router torna, al giro successivo il collegamento riesce e gli invii riprendono. Per non perdere dati si potrebbero conservare le letture non inviate in memoria e mandarle tutte insieme alla riconnessione.
::: fine

## Laboratorio

Obiettivo: il sensore ESP32 che manda le letture al tuo PC, completando il progetto P14. Tempo: 110 minuti in due sessioni.

**Parte 1 — la scheda (25 minuti).**

1. Prepara l'ambiente come nei concetti fondamentali e carica l'esempio *Blink* (se la scheda non ha un LED integrato, collegane uno con resistenza al piedino 2 o a un altro indicato nello schema della scheda).
2. Carica l'esempio *WiFiScan* (in *File* → *Esempi* → *WiFi*): vedi le reti intorno con il loro segnale in dBm (Lezione 50)?

**Parte 2 — il server sul PC (25 minuti).**

3. Nella VM Ubuntu Desktop o sul PC, crea un ambiente virtuale con Flask e il file `ricevitore.py`. Genera una chiave con `secrets.token_hex(16)`.
4. Avvia il server in ascolto sulla rete: `CHIAVE_SENSORI=la-tua-chiave flask --app ricevitore run --host 0.0.0.0` (su Windows, imposta prima la variabile con `$env:CHIAVE_SENSORI="la-tua-chiave"` in PowerShell). Se il server è sul PC Windows, consenti la porta 5000 solo per il profilo **Privato** con `New-NetFirewallRule` (Lezione 49). Se usi la VM, ricorda che con la rete NAT l'ESP32 non la raggiunge senza un inoltro di porta: sul PC è più semplice.
5. Prova il server con curl dal PC, con e senza chiave.

**Parte 3 — il sensore in rete (45 minuti).**

6. Collega il DHT22 all'ESP32 (alimentazione a 3,3 V, dati sul piedino 4).
7. Crea `segreti.h` con i tuoi dati (l'indirizzo è quello del PC sulla rete di casa, da `ipconfig`) e `segreti.esempio.h` con valori finti; aggiungi `segreti.h` al `.gitignore`.
8. Per le prove, imposta `INTERVALLO_MS` a 10000. Carica lo sketch e controlla monitor seriale e `GET /api/letture`.
9. Spegni e riaccendi il router o il Wi-Fi del PC: lo sketch si comporta come previsto dall'esercizio autonomo?

**Parte 4 — chiusura del P14 (15 minuti).** Aggiorna il README: schema, collegamenti, scelte di sicurezza (chiave, segreti fuori dal repository, cosa faresti in produzione), foto, risultati delle prove. Verifica con `git status` che `segreti.h` non sia tra i file da salvare.

::: esercizio lab-esp | Le domande del laboratorio
Rispondi: che codice di risposta hai visto al punto 5 senza chiave? Perché l'ora della lettura la mette il server e non l'ESP32?
::: soluzione
Senza chiave, **401** con `{"errore": "chiave mancante o errata"}`; con la chiave e dati validi, **201** con la lettura salvata. L'ESP32 non ha un orologio che conservi l'ora reale: all'accensione conosce solo i millisecondi da quando è partito. Potrebbe sincronizzarsi con un server NTP, ma il modo più semplice e affidabile per il laboratorio è che sia il server, con l'orologio sincronizzato (Lezione 56), a mettere la data. Così tutte le letture di tutti i sensori sono confrontabili.
::: fine

## Verifica finale

::: quiz l72

## Collegamenti

- Argomento: [ESP32](#/topic/H05). Progetto: [P14 · Sensore intelligente con Arduino o ESP32](#/project/P14).
- Prima: [Wi-Fi](#/lesson/l50), [Flask](#/lesson/l62), [API REST](#/lesson/l63), [sensori e attuatori](#/lesson/l71).
- Dopo: [GPU, raffreddamento e compatibilità](#/lesson/l73).
