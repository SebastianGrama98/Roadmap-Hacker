// views/roadmap.js — il percorso completo: per fasi, per categorie e bilancio delle ore.

import { content, phaseForDate } from '../content.js';
import { snapshot, allTopicStatuses } from '../progress.js';
import { getSettings, setSettings } from '../settings.js';
import { artDate, html, icon, fmtDate, fmtHours, progressBar, isoDate, toast, emit, LEVEL_LABEL , mount } from '../ui.js';

const CAT_ICON = { A: 'cpu', B: 'network', C: 'terminal', D: 'code', E: 'box', F: 'shield', G: 'sparkles', H: 'plug', I: 'server', L: 'briefcase' };

export async function render(el, segs, query) {
  const tab = query.get('tab') || 'fasi';
  const snap = await snapshot();
  const st = allTopicStatuses(snap);
  const cur = phaseForDate(isoDate());
  el.dataset.title = 'Roadmap';
  const tabs = [['fasi', 'Per fasi'], ['categorie', 'Per categorie'], ['ore', 'Bilancio delle ore']];
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head">
      <div><h2>Roadmap 2026–2029</h2><p>Dalle fondamenta comuni a tutte le aree, all'esplorazione, fino alla specializzazione. Ogni argomento si apre: obiettivo, prerequisiti, tempi, lezioni e risorse.</p></div>
    </div>
    <div class="tabs" role="tablist">${tabs.map(([k, v]) => html`<a class="tab ${tab === k ? 'active' : ''}" href="#/roadmap?tab=${k}" role="tab">${v}</a>`)}</div>
    <div class="legend">
      ${['da-imparare', 'in-apprendimento', 'da-ripassare', 'consolidato'].map((s) => html`<span><span class="status-dot st-${s}"></span>${labelOf(s)}</span>`)}
      <span>${icon('book', 'i-sm')} lezione completa disponibile</span>
    </div>
    <div class="search-box" style="max-width:420px"><input type="search" id="rf" placeholder="Filtra gli argomenti (es. DNS, Python, VLAN)">${icon('search')}</div>
    <div id="rm-body">${tab === 'categorie' ? byCategory(st) : tab === 'ore' ? budget() : byPhase(st, cur)}</div>
  `);

  root.querySelector('#rf').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    root.querySelectorAll('[data-topic-name]').forEach((r) => { r.hidden = q && !r.dataset.topicName.includes(q); });
    if (q) root.querySelectorAll('details.fold').forEach((d) => { d.open = true; });
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-track]');
    if (!b) return;
    const t = b.dataset.track;
    setSettings({ track: getSettings().track === t ? '' : t });
    emit('calendar');
    toast(getSettings().track ? `Specializzazione scelta: ${content.trackById[t].name}. Il calendario della Fase 5 è stato pianificato.` : 'Scelta annullata.', { type: 'ok' });
    render(el, segs, query);
  });
  const ph = query.get('phase');
  if (ph) requestAnimationFrame(() => root.querySelector(`#phase-${ph}`)?.scrollIntoView({ block: 'start' }));
}

function labelOf(s) { return { 'da-imparare': 'Da imparare', 'in-apprendimento': 'In apprendimento', 'da-ripassare': 'Da ripassare', consolidato: 'Consolidato' }[s]; }

export function topicRow(t, st) {
  const cat = content.catById[t.cat];
  const hours = t.hours.ideal;
  return html`<a class="topic-row" href="#/topic/${t.id}" data-topic-name="${(t.name + ' ' + t.id + ' ' + t.desc).toLowerCase()}">
    <span class="status-dot st-${st[t.id]}" title="${labelOf(st[t.id])}"></span>
    <span class="name">${t.name}<small>${t.id} · ${cat.name} · L${t.level} ${LEVEL_LABEL[t.level]}</small></span>
    <span class="meta">${t.lessons.length ? html`<span class="badge accent" title="Lezione completa disponibile">${icon('book', 'i-sm')} Lezione</span>` : ''}<span class="badge">${fmtHours(hours * 60)}</span></span>
  </a>`;
}

