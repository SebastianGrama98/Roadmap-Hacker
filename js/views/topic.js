// views/topic.js — scheda di un argomento: obiettivo, prerequisiti, tempi, lezioni, risorse, stato.

import { content, lessonUrl } from '../content.js';
import { db } from '../db.js';
import { snapshot, allTopicStatuses, setTopicStatus, clearTopicStatus } from '../progress.js';
import { loadPlanContext, computePlan } from '../schedule.js';
import { toggleBookmark, isBookmarked } from './bookmarks.js';
import { resourceCard } from './resources.js';
import { artDate, html, icon, fmtDate, fmtHours, statusBadge, levelBadge, prioBadge, toast, dialog, esc, STATUS_LABEL , mount } from '../ui.js';

export async function render(el, segs) {
  const t = content.topicById[segs[0]];
  if (!t) { el.innerHTML = '<div class="empty"><p>Argomento non trovato.</p><a class="btn" href="#/roadmap">Roadmap</a></div>'; return; }
  const snap = await snapshot();
  const st = allTopicStatuses(snap);
  const cat = content.catById[t.cat];
  const phase = content.phaseById[t.phase];
  const rec = snap.topics[t.id];
  const lessons = t.lessons.map((id) => content.lessonById[id]).filter(Boolean);
  const prereq = t.prereq.map((id) => content.topicById[id]).filter(Boolean);
  const next = (content.nextTopics[t.id] || []).map((id) => content.topicById[id]);
  const resources = t.resources.map((id) => content.resById[id]).filter(Boolean);
  const projects = content.projects.filter((p) => p.topics.includes(t.id));
  const notes = (await db.all('notes')).filter((n) => n.topicId === t.id);
  const bm = await isBookmarked('topic:' + t.id);
  const skipQuiz = t.skipQuiz || (t.lessons.length ? content.quizByLesson[t.lessons[0]] : null);
  const notReady = prereq.filter((p) => st[p.id] === 'da-imparare');
  const track = t.track ? content.trackById[t.track] : null;

  let planned = null;
  try {
    const plan = computePlan(await loadPlanContext());
    const keys = new Set([`topic:${t.id}`, ...t.lessons.map((l) => `lesson:${l}`)]);
    for (const w of plan.weekends) {
      if (w.past) continue;
      if ([...w.eveItems, ...w.satItems, ...w.sunItems].some((it) => keys.has(it.ref))) { planned = w; break; }
    }
  } catch (e) { /* calendario non disponibile */ }

  el.dataset.title = t.name;
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="crumbs"><a href="#/roadmap">Roadmap</a>${icon('right', 'i-sm')}<a href="#/roadmap?tab=categorie">${t.cat} · ${cat.name}</a></div>
    <div class="page-head">
      <div>
        <h2>${t.name}</h2>
        <div class="row" style="gap:6px;margin-top:8px">${statusBadge(st[t.id])}${levelBadge(t.level)}${prioBadge(t.priority)}<span class="badge">${phase.short}</span>${track ? html`<span class="badge blue">Percorso ${track.name}</span>` : ''}</div>
      </div>
      <button class="btn ${bm ? 'btn-primary' : ''}" data-act="bm">${icon('bookmark', 'i-sm')} ${bm ? 'Salvato' : 'Salva'}</button>
    </div>

    <div class="grid grid-2">
      <div class="card span-2">
        <p style="font-size:1.05rem">${t.desc}</p>
        <h3>${icon('target')} Obiettivo di apprendimento</h3>
        <p>${t.objective}</p>
        <h3>${icon('check')} Come capire se lo sai</h3>
        <p style="margin:0">${t.check}</p>
      </div>

      <div class="card">
        <h3>${icon('clock')} Tempi e priorità</h3>
        <div class="list">
          <div class="list-item"><span class="grow">Tempo ideale</span><b>${fmtHours(t.hours.ideal * 60)}</b></div>
          <div class="list-item"><span class="grow">Tempo minimo</span><b>${fmtHours(t.hours.min * 60)}</b></div>
          <div class="list-item"><span class="grow">Fase</span><b>${phase.short}</b></div>
          <div class="list-item"><span class="grow">Nel calendario</span><b>${planned ? html`<a href="#/calendar">weekend ${artDate('del', planned.sat)}</a>` : st[t.id] === 'consolidato' ? 'già consolidato' : t.phase === 'f6' ? 'dopo il diploma' : t.track ? 'dopo la scelta del percorso' : 'completato o non pianificato'}</b></div>
        </div>
      </div>

      <div class="card">
        <h3>${icon('flag')} Il tuo stato</h3>
        <p class="muted" style="font-size:.9rem;margin-bottom:8px">${rec ? `Impostato ${rec.source === 'test' ? 'da una verifica superata' : 'da te'} ${artDate('il', rec.updatedAt)}.` : t.lessons.length ? 'Calcolato in automatico da lezione, verifiche e ripassi.' : 'Nessuna lezione interna: segna tu lo stato quando hai studiato con le risorse.'}</p>
        <div class="chips">${Object.entries(STATUS_LABEL).map(([k, v]) => html`<button class="chip ${rec?.status === k ? 'active' : ''}" data-status="${k}">${v}</button>`)}${rec ? html`<button class="chip" data-status="auto">Automatico</button>` : ''}</div>
        ${skipQuiz ? html`<p style="margin:12px 0 0;font-size:.9rem">Lo sai già? <a href="#/quiz/${skipQuiz}?mode=verifica">Fai la verifica senza aiuti</a>: con almeno l'80% l'argomento risulta consolidato e il calendario lo salta.</p>` : ''}
      </div>

      ${notReady.length ? html`<div class="notice warn span-2">${icon('alert', 'i-sm')} Prima di iniziare conviene affrontare: ${notReady.map((p, i) => html`${i ? ', ' : ''}<a href="#/topic/${p.id}">${p.name}</a>`)}.</div>` : ''}

      <div class="card">
        <h3>${icon('left')} Prerequisiti</h3>
        ${prereq.length ? html`<div class="list">${prereq.map((p) => html`<a class="list-item" href="#/topic/${p.id}"><span class="status-dot st-${st[p.id]}"></span><span class="grow">${p.name}</span>${icon('right', 'i-sm')}</a>`)}</div>` : html`<p class="muted">Nessun prerequisito: puoi partire da qui.</p>`}
      </div>
      <div class="card">
        <h3>${icon('right')} Argomenti che sblocca</h3>
        ${next.length ? html`<div class="list">${next.map((p) => html`<a class="list-item" href="#/topic/${p.id}"><span class="status-dot st-${st[p.id]}"></span><span class="grow">${p.name}</span><span class="badge">${content.phaseById[p.phase].short}</span></a>`)}</div>` : html`<p class="muted">È un punto d'arrivo del percorso.</p>`}
      </div>

      <div class="card span-2">
        <h3>${icon('book')} ${lessons.length ? 'Lezioni' : 'Come studiarlo adesso'}</h3>
        ${lessons.length ? html`<div class="list">${lessons.map((l) => html`<a class="list-item" href="${lessonUrl(l.id)}"><span class="grow"><span class="title">${l.title}</span><span class="sub" style="display:block">${l.minutes} min tra lezione e laboratorio · ${snap.lessons[l.id]?.status === 'completata' ? 'completata' : snap.lessons[l.id]?.status === 'in-corso' ? 'in corso' : 'da iniziare'}</span></span>${icon('right')}</a>`)}</div>`
          : html`<p class="muted">La lezione interna di questo argomento sarà sviluppata in un prossimo modulo. Intanto puoi studiarlo così:</p>
            <ol class="steps">
              <li>Leggi l'obiettivo qui sopra e scrivi un appunto con le domande che ti fai.</li>
              <li>Studia con le risorse consigliate qui sotto (tempo ideale: ${fmtHours(t.hours.ideal * 60)}).</li>
              <li>Metti alla prova: «${t.check}»</li>
              <li>Crea 3–5 schede di ripasso nella pagina <a href="#/review">Ripasso</a> e aggiorna lo stato.</li>
            </ol>`}
      </div>

      ${resources.length ? html`<div class="span-2"><h3 class="section-title">${icon('link')} Risorse consigliate</h3><div class="grid grid-2">${resources.map((r) => resourceCard(r, null))}</div></div>` : ''}

      ${projects.length ? html`<div class="card span-2"><h3>${icon('folder')} Progetti che usano questo argomento</h3><div class="list">${projects.map((p) => html`<a class="list-item" href="#/project/${p.id}"><span class="grow"><span class="title">${p.id} · ${p.title}</span></span><span class="badge">${content.phaseById[p.phase].short}</span></a>`)}</div></div>` : ''}

      <div class="card span-2">
        <div class="row between"><h3 style="margin:0">${icon('note')} I tuoi appunti</h3><a class="btn btn-sm" href="#/notes/new?topic=${t.id}">${icon('plus', 'i-sm')} Nuovo appunto</a></div>
        ${notes.length ? html`<div class="list">${notes.map((n) => html`<a class="list-item" href="#/notes/${n.id}"><span class="grow"><span class="title">${n.title || 'Senza titolo'}</span>${n.type === 'dubbio' ? html` <span class="badge ${n.resolved ? 'ok' : 'warn'}">Dubbio ${n.resolved ? 'risolto' : 'aperto'}</span>` : ''}</span></a>`)}</div>` : html`<p class="muted" style="margin:8px 0 0">Nessun appunto collegato.</p>`}
      </div>
    </div>
  `);

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act],[data-status]');
    if (!b) return;
    if (b.dataset.act === 'bm') {
      await toggleBookmark({ id: 'topic:' + t.id, type: 'argomento', label: t.name, url: `#/topic/${t.id}` });
      return render(el, segs);
    }
    const s = b.dataset.status;
    if (s === 'auto') { await clearTopicStatus(t.id); toast('Stato tornato automatico.'); }
    else {
      if (s === 'consolidato' && t.lessons.length) {
        const ok = await dialog({ title: 'Segnare come consolidato?', body: esc('Fallo solo se sai spiegare e applicare l\'argomento senza aiuti. In alternativa, fai la verifica: è più affidabile.'), confirmLabel: 'Sì, lo padroneggio' });
        if (!ok) return;
      }
      await setTopicStatus(t.id, s, 'manuale');
      toast(`Stato aggiornato: ${STATUS_LABEL[s]}.`, { type: 'ok' });
    }
    render(el, segs);
  });
}
