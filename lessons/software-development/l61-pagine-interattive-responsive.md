---
id: l61
order: 61
title: Pagine interattive e responsive: il cruscotto dei ticket
category: E
topics: E03, E18
level: 2
minutes: 240
objectives: Costruire una pagina che carica dati e li mostra in schede | Aggiungere ricerca, filtri e ordinamento senza ricaricare | Progettare il layout partendo dal telefono | Usare CSS Grid e media query per adattare il layout | Rendere la pagina utilizzabile anche da tastiera e lettori di schermo | Provare la pagina su più dimensioni di schermo
---

Hai i tre ingredienti: HTML e CSS (Lezione 45), JavaScript (Lezione 59), dati in JSON caricati con `fetch` (Lezione 60). Oggi li unisci in una pagina completa, il **cruscotto dei ticket**: carica i dati, li mostra in schede colorate per priorità, permette di cercare, filtrare e ordinare, e si adatta allo schermo, dal telefono al monitor dell'ufficio.

## Perché ti serve

Oggi più della metà delle pagine si apre dal telefono, e un tecnico in giro per l'azienda consulta i ticket proprio da lì. Una pagina che funziona solo sul monitor largo dello sviluppatore è una pagina che non funziona. Questa lezione è anche il frontend del progetto P13: la stessa pagina leggerà i dati dall'API Flask della Lezione 63.

## Spiegazione da zero

Progettare per schermi diversi si chiama **design responsive**. Il metodo moderno è il **mobile first**:

1. si scrive prima lo stile per lo schermo **più piccolo**: una colonna, elementi grandi da toccare, niente in orizzontale che costringa a scorrere di lato;
2. poi, con le **media query**, si aggiungono regole per gli schermi più larghi: più colonne, comandi affiancati.

Partire dal telefono costringe a scegliere cosa conta davvero; partire dal monitor porta a pagine affollate che sul telefono diventano illeggibili.

Per l'interattività si usa lo schema della Lezione 59: i **dati** in una variabile, una funzione che **disegna**, gli **eventi** che ridisegnano. In più, i filtri non modificano i dati: producono ogni volta una **vista** dei dati.

## Concetti fondamentali

### CSS Grid

Flexbox (Lezione 45) dispone gli elementi su una riga o una colonna; **Grid** li dispone su una griglia di righe **e** colonne:

```css
.schede { display: grid; grid-template-columns: 1fr; gap: 1rem; }

@media (min-width: 40rem) {
  .schede { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 64rem) {
  .schede { grid-template-columns: repeat(3, 1fr); }
}
```

`1fr` è «una parte dello spazio libero»: `repeat(3, 1fr)` divide la larghezza in tre colonne uguali. `min-width: 40rem` significa «da 40rem in su» (circa 640 pixel con il testo standard): è il modo mobile first di scrivere le media query. In alternativa, senza media query: `grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr))` mette automaticamente quante colonne da almeno 16rem ci stanno.

### Regole d'oro per il telefono

- il meta `viewport` nel `<head>` (Lezione 45): senza, il telefono finge di essere un monitor e rimpicciolisce tutto;
- elementi da toccare di almeno **44 pixel** circa di altezza (`min-height: 2.75rem`);
- testo di base non più piccolo di 16 pixel;
- niente larghezze fisse in pixel per i contenitori: `max-width` e unità relative;
- tabelle larghe in un contenitore con `overflow-x: auto`, o trasformate in schede.

### Accessibilità di base

Una pagina accessibile funziona per tutti: chi usa solo la tastiera, chi usa un lettore di schermo, chi ha la vista stanca.

| Regola | Come |
| --- | --- |
| ogni campo ha un'etichetta | `<label>` che contiene il campo o con `for` |
| si usa tutto con la tastiera | elementi veri (`button`, `select`, `input`), non `div` cliccabili |
| si vede dove si trova il cursore della tastiera | `:focus-visible { outline: … }` |
| i cambiamenti vengono annunciati | `aria-live="polite"` sul messaggio di stato |
| il colore non è l'unica informazione | la priorità è scritta, non solo colorata |
| contrasto sufficiente | testo scuro su chiaro; si verifica con gli strumenti del browser |

### Filtrare, ordinare, disegnare

Tre funzioni piccole, ognuna con un compito:

