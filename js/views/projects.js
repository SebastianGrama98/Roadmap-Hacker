// views/projects.js — catalogo dei progetti del portfolio e registro dei progetti svolti (con immagini e link).

import { content } from '../content.js';
import { db } from '../db.js';
import { toggleBookmark, isBookmarked } from './bookmarks.js';
import { html, raw, icon, esc, fmtDate, fmtHours, emptyState, mount, toast, dialog, uid, isoDate, levelBadge, emit, parseISO } from '../ui.js';

const STATUS = { 'da-iniziare': ['Da iniziare', ''], 'in-corso': ['In corso', 'warn'], completato: ['Completato', 'ok'] };
let objectUrls = [];
export function destroy() { objectUrls.forEach((u) => URL.revokeObjectURL(u)); objectUrls = []; }

export async function render(el, segs, query, routeName) {
  destroy();
  if (routeName === 'project') return template(el, segs[0]);
  if (routeName === 'myproject') return record(el, segs[0], query);
  const tab = query.get('tab') || 'catalogo';
  const recs = await db.all('projects');
  const byTpl = Object.fromEntries(recs.filter((r) => r.templateId).map((r) => [r.templateId, r]));
  el.dataset.title = 'Progetti e portfolio';
  const root = mount(el);
  const cat = [...content.projects].sort((a, b) => a.level - b.level || a.order - b.order);
  root.innerHTML = String(html`
    <div class="page-head">
      <div><h2>Progetti e portfolio</h2><p>Ogni fase produce risultati concreti da mostrare a un colloquio. I progetti sono ordinati per difficoltà; quelli della tua fase arrivano anche nel calendario della domenica.</p></div>
      <a class="btn" href="#/myproject/new">${icon('plus', 'i-sm')} Registra un progetto libero</a>
    </div>
    <div class="tabs"><a class="tab ${tab === 'catalogo' ? 'active' : ''}" href="#/projects?tab=catalogo">Catalogo (${cat.length})</a><a class="tab ${tab === 'miei' ? 'active' : ''}" href="#/projects?tab=miei">I miei progetti (${recs.length})</a></div>
    ${tab === 'miei' ? myList(recs) : html`<div class="stack">${[0, 1, 2, 3, 4].map((lvl) => {
      const items = cat.filter((p) => p.level === lvl);
      if (!items.length) return '';
      return html`<h3 class="section-title">Livello ${lvl}</h3><div class="grid grid-2">${items.map((p) => {
        const r = byTpl[p.id];
        const [sl, sc] = r ? STATUS[r.status] : ['Non iniziato', ''];
        return html`<a class="card card-link" href="#/project/${p.id}">
          <div class="row between"><span class="badge">${p.id}</span><span class="badge ${sc}">${sl}</span></div>
          <h3 style="margin:8px 0 4px">${p.title}</h3>
          <p class="muted" style="font-size:.9rem;margin:0 0 8px">${p.objective}</p>
          <div class="row" style="gap:6px"><span class="badge">${content.phaseById[p.phase].short}</span><span class="badge">${icon('clock', 'i-sm')} ${fmtHours(p.hours * 60)}</span>${p.track ? html`<span class="badge blue">${content.trackById[p.track].name}</span>` : ''}</div>
        </a>`;
      })}</div>`;
    })}</div>`}
  `);
}

function myList(recs) {
  if (!recs.length) return emptyState('folder', 'Non hai ancora registrato progetti. Apri un progetto dal catalogo e premi «Inizia questo progetto».');
  const order = { 'in-corso': 0, 'da-iniziare': 1, completato: 2 };
  return html`<div class="card"><div class="list">${recs.sort((a, b) => order[a.status] - order[b.status] || b.updatedAt - a.updatedAt).map((r) => {
    const [sl, sc] = STATUS[r.status];
    return html`<a class="list-item" href="#/myproject/${r.id}">${icon('folder')}<span class="grow"><span class="title" style="display:block">${r.title}</span><span class="sub">${r.templateId ? `${r.templateId} · ` : 'Progetto libero · '}${r.images?.length || 0} immagini · ${r.links?.length || 0} link</span></span><span class="badge ${sc}">${sl}</span></a>`;
  })}</div></div>`;
}

