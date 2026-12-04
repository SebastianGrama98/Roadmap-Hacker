// app.js — avvio, navigazione tra le pagine, barra laterale, cronometro, aggiornamenti offline.

import { initDB, storageMode } from './db.js';
import { loadContent } from './content.js';
import { getSettings, setSettings, applyAppearance, effectiveTheme } from './settings.js';
import { icon, on, toast, dialog, esc } from './ui.js';
import { timerState, stopTimer } from './progress.js';
import { todayQueue } from './srs.js';

import * as dashboard from './views/dashboard.js';
import * as roadmap from './views/roadmap.js';
import * as topic from './views/topic.js';
import * as lesson from './views/lesson.js';
import * as calendar from './views/calendar.js';
import * as quiz from './views/quiz.js';
import * as review from './views/review.js';
import * as bookmarks from './views/bookmarks.js';
import * as notes from './views/notes.js';
import * as projects from './views/projects.js';
import * as search from './views/search.js';
import * as stats from './views/stats.js';
import * as glossary from './views/glossary.js';
import * as resources from './views/resources.js';
import * as settings from './views/settings.js';
import * as guide from './views/guide.js';

const NAV = [
  { group: 'Studio' },
  { id: 'home', href: '#/', label: 'Home', icon: 'home' },
  { id: 'calendar', href: '#/calendar', label: 'Calendario', icon: 'calendar' },
  { id: 'roadmap', href: '#/roadmap', label: 'Roadmap', icon: 'map' },
  { id: 'review', href: '#/review', label: 'Ripasso', icon: 'repeat', badge: true },
  { id: 'quiz', href: '#/quiz', label: 'Esercizi e verifiche', icon: 'quiz' },
  { group: 'I miei materiali' },
  { id: 'projects', href: '#/projects', label: 'Progetti e portfolio', icon: 'folder' },
  { id: 'notes', href: '#/notes', label: 'Appunti e dubbi', icon: 'note' },
  { id: 'bookmarks', href: '#/bookmarks', label: 'Segnalibri', icon: 'bookmark' },
  { group: 'Consultazione' },
  { id: 'glossary', href: '#/glossary', label: 'Glossario IT/EN', icon: 'glossary' },
  { id: 'resources', href: '#/resources', label: 'Risorse esterne', icon: 'link' },
  { id: 'stats', href: '#/stats', label: 'Statistiche', icon: 'chart' },
  { id: 'search', href: '#/search', label: 'Cerca', icon: 'search' },
  { group: 'App' },
  { id: 'settings', href: '#/settings', label: 'Impostazioni e backup', icon: 'settings' },
  { id: 'guide', href: '#/guide', label: 'Guida e installazione', icon: 'help' },
];
const BOTTOM = ['home', 'calendar', 'roadmap', 'review'];

const ROUTES = {
  '': { mod: dashboard, nav: 'home', title: 'Home' },
  roadmap: { mod: roadmap, nav: 'roadmap', title: 'Roadmap' },
  topic: { mod: topic, nav: 'roadmap', title: 'Argomento' },
  lesson: { mod: lesson, nav: 'roadmap', title: 'Lezione' },
  calendar: { mod: calendar, nav: 'calendar', title: 'Calendario' },
  quiz: { mod: quiz, nav: 'quiz', title: 'Esercizi e verifiche' },
  review: { mod: review, nav: 'review', title: 'Ripasso' },
  bookmarks: { mod: bookmarks, nav: 'bookmarks', title: 'Segnalibri' },
  notes: { mod: notes, nav: 'notes', title: 'Appunti e dubbi' },
  projects: { mod: projects, nav: 'projects', title: 'Progetti e portfolio' },
  project: { mod: projects, nav: 'projects', title: 'Progetto' },
  myproject: { mod: projects, nav: 'projects', title: 'Il mio progetto' },
  search: { mod: search, nav: 'search', title: 'Cerca' },
  stats: { mod: stats, nav: 'stats', title: 'Statistiche' },
  glossary: { mod: glossary, nav: 'glossary', title: 'Glossario' },
  resources: { mod: resources, nav: 'resources', title: 'Risorse' },
  settings: { mod: settings, nav: 'settings', title: 'Impostazioni' },
  guide: { mod: guide, nav: 'guide', title: 'Guida' },
};

let current = null;

