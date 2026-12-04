// ui.js — strumenti condivisi per costruire l'interfaccia in sicurezza
// (escape dell'HTML, icone, notifiche, finestre di dialogo, formati di data e ora).

export class Raw {
  constructor(s) { this.s = String(s); }
  toString() { return this.s; }
}
export const raw = (s) => new Raw(s ?? '');

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function val(v) {
  if (v == null || v === false || v === true) return '';
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(val).join('');
  return esc(v);
}

/** Template sicuro: i valori vengono sempre "escapati", tranne quelli creati con raw() o html``. */
export function html(strings, ...vals) {
  let out = strings[0];
  for (let i = 0; i < vals.length; i++) out += val(vals[i]) + strings[i + 1];
  return new Raw(out);
}

/* ---------------- icone (SVG 24x24, tratto) ---------------- */
const P = (d) => `<path d="${d}"/>`;
const ICONS = {
  home: P('M3 11l9-7 9 7') + P('M5 10v10h5v-6h4v6h5V10'),
  map: P('M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z') + P('M9 4v14') + P('M15 6v14'),
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/>' + P('M3 10h18') + P('M8 3v4') + P('M16 3v4'),
  repeat: P('M4 12a8 8 0 0 1 14-5.3') + P('M18 3v4h-4') + P('M20 12a8 8 0 0 1-14 5.3') + P('M6 21v-4h4'),
  quiz: '<rect x="4" y="4" width="16" height="16" rx="3"/>' + P('M8 12l3 3 5-6'),
  folder: P('M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'),
  note: P('M5 3h10l4 4v14H5z') + P('M15 3v4h4') + P('M8 12h8') + P('M8 16h6'),
  bookmark: P('M6 3h12v18l-6-4-6 4z'),
  book: P('M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z') + P('M4 5v16') + P('M8 7h7'),
  glossary: P('M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z') + P('M12 6v14'),
  link: P('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1') + P('M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'),
  chart: P('M4 20V10') + P('M10 20V4') + P('M16 20v-7') + P('M3 20h18'),
  settings: P('M4 6h9') + P('M17 6h3') + P('M4 12h3') + P('M11 12h9') + P('M4 18h11') + P('M19 18h1') + '<circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  search: '<circle cx="11" cy="11" r="7"/>' + P('M20 20l-4-4'),
  sun: '<circle cx="12" cy="12" r="4"/>' + P('M12 2v2') + P('M12 20v2') + P('M2 12h2') + P('M20 12h2') + P('M4.9 4.9l1.4 1.4') + P('M17.7 17.7l1.4 1.4') + P('M4.9 19.1l1.4-1.4') + P('M17.7 6.3l1.4-1.4'),
  moon: P('M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'),
  menu: P('M4 6h16') + P('M4 12h16') + P('M4 18h16'),
  x: P('M6 6l12 12') + P('M18 6L6 18'),
  left: P('M15 6l-6 6 6 6'),
  right: P('M9 6l6 6-6 6'),
  down: P('M6 9l6 6 6-6'),
  up: P('M6 15l6-6 6 6'),
  plus: P('M12 5v14') + P('M5 12h14'),
  trash: P('M4 7h16') + P('M9 7V4h6v3') + P('M6 7l1 13h10l1-13'),
  edit: P('M4 20h4L19 9l-4-4L4 16z') + P('M14 6l4 4'),
  download: P('M12 4v11') + P('M7 10l5 5 5-5') + P('M4 20h16'),
  upload: P('M12 20V9') + P('M7 14l5-5 5 5') + P('M4 4h16'),
  clock: '<circle cx="12" cy="12" r="9"/>' + P('M12 7v5l3 2'),
  play: P('M8 5v14l11-7z'),
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  check: P('M5 12l5 5 9-10'),
  alert: P('M12 3l9 17H3z') + P('M12 10v4') + P('M12 17h.01'),
  info: '<circle cx="12" cy="12" r="9"/>' + P('M12 11v6') + P('M12 7.5h.01'),
  flag: P('M5 21V4') + P('M5 4h11l-2 4 2 4H5'),
  layers: P('M12 3l9 5-9 5-9-5z') + P('M3 13l9 5 9-5'),
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  cap: P('M2 9l10-5 10 5-10 5z') + P('M6 11v5c3 2 9 2 12 0v-5'),
  ext: P('M14 4h6v6') + P('M20 4l-9 9') + P('M18 14v6H4V6h6'),
  image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/>' + P('M21 17l-5-5-8 8'),
  bulb: P('M9 18h6') + P('M10 21h4') + P('M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z'),
  eye: P('M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z') + '<circle cx="12" cy="12" r="3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/>' + P('M8 11V7a4 4 0 0 1 8 0v4'),
  font: P('M4 7V5h10v2') + P('M9 5v14') + P('M7 19h4') + P('M14 12v-1h7v1') + P('M17.5 11v8') + P('M16 19h3'),
  list: P('M8 6h13') + P('M8 12h13') + P('M8 18h13') + P('M3.5 6h.01') + P('M3.5 12h.01') + P('M3.5 18h.01'),
  help: '<circle cx="12" cy="12" r="9"/>' + P('M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7v.5') + P('M12 17h.01'),
  refresh: P('M20 11a8 8 0 1 0-2.3 5.7') + P('M20 4v7h-7'),
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/>' + P('M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2'),
  skip: P('M5 5l8 7-8 7z') + P('M16 5v14'),
  rest: P('M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z') + P('M16 10h2a2 2 0 0 1 0 4h-2') + P('M8 3v2') + P('M12 3v2'),
  offline: P('M2 8.5a15 15 0 0 1 20 0') + P('M5 12a10 10 0 0 1 14 0') + P('M8.5 15.5a5 5 0 0 1 7 0') + P('M12 19h.01') + P('M3 3l18 18'),
  cpu: '<rect x="7" y="7" width="10" height="10" rx="1"/>' + P('M9 3v4') + P('M15 3v4') + P('M9 17v4') + P('M15 17v4') + P('M3 9h4') + P('M3 15h4') + P('M17 9h4') + P('M17 15h4'),
  network: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/>' + P('M12 8v4') + P('M6 16v-4h12v4'),
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/>' + P('M7 9l3 3-3 3') + P('M12 15h5'),
  code: P('M8 7l-5 5 5 5') + P('M16 7l5 5-5 5') + P('M13.5 5l-3 14'),
  box: P('M12 3l8 4.5v9L12 21l-8-4.5v-9z') + P('M4 7.5l8 4.5 8-4.5') + P('M12 12v9'),
  shield: P('M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'),
  sparkles: P('M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z') + P('M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z'),
  plug: P('M9 2v6') + P('M15 2v6') + P('M6 8h12v4a6 6 0 0 1-12 0z') + P('M12 18v4'),
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/>' + P('M7 7.5h.01') + P('M7 16.5h.01'),
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/>' + P('M9 7V5h6v2') + P('M3 13h18'),
  star: P('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'),
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
};

