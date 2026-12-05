// markdown.js — trasforma il Markdown delle lezioni in HTML.
// Supporta titoli, paragrafi, elenchi annidati, tabelle, codice, citazioni
// e blocchi speciali dell'accademia:
//   ::: nota | consiglio | attenzione | vitareale | importante [titolo]  ...  ::: fine
//   ::: esercizio <id> | <titolo>  ... ::: suggerimento ... ::: soluzione ... ::: fine
//   ::: quiz <id>      (inserisce una verifica interattiva)

import { esc, icon } from './ui.js';

export function slugify(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'sezione';
}

export function inline(text) {
  const codes = [];
  let s = String(text).replace(/``\s?(.+?)\s?``|`([^`]+)`/g, (_, d, c) => { codes.push(d ?? c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const u = url.replace(/&amp;/g, '&');
    const ok = /^(https?:\/\/|#\/|mailto:)/.test(u);
    const ext = /^https?:/.test(u);
    return `<a href="${ok ? esc(u) : '#'}"${ext ? ' target="_blank" rel="noopener noreferrer" class="ext"' : ''}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(>"“])\*([^*\s][^*]*?)\*(?=[\s).,;:!?"”<]|$)/g, '$1<em>$2</em>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[Number(i)])}</code>`);
  return s;
}

const LANG_LABEL = {
  bash: 'Terminale Linux', sh: 'Terminale Linux', shell: 'Terminale Linux', powershell: 'PowerShell', ps: 'PowerShell',
  cmd: 'Prompt dei comandi', python: 'Python', py: 'Python', text: 'Testo', output: 'Risultato', ios: 'Cisco IOS',
  html: 'HTML', css: 'CSS', js: 'JavaScript', javascript: 'JavaScript', sql: 'SQL', json: 'JSON', c: 'C', cpp: 'C++',
};

const CALLOUTS = {
  nota: ['info', 'Nota'],
  consiglio: ['bulb', 'Consiglio'],
  attenzione: ['alert', 'Attenzione'],
  vitareale: ['briefcase', 'Nella vita reale'],
  importante: ['flag', 'Importante'],
};

const BLOCK_START = /^(#{1,4}\s|```|:::|>\s?|\s*([-*]|\d+\.)\s+|\|.*\|\s*$|(-{3,}|\*{3,})\s*$)/;

export function renderMarkdown(md, { idPrefix = '' } = {}) {
  const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
  const toc = [];
  const used = new Set();
  const ctx = { toc, used, idPrefix, exercises: [] };
  const htmlOut = parseBlocks(lines, ctx, true);
  return { html: htmlOut, toc, exercises: ctx.exercises };
}

function uniqueId(base, used) {
  let id = base, n = 2;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
}

function parseBlocks(lines, ctx, top = false) {
  let out = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // blocchi speciali :::
    let m = line.match(/^:::\s*([a-zA-Z]+)\s*(.*)$/);
    if (m) {
      const type = m[1].toLowerCase();
      const rest = m[2].trim();
      if (type === 'quiz') { out += `<div class="quiz-embed" data-quiz="${esc(rest)}"></div>`; i++; continue; }
      if (type === 'fine') { i++; continue; }
      const body = [];
      i++;
      while (i < lines.length && !/^:::\s*(fine)?\s*$/i.test(lines[i])) { body.push(lines[i]); i++; }
      i++;
      out += renderContainer(type, rest, body, ctx);
      continue;
    }

    if (/^:::\s*$/.test(line)) { i++; continue; }

    // codice
    m = line.match(/^```\s*([\w+-]*)\s*$/);
    if (m) {
      const lang = m[1].toLowerCase();
      const code = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) { code.push(lines[i]); i++; }
      i++;
      out += codeBlock(code.join('\n'), lang);
      continue;
    }

    // titoli
    m = line.match(/^(#{1,4})\s+(.*)$/);
    if (m) {
      const level = m[1].length;
      const text = m[2].trim();
      const id = uniqueId(ctx.idPrefix + slugify(text), ctx.used);
      if (top && (level === 2 || level === 3)) ctx.toc.push({ id, text, level });
      out += `<h${level} id="${id}" data-heading="${level}">${inline(text)}</h${level}>`;
      i++;
      continue;
    }

    // linea orizzontale
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { out += '<hr>'; i++; continue; }

    // tabella
    if (/^\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) { rows.push(lines[i]); i++; }
      out += table(rows);
      continue;
    }

    // citazione
    if (/^>\s?/.test(line)) {
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
      out += `<blockquote>${parseBlocks(q, ctx)}</blockquote>`;
      continue;
    }

    // elenchi
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const r = parseList(lines, i);
      out += r.html;
      i = r.next;
      continue;
    }

    // riga vuota
    if (/^\s*$/.test(line)) { i++; continue; }

    // paragrafo
    const para = [line.trim()];
    i++;
    while (i < lines.length && !/^\s*$/.test(lines[i]) && !BLOCK_START.test(lines[i])) { para.push(lines[i].trim()); i++; }
    out += `<p>${inline(para.join(' '))}</p>`;
  }
  return out;
}

function codeBlock(code, lang) {
  const label = LANG_LABEL[lang] || (lang ? lang.toUpperCase() : 'Codice');
  return `<div class="code"><div class="code-head"><span>${esc(label)}</span><button type="button" data-action="copy-code">Copia</button></div><pre><code>${esc(code)}</code></pre></div>`;
}

function splitRow(row) {
  return row.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
}

function table(rows) {
  const head = splitRow(rows[0]);
  const body = rows.slice(2).map(splitRow);
  let h = '<div class="table-wrap"><table><thead><tr>';
  for (const c of head) h += `<th>${inline(c)}</th>`;
  h += '</tr></thead><tbody>';
  for (const r of body) { h += '<tr>'; for (let k = 0; k < head.length; k++) h += `<td>${inline(r[k] ?? '')}</td>`; h += '</tr>'; }
  return h + '</tbody></table></div>';
}

function parseList(lines, i) {
  const items = [];
  while (i < lines.length) {
    const line = lines[i];
    const m = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (m) { items.push({ indent: m[1].replace(/\t/g, '    ').length, ordered: /\d/.test(m[2]), num: parseInt(m[2], 10) || 1, text: m[3] }); i++; continue; }
    if (/^\s{2,}\S/.test(line) && items.length && !/^\s*```/.test(line)) { items[items.length - 1].text += ' ' + line.trim(); i++; continue; }
    if (/^\s*$/.test(line)) {
      const next = lines[i + 1];
      if (next !== undefined && /^\s*([-*]|\d+\.)\s+/.test(next)) { i++; continue; }
    }
    break;
  }
  let pos = 0;
  function build(base) {
    const ordered = items[pos].ordered;
    let h = ordered ? (items[pos].num > 1 ? `<ol start="${items[pos].num}">` : '<ol>') : '<ul>';
    let open = false;
    while (pos < items.length && items[pos].indent >= base) {
      if (items[pos].indent > base) {
        h += build(items[pos].indent);
        continue;
      }
      if (open) h += '</li>';
      h += `<li>${inline(items[pos].text)}`;
      open = true;
      pos++;
    }
    if (open) h += '</li>';
    return h + (ordered ? '</ol>' : '</ul>');
  }
  let html = '';
  while (pos < items.length) html += build(items[pos].indent);
  return { html, next: i };
}

