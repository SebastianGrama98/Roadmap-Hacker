// db.js — archivio locale con IndexedDB.
// Se IndexedDB non è disponibile (es. navigazione privata molto restrittiva),
// l'app funziona in memoria e avvisa che i dati non verranno salvati.

const DB_NAME = 'accademia-informatica';
const DB_VERSION = 1;

/** Archivi e relativa chiave. */
export const STORES = {
  kv: 'key',            // valori vari: posizioni di lettura, calendario, contatori
  progress: 'id',       // stato di lezioni e argomenti
  bookmarks: 'id',      // segnalibri
  notes: 'id',          // appunti e dubbi
  quizResults: 'id',    // risultati delle verifiche
  srs: 'id',            // schede di ripasso
  sessions: 'id',       // sessioni di studio (ore)
  projects: 'id',       // progetti del portfolio
  attempts: 'id',       // tentativi scritti negli esercizi
  images: 'id',         // immagini allegate ai progetti
};

let idb = null;
let memory = null;
export let storageMode = 'idb';

function openDB() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const [name, keyPath] of Object.entries(STORES)) {
        if (!d.objectStoreNames.contains(name)) d.createObjectStore(name, { keyPath });
      }
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(new Error('Database bloccato da un\'altra scheda'));
  });
}

export async function initDB() {
  try {
    if (!('indexedDB' in window)) throw new Error('IndexedDB assente');
    idb = await openDB();
    idb.onversionchange = () => { idb.close(); location.reload(); };
  } catch (e) {
    console.warn('IndexedDB non disponibile, uso la memoria temporanea.', e);
    storageMode = 'memory';
    memory = Object.fromEntries(Object.keys(STORES).map((k) => [k, new Map()]));
  }
}

const clone = (v) => (v === undefined ? undefined : structuredClone(v));

function request(r) {
  return new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
}
function finished(t) {
  return new Promise((resolve, reject) => { t.oncomplete = () => resolve(); t.onerror = () => reject(t.error); t.onabort = () => reject(t.error); });
}

export const db = {
  async get(store, key) {
    if (memory) return clone(memory[store].get(key));
    return request(idb.transaction(store).objectStore(store).get(key));
  },
  async put(store, value) {
    if (memory) { memory[store].set(value[STORES[store]], clone(value)); return; }
    const t = idb.transaction(store, 'readwrite');
    t.objectStore(store).put(value);
    return finished(t);
  },
  async bulkPut(store, values) {
    if (memory) { for (const v of values) memory[store].set(v[STORES[store]], clone(v)); return; }
    const t = idb.transaction(store, 'readwrite');
    const s = t.objectStore(store);
    for (const v of values) s.put(v);
    return finished(t);
  },
  async del(store, key) {
    if (memory) { memory[store].delete(key); return; }
    const t = idb.transaction(store, 'readwrite');
    t.objectStore(store).delete(key);
    return finished(t);
  },
  async all(store) {
    if (memory) return [...memory[store].values()].map(clone);
    return request(idb.transaction(store).objectStore(store).getAll());
  },
  async clear(store) {
    if (memory) { memory[store].clear(); return; }
    const t = idb.transaction(store, 'readwrite');
    t.objectStore(store).clear();
    return finished(t);
  },
  async count(store) {
    if (memory) return memory[store].size;
    return request(idb.transaction(store).objectStore(store).count());
  },
};

export async function kvGet(key, fallback = null) {
  const r = await db.get('kv', key);
  return r === undefined ? fallback : r.value;
}
export async function kvSet(key, value) {
  return db.put('kv', { key, value });
}

/** Chiede al browser di non cancellare i dati in caso di poco spazio. */
export async function requestPersistence() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch (e) { /* non supportato */ }
  return false;
}

export async function storageInfo() {
  const info = { persisted: false, usage: null, quota: null, mode: storageMode };
  try {
    if (navigator.storage?.persisted) info.persisted = await navigator.storage.persisted();
    if (navigator.storage?.estimate) {
      const e = await navigator.storage.estimate();
      info.usage = e.usage; info.quota = e.quota;
    }
  } catch (e) { /* ignorato */ }
  return info;
}