function phaseProgress(topics, st) {
  const n = topics.length || 1;
  return { cons: topics.filter((t) => st[t.id] === 'consolidato').length / n, started: topics.filter((t) => st[t.id] !== 'da-imparare').length / n };
}

function byPhase(st, cur) {
  const track = getSettings().track;
  return content.curriculum.phases.map((p) => {
    let topics = content.topicsByPhase[p.id] || [];
    const common = topics.filter((t) => !t.track);
    const pr = phaseProgress(topics.filter((t) => !t.track || t.track === track), st);
    const isCur = p.id === cur.id;
    const isPast = p.end && p.end < isoDate();
    const groups = {};
    for (const t of common) (groups[t.cat] ||= []).push(t);
    return html`<section class="card phase-card ${isCur ? 'current' : ''} ${isPast ? 'done' : ''}" id="phase-${p.id}" style="margin-bottom:14px">
      <div class="phase-head">
        <div><h3>${p.name}</h3><div class="muted" style="font-size:.88rem">${p.end ? `${fmtDate(p.start)} – ${fmtDate(p.end)}` : artDate('dal', p.start)}${isCur ? ' · fase attuale' : ''}</div></div>
        ${p.id !== 'f6' ? html`<div style="min-width:200px"><div class="progress-label"><span>Argomenti avviati</span><span>${Math.round(pr.started * 100)}%</span></div>${progressBar(pr.started, 'warn')}</div>` : ''}
      </div>
      <p style="margin:10px 0 6px">${p.goal}</p>
      <ul style="margin:0 0 6px;padding-left:1.2em;color:var(--text-2);font-size:.92rem">${p.outcomes.map((o) => html`<li>${o}</li>`)}</ul>
      ${p.milestone ? html`<p class="notice" style="margin:8px 0 0">${icon('flag', 'i-sm')} <b>Traguardo:</b> ${p.milestone}</p>` : ''}
      ${p.id === 'f5' ? trackPicker(track, st) : ''}
      ${Object.keys(groups).sort().map((c) => html`<details class="fold" ${isCur ? 'open' : ''}><summary>${icon('right', 'i-sm')} ${c} · ${content.catById[c].name} <span class="faint">(${groups[c].length})</span></summary>${groups[c].map((t) => topicRow(t, st))}</details>`)}
    </section>`;
  });
}

function trackPicker(track, st) {
  const tr = content.curriculum.tracks;
  return html`<div style="margin-top:10px">
    <b>Specializzazione della Fase 5</b> <span class="muted" style="font-size:.9rem">— la scegli alla fine della Fase 4, dopo averle provate tutte. Puoi cambiarla.</span>
    <div class="track-pick">${tr.map((t) => html`<button type="button" class="${track === t.id ? 'active' : ''}" data-track="${t.id}"><b>${t.name}</b><small>${t.desc}</small></button>`)}</div>
    ${tr.filter((t) => !track || t.id === track).map((t) => {
      const topics = (content.topicsByPhase.f5 || []).filter((x) => x.track === t.id);
      return html`<details class="fold" ${track === t.id ? 'open' : ''}><summary>${icon('right', 'i-sm')} Percorso «${t.name}» <span class="faint">(${topics.length} argomenti)</span></summary>${topics.map((x) => topicRow(x, st))}</details>`;
    })}
  </div>`;
}

function byCategory(st) {
  return html`<div class="stack">${content.curriculum.categories.map((c) => {
    const topics = content.topicsByCat[c.id] || [];
    const pr = phaseProgress(topics, st);
    return html`<section class="card">
      <div class="row" style="align-items:flex-start;flex-wrap:nowrap">
        <span class="cat-letter">${c.id}</span>
        <div class="grow" style="flex:1;min-width:0">
          <h3 style="margin:0 0 2px">${icon(CAT_ICON[c.id] || 'layers')} ${c.name}</h3>
          <p class="muted" style="margin:0 0 8px;font-size:.92rem">${c.goal}</p>
          <div class="progress-label"><span>Consolidati</span><span>${Math.round(pr.cons * 100)}%</span></div>${progressBar(pr.cons, 'ok')}
        </div>
      </div>
      <details class="fold"><summary>${icon('right', 'i-sm')} ${topics.length} argomenti</summary>
        ${[0, 1, 2, 3, 4].map((lvl) => {
          const ts = topics.filter((t) => t.level === lvl);
          return ts.length ? html`<div class="slot-title">Livello ${lvl} · ${LEVEL_LABEL[lvl]}</div>${ts.map((t) => topicRow(t, st))}` : '';
        })}
      </details>
    </section>`;
  })}</div>`;
}

