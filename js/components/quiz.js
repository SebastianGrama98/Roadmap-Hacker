// components/quiz.js — verifiche interattive.
// Modalità: «allenamento» (correzione domanda per domanda, con suggerimenti),
// «verifica» (senza aiuti, correzione alla consegna), «a tempo» (verifica con conto alla rovescia).

import { html, raw, esc, icon, toast, uid, emit, dialog } from '../ui.js';
import { inline } from '../markdown.js';
import { db } from '../db.js';
import { setTopicStatus } from '../progress.js';

const MODES = { allenamento: 'Allenamento', verifica: 'Verifica senza aiuti', tempo: 'A tempo' };

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  if (a.length > 1 && a.every((v, k) => v === k)) [a[0], a[1]] = [a[1], a[0]];
  return a;
}
const norm = (s) => String(s ?? '').toLowerCase().trim().replace(/\s+/g, ' ').replace(/[.;]+$/, '');

export function mountQuiz(el, quiz, { mode = 'allenamento', onFinish = null, showModes = true, compact = false } = {}) {
  let st;
  function reset(m) {
    if (st?.timer) clearInterval(st.timer);
    st = { mode: m, answers: {}, checked: {}, hints: {}, submitted: false, self: {}, order: {}, startedAt: Date.now(), timer: null, left: null, resultId: null };
    quiz.questions.forEach((q, i) => { if (q.type === 'order') st.order[i] = shuffle(q.items.map((_, k) => k)); });
    if (m === 'tempo') {
      st.left = quiz.timeLimitSec || quiz.questions.length * 60;
      st.timer = setInterval(() => {
        if (!el.isConnected) { clearInterval(st.timer); return; }
        st.left -= 1;
        const t = el.querySelector('[data-timer]');
        if (t) t.textContent = fmtClock(st.left);
        if (st.left <= 0) { clearInterval(st.timer); submit(true); }
      }, 1000);
    }
    render();
  }

  function correctness(q, i) {
    const a = st.answers[i];
    switch (q.type) {
      case 'mc': return a === q.answer ? 1 : 0;
      case 'multi': {
        const s = new Set(a || []);
        return q.answer.length === s.size && q.answer.every((x) => s.has(x)) ? 1 : 0;
      }
      case 'text': return (q.answers || []).some((x) => norm(x) === norm(a)) ? 1 : 0;
      case 'order': return st.order[i].every((v, k) => v === k) ? 1 : 0;
      case 'open': return st.self[i] ?? null;
      default: return 0;
    }
  }

  function score() {
    let pts = 0, n = 0, pending = 0;
    quiz.questions.forEach((q, i) => {
      const c = correctness(q, i);
      if (c === null) { pending++; return; }
      pts += c; n++;
    });
    return { score: n ? pts / n : null, correct: pts, total: n, pending };
  }

  async function save() {
    const sc = score();
    const rec = {
      id: st.resultId || uid('r'), quizId: quiz.id, date: Date.now(), mode: st.mode, score: sc.score, correct: sc.correct, total: sc.total,
      pending: sc.pending, durationSec: Math.round((Date.now() - st.startedAt) / 1000),
      details: quiz.questions.map((q, i) => ({ q: q.id || i, ok: correctness(q, i) })),
    };
    st.resultId = rec.id;
    await db.put('quizResults', rec);
    emit('quiz', rec);
    return rec;
  }

  async function submit(auto = false) {
    if (st.submitted) return;
    if (st.timer) clearInterval(st.timer);
    st.submitted = true;
    render();
    const rec = await save();
    if (auto) toast('Tempo scaduto: verifica consegnata.', { type: 'warn' });
    await afterSave(rec);
  }

  async function afterSave(rec) {
    if (rec.score != null && rec.pending === 0 && quiz.consolidateOnPass?.length && rec.score >= (quiz.passThreshold || 0.8) && rec.mode !== 'allenamento') {
      for (const t of quiz.consolidateOnPass) await setTopicStatus(t, 'consolidato', 'test');
      toast(`Ottimo: ${quiz.consolidateOnPass.length} argomenti segnati come consolidati. Il calendario li salterà.`, { type: 'ok', timeout: 6000 });
    }
    if (onFinish) onFinish(rec);
  }

  function qBlock(q, i) {
    const done = st.submitted || st.checked[i];
    const c = done ? correctness(q, i) : null;
    const name = `q-${quiz.id}-${i}`;
    let body = '';
    if (q.type === 'mc' || q.type === 'multi') {
      body = q.options.map((o, k) => {
        const sel = q.type === 'mc' ? st.answers[i] === k : (st.answers[i] || []).includes(k);
        const isAns = q.type === 'mc' ? q.answer === k : q.answer.includes(k);
        const cls = done ? (isAns ? 'correct' : sel ? 'wrong' : '') : '';
        return `<label class="opt ${cls}"><input type="${q.type === 'mc' ? 'radio' : 'checkbox'}" name="${name}" data-q="${i}" data-k="${k}" ${sel ? 'checked' : ''} ${done ? 'disabled' : ''}><span>${inline(o)}</span></label>`;
      }).join('');
      if (q.type === 'multi' && !done) body = `<p class="faint" style="font-size:.85rem">Possono essere giuste più risposte.</p>` + body;
    } else if (q.type === 'text') {
      body = `<input type="text" data-q="${i}" value="${esc(st.answers[i] || '')}" ${done ? 'disabled' : ''} placeholder="Scrivi la risposta" autocomplete="off" autocapitalize="off" spellcheck="false">`;
    } else if (q.type === 'order') {
      body = `<ol class="order-list">${st.order[i].map((itemIdx, pos) => `<li><span>${inline(q.items[itemIdx])}</span>${done ? '' : `<button type="button" class="icon-btn" data-act="up" data-q="${i}" data-k="${pos}" aria-label="Sposta su">${icon('up')}</button><button type="button" class="icon-btn" data-act="down" data-q="${i}" data-k="${pos}" aria-label="Sposta giù">${icon('down')}</button>`}</li>`).join('')}</ol>`;
    } else if (q.type === 'open') {
      body = `<textarea data-q="${i}" rows="3" ${st.submitted ? 'disabled' : ''} placeholder="Rispondi con parole tue">${esc(st.answers[i] || '')}</textarea>`;
    }

    let fb = '';
    if (q.type === 'open' && (st.submitted || st.checked[i])) {
      const g = st.self[i];
      fb = `<div class="q-feedback neutral"><b>Risposta modello</b>${inline(q.model || '')}${q.explanation ? `<p style="margin:.5em 0 0">${inline(q.explanation)}</p>` : ''}
        <div class="row" style="margin-top:8px"><span class="faint" style="font-size:.85rem">Confronta e valuta la tua risposta:</span>
        <button type="button" class="btn btn-sm ${g === 1 ? 'btn-ok' : ''}" data-act="self" data-q="${i}" data-v="1">Corretta</button>
        <button type="button" class="btn btn-sm ${g === 0.5 ? 'btn-primary' : ''}" data-act="self" data-q="${i}" data-v="0.5">Parziale</button>
        <button type="button" class="btn btn-sm ${g === 0 ? 'btn-danger' : ''}" data-act="self" data-q="${i}" data-v="0">Sbagliata</button></div></div>`;
    } else if (done) {
      let sol = '';
      if (q.type === 'text') sol = `<p style="margin:.3em 0">Risposta attesa: <code>${esc(q.answers[0])}</code></p>`;
      if (q.type === 'order') sol = `<p style="margin:.3em 0">Ordine corretto: ${q.items.map((x, k) => `${k + 1}) ${inline(x)}`).join(' → ')}</p>`;
      fb = `<div class="q-feedback ${c ? 'ok' : 'ko'}"><b>${c ? 'Giusto.' : 'Non è corretto.'}</b>${sol}${q.explanation ? inline(q.explanation) : ''}</div>`;
    }
    const canHint = st.mode === 'allenamento' && q.hint && !done;
    const actions = !st.submitted && st.mode === 'allenamento' && !st.checked[i]
      ? `<div class="row" style="margin-top:8px"><button type="button" class="btn btn-sm" data-act="check" data-q="${i}">${q.type === 'open' ? 'Mostra la risposta modello' : 'Controlla'}</button>${canHint ? `<button type="button" class="btn btn-sm btn-ghost" data-act="hint" data-q="${i}">${icon('bulb', 'i-sm')} Suggerimento</button>` : ''}</div>`
      : '';
    const hintBox = st.hints[i] && q.hint ? `<div class="q-feedback neutral"><b>Suggerimento</b>${inline(q.hint)}</div>` : '';
    return `<div class="q" data-qi="${i}"><div class="q-num">Domanda ${i + 1} di ${quiz.questions.length}${q.type === 'open' ? ' · risposta aperta' : ''}</div><div class="q-prompt">${inline(q.prompt)}</div>${body}${hintBox}${actions}${fb}</div>`;
  }

  function render() {
    const sc = st.submitted ? score() : null;
    const modes = showModes && !st.submitted
      ? `<div class="quiz-modes">${Object.entries(MODES).map(([k, v]) => `<button type="button" class="chip ${st.mode === k ? 'active' : ''}" data-act="mode" data-mode="${k}">${v}</button>`).join('')}</div>` : '';
    const timer = st.mode === 'tempo' && !st.submitted ? `<div class="quiz-timer">${icon('clock', 'i-sm')}<span data-timer>${fmtClock(st.left)}</span></div>` : '';
    let foot = '';
    if (!st.submitted) {
      foot = `<div class="quiz-foot"><span class="faint" style="font-size:.88rem">${st.mode === 'allenamento' ? 'Controlla ogni domanda, poi salva il risultato.' : 'Rispondi a tutto, poi consegna: vedrai correzioni e spiegazioni.'}</span>
        <button type="button" class="btn btn-primary" data-act="submit">${st.mode === 'allenamento' ? 'Termina e salva' : 'Consegna'}</button></div>`;
    } else {
      const pass = quiz.passThreshold || 0.8;
      const label = sc.score == null ? 'Valuta le risposte aperte' : `${Math.round(sc.score * 100)}%`;
      foot = `<div class="quiz-foot"><div><div class="quiz-score">${label}</div><div class="faint" style="font-size:.88rem">${sc.total ? `${sc.correct.toLocaleString('it-IT')} su ${sc.total} corrette` : ''}${sc.pending ? ` · ${sc.pending} da autovalutare` : ''}${sc.score != null ? (sc.score >= pass ? ' · obiettivo raggiunto' : ` · obiettivo ${Math.round(pass * 100)}%`) : ''}</div></div>
        <button type="button" class="btn" data-act="reset">${icon('refresh', 'i-sm')} Rifai</button></div>`;
    }
    el.innerHTML = `<div class="quiz${compact ? ' compact' : ''}"><div class="quiz-head"><h3>${icon('quiz')}${esc(quiz.title)}</h3>${modes}</div>${timer}${quiz.questions.map(qBlock).join('')}${foot}</div>`;
  }

  el.addEventListener('change', (e) => {
    const t = e.target;
    if (!t.dataset.q || st.submitted) return;
    const i = Number(t.dataset.q);
    const q = quiz.questions[i];
    if (q.type === 'mc') st.answers[i] = Number(t.dataset.k);
    if (q.type === 'multi') {
      const set = new Set(st.answers[i] || []);
      if (t.checked) set.add(Number(t.dataset.k)); else set.delete(Number(t.dataset.k));
      st.answers[i] = [...set];
    }
  });
  el.addEventListener('input', (e) => {
    const t = e.target;
    if (!t.dataset.q || st.submitted) return;
    const q = quiz.questions[Number(t.dataset.q)];
    if (q.type === 'text' || q.type === 'open') st.answers[Number(t.dataset.q)] = t.value;
  });
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || !el.contains(b)) return;
    const i = Number(b.dataset.q);
    switch (b.dataset.act) {
      case 'mode': reset(b.dataset.mode); break;
      case 'reset': reset(st.mode); break;
      case 'check': st.checked[i] = true; render(); break;
      case 'hint': st.hints[i] = true; render(); break;
      case 'up': case 'down': {
        const k = Number(b.dataset.k), arr = st.order[i], j = b.dataset.act === 'up' ? k - 1 : k + 1;
        if (j >= 0 && j < arr.length) { [arr[k], arr[j]] = [arr[j], arr[k]]; render(); }
        break;
      }
      case 'self': {
        st.self[i] = Number(b.dataset.v);
        st.checked[i] = true;
        render();
        if (st.submitted) { const rec = await save(); if (rec.pending === 0) await afterSave(rec); }
        break;
      }
      case 'submit': {
        const unanswered = quiz.questions.filter((q, k) => q.type !== 'order' && q.type !== 'open' && (st.answers[k] == null || st.answers[k] === '' || (Array.isArray(st.answers[k]) && !st.answers[k].length))).length;
        if (unanswered && st.mode !== 'allenamento') {
          const ok = await dialog({ title: 'Consegnare comunque?', body: esc(`${unanswered} domande sono senza risposta e verranno contate come sbagliate.`), confirmLabel: 'Consegna' });
          if (!ok) return;
        }
        await submit();
        break;
      }
      default: break;
    }
  });

  reset(mode);
  return { destroy: () => st?.timer && clearInterval(st.timer) };
}

function fmtClock(s) {
  s = Math.max(0, s || 0);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const QUIZ_MODES = MODES;
export { html, raw };
