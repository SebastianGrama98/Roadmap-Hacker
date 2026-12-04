// schedule.js — calendario dei weekend.
// Il piano è una coda ordinata di attività: il sabato prende lezioni e studio (150 minuti),
// la domenica pratica e progetti (60 minuti). Ogni volta il calendario si ricalcola
// partendo dal weekend attuale: ciò che non hai completato scivola avanti, ciò che hai
// già fatto (o dimostrato di sapere) libera spazio. Così un weekend saltato si recupera da solo.

import { content } from './content.js';
import { db } from './db.js';
import { getSettings } from './settings.js';
import { snapshot, allTopicStatuses, getDoneMap, getOverrides } from './progress.js';
import { addDays, isoDate, parseISO } from './ui.js';

export const CAPS = { sat: 150, sun: 60, eve: 120, matSat: 90, matSun: 0 };

export const ROUTINES = {
  sat: { key: 'verifica', title: 'Verifica e appunti', min: 30, detail: 'Fai la verifica della lezione senza aiuti e scrivi 3 righe di appunti con parole tue.' },
  sunA: { key: 'ripasso', title: 'Ripasso con le schede', min: 45, detail: 'Apri «Ripasso»: prima le schede scadute, poi le nuove.' },
  sunB: { key: 'progressi', title: 'Aggiorna i progressi', min: 15, detail: 'Spunta le attività fatte e registra le ore della settimana.' },
};

/** Coda completa del sabato e della domenica, in ordine, secondo la specializzazione scelta. */
export function queues(track = getSettings().track) {
  const s = content.schedule;
  const sat = [...s.queues.sat, ...s.f5.satStart];
  const sun = [...s.queues.sun, ...s.f5.sunStart];
  if (track && s.tracks[track]) {
    sat.push(...s.tracks[track].sat, ...s.f5.satEnd);
    sun.push(...s.tracks[track].sun, ...s.f5.sunEnd);
  } else {
    sat.push(s.decision);
  }
  return { sat, sun };
}

export function allItemsIndex() {
  const s = content.schedule;
  const idx = {};
  const add = (arr) => arr.forEach((it) => { idx[it.key] = it; });
  add(s.queues.sat); add(s.queues.sun); add(s.f5.satStart); add(s.f5.satEnd); add(s.f5.sunStart); add(s.f5.sunEnd); add([s.decision]);
  for (const t of Object.values(s.tracks)) { add(t.sat); add(t.sun); }
  return idx;
}

function fill(list, q, idx, cap, cutKey) {
  let used = 0;
  while (idx < q.length) {
    const it = q[idx];
    if (cutKey && it.key === cutKey) break;
    if (used + it.min > cap) {
      if (list.length === 0 && cap > 0 && it.min > cap) { list.push(it); idx++; }
      break;
    }
    list.push(it); used += it.min; idx++;
  }
  return idx;
}

function pack(weekends, satQ, sunQ, startIdx, overrides) {
  let si = 0, ui = 0;
  const out = [];
  for (let w = startIdx; w < weekends.length; w++) {
    const wk = weekends[w];
    const r = { satItems: [], sunItems: [], eveItems: [] };
    if (overrides.skipped[wk.sat]) r.kind = 'skipped';
    else if (wk.kind === 'recovery' && !overrides.study[wk.sat]) r.kind = 'recovery';
    else {
      r.kind = 'study';
      const capSat = wk.maturita ? CAPS.matSat : CAPS.sat;
      const capSun = wk.maturita ? CAPS.matSun : CAPS.sun;
      if (wk.summer && !wk.maturita) si = fill(r.eveItems, satQ, si, CAPS.eve, overrides.cut[wk.sat + ':eve']);
      si = fill(r.satItems, satQ, si, capSat, overrides.cut[wk.sat + ':sat']);
      ui = fill(r.sunItems, sunQ, ui, capSun, overrides.cut[wk.sat + ':sun']);
      if (!r.satItems.length && !r.sunItems.length && !r.eveItems.length) r.kind = 'unplanned';
    }
    out[w] = r;
  }
  return out;
}

/** Indice del weekend "attuale": il primo la cui domenica non è ancora passata. */
export function currentWeekendIndex(weekends, today = isoDate()) {
  for (let i = 0; i < weekends.length; i++) {
    const sun = isoDate(addDays(parseISO(weekends[i].sat), 1));
    if (sun >= today) return i;
  }
  return weekends.length - 1;
}

/** Contesto con tutti i dati per sapere se un'attività è fatta. */
export async function loadPlanContext() {
  const [snap, doneMap, overrides, projects] = await Promise.all([snapshot(), getDoneMap(), getOverrides(), db.all('projects')]);
  const statuses = allTopicStatuses(snap);
  const projDone = {};
  for (const p of projects) if (p.templateId && p.status === 'completato') projDone[p.templateId] = true;
  return { snap, doneMap, overrides, statuses, projDone };
}