function buildNav() {
  const side = document.getElementById('side-nav');
  side.innerHTML = NAV.map((n) => n.group
    ? `<div class="nav-group">${esc(n.group)}</div>`
    : `<a class="nav-link" href="${n.href}" data-nav="${n.id}">${icon(n.icon)}<span>${esc(n.label)}</span>${n.badge ? '<span class="count" data-badge hidden></span>' : ''}</a>`).join('');
  const bottom = document.getElementById('bottombar');
  bottom.innerHTML = BOTTOM.map((id) => {
    const n = NAV.find((x) => x.id === id);
    const short = { home: 'Home', calendar: 'Calendario', roadmap: 'Roadmap', review: 'Ripasso' }[id];
    return `<a href="${n.href}" data-nav="${id}">${icon(n.icon)}<span>${short}</span>${n.badge ? '<span class="dot" data-badge hidden></span>' : ''}</a>`;
  }).join('') + `<button type="button" id="btn-more">${icon('grid')}<span>Altro</span></button>`;
  const sheet = document.getElementById('menu-sheet');
  sheet.innerHTML = `<div class="grabber"></div><div class="sheet-grid">${NAV.filter((n) => n.id && !BOTTOM.includes(n.id)).map((n) => `<a href="${n.href}">${icon(n.icon)}<span>${esc(n.label)}</span></a>`).join('')}</div>`;
  document.getElementById('btn-more').addEventListener('click', openSheet);
  document.getElementById('btn-menu').innerHTML = String(icon('menu'));
  document.getElementById('btn-menu').addEventListener('click', openSheet);
  document.getElementById('sheet-backdrop').addEventListener('click', closeSheet);
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) closeSheet(); });
  document.getElementById('btn-search').innerHTML = String(icon('search'));
  const tb = document.getElementById('btn-theme');
  const paintTheme = () => { tb.innerHTML = String(icon(effectiveTheme() === 'dark' ? 'sun' : 'moon')); tb.setAttribute('aria-label', effectiveTheme() === 'dark' ? 'Passa al tema chiaro' : 'Passa al tema scuro'); };
  paintTheme();
  tb.addEventListener('click', () => { setSettings({ theme: effectiveTheme() === 'dark' ? 'light' : 'dark' }); paintTheme(); });
  on('settings', paintTheme);
  document.getElementById('side-foot').innerHTML = `Dati salvati solo su questo dispositivo.<br><a href="#/settings">Fai un backup</a>`;
}
function openSheet() { document.getElementById('menu-sheet').hidden = false; document.getElementById('sheet-backdrop').hidden = false; }
function closeSheet() { document.getElementById('menu-sheet').hidden = true; document.getElementById('sheet-backdrop').hidden = true; }

function setActiveNav(id) {
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === id));
}

export async function refreshBadges() {
  try {
    const q = await todayQueue();
    const n = q.due.length + q.fresh.length;
    document.querySelectorAll('[data-badge]').forEach((b) => { b.hidden = n === 0; b.textContent = n > 99 ? '99+' : String(n); });
  } catch (e) { /* ignorato */ }
}

