// backup.js — esportazione e importazione di tutti i dati personali.

import { db, STORES } from './db.js';
import { getSettings, replaceSettings, setSettings } from './settings.js';
import { content } from './content.js';
import { isoDate, fmtDateTime , artDate } from './ui.js';

export const BACKUP_APP = 'accademia-informatica';
export const BACKUP_FORMAT = 1;

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
async function dataURLToBlob(url) { return (await fetch(url)).blob(); }

export async function exportAll() {
  const out = { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: new Date().toISOString(), settings: getSettings(), stores: {} };
  for (const store of Object.keys(STORES)) {
    if (store === 'images') continue;
    out.stores[store] = await db.all(store);
  }
  const imgs = await db.all('images');
  out.stores.images = [];
  for (const im of imgs) {
    const { blob, ...rest } = im;
    out.stores.images.push({ ...rest, dataURL: blob ? await blobToDataURL(blob) : null });
  }
  return out;
}

export function backupFilename() { return `accademia-backup-${isoDate()}.json`; }

/** Controlla un file di backup e ne riassume il contenuto. Lancia un errore se non è valido. */
export function inspectBackup(data) {
  if (!data || typeof data !== 'object') throw new Error('Il file non contiene dati validi.');
  if (data.app !== BACKUP_APP) throw new Error('Questo file non è un backup dell\'Accademia.');
  if (typeof data.format !== 'number' || data.format > BACKUP_FORMAT) throw new Error('Formato di backup non supportato (creato da una versione più recente?).');
  if (!data.stores || typeof data.stores !== 'object') throw new Error('Il backup è incompleto: mancano i dati.');
  const counts = {};
  for (const store of Object.keys(STORES)) {
    const arr = data.stores[store];
    if (arr !== undefined && !Array.isArray(arr)) throw new Error(`Sezione «${store}» non valida.`);
    counts[store] = (arr || []).length;
  }
  return { exportedAt: data.exportedAt, counts };
}

/**
 * Importa un backup.
 * mode = 'replace': cancella tutto e sostituisce; mode = 'merge': aggiunge e aggiorna senza cancellare.
 */
export async function importAll(data, mode = 'replace') {
  inspectBackup(data);
  for (const store of Object.keys(STORES)) {
    const arr = data.stores[store] || [];
    if (mode === 'replace') await db.clear(store);
    if (store === 'images') {
      const recs = [];
      for (const im of arr) {
        const { dataURL, ...rest } = im;
        recs.push({ ...rest, blob: dataURL ? await dataURLToBlob(dataURL) : null });
      }
      if (recs.length) await db.bulkPut(store, recs);
    } else if (arr.length) {
      await db.bulkPut(store, arr);
    }
  }
  if (data.settings) {
    if (mode === 'replace') replaceSettings({ ...data.settings, onboarded: true });
    else setSettings({ ...data.settings, ...getSettings() });
  }
}

/** Tutti gli appunti in un unico file Markdown, ordinati per categoria e data. */
export function notesToMarkdown(notes) {
  const byCat = {};
  for (const n of notes) (byCat[n.cat || 'altro'] ||= []).push(n);
  const catName = (c) => content.catById[c]?.name || 'Altro';
  let md = `# I miei appunti — Accademia Informatica\n\nEsportati ${artDate('il', Date.now(), fmtDateTime)} · ${notes.length} appunti\n\n`;
  for (const cat of Object.keys(byCat).sort()) {
    md += `## ${cat === 'altro' ? 'Altro' : `${cat} · ${catName(cat)}`}\n\n`;
    for (const n of byCat[cat].sort((a, b) => b.updatedAt - a.updatedAt)) {
      md += `### ${n.title || 'Senza titolo'}${n.type === 'dubbio' ? ` (dubbio${n.resolved ? ', risolto' : ', aperto'})` : ''}\n\n`;
      const links = [];
      if (n.lessonId && content.lessonById[n.lessonId]) links.push(`Lezione: ${content.lessonById[n.lessonId].title}`);
      if (n.topicId && content.topicById[n.topicId]) links.push(`Argomento: ${content.topicById[n.topicId].name}`);
      links.push(`Aggiornato: ${fmtDateTime(n.updatedAt)}`);
      md += `*${links.join(' · ')}*\n\n${(n.body || '').trim()}\n\n`;
    }
  }
  return md;
}
