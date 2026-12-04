// views/guide.js — guida rapida, installazione su Android e Windows, backup.

import { html, icon, mount } from '../ui.js';
import { lessonUrl } from '../content.js';

export async function render(el) {
  el.dataset.title = 'Guida e installazione';
  const root = mount(el);
  const installed = window.matchMedia('(display-mode: standalone)').matches;
  root.innerHTML = String(html`
    <div class="page-head"><div><h2>Guida e installazione</h2><p>${installed ? 'Stai usando l\'app installata.' : 'Stai usando l\'app dal browser: installala per averla a portata di mano e offline.'}</p></div></div>
    <div class="grid grid-2">
      <section class="card">
        <h3>${icon('play')} Come si usa, in breve</h3>
        <ol class="steps">
          <li>Apri <a href="#/">Home</a>: trovi la prossima attività e il programma del weekend.</li>
          <li><b>Sabato</b>: lezione (60 min), esercizi e laboratorio (90 min), verifica e appunti (30 min).</li>
          <li><b>Domenica</b>: ripasso con le schede (45 min), pratica o progetto (60 min), aggiornamento dei progressi (15 min).</li>
          <li>In settimana, solo se vuoi: 10–15 minuti di schede dal telefono.</li>
          <li>Spunta le attività fatte nel <a href="#/calendar">Calendario</a>: quello che salti scivola avanti da solo.</li>
          <li>Registra il tempo con il cronometro o a mano: le <a href="#/stats">Statistiche</a> mostrano l'andamento.</li>
        </ol>
        <p style="margin:0">Il metodo completo è nella <a href="${lessonUrl('l00')}">Lezione 0</a>.</p>
      </section>

      <section class="card">
        <h3>${icon('download')} Installare su Android (Chrome)</h3>
        <ol class="steps">
          <li>Apri l'indirizzo dell'app (quello di GitHub Pages) in Chrome.</li>
          <li>Tocca il menu ⋮ in alto a destra.</li>
          <li>Scegli «Installa app» oppure «Aggiungi a schermata Home» e conferma.</li>
          <li>Aprila dall'icona «Accademia»: si apre a schermo intero e funziona anche offline.</li>
        </ol>
        <p class="faint" style="font-size:.85rem;margin:0">Il primo avvio richiede internet: l'app scarica lezioni e dati nel telefono.</p>
      </section>

      <section class="card">
        <h3>${icon('download')} Installare su Windows (Edge o Chrome)</h3>
        <ol class="steps">
          <li>Apri lo stesso indirizzo in Edge o Chrome.</li>
          <li>Clicca l'icona di installazione che compare a destra nella barra degli indirizzi. Se non la vedi: in Edge apri il menu ⋯ → «App» → «Installa questo sito come app»; in Chrome apri il menu ⋮ e cerca la voce per installare la pagina come app.</li>
          <li>L'Accademia compare nel menu Start e si può fissare sulla barra delle applicazioni.</li>
        </ol>
      </section>

      <section class="card">
        <h3>${icon('alert')} I dati sono separati per dispositivo</h3>
        <p>Telefono e computer hanno ciascuno il proprio archivio: non c'è sincronizzazione automatica. Per lavorare su entrambi:</p>
        <ol class="steps">
          <li>Sul dispositivo dove hai studiato: <a href="#/settings">Impostazioni</a> → «Esporta backup».</li>
          <li>Passa il file all'altro dispositivo (Google Drive, OneDrive, e-mail, cavo).</li>
          <li>Sull'altro dispositivo: «Importa un backup» → «Sostituisci».</li>
        </ol>
        <p class="faint" style="font-size:.85rem;margin:0">Consiglio: usa un dispositivo principale per studiare e fai il backup ogni domenica.</p>
      </section>

      <section class="card span-2">
        <h3>${icon('shield')} La regola della cybersecurity</h3>
        <p style="margin:0">Le tecniche di attacco si provano <b>solo</b> su macchine tue, sui laboratori fatti apposta (TryHackMe, Hack The Box, PortSwigger, OverTheWire) o su sistemi per cui hai un'autorizzazione scritta. In Italia l'accesso abusivo a un sistema informatico è un reato (art. 615-ter del codice penale), anche se lo fai «solo per provare»: mai la rete del vicino, della scuola, del lavoro o di un cliente.</p>
      </section>
    </div>
  `);
}
