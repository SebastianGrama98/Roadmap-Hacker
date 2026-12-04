// views/search.js — ricerca globale: lezioni (per sezione), argomenti, glossario, appunti, progetti, risorse.

import { content, loadSearchIndex, lessonUrl } from '../content.js';
import { db } from '../db.js';
import { html, raw, icon, esc, mount, emptyState } from '../ui.js';

const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function snippet(text, terms) {
  const t = String(text || '');
  const f = fold(t);
  let pos = -1;
  for (const term of terms) { pos = f.indexOf(term); if (pos >= 0) break; }
  const start = Math.max(0, pos - 60);
  let s = (start > 0 ? '…' : '') + t.slice(start, start + 180) + (t.length > start + 180 ? '…' : '');
  s = esc(s);
  for (const term of terms) {
    if (term.length < 2) continue;
    const re = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    s = s.replace(re, '<mark>$1</mark>');
  }
  return raw(s);
}

export async function render(el, segs, query) {
  const q = (query.get('q') || '').trim();
  el.dataset.title = 'Cerca';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="search-box"><input type="search" id="sq" value="${q}" placeholder="Cerca in lezioni, argomenti, glossario, appunti, progetti, risorse" autofocus>${icon('search')}</div>
    <div id="results"></div>
  `);
  const input = root.querySelector('#sq');
  const box = root.querySelector('#results');
  input.focus();
  let t;
  input.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      history.replaceState(null, '', `#/search${input.value.trim() ? '?q=' + encodeURIComponent(input.value.trim()) : ''}`);
      run(input.value.trim(), box);
    }, 250);
  });
  await run(q, box);
}

async function run(q, box) {
  if (q.length < 2) {
    box.innerHTML = String(html`<p class="muted">Scrivi almeno 2 lettere. Esempi: <a href="#/search?q=subnet">subnet</a>, <a href="#/search?q=permessi">permessi</a>, <a href="#/search?q=dns">dns</a>, <a href="#/search?q=powershell">powershell</a>.</p>`);
    return;
  }
  const terms = fold(q).split(/\s+/).filter(Boolean);
  const match = (...fields) => { const f = fold(fields.join(' ')); return terms.every((x) => f.includes(x)); };
  // pertinenza: un termine nel titolo pesa più di uno nel testo; a parità resta l'ordine del percorso
  const count = (hay, term) => { let n = 0, i = 0; while ((i = hay.indexOf(term, i)) >= 0) { n++; i += term.length; } return n; };
  const score = (fields) => terms.reduce((acc, t) => acc + fields.reduce((a, [txt, w, cap]) => a + Math.min(count(fold(txt), t), cap) * w, 0), 0);
  const rank = (list, fields) => list.map((x, i) => ({ x, i, sc: score(fields(x)) })).sort((a, b) => b.sc - a.sc || a.i - b.i).map((r) => r.x);
  const [index, notes, recs] = await Promise.all([loadSearchIndex(), db.all('notes'), db.all('projects')]);

  const groups = [];
  const lessonHits = rank(index.filter((s) => match(s.title, s.section, s.text)), (s) => [[s.title, 10, 1], [s.section, 6, 1], [s.text, 1, 5]]).slice(0, 25);
  groups.push(['Lezioni', 'book', lessonHits.map((s) => ({ url: lessonUrl(s.id, s.at), title: s.section ? `${s.title} › ${s.section}` : s.title, snip: snippet(s.text, terms) }))]);
  groups.push(['Argomenti', 'layers', rank(content.curriculum.topics.filter((x) => match(x.id, x.name, x.desc, x.objective)), (x) => [[x.id, 10, 1], [x.name, 6, 1], [x.desc, 1, 3], [x.objective, 1, 2]]).slice(0, 20).map((x) => ({ url: `#/topic/${x.id}`, title: `${x.id} · ${x.name}`, snip: snippet(x.desc, terms) }))]);
  groups.push(['Glossario', 'glossary', rank(content.glossary.filter((g) => match(g.it, g.en, g.def)), (g) => [[g.it, 8, 1], [g.en, 6, 1], [g.def, 1, 3]]).slice(0, 15).map((g) => ({ url: `#/glossary?q=${encodeURIComponent(g.it)}`, title: `${g.it} (${g.en})`, snip: snippet(g.def, terms) }))]);
  groups.push(['Appunti', 'note', notes.filter((n) => match(n.title, n.body)).slice(0, 15).map((n) => ({ url: `#/notes/${n.id}`, title: n.title || 'Senza titolo', snip: snippet(n.body, terms) }))]);
  groups.push(['Progetti', 'folder', [
    ...content.projects.filter((p) => match(p.id, p.title, p.objective)).map((p) => ({ url: `#/project/${p.id}`, title: `${p.id} · ${p.title}`, snip: snippet(p.objective, terms) })),
    ...recs.filter((r) => match(r.title, r.description)).map((r) => ({ url: `#/myproject/${r.id}`, title: `Il mio progetto: ${r.title}`, snip: snippet(r.description, terms) })),
  ].slice(0, 15)]);
  groups.push(['Risorse', 'link', content.resources.filter((r) => match(r.title, r.desc)).slice(0, 12).map((r) => ({ url: r.url, ext: true, title: r.title, snip: snippet(r.desc, terms) }))]);

  const total = groups.reduce((a, g) => a + g[2].length, 0);
  if (!total) { box.innerHTML = String(emptyState('search', `Nessun risultato per «${q}».`)); return; }
  box.innerHTML = String(html`<p class="muted">${total} risultati per «${q}»</p>${groups.filter((g) => g[2].length).map(([name, ic, items]) => html`
    <h3 class="section-title">${icon(ic)} ${name} <span class="faint">${items.length}</span></h3>
    <div class="card"><div class="list">${items.map((it) => html`<a class="list-item" href="${it.url}" ${it.ext ? raw('target="_blank" rel="noopener noreferrer"') : ''}><span class="grow"><span class="title" style="display:block">${it.title}</span><span class="sub">${it.snip}</span></span>${icon(it.ext ? 'ext' : 'right', 'i-sm')}</a>`)}</div></div>`)}`);
}