export function icon(name, cls = '') {
  return raw(`<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.info}</svg>`);
}

/** Crea un contenitore nuovo dentro la pagina: ogni nuovo disegno rimuove i vecchi gestori di eventi. */
export function mount(el) {
  const root = document.createElement('div');
  el.replaceChildren(root);
  return root;
}

/* ---------------- bus di eventi ---------------- */
export const bus = new EventTarget();
export const emit = (type, detail) => bus.dispatchEvent(new CustomEvent(type, { detail }));
export const on = (type, fn) => bus.addEventListener(type, fn);

/* ---------------- notifiche ---------------- */
export function toast(msg, { type = 'info', action = null, actionLabel = 'OK', timeout = 3800 } = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', 'status');
  const span = document.createElement('span');
  span.textContent = msg;
  el.append(span);
  if (action) {
    const b = document.createElement('button');
    b.className = 'btn btn-sm btn-primary';
    b.textContent = actionLabel;
    b.addEventListener('click', () => { el.remove(); action(); });
    el.append(b);
  }
  const close = document.createElement('button');
  close.className = 'icon-btn';
  close.setAttribute('aria-label', 'Chiudi');
  close.innerHTML = String(icon('x', 'i-sm'));
  close.addEventListener('click', () => el.remove());
  el.append(close);
  root.append(el);
  if (timeout) setTimeout(() => el.remove(), timeout);
}

/* ---------------- finestre di dialogo ---------------- */
/**
 * Mostra una finestra modale. Ritorna true/false, oppure il testo inserito (se input è impostato) o null.
 * body è HTML già sicuro (usare html`` o esc()).
 */
