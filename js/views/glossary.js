// views/glossary.js — dizionario tecnico italiano/inglese.

import { content, lessonUrl } from '../content.js';
import { addGlossaryCard } from '../srs.js';
import { db } from '../db.js';
import { inline } from '../markdown.js';
import { html, raw, icon, mount, toast, emptyState } from '../ui.js';

const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export async function render(el, segs, query) {
  const q = query.get('q') || '';
  const cat = query.get('cat') || '';
  const inSrs = new Set((await db.all('srs')).filter((c) => c.deck === 'glossario').map((c) => c.id));
  const all = [...content.glossary].sort((a, b) => fold(a.it).localeCompare(fold(b.it)));
  const cats = [...new Set(all.map((g) => g.cat))].sort();
  el.dataset.title = 'Glossario';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head"><div><h2>Glossario italiano/inglese</h2><p>${all.length} termini con spiegazione ed esempio. Nel lavoro si usano spesso le parole inglesi: imparale insieme a quelle italiane.</p></div></div>
    <div class="search-box"><input type="search" id="gq" value="${q}" placeholder="Cerca un termine (italiano o inglese)">${icon('search')}</div>
    <div class="chips" style="margin-bottom:12px"><button class="chip ${cat ? '' : 'active'}" data-cat="">Tutte</button>${cats.map((c) => html`<button class="chip ${cat === c ? 'active' : ''}" data-cat="${c}">${c} · ${content.catById[c]?.name || c}</button>`)}</div>
    <div class="letters" id="letters"></div>
    <div class="grid grid-2" id="terms"></div>
  `);
  const termsBox = root.querySelector('#terms');
  const lettersBox = root.querySelector('#letters');
  let curCat = cat;
  function paint() {
    const f = fold(root.querySelector('#gq').value.trim());
    const list = all.filter((g) => (!curCat || g.cat === curCat) && (!f || fold(`${g.it} ${g.en} ${g.def}`).includes(f)));
    const letters = [...new Set(list.map((g) => fold(g.it)[0].toUpperCase()))];
    lettersBox.innerHTML = letters.map((l) => `<a href="#" data-letter="${l}">${l}</a>`).join('');
    termsBox.innerHTML = list.length ? String(html`${list.map((g) => html`<div class="card term" id="t-${g.id}" data-first="${fold(g.it)[0].toUpperCase()}">
      <div class="row between" style="align-items:flex-start"><div><h3>${g.it}</h3><div class="en">${g.en}</div></div><span class="badge">${g.cat}</span></div>
      <p style="margin:8px 0 0">${raw(inline(g.def))}</p>
      ${g.ex ? html`<div class="ex">${raw(inline(g.ex))}</div>` : ''}
      <div class="row" style="margin-top:10px">
        ${g.lesson && content.lessonById[g.lesson] ? html`<a class="btn btn-sm btn-ghost" href="${lessonUrl(g.lesson)}">${icon('book', 'i-sm')} Lezione</a>` : ''}
        ${inSrs.has('glo-' + g.id) ? html`<span class="badge ok">${icon('check', 'i-sm')} Nel ripasso</span>` : html`<button class="btn btn-sm btn-ghost" data-srs="${g.id}">${icon('repeat', 'i-sm')} Aggiungi al ripasso</button>`}
      </div>
    </div>`)}`) : String(emptyState('glossary', 'Nessun termine trovato.'));
  }
  paint();
  root.querySelector('#gq').addEventListener('input', paint);
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-cat],[data-letter],[data-srs]');
    if (!b) return;
    if (b.dataset.cat !== undefined && b.matches('[data-cat]')) {
      curCat = b.dataset.cat;
      root.querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('active', x === b));
      paint();
    } else if (b.dataset.letter) {
      e.preventDefault();
      termsBox.querySelector(`[data-first="${b.dataset.letter}"]`)?.scrollIntoView({ block: 'start' });
    } else if (b.dataset.srs) {
      const g = content.glossary.find((x) => x.id === b.dataset.srs);
      if (await addGlossaryCard(g)) { inSrs.add('glo-' + g.id); toast(`«${g.it}» aggiunto al ripasso.`, { type: 'ok' }); paint(); }
    }
  });
}