async function template(el, id) {
  const p = content.projectById[id];
  if (!p) { el.innerHTML = String(emptyState('folder', 'Progetto non trovato.')); return; }
  const recs = await db.all('projects');
  const r = recs.find((x) => x.templateId === id);
  const bm = await isBookmarked('project:' + id);
  el.dataset.title = p.title;
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="crumbs"><a href="#/projects">Progetti</a>${icon('right', 'i-sm')}<span>${p.id}</span></div>
    <div class="page-head">
      <div><h2>${p.title}</h2><div class="row" style="gap:6px;margin-top:8px">${levelBadge(p.level)}<span class="badge">${content.phaseById[p.phase].short}</span><span class="badge">${icon('clock', 'i-sm')} ${fmtHours(p.hours * 60)} stimate</span>${p.track ? html`<span class="badge blue">Percorso ${content.trackById[p.track].name}</span>` : ''}</div></div>
      <div class="row">
        <button class="btn ${bm ? 'btn-primary' : ''}" data-act="bm">${icon('bookmark', 'i-sm')} ${bm ? 'Salvato' : 'Salva'}</button>
        ${r ? html`<a class="btn btn-primary" href="#/myproject/${r.id}">${icon('edit', 'i-sm')} Apri il mio progetto</a>` : html`<button class="btn btn-primary" data-act="start">${icon('play', 'i-sm')} Inizia questo progetto</button>`}
      </div>
    </div>
    <div class="grid grid-2">
      <div class="card span-2"><h3>${icon('target')} Obiettivo</h3><p style="margin:0">${p.objective}</p></div>
      <div class="card"><h3>${icon('box')} Materiali e strumenti</h3><ul class="steps">${p.materials.map((m) => html`<li>${m}</li>`)}</ul></div>
      <div class="card"><h3>${icon('left')} Prerequisiti</h3><div class="list">${p.topics.map((t) => content.topicById[t]).filter(Boolean).map((t) => html`<a class="list-item" href="#/topic/${t.id}"><span class="grow">${t.name}</span><span class="badge">${t.id}</span></a>`)}</div></div>
      <div class="card span-2"><h3>${icon('list')} Procedura</h3><ol class="steps">${p.steps.map((s) => html`<li>${s}</li>`)}</ol></div>
      <div class="card"><h3>${icon('check')} Criteri di completamento</h3><ul class="steps">${p.criteria.map((c) => html`<li>${c}</li>`)}</ul></div>
      <div class="card"><h3>${icon('alert')} Errori comuni</h3><ul class="steps">${p.errors.map((c) => html`<li>${c}</li>`)}</ul></div>
      <div class="card"><h3>${icon('star')} Risultato finale</h3><p style="margin:0">${p.result}</p></div>
      <div class="card"><h3>${icon('code')} Pubblicarlo su GitHub</h3><p style="margin:0 0 8px">${p.github}</p><details class="fold"><summary>${icon('right', 'i-sm')} Procedura generale</summary>${githubSteps()}</details></div>
    </div>
  `);
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'bm') { await toggleBookmark({ id: 'project:' + id, type: 'progetto', label: p.title, sub: p.id, url: `#/project/${id}` }); return template(el, id); }
    if (b.dataset.act === 'start') {
      const rec = { id: uid('p'), templateId: id, title: p.title, status: 'in-corso', startedAt: isoDate(), completedAt: '', description: '', links: [], images: [], criteriaDone: {}, notes: '', createdAt: Date.now(), updatedAt: Date.now() };
      await db.put('projects', rec);
      emit('projects');
      toast('Progetto avviato: trovi la scheda in «I miei progetti».', { type: 'ok' });
      location.hash = `#/myproject/${rec.id}`;
    }
  });
}

