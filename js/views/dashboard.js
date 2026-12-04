// views/dashboard.js — pagina iniziale: dove sei, cosa fare questo weekend, cosa ripassare.

import { content, phaseForDate, lessonUrl } from '../content.js';
import { db, requestPersistence } from '../db.js';
import { getSettings, setSettings } from '../settings.js';
import { loadPlanContext, computePlan, itemMinutes } from '../schedule.js';
import { allSessions, getLastRead, startTimer, timerState, addSession } from '../progress.js';
import { todayQueue } from '../srs.js';
import { itemRow, routineRows, bindDoneToggles } from '../components/items.js';
import { html, raw, icon, esc, fmtDate, fmtMin, fmtHours, progressBar, isoDate, addDays, parseISO, dialog, toast, emit , mount } from '../ui.js';

const WEEKLY_TARGET_MIN = 300;

export async function render(el) {
  const s = getSettings();
  const today = isoDate();
  const ctx = await loadPlanContext();
  const plan = computePlan(ctx);
  const wk = plan.weekends[plan.curIdx];
  const [sessions, q, lastRead, projects, notes] = await Promise.all([allSessions(), todayQueue(), getLastRead(), db.all('projects'), db.all('notes')]);
  const phase = phaseForDate(today);

  // ore della settimana (da lunedì a domenica)
  const d = new Date();
  const monday = addDays(d, -((d.getDay() + 6) % 7));
  const monISO = isoDate(monday);
  const weekMin = sessions.filter((x) => x.date >= monISO).reduce((a, b) => a + b.minutes, 0);
  const totalMin = sessions.reduce((a, b) => a + b.minutes, 0);

  // avanzamento
  const developed = content.lessons.length;
  const lessonsDone = content.lessons.filter((l) => ctx.snap.lessons[l.id]?.status === 'completata').length;
  const topics = content.curriculum.topics;
  const consolidated = topics.filter((t) => ctx.statuses[t.id] === 'consolidato').length;
  const phaseTopics = topics.filter((t) => t.phase === phase.id);
  const phaseCons = phaseTopics.filter((t) => ctx.statuses[t.id] === 'consolidato').length;
  const phaseStarted = phaseTopics.filter((t) => ctx.statuses[t.id] !== 'da-imparare').length;

  // prossima lezione = prima lezione non completata nella coda
  const nextLessonItem = wk && [...wk.eveItems, ...wk.satItems].find((it) => it.type === 'lesson' || it.type === 'topic');
  const firstLesson = content.lessons.find((l) => ctx.snap.lessons[l.id]?.status !== 'completata');

  const deepen = content.lessons.filter((l) => ctx.snap.lessons[l.id]?.status === 'approfondire');
  const openDoubts = notes.filter((n) => n.type === 'dubbio' && !n.resolved);
  const active = projects.filter((p) => p.status === 'in-corso');
  const backupOld = !s.lastBackup || Date.now() - s.lastBackup > 14 * 86400000;

  el.dataset.title = 'Home';
  const root = mount(el);
  root.innerHTML = String(html`
    ${!s.onboarded ? onboardingCard(s) : ''}
    <section class="hero">
      <div>
        <h2>${s.name ? `Ciao ${s.name}!` : 'Ciao!'}</h2>
        <p>Obiettivo: primo lavoro in IT da settembre 2027, diploma a giugno 2029. Un weekend alla volta.</p>
      </div>
      <div class="row">
        <a class="badge accent" href="#/roadmap">${icon('map', 'i-sm')} ${phase.name}</a>
        ${plan.delay > 0 ? html`<span class="badge warn">${icon('clock', 'i-sm')} ${plan.delay === 1 ? '1 weekend di ritardo' : `${plan.delay} weekend di ritardo`}</span>`
          : plan.delay < 0 ? html`<span class="badge ok">${icon('check', 'i-sm')} In anticipo di ${-plan.delay} weekend</span>` : html`<span class="badge ok">${icon('check', 'i-sm')} In pari col piano</span>`}
      </div>
    </section>

    ${backupOld ? html`<div class="notice warn" style="margin-bottom:14px">${s.lastBackup ? `Ultimo backup: ${fmtDate(s.lastBackup)}.` : 'Non hai ancora fatto un backup.'} I dati stanno solo su questo dispositivo: <a href="#/settings">esporta un backup</a> e salvalo nel cloud o sulla chiavetta.</div>` : ''}

    <div class="grid grid-2">
      <div class="card accent">
        <h3>${icon('book')} Prossima attività di studio</h3>
        ${nextLessonItem ? html`
          <p style="margin:0 0 4px;font-weight:600">${nextLessonItem.title}</p>
          <p class="muted" style="margin:0">${nextLessonItem.detail || ''} · ${fmtMin(nextLessonItem.min)}</p>
          <div class="card-foot"><a class="btn btn-primary" href="${itemLink(nextLessonItem)}">${icon('play', 'i-sm')} Inizia</a>
          ${lastRead && content.lessonById[lastRead.lessonId] ? html`<a class="btn" href="${lessonUrl(lastRead.lessonId, lastRead.heading)}">${icon('bookmark', 'i-sm')} Riprendi «${content.lessonById[lastRead.lessonId].title}» (${Math.round((lastRead.ratio || 0) * 100)}%)</a>` : ''}</div>`
        : firstLesson ? html`<p>${firstLesson.title}</p><div class="card-foot"><a class="btn btn-primary" href="${lessonUrl(firstLesson.id)}">Apri la lezione</a></div>`
          : html`<p class="muted">Hai completato tutte le lezioni disponibili. Prosegui con le attività di studio guidato del calendario.</p>`}
      </div>

      <div class="card">
        <h3>${icon('clock')} Tempo di studio</h3>
        <div class="progress-label"><span>Questa settimana</span><span>${fmtHours(weekMin)} su ${fmtHours(WEEKLY_TARGET_MIN)}</span></div>
        ${progressBar(weekMin / WEEKLY_TARGET_MIN, weekMin >= WEEKLY_TARGET_MIN ? 'ok' : '')}
        <p class="muted" style="margin:10px 0 0;font-size:.9rem">Totale registrato: <b>${fmtHours(totalMin)}</b> in ${sessions.length} sessioni.</p>
        <div class="card-foot">
          ${timerState() ? html`<span class="badge warn">${icon('clock', 'i-sm')} Cronometro acceso (in alto)</span>`
            : html`<button class="btn btn-primary btn-sm" data-act="timer">${icon('play', 'i-sm')} Avvia cronometro</button>`}
          <button class="btn btn-sm" data-act="add-session">${icon('plus', 'i-sm')} Aggiungi a mano</button>
        </div>
      </div>

      <div class="card span-2 weekend-mini">
        <div class="row between">
          <h3 style="margin:0">${icon('calendar')} ${wk.current && isWeekendNow(wk) ? 'Questo weekend' : 'Prossimo weekend'} · ${fmtDate(wk.sat, { year: false })} – ${fmtDate(wk.sun)}</h3>
          <a class="btn btn-sm btn-ghost" href="#/calendar">Calendario completo ${icon('right', 'i-sm')}</a>
        </div>
        ${weekendBody(wk, ctx.doneMap)}
      </div>

      <div class="card">
        <h3>${icon('repeat')} Ripasso di oggi</h3>
        <div class="row" style="gap:18px">
          <div class="kpi"><span class="v">${q.due.length}</span><span class="l">da ripassare</span></div>
          <div class="kpi"><span class="v">${q.fresh.length}</span><span class="l">nuove schede</span></div>
          <div class="kpi"><span class="v">${q.total}</span><span class="l">schede totali</span></div>
        </div>
        <div class="card-foot">
          ${q.due.length + q.fresh.length ? html`<a class="btn btn-primary btn-sm" href="#/review?n=10">Sessione breve (10 schede)</a><a class="btn btn-sm" href="#/review">Sessione completa</a>`
            : html`<span class="muted" style="font-size:.9rem">${q.total ? 'Niente da ripassare oggi.' : 'Le schede arrivano quando completi una lezione.'}</span>`}
        </div>
      </div>

      <div class="card">
        <h3>${icon('target')} Avanzamento</h3>
        <div class="progress-label"><span>Lezioni completate</span><span>${lessonsDone} / ${developed}</span></div>
        ${progressBar(lessonsDone / Math.max(1, developed))}
        <div class="progress-label" style="margin-top:12px"><span>Argomenti consolidati (padronanza)</span><span>${consolidated} / ${topics.length}</span></div>
        ${progressBar(consolidated / topics.length, 'ok')}
        <div class="progress-label" style="margin-top:12px"><span>${phase.short}: argomenti avviati</span><span>${phaseStarted} / ${phaseTopics.length}</span></div>
        ${progressBar(phaseStarted / Math.max(1, phaseTopics.length), 'warn')}
        <p class="faint" style="font-size:.8rem;margin:10px 0 0">Completare una lezione non significa padroneggiarla: un argomento diventa «consolidato» con verifiche e ripassi superati nel tempo.</p>
      </div>

      <div class="card">
        <h3>${icon('flag')} In sospeso</h3>
        <div class="list">
          ${plan.delay > 0 ? html`<a class="list-item" href="#/calendar"><span class="grow"><span class="title">Attività arretrate</span><span class="sub" style="display:block">Il calendario le ha già spostate in avanti di ${plan.delay} weekend.</span></span>${icon('right')}</a>` : ''}
          ${deepen.map((l) => html`<a class="list-item" href="${lessonUrl(l.id)}"><span class="grow"><span class="title">${l.title}</span><span class="sub" style="display:block">Segnata «da approfondire»</span></span>${icon('right')}</a>`)}
          <a class="list-item" href="#/notes?type=dubbio"><span class="grow"><span class="title">Dubbi aperti</span><span class="sub" style="display:block">${openDoubts.length ? `${openDoubts.length} domande da chiarire` : 'Nessun dubbio aperto'}</span></span>${icon('right')}</a>
        </div>
      </div>

      <div class="card">
        <h3>${icon('folder')} Progetti attivi</h3>
        ${active.length ? html`<div class="list">${active.map((p) => html`<a class="list-item" href="#/myproject/${p.id}"><span class="grow ellipsis title">${p.title}</span><span class="badge warn">In corso</span></a>`)}</div>`
          : html`<p class="muted" style="font-size:.9rem">Nessun progetto in corso. I progetti arrivano dal calendario (domenica) o dal <a href="#/projects">catalogo</a>.</p>`}
      </div>
    </div>
  `);

  bindDoneToggles(root, () => emit('calendar'));
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'timer') { startTimer('Studio'); toast('Cronometro avviato: fermalo toccando il tempo in alto.'); render(el); }
    if (b.dataset.act === 'add-session') {
      const v = await dialog({ title: 'Aggiungi una sessione', body: esc('Quanti minuti hai studiato oggi senza cronometro?'), input: 'number', inputLabel: 'Minuti', inputValue: '60', confirmLabel: 'Aggiungi' });
      if (v && Number(v) > 0) { await addSession({ minutes: Number(v), note: 'Aggiunta a mano' }); toast('Sessione aggiunta.', { type: 'ok' }); render(el); }
    }
    if (b.dataset.act === 'onboard') {
      const name = root.querySelector('#ob-name')?.value.trim() || '';
      setSettings({ name, onboarded: true });
      const ok = await requestPersistence();
      toast(ok ? 'Fatto! Il browser proteggerà i tuoi dati dalla pulizia automatica.' : 'Fatto! Ricordati i backup periodici.', { type: 'ok' });
      render(el);
    }
  });
}

