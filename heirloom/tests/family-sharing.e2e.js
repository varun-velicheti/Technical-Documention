// End-to-end test of family sharing: three separate browsers share one stand-in server that applies
// the same access rules as supabase/schema.sql.
const { chromium } = require('playwright');
const crypto = require('crypto');

const db = { users: {}, families: [], members: [], records: new Map(), keys: [], blobs: {}, tick: 0 };
const now = () => new Date(Date.now() + (db.tick++)).toISOString();
const uidOf = email => email && db.users[email];
const fam = id => db.families.find(f => f.id === id);
const isOwner = (fid, u) => !!u && fam(fid)?.owner_id === u;
const mem = (fid, u) => db.members.find(m => m.family_id === fid && m.user_id === u && m.status === 'active');
const isMember = (fid, u) => !!u && !!mem(fid, u);
const myPerson = (fid, u) => mem(fid, u)?.person_id;
const canSee = (r, u) => {
  if (isOwner(r.family_id, u)) return true;
  if (!isMember(r.family_id, u)) return false;
  const me = myPerson(r.family_id, u);
  if (r.visible_to && !r.visible_to.includes(me)) return false;
  if (r.store === 'letters' && !(r.data.to === me || r.data.to === 'all' || r.data.unlock?.keeper === me)) return false;
  return true;
};
const api = {
  getUser: (u, email) => u ? { id: u, email } : null,
  sendCode: () => true,
  verifyCode: (u, _e, email, code) => { if (code !== '123456') throw new Error('Token has expired or is invalid'); if (!db.users[email]) db.users[email] = crypto.randomUUID(); return { id: db.users[email], email }; },
  myMemberships: u => db.members.filter(m => m.user_id === u && m.status === 'active').map(m => ({ family_id: m.family_id, role: m.role, person_id: m.person_id, display_name: m.display_name, family_name: fam(m.family_id).name, owner_id: fam(m.family_id).owner_id })),
  createFamily: (u, _e, name, ownerName) => { const id = crypto.randomUUID(); db.families.push({ id, name, owner_id: u }); db.members.push({ id: crypto.randomUUID(), family_id: id, user_id: u, person_id: 'me', display_name: ownerName, role: 'owner', status: 'active' }); return id; },
  upsertRecords: (u, _e, rows) => {
    for (const r of rows) {
      const k = r.family_id + '|' + r.store + '|' + r.id, ex = db.records.get(k);
      const ok = isOwner(r.family_id, u) || (isMember(r.family_id, u) && r.store === 'events' && r.data.toldBy === myPerson(r.family_id, u) && (!ex || ex.updated_by === u));
      if (!ok) throw new Error('new row violates row-level security policy for table "records"');
      db.records.set(k, { ...r, updated_at: now(), updated_by: u });
    }
    return true;
  },
  pullRecords: (u, _e, fid, since) => [...db.records.values()].filter(r => r.family_id === fid && (!since || r.updated_at > since) && canSee(r, u)).sort((a, b) => a.updated_at.localeCompare(b.updated_at)).map(r => ({ store: r.store, id: r.id, data: r.data, deleted: r.deleted, updated_at: r.updated_at })),
  upload: (u, _e, fid, id, data) => { if (!isOwner(fid, u) && !isMember(fid, u)) throw new Error('denied'); db.blobs[fid + '/' + id] = data; return true; },
  download: (u, _e, fid, id) => (isOwner(fid, u) || isMember(fid, u)) ? db.blobs[fid + '/' + id] || null : null,
  listMembers: (u, _e, fid) => (isOwner(fid, u) || isMember(fid, u)) ? db.members.filter(m => m.family_id === fid) : [],
  invite: (u, _e, fid, m) => { if (!isOwner(fid, u)) throw new Error('denied'); const row = { id: crypto.randomUUID(), family_id: fid, user_id: null, status: 'invited', invite_code: crypto.randomBytes(9).toString('hex'), ...m }; db.members.push(row); return { id: row.id, invite_code: row.invite_code }; },
  revoke: (u, _e, id) => { const m = db.members.find(x => x.id === id); if (!isOwner(m.family_id, u)) throw new Error('denied'); m.status = 'revoked'; m.invite_code = null; return true; },
  inviteInfo: (_u, _e, code) => { const m = db.members.find(x => x.invite_code === code && x.status === 'invited'); if (!m) return null; const f = fam(m.family_id); return { family_name: f.name, inviter: db.members.find(x => x.family_id === f.id && x.role === 'owner').display_name, person_name: m.display_name, role: m.role }; },
  acceptInvite: (u, _e, code) => { if (!u) throw new Error('Sign in first.'); const m = db.members.find(x => x.invite_code === code && x.status === 'invited'); if (!m || db.members.some(x => x.family_id === m.family_id && x.user_id === u)) throw new Error('This invite link has already been used or is no longer valid.'); Object.assign(m, { user_id: u, status: 'active', invite_code: null }); return m.family_id; },
  putKey: (u, _e, row) => { if (!isOwner(row.family_id, u)) throw new Error('denied'); if (!db.keys.some(k => k.family_id === row.family_id && k.letter_id === row.letter_id)) db.keys.push({ ...row }); return true; },
  getKey: (u, _e, fid, lid) => { const k = db.keys.find(x => x.family_id === fid && x.letter_id === lid); if (!k || !isMember(fid, u)) return null; const me = myPerson(fid, u); if (!(k.recipient === me || k.recipient === 'all')) return null; return ((k.unlock_at && k.unlock_at <= new Date().toISOString()) || k.released_at) ? k.key : null; },
  release: (u, _e, fid, lid) => { const k = db.keys.find(x => x.family_id === fid && x.letter_id === lid); if (!k || k.keeper !== myPerson(fid, u)) throw new Error('Only this letter’s keeper can release it.'); k.released_at = now(); const r = db.records.get(fid + '|letters|' + lid); r.data = { ...r.data, released: true }; r.updated_at = now(); return true; }
};
async function newDevice(browser, name, vp) {
  const ctx = await browser.newContext({ viewport: vp || { width: 1280, height: 860 } });
  const p = await ctx.newPage();
  await p.exposeFunction('__mockCall', (m, a, email) => { try { return { v: api[m](uidOf(email), email, ...(a || [])) ?? null }; } catch (e) { return { err: e.message }; } });
  await p.addInitScript(() => { window.HEIRLOOM_CLOUD_MOCK = { call: async (m, a, s) => { const r = await window.__mockCall(m, a, s); if (r.err) throw new Error(r.err); return r.v; } }; });
  p.on('pageerror', e => errors.push(name + ' PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(name + ' console: ' + m.text()); });
  return p;
}
const errors = [];
const nextBtn = p => p.click('.modal-foot .btn.primary:visible');
(async () => {
  const out = process.argv[2] || require('os').tmpdir(), base = process.env.HEIRLOOM_URL || 'http://localhost:8765/index.html';
  const b = await chromium.launch();
  // ---------- Raghav, the storyteller ----------
  const R = await newDevice(b, 'raghav');
  await R.goto(base + '#home'); await R.waitForTimeout(1500);
  await R.click('[data-act=start-own] >> nth=0'); await R.waitForTimeout(300);
  await nextBtn(R); await R.fill('#pr-name', 'Raghav Test'); await R.fill('#pr-born', '1958-03-14'); await nextBtn(R); await R.click('[data-save]'); await R.waitForTimeout(800);
  for (const [n, rel, born, keeper] of [['Aarav Test', 'Grandson', '2008-11-20', false], ['Lakshmi Test', 'Wife', '1961-07-02', true]]) {
    await R.evaluate(() => location.hash = 'family'); await R.waitForTimeout(400);
    await R.click('[data-act=new-person]'); await R.waitForTimeout(200);
    await R.fill('#p-name', n); await R.fill('#p-rel', rel); await R.fill('#p-born', born); if (keeper) await R.check('#p-keeper');
    await R.click('[data-save]'); await R.waitForTimeout(400);
  }
  // a memory for everyone (with a photo), and a private one
  for (const [title, vis, photo] of [['For the whole family', 'all', true], ['Only for me', 'me', false]]) {
    await R.click('#add-btn'); await R.click('.overlay [data-act=new-memory]'); await R.waitForTimeout(300);
    await R.fill('#m-title', title); await R.fill('#m-story', 'A story: ' + title); await nextBtn(R);
    await R.click('[data-prec=year]'); await R.fill('#m-year', '1985'); await nextBtn(R);
    if (photo) { await R.setInputFiles('.step:not([hidden]) input[type=file]', require('path').join(__dirname, '..', 'assets', 'img', 'wedding.jpg')); await R.waitForTimeout(400); }
    await nextBtn(R); await nextBtn(R);
    await R.selectOption('#m-vis', vis); await R.click('[data-save]'); await R.waitForTimeout(500);
  }
  // a big-day letter for Aarav that Lakshmi keeps
  await R.click('#add-btn'); await R.click('.overlay [data-act=new-letter]'); await R.waitForTimeout(300);
  const aaravId = await R.evaluate(() => [...document.querySelectorAll('#l-to option')].find(o => o.textContent.startsWith('Aarav')).value);
  await R.selectOption('#l-to', aaravId); await R.fill('#l-title', 'On your wedding day'); await nextBtn(R);
  await R.click('[data-type=milestone]'); await R.fill('#l-label', 'On Aarav’s wedding day'); await nextBtn(R);
  await R.fill('#l-body', 'Dear Aarav, this was sealed for your wedding.'); await nextBtn(R);
  await R.click('[data-seal]'); await R.waitForTimeout(800); await R.keyboard.press('Escape');
  // turn on sharing
  await R.evaluate(() => location.hash = 'vault'); await R.waitForTimeout(500);
  await R.screenshot({ path: out + '/fa-settings-off.png' });
  await R.click('[data-act=cloud-start]'); await R.waitForTimeout(300);
  await R.fill('#si-email', 'raghav@example.com'); await R.click('#si-go'); await R.waitForTimeout(300);
  await R.screenshot({ path: out + '/fa-signin.png' });
  await R.fill('#si-code', '000000'); await R.click('#si-go'); await R.waitForTimeout(300);
  console.log('wrong code message:', await R.locator('.si-err').innerText());
  await R.fill('#si-code', '123456'); await R.click('#si-go'); await R.waitForTimeout(2500);
  console.log('after sharing on, page:', await R.evaluate(() => location.hash), '| cloud records:', db.records.size, '| blobs:', Object.keys(db.blobs).length, '| keys:', db.keys.length);
  await R.screenshot({ path: out + '/fa-family.png' });
  // invite Aarav and Lakshmi
  const links = {};
  for (const who of ['Aarav', 'Lakshmi']) {
    const pid = await R.evaluate(n => [...document.querySelectorAll('.person')].find(c => c.querySelector('h3').textContent.startsWith(n)).querySelector('[data-act=invite]').dataset.id, who);
    await R.click(`[data-act=invite][data-id="${pid}"]`); await R.waitForTimeout(300);
    await R.click('#iv-go'); await R.waitForTimeout(500);
    links[who] = await R.inputValue('#iv-link');
    if (who === 'Aarav') await R.screenshot({ path: out + '/fa-invite.png' });
    await R.click('[data-cancel]'); await R.waitForTimeout(300);
  }
  await R.evaluate(() => location.hash = 'home'); await R.evaluate(() => location.hash = 'family'); await R.waitForTimeout(600);
  console.log('invite links:', links.Aarav.replace(/invite=\w+/, 'invite=…'), '| family page shows Invited:', await R.locator('.person .tag', { hasText: 'Invited' }).count());

  // ---------- Aarav joins on his phone ----------
  const A = await newDevice(b, 'aarav', { width: 400, height: 860 });
  await A.goto(links.Aarav); await A.waitForTimeout(1500);
  await A.screenshot({ path: out + '/fa-join.png' });
  await A.click('#join-go'); await A.waitForTimeout(300);
  await A.fill('#si-email', 'aarav@example.com'); await A.click('#si-go'); await A.waitForTimeout(300);
  await A.fill('#si-code', '123456'); await A.click('#si-go'); await A.waitForTimeout(2500);
  console.log('aarav url cleaned:', !(await A.evaluate(() => location.search.includes('invite'))));
  await A.screenshot({ path: out + '/fa-aarav-home.png' });
  await A.evaluate(() => location.hash = 'timeline'); await A.waitForTimeout(1200);
  const titles = await A.$$eval('.tl-item h3', els => els.map(e => e.textContent));
  console.log('aarav timeline:', titles);
  console.log('aarav photo loaded from cloud:', await A.locator('.tl-item .ph img').count());
  await A.evaluate(() => location.hash = 'letters'); await A.waitForTimeout(800);
  await A.click('.env >> nth=0'); await A.waitForTimeout(400);
  console.log('aarav sees release button (should be 0):', await A.locator('[data-release]').count());
  await A.keyboard.press('Escape');
  // Aarav adds his side
  await A.click('[data-act=member-memory]'); await A.waitForTimeout(300);
  await A.fill('#m-title', 'My side: the day I met Appooppan'); await A.fill('#m-story', 'I remember the watch.'); await nextBtn(A);
  await A.click('[data-prec=year]'); await A.fill('#m-year', '2012'); await nextBtn(A); await nextBtn(A); await nextBtn(A);
  await A.click('[data-save]'); await A.waitForTimeout(2500);
  console.log('aarav memory in cloud:', [...db.records.values()].some(r => r.data.title?.startsWith('My side')));

  // ---------- Lakshmi, the keeper ----------
  const L = await newDevice(b, 'lakshmi');
  await L.goto(links.Lakshmi); await L.waitForTimeout(1500);
  await L.click('#join-go'); await L.waitForTimeout(300);
  await L.fill('#si-email', 'lakshmi@example.com'); await L.click('#si-go'); await L.waitForTimeout(300);
  await L.fill('#si-code', '123456'); await L.click('#si-go'); await L.waitForTimeout(2500);
  await L.evaluate(() => location.hash = 'letters'); await L.waitForTimeout(800);
  console.log('lakshmi sees letters:', await L.locator('.env').count());
  await L.click('.env >> nth=0'); await L.waitForTimeout(400);
  await L.screenshot({ path: out + '/fa-keeper.png' });
  await L.click('[data-release]'); await L.waitForTimeout(300); await L.click('[data-ok]'); await L.waitForTimeout(1200);
  console.log('keeper toast:', await L.locator('.toast').innerText().catch(() => ''));

  // ---------- Aarav opens the released letter ----------
  await A.click('[data-act=cloud-sync]').catch(() => {});
  await A.evaluate(() => location.hash = 'vault'); await A.waitForTimeout(500); await A.click('[data-act=cloud-sync]'); await A.waitForTimeout(1200);
  await A.evaluate(() => location.hash = 'letters'); await A.waitForTimeout(800);
  await A.click('.env.ready >> nth=0'); await A.waitForTimeout(400);
  await A.click('#break'); await A.waitForTimeout(1200);
  console.log('aarav reads:', (await A.locator('.reader').innerText().catch(() => 'not opened')).slice(0, 60));
  await A.screenshot({ path: out + '/fa-aarav-letter.png' });

  // ---------- Raghav sees Aarav's side ----------
  await R.evaluate(() => location.hash = 'vault'); await R.waitForTimeout(500); await R.click('[data-act=cloud-sync]'); await R.waitForTimeout(1200);
  await R.screenshot({ path: out + '/fa-settings-on.png' });
  await R.evaluate(() => location.hash = 'timeline'); await R.waitForTimeout(800);
  console.log('raghav sees aarav side:', await R.locator('.tl-item h3', { hasText: 'My side' }).count(), '| told-by tag:', await R.locator('.tag', { hasText: 'As told by Aarav' }).count());
  await R.evaluate(() => location.hash = 'family'); await R.waitForTimeout(800);
  console.log('family page joined chips:', await R.locator('.tag.joined').count());
  // reused invite link fails
  const X = await newDevice(b, 'stranger');
  await X.goto(links.Aarav); await X.waitForTimeout(1500);
  console.log('reused link:', await X.locator('.join-box h1').innerText());
  console.log(errors.length ? errors : 'no errors');
  await b.close();
})();