- `filtra(ticket)` restituisce i ticket che rispettano ricerca e stato;
- `ordina(ticket)` restituisce una **copia** ordinata (`[...ticket]`), senza toccare l'originale;
- `disegna()` combina le due e aggiorna la pagina.

L'ordinamento in JavaScript usa una funzione di confronto: `copia.sort((a, b) => a.id - b.id)` mette prima il numero minore. Per ordinare per priorità si traduce la priorità in un numero con un oggetto `PESO`.

## Esempi pratici

L'`index.html` del cruscotto:

```html
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cruscotto ticket</title>
  <link rel="stylesheet" href="stile.css">
</head>
<body>
  <header><h1>Cruscotto ticket</h1></header>
  <main>
    <section class="comandi" aria-label="Filtri">
      <label>Cerca <input type="search" id="cerca" placeholder="titolo o tag"></label>
      <label>Stato
        <select id="filtro-stato">
          <option value="">tutti</option>
          <option>aperto</option><option>in corso</option><option>chiuso</option>
        </select>
      </label>
      <label>Ordina
        <select id="ordine">
          <option value="priorita">per priorità</option>
          <option value="id">per numero</option>
        </select>
      </label>
    </section>
    <p id="stato" aria-live="polite">Caricamento…</p>
    <div id="schede" class="schede"></div>
  </main>
  <script src="cruscotto.js"></script>
</body>
</html>
```

Il file `cruscotto.js`:

```javascript
"use strict";

const PESO = { alta: 0, media: 1, bassa: 2 };
let tutti = [];

const campoCerca = document.querySelector("#cerca");
const campoStato = document.querySelector("#filtro-stato");
const campoOrdine = document.querySelector("#ordine");
const contenitore = document.querySelector("#schede");
const stato = document.querySelector("#stato");

function filtra(ticket) {
  const testo = campoCerca.value.trim().toLowerCase();
  const statoScelto = campoStato.value;
  return ticket.filter((t) => {
    const inTesto = [t.titolo, ...t.tag].some((s) => s.toLowerCase().includes(testo));
    const inStato = statoScelto === "" || t.stato === statoScelto;
    return inTesto && inStato;
  });
}

function ordina(ticket) {
  const copia = [...ticket];
  if (campoOrdine.value === "priorita") {
    copia.sort((a, b) => PESO[a.priorita] - PESO[b.priorita] || a.id - b.id);
  } else {
    copia.sort((a, b) => a.id - b.id);
  }
  return copia;
}

function creaScheda(t) {
  const scheda = document.createElement("article");
  scheda.className = `scheda priorita-${t.priorita}`;
  const titolo = document.createElement("h2");
  titolo.textContent = `#${t.id} ${t.titolo}`;
  const dettagli = document.createElement("p");
  dettagli.textContent = `${t.stato} · priorità ${t.priorita}`;
  scheda.append(titolo, dettagli);
  if (t.tag.length > 0) {
    const tag = document.createElement("p");
    tag.className = "tag";
    tag.textContent = t.tag.join(", ");
    scheda.append(tag);
  }
  return scheda;
}

function disegna() {
  const visibili = ordina(filtra(tutti));
  contenitore.replaceChildren(...visibili.map(creaScheda));
  stato.textContent = `${visibili.length} ticket mostrati su ${tutti.length}.`;
}

async function avvia() {
  try {
    const risposta = await fetch("ticket.json");
    if (!risposta.ok) {
      throw new Error(`errore HTTP ${risposta.status}`);
    }
    tutti = await risposta.json();
    disegna();
  } catch (errore) {
    stato.textContent = `Impossibile caricare i dati: ${errore.message}`;
  }
}