export function githubSteps() {
  return html`<ol class="steps">
    <li>Crea un repository pubblico su GitHub con un nome chiaro (es. <code>calcolatore-subnet</code>).</li>
    <li>Aggiungi un file <code>README.md</code>: cosa fa il progetto, perché l'hai fatto, come si usa, cosa hai imparato, 1–3 immagini.</li>
    <li>Carica i file (dal sito: «Add file → Upload files», oppure con <code>git add</code>, <code>git commit</code>, <code>git push</code>).</li>
    <li>Mai pubblicare password, chiavi, indirizzi IP pubblici o dati di clienti e datori di lavoro.</li>
    <li>Metti il link nel tuo progetto qui e, quando sarà pronto, nel CV e su LinkedIn.</li>
  </ol>`;
}

async function compress(file) {
  const bmp = await createImageBitmap(file);
  const max = 1600;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b), 'image/jpeg', 0.82));
}

async function record(el, id, query) {
  const isNew = id === 'new';
  let r = isNew ? { id: uid('p'), templateId: null, title: '', status: 'in-corso', startedAt: isoDate(), completedAt: '', description: '', links: [], images: [], criteriaDone: {}, notes: '', createdAt: Date.now(), updatedAt: Date.now() } : await db.get('projects', id);
  if (!r) { el.innerHTML = String(emptyState('folder', 'Progetto non trovato.')); return; }
  const tpl = r.templateId ? content.projectById[r.templateId] : null;
  const imgs = [];
  for (const imgId of r.images || []) {
    const im = await db.get('images', imgId);
    if (im?.blob) { const u = URL.createObjectURL(im.blob); objectUrls.push(u); imgs.push({ id: imgId, url: u, name: im.name }); }
  }
  el.dataset.title = r.title || 'Nuovo progetto';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="crumbs"><a href="#/projects?tab=miei">I miei progetti</a>${icon('right', 'i-sm')}<span>${tpl ? tpl.id : 'Progetto libero'}</span></div>
    <div class="card">
      <label class="field"><span>Titolo</span><input type="text" id="p-title" value="${r.title}" placeholder="Nome del progetto"></label>
      <div class="grid grid-3">
        <label class="field"><span>Stato</span><select id="p-status">${Object.entries(STATUS).map(([k, [v]]) => html`<option value="${k}" ${raw(r.status === k ? 'selected' : '')}>${v}</option>`)}</select></label>
        <label class="field"><span>Iniziato il</span><input type="date" id="p-start" value="${r.startedAt || ''}"></label>
        <label class="field"><span>Completato il</span><input type="date" id="p-end" value="${r.completedAt || ''}"></label>
      </div>
      <label class="field"><span>Descrizione (cosa hai fatto, cosa hai imparato, problemi risolti)</span><textarea id="p-desc" rows="6">${r.description}</textarea></label>
      ${tpl ? html`<div class="field"><span>Criteri di completamento</span>${tpl.criteria.map((c, k) => html`<label class="check" style="margin:4px 0"><input type="checkbox" data-crit="${k}" ${raw(r.criteriaDone?.[k] ? 'checked' : '')}> ${c}</label>`)}</div>` : ''}
      <div class="field"><span>Link (GitHub, documenti, video)</span>
        <div id="p-links">${(r.links || []).map((l, k) => html`<div class="row" style="margin-bottom:6px"><a href="${l.url}" target="_blank" rel="noopener noreferrer" class="grow ellipsis" style="flex:1">${l.label || l.url}</a><button class="icon-btn" data-del-link="${k}" aria-label="Rimuovi link">${icon('trash')}</button></div>`)}</div>
        <div class="row"><input type="text" id="p-link-label" placeholder="Etichetta (es. Repository GitHub)" style="flex:1;min-width:160px"><input type="url" id="p-link-url" placeholder="https://…" style="flex:2;min-width:200px"><button class="btn btn-sm" data-act="add-link">${icon('plus', 'i-sm')} Aggiungi</button></div>
      </div>
      <div class="field"><span>Immagini (foto del montaggio, schermate, schemi)</span>
        ${imgs.length ? html`<div class="thumbs">${imgs.map((im) => html`<figure><a href="${im.url}" target="_blank" rel="noopener"><img src="${im.url}" alt="${im.name || 'Immagine del progetto'}"></a><button class="icon-btn" data-del-img="${im.id}" aria-label="Elimina immagine" style="background:var(--surface)">${icon('trash', 'i-sm')}</button></figure>`)}</div>` : html`<p class="faint" style="margin:0">Nessuna immagine.</p>`}
        <label class="btn btn-sm" style="margin-top:8px;align-self:flex-start">${icon('image', 'i-sm')} Aggiungi immagini<input type="file" id="p-img" accept="image/*" multiple hidden></label>
        <span class="faint" style="font-size:.8rem">Le immagini vengono ridotte e salvate nel dispositivo; sono incluse nel backup.</span>
      </div>
      <label class="field"><span>Note personali</span><textarea id="p-notes" rows="3">${r.notes || ''}</textarea></label>
      <div class="row">
        <button class="btn btn-primary" data-act="save">${icon('check', 'i-sm')} Salva</button>
        ${tpl ? html`<a class="btn btn-ghost" href="#/project/${tpl.id}">Istruzioni del progetto</a>` : ''}
        <span class="spacer"></span>
        ${isNew ? '' : html`<button class="btn btn-ghost" data-act="del" style="color:var(--danger)">${icon('trash', 'i-sm')} Elimina</button>`}
      </div>
    </div>
  `);
  const $ = (s) => root.querySelector(s);
  const collect = () => {
    const crit = {};
    root.querySelectorAll('[data-crit]').forEach((c) => { if (c.checked) crit[c.dataset.crit] = true; });
    return { ...r, title: $('#p-title').value.trim() || (tpl ? tpl.title : 'Progetto senza titolo'), status: $('#p-status').value, startedAt: $('#p-start').value, completedAt: $('#p-end').value, description: $('#p-desc').value, notes: $('#p-notes').value, criteriaDone: crit, updatedAt: Date.now() };
  };
  const persist = async (msg) => {
    r = collect();
    if (r.status === 'completato' && !r.completedAt) r.completedAt = isoDate();
    await db.put('projects', r);
    emit('projects');
    if (msg) toast(msg, { type: 'ok' });
  };
  $('#p-img').addEventListener('change', async (e) => {
    const files = [...e.target.files];
    if (!files.length) return;
    r = collect();
    for (const f of files) {
      try {
        const blob = await compress(f);
        const imgId = uid('img');
        await db.put('images', { id: imgId, projectId: r.id, name: f.name, blob, createdAt: Date.now() });
        r.images = [...(r.images || []), imgId];
      } catch (err) { toast(`Immagine non caricata: ${f.name}`, { type: 'error' }); }
    }
    await db.put('projects', r);
    toast(`${files.length} immagini aggiunte.`, { type: 'ok' });
    if (isNew) location.hash = `#/myproject/${r.id}`; else record(el, r.id, query);
  });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act],[data-del-link],[data-del-img]');
    if (!b) return;
    if (b.dataset.delLink != null) { r = collect(); r.links.splice(Number(b.dataset.delLink), 1); await db.put('projects', r); return record(el, r.id, query); }
    if (b.dataset.delImg) {
      r = collect();
      r.images = r.images.filter((x) => x !== b.dataset.delImg);
      await db.del('images', b.dataset.delImg);
      await db.put('projects', r);
      return record(el, r.id, query);
    }
    switch (b.dataset.act) {
      case 'add-link': {
        const url = $('#p-link-url').value.trim();
        if (!/^https?:\/\//.test(url)) { toast('Inserisci un indirizzo che inizi con https://'); return; }
        r = collect();
        r.links = [...(r.links || []), { label: $('#p-link-label').value.trim(), url }];
        await db.put('projects', r);
        if (isNew) location.hash = `#/myproject/${r.id}`; else record(el, r.id, query);
        break;
      }
      case 'save': await persist('Progetto salvato.'); if (isNew) location.hash = `#/myproject/${r.id}`; break;
      case 'del': {
        const ok = await dialog({ title: 'Eliminare il progetto?', body: esc('Verranno eliminate anche le immagini allegate.'), confirmLabel: 'Elimina', danger: true });
        if (!ok) return;
        for (const im of r.images || []) await db.del('images', im);
        await db.del('projects', r.id);
        emit('projects');
        toast('Progetto eliminato.');
        location.hash = '#/projects?tab=miei';
        break;
      }
      default: break;
    }
  });
}
