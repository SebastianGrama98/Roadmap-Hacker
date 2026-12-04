// views/notes.js — appunti personali e dubbi: crea, modifica, organizza, cerca, esporta in Markdown.

import { content } from '../content.js';
import { db } from '../db.js';
import { renderMarkdown } from '../markdown.js';
import { notesToMarkdown } from '../backup.js';
import { artDate, html, raw, icon, esc, fmtDateTime, emptyState, mount, toast, dialog, uid, download, isoDate, emit } from '../ui.js';

export async function render(el, segs, query) {
  if (segs[0]) return editor(el, segs[0], query);
  const all = (await db.all('notes')).sort((a, b) => b.updatedAt - a.updatedAt);
  const type = query.get('type') || 'tutti';
  const cat = query.get('cat') || '';
  const q = (query.get('q') || '').toLowerCase();
  let shown = all;
  if (type !== 'tutti') shown = shown.filter((n) => n.type === type);
  if (cat) shown = shown.filter((n) => n.cat === cat);
  if (q) shown = shown.filter((n) => `${n.title} ${n.body}`.toLowerCase().includes(q));
  const openDoubts = all.filter((n) => n.type === 'dubbio' && !n.resolved).length;

  el.dataset.title = 'Appunti e dubbi';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head">
      <div><h2>Appunti e dubbi</h2><p>Scrivi con parole tue: è il modo migliore per fissare i concetti. I dubbi aperti sono le domande da chiarire.</p></div>
      <div class="row"><a class="btn btn-primary" href="#/notes/new">${icon('plus', 'i-sm')} Nuovo appunto</a><button class="btn" data-act="export">${icon('download', 'i-sm')} Esporta in Markdown</button></div>
    </div>
    <div class="chips" style="margin-bottom:10px">
      ${[['tutti', 'Tutti'], ['appunto', 'Appunti'], ['dubbio', `Dubbi (${openDoubts} aperti)`]].map(([k, v]) => html`<button class="chip ${type === k ? 'active' : ''}" data-type="${k}">${v}</button>`)}
    </div>
    <div class="row" style="margin-bottom:16px">
      <div class="search-box" style="flex:1;min-width:220px;margin:0"><input type="search" id="nq" value="${query.get('q') || ''}" placeholder="Cerca negli appunti">${icon('search')}</div>
      <select id="ncat" style="max-width:260px"><option value="">Tutte le categorie</option>${content.curriculum.categories.map((c) => html`<option value="${c.id}" ${raw(cat === c.id ? 'selected' : '')}>${c.id} · ${c.name}</option>`)}</select>
    </div>
    ${shown.length ? html`<div class="stack">${shown.map((n) => noteCard(n))}</div>` : emptyState('note', all.length ? 'Nessun appunto corrisponde ai filtri.' : 'Ancora nessun appunto. Puoi scriverli anche in fondo a ogni lezione.')}
  `);

  const go = (patch) => {
    const p = new URLSearchParams({ type, cat, q: query.get('q') || '', ...patch });
    for (const [k, v] of [...p.entries()]) if (!v || v === 'tutti') p.delete(k);
    location.hash = `#/notes${p.toString() ? '?' + p : ''}`;
  };
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-type],[data-act]');
    if (!b) return;
    if (b.dataset.type) return go({ type: b.dataset.type });
    if (b.dataset.act === 'export') {
      const list = all;
      if (!list.length) { toast('Non ci sono appunti da esportare.'); return; }
      download(`appunti-accademia-${isoDate()}.md`, notesToMarkdown(list), 'text/markdown');
      toast(`Esportati ${list.length} appunti in Markdown.`, { type: 'ok' });
    }
  });
  root.querySelector('#ncat').addEventListener('change', (e) => go({ cat: e.target.value }));
  let t;
  root.querySelector('#nq').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => go({ q: e.target.value.trim() }), 450); });
}

