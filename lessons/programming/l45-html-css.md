---
id: l45
order: 45
title: HTML e CSS: la pagina del tuo server
category: D
topics: D17
level: 1
minutes: 120
objectives: Scrivere una pagina HTML con struttura corretta e tag semantici | Usare link, immagini, elenchi e tabelle in modo accessibile | Collegare un foglio di stile e usare i selettori | Capire il modello a scatola | Impaginare con flexbox e adattare la pagina al telefono | Pubblicare la pagina sul tuo server
---

A scuola l'HTML lo stai già vedendo. Questa lezione lo riprende da sistemista: una pagina scritta bene, uno stile ordinato, e soprattutto la capacità di **capire e correggere** una pagina che non va. La userai per la pagina di stato di `srv-lab`, che pubblicherai con nginx.

## Perché ti serve

Quasi tutto, oggi, ha un'interfaccia web: il pannello del router, il NAS, la stampante, il gestionale, il portale del firewall. Saper leggere l'HTML e usare gli strumenti per sviluppatori del browser aiuta a capire perché una pagina non si carica o un modulo non invia. E una piccola pagina curata è il biglietto da visita dei tuoi progetti.

## Spiegazione da zero

Una pagina web è fatta di tre linguaggi con tre compiti:

- **HTML**: il contenuto e la sua struttura (questo è un titolo, questo un elenco);
- **CSS**: l'aspetto (colori, caratteri, spazi, disposizione);
- **JavaScript**: il comportamento (cosa succede quando clicchi). Qui non lo usi.

L'HTML è fatto di **tag**: `<p>` apre un paragrafo, `</p>` lo chiude. Un tag può avere **attributi**: `<a href="https://example.com">` dice dove porta un link.

## Concetti fondamentali

### Lo scheletro di una pagina

```html
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>srv-lab · stato</title>
  <link rel="stylesheet" href="stile.css">
</head>
<body>
  <header>
    <h1>srv-lab</h1>
    <p>Server di laboratorio di Seba</p>
  </header>
  <main>
    <section>
      <h2>Servizi</h2>
      <ul>
        <li>SSH: solo con chiave</li>
        <li>Web: nginx sulla porta 80</li>
      </ul>
    </section>
  </main>
  <footer>
    <p>Aggiornato a ottobre 2027</p>
  </footer>
</body>
</html>
```

- `<!DOCTYPE html>`: HTML moderno.
- `<head>`: informazioni sulla pagina. `charset="utf-8"` per le lettere accentate, `viewport` perché sul telefono la pagina non appaia minuscola, `title` per la scheda del browser.
- `<body>`: ciò che si vede.

### Tag semantici

