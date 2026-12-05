---
id: l59
order: 59
title: JavaScript: rendere viva una pagina
category: D
topics: D18
level: 1
minutes: 240
objectives: Usare variabili, tipi, funzioni e strutture dati di JavaScript | Riconoscere le trappole dei confronti e delle conversioni | Lavorare con array e oggetti usando map, filter e find | Selezionare e modificare elementi della pagina dal DOM | Reagire agli eventi dell'utente | Usare la console del browser per provare e diagnosticare
---

Comincia il modulo di **sviluppo web** della Fase 4. Nella Lezione 45 hai scritto pagine con HTML e CSS: contenuto e aspetto. Oggi aggiungi il terzo linguaggio, **JavaScript**, quello che fa reagire la pagina: un pulsante che aggiunge una riga, un filtro che nasconde elementi, un messaggio d'errore che compare se un campo è vuoto. Conosci già Python: molti concetti sono identici, cambia la scrittura.

## Perché ti serve

JavaScript è l'unico linguaggio che tutti i browser eseguono: ogni applicazione web lo usa. Anche se sceglierai un'altra strada, ti servirà leggerlo per capire perché un portale non funziona, cosa fa uno script sospetto in un allegato o una pagina di phishing (Lezione 20), o per scrivere un piccolo strumento interno. E il modulo di sviluppo web della Fase 4 si costruisce su questa lezione.

## Spiegazione da zero

Il codice JavaScript sta in un file `.js` collegato alla pagina, di solito in fondo al `<body>`:

```html
<script src="ticket.js"></script>
```

Il browser lo esegue quando lo incontra. Il modo più rapido per provare è la **console** degli strumenti per sviluppatori: F12 → scheda *Console*. Scrivi `2 + 3` e premi Invio; scrivi `alert("ciao")` e vedi una finestra. Ogni errore del tuo codice compare lì, in rosso, con il file e la riga.

Confronto rapido con Python:

| Python | JavaScript |
| --- | --- |
| `nome = "Seba"` | `const nome = "Seba";` |
| `print(x)` | `console.log(x);` |
| `if x > 3:` con rientro | `if (x > 3) { … }` con graffe |
| `def somma(a, b):` | `function somma(a, b) { … }` |
| `True`, `False`, `None` | `true`, `false`, `null` (e `undefined`) |
| lista `[1, 2]` | array `[1, 2]` |
| dizionario `{"id": 1}` | oggetto `{ id: 1 }` |
| `f"Totale: {x}"` | `` `Totale: ${x}` `` (con gli apici inversi) |

In JavaScript i blocchi si delimitano con le **graffe**, non con il rientro (che però si usa lo stesso, per leggibilità), e le istruzioni finiscono con il punto e virgola.

## Concetti fondamentali

### Variabili e tipi

```javascript
const iva = 0.22;      // non cambierà: const
let totale = 0;        // cambierà: let
totale = totale + 100 * (1 + iva);
```

Regola semplice: usa `const` di serie, `let` solo se il valore deve cambiare. Il vecchio `var` lo troverai nel codice datato: evitalo. In cima al file, `"use strict";` attiva una modalità più rigorosa che trasforma alcuni errori silenziosi in errori visibili.

Le trappole da conoscere:

| Espressione | Risultato | Perché |
| --- | --- | --- |
| `"5" + 1` | `"51"` | con una stringa, `+` unisce testo |
| `"5" - 1` | `4` | `-` converte in numero |
| `5 == "5"` | `true` | `==` converte prima di confrontare |
| `5 === "5"` | `false` | `===` confronta anche il tipo |
| `0.1 + 0.2` | `0.30000000000000004` | i decimali in virgola mobile, come in Python |
| `Number("12a")` | `NaN` | «non un numero» |

Usa **sempre `===` e `!==`**. I valori letti dai moduli sono sempre **stringhe**: per fare calcoli, convertili con `Number(...)` e controlla il risultato.

### Funzioni

```javascript
function somma(a, b) {
  return a + b;
}
const sommaBreve = (a, b) => a + b;   // funzione «freccia»
console.log(`Totale: ${somma(2, 3)} €`);
```

Le **funzioni freccia** sono una forma compatta, usatissima quando si passa una funzione a un'altra (per esempio agli eventi o a `map`).

### Array e oggetti