export function isItemDone(it, ctx) {
  if (ctx.doneMap[it.key]) return true;
  const [kind, id] = (it.ref || '').split(':');
  if (it.type === 'lesson' && kind === 'lesson') {
    const r = ctx.snap.lessons[id];
    return !!r && (r.status === 'completata' || (r.readMax || 0) >= 0.9);
  }
  if (it.type === 'lab' && kind === 'lesson') return ctx.snap.lessons[id]?.status === 'completata';
  if (it.type === 'topic' && kind === 'topic') return ctx.statuses[id] === 'consolidato';
  if (it.type === 'test' && kind === 'quiz') return ctx.snap.results.some((r) => r.quizId === id && r.score != null);
  if (it.type === 'project' && kind === 'project') return !!ctx.projDone[id];
  return false;
}

export function itemDoneDate(it, ctx) {
  if (ctx.doneMap[it.key]) return ctx.doneMap[it.key];
  const [kind, id] = (it.ref || '').split(':');
  if (kind === 'lesson') { const r = ctx.snap.lessons[id]; if (r?.completedAt) return isoDate(new Date(r.completedAt)); }
  if (kind === 'quiz') { const rs = ctx.snap.results.filter((r) => r.quizId === id); if (rs.length) return isoDate(new Date(Math.min(...rs.map((r) => r.date)))); }
  if (kind === 'topic') { const t = ctx.snap.topics[id]; if (t?.updatedAt) return isoDate(new Date(t.updatedAt)); }
  return null;
}

/** Calcola il piano completo. */
export function computePlan(ctx, { today = isoDate(), track = getSettings().track } = {}) {
  const weekends = content.schedule.weekends;
  const { sat, sun } = queues(track);
  const curIdx = currentWeekendIndex(weekends, today);
  // Le attività completate in questa settimana restano visibili (spuntate) nel weekend attuale,
  // così spuntare una casella non fa "scorrere" il piano sotto gli occhi.
  const weekStart = isoDate(addDays(parseISO(weekends[curIdx].sat), -5));
  const keep = (it) => {
    if (!isItemDone(it, ctx)) return true;
    const d = itemDoneDate(it, ctx);
    return !!d && d >= weekStart;
  };
  const mark = (it) => (isItemDone(it, ctx) ? { ...it, _done: true } : it);
  const remSat = sat.filter(keep).map(mark);
  const remSun = sun.filter(keep).map(mark);
  const future = pack(weekends, remSat, remSun, curIdx, ctx.overrides);
  const firstOpen = remSat.find((it) => !it._done);

  // piano originale (nessuna attività fatta, nessuna modifica) per misurare ritardo o anticipo
  const orig = pack(weekends, sat, sun, 0, { skipped: {}, study: {}, cut: {} });
  const origIdx = {};
  orig.forEach((r, w) => { if (r) [...r.eveItems, ...r.satItems].forEach((it) => { origIdx[it.key] = w; }); });
  let delay = 0;
  if (firstOpen) {
    // posizione attuale dell'attività aperta più vecchia rispetto al piano originale
    let nowIdx = curIdx;
    future.forEach((r, w) => { if (r && [...r.eveItems, ...r.satItems].some((x) => x.key === firstOpen.key)) nowIdx = w; });
    delay = nowIdx - (origIdx[firstOpen.key] ?? nowIdx);
  }

  // storico dei weekend passati
  const history = {};
  const all = [...sat, ...sun];
  for (const it of all) {
    if (!isItemDone(it, ctx)) continue;
    const d = itemDoneDate(it, ctx);
    if (!d) continue;
    const w = weekendForDate(weekends, d);
    if (w != null) (history[w] ||= []).push(it);
  }

  const list = weekends.map((wk, w) => {
    const sunISO = isoDate(addDays(parseISO(wk.sat), 1));
    const base = { ...wk, sun: sunISO, index: w, past: w < curIdx, current: w === curIdx, history: history[w] || [] };
    if (w < curIdx) return { ...base, kind: ctx.overrides.skipped[wk.sat] ? 'skipped' : wk.kind, satItems: [], sunItems: [], eveItems: [] };
    return { ...base, ...future[w] };
  });
  const open = (arr) => arr.filter((it) => !it._done).length;
  return { weekends: list, curIdx, delay, remaining: { sat: open(remSat), sun: open(remSun) }, total: { sat: sat.length, sun: sun.length } };
}

/** Indice del weekend a cui appartiene una data (settimana da lunedì a domenica). */
export function weekendForDate(weekends, iso) {
  for (let i = 0; i < weekends.length; i++) {
    const sat = parseISO(weekends[i].sat);
    const mon = isoDate(addDays(sat, -5));
    const sun = isoDate(addDays(sat, 1));
    if (iso >= mon && iso <= sun) return i;
  }
  return null;
}

export const itemMinutes = (items) => items.reduce((a, b) => a + b.min, 0);