function noteCard(n) {
  const lesson = n.lessonId ? content.lessonById[n.lessonId] : null;
  const topic = n.topicId ? content.topicById[n.topicId] : null;
  return html`<a class="card card-link" href="#/notes/${n.id}">
    <div class="row between"><b>${n.title || 'Senza titolo'}</b><span class="row" style="gap:6px">${n.type === 'dubbio' ? html`<span class="badge ${n.resolved ? 'ok' : 'warn'}">${n.resolved ? 'Dubbio risolto' : 'Dubbio aperto'}</span>` : html`<span class="badge">Appunto</span>`}${n.cat ? html`<span class="badge">${n.cat}</span>` : ''}</span></div>
    <p class="muted" style="margin:6px 0 4px;font-size:.92rem">${(n.body || '').replace(/[#*`>|]/g, '').slice(0, 180)}${(n.body || '').length > 180 ? '…' : ''}</p>
    <div class="faint" style="font-size:.8rem">${lesson ? `Lezione: ${lesson.title} · ` : topic ? `Argomento: ${topic.name} · ` : ''}${fmtDateTime(n.updatedAt)}</div>
  </a>`;
}

async function editor(el, id, query) {
  const isNew = id === 'new';
  let n = isNew ? null : await db.get('notes', id);
  if (!isNew && !n) { el.innerHTML = String(emptyState('note', 'Appunto non trovato.', '<a class="btn" href="#/notes">Torna agli appunti</a>')); return; }
  if (isNew) {
    const lessonId = query.get('lesson') || '';
    const topicId = query.get('topic') || '';
    const cat = lessonId ? content.lessonById[lessonId]?.category : topicId ? content.topicById[topicId]?.cat : '';
    n = { id: uid('n'), title: '', body: '', type: query.get('type') || 'appunto', resolved: false, cat: cat || '', lessonId, topicId, createdAt: Date.now(), updatedAt: Date.now() };
  }
  el.dataset.title = isNew ? 'Nuovo appunto' : n.title || 'Appunto';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="crumbs"><a href="#/notes">Appunti e dubbi</a>${icon('right', 'i-sm')}<span>${isNew ? 'Nuovo' : 'Modifica'}</span></div>
    <div class="card">
      <label class="field"><span>Titolo</span><input type="text" id="n-title" value="${n.title}" placeholder="Di cosa parla questo appunto?"></label>
      <div class="grid grid-3">
        <label class="field"><span>Tipo</span><select id="n-type"><option value="appunto" ${raw(n.type === 'appunto' ? 'selected' : '')}>Appunto</option><option value="dubbio" ${raw(n.type === 'dubbio' ? 'selected' : '')}>Dubbio da chiarire</option></select></label>
        <label class="field"><span>Categoria</span><select id="n-cat"><option value="">Nessuna</option>${content.curriculum.categories.map((c) => html`<option value="${c.id}" ${raw(n.cat === c.id ? 'selected' : '')}>${c.id} · ${c.name}</option>`)}</select></label>
        <label class="field"><span>Collegato alla lezione</span><select id="n-lesson"><option value="">Nessuna</option>${content.lessons.map((l) => html`<option value="${l.id}" ${raw(n.lessonId === l.id ? 'selected' : '')}>${l.title}</option>`)}</select></label>
      </div>
      <label class="field"><span>Collegato all'argomento</span><select id="n-topic"><option value="">Nessuno</option>${content.curriculum.categories.map((c) => html`<optgroup label="${c.id} · ${c.name}">${(content.topicsByCat[c.id] || []).map((t) => html`<option value="${t.id}" ${raw(n.topicId === t.id ? 'selected' : '')}>${t.id} · ${t.name}</option>`)}</optgroup>`)}</select></label>
      <label class="check" id="n-res-wrap" ${raw(n.type === 'dubbio' ? '' : 'hidden')}><input type="checkbox" id="n-resolved" ${raw(n.resolved ? 'checked' : '')}> Dubbio risolto</label>
      <div class="tabs" style="margin-top:12px"><button class="tab active" data-tab="edit">Scrivi</button><button class="tab" data-tab="preview">Anteprima</button></div>
      <textarea id="n-body" rows="14" placeholder="Scrivi qui. Puoi usare il Markdown: **grassetto**, \`codice\`, elenchi con -, titoli con ##">${n.body}</textarea>
      <div class="md" id="n-preview" hidden></div>
      <div class="row" style="margin-top:12px">
        <button class="btn btn-primary" data-act="save">${icon('check', 'i-sm')} Salva</button>
        <a class="btn btn-ghost" href="#/notes">Chiudi</a>
        <span class="spacer"></span>
        <button class="btn btn-ghost" data-act="md">${icon('download', 'i-sm')} Esporta .md</button>
        ${isNew ? '' : html`<button class="btn btn-ghost" data-act="del" style="color:var(--danger)">${icon('trash', 'i-sm')} Elimina</button>`}
      </div>
      <p class="faint" style="font-size:.8rem;margin:10px 0 0">${isNew ? 'Nuovo appunto' : `Creato ${artDate('il', n.createdAt, fmtDateTime)} · ultima modifica ${artDate('il', n.updatedAt, fmtDateTime)}`}</p>
    </div>
  `);
  const $ = (s) => root.querySelector(s);
  $('#n-type').addEventListener('change', (e) => { $('#n-res-wrap').hidden = e.target.value !== 'dubbio'; });
  $('#n-lesson').addEventListener('change', (e) => { const l = content.lessonById[e.target.value]; if (l && !$('#n-cat').value) $('#n-cat').value = l.category; });
  const collect = () => ({
    ...n, title: $('#n-title').value.trim(), body: $('#n-body').value, type: $('#n-type').value, cat: $('#n-cat').value,
    lessonId: $('#n-lesson').value, topicId: $('#n-topic').value, resolved: $('#n-resolved').checked, updatedAt: Date.now(),
  });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act],[data-tab]');
    if (!b) return;
    if (b.dataset.tab) {
      root.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('active', x === b));
      const prev = b.dataset.tab === 'preview';
      $('#n-body').hidden = prev;
      $('#n-preview').hidden = !prev;
      if (prev) $('#n-preview').innerHTML = renderMarkdown($('#n-body').value || '*Niente da mostrare.*').html;
      return;
    }
    if (b.dataset.act === 'save') {
      const rec = collect();
      if (!rec.title && !rec.body.trim()) { toast('L\'appunto è vuoto.'); return; }
      if (!rec.title) rec.title = rec.body.trim().split('\n')[0].replace(/^#+\s*/, '').slice(0, 80);
      await db.put('notes', rec);
      emit('notes');
      toast('Appunto salvato.', { type: 'ok' });
      location.hash = `#/notes/${rec.id}`;
      if (!isNew) editor(el, rec.id, query);
    }
    if (b.dataset.act === 'md') {
      const rec = collect();
      download(`${(rec.title || 'appunto').replace(/[^\w\-àèéìòù ]+/gi, '').trim().replace(/\s+/g, '-').toLowerCase() || 'appunto'}.md`, notesToMarkdown([rec]), 'text/markdown');
    }
    if (b.dataset.act === 'del') {
      const ok = await dialog({ title: 'Eliminare questo appunto?', body: esc('L\'operazione non si può annullare (a meno di ripristinare un backup).'), confirmLabel: 'Elimina', danger: true });
      if (!ok) return;
      await db.del('notes', n.id);
      emit('notes');
      toast('Appunto eliminato.');
      location.hash = '#/notes';
    }
  });
}