```javascript
const ticket = [
  { id: 1, titolo: "Stampante ferma", priorita: "media", chiuso: false },
  { id: 2, titolo: "Account per Laura", priorita: "alta", chiuso: false },
];
ticket.push({ id: 3, titolo: "Mouse rotto", priorita: "bassa", chiuso: false });
console.log(ticket.length, ticket[0].titolo);
```

I tre metodi che userai di più, tutti con una funzione freccia:

| Metodo | Cosa restituisce | Esempio |
| --- | --- | --- |
| `map` | un nuovo array con ogni elemento trasformato | `ticket.map((t) => t.titolo)` |
| `filter` | un nuovo array con gli elementi che rispettano la condizione | `ticket.filter((t) => t.priorita === "alta")` |
| `find` | il **primo** elemento che rispetta la condizione (o `undefined`) | `ticket.find((t) => t.id === 2)` |

Il ciclo più leggibile per scorrere un array è `for (const t of ticket) { … }`.

### Il DOM: la pagina come oggetti

Il browser trasforma l'HTML in un albero di oggetti, il **DOM** (*Document Object Model*), che JavaScript può leggere e modificare:

```javascript
const titolo = document.querySelector("h1");           // il primo h1
const voci = document.querySelectorAll("#elenco li");  // tutti i li dentro #elenco
titolo.textContent = "Ticket di oggi";
const nuova = document.createElement("li");
nuova.textContent = "Mouse rotto";
document.querySelector("#elenco").append(nuova);
```

`querySelector` usa gli stessi selettori del CSS (Lezione 45).

::: attenzione textContent, non innerHTML, per i dati
`elemento.textContent = testo` inserisce **testo**. `elemento.innerHTML = testo` lo interpreta come **HTML**: se il testo arriva da un utente e contiene `<img src=x onerror=…>`, il browser esegue il codice. È un *cross-site scripting* (XSS), una forma di iniezione (Lezione 58). Per i dati, sempre `textContent`; `innerHTML` solo con HTML scritto da te, o per svuotare un elemento (`innerHTML = ""`).
:::

### Gli eventi

```javascript
const pulsante = document.querySelector("#saluta");
pulsante.addEventListener("click", () => {
  console.log("Cliccato!");
});
```

Gli eventi più comuni: `click`, `input` (ogni volta che il testo di un campo cambia), `change` (una casella o un menu cambia valore), `submit` (invio di un modulo). Nel `submit` si chiama quasi sempre `evento.preventDefault()`, che impedisce al browser di ricaricare la pagina e lascia fare tutto a JavaScript.

## Esempi pratici

La pagina «Ticket del giorno»: un modulo per aggiungere ticket, un elenco con un pulsante per chiudere e riaprire, un filtro e un contatore. Il file `index.html`:

```html
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Ticket del giorno</title>
</head>
<body>
  <h1>Ticket del giorno</h1>
  <form id="modulo">
    <label for="titolo">Titolo</label>
    <input id="titolo" required>
    <label for="priorita">Priorità</label>
    <select id="priorita">
      <option>bassa</option><option selected>media</option><option>alta</option>
    </select>
    <button>Aggiungi</button>
  </form>
  <p id="errore" role="alert"></p>
  <p>
    <label><input type="checkbox" id="solo-alta"> Solo priorità alta</label>
  </p>
  <p id="conteggio"></p>
  <ul id="elenco"></ul>
  <script src="ticket.js"></script>
</body>
</html>
```

Il file `ticket.js`:

```javascript
"use strict";

const ticket = [
  { id: 1, titolo: "Stampante ferma", priorita: "media", chiuso: false },
  { id: 2, titolo: "Account per Laura", priorita: "alta", chiuso: false },
];

const modulo = document.querySelector("#modulo");
const campoTitolo = document.querySelector("#titolo");
const campoPriorita = document.querySelector("#priorita");
const soloAlta = document.querySelector("#solo-alta");
const elenco = document.querySelector("#elenco");
const conteggio = document.querySelector("#conteggio");
const errore = document.querySelector("#errore");

function ticketDaMostrare() {
  return soloAlta.checked ? ticket.filter((t) => t.priorita === "alta") : ticket;
}

function disegna() {
  elenco.innerHTML = "";
  for (const t of ticketDaMostrare()) {
    const voce = document.createElement("li");
    voce.textContent = `#${t.id} ${t.titolo} (${t.priorita})`;
    if (t.chiuso) {
      voce.style.textDecoration = "line-through";
    }
    const pulsante = document.createElement("button");
    pulsante.textContent = t.chiuso ? "Riapri" : "Chiudi";
    pulsante.addEventListener("click", () => {
      t.chiuso = !t.chiuso;
      disegna();
    });
    voce.append(" ", pulsante);
    elenco.append(voce);
  }
  const aperti = ticket.filter((t) => !t.chiuso).length;
  conteggio.textContent = `Ticket aperti: ${aperti} su ${ticket.length}`;
}

