// srs.js — ripetizione dilazionata (schede di ripasso).
// Algoritmo semplice ispirato a SM-2: ogni risposta allunga o accorcia l'intervallo.

import { db, kvGet, kvSet } from './db.js';
import { content } from './content.js';
import { emit, isoDate, startOfDay, endOfDay, uid } from './ui.js';
import { getSettings } from './settings.js';

const DAY = 86400000;

function newCard({ id, deck, q, a, topics = [] }) {
  return { id, deck, q, a, topics, state: 'new', ease: 2.5, interval: 0, due: startOfDay(), reps: 0, lapses: 0, createdAt: Date.now(), lastReviewed: null, suspended: false };
}

/** Aggiunge al ripasso le schede di una lezione (se non già presenti). Ritorna quante ne ha aggiunte. */
export async function addLessonCards(lessonId) {
  const list = content.flashcards[lessonId] || [];
  const topics = content.lessonById[lessonId]?.topics || [];
  let added = 0;
  for (const f of list) {
    if (await db.get('srs', f.id)) continue;
    await db.put('srs', newCard({ id: f.id, deck: 'lesson:' + lessonId, q: f.q, a: f.a, topics }));
    added++;
  }
  if (added) emit('srs');
  return added;
}

export async function addGlossaryCard(term) {
  const id = 'glo-' + term.id;
  if (await db.get('srs', id)) return false;
  await db.put('srs', newCard({ id, deck: 'glossario', q: `Che cosa significa «${term.it}» (${term.en})?`, a: term.def, topics: term.topic ? [term.topic] : [] }));
  emit('srs');
  return true;
}

export async function addCustomCard(q, a, topics = []) {
  const c = newCard({ id: uid('card'), deck: 'personale', q, a, topics });
  await db.put('srs', c);
  emit('srs');
  return c;
}

export async function deleteCard(id) { await db.del('srs', id); emit('srs'); }

async function newIntroducedToday() {
  const rec = await kvGet('srs:new', null);
  return rec && rec.date === isoDate() ? rec.count : 0;
}

/** Coda di oggi: prima i ripassi scaduti, poi alcune schede nuove (entro i limiti scelti). */
export async function todayQueue({ maxNew, maxReviews } = {}) {
  const s = getSettings();
  maxNew = maxNew ?? s.newPerDay;
  maxReviews = maxReviews ?? s.reviewsPerDay;
  const all = (await db.all('srs')).filter((c) => !c.suspended);
  const limit = endOfDay();
  const due = all.filter((c) => c.state !== 'new' && c.due <= limit).sort((a, b) => a.due - b.due).slice(0, maxReviews);
  const newLeft = Math.max(0, maxNew - (await newIntroducedToday()));
  const fresh = all.filter((c) => c.state === 'new').sort((a, b) => a.createdAt - b.createdAt).slice(0, newLeft);
  return { due, fresh, totalDue: all.filter((c) => c.state !== 'new' && c.due <= limit).length, totalNew: all.filter((c) => c.state === 'new').length, total: all.length };
}

/** Anteprima dell'intervallo (in giorni) per ciascun voto. */
export function preview(card) {
  return [0, 1, 2, 3].map((g) => schedule(card, g).interval);
}

function schedule(card, g) {
  let { ease = 2.5, interval = 0 } = card;
  if (g === 0) { ease = Math.max(1.3, ease - 0.2); interval = 0; }
  else if (g === 1) { ease = Math.max(1.3, ease - 0.15); interval = interval === 0 ? 1 : Math.max(1, Math.round(interval * 1.2)); }
  else if (g === 2) { interval = interval === 0 ? 1 : interval === 1 ? 3 : Math.round(interval * ease); }
  else { ease = ease + 0.15; interval = interval === 0 ? 3 : Math.round(interval * ease * 1.3); }
  interval = Math.min(interval, 365);
  return { ease, interval };
}

/** Registra la risposta: 0 = non lo sapevo, 1 = difficile, 2 = bene, 3 = facile. */
export async function grade(cardId, g) {
  const card = await db.get('srs', cardId);
  if (!card) return null;
  const wasNew = card.state === 'new';
  const { ease, interval } = schedule(card, g);
  card.ease = ease;
  card.interval = interval;
  card.reps += 1;
  if (g === 0) card.lapses += 1;
  card.state = interval >= 21 ? 'review' : 'learning';
  card.due = startOfDay() + interval * DAY;
  card.lastReviewed = Date.now();
  await db.put('srs', card);
  if (wasNew) {
    const n = await newIntroducedToday();
    await kvSet('srs:new', { date: isoDate(), count: n + 1 });
  }
  const log = await kvGet('srs:log', {});
  const today = isoDate();
  log[today] = log[today] || { n: 0, again: 0 };
  log[today].n += 1;
  if (g === 0) log[today].again += 1;
  await kvSet('srs:log', log);
  emit('srs');
  return card;
}

export async function cardStats() {
  const all = await db.all('srs');
  const limit = endOfDay();
  return {
    total: all.length,
    fresh: all.filter((c) => c.state === 'new').length,
    learning: all.filter((c) => c.state === 'learning').length,
    solid: all.filter((c) => c.state === 'review').length,
    due: all.filter((c) => c.state !== 'new' && c.due <= limit).length,
    lapsesByTopic: all.reduce((acc, c) => { for (const t of c.topics || []) acc[t] = (acc[t] || 0) + (c.lapses || 0); return acc; }, {}),
  };
}

export const intervalLabel = (d) => (d === 0 ? 'oggi' : d === 1 ? '1 g' : d < 30 ? `${d} g` : d < 365 ? `${Math.round(d / 30)} mesi` : '1 anno');
