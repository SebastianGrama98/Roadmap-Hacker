// views/calendar.js — tutti i weekend dal dicembre 2026 al giugno 2029, con spostamenti e recuperi.

import { content } from '../content.js';
import { loadPlanContext, computePlan, itemMinutes } from '../schedule.js';
import { getOverrides, setOverrides } from '../progress.js';
import { itemRow, routineRows, bindDoneToggles } from '../components/items.js';
import { html, icon, fmtDate, fmtMin, monthLabel, dialog, toast, esc , mount } from '../ui.js';

let showPast = 3;
let showAhead = 10;

export async function render(el, segs, query) {
  const ctx = await loadPlanContext();
  const plan = computePlan(ctx);
  const W = plan.weekends;
  const jump = query.get('fase');
  if (jump) {
    const idx = W.findIndex((w) => w.phase === jump);
    if (idx > plan.curIdx + showAhead) showAhead = idx - plan.curIdx + 6;
  }
  const from = Math.max(0, plan.curIdx - showPast);
  const to = Math.min(W.length, plan.curIdx + showAhead + 1);
  const studyLeft = W.filter((w, i) => i >= plan.curIdx && (w.kind === 'study' || w.kind === 'unplanned')).length;

  let lastMonth = '';
  const cards = [];
  for (let i = from; i < to; i++) {
    const w = W[i];
    const m = monthLabel(w.sat);
    if (m !== lastMonth) { cards.push(html`<div class="month-sep">${m}</div>`); lastMonth = m; }
    cards.push(weekCard(w, ctx.doneMap));
  }

  el.dataset.title = 'Calendario';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head">
      <div>
        <h2>Calendario dei weekend</h2>
        <p>Sabato 3 ore (lezione, laboratorio, verifica), domenica 2 ore (ripasso, pratica, progressi). Quello che non completi scivola avanti da solo.</p>
      </div>
      <div class="row">
        <select id="jump" aria-label="Vai a una fase">
          <option value="">Vai a una fase…</option>
          ${content.curriculum.phases.filter((p) => p.id !== 'f6').map((p) => html`<option value="${p.id}">${p.name}</option>`)}
        </select>
        <button class="btn btn-sm" data-act="reset">${icon('refresh', 'i-sm')} Ripristina piano</button>
      </div>
    </div>
    <div class="grid grid-3" style="margin-bottom:16px">
      <div class="card flat kpi"><span class="v">${plan.delay > 0 ? `+${plan.delay}` : plan.delay < 0 ? plan.delay : '0'}</span><span class="l">${plan.delay > 0 ? 'weekend di ritardo sul piano originale' : plan.delay < 0 ? 'weekend di anticipo' : 'sei in pari col piano'}</span></div>
      <div class="card flat kpi"><span class="v">${plan.remaining.sat + plan.remaining.sun}</span><span class="l">attività ancora da fare fino a giugno 2029</span></div>
      <div class="card flat kpi"><span class="v">${studyLeft}</span><span class="l">weekend di studio disponibili</span></div>
    </div>
    <div class="legend">
      <span><span class="badge accent">Lezione</span> nuovi argomenti</span>
      <span><span class="badge warn">Pratica</span> esercizi e laboratori</span>
      <span><span class="badge ok">Progetto</span> per il portfolio</span>
      <span>${icon('skip', 'i-sm')} sposta l'attività (e le successive) al weekend dopo</span>
    </div>
    ${from > 0 ? html`<button class="btn btn-sm btn-ghost" data-act="more-past">${icon('up', 'i-sm')} Mostra weekend precedenti</button>` : ''}
    ${cards}
    ${to < W.length ? html`<button class="btn btn-block" data-act="more">${icon('down', 'i-sm')} Mostra altri 10 weekend</button>` : html`<p class="faint" style="text-align:center">Fine del piano: giugno 2029. Dopo il diploma continua con la fase «Dopo il diploma» della Roadmap.</p>`}
  `);

  bindDoneToggles(root, () => render(el, segs, new URLSearchParams()));
  root.querySelector('#jump').addEventListener('change', (e) => {
    const id = e.target.value;
    if (!id) return;
    const idx = W.findIndex((w) => w.phase === id);
    if (idx < plan.curIdx) { showPast = plan.curIdx - idx; }
    else if (idx > plan.curIdx + showAhead) { showAhead = idx - plan.curIdx + 6; }
    render(el, segs, new URLSearchParams()).then(() => {
      const target = el.querySelector(`[data-wk-phase="${id}"]`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act],[data-move]');
    if (!b) return;
    const o = await getOverrides();
    if (b.dataset.move) {
      o.cut[`${b.dataset.week}:${b.dataset.slot}`] = b.dataset.move;
      await setOverrides(o);
      toast('Attività spostata al weekend successivo (con quelle che la seguono).', { type: 'ok' });
      return render(el, segs, new URLSearchParams());
    }
    const key = b.dataset.week;
    switch (b.dataset.act) {
      case 'more': showAhead += 10; return render(el, segs, new URLSearchParams());
      case 'more-past': showPast += 6; return render(el, segs, new URLSearchParams());
      case 'skip': o.skipped[key] = true; await setOverrides(o); toast('Weekend segnato come riposo: le attività passano al successivo.'); break;
      case 'unskip': delete o.skipped[key]; await setOverrides(o); break;
      case 'study': o.study[key] = true; await setOverrides(o); toast('Questo weekend di recupero diventa un weekend di studio.'); break;
      case 'rest': delete o.study[key]; await setOverrides(o); break;
      case 'uncut': for (const k of Object.keys(o.cut)) if (k.startsWith(key + ':')) delete o.cut[k]; await setOverrides(o); break;
      case 'reset': {
        const ok = await dialog({ title: 'Ripristinare il piano originale?', body: esc('Annullo riposi, spostamenti e weekend di recupero modificati. Le attività già spuntate restano fatte.'), confirmLabel: 'Ripristina' });
        if (!ok) return;
        await setOverrides({ skipped: {}, study: {}, cut: {} });
        toast('Piano ripristinato.', { type: 'ok' });
        break;
      }
      default: return;
    }
    render(el, segs, new URLSearchParams());
  });
}

function weekCard(w, doneMap) {
  const phase = content.phaseById[w.phase];
  const title = `Weekend ${w.i} · ${fmtDate(w.sat, { year: false })} – ${fmtDate(w.sun, { year: false })}`;
  const kindBadge = {
    study: '', recovery: html`<span class="badge ok">${icon('rest', 'i-sm')} Recupero</span>`, skipped: html`<span class="badge">${icon('rest', 'i-sm')} Riposo</span>`,
    unplanned: html`<span class="badge warn">Da pianificare</span>`,
  }[w.kind];
  const flags = html`${w.summer ? html`<span class="badge blue">Estate: +2 sere</span>` : ''}${w.maturita ? html`<span class="badge warn">Periodo maturità: carico ridotto</span>` : ''}`;
  let body;
  if (w.past) {
    body = w.history.length
      ? html`<div class="slot-title">Fatto in questa settimana</div>${w.history.map((it) => itemRow(it, true))}`
      : html`<p class="faint" style="margin:8px 0 0">${w.kind === 'recovery' ? 'Weekend di recupero.' : w.kind === 'skipped' ? 'Weekend di riposo.' : 'Nessuna attività registrata.'}</p>`;
  } else if (w.kind === 'recovery') {
    body = html`<p class="muted" style="margin:8px 0 0">Riposo programmato: serve a non bruciarti. Al massimo un ripasso leggero con le schede.</p>`;
  } else if (w.kind === 'skipped') {
    body = html`<p class="muted" style="margin:8px 0 0">Hai scelto di riposare: le attività sono passate al weekend successivo.</p>`;
  } else if (w.kind === 'unplanned') {
    body = html`<p class="muted" style="margin:8px 0 0">Il piano di questo periodo dipende dalla specializzazione che sceglierai alla fine della Fase 4. <a href="#/roadmap?tab=fasi&phase=f5">Scegli dalla Roadmap</a>.</p>`;
  } else {
    const mv = (slot) => ({ week: w.sat, slot });
    const row = (slot) => (it) => itemRow(it, !!doneMap[it.key] || it._done, { move: mv(slot) });
    body = html`
      ${w.eveItems.length ? html`<div class="slot-title">Sere facoltative della settimana (estate)</div>${w.eveItems.map(row('eve'))}` : ''}
      <div class="wk-days">
        <div><div class="slot-title">Sabato · ${fmtMin(itemMinutes(w.satItems) + 30)}</div>${w.satItems.length ? w.satItems.map(row('sat')) : html`<p class="faint">Nessuna attività di studio.</p>`}${routineRows(w, 'sat', doneMap)}</div>
        <div><div class="slot-title">Domenica · ${fmtMin(itemMinutes(w.sunItems) + (w.maturita ? 30 : 60))}</div>${routineRows(w, 'sun', doneMap, w.maturita).slice(0, 1)}${w.sunItems.map(row('sun'))}${routineRows(w, 'sun', doneMap, w.maturita).slice(1)}</div>
      </div>`;
  }
  const menu = w.past ? '' : html`<div class="row" style="gap:6px">
    ${w.kind === 'study' ? html`<button class="btn btn-sm btn-ghost" data-act="skip" data-week="${w.sat}" title="Le attività passano al weekend dopo">${icon('rest', 'i-sm')} Riposo</button>` : ''}
    ${w.kind === 'skipped' ? html`<button class="btn btn-sm" data-act="unskip" data-week="${w.sat}">Annulla riposo</button>` : ''}
    ${w.kind === 'recovery' ? html`<button class="btn btn-sm btn-ghost" data-act="study" data-week="${w.sat}">Usa per studiare</button>` : ''}
    ${w.kind === 'study' && content.schedule.weekends[w.index].kind === 'recovery' ? html`<button class="btn btn-sm btn-ghost" data-act="rest" data-week="${w.sat}">Torna al recupero</button>` : ''}
  </div>`;
  return html`<section class="card wk ${w.current ? 'current' : ''} ${w.past ? 'past' : ''}" data-wk-phase="${w.phase}" id="wk-${w.sat}">
    <div class="wk-head">
      <div><h3>${title}</h3><div class="row" style="gap:6px;margin-top:4px">${w.current ? html`<span class="badge accent">Adesso</span>` : ''}<span class="badge">${phase?.short || ''}</span>${kindBadge}${flags}</div></div>
      ${menu}
    </div>
    ${body}
  </section>`;
}
