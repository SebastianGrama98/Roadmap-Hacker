// views/lesson.js — lettore delle lezioni: indice, segnalibro automatico, esercizi, verifiche, appunti.

import { content, fetchLessonMarkdown, lessonUrl } from '../content.js';
import { renderMarkdown, inline } from '../markdown.js';
import { mountQuiz } from '../components/quiz.js';
import { db } from '../db.js';
import { lessonRec, updateLesson, saveReadingPos, getReadingPos, startTimer, timerState } from '../progress.js';
import { addLessonCards } from '../srs.js';
import { getSettings, setSettings } from '../settings.js';
import { toggleBookmark, isBookmarked, allBookmarks } from './bookmarks.js';
import { html, raw, icon, esc, toast, dialog, debounce, mount, uid, levelBadge, emit, fmtDateTime } from '../ui.js';

let cleanups = [];
export function destroy() {
  cleanups.forEach((f) => { try { f(); } catch (e) { /* ignorato */ } });
  cleanups = [];
  document.getElementById('read-progress')?.classList.remove('on');
}

const STATUS = { nuova: ['Da iniziare', ''], 'in-corso': ['In corso', 'warn'], completata: ['Completata', 'ok'], approfondire: ['Da approfondire', 'blue'] };

export async function render(el, segs, query) {
  destroy();
  const id = segs[0];
  const L = content.lessonById[id];
  if (!L) { el.innerHTML = '<div class="empty"><p>Lezione non trovata.</p><a class="btn" href="#/roadmap">Roadmap</a></div>'; return; }
  const md = await fetchLessonMarkdown(id);
  const { html: body, toc } = renderMarkdown(md);
  let rec = await lessonRec(id);
  if (rec.status === 'nuova') rec = await updateLesson(id, { status: 'in-corso' });
  const pos = await getReadingPos(id);
  const s = getSettings();
  const cat = content.catById[L.category];
  const topics = L.topics.map((t) => content.topicById[t]).filter(Boolean);
  const idx = content.lessons.findIndex((x) => x.id === id);
  const prev = content.lessons[idx - 1];
  const next = content.lessons[idx + 1];
  const bmLesson = await isBookmarked('lesson:' + id);
  const at = query.get('at');

  el.dataset.title = L.title;
  const root = mount(el);
  const [stLabel, stCls] = STATUS[rec.status] || STATUS.nuova;
  root.innerHTML = String(html`
    <div class="reader ${toc.length ? 'with-toc' : ''} ${s.verifyMode ? 'verify-on' : ''}">
      <div class="reader-main">
        <div class="lesson-head">
          <div class="crumbs"><a href="#/roadmap">Roadmap</a>${icon('right', 'i-sm')}<span>${L.category} · ${cat.name}</span>${topics[0] ? html`${icon('right', 'i-sm')}<a href="#/topic/${topics[0].id}">${topics[0].name}</a>` : ''}</div>
          <h2>${L.title}</h2>
          <div class="lesson-meta">
            ${levelBadge(L.level)}
            <span class="badge">${icon('book', 'i-sm')} ${L.readMinutes} min di lettura</span>
            <span class="badge">${icon('clock', 'i-sm')} ${L.minutes} min con il laboratorio</span>
            <span class="badge ${stCls}" id="lesson-status">${stLabel}</span>
          </div>
        </div>
        <div class="reader-tools" role="toolbar" aria-label="Strumenti di lettura">
          ${toc.length ? html`<button class="btn btn-ghost btn-sm only-mobile" data-act="toc" aria-label="Indice">${icon('list', 'i-sm')}</button>` : ''}
          <button class="btn btn-ghost btn-sm" data-act="font-" aria-label="Testo più piccolo">A−</button>
          <button class="btn btn-ghost btn-sm" data-act="font+" aria-label="Testo più grande">A+</button>
          <span class="sep"></span>
          <button class="btn btn-ghost btn-sm ${bmLesson ? 'on' : ''}" data-act="bm" title="Salva la lezione nei segnalibri">${icon('bookmark', 'i-sm')}<span class="lbl-wide">${bmLesson ? 'Salvata' : 'Salva'}</span></button>
          <button class="btn btn-ghost btn-sm" data-act="point" title="Segnalibro sul punto in cui sei">${icon('flag', 'i-sm')}<span class="lbl-wide">Segna questo punto</span></button>
          <span class="sep"></span>
          <button class="btn btn-ghost btn-sm" data-act="verify" aria-pressed="${s.verifyMode ? 'true' : 'false'}" title="Nasconde suggerimenti e blocca le soluzioni finché non provi">${icon('lock', 'i-sm')}<span>${s.verifyMode ? 'Verifica: ON' : 'Verifica: OFF'}</span></button>
          <button class="btn btn-ghost btn-sm" data-act="notes" title="Appunti di questa lezione">${icon('note', 'i-sm')}<span class="lbl-wide">Appunti</span></button>
          ${timerState() ? '' : html`<button class="btn btn-ghost btn-sm" data-act="timer" title="Avvia il cronometro di studio">${icon('play', 'i-sm')}<span class="lbl-wide">Cronometro</span></button>`}
        </div>
        ${pos && pos.ratio > 0.04 && !at ? html`<div class="resume" id="resume"><span>${icon('bookmark', 'i-sm')} Eri arrivato al ${Math.round(pos.ratio * 100)}%${pos.headingText ? html` · «${pos.headingText}»` : ''}</span><button class="btn btn-primary btn-sm" data-act="resume">Riprendi da dove ero rimasto</button></div>` : ''}
        ${L.objectives.length ? html`<div class="card flat" style="margin-bottom:18px"><h3>${icon('target')} Alla fine di questa lezione saprai</h3><ul style="margin:0;padding-left:1.2em">${L.objectives.map((o) => html`<li>${o}</li>`)}</ul></div>` : ''}
        <article class="md" id="lesson-body">${raw(body)}</article>
        <div class="lesson-end">
          <div class="card">
            <h3>${icon('check')} Hai finito?</h3>
            <p class="muted" style="font-size:.92rem">Segnala completata dopo esercizi, laboratorio e verifica: le schede della lezione entreranno nel ripasso. Se qualcosa non è chiaro, segnala «da approfondire» e scrivi il dubbio.</p>
            <div class="row">
              <button class="btn btn-primary" data-act="complete">${icon('check', 'i-sm')} ${rec.status === 'completata' ? 'Completata (aggiorna)' : 'Segna come completata'}</button>
              <button class="btn" data-act="deepen">${icon('help', 'i-sm')} Non mi è chiara: da approfondire</button>
            </div>
          </div>
          <div class="pager">
            ${prev ? html`<a href="${lessonUrl(prev.id)}"><small>${icon('left', 'i-sm')} Lezione precedente</small>${prev.title}</a>` : html`<span></span>`}
            ${next ? html`<a class="next" href="${lessonUrl(next.id)}"><small>Lezione successiva ${icon('right', 'i-sm')}</small>${next.title}</a>` : html`<a class="next" href="#/roadmap"><small>Fine delle lezioni disponibili</small>Torna alla Roadmap</a>`}
          </div>
          <section class="notes-panel" id="notes-panel"></section>
        </div>
      </div>
      ${toc.length ? html`<nav class="toc" aria-label="Indice della lezione"><h4>Indice</h4>${toc.map((h) => html`<a href="#" data-toc="${h.id}" class="l${h.level}">${raw(inline(h.text))}</a>`)}</nav>` : ''}
    </div>
  `);

  const article = root.querySelector('#lesson-body');

  // segnalibri sui titoli
  const bms = await allBookmarks();
  const pointSet = new Set(bms.filter((b) => b.type === 'punto').map((b) => b.id));
  article.querySelectorAll('h2[id], h3[id]').forEach((h) => {
    if (h.closest('.exercise')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hb' + (pointSet.has(`point:${id}:${h.id}`) ? ' on' : '');
    b.dataset.hb = h.id;
    b.title = 'Segnalibro su questa sezione';
    b.setAttribute('aria-label', 'Segnalibro su questa sezione');
    b.innerHTML = String(icon('bookmark', 'i-sm'));
    h.append(b);
  });

  // verifiche interattive
  article.querySelectorAll('.quiz-embed').forEach((box) => {
    const q = content.quizById[box.dataset.quiz];
    if (!q) { box.innerHTML = '<p class="faint">Verifica non trovata.</p>'; return; }
    const m = mountQuiz(box, q, {
      mode: s.verifyMode ? 'verifica' : 'allenamento',
      onFinish: async (r) => {
        const cur = await lessonRec(id);
        if (r.score != null && r.score >= 0.8 && cur.status !== 'completata') {
          toast(`Verifica superata (${Math.round(r.score * 100)}%). Vuoi segnare la lezione come completata?`, { action: () => complete(), actionLabel: 'Completa', timeout: 9000 });
        } else if (r.score != null && r.score < 0.7) {
          toast('Sotto il 70%: rileggi le sezioni sbagliate e riprova tra qualche giorno. L\'argomento andrà in «da ripassare».', { type: 'warn', timeout: 7000 });
        }
      },
    });
    cleanups.push(m.destroy);
  });

  // esercizi: ripristina tentativi e soluzioni già viste
  const attempts = Object.fromEntries((await db.all('attempts')).filter((a) => a.id.startsWith(id + ':')).map((a) => [a.id.slice(id.length + 1), a]));
  article.querySelectorAll('.exercise').forEach((ex) => {
    const a = attempts[ex.dataset.ex];
    if (!a) return;
    const ta = ex.querySelector('[data-ex-attempt]');
    if (ta && a.text) ta.value = a.text;
    const cb = ex.querySelector('[data-ex-done]');
    if (cb && a.done) { cb.checked = true; ex.classList.add('is-done'); }
    for (let k = 0; k < (a.hints || 0); k++) revealHint(ex);
    if (a.solution) revealSolution(ex);
  });

  async function saveAttempt(ex, patch) {
    const key = `${id}:${ex.dataset.ex}`;
    const cur = (await db.get('attempts', key)) || { id: key, text: '', done: false, hints: 0, solution: false };
    await db.put('attempts', { ...cur, ...patch, updatedAt: Date.now() });
  }
  const saveText = debounce((ex, text) => saveAttempt(ex, { text }), 600);

  root.addEventListener('input', (e) => {
    const ta = e.target.closest('[data-ex-attempt]');
    if (ta) saveText(ta.closest('.exercise'), ta.value);
  });
  root.addEventListener('change', async (e) => {
    const cb = e.target.closest('[data-ex-done]');
    if (!cb) return;
    const ex = cb.closest('.exercise');
    ex.classList.toggle('is-done', cb.checked);
    await saveAttempt(ex, { done: cb.checked });
  });

  // note della lezione
  const notesPanel = root.querySelector('#notes-panel');
  async function paintNotes() {
    const notes = (await db.all('notes')).filter((n) => n.lessonId === id).sort((a, b) => b.updatedAt - a.updatedAt);
    notesPanel.innerHTML = String(html`
      <h3 class="section-title">${icon('note')} I tuoi appunti su questa lezione</h3>
      ${notes.map((n) => html`<div class="note-mini"><div class="row between"><b>${n.title || 'Senza titolo'}</b><span class="row" style="gap:6px">${n.type === 'dubbio' ? html`<span class="badge ${n.resolved ? 'ok' : 'warn'}">${n.resolved ? 'Dubbio risolto' : 'Dubbio aperto'}</span>` : ''}<a class="btn btn-sm btn-ghost" href="#/notes/${n.id}">${icon('edit', 'i-sm')} Apri</a></span></div><div class="faint" style="font-size:.8rem">${fmtDateTime(n.updatedAt)}</div><div class="md">${raw(renderMarkdown((n.body || '').slice(0, 600)).html)}</div></div>`)}
      <div class="card flat">
        <label class="field"><span>Nuovo appunto (puoi usare il Markdown)</span><textarea id="qn-body" rows="3" placeholder="Scrivi con parole tue cosa hai capito, oppure un dubbio da chiarire"></textarea></label>
        <div class="row"><select id="qn-type" style="max-width:200px"><option value="appunto">Appunto</option><option value="dubbio">Dubbio da chiarire</option></select><button class="btn btn-primary btn-sm" data-act="qn-save">${icon('plus', 'i-sm')} Salva appunto</button></div>
      </div>`);
  }
  await paintNotes();

  // indice e scorrimento
  const tocLinks = [...root.querySelectorAll('[data-toc]')];
  const heads = toc.map((h) => root.querySelector('#' + CSS.escape(h.id))).filter(Boolean);
  const bar = document.getElementById('read-progress');
  bar.classList.add('on');
  let lastSaved = 0, lastMax = rec.readMax || 0, ticking = false;
  function ratioNow() {
    const r = article.getBoundingClientRect();
    const total = article.offsetHeight - window.innerHeight * 0.6;
    return Math.max(0, Math.min(1, (-r.top + window.innerHeight * 0.25) / Math.max(1, total)));
  }
  function currentHeading() {
    let cur = null;
    for (const h of heads) { if (h.getBoundingClientRect().top < 140) cur = h; else break; }
    return cur;
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (!article.isConnected) return;
      const ratio = ratioNow();
      bar.firstElementChild.style.width = `${(ratio * 100).toFixed(1)}%`;
      const h = currentHeading();
      tocLinks.forEach((a) => a.classList.toggle('active', !!h && a.dataset.toc === h.id));
      const now = Date.now();
      if (now - lastSaved > 1500) {
        lastSaved = now;
        saveReadingPos(id, { ratio, heading: h?.id || null, headingText: h ? h.textContent.trim() : null });
        if (ratio > lastMax + 0.05 || (ratio > 0.97 && lastMax < 0.97)) { lastMax = ratio; updateLesson(id, { readMax: ratio }); }
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  cleanups.push(() => window.removeEventListener('scroll', onScroll));

  function scrollToId(hid) {
    const t = root.querySelector('#' + CSS.escape(hid));
    if (t) { t.scrollIntoView({ block: 'start' }); return true; }
    return false;
  }
  if (at) requestAnimationFrame(() => scrollToId(at));
  else window.scrollTo(0, 0);

  async function complete() {
    rec = await updateLesson(id, { status: 'completata', readMax: Math.max(lastMax, rec.readMax || 0) });
    const added = await addLessonCards(id);
    emit('calendar');
    toast(added ? `Lezione completata: ${added} schede aggiunte al ripasso.` : 'Lezione segnata come completata.', { type: 'ok' });
    const st = root.querySelector('#lesson-status');
    if (st) { st.className = 'badge ok'; st.textContent = 'Completata'; }
  }

  root.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-act],[data-action],[data-toc],[data-hb]');
    if (!t) return;
    if (t.dataset.toc) { e.preventDefault(); scrollToId(t.dataset.toc); return; }
    if (t.dataset.hb) {
      const h = root.querySelector('#' + CSS.escape(t.dataset.hb));
      const on = await toggleBookmark({ id: `point:${id}:${t.dataset.hb}`, type: 'punto', label: h.textContent.trim(), sub: L.title, url: lessonUrl(id, t.dataset.hb) });
      t.classList.toggle('on', on);
      toast(on ? 'Segnalibro aggiunto su questa sezione.' : 'Segnalibro rimosso.');
      return;
    }
    const ex = t.closest('.exercise');
    switch (t.dataset.action || t.dataset.act) {
      case 'copy-code': {
        const code = t.closest('.code').querySelector('code').textContent;
        try { await navigator.clipboard.writeText(code); t.textContent = 'Copiato'; setTimeout(() => { t.textContent = 'Copia'; }, 1500); } catch (err) { toast('Copia non riuscita: seleziona il testo a mano.'); }
        break;
      }
      case 'hint': { const n = revealHint(ex); await saveAttempt(ex, { hints: n }); break; }
      case 'solution': {
        const ta = ex.querySelector('[data-ex-attempt]');
        if (ta && !ta.value.trim()) {
          const ok = await dialog({ title: 'Vuoi vedere la soluzione senza provare?', body: esc(getSettings().verifyMode ? 'Sei in modalità verifica: prima scrivi un tentativo, anche incompleto. Si impara molto di più sbagliando e poi correggendo.' : 'Si impara molto di più scrivendo prima un tentativo, anche sbagliato. Vuoi comunque vederla?'), confirmLabel: getSettings().verifyMode ? 'Ok, provo prima' : 'Mostra comunque', cancelLabel: getSettings().verifyMode ? '' : 'Provo prima' });
          if (!ok || getSettings().verifyMode) { ta.focus(); return; }
        }
        revealSolution(ex);
        await saveAttempt(ex, { solution: true });
        break;
      }
      case 'font-': case 'font+': {
        const f = Math.round(Math.min(1.4, Math.max(0.85, getSettings().fontScale + (t.dataset.act === 'font+' ? 0.08 : -0.08))) * 100) / 100;
        setSettings({ fontScale: f });
        break;
      }
      case 'bm': {
        const on = await toggleBookmark({ id: 'lesson:' + id, type: 'lezione', label: L.title, sub: cat.name, url: lessonUrl(id) });
        t.classList.toggle('on', on);
        t.querySelector('.lbl-wide').textContent = on ? 'Salvata' : 'Salva';
        toast(on ? 'Lezione salvata nei segnalibri.' : 'Lezione tolta dai segnalibri.');
        break;
      }
      case 'point': {
        const h = currentHeading();
        if (!h) { toast('Scorri fino a una sezione, poi salva il punto.'); return; }
        await toggleBookmark({ id: `point:${id}:${h.id}`, type: 'punto', label: h.textContent.trim(), sub: L.title, url: lessonUrl(id, h.id) }, true);
        h.querySelector('.hb')?.classList.add('on');
        toast(`Segnalibro salvato: «${h.textContent.trim()}».`, { type: 'ok' });
        break;
      }
      case 'verify': {
        setSettings({ verifyMode: !getSettings().verifyMode });
        toast(getSettings().verifyMode ? 'Modalità verifica attiva: niente suggerimenti, soluzioni solo dopo un tentativo, verifiche senza aiuti.' : 'Modalità verifica disattivata.');
        render(el, segs, query);
        break;
      }
      case 'notes': notesPanel.scrollIntoView({ block: 'start' }); notesPanel.querySelector('textarea')?.focus({ preventScroll: true }); break;
      case 'timer': startTimer(`Lezione: ${L.title}`); t.remove(); toast('Cronometro avviato.'); break;
      case 'resume': {
        if (!(pos.heading && scrollToId(pos.heading))) {
          const total = article.offsetHeight;
          window.scrollTo(0, article.offsetTop + total * pos.ratio - window.innerHeight * 0.25);
        }
        root.querySelector('#resume')?.remove();
        break;
      }
      case 'complete': await complete(); break;
      case 'deepen': {
        const v = await dialog({ title: 'Cosa non ti è chiaro?', body: esc('Scrivi il dubbio: finirà in «Appunti e dubbi» e la lezione resterà da approfondire, con le schede in ripasso più frequente.'), input: 'text', inputLabel: 'Il tuo dubbio', inputPlaceholder: 'Es. non capisco la differenza tra percorso assoluto e relativo', confirmLabel: 'Salva il dubbio' });
        if (v === null) return;
        rec = await updateLesson(id, { status: 'approfondire' });
        await addLessonCards(id);
        if (v.trim()) await saveNote({ title: v.trim().slice(0, 80), body: v.trim(), type: 'dubbio' });
        toast('Segnata da approfondire. Rileggi le sezioni difficili e guarda le risorse dell\'argomento.', { type: 'warn' });
        const st = root.querySelector('#lesson-status');
        if (st) { st.className = 'badge blue'; st.textContent = 'Da approfondire'; }
        await paintNotes();
        break;
      }
      case 'qn-save': {
        const bodyTxt = root.querySelector('#qn-body').value.trim();
        if (!bodyTxt) { toast('Scrivi qualcosa prima di salvare.'); return; }
        const type = root.querySelector('#qn-type').value;
        await saveNote({ title: bodyTxt.split('\n')[0].replace(/^#+\s*/, '').slice(0, 80), body: bodyTxt, type });
        toast('Appunto salvato.', { type: 'ok' });
        await paintNotes();
        break;
      }
      case 'toc': openTocSheet(toc, scrollToId); break;
      default: break;
    }
  });

  async function saveNote({ title, body: b, type }) {
    const now = Date.now();
    await db.put('notes', { id: uid('n'), title, body: b, type, resolved: false, cat: L.category, lessonId: id, topicId: L.topics[0] || null, createdAt: now, updatedAt: now });
    emit('notes');
  }
}

function revealHint(ex) {
  const hidden = [...ex.querySelectorAll('.ex-hint')];
  const next = hidden.find((h) => h.hidden);
  if (next) next.hidden = false;
  const shown = hidden.filter((h) => !h.hidden).length;
  const btn = ex.querySelector('[data-action="hint"]');
  if (btn) {
    if (shown >= hidden.length) btn.remove();
    else btn.querySelector('span').textContent = `Suggerimento (${shown + 1} di ${hidden.length})`;
  }
  return shown;
}
function revealSolution(ex) {
  const sol = ex.querySelector('.ex-solution');
  if (sol) sol.hidden = false;
  ex.querySelector('[data-action="solution"]')?.remove();
}

function openTocSheet(toc, go) {
  const back = document.createElement('div');
  back.className = 'sheet-backdrop';
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-label', 'Indice della lezione');
  sheet.innerHTML = `<div class="grabber"></div><h3 style="margin:0 0 8px">Indice</h3><div class="toc" style="display:block;position:static;max-height:none;border:0;padding:0">${toc.map((h) => `<a href="#" data-go="${esc(h.id)}" class="l${h.level}">${inline(h.text)}</a>`).join('')}</div>`;
  const close = () => { back.remove(); sheet.remove(); };
  back.addEventListener('click', close);
  sheet.addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]');
    if (!a) return;
    e.preventDefault();
    close();
    go(a.dataset.go);
  });
  document.body.append(back, sheet);
}