function renderContainer(type, rest, body, ctx) {
  if (CALLOUTS[type]) {
    const [ic, def] = CALLOUTS[type];
    return `<aside class="callout callout-${type}"><div class="callout-title">${icon(ic)}${esc(rest || def)}</div>${parseBlocks(body, ctx)}</aside>`;
  }
  if (type === 'esercizio') {
    const [idPart, ...titleParts] = rest.split('|');
    const exId = idPart.trim();
    const title = titleParts.join('|').trim() || 'Esercizio';
    const sections = { testo: [], suggerimenti: [], soluzione: [] };
    let cur = 'testo';
    let hint = null;
    for (const l of body) {
      const sm = l.match(/^:::\s*(suggerimento|soluzione)\s*$/i);
      if (sm) {
        if (sm[1].toLowerCase() === 'suggerimento') { hint = []; sections.suggerimenti.push(hint); cur = 'hint'; }
        else { cur = 'soluzione'; }
        continue;
      }
      if (cur === 'testo') sections.testo.push(l);
      else if (cur === 'hint') hint.push(l);
      else sections.soluzione.push(l);
    }
    ctx.exercises.push(exId);
    const nh = sections.suggerimenti.length;
    let h = `<div class="exercise" data-ex="${esc(exId)}" id="${esc(ctx.idPrefix + 'es-' + slugify(exId))}">`;
    h += `<div class="ex-head"><span class="ex-badge">Esercizio</span><h4>${inline(title)}</h4><label class="check"><input type="checkbox" data-ex-done> Fatto</label></div>`;
    h += `<div class="ex-body">${parseBlocks(sections.testo, ctx)}</div>`;
    h += `<div class="ex-attempt"><label>Il tuo tentativo (si salva da solo)</label><textarea data-ex-attempt rows="3" placeholder="Scrivi qui la tua risposta prima di guardare la soluzione"></textarea></div>`;
    sections.suggerimenti.forEach((s, k) => {
      h += `<div class="ex-hint" data-hint="${k}" hidden><div class="lbl">${icon('bulb', 'i-sm')}Suggerimento ${k + 1} di ${nh}</div>${parseBlocks(s, ctx)}</div>`;
    });
    if (sections.soluzione.length) h += `<div class="ex-solution" hidden><div class="lbl">${icon('check', 'i-sm')}Soluzione spiegata</div>${parseBlocks(sections.soluzione, ctx)}</div>`;
    h += '<div class="ex-actions">';
    if (nh) h += `<button type="button" class="btn btn-sm ex-hint-btn" data-action="hint">${icon('bulb', 'i-sm')}<span>Suggerimento (1 di ${nh})</span></button>`;
    if (sections.soluzione.length) h += `<button type="button" class="btn btn-sm" data-action="solution">${icon('eye', 'i-sm')}<span>Ho provato: mostra la soluzione</span></button>`;
    h += '</div></div>';
    return h;
  }
  // tipo sconosciuto: mostra il contenuto come normale testo
  return parseBlocks(body, ctx);
}