export function dialog({ title, body = '', confirmLabel = 'Conferma', cancelLabel = 'Annulla', danger = false, input = null, inputLabel = '', inputValue = '', inputPlaceholder = '' } = {}) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'dialog';
    d.innerHTML = `<form method="dialog">
      <h2>${esc(title)}</h2>
      <div class="dialog-body">${String(body)}</div>
      ${input ? `<label class="field"><span>${esc(inputLabel)}</span><input name="v" type="${esc(input)}" value="${esc(inputValue)}" placeholder="${esc(inputPlaceholder)}" autocomplete="off"></label>` : ''}
      <div class="dialog-actions">
        ${cancelLabel ? `<button value="cancel" class="btn btn-ghost">${esc(cancelLabel)}</button>` : ''}
        <button value="ok" class="btn ${danger ? 'btn-danger' : 'btn-primary'}">${esc(confirmLabel)}</button>
      </div>
    </form>`;
    document.body.append(d);
    d.addEventListener('close', () => {
      const ok = d.returnValue === 'ok';
      const v = input ? d.querySelector('input').value : true;
      d.remove();
      resolve(ok ? v : (input ? null : false));
    });
    d.showModal();
    const inp = d.querySelector('input');
    if (inp) inp.focus();
  });
}

/* ---------------- date e durate ---------------- */
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const MESI_BREVI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];

/** Converte 'YYYY-MM-DD' in Date locale (mezzanotte), senza problemi di fuso orario. */
export function parseISO(iso) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function isoDate(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
export function startOfDay(t = Date.now()) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
export function endOfDay(t = Date.now()) { const d = new Date(t); d.setHours(23, 59, 59, 999); return d.getTime(); }

export function fmtDate(x, { long = false, weekday = false, year = true } = {}) {
  const d = typeof x === 'string' ? parseISO(x) : new Date(x);
  const parts = [];
  if (weekday) parts.push(GIORNI[d.getDay()]);
  parts.push(`${d.getDate()} ${long ? MESI[d.getMonth()] : MESI_BREVI[d.getMonth()]}`);
  if (year) parts.push(String(d.getFullYear()));
  return parts.join(' ');
}
export function fmtDateTime(t) {
  const d = new Date(t);
  return `${fmtDate(d)}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
/** Preposizione davanti a una data, con l'elisione italiana: «del 5 mag», «dell'8 mag», «l'11 dic». */
export function artDate(prep, x, fmt = fmtDate) {
  const d = typeof x === 'string' ? parseISO(x) : new Date(x);
  const elided = { il: "l'", del: "dell'", dal: "dall'", al: "all'" };
  return ((d.getDate() === 8 || d.getDate() === 11) && elided[prep] ? elided[prep] : `${prep} `) + fmt(x);
}
export function monthLabel(iso) { const d = parseISO(iso); return `${MESI[d.getMonth()]} ${d.getFullYear()}`; }
export function fmtMin(min) {
  min = Math.round(min || 0);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
export function fmtHours(min) {
  const h = (min || 0) / 60;
  return `${h.toLocaleString('it-IT', { maximumFractionDigits: 1 })} h`;
}
export function pct(x) { return `${Math.round((x || 0) * 100)}%`; }

/* ---------------- varie ---------------- */
export function uid(prefix = 'id') { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`; }

export function debounce(fn, ms = 400) {
  let t;
  const f = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  f.flush = (...a) => { clearTimeout(t); fn(...a); };
  return f;
}

export function download(filename, text, mime = 'application/json') {
  const blob = text instanceof Blob ? text : new Blob([text], { type: `${mime};charset=utf-8` });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

export function emptyState(iconName, text, extra = '') {
  return html`<div class="empty">${icon(iconName)}<p>${text}</p>${raw(extra)}</div>`;
}

export function progressBar(ratio, cls = '') {
  const w = Math.max(0, Math.min(1, ratio || 0)) * 100;
  return html`<div class="progress ${cls}"><span style="width:${w.toFixed(1)}%"></span></div>`;
}

export const STATUS_LABEL = {
  'da-imparare': 'Da imparare',
  'in-apprendimento': 'In apprendimento',
  'da-ripassare': 'Da ripassare',
  'consolidato': 'Consolidato',
};
export function statusBadge(st) {
  const cls = { 'da-imparare': '', 'in-apprendimento': 'warn', 'da-ripassare': 'blue', 'consolidato': 'ok' }[st] || '';
  return html`<span class="badge ${cls}"><span class="status-dot st-${st}"></span>${STATUS_LABEL[st] || st}</span>`;
}
export const LEVEL_LABEL = ['Introduzione', 'Principiante', 'Intermedio', 'Avanzato', 'Professionale'];
export function levelBadge(l) { return html`<span class="badge lvl" title="Livello ${l}: ${LEVEL_LABEL[l]}">L${l} · ${LEVEL_LABEL[l]}</span>`; }
export const PRIO_LABEL = { A: 'Priorità alta', M: 'Priorità media', B: 'Priorità bassa' };
export function prioBadge(p) { const c = { A: 'danger', M: 'warn', B: '' }[p] || ''; return html`<span class="badge ${c}">${PRIO_LABEL[p] || p}</span>`; }
