// views/stats.js — ore, lezioni, padronanza, verifiche, aree deboli, progetti, andamento mensile.

import { content } from '../content.js';
import { db, kvGet } from '../db.js';
import { snapshot, allTopicStatuses, allSessions } from '../progress.js';
import { cardStats } from '../srs.js';
import { artDate, html, icon, mount, fmtHours, fmtDate, pct, progressBar, isoDate, addDays, parseISO, emptyState } from '../ui.js';

const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

function bars(data, fmt = (v) => v) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return html`<div class="bars">${data.map((d) => html`<div class="bar" title="${d.title || ''}"><em>${d.value ? fmt(d.value) : ''}</em><span style="height:${((d.value / max) * 100).toFixed(1)}%"></span><small>${d.label}</small></div>`)}</div>`;
}

export async function render(el) {
  const [sessions, snap, cards, projects, log] = await Promise.all([allSessions(), snapshot(), cardStats(), db.all('projects'), kvGet('srs:log', {})]);
  const st = allTopicStatuses(snap);
  const topics = content.curriculum.topics.filter((t) => t.phase !== 'f6');
  const totalMin = sessions.reduce((a, b) => a + b.minutes, 0);
  const since30 = isoDate(addDays(new Date(), -30));
  const min30 = sessions.filter((s) => s.date >= since30).reduce((a, b) => a + b.minutes, 0);
  const lessonsDone = content.lessons.filter((l) => snap.lessons[l.id]?.status === 'completata');
  const consolidated = topics.filter((t) => st[t.id] === 'consolidato');
  const results = snap.results.filter((r) => r.score != null);
  const avg = results.length ? results.reduce((a, b) => a + b.score, 0) / results.length : null;

  // ultime 12 settimane
  const today = new Date();
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  const weeks = [];
  for (let k = 11; k >= 0; k--) {
    const from = isoDate(addDays(monday, -7 * k));
    const to = isoDate(addDays(monday, -7 * k + 6));
    const m = sessions.filter((s) => s.date >= from && s.date <= to).reduce((a, b) => a + b.minutes, 0);
    weeks.push({ label: `${parseISO(from).getDate()}/${parseISO(from).getMonth() + 1}`, value: m, title: `Settimana ${artDate('dal', from)}` });
  }
  // andamento mensile: ore e lezioni completate
  const months = [];
  for (let k = 5; k >= 0; k--) {
    const d = new Date(today.getFullYear(), today.getMonth() - k, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const m = sessions.filter((s) => s.date.startsWith(key)).reduce((a, b) => a + b.minutes, 0);
    const l = Object.values(snap.lessons).filter((r) => r.completedAt && isoDate(new Date(r.completedAt)).startsWith(key)).length;
    const r = results.filter((x) => isoDate(new Date(x.date)).startsWith(key));
    months.push({ key, label: `${MESI[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, min: m, lessons: l, tests: r.length, avg: r.length ? r.reduce((a, b) => a + b.score, 0) / r.length : null });
  }
  // aree: per categoria
  const quizCat = {};
  for (const r of results) {
    const q = content.quizById[r.quizId];
    const cats = new Set((q?.topics || []).map((t) => content.topicById[t]?.cat).filter(Boolean));
    for (const c of cats) (quizCat[c] ||= []).push(r.score);
  }
  const areas = content.curriculum.categories.map((c) => {
    const ts = topics.filter((t) => t.cat === c.id);
    const sc = quizCat[c.id] || [];
    const lapses = ts.reduce((a, t) => a + (cards.lapsesByTopic[t.id] || 0), 0);
    return { c, total: ts.length, cons: ts.filter((t) => st[t.id] === 'consolidato').length, started: ts.filter((t) => st[t.id] !== 'da-imparare').length, avg: sc.length ? sc.reduce((a, b) => a + b, 0) / sc.length : null, n: sc.length, lapses };
  });
  const weak = areas.filter((a) => (a.avg != null && a.avg < 0.7) || a.lapses >= 5).sort((x, y) => (x.avg ?? 1) - (y.avg ?? 1));
  const reviewDays = Object.keys(log).length;

  el.dataset.title = 'Statistiche';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head"><div><h2>Statistiche</h2><p>Completare non è padroneggiare: qui li vedi separati. Le ore contano solo le sessioni registrate col cronometro o a mano.</p></div></div>
    <div class="grid grid-4">
      <div class="card kpi"><span class="v">${fmtHours(totalMin)}</span><span class="l">ore studiate in totale</span></div>
      <div class="card kpi"><span class="v">${fmtHours(min30)}</span><span class="l">negli ultimi 30 giorni</span></div>
      <div class="card kpi"><span class="v">${lessonsDone.length}/${content.lessons.length}</span><span class="l">lezioni completate</span></div>
      <div class="card kpi"><span class="v">${consolidated.length}/${topics.length}</span><span class="l">argomenti consolidati</span></div>
      <div class="card kpi"><span class="v">${results.length}</span><span class="l">verifiche svolte</span></div>
      <div class="card kpi"><span class="v">${avg == null ? '—' : pct(avg)}</span><span class="l">punteggio medio</span></div>
      <div class="card kpi"><span class="v">${cards.solid}/${cards.total}</span><span class="l">schede stabili (≥ 21 giorni)</span></div>
      <div class="card kpi"><span class="v">${projects.filter((p) => p.status === 'completato').length}</span><span class="l">progetti completati</span></div>
    </div>

    <div class="grid grid-2" style="margin-top:14px">
      <div class="card"><h3>${icon('clock')} Ore per settimana (ultime 12)</h3>${bars(weeks, (v) => (v / 60).toFixed(1))}<p class="faint" style="font-size:.8rem;margin:8px 0 0">Obiettivo ordinario: 5 ore a settimana.</p></div>
      <div class="card"><h3>${icon('chart')} Andamento mensile</h3>
        <div class="table-wrap" style="margin:0"><table><thead><tr><th>Mese</th><th class="num">Ore</th><th class="num">Lezioni</th><th class="num">Verifiche</th><th class="num">Media</th></tr></thead>
        <tbody>${months.map((m) => html`<tr><td>${m.label}</td><td class="num">${(m.min / 60).toFixed(1)}</td><td class="num">${m.lessons}</td><td class="num">${m.tests}</td><td class="num">${m.avg == null ? '—' : pct(m.avg)}</td></tr>`)}</tbody></table></div>
      </div>
    </div>

    <h3 class="section-title">${icon('layers')} Competenze per area</h3>
    <div class="card"><div class="list">${areas.map((a) => html`<div class="list-item" style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,2fr) auto;gap:12px">
      <span><b>${a.c.id}</b> · ${a.c.name}</span>
      <span>${progressBar(a.cons / Math.max(1, a.total), 'ok')}<span class="faint" style="font-size:.78rem">${a.cons} consolidati · ${a.started} avviati su ${a.total}</span></span>
      <span class="badge ${a.avg == null ? '' : a.avg >= 0.8 ? 'ok' : a.avg >= 0.7 ? 'warn' : 'danger'}">${a.avg == null ? 'nessuna verifica' : `media ${pct(a.avg)}`}</span>
    </div>`)}</div></div>

    <h3 class="section-title">${icon('alert')} Aree deboli</h3>
    ${weak.length ? html`<div class="card"><div class="list">${weak.map((a) => html`<a class="list-item" href="#/roadmap?tab=categorie"><span class="grow"><span class="title">${a.c.id} · ${a.c.name}</span><span class="sub" style="display:block">${a.avg != null ? `Media verifiche ${pct(a.avg)} su ${a.n}. ` : ''}${a.lapses ? `${a.lapses} schede dimenticate.` : ''}</span></span>${icon('right')}</a>`)}</div></div>`
      : emptyState('check', results.length ? 'Nessuna area sotto il 70%: continua così.' : 'Le aree deboli compariranno dopo le prime verifiche.')}

    <h3 class="section-title">${icon('star')} Competenze acquisite</h3>
    ${consolidated.length ? html`<div class="card"><div class="chips">${consolidated.map((t) => html`<a class="chip" href="#/topic/${t.id}">${t.name}</a>`)}</div></div>` : emptyState('star', 'Ancora nessun argomento consolidato. Succede con verifiche superate e ripassi stabili, oppure superando un test di posizionamento.')}

    <p class="faint" style="font-size:.85rem;margin-top:16px">Giorni con almeno un ripasso: ${reviewDays}. Schede: ${cards.fresh} nuove, ${cards.learning} in apprendimento, ${cards.solid} stabili.</p>
  `);
}
