// settings.js — impostazioni semplici salvate in localStorage.

const KEY = 'acc.settings';
export const DEFAULTS = {
  name: '',
  theme: 'dark',          // 'dark' | 'light' | 'auto'
  fontScale: 1,           // 0.85 – 1.4
  newPerDay: 8,           // nuove schede di ripasso al giorno
  reviewsPerDay: 30,      // ripassi massimi al giorno
  track: '',              // specializzazione scelta per la Fase 5
  verifyMode: false,      // modalità verifica senza aiuti nelle lezioni
  onboarded: false,
  lastBackup: null,       // timestamp dell'ultimo backup esportato
};

let cache = null;

export function getSettings() {
  if (!cache) {
    try { cache = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
    catch (e) { cache = { ...DEFAULTS }; }
  }
  return cache;
}

export function setSettings(patch) {
  cache = { ...getSettings(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { /* spazio pieno o bloccato */ }
  applyAppearance();
  return cache;
}

export function replaceSettings(all) {
  cache = { ...DEFAULTS, ...(all || {}) };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { /* ignorato */ }
  applyAppearance();
}

export function effectiveTheme() {
  const t = getSettings().theme;
  if (t === 'auto') return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  return t;
}

export function applyAppearance() {
  const s = getSettings();
  const t = effectiveTheme();
  document.documentElement.dataset.theme = t;
  document.documentElement.style.setProperty('--font-scale', String(s.fontScale));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'light' ? '#f4f6f8' : '#14161a');
}
