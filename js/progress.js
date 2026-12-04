// progress.js — stato di lezioni e argomenti, posizioni di lettura, calendario, sessioni di studio.

import { db, kvGet, kvSet } from './db.js';
import { content } from './content.js';
import { emit, endOfDay, isoDate, uid } from './ui.js';

/* ---------------- lezioni ---------------- */
export async function lessonRec(id) {
  return (await db.get('progress', 'lesson:' + id)) || { id: 'lesson:' + id, status: 'nuova', readMax: 0 };
}
export async function updateLesson(id, patch) {
  const cur = await lessonRec(id);
  const rec = { ...cur, ...patch, updatedAt: Date.now() };
  if (patch.status === 'in-corso' && !cur.startedAt) rec.startedAt = Date.now();
  if (patch.status === 'completata') rec.completedAt = Date.now();
  await db.put('progress', rec);
  emit('progress', { lesson: id });
  return rec;
}

/* ---------------- argomenti ---------------- */
export async function setTopicStatus(id, status, source = 'manuale') {
  await db.put('progress', { id: 'topic:' + id, status, source, updatedAt: Date.now() });
  emit('progress', { topic: id });
}
export async function clearTopicStatus(id) {
  await db.del('progress', 'topic:' + id);
  emit('progress', { topic: id });
}

/** Fotografia di tutti i dati necessari per calcolare gli stati. */
export async function snapshot() {
  const [prog, cards, results] = await Promise.all([db.all('progress'), db.all('srs'), db.all('quizResults')]);
  const lessons = {}, topics = {};
  for (const r of prog) {
    if (r.id.startsWith('lesson:')) lessons[r.id.slice(7)] = r;
    else if (r.id.startsWith('topic:')) topics[r.id.slice(6)] = r;
  }
  const bestQuiz = {}, lastQuiz = {};
  for (const r of results) {
    if (r.score == null) continue;
    bestQuiz[r.quizId] = Math.max(bestQuiz[r.quizId] ?? 0, r.score);
    if (!lastQuiz[r.quizId] || r.date > lastQuiz[r.quizId].date) lastQuiz[r.quizId] = r;
  }
  const cardsByTopic = {};
  for (const c of cards) for (const t of c.topics || []) (cardsByTopic[t] ||= []).push(c);
  return { lessons, topics, cards, results, bestQuiz, lastQuiz, cardsByTopic };
}

/**
 * Stato di un argomento:
 * - da-imparare: nulla di iniziato;
 * - in-apprendimento: lezione iniziata/completata o schede in corso;
 * - da-ripassare: schede scadute, verifica sotto il 70% o lezione segnata "da approfondire";
 * - consolidato: lezioni completate, verifica ≥ 80% e schede stabili (intervallo ≥ 21 giorni),
 *   oppure superato con un test di verifica, oppure confermato manualmente.
 * Completare una lezione NON basta per "consolidato".
 */
export function topicStatus(topicId, snap, now = Date.now()) {
  const t = content.topicById[topicId];
  if (!t) return 'da-imparare';
  const rec = snap.topics[topicId];
  const lessonIds = t.lessons || [];
  const cards = (snap.cardsByTopic[topicId] || []).filter((c) => !c.suspended);
  const dueLimit = endOfDay(now);
  const due = cards.some((c) => c.state !== 'new' && c.due <= dueLimit);
  const lessonStates = lessonIds.map((id) => snap.lessons[id]?.status || 'nuova');
  const started = lessonStates.some((s) => s !== 'nuova');
  const allDone = lessonIds.length > 0 && lessonStates.every((s) => s === 'completata');
  const deepen = lessonStates.includes('approfondire');
  const quizIds = lessonIds.map((id) => content.quizByLesson[id]).filter(Boolean);
  const lowQuiz = quizIds.some((q) => snap.lastQuiz[q] && snap.lastQuiz[q].score < 0.7);

  if (rec?.status === 'consolidato' && !due && !deepen) return 'consolidato';
  if (due || deepen || lowQuiz || rec?.status === 'da-ripassare') return 'da-ripassare';
  const quizOk = quizIds.every((q) => (snap.bestQuiz[q] ?? 0) >= 0.8);
  const introduced = cards.filter((c) => c.state !== 'new');
  const cardsSolid = introduced.length > 0 && introduced.length === cards.length && cards.every((c) => (c.interval || 0) >= 21);
  if (allDone && quizOk && cardsSolid) return 'consolidato';
  if (started || rec?.status === 'in-apprendimento' || introduced.length > 0) return 'in-apprendimento';
  return 'da-imparare';
}

export function allTopicStatuses(snap) {
  const map = {};
  for (const t of content.curriculum.topics) map[t.id] = topicStatus(t.id, snap);
  return map;
}

/* ---------------- posizione di lettura ---------------- */
export async function saveReadingPos(lessonId, pos) {
  const rec = { lessonId, ...pos, at: Date.now() };
  await kvSet('read:' + lessonId, rec);
  await kvSet('lastRead', rec);
}
export const getReadingPos = (lessonId) => kvGet('read:' + lessonId, null);
export const getLastRead = () => kvGet('lastRead', null);

/* ---------------- calendario: attività completate ---------------- */
export const getDoneMap = () => kvGet('cal:done', {});
export async function setDone(key, done = true) {
  const map = await getDoneMap();
  if (done) map[key] = isoDate();
  else delete map[key];
  await kvSet('cal:done', map);
  emit('calendar');
  return map;
}
export const getOverrides = async () => ({ skipped: {}, study: {}, cut: {}, ...(await kvGet('cal:overrides', {})) });
export async function setOverrides(o) { await kvSet('cal:overrides', o); emit('calendar'); }

/* ---------------- sessioni di studio ---------------- */
const TIMER_KEY = 'acc.timer';
export function timerState() {
  try { return JSON.parse(localStorage.getItem(TIMER_KEY) || 'null'); } catch (e) { return null; }
}
export function startTimer(label = '') {
  const st = { start: Date.now(), label };
  localStorage.setItem(TIMER_KEY, JSON.stringify(st));
  emit('timer');
  return st;
}
export async function stopTimer(minutesOverride = null) {
  const st = timerState();
  localStorage.removeItem(TIMER_KEY);
  emit('timer');
  if (!st) return null;
  const minutes = minutesOverride ?? Math.round((Date.now() - st.start) / 60000);
  if (minutes < 1) return null;
  return addSession({ start: st.start, minutes, note: st.label, source: 'timer' });
}
export async function addSession({ start = Date.now(), minutes, note = '', source = 'manuale' }) {
  const rec = { id: uid('s'), start, date: isoDate(new Date(start)), minutes: Math.round(minutes), note, source };
  await db.put('sessions', rec);
  emit('sessions');
  return rec;
}
export const allSessions = () => db.all('sessions');