modulo.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const titolo = campoTitolo.value.trim();
  if (titolo === "") {
    errore.textContent = "Scrivi un titolo.";
    return;
  }
  errore.textContent = "";
  const nuovoId = Math.max(0, ...ticket.map((t) => t.id)) + 1;
  ticket.push({ id: nuovoId, titolo, priorita: campoPriorita.value, chiuso: false });
  modulo.reset();
  disegna();
});

soloAlta.addEventListener("change", disegna);

disegna();
```

L'idea centrale è uno schema che ritroverai in quasi tutte le applicazioni: i **dati** stanno in una struttura (l'array `ticket`), una funzione **disegna** la pagina a partire dai dati, e ogni evento **modifica i dati e ridisegna**. `condizione ? a : b` è l'«if in una riga»; `...ticket.map(…)` (*spread*) passa gli elementi dell'array come argomenti separati a `Math.max`; `{ id: nuovoId, titolo, … }` è un'abbreviazione di `titolo: titolo`.

## Nella vita reale

::: vitareale
In un ufficio, il modulo web per le richieste di ferie «non invia» solo per alcune persone. Il tecnico apre F12 sul PC di una di loro: in console c'è un errore rosso, `Cannot read properties of null`, alla riga 48 dello script. Lo script cerca un campo con un certo id, che il modulo mostra solo agli utenti di un reparto: per gli altri l'elemento non esiste, `querySelector` restituisce `null` e lo script si blocca prima dell'invio. Il tecnico allega al ticket per gli sviluppatori la schermata della console e i passi per riprodurre il problema. La correzione è di una riga: controllare che l'elemento esista prima di usarlo.
:::

## Schema riassuntivo

- `<script src="file.js">` in fondo al body; console del browser (F12) per provare e leggere gli errori.
- `const` di serie, `let` se il valore cambia, niente `var`; `"use strict";`.
- Sempre `===` e `!==`; i valori dei moduli sono stringhe: `Number(...)`.
- Funzioni classiche e freccia; template string con `` ` `` e `${}`.
- Array e oggetti; `map`, `filter`, `find`; `for (const x of array)`.
- DOM: `querySelector`, `querySelectorAll`, `createElement`, `append`, `textContent`.
- Dati degli utenti con `textContent`, mai con `innerHTML` (XSS).
- Eventi: `addEventListener` con `click`, `input`, `change`, `submit` (+ `preventDefault`).
- Schema: dati → funzione che disegna → eventi che cambiano i dati e ridisegnano.

## Esercizi guidati

::: esercizio confronti | Cosa stampa?
`console.log("10" + 5, "10" - 5, "10" == 10, "10" === 10)`.
::: soluzione
`105 5 true false`. Con `+` e una stringa si unisce testo; `-` converte in numero; `==` converte prima di confrontare, `===` no. Per questo si usa sempre `===`.
::: fine

::: esercizio metodi | map, filter, find
Con l'array `ticket` degli esempi, scrivi le espressioni per: (a) l'elenco dei soli titoli; (b) i ticket non chiusi; (c) il ticket con id 2.
::: soluzione
(a) `ticket.map((t) => t.titolo)`; (b) `ticket.filter((t) => !t.chiuso)`; (c) `ticket.find((t) => t.id === 2)`.
::: fine

::: esercizio xss | Perché textContent?
Un collega scrive `voce.innerHTML = t.titolo`. Un utente inserisce come titolo `<img src=x onerror="alert(1)">`. Cosa succede, e cosa cambia con `textContent`?
::: soluzione
Con `innerHTML` il browser crea davvero l'immagine e, non riuscendo a caricarla, esegue il codice di `onerror`: è un XSS. Con `textContent` lo stesso testo appare letteralmente come caratteri sulla pagina, senza essere interpretato. Nel laboratorio verificherai che la tua pagina mostra il testo invece di eseguirlo.
::: fine

## Esercizi autonomi

