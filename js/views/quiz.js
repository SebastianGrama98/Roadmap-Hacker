// views/quiz.js — elenco delle verifiche, svolgimento e storico dei risultati.

import { content, lessonUrl } from '../content.js';
import { db } from '../db.js';
import { mountQuiz } from '../components/quiz.js';
import { html, icon, fmtDateTime, emptyState, mount, pct } from '../ui.js';

const KINDS = [
  ['posizionamento', 'Test di posizionamento', 'Per capire cosa sai già e saltare ciò che padroneggi.'],
  ['lezione', 'Verifiche delle lezioni', 'Una per ogni lezione: rifalle a distanza di qualche settimana.'],
  ['pratica', 'Allenamenti pratici', 'Esercizi ripetibili: subnetting, diagnosi di guasti, comandi.'],
  ['blocco', 'Verifiche di fine blocco', 'Riassumono più lezioni: misurano se le basi tengono.'],
  ['generale', 'Test generale di conoscenze', 'Lo stesso test del punto di partenza: confronta il punteggio nel tempo.'],
];

let active = null;
export function destroy() { active?.destroy?.(); active = null; }

export async function render(el, segs, query) {
  destroy();
  const results = (await db.all('quizResults')).sort((a, b) => b.date - a.date);
  if (segs[0]) return runner(el, segs[0], query, results);
  const best = {}, count = {};
  for (const r of results) {
    if (r.score != null) best[r.quizId] = Math.max(best[r.quizId] ?? 0, r.score);
    count[r.quizId] = (count[r.quizId] || 0) + 1;
  }
  el.dataset.title = 'Esercizi e verifiche';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head"><div><h2>Esercizi e verifiche</h2><p>Ogni verifica ha tre modalità: <b>allenamento</b> (correzione subito e suggerimenti), <b>verifica senza aiuti</b> e <b>a tempo</b>. Gli esercizi con soluzione guidata sono dentro le lezioni.</p></div></div>
    ${KINDS.map(([k, title, desc]) => {
      const qs = content.quizzes.filter((q) => q.kind === k);
      if (!qs.length) return '';
      return html`<h3 class="section-title">${icon('quiz')} ${title}</h3><p class="muted" style="margin-top:-4px">${desc}</p>
        <div class="card"><div class="list">${qs.map((q) => html`<a class="list-item" href="#/quiz/${q.id}">
          <span class="grow"><span class="title" style="display:block">${q.title}</span><span class="sub">${q.questions.length} domande${q.lesson ? ` · ${content.lessonById[q.lesson]?.title || ''}` : ''}</span></span>
          ${best[q.id] != null ? html`<span class="badge ${best[q.id] >= (q.passThreshold || 0.8) ? 'ok' : 'warn'}">migliore ${pct(best[q.id])}</span>` : html`<span class="badge">da fare</span>`}
          ${count[q.id] ? html`<span class="faint" style="font-size:.8rem">${count[q.id]}×</span>` : ''}
        </a>`)}</div></div>`;
    })}
    <h3 class="section-title">${icon('chart')} Storico dei risultati</h3>
    ${results.length ? html`<div class="table-wrap"><table><thead><tr><th>Data</th><th>Verifica</th><th>Modalità</th><th class="num">Punteggio</th></tr></thead><tbody>${results.slice(0, 40).map((r) => html`<tr><td>${fmtDateTime(r.date)}</td><td><a href="#/quiz/${r.quizId}">${content.quizById[r.quizId]?.title || r.quizId}</a></td><td>${{ allenamento: 'Allenamento', verifica: 'Senza aiuti', tempo: 'A tempo' }[r.mode] || r.mode}</td><td class="num">${r.score == null ? 'da autovalutare' : pct(r.score)}</td></tr>`)}</tbody></table></div>` : emptyState('chart', 'Nessun risultato ancora: inizia dal test di posizionamento.')}
  `);
}

function runner(el, id, query, results) {
  const q = content.quizById[id];
  if (!q) { el.innerHTML = String(emptyState('quiz', 'Verifica non trovata.', '<a class="btn" href="#/quiz">Torna all\'elenco</a>')); return; }
  const mine = results.filter((r) => r.quizId === id);
  el.dataset.title = q.title;
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="crumbs"><a href="#/quiz">Esercizi e verifiche</a>${icon('right', 'i-sm')}<span>${q.title}</span></div>
    ${q.intro ? html`<div class="notice" style="margin-bottom:14px">${q.intro}</div>` : ''}
    ${q.lesson ? html`<p class="muted">Riferita alla lezione <a href="${lessonUrl(q.lesson)}">${content.lessonById[q.lesson]?.title}</a>.</p>` : ''}
    <div id="quiz-box"></div>
    ${mine.length ? html`<h3 class="section-title">${icon('chart')} I tuoi tentativi</h3><div class="card"><div class="list">${mine.map((r) => html`<div class="list-item"><span class="grow">${fmtDateTime(r.date)} · ${{ allenamento: 'Allenamento', verifica: 'Senza aiuti', tempo: 'A tempo' }[r.mode] || r.mode}</span><b>${r.score == null ? '—' : pct(r.score)}</b></div>`)}</div></div>` : ''}
  `);
  const mode = ['allenamento', 'verifica', 'tempo'].includes(query.get('mode')) ? query.get('mode') : (q.kind === 'posizionamento' || q.kind === 'generale' ? 'verifica' : 'allenamento');
  active = mountQuiz(root.querySelector('#quiz-box'), q, { mode });
}
