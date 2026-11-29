/* Heirloom family sharing: sign-in, invites and sync with a Supabase project.
   The app stays local-first. When sharing is on, the storyteller's device pushes changes to the
   family's cloud copy, and each family member's device pulls what is shared with them. */
(function () {
  const SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  const SYNCED = ['meta', 'people', 'events', 'heirlooms', 'letters', 'gifts'];
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };

  /* ---------- backend: Supabase, or a stand-in used by tests ---------- */
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load the sign-in library. Check your connection.')); document.head.appendChild(s); });
  }
  const unwrap = r => { if (r.error) throw new Error(r.error.message || 'Something went wrong. Try again.'); return r.data; };

  async function supabaseBackend(cfg) {
    if (!window.supabase) await loadScript(SDK);
    const sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    return {
      async getUser() { const { data } = await sb.auth.getSession(); return data.session ? { id: data.session.user.id, email: data.session.user.email } : null; },
      async sendCode(email, redirect) { unwrap(await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect, shouldCreateUser: true } })); },
      async verifyCode(email, token) { const d = unwrap(await sb.auth.verifyOtp({ email, token, type: 'email' })); return { id: d.user.id, email: d.user.email }; },
      async signOut() { await sb.auth.signOut(); },
      async myMemberships() {
        const u = await this.getUser(); if (!u) return [];
        const rows = unwrap(await sb.from('members').select('family_id, role, person_id, display_name, families(name, owner_id)').eq('user_id', u.id).eq('status', 'active'));
        return rows.map(r => ({ family_id: r.family_id, role: r.role, person_id: r.person_id, display_name: r.display_name, family_name: r.families?.name, owner_id: r.families?.owner_id }));
      },
      async createFamily(name, ownerName) {
        const u = await this.getUser();
        const f = unwrap(await sb.from('families').insert({ name, owner_id: u.id }).select('id').single());
        unwrap(await sb.from('members').insert({ family_id: f.id, user_id: u.id, person_id: 'me', display_name: ownerName, email: u.email, role: 'owner', status: 'active', invite_code: null, joined_at: new Date().toISOString() }));
        return f.id;
      },
      async upsertRecords(rows) { for (let i = 0; i < rows.length; i += 200) unwrap(await sb.from('records').upsert(rows.slice(i, i + 200), { onConflict: 'family_id,store,id' })); },
      async pullRecords(fid, since) {
        let q = sb.from('records').select('store, id, data, deleted, updated_at').eq('family_id', fid).order('updated_at', { ascending: true }).limit(1000);
        if (since) q = q.gt('updated_at', since);
        return unwrap(await q);
      },
      async upload(fid, id, blob) { const r = await sb.storage.from('media').upload(`${fid}/${id}`, blob, { upsert: true, contentType: blob.type || 'application/octet-stream' }); if (r.error && !/exists/i.test(r.error.message)) throw new Error(r.error.message); },
      async download(fid, id) { const r = await sb.storage.from('media').download(`${fid}/${id}`); return r.error ? null : r.data; },
      async listMembers(fid) { return unwrap(await sb.from('members').select('id, person_id, display_name, email, role, status, invite_code, joined_at').eq('family_id', fid)); },
      async invite(fid, m) { return unwrap(await sb.from('members').insert({ family_id: fid, ...m }).select('id, invite_code').single()); },
      async revoke(id) { unwrap(await sb.from('members').update({ status: 'revoked', invite_code: null }).eq('id', id)); },
      async inviteInfo(code) { const d = unwrap(await sb.rpc('invite_info', { code })); return d && d[0] ? d[0] : null; },
      async acceptInvite(code) { return unwrap(await sb.rpc('accept_invite', { code })); },
      async putKey(row) { const r = await sb.from('letter_keys').insert(row); if (r.error && !/duplicate/i.test(r.error.message)) throw new Error(r.error.message); },
      async getKey(fid, lid) { const r = await sb.from('letter_keys').select('key').eq('family_id', fid).eq('letter_id', lid).maybeSingle(); return r.data ? r.data.key : null; },
      async release(fid, lid) { unwrap(await sb.rpc('release_letter', { fid, lid })); }
    };
  }

  const blobToDataUrl = b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); });
  function mockBackend(mock) {
    const call = (m, ...a) => mock.call(m, a, lsGet('heirloom-mock-session'));
    return {
      async getUser() { return call('getUser'); },
      async sendCode(email) { return call('sendCode', email); },
      async verifyCode(email, code) { const u = await call('verifyCode', email, code); lsSet('heirloom-mock-session', u.email); return u; },
      async signOut() { lsSet('heirloom-mock-session', null); },
      myMemberships: () => call('myMemberships'), createFamily: (n, o) => call('createFamily', n, o),
      upsertRecords: rows => call('upsertRecords', rows), pullRecords: (f, s) => call('pullRecords', f, s),
      async upload(f, id, blob) { return call('upload', f, id, await blobToDataUrl(blob)); },
      async download(f, id) { const d = await call('download', f, id); return d ? (await fetch(d)).blob() : null; },
      listMembers: f => call('listMembers', f), invite: (f, m) => call('invite', f, m), revoke: id => call('revoke', id),
      inviteInfo: c => call('inviteInfo', c), acceptInvite: c => call('acceptInvite', c),
      putKey: r => call('putKey', r), getKey: (f, l) => call('getKey', f, l), release: (f, l) => call('release', f, l)
    };
  }

  /* ---------- the sharing manager ---------- */
  const Cloud = {
    api: null, user: null, state: null, status: 'off', lastSync: null, error: '',
    applying: false, queue: new Map(), blobQueue: new Set(), timer: null, onChange: null, unlockFor: null,

    config() {
      if (window.HEIRLOOM_CLOUD_MOCK) return { mock: true };
      try { const c = JSON.parse(lsGet('heirloom-cloud-config') || 'null'); if (c && c.url && c.key) return c; } catch (e) {}
      const g = window.HEIRLOOM_CONFIG; return g && g.supabaseUrl && g.supabaseAnonKey ? { url: g.supabaseUrl, key: g.supabaseAnonKey } : null;
    },
    setConfig(url, key) { lsSet('heirloom-cloud-config', url ? JSON.stringify({ url: url.trim().replace(/\/$/, ''), key: key.trim() }) : null); this.api = null; },
    get configured() { return !!this.config(); },
    get active() { return !!(this.state && this.user); },
    get isOwner() { return this.active && this.state.role === 'owner'; },
    get isMember() { return this.active && this.state.role !== 'owner'; },

    async connect() {
      const cfg = this.config(); if (!cfg) throw new Error('Family sharing is not connected yet.');
      if (!this.api) this.api = cfg.mock ? mockBackend(window.HEIRLOOM_CLOUD_MOCK) : await supabaseBackend(cfg);
      return this.api;
    },

    /* called once at start-up, before the app draws anything */
    async boot(Store) {
      this.Store = Store;
      this.state = await Store.get('meta', 'cloud');
      const params = new URLSearchParams(location.search);
      const invite = params.get('invite');
      const carried = params.get('c');
      if (carried && !this.configured) { try { const c = JSON.parse(decodeURIComponent(escape(atob(carried.replace(/-/g, '+').replace(/_/g, '/'))))); if (c.u && c.k) this.setConfig(c.u, c.k); } catch (e) {} }
      if (!this.configured) return { invite: invite || null };
      try {
        await this.connect();
        this.user = await this.api.getUser();
      } catch (e) { this.error = e.message; return { invite }; }
      if (this.state && !this.user) this.status = 'signed-out';
      if (this.active) { this.status = 'on'; this.attach(); this.pull().catch(() => {}); this.startTimers(); }
      return { invite };
    },

    /* ---------- sign-in ---------- */
    async sendCode(email) { await this.connect(); const u = new URL(location.href); await this.api.sendCode(email.trim(), u.origin + u.pathname + u.search); },
    async verifyCode(email, code) { await this.connect(); this.user = await this.api.verifyCode(email.trim(), code.trim()); return this.user; },
    async signOut() {
      try { await this.connect(); await this.api.signOut(); } catch (e) {}
      const wasMember = this.isMember;
      this.user = null; this.state = null; this.status = 'off';
      await this.Store.del('meta', 'cloud');
      return wasMember;
    },

    /* ---------- the storyteller turns sharing on ---------- */
    async startSharing(profile) {
      await this.connect();
      if (!this.user) throw new Error('Sign in first.');
      const mine = (await this.api.myMemberships()).find(m => m.role === 'owner');
      const fid = mine ? mine.family_id : await this.api.createFamily(`${profile.name}’s family`, profile.name);
      this.state = { id: 'cloud', familyId: fid, role: 'owner', personId: 'me', email: this.user.email, since: null };
      await this.Store.put('meta', this.state);
      this.attach();
      await this.pushAll();
      if (mine) await this.pull();
      this.status = 'on'; this.startTimers();
      return fid;
    },

    /* ---------- a family member joins with an invite ---------- */
    async inviteInfo(code) { await this.connect(); return this.api.inviteInfo(code); },
    async joinWithInvite(code) {
      await this.connect();
      const fid = await this.api.acceptInvite(code);
      return this.becomeMember(fid);
    },
    async becomeMember(fid) {
      const m = (await this.api.myMemberships()).find(x => x.family_id === fid);
      if (!m) throw new Error('This account is not part of that family.');
      await this.Store.clear();
      this.state = { id: 'cloud', familyId: fid, role: m.role, personId: m.person_id, familyName: m.family_name, name: m.display_name, email: this.user.email, since: null };
      await this.Store.put('meta', this.state);
      this.attach();
      await this.pull();
      this.status = 'on'; this.startTimers();
      return m;
    },
    async memberships() { await this.connect(); return this.api.myMemberships(); },

    /* ---------- invites (storyteller) ---------- */
    async members() { if (!this.isOwner) return []; await this.connect(); return this.api.listMembers(this.state.familyId); },
    async invite(person, role, email) {
      return this.api.invite(this.state.familyId, { person_id: person.id, display_name: person.name, email: email || null, role });
    },
    async revoke(id) { await this.api.revoke(id); },
    inviteLink(code) {
      const u = new URL(location.href);
      let link = `${u.origin}${u.pathname}?invite=${code}`;
      const g = window.HEIRLOOM_CONFIG, cfg = this.config();
      if (cfg && cfg.url && !(g && g.supabaseUrl)) link += '&c=' + btoa(unescape(encodeURIComponent(JSON.stringify({ u: cfg.url, k: cfg.key })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return link;
    },

    /* ---------- letters ---------- */
    async letterKey(letterId) {
      if (!this.isMember) return null;
      await this.connect();
      return this.api.getKey(this.state.familyId, letterId);
    },
    async release(letterId) { await this.connect(); await this.api.release(this.state.familyId, letterId); await this.pull(); },

    /* ---------- tracking local changes ---------- */
    attach() {
      const S = this.Store; if (S._cloudWrapped) return; S._cloudWrapped = true;
      const put = S.put.bind(S), del = S.del.bind(S), putBlob = S.putBlob.bind(S), mediaInfo = S.mediaInfo.bind(S), mediaUrl = S.mediaUrl.bind(S);
      S.put = async (store, rec) => { const r = await put(store, rec); if (!this.applying) this.track(store, rec.id, false); return r; };
      S.del = async (store, id) => { await del(store, id); if (!this.applying) this.track(store, id, true); };
      S.putBlob = async blob => { const id = await putBlob(blob); if (this.active) { this.blobQueue.add(id); this.schedule(); } return id; };
      const ensure = async ref => {
        if (!ref || ref.startsWith('url:') || !this.active) return;
        if (await S.get('blobs', ref)) return;
        try { const b = await this.api.download(this.state.familyId, ref); if (b) { this.applying = true; await put('blobs', { id: ref, blob: b, type: b.type, size: b.size }); this.applying = false; } } catch (e) { this.applying = false; }
      };
      S.mediaUrl = async ref => { await ensure(ref); return mediaUrl(ref); };
      S.mediaInfo = async ref => { await ensure(ref); return mediaInfo(ref); };
    },
    track(store, id, deleted) {
      if (!this.active || !SYNCED.includes(store)) return;
      if (store === 'meta' && id !== 'profile') return;
      if (this.isMember && store !== 'events') return;
      this.queue.set(store + '\u0000' + id, { store, id, deleted }); this.schedule();
    },
    schedule() { clearTimeout(this.timer); this.timer = setTimeout(() => this.flush().catch(e => { this.error = e.message; this.status = 'error'; this.emit(); }), 1200); },

    toRow(store, rec) {
      const fid = this.state.familyId;
      if (store === 'letters' && rec.status === 'draft') return null;
      if (store === 'meta' && rec.id !== 'profile') return null;
      if (this.isMember && (store !== 'events' || rec.toldBy !== this.state.personId)) return null;
      const data = { ...rec }; delete data.draft;
      let visible = null;
      if (store === 'events' && rec.visibleTo !== 'all') visible = Array.isArray(rec.visibleTo) ? rec.visibleTo : [];
      if (store === 'gifts' && rec.to) visible = [rec.to];
      return { family_id: fid, store, id: rec.id, data, visible_to: visible, deleted: false };
    },
    async flush() {
      if (!this.active) return;
      const items = [...this.queue.values()]; this.queue.clear();
      const rows = [];
      for (const it of items) {
        if (it.deleted) { if (this.isOwner) rows.push({ family_id: this.state.familyId, store: it.store, id: it.id, data: {}, visible_to: [], deleted: true }); continue; }
        const rec = await this.Store.get(it.store, it.id);
        const row = rec && this.toRow(it.store, rec);
        if (row) rows.push(row);
      }
      this.status = 'syncing'; this.emit();
      await this.uploadBlobs();
      if (rows.length) await this.api.upsertRecords(rows);
      if (this.isOwner) await this.pushKeys(rows.filter(r => r.store === 'letters' && !r.deleted).map(r => r.data));
      this.status = 'on'; this.lastSync = new Date(); this.error = ''; this.emit();
    },
    async uploadBlobs() {
      const ids = [...this.blobQueue]; this.blobQueue.clear();
      for (const id of ids) { const b = await this.Store.get('blobs', id); if (b) await this.api.upload(this.state.familyId, id, b.blob); }
    },
    async pushKeys(letters) {
      const sent = new Set(((await this.Store.get('meta', 'cloud-keys')) || {}).ids || []);
      for (const l of letters) {
        if (sent.has(l.id) || l.status !== 'sealed') continue;
        const k = await this.Store.get('keys', l.id);
        if (!k) continue;
        const date = this.unlockFor ? this.unlockFor(l) : null;
        await this.api.putKey({ family_id: this.state.familyId, letter_id: l.id, recipient: l.to, unlock_at: date ? date + 'T00:00:00Z' : null, keeper: l.unlock && l.unlock.type === 'milestone' ? l.unlock.keeper : null, key: k.k });
        sent.add(l.id);
      }
      this.applying = true; await this.Store.put('meta', { id: 'cloud-keys', ids: [...sent] }); this.applying = false;
    },
    async pushAll() {
      for (const store of SYNCED) for (const rec of await this.Store.all(store)) this.track(store, rec.id, false);
      for (const b of await this.Store.all('blobs')) this.blobQueue.add(b.id);
      clearTimeout(this.timer); await this.flush();
    },

    /* ---------- receiving changes ---------- */
    async pull() {
      if (!this.active) return 0;
      await this.connect();
      const rows = await this.api.pullRecords(this.state.familyId, this.state.since);
      if (!rows.length) { this.lastSync = new Date(); this.emit(); return 0; }
      this.applying = true;
      try {
        for (const r of rows) {
          if (this.queue.has(r.store + '\u0000' + r.id)) continue;
          if (r.deleted) await this.Store.del(r.store, r.id);
          else await this.Store.put(r.store, r.data);
        }
        this.state.since = rows[rows.length - 1].updated_at;
        await this.Store.put('meta', this.state);
      } finally { this.applying = false; }
      this.lastSync = new Date(); this.emit();
      return rows.length;
    },
    startTimers() {
      if (this._timers) return; this._timers = true;
      const tick = async () => { if (document.visibilityState === 'visible' && this.active) { const n = await this.pull().catch(() => 0); if (n && this.onChange) this.onChange(); } };
      setInterval(tick, 60000);
      window.addEventListener('focus', tick);
    },
    emit() { if (this.onStatus) this.onStatus(); }
  };

  window.Cloud = Cloud;
})();