campoCerca.addEventListener("input", disegna);
campoStato.addEventListener("change", disegna);
campoOrdine.addEventListener("change", disegna);
avvia();
```

E `stile.css`, scritto mobile first:

```css
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; color: #1f2933; line-height: 1.5; }
header { background: #0b5394; color: white; padding: 0.75rem 1rem; }
header h1 { margin: 0; font-size: 1.3rem; }
main { padding: 1rem; max-width: 70rem; margin: 0 auto; }

/* Telefono prima di tutto: una colonna */
.comandi { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem; }
.comandi label { display: flex; flex-direction: column; font-weight: 600; }
input, select { font: inherit; padding: 0.5rem; min-height: 2.75rem; }
.schede { display: grid; grid-template-columns: 1fr; gap: 1rem; }
.scheda { border: 1px solid #d0d7de; border-left: 0.4rem solid #8c959f; border-radius: 0.5rem; padding: 0.75rem; }
.scheda h2 { font-size: 1.05rem; margin: 0 0 0.3rem; }
.scheda p { margin: 0.2rem 0; }
.tag { color: #57606a; font-size: 0.9rem; }
.priorita-alta { border-left-color: #b42318; }
.priorita-media { border-left-color: #b45309; }
.priorita-bassa { border-left-color: #1e7b34; }
:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }

/* Schermi più larghi: comandi in riga, più colonne di schede */
@media (min-width: 40rem) {
  .comandi { flex-direction: row; flex-wrap: wrap; align-items: flex-end; }
  .schede { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 64rem) {
  .schede { grid-template-columns: repeat(3, 1fr); }
}
```

Due novità di JavaScript: `[t.titolo, ...t.tag].some(…)` è vero se **almeno uno** tra titolo e tag contiene il testo; `replaceChildren(...)` sostituisce in un colpo tutto il contenuto del contenitore.

## Nella vita reale

::: vitareale
Un'azienda di installazioni fornisce ai tecnici un portale per chiudere gli interventi dal cantiere. Funziona benissimo sui PC dell'ufficio, ma dal telefono i pulsanti sono minuscoli, la tabella degli interventi esce dallo schermo e il campo delle note è coperto dalla tastiera. I tecnici rimandano tutto alla sera, in ufficio, e le chiusure arrivano con un giorno di ritardo. La revisione parte dal telefono: una colonna, schede invece della tabella, pulsanti grandi, campi con il tipo giusto (`type="tel"` per i numeri di telefono apre il tastierino). In due settimane le chiusure tornano in giornata.
:::

## Schema riassuntivo

- Mobile first: stile per il telefono, poi `@media (min-width: …)` per gli schermi larghi.
- Grid: `display: grid`, `grid-template-columns: repeat(n, 1fr)`, `gap`; oppure `repeat(auto-fill, minmax(16rem, 1fr))`.
- Telefono: meta viewport, elementi da toccare alti circa 44 px, testo da 16 px, niente larghezze fisse.
- Accessibilità: etichette, elementi veri usabili da tastiera, `:focus-visible`, `aria-live`, colore mai unica informazione, contrasto.
- JavaScript: dati in una variabile; `filtra`, `ordina` (su una copia), `disegna`; eventi `input` e `change`.
- `sort((a, b) => …)`, `some`, `replaceChildren`.

## Esercizi guidati

::: esercizio mq | Leggi le media query
Con le regole del cruscotto, quante colonne di schede vedi su: un telefono largo 390 pixel, un tablet da 800, un monitor da 1400?
::: soluzione
40rem sono circa 640 pixel e 64rem circa 1024 (con il testo standard da 16 pixel). Telefono da 390: **1** colonna. Tablet da 800: **2**. Monitor da 1400: **3**.
::: fine

::: esercizio ordine | Come ordina?
Cosa fa `copia.sort((a, b) => PESO[a.priorita] - PESO[b.priorita] || a.id - b.id)` con due ticket di priorità alta, id 7 e 3?
::: soluzione
Hanno lo stesso peso (0): la differenza è 0, che in JavaScript vale come «falso», quindi si passa alla seconda parte dopo `||`, `a.id - b.id`, e il ticket 3 viene prima del 7. I ticket sono ordinati per priorità e, a parità, per numero.
::: fine

::: esercizio accessibile | Il div cliccabile
Un collega crea il pulsante «Chiudi ticket» con `<div class="pulsante" onclick="chiudi()">`. Funziona con il mouse. Cosa non va?
::: soluzione
Un `div` non riceve il focus della tastiera, non si attiva con Invio o spazio e il lettore di schermo non lo annuncia come pulsante. Si usa `<button type="button">`, che ha tutto questo già incluso, e si cambia il suo aspetto con il CSS.
::: fine

## Esercizi autonomi

::: esercizio contatori | I contatori in alto
Aggiungi sopra le schede tre riquadri con il numero di ticket aperti, in corso e chiusi, calcolati da `tutti`. Su telefono vanno in colonna, da 40rem in su affiancati.
::: soluzione
Un `<div id="contatori" class="contatori">` nell'HTML, e in `disegna()`:
```javascript
const stati = ["aperto", "in corso", "chiuso"];
document.querySelector("#contatori").replaceChildren(...stati.map((s) => {
  const riquadro = document.createElement("p");
  riquadro.textContent = `${s}: ${tutti.filter((t) => t.stato === s).length}`;
  return riquadro;
}));
```
Nel CSS: `.contatori { display: grid; gap: 0.5rem; }` e, nella media query da 40rem, `.contatori { grid-template-columns: repeat(3, 1fr); }`.
::: fine

::: esercizio vuoto | Nessun risultato
Se la ricerca non trova nulla, il contenitore resta vuoto. Mostra invece un messaggio «Nessun ticket corrisponde ai filtri», e fai in modo che il messaggio di stato venga annunciato.
::: soluzione
In `disegna()`, dopo il filtro: se `visibili.length === 0`, metti nel contenitore un paragrafo con quel testo (con `textContent`). Il paragrafo `#stato` ha già `aria-live="polite"`: aggiornando il suo testo («0 ticket mostrati su 3»), il lettore di schermo lo annuncia senza interrompere l'utente.
::: fine

## Laboratorio

Obiettivo: il cruscotto completo, provato su tre dimensioni di schermo e con la sola tastiera. Tempo: 180 minuti in due o tre sessioni.

**Parte 1 — la base (50 minuti).**

1. In una cartella `cruscotto` copia il `ticket.json` della Lezione 60 e aggiungi almeno sei ticket, con priorità, stati e tag diversi (inventati).
2. Crea `index.html`, `cruscotto.js` e `stile.css` degli esempi pratici. Servi la cartella con `python3 -m http.server 8000` e apri `http://localhost:8000`.
3. Prova ricerca, filtro e ordinamento.

**Parte 2 — responsive (40 minuti).**

4. F12 → icona del telefono (*modalità dispositivo*): prova un telefono, un tablet e la vista normale. Le colonne cambiano come previsto?
5. Commenta per un momento il meta `viewport` e ricarica in modalità telefono: cosa succede? Ripristinalo.
6. Sostituisci le due media query delle schede con la versione `repeat(auto-fill, minmax(16rem, 1fr))` e confronta il comportamento. Tieni quella che preferisci, spiegando perché in un commento.

**Parte 3 — tastiera e accessibilità (40 minuti).**

7. Usa la pagina **solo con la tastiera**: Tab, Maiuscolo+Tab, frecce nei menu. Vedi sempre dove sei?
8. F12 → *Lighthouse* (in Chrome ed Edge): esegui un'analisi della categoria *Accessibilità* e correggi almeno un problema segnalato.

**Parte 4 — estensioni (50 minuti).** Realizza i due esercizi autonomi. Metti il cruscotto nel repository del progetto P13: nella Lezione 63 leggerà i dati dall'API invece che dal file.

::: esercizio lab-resp | Le domande del laboratorio
Rispondi: cosa è successo al punto 5 senza il meta viewport? Quale problema ti ha segnalato Lighthouse al punto 8?
::: soluzione
Senza il meta viewport il telefono impagina come se lo schermo fosse largo circa 980 pixel e poi rimpicciolisce tutto: le media query vedono uno schermo «largo», compaiono più colonne e il testo diventa minuscolo. Al punto 8 i problemi tipici sono contrasto insufficiente di qualche colore, campi senza etichetta o una lingua della pagina mancante: ognuno ha nel rapporto la spiegazione e l'elemento coinvolto.
::: fine

## Verifica finale

::: quiz l61

## Collegamenti

- Argomenti: [HTML, CSS e JavaScript insieme](#/topic/E03), [Applicazioni web responsive](#/topic/E18). Progetto: [P13 · Applicazione web con database](#/project/P13).
- Prima: [HTML e CSS](#/lesson/l45), [JavaScript](#/lesson/l59), [frontend, backend e JSON](#/lesson/l60).
- Dopo: [Flask: il backend in Python](#/lesson/l62).
