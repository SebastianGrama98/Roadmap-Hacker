// views/review.js — ripasso con le schede (ripetizione dilazionata) e stato degli argomenti.

import { content } from '../content.js';
import { db } from '../db.js';
import { todayQueue, grade, preview, intervalLabel, addCustomCard, deleteCard } from '../srs.js';
import { snapshot, allTopicStatuses } from '../progress.js';
import { inline } from '../markdown.js';
import { html, raw, icon, esc, mount, toast, dialog, STATUS_LABEL, emptyState, fmtDate } from '../ui.js';

export async function render(el, segs, query) {
  const limit = Number(query.get('n')) || null;
  const q = await todayQueue();
  let queue = [...q.due, ...q.fresh];
  if (limit) queue = queue.slice(0, limit);
  const snap = await snapshot();
  const st = allTopicStatuses(snap);
  const groups = { 'da-imparare': [], 'in-apprendimento': [], 'da-ripassare': [], consolidato: [] };
  for (const t of content.curriculum.topics) if (t.phase !== 'f6') groups[st[t.id]].push(t);

  el.dataset.title = 'Ripasso';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head">
      <div><h2>Ripasso</h2><p>Prova a rispondere a voce o per iscritto <b>prima</b> di girare la scheda: è il richiamo attivo che fissa i ricordi. Le schede che sai bene tornano sempre più di rado.</p></div>
      <button class="btn" data-act="new-card">${icon('plus', 'i-sm')} Crea una scheda</button>
    </div>
    <div id="session">${queue.length ? startScreen(q, limit, queue.length) : html`<div class="card" style="text-align:center">${icon('check', 'i-lg')}<p style="margin:8px 0 0"><b>Niente da ripassare oggi.</b></p><p class="muted">${q.total ? `Hai ${q.total} schede: le prossime tornano nei giorni indicati.` : 'Le schede arrivano quando completi una lezione, oppure puoi crearle tu.'}</p></div>`}</div>

    <h3 class="section-title">${icon('layers')} Stato degli argomenti</h3>
    <div class="status-cols">${Object.entries(groups).map(([k, list]) => html`<div class="card"><h3><span class="status-dot st-${k}"></span>${STATUS_LABEL[k]} <span class="faint">${list.length}</span></h3>
      ${list.length ? html`<div class="list">${list.slice(0, k === 'da-imparare' ? 6 : 30).map((t) => html`<a class="list-item" href="#/topic/${t.id}" style="padding:6px 2px"><span class="grow ellipsis" style="font-size:.9rem">${t.name}</span></a>`)}${k === 'da-imparare' && list.length > 6 ? html`<a class="list-item" href="#/roadmap" style="padding:6px 2px"><span class="faint" style="font-size:.85rem">… e altri ${list.length - 6} nella Roadmap</span></a>` : ''}</div>` : html`<p class="faint" style="font-size:.88rem;margin:0">Nessuno.</p>`}</div>`)}</div>
    <p class="faint" style="font-size:.85rem">«Da ripassare» compare quando hai schede scadute, una verifica sotto il 70% o una lezione segnata da approfondire. «Consolidato» richiede verifiche superate e ripassi stabili nel tempo.</p>

    <h3 class="section-title">${icon('list')} Tutte le schede</h3>
    <div id="all-cards"></div>
  `);
  await paintAll(root);

  let i = 0;
  let shown = false;
  const total = queue.length;
  const sessionBox = root.querySelector('#session');

  function paintCard() {
    if (i >= queue.length) {
      sessionBox.innerHTML = String(html`<div class="card" style="text-align:center">${icon('check', 'i-lg')}<p style="margin:8px 0 0"><b>Sessione finita: ${total} schede.</b></p><p class="muted">Ottimo lavoro. Domani il ripasso sarà più corto.</p><a class="btn" href="#/">Torna alla Home</a></div>`);
      paintAll(root);
      return;
    }
    const c = queue[i];
    const pv = preview(c);
    sessionBox.innerHTML = String(html`<div class="flashcard">
      <div class="progress-label"><span>Scheda ${Math.min(i + 1, total)} di ${total}${c.state === 'new' ? ' · nuova' : ''}</span><span>${deckLabel(c)}</span></div>
      <div class="card flash-face"><div>${raw(inline(c.q))}</div>${shown ? html`<div class="ans">${raw(inline(c.a))}</div>` : ''}</div>
      ${shown ? html`<div class="grade-row">
          <button class="btn btn-danger" data-g="0">Non lo sapevo<small>${intervalLabel(pv[0])}</small></button>
          <button class="btn" data-g="1">Difficile<small>${intervalLabel(pv[1])}</small></button>
          <button class="btn btn-primary" data-g="2">Bene<small>${intervalLabel(pv[2])}</small></button>
          <button class="btn btn-ok" data-g="3">Facile<small>${intervalLabel(pv[3])}</small></button>
        </div>` : html`<button class="btn btn-primary btn-block" style="margin-top:12px" data-act="show">Mostra la risposta</button>`}
    </div>`);
  }

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act],[data-g],[data-del-card]');
    if (!b) return;
    if (b.dataset.act === 'start') { paintCard(); return; }
    if (b.dataset.act === 'show') { shown = true; paintCard(); return; }
    if (b.dataset.g != null) {
      const g = Number(b.dataset.g);
      const c = queue[i];
      await grade(c.id, g);
      if (g === 0) queue.push({ ...c, state: 'learning', interval: 0 }); // la ripeti prima di chiudere la sessione
      i += 1;
      shown = false;
      paintCard();
      return;
    }
    if (b.dataset.delCard) {
      const ok = await dialog({ title: 'Eliminare la scheda?', body: esc('Non comparirà più nel ripasso.'), confirmLabel: 'Elimina', danger: true });
      if (ok) { await deleteCard(b.dataset.delCard); paintAll(root); }
      return;
    }
    if (b.dataset.act === 'new-card') {
      const qtext = await dialog({ title: 'Nuova scheda: domanda', body: esc('Scrivi una domanda a cui rispondere a memoria.'), input: 'text', inputLabel: 'Domanda', inputPlaceholder: 'Es. Cosa fa il comando pwd?', confirmLabel: 'Avanti' });
      if (!qtext) return;
      const atext = await dialog({ title: 'Nuova scheda: risposta', body: esc(qtext), input: 'text', inputLabel: 'Risposta', confirmLabel: 'Crea scheda' });
      if (!atext) return;
      await addCustomCard(qtext, atext);
      toast('Scheda creata: entra nel ripasso di oggi.', { type: 'ok' });
      render(el, segs, query);
    }
  });
  root.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === ' ' && !shown && root.querySelector('[data-act="show"]')) { e.preventDefault(); shown = true; paintCard(); }
  });
}

function startScreen(q, limit, n) {
  return html`<div class="card accent">
    <div class="row" style="gap:22px">
      <div class="kpi"><span class="v">${q.due.length}</span><span class="l">ripassi di oggi</span></div>
      <div class="kpi"><span class="v">${q.fresh.length}</span><span class="l">schede nuove</span></div>
      <div class="kpi"><span class="v">${q.totalDue}</span><span class="l">scadute in totale</span></div>
    </div>
    <p class="muted" style="margin:10px 0">${limit ? `Sessione breve: ${n} schede (circa 10 minuti).` : `Sessione completa: ${n} schede.`} I limiti giornalieri si cambiano in Impostazioni.</p>
    <div class="row"><button class="btn btn-primary" data-act="start">${icon('play', 'i-sm')} Inizia</button>${limit ? html`<a class="btn" href="#/review">Sessione completa</a>` : html`<a class="btn" href="#/review?n=10">Solo 10 schede</a>`}</div>
  </div>`;
}

function deckLabel(c) {
  if (c.deck?.startsWith('lesson:')) return content.lessonById[c.deck.slice(7)]?.title || 'Lezione';
  if (c.deck === 'glossario') return 'Glossario';
  return 'Scheda personale';
}

async function paintAll(root) {
  const box = root.querySelector('#all-cards');
  if (!box) return;
  const all = (await db.all('srs')).sort((a, b) => a.due - b.due);
  if (!all.length) { box.innerHTML = String(emptyState('repeat', 'Nessuna scheda ancora.')); return; }
  box.innerHTML = String(html`<details class="fold card"><summary>${icon('right', 'i-sm')} ${all.length} schede</summary>
    <div class="list">${all.map((c) => html`<div class="list-item"><span class="grow"><span class="title" style="display:block;font-size:.92rem">${raw(inline(c.q))}</span><span class="sub">${deckLabel(c)} · ${c.state === 'new' ? 'nuova' : `prossimo ripasso ${fmtDate(c.due)} · intervallo ${intervalLabel(c.interval)}`}</span></span><button class="icon-btn" data-del-card="${c.id}" aria-label="Elimina scheda">${icon('trash')}</button></div>`)}</div></details>`);
}