function budget() {
  const b = content.curriculum.budget;
  const rows = b.phases.map((p) => {
    const ph = content.phaseById[p.id];
    const usage = (p.satPlanMin + p.sunPlanMin) / Math.max(1, p.satCapMin + p.eveCapMin + p.sunCapMin);
    return html`<tr>
      <td><b>${ph.short}</b><br><span class="faint" style="font-size:.8rem">${fmtDate(ph.start, { year: true })} – ${fmtDate(ph.end)}</span></td>
      <td class="num">${p.studyWeekends}<br><span class="faint" style="font-size:.8rem">+${p.recoveryWeekends} recupero</span></td>
      <td class="num">${fmtHours(p.satCapMin + p.eveCapMin)}<br><span class="faint" style="font-size:.8rem">${p.eveCapMin ? `di cui ${fmtHours(p.eveCapMin)} sere estive` : 'solo sabati'}</span></td>
      <td class="num">${fmtHours(p.satPlanMin)}<br><span class="faint" style="font-size:.8rem">minimo ${fmtHours(p.minPlanMin)}</span></td>
      <td class="num">${fmtHours(p.sunCapMin)} / ${fmtHours(p.sunPlanMin)}</td>
      <td class="num"><b>${Math.round(usage * 100)}%</b></td>
    </tr>`;
  });
  const tracks = Object.entries(b.tracks).map(([id, t]) => html`<tr><td>${content.trackById[id].name}</td><td class="num">${fmtHours(t.satPlanMin)}</td><td class="num">${fmtHours(t.sunPlanMin)}</td></tr>`);
  return html`
    <div class="notice" style="margin-bottom:14px">${icon('info', 'i-sm')} Il piano usa solo il tempo che hai: <b>sabato 2 h 30 min</b> di lezione e laboratorio (+30 min di verifica), <b>domenica 1 h</b> di pratica (+45 min di ripasso e 15 di progressi), <b>2 sere in più a settimana d'estate</b>, un weekend di recupero ogni 7 e carico ridotto nel periodo della maturità. Dalla Fase 1 in poi ogni fase resta sotto il 92% della capacità, per lasciare margine agli imprevisti; la Fase 0 è pianificata weekend per weekend e il suo margine è il weekend di recupero di fine dicembre.</div>
    <div class="grid grid-3" style="margin-bottom:14px">
      <div class="card flat kpi"><span class="v">${fmtHours(b.totals.availableMin)}</span><span class="l">ore totali disponibili fino a giugno 2029 (comprese verifiche e ripassi)</span></div>
      <div class="card flat kpi"><span class="v">${fmtHours(b.totals.plannedMin)}</span><span class="l">ore pianificate di studio e pratica (con la specializzazione più impegnativa)</span></div>
      <div class="card flat kpi"><span class="v">${b.totals.studyWeekends}</span><span class="l">weekend di studio + ${b.totals.recoveryWeekends} di recupero</span></div>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Fase</th><th class="num">Weekend</th><th class="num">Capacità studio</th><th class="num">Studio pianificato</th><th class="num">Pratica (capacità / pianificata)</th><th class="num">Utilizzo</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <h3 class="section-title">${icon('target')} Fase 5: ore per specializzazione</h3>
    <div class="table-wrap"><table><thead><tr><th>Percorso</th><th class="num">Studio</th><th class="num">Pratica e progetti</th></tr></thead><tbody>${tracks}</tbody></table></div>
    <p class="muted" style="font-size:.9rem">Con circa 5 ore a settimana non si diventa esperti di tutte e nove le aree entro il diploma: il piano costruisce fondamenta solide, ti fa provare ogni area e ti porta a un buon livello in quella che scegli. I livelli 3 e 4 delle altre aree sono nella fase «Dopo il diploma».</p>
  `;
}