::: esercizio contatore | Il contatore per priorità
Aggiungi alla pagina una riga che mostri quanti ticket aperti ci sono per ogni priorità, per esempio «alta: 1 · media: 1 · bassa: 0».
::: suggerimento
Per ogni priorità di un array `["alta", "media", "bassa"]` usa `filter` con due condizioni e `.length`; unisci i pezzi con `map` e `join(" · ")`.
::: soluzione
```javascript
function riepilogo() {
  return ["alta", "media", "bassa"]
    .map((p) => `${p}: ${ticket.filter((t) => t.priorita === p && !t.chiuso).length}`)
    .join(" · ");
}
```
Poi in `disegna()` assegna il risultato al `textContent` di un nuovo paragrafo `#riepilogo`.
::: fine

::: esercizio cerca | La ricerca
Aggiungi un campo di ricerca che, mentre scrivi, mostra solo i ticket il cui titolo contiene il testo (senza distinguere maiuscole e minuscole).
::: soluzione
Un `<input id="cerca">` nell'HTML, e la funzione riscritta con un secondo filtro:
```javascript
function ticketDaMostrare() {
  const risultato = soloAlta.checked ? ticket.filter((t) => t.priorita === "alta") : ticket;
  const testo = document.querySelector("#cerca").value.trim().toLowerCase();
  return risultato.filter((t) => t.titolo.toLowerCase().includes(testo));
}
```
Poi collega l'evento: `document.querySelector("#cerca").addEventListener("input", disegna);`. L'evento `input` scatta a ogni carattere, per questo l'elenco si aggiorna mentre scrivi.
::: fine

## Laboratorio

Obiettivo: la pagina «Ticket del giorno» funzionante, estesa e controllata con gli strumenti per sviluppatori. Tempo: 180 minuti in due o tre sessioni. Ti basta un editor (VS Code) e il browser.

**Parte 1 — la console (30 minuti).** Apri una pagina qualsiasi, F12 → *Console*, e prova: le espressioni della tabella delle trappole; un array di tre numeri con `map`, `filter` e `find`; `document.title = "Ciao"` (guarda la scheda del browser); `document.querySelector("h1").textContent`.

**Parte 2 — la pagina (60 minuti).**

1. In una cartella `ticket-del-giorno` crea `index.html` e `ticket.js` degli esempi pratici e apri `index.html` nel browser.
2. Aggiungi tre ticket, chiudine uno, attiva il filtro. Il contatore è giusto?
3. Aggiungi un ticket con titolo `<b>prova</b>`: compare il testo con i simboli, non una scritta in grassetto. Ora, per prova, cambia `textContent` in `innerHTML` nella riga della voce, ricarica e aggiungi lo stesso titolo: cosa cambia? Rimetti `textContent`.
4. Aggiungi un file `stile.css` con le regole della Lezione 45, per rendere la pagina leggibile.

**Parte 3 — le estensioni (60 minuti).** Realizza i due esercizi autonomi: riepilogo per priorità e ricerca.

**Parte 4 — rompi e diagnostica (30 minuti).**

5. Scrivi male l'id di un elemento in `ticket.js` (per esempio `#elencoo`), ricarica e leggi l'errore in console: quale riga indica? Correggi.
6. Metti un punto di interruzione: scheda *Sorgenti* (*Sources*), apri `ticket.js`, clicca sul numero di riga dentro `disegna`, poi aggiungi un ticket. L'esecuzione si ferma: passa il mouse sulle variabili per vederne il valore, poi riprendi con il pulsante ▶.

Metti la cartella in un repository Git: sarà il punto di partenza del progetto P13.

::: esercizio lab-js | Le domande del laboratorio
Rispondi: cosa è successo al punto 3 con `innerHTML`? Quale errore hai visto al punto 5, e perché proprio quello?
::: soluzione
Con `innerHTML` il titolo è stato interpretato come HTML e mostrato in grassetto: con un titolo malevolo sarebbe stato eseguito del codice. Al punto 5 la console mostra un errore del tipo `Cannot read properties of null`: `querySelector("#elencoo")` non trova nulla e restituisce `null`, e il primo tentativo di usarlo (per esempio `elenco.innerHTML`) fallisce. È lo stesso errore della «Vita reale».
::: fine

## Verifica finale

::: quiz l59

## Collegamenti

- Argomento: [JavaScript](#/topic/D18). Progetto: [P13 · Applicazione web con database](#/project/P13).
- Prima: [Python: basi](#/lesson/l07), [funzioni](#/lesson/l26), [HTML e CSS](#/lesson/l45), [OWASP Top 10](#/lesson/l58).
- Dopo: [come funziona un'applicazione web](#/lesson/l60).
