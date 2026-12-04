// components/items.js — righe delle attività del calendario (con casella "fatto").

import { html, raw, icon, fmtMin } from '../ui.js';
import { refUrl } from '../content.js';
import { ROUTINES } from '../schedule.js';
import { setDone } from '../progress.js';

export const ITEM_TYPE = {
  lesson: ['Lezione', 'accent'], lab: ['Esercizi e laboratorio', 'blue'], topic: ['Studio guidato', 'accent'],
  practice: ['Pratica', 'warn'], project: ['Progetto', 'ok'], test: ['Verifica', 'danger'], decision: ['Decisione', 'warn'], routine: ['Routine', ''],
};

export function itemRow(it, done, { move = null } = {}) {
  const url = it.url || refUrl(it.ref, it.at);
  const [lbl, cls] = ITEM_TYPE[it.type] || ['Attività', ''];
  return html`<div class="item-row ${done ? 'done' : ''}">
    <input type="checkbox" ${raw(done ? 'checked' : '')} data-done-key="${it.key}" aria-label="Segna come fatto">
    <div class="grow">
      <div class="t">${url ? html`<a href="${url}">${it.title}</a>` : it.title}</div>
      ${it.detail ? html`<div class="d">${it.detail}</div>` : ''}
      <div class="row" style="gap:6px;margin-top:4px"><span class="badge ${cls} kind">${lbl}</span><span class="min">${fmtMin(it.min)}</span></div>
    </div>
    ${move ? html`<button type="button" class="icon-btn" title="Sposta al prossimo weekend" aria-label="Sposta al prossimo weekend" data-move="${it.key}" data-week="${move.week}" data-slot="${move.slot}">${icon('skip')}</button>` : ''}
  </div>`;
}

export function routineRows(wk, slot, doneMap, maturita = false) {
  const list = slot === 'sat' ? [ROUTINES.sat] : maturita ? [ROUTINES.sunA] : [ROUTINES.sunA, ROUTINES.sunB];
  return list.map((r) => {
    const key = `R:${wk.sat}:${r.key}`;
    const url = r.key === 'ripasso' ? '#/review' : r.key === 'progressi' ? '#/stats' : null;
    return itemRow({ key, type: 'routine', title: r.title, min: maturita && r.key === 'ripasso' ? 30 : r.min, detail: r.detail, url }, !!doneMap[key]);
  });
}

/** Collega le caselle "fatto" di un contenitore al salvataggio. */
export function bindDoneToggles(el, after) {
  el.addEventListener('change', async (e) => {
    const cb = e.target.closest('[data-done-key]');
    if (!cb) return;
    await setDone(cb.dataset.doneKey, cb.checked);
    cb.closest('.item-row')?.classList.toggle('done', cb.checked);
    if (after) after(cb.dataset.doneKey, cb.checked);
  });
}