function isWeekendNow(wk) {
  const t = isoDate();
  return t >= wk.sat && t <= wk.sun;
}

function itemLink(it) {
  if (it.ref?.startsWith('lesson:')) return lessonUrl(it.ref.slice(7), it.at);
  if (it.ref?.startsWith('topic:')) return `#/topic/${it.ref.slice(6)}`;
  return '#/calendar';
}

export function weekendBody(wk, doneMap) {
  if (wk.kind === 'recovery') return html`<p class="muted" style="margin-top:10px">${icon('rest', 'i-sm')} Weekend di recupero: riposa. Se vuoi, fai solo un ripasso leggero con le schede.</p>`;
  if (wk.kind === 'skipped') return html`<p class="muted" style="margin-top:10px">Hai segnato questo weekend come riposo. Le attività sono passate al weekend successivo.</p>`;
  if (wk.kind === 'unplanned') return html`<p class="muted" style="margin-top:10px">Nessuna attività pianificata: scegli la specializzazione nella Roadmap (Fase 5).</p>`;
  const done = (it) => !!doneMap[it.key] || it._done;
  return html`
    ${wk.eveItems.length ? html`<div class="slot-title">Sere facoltative (estate)</div>${wk.eveItems.map((it) => itemRow(it, done(it)))}` : ''}
    <div class="wk-days">
      <div><div class="slot-title">Sabato · ${fmtMin(itemMinutes(wk.satItems) + 30)}</div>${wk.satItems.map((it) => itemRow(it, done(it)))}${routineRows(wk, 'sat', doneMap)}</div>
      <div><div class="slot-title">Domenica · ${fmtMin(itemMinutes(wk.sunItems) + (wk.maturita ? 30 : 60))}</div>${routineRows(wk, 'sun', doneMap, wk.maturita).slice(0, 1)}${wk.sunItems.map((it) => itemRow(it, done(it)))}${routineRows(wk, 'sun', doneMap, wk.maturita).slice(1)}</div>
    </div>`;
}

function onboardingCard(s) {
  return html`<div class="card accent" style="margin-bottom:18px">
    <h3>${icon('cap')} Benvenuto nella tua Accademia</h3>
    <p class="muted">Quattro cose prima di iniziare (5 minuti):</p>
    <ol class="steps">
      <li>Leggi la <a href="${lessonUrl('l00')}">Lezione 0: come funziona l'accademia</a>.</li>
      <li>Installa l'app sul telefono e sul PC: <a href="#/guide">istruzioni</a>.</li>
      <li>Fai il test di posizionamento hardware (domenica del primo weekend).</li>
      <li>Fai un backup di prova da <a href="#/settings">Impostazioni</a>.</li>
    </ol>
    <label class="field" style="max-width:320px"><span>Come vuoi essere chiamato?</span><input id="ob-name" type="text" value="${s.name}" placeholder="Il tuo nome"></label>
    <button class="btn btn-primary" data-act="onboard">${icon('check', 'i-sm')} Iniziamo</button>
  </div>`;
}