I tag **semantici** dicono che cosa è un pezzo di pagina: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`. Usarli al posto di `<div>` generici aiuta i motori di ricerca e soprattutto chi usa un **lettore di schermo** (persone non vedenti), che può saltare direttamente al contenuto principale.

I titoli vanno da `<h1>` (uno per pagina) a `<h6>`, **in ordine**: non si sceglie un `<h4>` perché «è più piccolo»; la dimensione si decide con il CSS.

### Gli elementi di ogni giorno

| Elemento | Esempio |
| --- | --- |
| Link | `<a href="progetti.html">Progetti</a>` |
| Immagine | `<img src="schema.png" alt="Schema della rete del laboratorio">` |
| Elenco puntato / numerato | `<ul><li>…</li></ul>` / `<ol><li>…</li></ol>` |
| Enfasi | `<strong>` (importante), `<em>` (accento) |
| Codice | `<code>ufw status</code>` |
| Tabella | `<table>`, `<tr>` (riga), `<th>` (intestazione), `<td>` (cella) |

L'attributo **`alt`** delle immagini è obbligatorio: descrive l'immagine a chi non la vede e compare se l'immagine non si carica.

### CSS: selettori e regole

```css
body {
  font-family: system-ui, sans-serif;
  max-width: 50rem;
  margin: 0 auto;
  padding: 1rem;
  color: #1f2933;
}
h1 { color: #0b5394; }
.ok { color: #1e7b34; font-weight: bold; }
#avviso { border: 2px solid #b45309; }
nav a:hover { text-decoration: underline; }
```

| Selettore | Colpisce |
| --- | --- |
| `p` | tutti i paragrafi |
| `.ok` | gli elementi con `class="ok"` (anche più di uno) |
| `#avviso` | l'elemento con `id="avviso"` (unico nella pagina) |
| `nav a` | i link **dentro** `nav` |
| `a:hover` | un link quando ci passi sopra con il mouse |

Quando più regole colpiscono lo stesso elemento, vince la più **specifica** (un id batte una classe, una classe batte un tag); a parità, l'ultima scritta. È la «cascata» che dà il nome ai *Cascading Style Sheets*.

### Il modello a scatola

Ogni elemento è una scatola fatta di: **contenuto**, **padding** (spazio interno), **border** (bordo), **margin** (spazio esterno). Molte sorprese nell'impaginazione nascono da qui. Con questa regola in cima al foglio di stile, la larghezza che imposti include padding e bordo, e i calcoli diventano intuitivi:

```css
* { box-sizing: border-box; }
```

### Flexbox e pagine che si adattano

Per mettere elementi uno accanto all'altro:

```css
.schede {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
.scheda {
  flex: 1 1 14rem;
  padding: 1rem;
  border: 1px solid #d0d7de;
  border-radius: 0.5rem;
}
```

`flex: 1 1 14rem` vuol dire: ogni scheda parte da 14rem e si allarga o si restringe; con `flex-wrap` le schede vanno a capo quando lo spazio non basta. Sul telefono diventano una colonna, su un monitor largo stanno affiancate, senza regole aggiuntive. Per cambiamenti più decisi ci sono le **media query**:

```css
@media (max-width: 40rem) {
  nav { flex-direction: column; }
}
```

Le unità: `px` (pixel), `rem` (multipli della dimensione del testo di base, di solito 16 px: scala bene se l'utente ingrandisce il testo), `%` (rispetto al contenitore).

### Gli strumenti per sviluppatori

**F12** in qualsiasi browser apre gli strumenti per sviluppatori: nella scheda *Elementi* vedi l'HTML vero e il CSS applicato, e puoi modificarli al volo per provare; nella scheda *Rete* vedi ogni file caricato con il suo codice HTTP (200, 404: Lezione 9). Un CSS che «non funziona» spesso è un file non trovato (404) o una regola più specifica che vince sulla tua: lo vedi barrato.

## Esempi pratici

Una tabella accessibile dello stato dei servizi:

```html
<table>
  <caption>Servizi di srv-lab</caption>
  <thead>
    <tr><th scope="col">Servizio</th><th scope="col">Porta</th><th scope="col">Stato</th></tr>
  </thead>
  <tbody>
    <tr><td>SSH</td><td>22/TCP</td><td class="ok">attivo</td></tr>
    <tr><td>nginx</td><td>80/TCP</td><td class="ok">attivo</td></tr>
  </tbody>
</table>
```

`<caption>` dà un titolo alla tabella, `scope="col"` dice che l'intestazione vale per la colonna. Il controllo della correttezza si fa con il validatore del W3C, [validator.w3.org](https://validator.w3.org/): incolli il codice e ti indica i tag non chiusi o mal annidati.

## Nella vita reale

::: vitareale
Un utente segnala che il portale delle ferie «non salva». Il tecnico apre gli strumenti per sviluppatori, scheda *Rete*, e ripete l'invio: la richiesta parte e il server risponde con un codice 413, «contenuto troppo grande». L'utente stava allegando una foto del certificato da 18 MB. Il problema non era il portale «rotto», ma un limite di dimensione del server web: nel ticket per gli sviluppatori il tecnico indica codice, file e dimensione, e all'utente spiega come ridurre la foto. Cinque minuti invece di un rimpallo di giorni.
:::

## Schema riassuntivo

- HTML = contenuto, CSS = aspetto, JavaScript = comportamento.
- Scheletro: `<!DOCTYPE html>`, `<html lang="it">`, `<head>` con `charset`, `viewport`, `title`, `link`; `<body>`.
- Tag semantici: `header`, `nav`, `main`, `section`, `article`, `footer`; titoli `h1`–`h6` in ordine.
- `alt` sempre sulle immagini; tabelle con `caption` e `th scope`.
- CSS: selettori di tag, `.classe`, `#id`, discendenti, `:hover`; vince il più specifico.
- Modello a scatola: contenuto, padding, border, margin; `box-sizing: border-box`.
- `display: flex`, `flex-wrap`, `gap`; media query; unità `rem`.
- F12: *Elementi* e *Rete*; validatore W3C.

## Esercizi guidati

::: esercizio errori-html | Trova gli errori
Cosa c'è di sbagliato? `<img src="rete.png">`, `<h1>Titolo</h1><h4>Sottotitolo</h4>`, `<p>Testo <strong>importante</p></strong>`.
::: soluzione
L'immagine non ha `alt`. Dopo `h1` il titolo successivo deve essere `h2`: la dimensione si cambia con il CSS. I tag sono chiusi in ordine sbagliato: va chiuso prima l'ultimo aperto, `<p>Testo <strong>importante</strong></p>`.
::: fine

::: esercizio specificita | Di che colore?
Con `p { color: black; }`, `.nota { color: blue; }` e `#primo { color: red; }`, di che colore è `<p class="nota" id="primo">`?
::: soluzione
Rosso: il selettore con l'id è il più specifico e vince sulla classe, che a sua volta vincerebbe sul tag.
::: fine

::: esercizio scatola | Quanto è larga?
Un elemento ha `width: 300px`, `padding: 20px` e `border: 5px solid`. Quanto occupa in larghezza senza e con `box-sizing: border-box`?
::: soluzione
Senza: 300 + 20 + 20 + 5 + 5 = **350 px** (padding e bordo si aggiungono a destra e a sinistra). Con `border-box`: **300 px**, perché padding e bordo stanno dentro la larghezza impostata e il contenuto si restringe a 250 px.
::: fine

## Esercizi autonomi

::: esercizio menu | Un menu orizzontale
Scrivi HTML e CSS per un menu con tre link (Home, Progetti, Contatti) affiancati, con spazio tra loro, che sul telefono vanno uno sotto l'altro.
::: soluzione
```html
<nav>
  <a href="index.html">Home</a>
  <a href="progetti.html">Progetti</a>
  <a href="contatti.html">Contatti</a>
</nav>
```
```css
nav { display: flex; gap: 1rem; }
@media (max-width: 40rem) {
  nav { flex-direction: column; }
}
```
::: fine

::: esercizio 404 | Lo stile che non arriva
Hai pubblicato la pagina sul server ma appare senza stile. Come lo diagnostichi?
::: soluzione
F12 → *Rete*, ricarica: se `stile.css` risulta **404**, il file non c'è dove la pagina lo cerca (nome diverso, maiuscole: su Linux `Stile.css` e `stile.css` sono file diversi, o cartella sbagliata). Se è **403**, sono i permessi: nginx non riesce a leggerlo (Lezione 8). Se è 200 ma lo stile non si applica, guarda in *Elementi* le regole barrate.
::: fine

## Laboratorio

Obiettivo: la pagina di stato di `srv-lab`, pubblicata su nginx e verificata. Tempo: 90 minuti.

**Parte 1 — la pagina sul PC (40 minuti).**

1. In una cartella sul PC crea `index.html` con lo scheletro dei concetti fondamentali e `stile.css`.
2. Aggiungi: un menu, una sezione con la tabella dei servizi, una sezione «Progetti» con tre schede affiancate (P09, P10 e un progetto futuro) impaginate con flexbox.
3. Apri la pagina nel browser, poi con F12 attiva la modalità dispositivo (l'icona del telefono) e controlla che sul telefono le schede vadano in colonna.
4. Passa il codice dal validatore W3C e correggi ogni errore.

**Parte 2 — la pubblicazione (30 minuti).**

5. Copia i file sul server con `scp` (che usa SSH, Lezione 15), dal PC in PowerShell:

```powershell
scp -P 2223 index.html stile.css seba@127.0.0.1:/tmp/
```

6. Sul server spostali nella cartella del sito e sistema proprietario e permessi:

```bash
sudo mv /tmp/index.html /tmp/stile.css /var/www/html/
sudo chown root:root /var/www/html/index.html /var/www/html/stile.css
sudo chmod 644 /var/www/html/index.html /var/www/html/stile.css
```

7. Dal PC apri `http://localhost:8081` (l'inoltro della Lezione 42).

**Parte 3 — rompi e diagnostica (20 minuti).**

8. Rinomina sul server `stile.css` in `Stile.css`, ricarica la pagina e trova il problema con F12 → *Rete*. Rimetti il nome giusto.
9. Togli il permesso di lettura (`sudo chmod 600 /var/www/html/stile.css`), ricarica e leggi il codice di risposta. Ripristina con `chmod 644`.
10. Guarda le stesse richieste nel log di nginx: `sudo tail -n 5 /var/log/nginx/access.log`.

::: esercizio lab-html | Le domande del laboratorio
Rispondi: quali codici hai visto ai punti 8 e 9? Perché `scp` usa `-P` maiuscola mentre `ssh` usa `-p` minuscola?
::: soluzione
Al punto 8 un **404** (il file con quel nome non esiste: Linux distingue le maiuscole); al punto 9 un **403** (il file c'è, ma il processo di nginx non può leggerlo). In `scp` la `-p` minuscola era già usata per un'altra funzione (mantenere date e permessi dei file), quindi la porta usa la `-P` maiuscola: una di quelle stranezze che si imparano una volta.
::: fine

## Verifica finale

::: quiz l45

## Collegamenti

- Argomento: [HTML e CSS](#/topic/D17).
- Prima: [TCP, UDP e HTTP](#/lesson/l09), [Ubuntu Server e nginx](#/lesson/l42).
- Dopo: [hash, crittografia e TLS](#/lesson/l46).