async function route() {
  closeSheet();
  const hash = location.hash || '#/';
  const [pathPart, queryPart = ''] = hash.slice(1).split('?');
  const segs = pathPart.split('/').filter(Boolean).map(decodeURIComponent);
  const name = segs[0] || '';
  const r = ROUTES[name];
  try { current?.destroy?.(); } catch (e) { /* ignorato */ }
  const main = document.getElementById('main');
  const view = document.createElement('div');
  view.className = 'view';
  main.replaceChildren(view);
  document.getElementById('read-progress').classList.remove('on');
  if (!r) {
    view.innerHTML = `<div class="empty">${icon('alert')}<p>Pagina non trovata.</p><a class="btn" href="#/">Torna alla Home</a></div>`;
    setTitle('Pagina non trovata');
    return;
  }
  setActiveNav(r.nav);
  if (name !== 'lesson') window.scrollTo(0, 0);
  current = r.mod;
  try {
    await r.mod.render(view, segs.slice(1), new URLSearchParams(queryPart), name);
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="notice warn"><b>Qualcosa non ha funzionato.</b><br>${esc(err.message || String(err))}<br><a href="#/">Torna alla Home</a></div>`;
  }
  setTitle(view.dataset.title || r.title);
}
function setTitle(t) {
  document.getElementById('page-title').textContent = t;
  document.title = `${t} · Accademia Informatica`;
}

/* ---------------- cronometro di studio ---------------- */
let timerTick = null;
function paintTimer() {
  const chip = document.getElementById('timer-chip');
  const st = timerState();
  clearInterval(timerTick);
  if (!st) { chip.hidden = true; return; }
  chip.hidden = false;
  const upd = () => {
    const s = Math.floor((Date.now() - st.start) / 1000);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    chip.innerHTML = `${icon('clock', 'i-sm')}${h ? `${h}:` : ''}${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };
  upd();
  timerTick = setInterval(upd, 1000);
}
async function onTimerClick() {
  const st = timerState();
  if (!st) return;
  const mins = Math.max(1, Math.round((Date.now() - st.start) / 60000));
  const long = mins > 240;
  const v = await dialog({
    title: 'Termina la sessione di studio',
    body: esc(long ? `Il cronometro è acceso da ${Math.round(mins / 60)} ore: forse hai dimenticato di fermarlo. Correggi i minuti reali.` : 'Controlla i minuti e salva la sessione.'),
    input: 'number', inputLabel: 'Minuti di studio', inputValue: String(long ? 60 : mins), confirmLabel: 'Salva sessione', cancelLabel: 'Continua a studiare',
  });
  if (v === null) return;
  const n = Math.max(0, Math.round(Number(v) || 0));
  const rec = await stopTimer(n);
  toast(rec ? `Sessione salvata: ${n} minuti.` : 'Sessione annullata (meno di un minuto).', { type: rec ? 'ok' : 'info' });
}

/* ---------------- avvisi in alto ---------------- */
function paintBanners() {
  const root = document.getElementById('banner-root');
  const parts = [];
  if (storageMode === 'memory') parts.push(`<div class="banner warn">${icon('alert')}<span>Il browser non permette di salvare i dati: i progressi andranno persi alla chiusura. Usa Chrome o Edge in modalità normale.</span></div>`);
  if (!navigator.onLine) parts.push(`<div class="banner info">${icon('offline')}<span>Sei offline: lezioni, esercizi e dati funzionano lo stesso. I link esterni richiedono internet.</span></div>`);
  root.innerHTML = parts.join('');
}

/* ---------------- aggiornamenti e modalità offline ---------------- */
function registerSW() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('service-worker.js').then((reg) => {
    const notify = () => toast('È disponibile una nuova versione dell\'Accademia. I tuoi dati restano dove sono.', {
      action: () => reg.waiting && reg.waiting.postMessage('SKIP_WAITING'), actionLabel: 'Aggiorna', timeout: 0,
    });
    if (reg.waiting && navigator.serviceWorker.controller) notify();
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (nw) nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) notify(); });
    });
    window.__accSW = reg;
  }).catch((e) => console.warn('Service worker non registrato', e));
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    location.reload();
  });
}

async function start() {
  applyAppearance();
  if (location.protocol === 'file:') {
    document.getElementById('main').innerHTML = `<div class="notice warn" style="margin:24px"><b>L'Accademia va aperta da un indirizzo web, non con doppio clic sul file.</b><br>
      Pubblicala su GitHub Pages (vedi README.md) oppure avvia un piccolo server nella cartella: <code>python -m http.server 8000</code> e apri <code>http://localhost:8000</code>.</div>`;
    return;
  }
  await initDB();
  try {
    await loadContent();
  } catch (e) {
    document.getElementById('main').innerHTML = `<div class="notice warn" style="margin:24px"><b>Non riesco a caricare i contenuti.</b><br>${esc(e.message)}<br>Se sei offline al primo avvio, collegati a internet una volta: poi l'app funzionerà anche senza rete.</div>`;
    return;
  }
  buildNav();
  paintBanners();
  window.addEventListener('online', paintBanners);
  window.addEventListener('offline', paintBanners);
  document.getElementById('timer-chip').addEventListener('click', onTimerClick);
  on('timer', paintTimer);
  paintTimer();
  on('srs', refreshBadges);
  on('progress', refreshBadges);
  refreshBadges();
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (getSettings().theme === 'auto') applyAppearance(); });
  window.addEventListener('hashchange', route);
  await route();
  registerSW();
}

start();
