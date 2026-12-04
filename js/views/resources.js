// views/resources.js — risorse esterne verificate: gratis o a pagamento, lingua, prerequisiti.

import { content } from '../content.js';
import { toggleBookmark, allBookmarks } from './bookmarks.js';
import { html, icon, mount, toast } from '../ui.js';

const COST = { gratis: ['Gratis', 'ok'], freemium: ['Gratis con parti a pagamento', 'warn'], pagamento: ['A pagamento', 'danger'], hardware: ['Serve hardware (acquisto)', 'warn'] };

export function resourceCard(r, saved = false) {
  const [cl, cc] = COST[r.cost] || [r.cost, ''];
  return html`<div class="card res-card">
    <div class="row between" style="align-items:flex-start"><a href="${r.url}" target="_blank" rel="noopener noreferrer"><b>${r.title}</b> ${icon('ext', 'i-sm')}</a>${saved !== null ? html`<button class="icon-btn ${saved ? 'on' : ''}" data-save-res="${r.id}" aria-label="Salva nei segnalibri">${icon('bookmark', 'i-sm')}</button>` : ''}</div>
    <p class="muted" style="margin:0;font-size:.92rem">${r.desc}</p>
    <div class="row"><span class="badge ${cc}">${cl}</span><span class="badge">Lingua: ${r.lang}</span>${r.cats.map((c) => html`<span class="badge">${c}</span>`)}</div>
    ${r.prereq ? html`<p class="faint" style="margin:0;font-size:.82rem">Prerequisiti: ${r.prereq}</p>` : ''}
  </div>`;
}

export async function render(el, segs, query) {
  const cat = query.get('cat') || '';
  const cost = query.get('costo') || '';
  const saved = new Set((await allBookmarks()).filter((b) => b.type === 'risorsa').map((b) => b.id));
  const list = content.resources.filter((r) => (!cat || r.cats.includes(cat)) && (!cost || r.cost === cost));
  el.dataset.title = 'Risorse esterne';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head"><div><h2>Risorse esterne</h2><p>Link verificati a dicembre 2026. Si aprono in una nuova scheda e richiedono internet. Indico se sono gratis, la lingua e cosa serve sapere prima.</p></div></div>
    <div class="chips" style="margin-bottom:8px"><a class="chip ${cat ? '' : 'active'}" href="#/resources${cost ? `?costo=${cost}` : ''}">Tutte le aree</a>${content.curriculum.categories.map((c) => html`<a class="chip ${cat === c.id ? 'active' : ''}" href="#/resources?cat=${c.id}${cost ? `&costo=${cost}` : ''}">${c.id} · ${c.name}</a>`)}</div>
    <div class="chips" style="margin-bottom:16px"><a class="chip ${cost ? '' : 'active'}" href="#/resources${cat ? `?cat=${cat}` : ''}">Qualsiasi costo</a>${Object.entries(COST).map(([k, [v]]) => html`<a class="chip ${cost === k ? 'active' : ''}" href="#/resources?costo=${k}${cat ? `&cat=${cat}` : ''}">${v}</a>`)}</div>
    <div class="grid grid-2">${list.map((r) => resourceCard(r, saved.has('res:' + r.id)))}</div>
  `);
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-save-res]');
    if (!b) return;
    const r = content.resById[b.dataset.saveRes];
    const on = await toggleBookmark({ id: 'res:' + r.id, type: 'risorsa', label: r.title, sub: r.desc.slice(0, 80), url: r.url });
    b.classList.toggle('on', on);
    toast(on ? 'Risorsa salvata nei segnalibri.' : 'Risorsa rimossa dai segnalibri.');
  });
}
