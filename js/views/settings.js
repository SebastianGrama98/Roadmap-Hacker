// views/settings.js — impostazioni, backup, importazione, ripristino.

import { content } from '../content.js';
import { db, STORES, storageInfo, requestPersistence, storageMode } from '../db.js';
import { getSettings, setSettings, DEFAULTS, replaceSettings } from '../settings.js';
import { exportAll, importAll, inspectBackup, backupFilename, notesToMarkdown } from '../backup.js';
import { html, raw, icon, esc, mount, toast, dialog, download, fmtDateTime, emit, isoDate } from '../ui.js';

const LABEL = { kv: 'Impostazioni di studio e calendario', progress: 'Stato di lezioni e argomenti', bookmarks: 'Segnalibri', notes: 'Appunti e dubbi', quizResults: 'Risultati delle verifiche', srs: 'Schede di ripasso', sessions: 'Sessioni di studio', projects: 'Progetti', attempts: 'Tentativi negli esercizi', images: 'Immagini' };

export async function render(el) {
  const s = getSettings();
  const info = await storageInfo();
  const counts = {};
  for (const k of Object.keys(STORES)) counts[k] = await db.count(k);
  el.dataset.title = 'Impostazioni e backup';
  const root = mount(el);
  root.innerHTML = String(html`
    <div class="page-head"><div><h2>Impostazioni e backup</h2><p>Versione dei contenuti: ${content.curriculum.meta.version} (${content.curriculum.meta.built}).</p></div></div>
    <div class="grid grid-2">
      <section class="card">
        <h3>${icon('settings')} Profilo e aspetto</h3>
        <label class="field"><span>Il tuo nome</span><input type="text" id="s-name" value="${s.name}"></label>
        <label class="field"><span>Tema</span><select id="s-theme">${[['dark', 'Scuro (antracite)'], ['light', 'Chiaro'], ['auto', 'Come il sistema']].map(([k, v]) => html`<option value="${k}" ${raw(s.theme === k ? 'selected' : '')}>${v}</option>`)}</select></label>
        <label class="field"><span>Dimensione del testo nelle lezioni: <b id="fs-val">${Math.round(s.fontScale * 100)}%</b></span><input type="range" id="s-font" min="0.85" max="1.4" step="0.05" value="${s.fontScale}"></label>
      </section>

      <section class="card">
        <h3>${icon('repeat')} Studio e ripasso</h3>
        <label class="field"><span>Nuove schede al giorno</span><input type="number" id="s-new" min="0" max="50" value="${s.newPerDay}"></label>
        <label class="field"><span>Ripassi massimi al giorno</span><input type="number" id="s-rev" min="5" max="200" value="${s.reviewsPerDay}"></label>
        <label class="check"><input type="checkbox" id="s-verify" ${raw(s.verifyMode ? 'checked' : '')}> Modalità verifica senza aiuti nelle lezioni</label>
        <label class="field" style="margin-top:12px"><span>Specializzazione della Fase 5</span><select id="s-track"><option value="">Non ancora scelta</option>${content.curriculum.tracks.map((t) => html`<option value="${t.id}" ${raw(s.track === t.id ? 'selected' : '')}>${t.name}</option>`)}</select></label>
      </section>

      <section class="card span-2">
        <h3>${icon('download')} Backup e trasferimento dei dati</h3>
        <div class="notice warn" style="margin-bottom:12px">${icon('alert', 'i-sm')} <b>I dati sono salvati solo in questo browser, su questo dispositivo.</b> Non esiste una sincronizzazione automatica: telefono e computer hanno archivi separati. Per spostare i progressi esporta il backup su un dispositivo e importalo sull'altro. Se cancelli i dati del browser senza backup, i progressi si perdono.</div>
        <div class="row" style="margin-bottom:10px">
          <button class="btn btn-primary" data-act="export">${icon('download', 'i-sm')} Esporta backup completo (.json)</button>
          <label class="btn">${icon('upload', 'i-sm')} Importa un backup<input type="file" id="imp" accept="application/json,.json" hidden></label>
          <button class="btn" data-act="notes">${icon('note', 'i-sm')} Esporta appunti (.md)</button>
        </div>
        <p class="muted" style="font-size:.9rem;margin:0">Ultimo backup: <b>${s.lastBackup ? fmtDateTime(s.lastBackup) : 'mai'}</b>. Consiglio: un backup ogni domenica, salvato su Google Drive, OneDrive o una chiavetta.</p>
        <details class="fold"><summary>${icon('right', 'i-sm')} Cosa contiene il backup</summary>
          <div class="table-wrap" style="margin-top:8px"><table><tbody>${Object.keys(STORES).map((k) => html`<tr><td>${LABEL[k]}</td><td class="num">${counts[k]}</td></tr>`)}<tr><td>Impostazioni (tema, nome, limiti)</td><td class="num">sì</td></tr></tbody></table></div>
        </details>
      </section>

      <section class="card">
        <h3>${icon('shield')} Archiviazione</h3>
        <p class="muted" style="font-size:.92rem">${storageMode === 'memory' ? 'Attenzione: il browser non permette di salvare i dati.' : `Spazio usato: ${info.usage != null ? (info.usage / 1048576).toFixed(1) + ' MB' : 'non disponibile'}.`} Protezione dalla pulizia automatica: <b>${info.persisted ? 'attiva' : 'non attiva'}</b>.</p>
        ${info.persisted ? '' : html`<button class="btn btn-sm" data-act="persist">${icon('lock', 'i-sm')} Chiedi la protezione dei dati</button><p class="faint" style="font-size:.82rem;margin:8px 0 0">Su Android la protezione viene concessa più facilmente se installi l'app nella schermata Home.</p>`}
      </section>

      <section class="card">
        <h3>${icon('refresh')} Aggiornamenti dell'app</h3>
        <p class="muted" style="font-size:.92rem">L'app funziona offline. Quando pubblichi una nuova versione, compare un avviso «Aggiorna»: i tuoi dati non vengono toccati.</p>
        <button class="btn btn-sm" data-act="update">${icon('refresh', 'i-sm')} Controlla aggiornamenti</button>
      </section>

      <section class="card span-2" style="border-color:color-mix(in srgb,var(--danger) 40%,var(--border))">
        <h3 style="color:var(--danger)">${icon('alert')} Zona pericolosa</h3>
        <p class="muted" style="font-size:.92rem">Cancella tutti i progressi, appunti, progetti e impostazioni da questo dispositivo. Prima fai un backup.</p>
        <button class="btn btn-danger btn-sm" data-act="wipe">${icon('trash', 'i-sm')} Azzera tutti i dati</button>
      </section>
    </div>
  `);

  const $ = (q) => root.querySelector(q);
  $('#s-name').addEventListener('change', (e) => { setSettings({ name: e.target.value.trim() }); toast('Nome salvato.'); });
  $('#s-theme').addEventListener('change', (e) => { setSettings({ theme: e.target.value }); emit('settings'); });
  $('#s-font').addEventListener('input', (e) => { setSettings({ fontScale: Number(e.target.value) }); $('#fs-val').textContent = `${Math.round(Number(e.target.value) * 100)}%`; });
  $('#s-new').addEventListener('change', (e) => { setSettings({ newPerDay: Math.max(0, Math.min(50, Number(e.target.value) || 0)) }); emit('srs'); toast('Limite aggiornato.'); });
  $('#s-rev').addEventListener('change', (e) => { setSettings({ reviewsPerDay: Math.max(5, Math.min(200, Number(e.target.value) || 30)) }); emit('srs'); toast('Limite aggiornato.'); });
  $('#s-verify').addEventListener('change', (e) => { setSettings({ verifyMode: e.target.checked }); toast(e.target.checked ? 'Modalità verifica attiva.' : 'Modalità verifica disattivata.'); });
  $('#s-track').addEventListener('change', (e) => { setSettings({ track: e.target.value }); emit('calendar'); toast('Specializzazione aggiornata: il calendario della Fase 5 è stato ricalcolato.'); });

  $('#imp').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let data;
    try { data = JSON.parse(await file.text()); } catch (err) { toast('Il file non è un JSON valido.', { type: 'error' }); return; }
    let summary;
    try { summary = inspectBackup(data); } catch (err) { toast(err.message, { type: 'error', timeout: 7000 }); return; }
    const lines = Object.entries(summary.counts).filter(([, n]) => n).map(([k, n]) => `<li>${esc(LABEL[k])}: ${n}</li>`).join('');
    const mode = await chooseMode(`<p>Backup del <b>${esc(summary.exportedAt ? fmtDateTime(summary.exportedAt) : 'data sconosciuta')}</b>.</p><ul>${lines || '<li>Nessun dato</li>'}</ul>`);
    if (!mode) return;
    if (mode === 'replace') {
      const ok = await dialog({ title: 'Sostituire tutti i dati?', body: esc('I dati attuali di questo dispositivo verranno cancellati e sostituiti da quelli del backup. Se non sei sicuro, esporta prima un backup dei dati attuali.'), confirmLabel: 'Sostituisci', danger: true });
      if (!ok) return;
    }
    try {
      await importAll(data, mode);
      toast('Backup importato. Ricarico l\'app…', { type: 'ok' });
      setTimeout(() => location.reload(), 900);
    } catch (err) {
      toast(`Importazione non riuscita: ${err.message}`, { type: 'error', timeout: 8000 });
    }
  });

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    switch (b.dataset.act) {
      case 'export': {
        const data = await exportAll();
        download(backupFilename(), JSON.stringify(data));
        setSettings({ lastBackup: Date.now() });
        toast('Backup esportato. Salvalo fuori dal dispositivo (cloud o chiavetta).', { type: 'ok', timeout: 6000 });
        render(el);
        break;
      }
      case 'notes': {
        const notes = await db.all('notes');
        if (!notes.length) { toast('Non ci sono appunti da esportare.'); return; }
        download(`appunti-accademia-${isoDate()}.md`, notesToMarkdown(notes), 'text/markdown');
        break;
      }
      case 'persist': {
        const ok = await requestPersistence();
        toast(ok ? 'Protezione attiva.' : 'Il browser non l\'ha concessa ora. Installa l\'app e riprova; intanto fai backup regolari.', { type: ok ? 'ok' : 'warn', timeout: 6000 });
        render(el);
        break;
      }
      case 'update': {
        const reg = window.__accSW || (await navigator.serviceWorker?.getRegistration());
        if (!reg) { toast('Aggiornamenti offline non disponibili in questa modalità.'); return; }
        await reg.update();
        toast(reg.waiting ? 'Nuova versione pronta: usa il pulsante «Aggiorna» nell\'avviso.' : 'Hai già l\'ultima versione.');
        break;
      }
      case 'wipe': {
        const v = await dialog({ title: 'Azzerare tutto?', body: esc('Scrivi AZZERA per confermare. Questa operazione non si può annullare senza un backup.'), input: 'text', inputLabel: 'Conferma', confirmLabel: 'Azzera tutto', danger: true });
        if (v !== 'AZZERA') { if (v !== null) toast('Testo non corretto: nessun dato cancellato.'); return; }
        for (const k of Object.keys(STORES)) await db.clear(k);
        try { localStorage.removeItem('acc.timer'); } catch (err) { /* ignorato */ }
        replaceSettings({ ...DEFAULTS });
        toast('Dati azzerati.');
        setTimeout(() => { location.hash = '#/'; location.reload(); }, 700);
        break;
      }
      default: break;
    }
  });
}

function chooseMode(bodyHtml) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'dialog';
    d.innerHTML = `<form method="dialog"><h2>Importare questo backup?</h2><div class="dialog-body">${bodyHtml}<p><b>Sostituisci</b>: cancella i dati attuali e usa quelli del backup (per spostarti su un nuovo dispositivo).<br><b>Unisci</b>: aggiunge e aggiorna senza cancellare.</p></div>
      <div class="dialog-actions"><button value="cancel" class="btn btn-ghost">Annulla</button><button value="merge" class="btn">Unisci</button><button value="replace" class="btn btn-primary">Sostituisci</button></div></form>`;
    document.body.append(d);
    d.addEventListener('close', () => { const v = d.returnValue; d.remove(); resolve(v === 'merge' || v === 'replace' ? v : null); });
    d.showModal();
  });
}
