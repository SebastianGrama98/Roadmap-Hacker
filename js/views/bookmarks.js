// views/bookmarks.js — segnalibri su lezioni, punti precisi, argomenti, risorse e progetti.

import { db } from '../db.js';
import { artDate, html, raw, icon, fmtDateTime, emptyState, mount, toast, emit } from '../ui.js';

export async function allBookmarks() { return db.all('bookmarks'); }
export async function isBookmarked(id) { return !!(await db.get('bookmarks', id)); }

/** Aggiunge o toglie un segnalibro. Con force=true lo aggiunge sempre. Ritorna lo stato finale. */
export async function toggleBookmark(rec, force = false) {
  const ex = await db.get('bookmarks', rec.id);
  if (ex && !force) { await db.del('bookmarks', rec.id); emit('bookmarks'); return false; }
  await db.put('bookmarks', { ...ex, ...rec, createdAt: ex?.createdAt || Date.now(), updatedAt: Date.now() });
  emit('bookmarks');
  return true;
}

const TYPES = [
  ['tutti', 'Tutti'], ['lezione', 'Lezioni'], ['punto', 'Punti nelle lezioni'], ['argomento', 'Argomenti'], ['risorsa', 'Risorse esterne'], ['progetto', 'Progetti'],
];
const TYPE_ICON = { lezione: 'book', punto: 'flag', argomento: 'layers', risorsa: 'link', progetto: 'folder' };

export async function render(el, segs, query) {
  const type = query.get('tipo') || 'tutti';
  const list = (await allBookmarks()).sort((a, b) => b.createdAt - a.createdAt);
  const shown = type === 'tutti' ? list : list.filter((b) => b.type === type);
  el.dataset.title = 'Segnalibri';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head"><div><h2>Segnalibri</h2><p>Salvi lezioni intere, sezioni precise (icona accanto ai titoli), argomenti, risorse e progetti.</p></div></div>
    <div class="chips" style="margin-bottom:16px">${TYPES.map(([k, v]) => html`<a class="chip ${type === k ? 'active' : ''}" href="#/bookmarks?tipo=${k}">${v} <span class="faint">${k === 'tutti' ? list.length : list.filter((b) => b.type === k).length}</span></a>`)}</div>
    ${shown.length ? html`<div class="card"><div class="list">${shown.map((b) => html`
      <div class="list-item">
        ${icon(TYPE_ICON[b.type] || 'bookmark')}
        <a class="grow" href="${b.url}" ${b.type === 'risorsa' ? raw('target="_blank" rel="noopener noreferrer"') : ''} style="color:inherit">
          <span class="title" style="display:block">${b.label}</span>
          <span class="sub">${b.sub ? `${b.sub} · ` : ''}salvato ${artDate('il', b.createdAt, fmtDateTime)}</span>
        </a>
        <button class="icon-btn" data-del="${b.id}" aria-label="Rimuovi segnalibro">${icon('trash')}</button>
      </div>`)}</div></div>`
      : emptyState('bookmark', type === 'tutti' ? 'Nessun segnalibro. Nelle lezioni usa l\'icona del segnalibro accanto ai titoli o il pulsante «Segna questo punto».' : 'Nessun segnalibro di questo tipo.')}
  `);
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-del]');
    if (!b) return;
    await db.del('bookmarks', b.dataset.del);
    toast('Segnalibro rimosso.');
    render(el, segs, query);
  });
}
