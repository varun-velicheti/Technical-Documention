/* Heirloom storage: everything lives on this device in IndexedDB (records + media blobs).
   Falls back to memory when IndexedDB is unavailable (private windows, sandboxed previews). */
(function () {
  const DB_NAME = 'heirloom';
  const DB_VERSION = 2;
  const STORES = ['meta', 'people', 'events', 'heirlooms', 'letters', 'gifts', 'blobs', 'keys'];
  let db = null;
  const mem = Object.fromEntries(STORES.map(s => [s, new Map()]));
  let persistent = false;

  function open() {
    return new Promise(resolve => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const d = req.result;
          STORES.forEach(s => { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); });
        };
        req.onsuccess = () => { db = req.result; persistent = true; resolve(true); };
        req.onerror = () => resolve(false);
        req.onblocked = () => resolve(false);
        setTimeout(() => resolve(!!db), 2500);
      } catch (e) { resolve(false); }
    });
  }

  function tx(store, mode, fn) {
    if (!db) return Promise.resolve(fn(null));
    return new Promise((resolve, reject) => {
      try {
        const t = db.transaction(store, mode);
        const os = t.objectStore(store);
        const out = fn(os);
        t.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
        t.onerror = () => reject(t.error);
      } catch (e) { reject(e); }
    });
  }

  const Store = {
    get persistent() { return persistent; },
    async init() { await open(); return persistent; },
    uid(prefix) { return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },

    async all(store) {
      if (!db) return [...mem[store].values()];
      return new Promise((resolve, reject) => {
        try {
          const req = db.transaction(store, 'readonly').objectStore(store).getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => reject(req.error);
        } catch (e) { resolve([...mem[store].values()]); }
      });
    },
    async get(store, id) {
      if (!db) return mem[store].get(id) || null;
      return new Promise(resolve => {
        try {
          const req = db.transaction(store, 'readonly').objectStore(store).get(id);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
      });
    },
    async put(store, rec) {
      if (!db) { mem[store].set(rec.id, rec); return rec; }
      await tx(store, 'readwrite', os => os.put(rec));
      return rec;
    },
    async del(store, id) {
      if (!db) { mem[store].delete(id); return; }
      await tx(store, 'readwrite', os => os.delete(id));
    },
    async clear() {
      for (const s of STORES) {
        mem[s].clear();
        if (db) await tx(s, 'readwrite', os => os.clear());
      }
    },

    /* media: either a bundled file ("url:assets/img/x.jpg") or a stored blob id */
    async putBlob(blob) {
      const id = this.uid('blob');
      await this.put('blobs', { id, blob, type: blob.type, size: blob.size });
      return id;
    },
    _urls: new Map(),
    async mediaUrl(ref) {
      if (!ref) return '';
      if (ref.startsWith('url:')) return ref.slice(4);
      if (this._urls.has(ref)) return this._urls.get(ref);
      const rec = await this.get('blobs', ref);
      if (!rec) return '';
      const u = URL.createObjectURL(rec.blob);
      this._urls.set(ref, u);
      return u;
    },

    async mediaInfo(ref) {
      if (!ref) return { url: '', kind: 'image' };
      if (ref.startsWith('url:')) return { url: ref.slice(4), kind: /\.(mp4|webm|mov|m4v)$/i.test(ref) ? 'video' : 'image' };
      const rec = await this.get('blobs', ref);
      return { url: await this.mediaUrl(ref), kind: rec && /^video\//.test(rec.type) ? 'video' : 'image' };
    },

    /* full-archive export: JSON with media inlined as data URIs, so nothing is locked in */
    async exportArchive() {
      const out = { format: 'heirloom-archive', version: 1, exportedAt: new Date().toISOString(), data: {} };
      for (const s of STORES) {
        if (s === 'blobs') continue;
        out.data[s] = await this.all(s);
      }
      out.data.blobs = [];
      for (const b of await this.all('blobs')) {
        out.data.blobs.push({ id: b.id, type: b.type, dataUrl: await blobToDataUrl(b.blob) });
      }
      return new Blob([JSON.stringify(out)], { type: 'application/json' });
    },
    async importArchive(file) {
      const json = JSON.parse(await file.text());
      if (json.format !== 'heirloom-archive') throw new Error('This file is not a Heirloom archive.');
      await this.clear();
      for (const [s, rows] of Object.entries(json.data)) {
        if (!STORES.includes(s)) continue;
        for (const r of rows) {
          if (s === 'blobs') {
            const blob = await (await fetch(r.dataUrl)).blob();
            await this.put('blobs', { id: r.id, blob, type: r.type, size: blob.size });
          } else await this.put(s, r);
        }
      }
    }
  };

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = () => reject(fr.error);
      fr.readAsDataURL(blob);
    });
  }

  /* Seal: letters are encrypted with AES-256-GCM before they are stored. The key is kept
     apart from the letter. (Production: the key is held by a time-lock service, see STRATEGY.md.) */
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const Seal = {
    available: !!(window.crypto && crypto.subtle),
    async seal(id, payload) {
      const text = JSON.stringify(payload);
      if (!this.available) return { alg: 'none', data: btoa(unescape(encodeURIComponent(text))) };
      const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text));
      const raw = await crypto.subtle.exportKey('raw', key);
      await Store.put('keys', { id, k: b64(raw) });
      return { alg: 'AES-256-GCM', iv: b64(iv), data: b64(ct) };
    },
    async open(id, sealed) {
      if (!sealed) return null;
      if (sealed.alg === 'none') return JSON.parse(decodeURIComponent(escape(atob(sealed.data))));
      const k = await Store.get('keys', id);
      if (!k) throw new Error('The key for this letter is missing.');
      const key = await crypto.subtle.importKey('raw', unb64(k.k), 'AES-GCM', false, ['decrypt']);
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(sealed.iv) }, key, unb64(sealed.data));
      return JSON.parse(dec.decode(pt));
    }
  };

  window.Store = Store;
  window.Seal = Seal;
})();
