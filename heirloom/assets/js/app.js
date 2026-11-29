/* Heirloom app: views, composer, recorder, life graph, sealed letters, heir view, life book. */
(function () {
  const { CATEGORIES, CHAPTERS, MOODS, PROMPTS, LADDER, GIFT_TEMPLATES, seedDemo, addYears } = window.HeirloomData;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FRAMED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  const todayISO = () => new Date().toISOString().slice(0, 10);

  const S = { profile: null, settings: {}, people: [], events: [], heirlooms: [], letters: [], gifts: [], viewAs: null, ladderFor: null, filters: { q: '', cats: new Set(), person: '' } };

  /* ---------------- icons ---------------- */
  const P = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    timeline: '<path d="M6 3v18M6 7h10M6 12h13M6 17h8"/><circle cx="6" cy="7" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="6" cy="17" r="1.6"/>',
    graph: '<path d="M3 17l5-6 4 3 4-7 5 5"/><path d="M3 21h18"/>',
    object: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    letter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    prompt: '<path d="M4 5h16v11H8l-4 4z"/><path d="M9 9h6M9 12h4"/>',
    family: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14 20c0-2.5 1.5-4.7 4-4.7s3 1.5 3 4.7"/>',
    book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-4a3 3 0 0 0-3 3"/><path d="M20 4v14h-6"/>',
    vault: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    gift: '<rect x="3" y="8" width="18" height="5"/><path d="M5 13v8h14v-8M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zM12 8s2-5 4.5-3.5S15 8 12 8z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
    print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    next: '<path d="M9 6l6 6-6 6"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>'
  };
  const icon = (n, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
  const LOGO = `<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="var(--plum)"/><path d="M16 7c-3.5 3-5 6-5 9a5 5 0 0 0 10 0c0-3-1.5-6-5-9z" fill="none" stroke="var(--plum-ink)" stroke-width="1.6"/><path d="M16 12v13M16 17l-3-2M16 20l3-2" stroke="var(--plum-ink)" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>`;

  /* ---------------- helpers ---------------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(date, precision = 'day') {
    if (!date) return '';
    const [y, m, d] = date.split('-').map(Number);
    if (precision === 'year') return String(y);
    if (precision === 'month') return `${MONTHS[m - 1]} ${y}`;
    return `${d} ${MONTHS[m - 1]} ${y}`;
  }
  function ageAt(born, date) {
    if (!born || !date) return null;
    const b = new Date(born + 'T12:00:00'), d = new Date(date + 'T12:00:00');
    let a = d.getFullYear() - b.getFullYear();
    if (d.getMonth() < b.getMonth() || (d.getMonth() === b.getMonth() && d.getDate() < b.getDate())) a--;
    return a;
  }
  function chapterOf(date) {
    const a = ageAt(S.profile?.born, date);
    if (a == null) return CHAPTERS[0];
    return CHAPTERS.find(c => a >= c.from && a <= c.to) || CHAPTERS[CHAPTERS.length - 1];
  }
  const catName = id => (CATEGORIES.find(c => c.id === id) || {}).name || 'Memory';
  const person = id => S.people.find(p => p.id === id);
  const firstName = n => String(n || '').split(' ')[0];
  const initials = n => String(n || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const avatar = (p, size = '') => p ? `<span class="avatar ${size}" style="background:${esc(p.color || '#6b2d56')}" title="${esc(p.name)}">${esc(initials(p.name))}</span>` : '';
  const moodTag = m => m > 0 ? `<span class="tag up">${'▲'.repeat(Math.min(3, m))} High</span>` : m < 0 ? `<span class="tag down">${'▼'.repeat(Math.min(3, -m))} Low</span>` : '';
  const sortEvents = arr => [...arr].sort((a, b) => a.date.localeCompare(b.date));
  const visibleEvents = () => S.viewAs ? S.events.filter(e => e.visibleTo === 'all' || (Array.isArray(e.visibleTo) && e.visibleTo.includes(S.viewAs))) : S.events;
  const visibleGifts = () => S.viewAs ? S.gifts.filter(g => g.to === S.viewAs) : S.gifts;
  const tmpl = id => GIFT_TEMPLATES.find(t => t.id === id) || GIFT_TEMPLATES[0];
  const fillT = (str, p) => String(str || '').replace(/\{name\}/g, p?.name || 'You').replace(/\{first\}/g, firstName(p?.name) || 'you');
  const visibleLetters = () => S.viewAs ? S.letters.filter(l => l.to === S.viewAs || l.to === 'all' || (S.member && l.unlock?.keeper === S.viewAs)) : S.letters;

  function unlockDate(l) {
    if (l.unlock.type === 'date') return l.unlock.date;
    if (l.unlock.type === 'age') { const p = person(l.to); return p?.born ? addYears(p.born, l.unlock.age) : null; }
    return null;
  }
  function isUnlocked(l) {
    if (l.status === 'draft') return false;
    if (l.released) return true;
    const d = unlockDate(l);
    return !!d && d <= todayISO();
  }
  function unlockText(l) {
    if (l.unlock.type === 'milestone') return l.released ? 'Released by keeper' : `${l.unlock.label} · a keeper opens it`;
    const d = unlockDate(l);
    if (!d) return 'Add a birth date to set the unlock day';
    const verb = isUnlocked(l) ? (l.openedAt ? 'Opened' : 'Ready since') : 'Opens';
    if (l.unlock.type === 'age') return `${verb} on ${firstName(person(l.to)?.name)}’s ${l.unlock.age}th birthday · ${fmtDate(d)}`;
    return `${verb} ${fmtDate(d)}`;
  }
  function untilParts(d) {
    const ms = new Date(d + 'T00:00:00') - new Date();
    if (ms <= 0) return null;
    const days = Math.floor(ms / 864e5);
    return { y: Math.floor(days / 365), d: days % 365, h: Math.floor((ms % 864e5) / 36e5) };
  }

  const mediaTag = (info, alt, controls) => info.kind === 'video'
    ? `<video src="${esc(info.url)}" ${controls ? 'controls' : 'muted'} playsinline preload="metadata" aria-label="${esc(alt || 'Video')}"></video>`
    : `<img src="${esc(info.url)}" alt="${esc(alt)}" loading="lazy">`;
  async function mediaImg(ref, alt = '', controls = false) {
    const info = await Store.mediaInfo(ref);
    return info.url ? mediaTag(info, alt, controls) : '';
  }
  async function hydrateMedia(root) {
    for (const el of $$('[data-media]', root)) {
      const info = await Store.mediaInfo(el.dataset.media);
      if (!info.url) continue;
      if (el.tagName === 'AUDIO') { el.src = info.url; continue; }
      const controls = el.classList.contains('g') || el.classList.contains('detail-hero') || el.hasAttribute('data-controls');
      el.insertAdjacentHTML('afterbegin', mediaTag(info, el.dataset.alt || '', controls));
      if (info.kind === 'video' && !controls) el.insertAdjacentHTML('beforeend', `<span class="vid-badge">${icon('video')}</span>`);
    }
  }

  function toast(msg) {
    $$('.toast').forEach(t => t.remove());
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  /* ---------------- data ---------------- */
  async function load() {
    S.profile = await Store.get('meta', 'profile');
    S.settings = (await Store.get('meta', 'settings')) || { theme: 'system' };
    S.people = await Store.all('people');
    S.events = sortEvents(await Store.all('events'));
    S.heirlooms = await Store.all('heirlooms');
    S.lock = await Store.get('meta', 'lock');
    S.member = Cloud.isMember;
    if (S.member) S.viewAs = Cloud.state.personId;
    S.gifts = (await Store.all('gifts')).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    S.letters = (await Store.all('letters')).sort((a, b) => (unlockDate(a) || '9999').localeCompare(unlockDate(b) || '9999'));
    applyTheme();
  }
  function applyTheme() {
    const t = S.settings.theme;
    document.documentElement.setAttribute('data-size', S.settings.textSize || 'standard');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
  }

  /* ---------------- routing ---------------- */
  const ROUTES = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'timeline', label: 'My story', short: 'Story', icon: 'timeline' },
    { id: 'heirlooms', label: 'Treasures', icon: 'object' },
    { id: 'letters', label: 'Future letters', short: 'Letters', icon: 'letter' },
    { id: 'gifts', label: 'Gifts', icon: 'gift' },
    { id: 'family', label: 'Family', icon: 'family' },
    { id: 'life', label: 'Life at a glance', icon: 'graph' },
    { id: 'places', label: 'Places', icon: 'pin' },
    { id: 'prompts', label: 'Questions', icon: 'prompt' },
    { id: 'book', label: 'Life book', icon: 'book' },
    { id: 'vault', label: 'Settings', icon: 'vault' }
  ];
  const route = () => { const h = location.hash.replace('#', ''); return ROUTES.some(r => r.id === h) ? h : 'home'; };
  function go(id) { if (location.hash !== '#' + id) location.hash = id; else render(); }

  function renderChrome() {
    const r = route();
    const counts = { timeline: visibleEvents().length, heirlooms: S.heirlooms.length, letters: visibleLetters().length, gifts: visibleGifts().length };
    $('#nav').innerHTML = ROUTES.map((x, i) => `${i === 6 ? '<div class="eyebrow group">More</div>' : ''}
      <a href="#${x.id}" ${x.id === r ? 'aria-current="page"' : ''}>${icon(x.icon)}<span>${x.label}</span>${counts[x.id] != null ? `<span class="count">${counts[x.id]}</span>` : ''}</a>`).join('');
    const mob = ['home', 'timeline', 'add', 'letters', 'more'];
    $('#mobile-bar').innerHTML = mob.map(id => {
      if (id === 'add') return S.viewAs ? `<a href="#heirlooms" ${r === 'heirlooms' ? 'aria-current="page"' : ''}>${icon('object')}<span>Treasures</span></a>` : `<button class="fab" data-act="add" aria-label="Add something">${icon('plus')}</button>`;
      if (id === 'more') return `<button data-act="more" ${['family', 'life', 'places', 'prompts', 'heirlooms', 'gifts', 'book', 'vault'].includes(r) ? 'aria-current="page"' : ''}>${icon('more')}<span>More</span></button>`;
      const x = ROUTES.find(y => y.id === id);
      return `<a href="#${id}" ${id === r ? 'aria-current="page"' : ''}>${icon(x.icon)}<span>${x.short || x.label}</span></a>`;
    }).join('');
    const ab = $('#add-btn'); if (ab) ab.hidden = !!S.viewAs;
    const p = S.profile;
    $('#vault-chip').innerHTML = p ? `<span class="avatar sm" style="background:var(--plum)">${esc(initials(p.name))}</span><div><b style="font-size:.86rem">${esc(p.name)}</b><small>${Cloud.active ? (Cloud.status === 'syncing' ? 'Syncing…' : Cloud.status === 'error' ? 'Sync paused' : 'Shared with family') : Store.persistent ? 'Saved on this device' : 'Not saved: storage blocked'}</small></div>` : '';
  }

  function bands() {
    let out = '';
    if (S.member) {
      const p = person(S.viewAs);
      out += `<div class="heir-band member">${icon('family')}<span>Welcome, <b>${esc(firstName(p?.name || Cloud.state.name))}</b>. These are the stories, treasures and letters ${esc(firstName(S.profile?.name || 'your family'))} kept for you.</span><span class="sp"></span><button class="btn sm" data-act="member-memory" style="background:var(--paper);color:var(--ink);border-color:var(--paper)">${icon('plus')} Add your side of a story</button></div>`;
    } else if (S.viewAs) {
      const p = person(S.viewAs);
      out += `<div class="heir-band">${icon('eye')}<span>You are seeing what <b>${esc(p?.name)}</b> (${esc(p?.relation)}) will see. Private memories and other people’s letters are hidden.</span><span class="sp"></span><button class="btn sm" data-act="exit-heir" style="background:var(--paper);color:var(--ink);border-color:var(--paper)">Back to my view</button></div>`;
    } else if (S.profile?.demo) {
      out += `<div class="demo-band no-print">${icon('sparkle')}<span><b>Example family.</b> This is a sample family so you can see how it works. Look around, then start your own.</span><span class="sp"></span><button class="btn sm primary" data-act="start-own">Start my own story</button></div>`;
    }
    return out;
  }

  async function render() {
    renderChrome();
    const r = route();
    const view = VIEWS[r] || VIEWS.home;
    const main = $('#view');
    main.innerHTML = `<div class="page">${bands()}${await view()}</div>`;
    await hydrateMedia(main);
    const after = AFTER[r]; if (after) after(main);
    animateIn(main);
    document.title = (r === 'home' ? 'Heirloom' : ROUTES.find(x => x.id === r).label + ' · Heirloom');
  }


  /* ---------------- motion ---------------- */
  const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
  const STAGGER = ['.page > *', '.home-tiles > *', '.stats > *', '.objects > *', '.envelopes > *', '.flagships > *', '.templates > *', '.people > *', '.lessons > *', '.prompt-groups > *', '.how-steps > *', '.start-list > *', '.tl-items > *', '.route > *', '.ladder-rungs > *', '.journey-track > *', '.notes > *', '.moments > *', '.g-future > *', '.g-ms > *', '.mini-list > *', '.chapters > *', '.settings > *', '.numbers > *', '.hero-copy > *'];
  let observer = null;
  function animateIn(root) {
    if (REDUCED) return;
    const vh = window.innerHeight || 800;
    if (!observer && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target; observer.unobserve(el);
        el.classList.remove('rv-wait'); el.style.setProperty('--i', 0); el.classList.add('ai');
      }), { rootMargin: '0px 0px -40px 0px' });
    }
    STAGGER.forEach(sel => {
      let n = 0;
      $$(sel, root).forEach(el => {
        if (el.classList.contains('ai') || el.classList.contains('pol')) { if (el.classList.contains('pol')) el.style.setProperty('--i', n++); return; }
        const top = el.getBoundingClientRect().top;
        if (top < vh || !observer) { el.style.setProperty('--i', Math.min(n++, 10)); el.classList.add('ai'); }
        else { el.classList.add('rv-wait'); observer.observe(el); }
      });
    });
    $$('.wk.m', root).forEach((el, i) => el.style.setProperty('--d', 300 + i * 35));
    $$('.gp', root).forEach((el, i) => el.style.setProperty('--i', i));
    $$('.stat b', root).forEach(countUp);
  }
  function countUp(el) {
    const txt = el.textContent.trim();
    if (!/^\d{1,6}$/.test(txt) || Number(txt) < 2) return;
    const to = Number(txt), t0 = performance.now(), dur = 1100;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  }
  function confetti(from) {
    if (REDUCED) return;
    const r = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const box = document.createElement('div'); box.className = 'confetti';
    const colors = ['#0d9488', '#2dd4bf', '#22b8cf', '#f59e0b', '#3b82f6', '#a3e635', '#f472b6'];
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260;
      const c = document.createElement('i');
      c.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d + 160 + Math.random() * 140}px;--rot:${(Math.random() * 900 - 450) | 0}deg;animation-delay:${Math.random() * 120}ms`;
      box.appendChild(c);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 1900);
  }

  /* ---------------- views ---------------- */
  const VIEWS = {};
  const AFTER = {};

  function weeklyPrompt() {
    const all = Object.entries(PROMPTS).flatMap(([ch, list]) => list.map(q => ({ ch, q })));
    const answered = new Set(S.events.map(e => e.prompt).filter(Boolean));
    const open = all.filter(p => !answered.has(p.q));
    const week = Math.floor(Date.now() / (7 * 864e5));
    return open.length ? open[week % open.length] : all[week % all.length];
  }

  VIEWS.home = async () => {
    const p = S.profile || {};
    const ev = visibleEvents();
    const sealed = visibleLetters().filter(l => !isUnlocked(l)).length;
    const voices = ev.filter(e => e.audio).length + S.heirlooms.filter(h => h.audio).length;
    const photos = ev.reduce((n, e) => n + (e.media?.length || 0), 0) + S.heirlooms.reduce((n, h) => n + (h.photos?.length || 0), 0);
    const wp = weeklyPrompt();
    const md = todayISO().slice(5);
    const near = ev.filter(e => e.media?.length).map(e => {
      const a = new Date('2000-' + e.date.slice(5) + 'T12:00:00'), b = new Date('2000-' + md + 'T12:00:00');
      let diff = Math.abs(a - b) / 864e5; diff = Math.min(diff, 366 - diff);
      return { e, diff };
    }).sort((x, y) => x.diff - y.diff)[0];
    const otd = near?.e;
    const next = visibleLetters().filter(l => !isUnlocked(l) && unlockDate(l)).sort((a, b) => unlockDate(a).localeCompare(unlockDate(b)))[0];
    const ready = visibleLetters().filter(l => isUnlocked(l) && !l.openedAt);
    const counts = CHAPTERS.map(c => ({ c, n: ev.filter(e => chapterOf(e.date).id === c.id).length }));
    const maxN = Math.max(1, ...counts.map(x => x.n));
    const recent = [...ev].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 4);
    const who = S.viewAs ? person(S.viewAs) : null;
    const fn = firstName(p.name);
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    return `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">${who ? `${esc(fn)}’s life, handed down to ${esc(firstName(who.name))}` : `${greet}, ${esc(fn)}`}</span>
        <h1>${who ? `Everything ${esc(fn)} wanted you <em>to know</em>.` : `Your life story, <em>kept</em> for the people you love.`}</h1>
        <p class="muted" style="max-width:52ch">${who ? 'Memories, the objects that carry them, and letters written for you. Some are still sealed until the right day.' : `Write it, say it out loud, or photograph the shirt that holds it. Seal a letter for the day it will matter. ${esc(p.motto ? '“' + p.motto + '”' : '')}`}</p>
        ${who ? '' : `${ev.length >= 3 ? `<div class="actions"><button class="btn" data-act="play-reel">${icon('next')} Play my life story</button></div>` : ''}`}
      </div>
      ${who ? `<div class="prompt-card"><span class="eyebrow">Written for you</span><q>${esc(p.motto || 'Remember where you come from.')}</q><p style="opacity:.75">— ${esc(p.name)}</p><div class="actions"><a class="btn primary" href="#timeline">Read the story</a><a class="btn" href="#letters">Your letters</a></div></div>` :
      `<div class="prompt-card"><span class="eyebrow">This week’s question · ${esc(CHAPTERS.find(c => c.id === wp.ch).name)}</span><q>${esc(wp.q)}</q><p style="opacity:.75;font-size:.88rem">Answer in writing or just talk. Your voice is kept with the story.</p><div class="actions"><button class="btn primary" data-act="answer" data-q="${esc(wp.q)}">${icon('edit')} Write it</button><button class="btn" data-act="answer-voice" data-q="${esc(wp.q)}">${icon('mic')} Say it</button><a class="btn" href="#prompts">More questions</a></div></div>`}
    </section>
    ${(() => { if (who) return ''; const gs = gettingStarted(); return gs || `<section><div class="sec-head"><h2>What would you like to do today?</h2></div><div class="choice-grid home-tiles">${choiceTiles()}</div></section>${howItWorks()}`; })()}

    ${ready.length ? `<div class="card" style="border-color:var(--gold);background:var(--gold-soft)"><div class="toolbar">${icon('key')}<b>${ready.length === 1 ? 'A sealed letter is ready to open' : ready.length + ' sealed letters are ready to open'}:</b> ${ready.map(l => `<button class="btn sm" data-act="open-letter" data-id="${l.id}">${esc(l.title)} → ${esc(l.to === 'all' ? 'Everyone' : firstName(person(l.to)?.name))}</button>`).join('')}</div></div>` : ''}

    <section class="stats" aria-label="Archive summary">
      <div class="stat"><b class="mono" style="font-family:var(--f-display)">${ev.length}</b><span>memories</span></div>
      <div class="stat"><b>${S.heirlooms.length}</b><span>treasures with stories</span></div>
      <div class="stat"><b>${sealed}</b><span>letters still sealed</span></div>
      ${voices ? `<div class="stat"><b>${voices}</b><span>stories in ${S.viewAs ? 'their' : 'your'} own voice</span></div>` : `<div class="stat"><b>${photos}</b><span>photos with a story</span></div>`}
    </section>

    <section class="home-grid">
      <div class="stack">
        ${otd ? `<div class="card"><div class="sec-head"><h3>Around this time of year</h3><a href="#timeline">Timeline →</a></div>
          <div class="otd"><div class="ph" data-media="${esc(otd.media[0])}" data-alt="${esc(otd.title)}"></div>
          <div><div class="eyebrow">${esc(fmtDate(otd.date, otd.precision))} · ${new Date().getFullYear() - Number(otd.date.slice(0, 4))} years ago</div><h3 style="margin:6px 0">${esc(otd.title)}</h3><p class="muted excerpt" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(otd.story)}</p><button class="btn sm" style="margin-top:10px" data-act="view-memory" data-id="${otd.id}">Read the story</button></div></div></div>` : ''}
        <div class="card"><div class="sec-head"><h3>Recently added</h3><a href="#timeline">See all →</a></div>
          ${recent.length ? `<div class="mini-list">${recent.map(e => `<button class="mini-item" data-act="view-memory" data-id="${e.id}"><span class="th" ${e.media?.[0] ? `data-media="${esc(e.media[0])}"` : ''}>${e.media?.[0] ? '' : `<span class="monogram"><span style="font-size:1.4rem">${esc(e.title[0])}</span></span>`}</span><span><b>${esc(e.title)}</b><small>${esc(fmtDate(e.date, e.precision))} · ${esc(catName(e.category))}</small></span>${moodTag(e.mood)}</button>`).join('')}</div>` : `<div class="empty">No memories yet.<button class="btn primary" data-act="new-memory">Add the first one</button></div>`}
        </div>
      </div>
      <div class="stack">
        ${next ? (() => { const u = untilParts(unlockDate(next)); return `<div class="card"><div class="sec-head"><h3>Next letter to open</h3><a href="#letters">All letters →</a></div>
          <p><b>${esc(next.title)}</b></p><p class="muted" style="font-size:.86rem;margin-bottom:14px">For ${esc(next.to === 'all' ? 'the whole family' : person(next.to)?.name)} · ${esc(fmtDate(unlockDate(next)))}</p>
          <div class="countdown">${u ? `<div><b>${u.y}</b><span>years</span></div><div><b>${u.d}</b><span>days</span></div><div><b>${u.h}</b><span>hours</span></div>` : ''}</div></div>`; })() : ''}
        ${(() => {
          const gs = visibleGifts();
          if (S.viewAs) return gs.length ? `<div class="card" style="border-color:${esc(tmpl(gs[0].template).accent)}"><span class="eyebrow">A gift for you</span><h3 style="margin:6px 0 4px">${esc(gs[0].title)}</h3><p class="muted" style="font-size:.88rem">From ${esc(gs[0].from)}</p><button class="btn primary" style="margin-top:12px" data-act="open-gift" data-id="${gs[0].id}">${icon('gift')} Open your gift</button></div>` : '';
          return `<div class="card"><div class="sec-head"><h3>Gift a story</h3><a href="#gifts">${gs.length ? gs.length + ' made' : 'Templates'} →</a></div><p class="muted" style="font-size:.88rem;margin-bottom:12px">Turn memories, photos and sealed letters into a gift for a birthday, wedding or anniversary.</p><div class="chips">${['life-journey', 'anniversary', 'welcome', 'graduation'].map(id => `<button class="chip" data-act="new-gift" data-tmpl="${id}"><span class="dot" style="background:${esc(tmpl(id).accent)}"></span>${esc(tmpl(id).name)}</button>`).join('')}</div></div>`;
        })()}
        <div class="card"><div class="sec-head"><h3>Chapters of ${S.viewAs ? 'this' : 'your'} life</h3></div>
          <div class="chapters">${counts.map(x => `<div class="chapter-row"><span>${esc(x.c.name)}</span><span class="bar"><i style="width:${(x.n / maxN) * 100}%"></i></span><span class="mono muted" style="text-align:right">${x.n}</span></div>`).join('')}</div>
          ${S.viewAs ? '' : `<p class="muted" style="font-size:.82rem;margin-top:12px">Thin chapters are the ones your family knows least about. The weekly question leans toward them.</p>`}
        </div>
      </div>
    </section>
    ${who ? '' : `<p class="tagline">One life. Many moments. <span>One story to hand down.</span> <i>♡</i></p>`}`;
  };

  /* timeline */
  VIEWS.timeline = async () => {
    const f = S.filters;
    let ev = visibleEvents();
    if (f.q) { const q = f.q.toLowerCase(); ev = ev.filter(e => (e.title + ' ' + e.story + ' ' + (e.place || '') + ' ' + (e.lesson || '')).toLowerCase().includes(q)); }
    if (f.cats.size) ev = ev.filter(e => f.cats.has(e.category));
    if (f.person) ev = ev.filter(e => (e.people || []).includes(f.person));
    const byDecade = {};
    ev.forEach(e => { const d = Math.floor(Number(e.date.slice(0, 4)) / 10) * 10; (byDecade[d] = byDecade[d] || []).push(e); });
    const used = new Set(visibleEvents().map(e => e.category));
    return `
    <header class="page-head"><div><span class="eyebrow">${esc(S.profile?.name)} · born ${esc(fmtDate(S.profile?.born))}</span><h1>My story</h1><p class="lede">Every memory in order, decade by decade. Gold marks the high points, grey the hard times and what they taught.</p></div>
      <div class="toolbar"><button class="btn" data-act="play-reel">${icon('next')} Play the life reel</button>${S.viewAs ? '' : `<button class="btn primary" data-act="new-memory">${icon('plus')} Add a memory</button>`}</div></header>
    <div class="toolbar">
      <label class="search" style="flex:1;max-width:360px">${icon('search')}<span class="sr-only">Search memories</span><input id="tl-q" type="search" placeholder="Search stories, places, lessons" value="${esc(f.q)}"></label>
      <select id="tl-person" class="input" style="width:auto;border-radius:999px"><option value="">Everyone</option>${S.people.map(p => `<option value="${p.id}" ${f.person === p.id ? 'selected' : ''}>With ${esc(p.name)}</option>`).join('')}</select>
    </div>
    <div class="chips" role="group" aria-label="Filter by category">${CATEGORIES.filter(c => used.has(c.id)).map(c => `<span class="chip" role="button" tabindex="0" data-cat="${c.id}" aria-pressed="${f.cats.has(c.id)}">${esc(c.name)}</span>`).join('')}</div>
    ${ev.length ? `<div class="tl">${Object.keys(byDecade).sort().map(d => {
      const a0 = Math.max(0, ageAt(S.profile?.born, d + '-01-01') ?? 0), a1 = ageAt(S.profile?.born, (Number(d) + 9) + '-12-31');
      return `<section class="tl-decade"><div class="tl-label"><b>${d}s</b><small>${a1 != null ? `Age ${a0}–${a1}` : ''}</small></div><div class="tl-items">${byDecade[d].map(e => tlItem(e)).join('')}</div></section>`;
    }).join('')}</div>` : `<div class="empty">${f.q || f.cats.size || f.person ? 'No memories match these filters.' : 'Your timeline is empty. Start with the day you were born, or this week’s question.'}${S.viewAs ? '' : `<button class="btn primary" data-act="new-memory">Add a memory</button>`}</div>`}`;
  };
  function tlItem(e) {
    const cls = e.mood > 0 ? 'up' : e.mood < 0 ? 'down' : '';
    const ppl = (e.people || []).map(person).filter(Boolean);
    const priv = e.visibleTo !== 'all';
    return `<button class="tl-item ${cls} ${e.media?.length ? '' : 'noimg'}" data-act="view-memory" data-id="${e.id}">
      <div style="min-width:0"><div class="meta"><span class="mono">${esc(fmtDate(e.date, e.precision))}</span><span>·</span><span>${esc(chapterOf(e.date).name)}</span>${e.place ? `<span>·</span><span>${esc(e.place)}</span>` : ''}</div>
      <h3>${esc(e.title)}</h3><p class="excerpt">${esc(e.story)}</p>
      ${e.lesson ? `<div class="lesson-inline"><b>What it taught me:</b> ${esc(e.lesson)}</div>` : ''}
      <div class="foot">${e.toldBy && person(e.toldBy) ? `<span class="tag sealed">As told by ${esc(firstName(person(e.toldBy).name))}</span>` : ''}<span class="tag">${esc(catName(e.category))}</span>${moodTag(e.mood)}${e.song ? `<span class="tag">♪ ${esc(e.song.length > 28 ? e.song.slice(0, 27) + '…' : e.song)}</span>` : ''}${e.audio ? `<span class="tag up">${icon('mic', 'icon')} Voice</span>` : ''}${priv ? `<span class="tag sealed">${icon('lock')} Private</span>` : ''}${ppl.map(p => avatar(p, 'xs')).join('')}</div></div>
      ${e.media?.length ? `<div class="ph" data-media="${esc(e.media[0])}" data-alt="${esc(e.title)}"></div>` : ''}</button>`;
  }
  AFTER.timeline = root => {
    const q = $('#tl-q', root);
    if (q) q.addEventListener('input', debounce(() => { S.filters.q = q.value; render().then(() => { const n = $('#tl-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }); }, 250));
    const sel = $('#tl-person', root); if (sel) sel.onchange = () => { S.filters.person = sel.value; render(); };
    $$('[data-cat]', root).forEach(c => {
      const t = () => { const id = c.dataset.cat; S.filters.cats.has(id) ? S.filters.cats.delete(id) : S.filters.cats.add(id); render(); };
      c.onclick = t; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } };
    });
  };
  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

  /* life graph */
  VIEWS.life = async () => {
    const ev = sortEvents(visibleEvents());
    const lessons = ev.filter(e => e.lesson);
    const highs = [...ev].filter(e => e.mood >= 3);
    return `
    <header class="page-head"><div><span class="eyebrow">The shape of a life</span><h1>Life at a glance</h1><p class="lede">Each memory is plotted by how it felt at the time. Children rarely see the low points of a parent’s life. This is where they can, along with what each one taught.</p></div><div class="toolbar"><button class="btn primary" data-act="play-reel">${icon('next')} Play the life reel</button></div></header>
    <div class="card graph-card">
      <div class="legend" style="margin-bottom:8px"><span><i style="background:var(--gold)"></i>High points</span><span><i style="background:var(--slate)"></i>Hard times</span><span class="muted">Select a point to read the story</span></div>
      <div class="graph-wrap" id="graph">${ev.length >= 2 ? graphSVG(ev) : '<div class="empty">Add at least two memories and give each one a feeling to see the shape of the life.</div>'}</div>
    </div>
    ${lifeNumbers(ev)}
    ${weeksGrid(ev)}
    <section><div class="sec-head"><h2>What the hard times taught</h2></div>
      ${lessons.length ? `<div class="lessons">${lessons.map(e => `<div class="lesson"><span class="eyebrow">${esc(fmtDate(e.date, e.precision))} · age ${ageAt(S.profile?.born, e.date)}</span><blockquote>“${esc(e.lesson)}”</blockquote><button class="btn sm ghost" style="align-self:flex-start;padding-left:0" data-act="view-memory" data-id="${e.id}">From “${esc(e.title)}” →</button></div>`).join('')}</div>` : '<div class="empty">When you add a hard memory, the composer asks what it taught you. Those answers collect here.</div>'}
    </section>
    ${highs.length ? `<section><div class="sec-head"><h2>The best days</h2></div><div class="chips">${highs.map(e => `<button class="btn sm" data-act="view-memory" data-id="${e.id}">${icon('star')} ${esc(e.title)} · ${esc(e.date.slice(0, 4))}</button>`).join('')}</div></section>` : ''}`;
  };
  function graphSVG(ev) {
    const W = 1000, H = 340, L = 66, R = 20, T = 20, B = 40;
    const born = Number((S.profile?.born || ev[0].date).slice(0, 4));
    const y0 = born, y1 = Math.max(new Date().getFullYear(), Number(ev[ev.length - 1].date.slice(0, 4)));
    const tx = d => { const [y, m, dd] = d.split('-').map(Number); const t = y + (m - 1) / 12 + (dd - 1) / 365; return L + ((t - y0) / Math.max(1, y1 - y0)) * (W - L - R); };
    const ty = m => T + ((3 - m) / 6) * (H - T - B);
    const pts = ev.map(e => ({ x: tx(e.date), y: ty(e.mood || 0), e }));
    // monotone cubic interpolation (Fritsch-Carlson): the curve never swings past a real point
    const n = pts.length, dx = [], sl = [], tan = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = Math.max(0.01, pts[i + 1].x - pts[i].x); sl[i] = (pts[i + 1].y - pts[i].y) / dx[i]; }
    tan[0] = sl[0]; tan[n - 1] = sl[n - 2];
    for (let i = 1; i < n - 1; i++) tan[i] = sl[i - 1] * sl[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / sl[i - 1] + (dx[i] + 2 * dx[i - 1]) / sl[i]);
    let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const h3 = dx[i] / 3;
      d += ` C${(pts[i].x + h3).toFixed(1)},${(pts[i].y + tan[i] * h3).toFixed(1)} ${(pts[i + 1].x - h3).toFixed(1)},${(pts[i + 1].y - tan[i + 1] * h3).toFixed(1)} ${pts[i + 1].x.toFixed(1)},${pts[i + 1].y.toFixed(1)}`;
    }
    const zy = ty(0);
    const area = `${d} L${pts[pts.length - 1].x},${zy} L${pts[0].x},${zy} Z`;
    let grid = '';
    [-3, -2, -1, 0, 1, 2, 3].forEach(m => { grid += `<line x1="${L}" x2="${W - R}" y1="${ty(m)}" y2="${ty(m)}" stroke="var(--line)" stroke-width="${m === 0 ? 1.5 : 1}" ${m === 0 ? '' : 'stroke-dasharray="2 4"'}/>`; });
    const yl = `<text x="${L - 8}" y="${ty(3) + 4}" text-anchor="end">best</text><text x="${L - 8}" y="${zy + 4}" text-anchor="end">0</text><text x="${L - 8}" y="${ty(-3) + 4}" text-anchor="end">hardest</text>`;
    let xt = '';
    const step = (y1 - y0) > 60 ? 10 : 5;
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { const x = tx(y + '-01-01'); xt += `<line x1="${x}" x2="${x}" y1="${T}" y2="${H - B}" stroke="var(--line)" stroke-width=".6"/><text x="${x}" y="${H - B + 18}" text-anchor="middle">${y}</text><text x="${x}" y="${H - B + 32}" text-anchor="middle" opacity=".7">age ${y - born}</text>`; }
    const dots = pts.map((p, i) => `<g class="gp" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.e.title)}" style="cursor:pointer"><circle cx="${p.x}" cy="${p.y}" r="14" fill="transparent"/><circle cx="${p.x}" cy="${p.y}" r="${Math.abs(p.e.mood) >= 3 ? 7 : 5.5}" fill="${p.e.mood > 0 ? 'var(--gold)' : p.e.mood < 0 ? 'var(--slate)' : 'var(--muted)'}" stroke="var(--sheet)" stroke-width="2.5"/></g>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Life graph of ups and downs">
      <defs><clipPath id="cu"><rect x="0" y="0" width="${W}" height="${zy}"/></clipPath><clipPath id="cd"><rect x="0" y="${zy}" width="${W}" height="${H}"/></clipPath>
      <linearGradient id="gu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gold)" stop-opacity=".38"/><stop offset="1" stop-color="var(--gold)" stop-opacity=".04"/></linearGradient>
      <linearGradient id="gd" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--slate)" stop-opacity=".38"/><stop offset="1" stop-color="var(--slate)" stop-opacity=".04"/></linearGradient></defs>
      ${grid}${xt}${yl}
      <path class="garea" d="${area}" fill="url(#gu)" clip-path="url(#cu)"/><path class="garea" d="${area}" fill="url(#gd)" clip-path="url(#cd)"/>
      <path class="gline" pathLength="1" d="${d}" fill="none" stroke="var(--plum)" stroke-width="2.5" stroke-linecap="round"/>
      ${dots}</svg>`;
  }
  AFTER.life = root => {
    const ev = sortEvents(visibleEvents());
    let tip = null;
    const show = (g, x, y) => {
      const e = ev[g.dataset.i]; if (!e) return;
      tip = tip || Object.assign(document.createElement('div'), { className: 'graph-tip' });
      tip.innerHTML = `<span class="mono" style="opacity:.7;font-size:.72rem">${esc(fmtDate(e.date, e.precision))}</span><b>${esc(e.title)}</b>${esc(MOODS[String(e.mood || 0)])}`;
      document.body.appendChild(tip);
      tip.style.left = Math.min(window.innerWidth - 280, x + 14) + 'px'; tip.style.top = (y + 14) + 'px';
    };
    const hide = () => { tip?.remove(); };
    $$('.gp', root).forEach(g => {
      g.addEventListener('mousemove', e => show(g, e.clientX, e.clientY));
      g.addEventListener('mouseleave', hide);
      g.addEventListener('focus', () => { const r = g.getBoundingClientRect(); show(g, r.left, r.top); });
      g.addEventListener('blur', hide);
      const open = () => { hide(); viewMemory(ev[g.dataset.i].id); };
      g.addEventListener('click', open);
      g.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    });
  };

  /* heirlooms */
  VIEWS.heirlooms = async () => {
    const list = S.viewAs ? [...S.heirlooms].sort((a, b) => (b.bequeathTo === S.viewAs) - (a.bequeathTo === S.viewAs)) : S.heirlooms;
    return `
    <header class="page-head"><div><span class="eyebrow">Objects that carry a story</span><h1>Treasures</h1><p class="lede">A shirt, a watch, a notebook of recipes. Photograph the thing, tell its story, record your voice, and decide who it goes to. Each one gets a catalogue number like a museum piece.</p></div>
      ${S.viewAs ? '' : `<div class="toolbar"><button class="btn primary" data-act="new-heirloom">${icon('plus')} Add a treasure</button></div>`}</header>
    ${list.length ? `<div class="objects">${list.map((h, i) => {
      const to = person(h.bequeathTo);
      const mine = S.viewAs && h.bequeathTo === S.viewAs;
      return `<button class="obj" data-act="view-heirloom" data-id="${h.id}" ${mine ? 'style="border-color:var(--gold)"' : ''}>
        <div class="ph" ${h.photos?.[0] ? `data-media="${esc(h.photos[0])}" data-alt="${esc(h.name)}"` : ''}>${h.photos?.[0] ? '' : `<div class="monogram"><span>${esc(h.name.replace(/^(the|my|a|an) /i, '')[0].toUpperCase())}</span></div>`}<span class="museum-tag">No. ${String(i + 1).padStart(3, '0')}${h.era ? ' · ' + esc(h.era) : ''}</span></div>
        <div class="body"><h3>${esc(h.name)}</h3><p class="muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:.9rem">${esc(h.story)}</p>
        ${to ? `<div class="to">${icon('gift')} ${mine ? '<b>Left to you</b>' : `Goes to ${esc(to.name)}`}</div>` : ''}${h.kept ? `<div class="to muted">${icon('pin')} ${esc(h.kept)}</div>` : ''}</div></button>`;
    }).join('')}</div>` : `<div class="empty">No heirlooms yet. Start with one object in your home that only you know the story of.${S.viewAs ? '' : `<button class="btn primary" data-act="new-heirloom">Add a treasure</button>`}</div>`}`;
  };

  /* letters */
  VIEWS.letters = async () => {
    const list = visibleLetters();
    return `
    <header class="page-head"><div><span class="eyebrow">Messages across time</span><h1>Future letters</h1><p class="lede">Write it now, and it opens later: on a date, on a birthday, or on a life moment that a trusted keeper confirms. Once sealed, a letter is encrypted and stays closed until its day.</p></div>
      ${S.viewAs ? '' : `<div class="toolbar"><button class="btn primary" data-act="new-letter">${icon('plus')} Write a letter</button></div>`}</header>
    ${ladderBlock()}
    <div class="sec-head" style="margin:0"><h2>All letters</h2></div>
    ${list.length ? `<div class="envelopes">${list.map(l => {
      const open = isUnlocked(l);
      const to = l.to === 'all' ? 'The whole family' : person(l.to)?.name || 'Someone';
      const cls = l.status === 'draft' ? '' : open ? (l.openedAt ? 'open' : 'ready') : '';
      return `<button class="env ${cls}" data-act="open-letter" data-id="${l.id}">
        <div class="paper"><div class="flap"></div><div class="seal">${l.status === 'draft' ? '…' : open && l.openedAt ? icon('key') : esc(initials(S.profile?.name)[0] || 'H')}</div>
        <div class="to-line"><b>${esc(firstName(to) === 'The' ? to : 'For ' + firstName(to))}</b><span class="tag ${open ? 'up' : 'sealed'}">${l.status === 'draft' ? 'Draft' : open ? (l.openedAt ? 'Opened' : 'Ready to open') : icon('lock') + ' Sealed'}</span></div></div>
        <div class="cap"><b>${esc(l.title)}</b><small>${esc(unlockText(l))}</small></div></button>`;
    }).join('')}</div>` : `<div class="empty">${S.viewAs ? 'No letters have been written for you yet.' : 'No letters yet. Write one for a birthday that is years away.'}${S.viewAs ? '' : `<button class="btn primary" data-act="new-letter">Write a letter</button>`}</div>`}
    <div class="card flat" style="background:var(--sheet-2)"><h3>How the seal works</h3><p class="muted" style="margin-top:6px">Each letter is encrypted with AES-256 the moment you seal it, and its key is stored apart from it. This app refuses to open it before its day, even for you. In the hosted version, the key is held by a time-lock service, so nobody, including us, can read it early. Milestone letters need a keeper you trust to confirm the moment has come.</p></div>`;
  };

  /* prompts */
  VIEWS.prompts = async () => {
    const answered = new Set(S.events.map(e => e.prompt).filter(Boolean));
    const total = Object.values(PROMPTS).flat().length;
    return `
    <header class="page-head"><div><span class="eyebrow">${answered.size} of ${total} answered</span><h1>Questions</h1><p class="lede">A blank page is hard. A good question is easy. Pick any one, write a few lines or just talk, and it becomes a memory on your timeline.</p></div></header>
    <div class="prompt-groups">${CHAPTERS.map(c => `<div class="card"><div class="sec-head" style="margin:0"><h3>${esc(c.name)}</h3><span class="mono muted" style="font-size:.78rem">age ${c.from}${c.to > 100 ? '+' : '–' + c.to}</span></div>
      <ul class="plist">${PROMPTS[c.id].map(q => `<li class="${answered.has(q) ? 'done' : ''}"><span>${esc(q)}</span>${answered.has(q) ? `<span class="tag up">Answered</span>` : S.viewAs ? '' : `<span style="display:flex;gap:4px;flex:none"><button class="btn sm ghost" title="Write it" aria-label="Write an answer" data-act="answer" data-q="${esc(q)}">${icon('edit')}</button><button class="btn sm ghost" title="Say it" aria-label="Record an answer" data-act="answer-voice" data-q="${esc(q)}">${icon('mic')}</button></span>`}</li>`).join('')}</ul></div>`).join('')}</div>`;
  };

  /* family */
  VIEWS.family = async () => {
    if (Cloud.isOwner) { try { S.cloudMembers = await Cloud.members(); } catch (e) { S.cloudMembers = S.cloudMembers || []; } }
    const gens = { anc2: [], anc: [], elder: [], kids: [], grand: [], great: [] };
    S.people.forEach(p => {
      const r = (p.relation || '').toLowerCase().trim();
      if (/^(great[- ]?)?grand(father|mother|pa|ma)/.test(r)) gens.anc2.push(p);
      else if (/^(father|mother|dad|mom|mum|achan|amma|appa|papa|mummy)/.test(r)) gens.anc.push(p);
      else if (/^great[- ]?grand(son|daughter|child)/.test(r)) gens.great.push(p);
      else if (/^grand(son|daughter|child)/.test(r)) gens.grand.push(p);
      else if (/^(son|daughter|child)/.test(r)) gens.kids.push(p);
      else gens.elder.push(p);
    });
    const me = { name: S.profile?.name, relation: 'You', color: 'var(--plum)' };
    const node = p => `<div class="tree-node ${p.passed ? 'passed' : ''}">${avatar(p)}<b>${esc(firstName(p.name))}</b><small>${esc(p.relation)}${p.passed ? ` · ${esc((p.born || '').slice(0, 4))}–${esc(p.passed)}` : ''}</small></div>`;
    return `
    <header class="page-head"><div><span class="eyebrow">Who this is for</span><h1>Family</h1><p class="lede">Add the people you are leaving this to. Choose what each one can see, which letters are theirs, and who keeps watch over milestone letters.</p></div>
      ${S.viewAs ? '' : `<div class="toolbar"><button class="btn primary" data-act="new-person">${icon('plus')} Add a person</button></div>`}</header>
    <div class="card"><div class="tree">
      ${gens.anc2.length ? `<div class="tree-gen">${gens.anc2.map(node).join('')}</div>` : ''}
      ${gens.anc.length ? `<div class="tree-gen">${gens.anc.map(node).join('')}</div>` : ''}
      <div class="tree-gen">${node(me)}${gens.elder.map(node).join('')}</div>
      ${gens.kids.length ? `<div class="tree-gen">${gens.kids.map(node).join('')}</div>` : ''}
      ${gens.grand.length ? `<div class="tree-gen">${gens.grand.map(node).join('')}</div>` : ''}
      ${gens.great.length ? `<div class="tree-gen">${gens.great.map(node).join('')}</div>` : ''}
    </div><p class="muted" style="font-size:.82rem;text-align:center">Add parents and grandparents too, even those who have passed, so their stories have a place.</p></div>
    ${S.people.length ? `<div class="people">${S.people.map(p => {
      const letters = S.letters.filter(l => l.to === p.id).length;
      const objs = S.heirlooms.filter(h => h.bequeathTo === p.id).length;
      const mem = S.events.filter(e => (e.people || []).includes(p.id)).length;
      return `<div class="card person"><div class="person-top">${avatar(p)}<div style="min-width:0"><h3>${esc(p.name)}</h3><span class="muted" style="font-size:.85rem">${esc(p.relation)}${p.passed ? ` · ${esc((p.born || '').slice(0, 4))}–${esc(p.passed)} · <b>In loving memory</b>` : p.born ? ' · born ' + esc(p.born.slice(0, 4)) : ''}${p.keeper ? ' · <b style="color:var(--gold)">Keeper</b>' : ''}</span></div></div>
        <div class="stats-row"><span><b>${mem}</b> memories</span><span><b>${letters}</b> letters</span><span><b>${objs}</b> heirlooms</span></div>
        ${S.viewAs ? '' : `<div class="toolbar">${inviteControls(p)}${p.passed ? '' : `<button class="btn sm" data-act="view-as" data-id="${p.id}">${icon('eye')} See as ${esc(firstName(p.name))}</button>`}<button class="btn sm ghost" data-act="edit-person" data-id="${p.id}">${icon('edit')} Edit</button></div>`}</div>`;
    }).join('')}</div>` : '<div class="empty">Add your children, grandchildren and a keeper you trust.</div>'}
    <div class="card flat" style="background:var(--sheet-2)"><h3>Keepers</h3><p class="muted" style="margin-top:6px">A keeper is someone you trust, often a spouse or a sibling, who confirms life moments like a wedding day so milestone letters can open. In the hosted version, keepers can also release your legacy letters after you are gone, with two keepers needed to agree.</p></div>`;
  };

  /* book */
  VIEWS.book = async () => {
    const p = S.profile || {};
    const ev = sortEvents(visibleEvents());
    const chs = CHAPTERS.map(c => ({ c, list: ev.filter(e => chapterOf(e.date).id === c.id) })).filter(x => x.list.length);
    let pg = 3;
    const toc = chs.map(x => { const n = pg; pg += 1; return { name: x.c.name, n }; });
    const entry = e => `<article class="book-entry"><span class="when">${esc(fmtDate(e.date, e.precision).toUpperCase())}${e.place ? ' · ' + esc(e.place.toUpperCase()) : ''}</span><h3>${esc(e.title)}</h3>${e.media?.[0] ? `<div data-media="${esc(e.media[0])}" data-alt="${esc(e.title)}"></div>` : ''}<p class="story">${esc(e.story)}</p>${e.lesson ? `<p class="lesson-inline"><b>What it taught me:</b> ${esc(e.lesson)}</p>` : ''}</article>`;
    return `
    <header class="page-head"><div><span class="eyebrow">${ev.length} stories · ${chs.length} chapters · ${S.heirlooms.length} heirlooms</span><h1>Life book</h1><p class="lede">Your archive, typeset as a book. ${FRAMED ? 'Open Heirloom from its own website to print it or save it as a PDF for a printed hardcover.' : 'Print it at home or save it as a PDF and send it to any photo-book printer.'}</p></div>
      ${FRAMED ? '' : `<div class="toolbar"><button class="btn primary" data-act="print">${icon('print')} Print or save as PDF</button></div>`}</header>
    <div class="book">
      <section class="book-page book-cover"><span class="eyebrow" style="color:inherit;opacity:.8">A life, handed down</span><div><h1>${esc(p.name || 'My life')}</h1><div class="rule" style="margin:18px 0"></div><p class="serif italic" style="font-size:1.3rem">${esc(p.motto || '')}</p></div><span class="mono" style="font-size:.8rem;opacity:.8">${esc((p.born || '').slice(0, 4))} – · ${esc(p.place || '')}</span></section>
      <section class="book-page"><span class="eyebrow">Contents</span><h2>The chapters</h2><ol class="toc">${toc.map(t => `<li><span>${esc(t.name)}</span><span class="n">${t.n}</span></li>`).join('')}<li><span>The things I leave behind</span><span class="n">${pg}</span></li></ol></section>
      ${chs.map(x => `<section class="book-page"><span class="eyebrow">Age ${x.c.from}${x.c.to > 100 ? '+' : '–' + x.c.to}</span><h2>${esc(x.c.name)}</h2>${x.list.map(entry).join('')}</section>`).join('')}
      ${S.heirlooms.length ? `<section class="book-page"><span class="eyebrow">Heirlooms</span><h2>The things I leave behind</h2>${S.heirlooms.map(h => `<article class="book-entry"><span class="when">${esc((h.era || '').toUpperCase())}${person(h.bequeathTo) ? ' · FOR ' + esc(person(h.bequeathTo).name.toUpperCase()) : ''}</span><h3>${esc(h.name)}</h3>${h.photos?.[0] ? `<div data-media="${esc(h.photos[0])}" data-alt="${esc(h.name)}"></div>` : ''}<p class="story">${esc(h.story)}</p></article>`).join('')}</section>` : ''}
    </div>`;
  };

  /* vault */
  VIEWS.vault = async () => {
    if (S.member) return memberSettings();
    const blobs = await Store.all('blobs');
    const bytes = blobs.reduce((s, b) => s + (b.size || 0), 0);
    return `
    <header class="page-head"><div><span class="eyebrow">Your data, your rules</span><h1>Settings</h1><p class="lede">${Cloud.isOwner ? 'Your story is saved on this device and shared with the family members you invited.' : 'Everything you add stays on this device unless you export it or turn on family sharing.'} No ads, no selling data, no AI rewriting your words, and no subscription holding your memories hostage.</p></div></header>
    <div class="settings">
      ${sharingCard()}
      <div class="card"><h3>Storage</h3><p class="muted" style="margin-top:6px">${Store.persistent ? 'Saved in this browser’s private storage.' : 'This browser is blocking storage, so changes last only until you close the tab. Export before you leave.'}</p>
        <div class="stats" style="margin-top:14px;grid-template-columns:repeat(2,minmax(0,1fr))"><div class="stat"><b>${S.events.length + S.heirlooms.length + S.letters.length}</b><span>items</span></div><div class="stat"><b>${(bytes / 1048576).toFixed(1)}</b><span>MB of photos and voice</span></div></div></div>
      <div class="card"><h3>Export or restore</h3><p class="muted" style="margin-top:6px">One file holds every story, photo, recording and sealed letter. Keep a copy somewhere safe, or move to a new device.</p>
        <div class="toolbar" style="margin-top:14px"><button class="btn primary" data-act="export">${icon('download')} Export my archive</button><label class="btn">${icon('upload')} Restore from file<input id="import-file" type="file" accept="application/json,.json" hidden></label></div></div>
      <div class="card"><h3>Appearance</h3><div class="chips" style="margin-top:12px">${['system', 'light', 'dark'].map(t => `<span class="chip" role="button" tabindex="0" data-theme-set="${t}" aria-pressed="${(S.settings.theme || 'system') === t}">${t[0].toUpperCase() + t.slice(1)}</span>`).join('')}</div></div>
      <div class="card"><h3>Your profile</h3><p class="muted" style="margin-top:6px">${esc(S.profile?.name)} · born ${esc(fmtDate(S.profile?.born))}${S.profile?.place ? ' · ' + esc(S.profile.place) : ''}</p><div class="toolbar" style="margin-top:14px"><button class="btn" data-act="edit-profile">${icon('edit')} Edit profile</button></div></div>
      <div class="card"><h3>Text size</h3><p class="muted" style="margin-top:6px">Make everything bigger and easier to read.</p><div class="chips" style="margin-top:12px">${textSizeChips()}</div></div>
      <div class="card"><h3>Passcode lock</h3><p class="muted" style="margin-top:6px">${S.lock ? 'On. Heirloom asks for your passcode each time it opens on this device.' : 'Off. Anyone using this device can open Heirloom.'}</p><div class="toolbar" style="margin-top:14px"><button class="btn" data-act="set-lock">${icon('lock')} ${S.lock ? 'Change or remove passcode' : 'Set a passcode'}</button></div></div>
      <div class="card"><h3>Our promises</h3><ul class="privacy-list"><li>Your words are never rewritten by AI unless you ask for help.</li><li>You can export everything, in an open format, at any time.</li><li>If you stop paying, your archive stays readable and downloadable for your family.</li><li>Sealed letters cannot be opened early, even by you.</li><li>Private memories are visible only to the people you choose.</li></ul></div>
      <div class="card"><h3>Start over</h3><p class="muted" style="margin-top:6px">${S.profile?.demo ? 'Remove the sample family and start your own story.' : 'Delete everything on this device. Export first if you want to keep it.'}</p><div class="toolbar" style="margin-top:14px">${S.profile?.demo ? `<button class="btn primary" data-act="start-own">Start my own story</button>` : ''}<button class="btn danger" data-act="reset">${icon('trash')} ${S.profile?.demo ? 'Reload the example' : 'Delete everything'}</button></div></div>
    </div>`;
  };
  AFTER.vault = root => {
    $$('[data-theme-set]', root).forEach(c => c.onclick = async () => { S.settings.theme = c.dataset.themeSet; await Store.put('meta', Object.assign({ id: 'settings' }, S.settings)); applyTheme(); render(); });
    const f = $('#import-file', root);
    if (f) f.onchange = async () => {
      if (!f.files[0]) return;
      try { await Store.importArchive(f.files[0]); await load(); toast('Archive restored'); render(); } catch (e) { toast(e.message || 'That file could not be read.'); }
    };
  };

  /* ---------------- modal ---------------- */
  function modal({ title, body, foot = '', wide = false, onClose }) {
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h3>${esc(title)}</h3><button class="btn ghost sm" data-close aria-label="Close">${icon('x')}</button></div><div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div>`;
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey); onClose && onClose(); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
    ov.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', onKey);
    document.body.appendChild(ov);
    setTimeout(() => { const f = ov.querySelector('input:not([type=hidden]):not([type=file]), textarea, select'); f && f.focus(); }, 30);
    ov.close = close;
    return ov;
  }
  function confirmBox(text, okLabel, fn) {
    const m = modal({ title: 'Are you sure?', body: `<p>${esc(text)}</p>`, foot: `<button class="btn" data-close2>Cancel</button><button class="btn primary" data-ok>${esc(okLabel)}</button>` });
    m.querySelector('[data-close2]').onclick = m.close;
    m.querySelector('[data-ok]').onclick = async () => { m.close(); await fn(); };
  }

  /* ---------------- media pickers ---------------- */
  function mountPhotos(root, refs) {
    const box = root.classList && root.classList.contains('ch-card') ? root : (root.querySelector('.photo-field') || root);
    const gal = $('.gallery', box), drop = $('.drop', box), input = $('input[type=file][accept*="image"]', box);
    const draw = async () => {
      gal.innerHTML = '';
      for (const [i, r] of refs.entries()) {
        const d = document.createElement('div'); d.className = 'g';
        d.innerHTML = (await mediaImg(r, '', false)) + `<button type="button" aria-label="Remove">${icon('x')}</button>`;
        d.querySelector('button').onclick = () => { refs.splice(i, 1); draw(); };
        gal.appendChild(d);
      }
    };
    const add = async files => {
      for (const f of files) {
        if (f.type.startsWith('video/')) {
          if (f.size > 300 * 1048576) { toast(`${f.name} is over 300 MB. Trim it or use a shorter clip.`); continue; }
          refs.push(await Store.putBlob(f)); continue;
        }
        if (!f.type.startsWith('image/')) continue;
        const b = await downscale(f);
        refs.push(await Store.putBlob(b));
      }
      draw();
    };
    drop.onclick = () => input.click();
    drop.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } };
    input.onchange = () => add([...input.files]);
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); add([...e.dataTransfer.files]); };
    draw();
  }
  /* keep photos sharp but light: longest side 1800px */
  function downscale(file) {
    return new Promise(resolve => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1800, s = Math.min(1, max / Math.max(img.width, img.height));
        if (s === 1 && file.size < 1.5e6) { URL.revokeObjectURL(u); return resolve(file); }
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => { URL.revokeObjectURL(u); resolve(b || file); }, 'image/jpeg', 0.86);
      };
      img.onerror = () => { URL.revokeObjectURL(u); resolve(file); };
      img.src = u;
    });
  }
  const photoField = label => `<div class="field photo-field"><span>${label}</span><div class="gallery"></div><div class="drop" role="button" tabindex="0">${icon('image')}<b>Add photos or videos</b><span>Drop files here or choose from your device. Scans of old prints and short video messages both work.</span></div><input type="file" accept="image/*,video/*" multiple hidden></div>`;

  /* voice: record with the microphone, transcribe live where the browser can, or upload a file */
  const LANGS = [['en-IN', 'English'], ['hi-IN', 'हिन्दी Hindi'], ['te-IN', 'తెలుగు Telugu'], ['ta-IN', 'தமிழ் Tamil'], ['ml-IN', 'മലയാളം Malayalam'], ['kn-IN', 'ಕನ್ನಡ Kannada'], ['mr-IN', 'मराठी Marathi'], ['bn-IN', 'বাংলা Bengali'], ['gu-IN', 'ગુજરાતી Gujarati'], ['en-US', 'English (US)'], ['en-GB', 'English (UK)']];
  const recorderField = (label, hint) => `<div class="field rec-field"><span>${label}</span><div class="recorder"><button type="button" class="btn" data-rec>${icon('mic')} Record</button><span class="rec-state muted" style="font-size:.85rem">${hint}</span><audio controls hidden></audio><select class="input rec-lang" aria-label="Language you will speak" style="width:auto;padding:6px 10px;font-size:.8rem;border-radius:999px" hidden>${LANGS.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select><label class="btn sm ghost">${icon('upload')} Upload audio<input type="file" accept="audio/*" hidden></label><button type="button" class="btn sm ghost danger" data-rec-del hidden>${icon('trash')}</button></div></div>`;
  function mountRecorder(root, state, transcribeInto) {
    const btn = $('[data-rec]', root), st = $('.rec-state', root), au = $('audio', root), up = $('input[type=file]', root), del = $('[data-rec-del]', root);
    let rec = null, chunks = [], stream = null, sr = null, t0 = 0, timer = null, done = Promise.resolve();
    const showAudio = async () => {
      if (state.audio) { au.src = await Store.mediaUrl(state.audio); au.hidden = false; del.hidden = false; st.hidden = true; }
      else { au.hidden = true; del.hidden = true; st.hidden = false; }
    };
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const langSel = $('.rec-lang', root);
    if (langSel && SR && transcribeInto) {
      langSel.hidden = false;
      let saved = null; try { saved = localStorage.getItem('heirloom-lang'); } catch (e) {}
      langSel.value = saved || (LANGS.some(l => l[0] === navigator.language) ? navigator.language : 'en-IN');
      langSel.onchange = () => { try { localStorage.setItem('heirloom-lang', langSel.value); } catch (e) {} };
    }
    const stopAll = () => { try { rec && rec.state !== 'inactive' && rec.stop(); } catch (e) {} try { sr && sr.stop(); } catch (e) {} clearInterval(timer); return done; };
    btn.onclick = async () => {
      if (rec && rec.state === 'recording') { stopAll(); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        st.hidden = false; st.textContent = 'The microphone is not available here. Upload a recording instead.'; return;
      }
      chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      done = new Promise(res => {
        rec.onstop = async () => {
          stream.getTracks().forEach(t => t.stop());
          const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
          state.audio = await Store.putBlob(blob);
          btn.className = 'btn'; btn.innerHTML = icon('mic') + ' Record again';
          await showAudio(); res();
        };
      });
      rec.start();
      t0 = Date.now();
      btn.className = 'btn rec'; btn.innerHTML = icon('stop') + ' Stop';
      st.hidden = false; au.hidden = true;
      timer = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); st.innerHTML = `<span class="rec-dot" style="display:inline-block;margin-right:6px"></span>Recording ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${SR && transcribeInto ? ' · writing down what you say' : ''}`; }, 250);
      if (SR && transcribeInto) {
        try {
          sr = new SR(); sr.continuous = true; sr.interimResults = false; sr.lang = (langSel && langSel.value) || navigator.language || 'en-IN';
          sr.onresult = ev => {
            let txt = '';
            for (let i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) txt += ev.results[i][0].transcript;
            if (txt) { transcribeInto.value = (transcribeInto.value ? transcribeInto.value.trimEnd() + ' ' : '') + txt.trim(); }
          };
          sr.start();
        } catch (e) { sr = null; }
      }
    };
    up.onchange = async () => { if (up.files[0]) { state.audio = await Store.putBlob(up.files[0]); showAudio(); } };
    del.onclick = () => { state.audio = null; showAudio(); };
    showAudio();
    return stopAll;
  }

  /* ---------------- memory composer ---------------- */
  function memoryComposer(existing, opts = {}) {
    const e = existing ? JSON.parse(JSON.stringify(existing)) : { id: Store.uid('ev'), title: opts.prompt || '', date: opts.date || '', precision: opts.precision || 'day', category: 'everyday', mood: 0, place: '', story: '', lesson: '', media: [], audio: null, people: [], visibleTo: 'all', prompt: opts.prompt || null, createdAt: Date.now() };
    const state = { audio: e.audio };
    const m = modal({
      title: existing ? 'Edit memory' : opts.prompt ? 'Answer a question' : 'Add a memory', wide: true,
      body: `
      <section class="step" data-title="What happened">
        ${opts.prompt ? `<div class="card flat" style="background:var(--ink);color:var(--paper);border:0"><span class="eyebrow" style="color:inherit;opacity:.7">The question</span><p class="serif" style="font-size:1.5rem;line-height:1.25;margin-top:4px">${esc(opts.prompt)}</p></div>` : ''}
        ${opts.voiceFirst ? recorderField('Just talk', 'Press record and tell it like you would at the dinner table. Your words appear below as you speak, where the browser supports it.') : ''}
        <label class="field"><span>Give it a short title</span><input id="m-title" value="${esc(opts.prompt && !existing ? '' : e.title)}" placeholder="For example: The day I proposed at Marine Drive" required></label>
        <label class="field"><span>Tell the story</span><textarea id="m-story" class="story" placeholder="What did you see and hear? Who was there? What did someone say that you never forgot?">${esc(e.story)}</textarea><small>A few lines is enough. You can always add more later.</small></label>
        ${opts.voiceFirst ? '' : recorderField('Or just say it out loud', 'Press record and talk. Hearing your voice will mean a lot to your family.')}
      </section>
      <section class="step" data-title="When">
        <div class="field"><span>When did it happen?</span>
          <div class="seg" role="group" aria-label="How well do you remember the date">${[['day', 'I know the day'], ['month', 'Only the month'], ['year', 'Only the year']].map(([v, t]) => `<button type="button" data-prec="${v}" aria-pressed="${(e.precision || 'day') === v}">${t}</button>`).join('')}</div>
          <input id="m-date" class="input big-input" type="date" value="${esc(e.date || '')}" max="${todayISO()}" aria-label="Date">
          <input id="m-month" class="input big-input" type="month" value="${esc((e.date || '').slice(0, 7))}" aria-label="Month and year">
          <input id="m-year" class="input big-input" type="number" inputmode="numeric" min="1900" max="${new Date().getFullYear()}" value="${esc((e.date || '').slice(0, 4))}" placeholder="For example 1985" aria-label="Year">
          <input type="hidden" id="m-prec" value="${esc(e.precision || 'day')}"><small id="m-chap"></small></div>
        <label class="field"><span>Where did it happen?</span><input id="m-place" value="${esc(e.place)}" placeholder="For example: Marine Drive, Kochi"><small>Write the town last so it appears on your Places page.</small></label>
      </section>
      <section class="step" data-title="Photos">
        ${photoField('Add photos or videos, if you have any')}
        <p class="muted" style="font-size:.86rem">No photo? That is fine. Skip this step.</p>
      </section>
      <section class="step" data-title="Feelings">
        <div class="field"><span>How did it feel at the time?</span><div class="moods" role="group" aria-label="How it felt">${[[-3, 'Hardest'], [-2, 'Very hard'], [-1, 'A bit low'], [0, 'Ordinary'], [1, 'Good'], [2, 'Very happy'], [3, 'Best ever']].map(([v, t]) => `<button type="button" data-mood="${v}" class="${v > 0 ? 'up' : v < 0 ? 'down' : ''}" aria-pressed="${(e.mood || 0) === v}"><i></i>${t}</button>`).join('')}</div><input type="hidden" id="m-mood" value="${e.mood || 0}"><span id="m-mood-read" class="mood-read"></span></div>
        <label class="field" id="m-lesson-wrap"><span>What did it teach you?</span><input id="m-lesson" value="${esc(e.lesson || '')}" placeholder="One sentence your grandchildren could carry with them"><small>These lessons are collected on the Life at a glance page.</small></label>
        <div class="grid2">
          <label class="field"><span>What kind of memory is it?</span><select id="m-cat">${CATEGORIES.map(c => `<option value="${c.id}" ${e.category === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
          <label class="field"><span>A song from that time (optional)</span><input id="m-song" value="${esc(e.song || '')}" placeholder="The song playing back then"></label>
        </div>
      </section>
      <section class="step" data-title="People">
        <div class="field"><span>Who is in this memory?</span><div class="chips" id="m-people">${S.people.map(p => `<span class="chip" role="button" tabindex="0" data-pid="${p.id}" aria-pressed="${e.people.includes(p.id)}">${avatar(p, 'xs')}${esc(firstName(p.name))}</span>`).join('') || '<small>Add family on the Family page to tag them.</small>'}</div></div>
        <div class="grid2">
          <label class="field"><span>Who can see it?</span><select id="m-vis"><option value="all">Everyone in the family</option>${S.people.filter(p => !p.passed).map(p => `<option value="${p.id}" ${Array.isArray(e.visibleTo) && e.visibleTo.length === 1 && e.visibleTo[0] === p.id ? 'selected' : ''}>Only ${esc(p.name)}</option>`).join('')}<option value="me" ${Array.isArray(e.visibleTo) && !e.visibleTo.length ? 'selected' : ''}>Only me, for now</option></select></label>
          <label class="field"><span>Who is telling it?</span><select id="m-told"><option value="">${esc(S.profile?.name || 'Me')} (me)</option>${S.people.filter(p => !p.passed).map(p => `<option value="${p.id}" ${e.toldBy === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select><small>A son or grandchild can add their side of a memory.</small></label>
        </div>
      </section>`,
      foot: `${existing ? `<button class="btn danger" data-del>${icon('trash')} Delete</button>` : ''}<span class="sp"></span><button class="btn" data-cancel>Cancel</button><button class="btn primary" data-save>Save memory</button>`,
      onClose: () => stopRec && stopRec()
    });
    if (opts.prompt && !existing) $('#m-title', m).value = '';
    mountPhotos(m, e.media);
    const stopRec = mountRecorder($('.rec-field', m), state, $('#m-story', m));
    const mood = $('#m-mood', m), read = $('#m-mood-read', m), lw = $('#m-lesson-wrap', m);
    const upd = () => { read.textContent = MOODS[mood.value]; lw.style.display = Number(mood.value) < 0 || $('#m-lesson', m).value ? '' : 'none'; };
    $$('[data-mood]', m).forEach(b => b.onclick = () => { mood.value = b.dataset.mood; $$('[data-mood]', m).forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); });
    upd();
    const dt = $('#m-date', m), mo = $('#m-month', m), yr = $('#m-year', m), prec = $('#m-prec', m), chap = $('#m-chap', m);
    const getDate = () => {
      if (prec.value === 'year') return /^\d{4}$/.test(yr.value) && Number(yr.value) >= 1900 ? yr.value + '-06-15' : '';
      if (prec.value === 'month') return mo.value ? mo.value + '-15' : '';
      return dt.value;
    };
    const updCh = () => { const d = getDate(); const a = d ? ageAt(S.profile?.born, d) : null; chap.textContent = d && a != null && a >= 0 ? `You were ${a}. It goes in the chapter “${chapterOf(d).name}”.` : ''; };
    const showPrec = () => { dt.hidden = prec.value !== 'day'; mo.hidden = prec.value !== 'month'; yr.hidden = prec.value !== 'year'; updCh(); };
    $$('[data-prec]', m).forEach(b => b.onclick = () => { prec.value = b.dataset.prec; $$('[data-prec]', m).forEach(x => x.setAttribute('aria-pressed', x === b)); showPrec(); (prec.value === 'day' ? dt : prec.value === 'month' ? mo : yr).focus(); });
    [dt, mo, yr].forEach(x => x.oninput = updCh);
    showPrec();
    makeSteps(m, { alwaysFinal: !!existing, validate: i => {
      if (i === 0 && !$('#m-title', m).value.trim()) { toast('Give the memory a short title first.'); $('#m-title', m).focus(); return false; }
      if (i === 1 && !getDate()) { toast('Add when it happened. Just the year is fine.'); return false; }
    } });
    $$('[data-pid]', m).forEach(c => { const t = () => c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); c.onclick = t; c.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); t(); } }; });
    $('[data-cancel]', m).onclick = m.close;
    const delBtn = $('[data-del]', m);
    if (delBtn) delBtn.onclick = () => { m.close(); confirmBox('This memory, its photos and its voice recording will be deleted.', 'Delete memory', async () => { await Store.del('events', e.id); await load(); toast('Memory deleted'); render(); }); };
    $('[data-save]', m).onclick = async () => {
      const title = $('#m-title', m).value.trim();
      const date = getDate();
      if (!title || !date) { toast(!title ? 'Give the memory a title.' : 'Add a date. An approximate one is fine.'); (!title ? $('#m-title', m) : dt).focus(); return; }
      await stopRec();
      const vis = $('#m-vis', m).value;
      Object.assign(e, {
        title, date, precision: $('#m-prec', m).value, place: $('#m-place', m).value.trim(), story: $('#m-story', m).value.trim(),
        category: $('#m-cat', m).value, mood: Number(mood.value), lesson: $('#m-lesson', m).value.trim(), audio: state.audio, song: $('#m-song', m).value.trim(), toldBy: $('#m-told', m).value || null,
        people: $$('[data-pid][aria-pressed=true]', m).map(c => c.dataset.pid), visibleTo: vis === 'all' ? 'all' : vis === 'me' ? [] : [vis], updatedAt: Date.now()
      });
      if (opts.toldBy) { e.toldBy = opts.toldBy; e.visibleTo = 'all'; }
      await Store.put('events', e);
      await load(); m.close(); toast(existing ? 'Memory updated' : 'Memory saved to your story'); existing ? render() : go('timeline');
    };
  }

  async function viewMemory(id) {
    const e = S.events.find(x => x.id === id); if (!e) return;
    const ppl = (e.people || []).map(person).filter(Boolean);
    const m = modal({
      title: fmtDate(e.date, e.precision) + ' · ' + chapterOf(e.date).name, wide: true,
      body: `${e.media?.[0] ? `<div class="detail-hero" data-media="${esc(e.media[0])}" data-alt="${esc(e.title)}"></div>` : ''}
        <div><div class="toolbar" style="gap:8px"><span class="tag">${esc(catName(e.category))}</span>${moodTag(e.mood)}${e.place ? `<span class="tag">${icon('pin')} ${esc(e.place)}</span>` : ''}<span class="tag">Age ${ageAt(S.profile?.born, e.date)}</span>${e.toldBy && person(e.toldBy) ? `<span class="tag sealed">As told by ${esc(person(e.toldBy).name)}</span>` : ''}</div><h2 style="margin-top:12px">${esc(e.title)}</h2>${e.prompt ? `<p class="muted italic serif" style="font-size:1.1rem;margin-top:4px">In answer to “${esc(e.prompt)}”</p>` : ''}</div>
        ${e.audio ? `<div class="voice-note">${icon('mic')}<b style="font-size:.85rem;white-space:nowrap">In ${esc(firstName(e.toldBy && person(e.toldBy) ? person(e.toldBy).name : S.profile?.name))}’s voice</b><audio controls data-media="${esc(e.audio)}"></audio></div>` : ''}
        <p class="detail-story">${esc(e.story || 'No story written yet.')}</p>
        ${e.song ? `<p class="song-line">♪ <span>The song from that time:</span> <b>${esc(e.song)}</b></p>` : ''}
        ${e.lesson ? `<div class="lesson-inline" style="font-size:1rem"><b>What it taught me:</b> ${esc(e.lesson)}</div>` : ''}
        ${e.media?.length > 1 ? `<div class="gallery">${e.media.slice(1).map(r => `<div class="g" data-media="${esc(r)}"></div>`).join('')}</div>` : ''}
        ${ppl.length ? `<div class="toolbar"><span class="muted" style="font-size:.85rem">With</span>${ppl.map(p => `<span class="tag">${avatar(p, 'xs')} ${esc(p.name)}</span>`).join('')}</div>` : ''}`,
      foot: S.viewAs && !(S.member && e.toldBy === Cloud.state.personId) ? `<button class="btn" data-x>Close</button>` : `<button class="btn" data-x>Close</button><button class="btn primary" data-edit>${icon('edit')} Edit</button>`
    });
    await hydrateMedia(m);
    $('[data-x]', m).onclick = m.close;
    const ed = $('[data-edit]', m); if (ed) ed.onclick = () => { m.close(); memoryComposer(e, S.member ? { toldBy: Cloud.state.personId } : {}); };
  }

  /* ---------------- heirloom composer ---------------- */
  function heirloomComposer(existing) {
    const h = existing ? JSON.parse(JSON.stringify(existing)) : { id: Store.uid('hl'), name: '', era: '', kept: '', story: '', photos: [], audio: null, bequeathTo: '' };
    const state = { audio: h.audio };
    const m = modal({
      title: existing ? 'Edit treasure' : 'Add a treasure', wide: true,
      body: `
      <section class="step" data-title="What is it">
        <label class="field"><span>What is it?</span><input id="h-name" value="${esc(h.name)}" placeholder="For example: Dad’s blue checked shirt"></label>
        <div class="grid2"><label class="field"><span>How old is it?</span><input id="h-era" value="${esc(h.era)}" placeholder="1982, or the 1970s"></label><label class="field"><span>Where is it kept?</span><input id="h-kept" value="${esc(h.kept)}" placeholder="Steel almirah, top shelf"></label></div>
        <small class="muted">Knowing where it is kept helps your family find it one day.</small>
      </section>
      <section class="step" data-title="Photo">${photoField('Take or add a photo of it')}</section>
      <section class="step" data-title="Its story">
        <label class="field"><span>Why does it matter?</span><textarea id="h-story" class="story" placeholder="Where did it come from? Where has it been? Why is it special to you?">${esc(h.story)}</textarea></label>
        ${recorderField('Or hold it and talk about it', 'That recording will mean more than any description.')}
      </section>
      <section class="step" data-title="Who gets it">
        <label class="field"><span>Who should have it one day?</span><select id="h-to"><option value="">Not decided yet</option>${S.people.filter(p => !p.passed).map(p => `<option value="${p.id}" ${h.bequeathTo === p.id ? 'selected' : ''}>${esc(p.name)} (${esc(p.relation)})</option>`).join('')}</select><small>This is a wish to guide your family, not a legal will.</small></label>
      </section>`,
      foot: `${existing ? `<button class="btn danger" data-del>${icon('trash')} Delete</button>` : ''}<span class="sp"></span><button class="btn" data-cancel>Cancel</button><button class="btn primary" data-save>Save treasure</button>`,
      onClose: () => stopRec && stopRec()
    });
    mountPhotos(m, h.photos);
    const stopRec = mountRecorder($('.rec-field', m), state, $('#h-story', m));
    makeSteps(m, { alwaysFinal: !!existing, validate: i => { if (i === 0 && !$('#h-name', m).value.trim()) { toast('Say what the object is first.'); $('#h-name', m).focus(); return false; } } });
    $('[data-cancel]', m).onclick = m.close;
    const del = $('[data-del]', m);
    if (del) del.onclick = () => { m.close(); confirmBox('This treasure and its story will be deleted.', 'Delete heirloom', async () => { await Store.del('heirlooms', h.id); await load(); render(); }); };
    $('[data-save]', m).onclick = async () => {
      const name = $('#h-name', m).value.trim();
      if (!name) { toast('Name the object first.'); $('#h-name', m).focus(); return; }
      await stopRec();
      Object.assign(h, { name, era: $('#h-era', m).value.trim(), kept: $('#h-kept', m).value.trim(), story: $('#h-story', m).value.trim(), bequeathTo: $('#h-to', m).value, audio: state.audio });
      await Store.put('heirlooms', h); await load(); m.close(); toast(existing ? 'Treasure updated' : 'Treasure added'); existing ? render() : go('heirlooms');
    };
  }
  async function viewHeirloom(id) {
    const h = S.heirlooms.find(x => x.id === id); if (!h) return;
    const to = person(h.bequeathTo);
    const m = modal({
      title: 'Treasure No. ' + String(S.heirlooms.indexOf(h) + 1).padStart(3, '0'), wide: true,
      body: `${h.photos?.[0] ? `<div class="detail-hero" data-media="${esc(h.photos[0])}" data-alt="${esc(h.name)}"></div>` : ''}
        <div><span class="eyebrow">${esc(h.era || '')}</span><h2 style="margin-top:6px">${esc(h.name)}</h2></div>
        ${h.audio ? `<div class="voice-note">${icon('mic')}<b style="font-size:.85rem;white-space:nowrap">Hear its story</b><audio controls data-media="${esc(h.audio)}"></audio></div>` : ''}
        <p class="detail-story">${esc(h.story)}</p>
        ${h.photos?.length > 1 ? `<div class="gallery">${h.photos.slice(1).map(r => `<div class="g" data-media="${esc(r)}"></div>`).join('')}</div>` : ''}
        <div class="grid2"><div class="card flat"><span class="eyebrow">Goes to</span><p style="margin-top:6px;display:flex;gap:8px;align-items:center">${to ? avatar(to, 'sm') + ' <b>' + esc(to.name) + '</b>' : 'Not decided yet'}</p></div><div class="card flat"><span class="eyebrow">Where it is kept</span><p style="margin-top:6px">${esc(h.kept || 'Not recorded')}</p></div></div>`,
      foot: S.viewAs ? `<button class="btn" data-x>Close</button>` : `<button class="btn" data-x>Close</button><button class="btn primary" data-edit>${icon('edit')} Edit</button>`
    });
    await hydrateMedia(m);
    $('[data-x]', m).onclick = m.close;
    const ed = $('[data-edit]', m); if (ed) ed.onclick = () => { m.close(); heirloomComposer(h); };
  }

  /* ---------------- letters ---------------- */
  function letterComposer(existing, draftPayload, pre = {}) {
    const l = existing ? JSON.parse(JSON.stringify(existing)) : { id: Store.uid('lt'), to: pre.to || S.people.find(p => !p.passed)?.id || 'all', title: pre.title || '', unlock: { type: 'age', age: pre.age || 18 }, status: 'draft' };
    const pay = draftPayload || { body: '', media: [], audio: null };
    const state = { audio: pay.audio };
    const m = modal({
      title: existing ? 'Edit draft letter' : 'Write a future letter', wide: true,
      body: `
      <section class="step" data-title="Who it is for">
        <label class="field"><span>Who is this letter for?</span><select id="l-to">${S.people.filter(p => !p.passed || p.id === l.to).map(p => `<option value="${p.id}" ${l.to === p.id ? 'selected' : ''}>${esc(p.name)} (${esc(p.relation)})</option>`).join('')}<option value="all" ${l.to === 'all' ? 'selected' : ''}>The whole family</option></select></label>
        <label class="field"><span>What should the envelope say?</span><input id="l-title" value="${esc(l.title)}" placeholder="For example: For your wedding day"></label>
        <div class="chips">${['For your 18th birthday', 'For your wedding day', 'For the day you become a parent', 'For when you feel lost'].map(t => `<button type="button" class="chip" data-title-idea="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      </section>
      <section class="step" data-title="When it opens">
        <div class="field"><span>When can they open it?</span><div class="choices" id="l-type">${[['age', 'On a birthday', 'For example their 18th or 21st'], ['date', 'On a date', 'For example New Year 2030'], ['milestone', 'On a big day', 'Like their wedding day. Someone you trust confirms it.']].map(([v, t, d]) => `<button type="button" class="choice" data-type="${v}" aria-pressed="${l.unlock.type === v}"><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>
        <div id="l-when"></div>
      </section>
      <section class="step" data-title="Write it">
        <label class="field"><span>Your letter</span><textarea id="l-body" class="story" style="min-height:280px" placeholder="${esc(pre.hint ? pre.hint + ' ' : '')}My dear…">${esc(pay.body)}</textarea></label>
      </section>
      <section class="step" data-title="Photos & voice">
        ${photoField('Put photos in the envelope (optional)')}
        ${recorderField('Add a voice message (optional)', 'They will hear your voice when they open it.')}
        <p class="seal-note">${icon('lock')} When you seal it, nobody can read or change it until it opens, not even you. Not ready? Save it as a draft.</p>
      </section>`,
      foot: `${existing ? `<button class="btn danger" data-del>${icon('trash')} Delete draft</button>` : ''}<span class="sp"></span><button class="btn" data-draft>Save draft</button><button class="btn primary" data-seal>${icon('lock')} Seal the letter</button>`,
      onClose: () => stopRec && stopRec()
    });
    mountPhotos(m, pay.media);
    const stopRec = mountRecorder($('.rec-field', m), state, null);
    const when = $('#l-when', m);
    const drawWhen = () => {
      const t = l.unlock.type;
      const p = person($('#l-to', m).value);
      if (t === 'age') when.innerHTML = `<div class="grid2"><label class="field"><span>Their age when it opens</span><input id="l-age" type="number" min="1" max="120" value="${l.unlock.age || 18}"></label><div class="field"><span>Opens on</span><p id="l-age-d" class="mono" style="padding:10px 0"></p></div></div>`;
      else if (t === 'date') when.innerHTML = `<label class="field"><span>Opens on</span><input id="l-date" type="date" min="${todayISO()}" value="${esc(l.unlock.date || '')}"></label>`;
      else when.innerHTML = `<div class="grid2"><label class="field"><span>The moment</span><input id="l-label" value="${esc(l.unlock.label || '')}" placeholder="On your wedding day"></label><label class="field"><span>Keeper who confirms it</span><select id="l-keeper">${S.people.filter(x => x.id !== $('#l-to', m).value).map(x => `<option value="${x.id}" ${l.unlock.keeper === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label></div>`;
      if (t === 'age') {
        const upd = () => { const a = Number($('#l-age', m).value); const pp = person($('#l-to', m).value); const od = pp?.born ? addYears(pp.born, a) : null; $('#l-age-d', m).textContent = od ? fmtDate(od) + (od <= todayISO() ? ' (already passed, choose an older age)' : '') : 'Add their birth date on the Family page'; };
        $('#l-age', m).oninput = upd; upd();
      }
    };
    $$('[data-type]', m).forEach(c => { const t = () => { l.unlock.type = c.dataset.type; $$('[data-type]', m).forEach(x => x.setAttribute('aria-pressed', x === c)); drawWhen(); }; c.onclick = t; c.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); t(); } }; });
    $('#l-to', m).onchange = () => { if ($('#l-to', m).value === 'all' && l.unlock.type === 'age') { l.unlock.type = 'date'; $$('[data-type]', m).forEach(x => x.setAttribute('aria-pressed', x.dataset.type === 'date')); } drawWhen(); };
    drawWhen();
    $$('[data-title-idea]', m).forEach(b => b.onclick = () => { $('#l-title', m).value = b.dataset.titleIdea; });
    makeSteps(m, { finals: '[data-draft],[data-seal]', alwaysFinal: !!existing, validate: i => {
      if (i === 0 && !$('#l-title', m).value.trim()) { toast('Write something on the envelope, or tap one of the ideas.'); $('#l-title', m).focus(); return false; }
      if (i === 1 && l.unlock.type === 'age') { const pp = person($('#l-to', m).value), od = pp?.born ? addYears(pp.born, Number($('#l-age', m).value)) : null; if (!od) { toast('Add their birth date on the Family page first.'); return false; } if (od <= todayISO()) { toast('That birthday has already passed. Choose an older age.'); return false; } }
      if (i === 1 && l.unlock.type === 'date' && !$('#l-date', m).value) { toast('Pick the day it opens.'); return false; }
      if (i === 1 && l.unlock.type === 'milestone' && !$('#l-label', m).value.trim()) { toast('Name the big day, like “On your wedding day”.'); return false; }
    } });
    const collect = () => {
      const t = l.unlock.type;
      const u = t === 'age' ? { type: 'age', age: Number($('#l-age', m).value) } : t === 'date' ? { type: 'date', date: $('#l-date', m).value } : { type: 'milestone', label: $('#l-label', m).value.trim(), keeper: $('#l-keeper', m)?.value };
      return { to: $('#l-to', m).value, title: $('#l-title', m).value.trim(), unlock: u };
    };
    const payload = () => ({ body: $('#l-body', m).value, media: pay.media, audio: state.audio });
    $('[data-draft]', m).onclick = async () => {
      await stopRec();
      Object.assign(l, collect(), { status: 'draft', draft: payload() });
      if (!l.title) l.title = 'Untitled letter';
      await Store.put('letters', l); await load(); m.close(); toast('Draft saved. It is not sealed yet.'); render();
    };
    const del = $('[data-del]', m);
    if (del) del.onclick = async () => { await Store.del('letters', l.id); await load(); m.close(); toast('Draft deleted'); render(); };
    $('[data-seal]', m).onclick = async () => {
      const c = collect();
      if (!c.title) { toast('Write something on the envelope, like “For your wedding day”.'); $('#l-title', m).focus(); return; }
      if (!$('#l-body', m).value.trim() && !state.audio) { toast('The letter is empty. Write or record something first.'); return; }
      if (c.to === 'all' && c.unlock.type === 'age') { toast('Choose a date or a life moment for a family letter.'); return; }
      if (c.unlock.type === 'date' && !c.unlock.date) { toast('Pick the day it opens.'); return; }
      if (c.unlock.type === 'milestone' && (!c.unlock.label || !c.unlock.keeper)) { toast('Name the moment and choose a keeper.'); return; }
      if (c.unlock.type === 'age' && !person(c.to)?.born) { toast('Add their birth date on the Family page first.'); return; }
      await stopRec();
      const sealed = await Seal.seal(l.id, payload());
      const rec = Object.assign({}, l, c, { status: 'sealed', sealed, sealedAt: Date.now(), openedAt: null, released: false });
      delete rec.draft;
      await Store.put('letters', rec); await load(); m.close();
      sealCeremony(rec);
    };
  }
  function sealCeremony(l) {
    const to = l.to === 'all' ? 'the whole family' : person(l.to)?.name;
    const m = modal({ title: 'Sealed', body: `<div class="ceremony"><div class="big-seal" style="animation:rise .5s ease">${esc(initials(S.profile?.name)[0])}</div><h2>Your letter to ${esc(to)} is sealed.</h2><p class="muted">${esc(unlockText(l))}</p><p class="muted" style="font-size:.85rem">Encrypted with ${esc(l.sealed.alg)}. Nobody can read it before then, including you.</p></div>`, foot: `<button class="btn primary" data-x>Done</button>` });
    setTimeout(() => confetti($('.big-seal', m)), 250);
    $('[data-x]', m).onclick = () => { m.close(); go('letters'); };
  }
  async function openLetter(id) {
    const l = S.letters.find(x => x.id === id); if (!l) return;
    if (l.status === 'draft') { if (!S.viewAs) letterComposer(l, l.draft); return; }
    const to = l.to === 'all' ? 'the whole family' : person(l.to)?.name;
    if (!isUnlocked(l)) {
      const d = unlockDate(l), u = d && untilParts(d);
      const keeper = l.unlock.type === 'milestone' ? person(l.unlock.keeper) : null;
      const m = modal({
        title: 'Still sealed',
        body: `<div class="ceremony"><div class="big-seal" style="cursor:default">${icon('lock', 'icon" style="width:40px;height:40px')}</div><h2>${esc(l.title)}</h2><p class="muted">For ${esc(to)} · sealed ${esc(fmtDate(new Date(l.sealedAt).toISOString().slice(0, 10)))}</p>
          ${u ? `<div class="countdown" style="justify-content:center"><div><b>${u.y}</b><span>years</span></div><div><b>${u.d}</b><span>days</span></div><div><b>${u.h}</b><span>hours</span></div></div><p class="muted">${esc(unlockText(l))}</p>` : `<p class="muted">${esc(unlockText(l))}</p>`}
          ${keeper ? `<p style="max-width:44ch">${esc(keeper.name)} is the keeper of this letter. When the moment comes, they confirm it and the seal opens.</p>` : ''}</div>`,
        foot: keeper ? `<button class="btn" data-x>Close</button><button class="btn primary" data-release>${icon('key')} ${esc(firstName(keeper.name))} confirms the moment</button>` : `<button class="btn primary" data-x>Close</button>`
      });
      $('[data-x]', m).onclick = m.close;
      const rel = $('[data-release]', m);
      if (rel && S.member && Cloud.state.personId !== l.unlock.keeper) rel.remove();
      if (rel) rel.onclick = () => {
        m.close();
        confirmBox(`Only do this if ${keeper.name} confirms that “${l.unlock.label}” has happened. The letter will open for ${to}.`, 'Confirm and release', async () => {
          if (S.member) { try { await Cloud.release(l.id); await load(); toast('Released. The letter can now be opened.'); render(); } catch (e) { toast(e.message); } return; }
          await Store.put('letters', Object.assign({}, l, { released: true, releasedAt: Date.now() })); await load(); toast('Released by the keeper'); render();
        });
      };
      return;
    }
    if (S.member && l.to !== Cloud.state.personId && l.to !== 'all') { toast(`Released. Only ${person(l.to)?.name || 'its recipient'} can open this letter.`); return; }
    let payload;
    if (S.member && !(await Store.get('keys', l.id))) {
      try { const k = await Cloud.letterKey(l.id); if (k) await Store.put('keys', { id: l.id, k }); } catch (e) {}
      if (!(await Store.get('keys', l.id))) { toast('This letter has not been released yet. Check again on its day.'); return; }
    }
    try { payload = await Seal.open(l.id, l.sealed); } catch (e) { toast('This letter could not be decrypted on this device.'); return; }
    const first = !l.openedAt;
    const m = modal({
      title: l.title, wide: true,
      body: first ? `<div class="ceremony" id="cer"><span class="eyebrow">A letter from ${esc(S.profile?.name)}</span><h2>For ${esc(to)}</h2><p class="muted">Written ${esc(fmtDate(new Date(l.sealedAt).toISOString().slice(0, 10)))} and sealed until today.</p><button class="big-seal" id="break" aria-label="Break the seal">${esc(initials(S.profile?.name)[0])}</button><p class="muted" style="font-size:.85rem">Press the seal to open</p></div><div id="content" hidden></div>` : `<div id="content"></div>`,
      foot: `<button class="btn primary" data-x>Close</button>`
    });
    const content = $('#content', m);
    content.innerHTML = `${payload.audio ? `<div class="voice-note">${icon('mic')}<b style="font-size:.85rem;white-space:nowrap">In ${esc(firstName(S.profile?.name))}’s voice</b><audio controls data-media="${esc(payload.audio)}"></audio></div>` : ''}<div class="reader-paper"><div class="reader">${esc(payload.body)}</div></div>${payload.media?.length ? `<div class="gallery">${payload.media.map(r => `<div class="g" data-media="${esc(r)}"></div>`).join('')}</div>` : ''}<p class="muted mono" style="font-size:.75rem">Sealed ${esc(new Date(l.sealedAt).toLocaleDateString())} · opened ${esc(new Date(l.openedAt || Date.now()).toLocaleDateString())} · ${esc(l.sealed.alg)}</p>`;
    await hydrateMedia(content);
    $('[data-x]', m).onclick = m.close;
    if (first) {
      $('#break', m).onclick = async () => {
        $('#break', m).classList.add('break'); confetti($('#break', m));
        await Store.put('letters', Object.assign({}, l, { openedAt: Date.now() }));
        setTimeout(() => { $('#cer', m).hidden = true; content.hidden = false; }, 520);
        await load(); renderChrome();
        m.querySelector('[data-close]').addEventListener('click', render, { once: true });
        $('[data-x]', m).onclick = () => { m.close(); render(); };
      };
    }
  }

  /* ---------------- a lifetime of letters ---------------- */
  function ladderPeople() {
    return S.viewAs ? [person(S.viewAs)].filter(Boolean) : S.people.filter(p => p.born && !p.passed);
  }
  function ladderBlock() {
    const ppl = ladderPeople();
    if (!ppl.length) return '';
    if (!S.ladderFor || !ppl.some(p => p.id === S.ladderFor)) {
      const ranked = ppl.map(p => ({ p, n: S.letters.filter(l => l.to === p.id && l.unlock.type === 'age').length })).sort((a, b) => b.n - a.n || (b.p.born || '').localeCompare(a.p.born || ''));
      S.ladderFor = ranked[0].p.id;
    }
    const p = person(S.ladderFor);
    const now = ageAt(p.born, todayISO());
    const ageLetters = S.letters.filter(l => l.to === p.id && l.unlock.type === 'age');
    const ages = [...new Set([...LADDER.map(x => x.age), ...ageLetters.map(l => l.unlock.age)])].sort((a, b) => a - b);
    const nodes = ages.map(age => {
      const l = ageLetters.find(x => x.unlock.age === age);
      const preset = LADDER.find(x => x.age === age);
      const d = addYears(p.born, age);
      let st = 'empty', label = S.viewAs ? 'Not written' : 'Write it';
      if (l) {
        if (l.status === 'draft') { st = 'draft'; label = 'Draft'; }
        else if (isUnlocked(l)) { st = l.openedAt ? 'opened' : 'ready'; label = l.openedAt ? 'Opened' : 'Ready to open'; }
        else { st = 'sealed'; label = 'Sealed'; }
      } else if (now != null && age <= now) { st = 'past'; label = S.viewAs ? 'Not written' : 'Already passed'; }
      if (S.viewAs && !l) return '';
      const act = l ? `data-act="open-letter" data-id="${l.id}"` : st === 'past' ? 'disabled' : `data-act="ladder-write" data-age="${age}"`;
      return `<button class="rung ${st}" ${act}><span class="rung-age">${age}</span><b>${esc(l ? l.title : preset ? preset.title : 'A letter')}</b><small class="mono">${esc(fmtDate(d))}</small><span class="rung-st">${st === 'sealed' ? icon('lock') : ''}${label}</span></button>`;
    }).join('');
    return `<section class="card ladder-card">
      <div class="sec-head" style="flex-wrap:wrap;align-items:flex-end"><div><span class="eyebrow">A lifetime of letters</span><h2 style="margin-top:4px">${S.viewAs ? 'Waiting for you, birthday by birthday' : 'Write them today. They open one birthday at a time.'}</h2></div>
      ${S.viewAs ? '' : `<label class="field" style="min-width:200px"><span class="sr-only">Letters for</span><select id="ladder-for">${ppl.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>For ${esc(x.name)}</option>`).join('')}</select></label>`}</div>
      <p class="muted" style="font-size:.88rem;margin-bottom:14px">${esc(firstName(p.name))} is ${now == null || now < 0 ? 'not born yet' : now + ' now'}. ${S.viewAs ? '' : 'Pick a birthday, from the first to the fiftieth, and write what you want them to read that day. A new parent can write the whole ladder for a newborn.'}</p>
      ${nodes ? `<div class="ladder"><div class="ladder-rungs">${nodes}</div></div>` : '<p class="muted">No birthday letters yet.</p>'}
    </section>`;
  }
  AFTER.letters = root => {
    const sel = $('#ladder-for', root);
    if (sel) sel.onchange = () => { S.ladderFor = sel.value; render(); };
  };

  /* ---------------- gifts ---------------- */
  VIEWS.gifts = async () => {
    const gs = visibleGifts();
    const surprises = g => (g.moments || []).filter(m => m.surprise).length;
    return `
    <header class="page-head"><div><span class="eyebrow">For a birthday, a wedding, a new home</span><h1>Gifts</h1><p class="lede">Turn your photos, memories and future letters into a gift someone opens like a present. Pick a template, add photos to each chapter, and we put it together.</p></div></header>
    ${gs.length ? `<div class="sec-head" style="margin:0"><h2>${S.viewAs ? 'Gifts for you' : 'Your gifts'}</h2></div><div class="objects">${gs.map(g => { const t = tmpl(g.template); const p = person(g.to); return `<button class="obj" data-act="open-gift" data-id="${g.id}" style="border-top:4px solid ${esc(t.accent)}">
      <div class="ph" ${g.photos?.[0] ? `data-media="${esc(g.photos[0])}" data-alt="${esc(g.title)}"` : ''}>${g.photos?.[0] ? '' : `<div class="monogram"><span>${esc(g.title[0])}</span></div>`}<span class="museum-tag">${esc(t.occasion)}</span></div>
      <div class="body"><h3>${esc(g.title)}</h3><p class="muted" style="font-size:.88rem">For ${esc(p?.name || 'someone')} · from ${esc(g.from)}${g.date ? ' · ' + esc(fmtDate(g.date)) : ''}</p>
      <div class="to">${icon('gift')} ${[g.milestones?.length ? g.milestones.length + ' milestones' : '', g.messages?.length ? g.messages.length + ' messages' : '', surprises(g) ? surprises(g) + (surprises(g) === 1 ? ' surprise' : ' surprises') : ''].filter(Boolean).join(' · ') || 'Open it'}</div></div></button>`; }).join('')}</div>` : `<div class="empty">${S.viewAs ? 'No gifts for you yet.' : 'No gifts yet. Pick a template below.'}</div>`}
    ${S.viewAs ? '' : flagshipSection()}
    ${S.viewAs ? '' : `<section><div class="sec-head"><h2>More occasions</h2><span class="muted" style="font-size:.85rem">${GIFT_TEMPLATES.filter(t => !t.flagship).length} templates</span></div>
      <div class="templates">${GIFT_TEMPLATES.filter(t => !t.flagship).map(t => `<button class="tmpl" data-act="new-gift" data-tmpl="${t.id}" style="--g:${esc(t.accent)}"><span class="eyebrow">${esc(t.occasion)}</span><b>${esc(t.name)}</b><small>${esc(t.storyHint)}</small></button>`).join('')}</div></section>`}`;
  };

  function repeater(id, rows, rowHtml, addLabel) {
    return `<div class="rep" id="${id}"><div class="rep-rows">${rows.map(rowHtml).join('')}</div><button type="button" class="btn sm" data-rep-add="${id}">${icon('plus')} ${addLabel}</button></div>`;
  }
  const delBtn = `<button type="button" class="btn sm ghost" data-rep-del aria-label="Remove">${icon('x')}</button>`;
  const msRow = m => `<div class="rep-row"><div class="rep-fields ms"><input class="input" type="date" data-k="date" value="${esc(m.date || '')}" aria-label="Date"><input class="input" data-k="title" value="${esc(m.title || '')}" placeholder="What happened" aria-label="Milestone"><input class="input" data-k="text" value="${esc(m.text || '')}" placeholder="A line about it" aria-label="Note"></div>${delBtn}</div>`;
  const msgRow = m => `<div class="rep-row"><div class="rep-fields msg"><input class="input" data-k="from" value="${esc(m.from || '')}" placeholder="From" aria-label="From"><input class="input" data-k="text" value="${esc(m.text || '')}" placeholder="Their message" aria-label="Message"></div>${delBtn}</div>`;
  const momRow = m => `<div class="rep-row"><div class="rep-fields mom"><input class="input" data-k="title" value="${esc(m.title || '')}" placeholder="Title" aria-label="Moment title"><input class="input" data-k="text" value="${esc(m.text || '')}" placeholder="The moment, or the surprise" aria-label="Moment"><label class="check" style="align-items:center;font-size:.82rem;white-space:nowrap"><input type="checkbox" data-k="surprise" ${m.surprise ? 'checked' : ''}> Hide as a surprise</label></div>${delBtn}</div>`;
  function mountRepeater(root, id, rowHtml) {
    const box = $('#' + id, root);
    box.addEventListener('click', e => {
      if (e.target.closest('[data-rep-add]')) { $('.rep-rows', box).insertAdjacentHTML('beforeend', rowHtml({})); $('.rep-rows .rep-row:last-child input', box)?.focus(); }
      const d = e.target.closest('[data-rep-del]'); if (d) d.closest('.rep-row').remove();
    });
    return () => $$('.rep-row', box).map(r => Object.fromEntries($$('[data-k]', r).map(i => [i.dataset.k, i.type === 'checkbox' ? i.checked : i.value.trim()]))).filter(o => o.title || o.text);
  }

  function giftComposer(existing, templateId) {
    const t0 = tmpl(existing ? existing.template : templateId);
    const firstTo = S.people.find(p => !p.passed);
    const g = existing ? JSON.parse(JSON.stringify(existing)) : { id: Store.uid('gift'), template: t0.id, start: t0.startFromBirth ? (firstTo?.born || '') : '', chapters: {}, title: fillT(t0.title, firstTo), to: firstTo?.id || '', from: firstName(S.profile?.name), date: '', greeting: fillT(t0.greeting, firstTo), story: '', milestones: [{}, {}], memoryIds: [], photos: [], messages: [{}], moments: [{}, { surprise: true }], createdAt: Date.now() };
    const m = modal({
      title: existing ? 'Edit gift' : `New gift: ${t0.name}`, wide: true,
      body: `
      <section class="step" data-title="Who it is for">
        <div class="gift-strip" style="--g:${esc(t0.accent)}"><span class="eyebrow">${esc(t0.occasion)}</span><b>${esc(t0.name)}</b></div>
        <div class="grid3"><label class="field"><span>For</span><select id="g-to">${S.people.filter(p => !p.passed || p.id === g.to).map(p => `<option value="${p.id}" ${g.to === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select><small>Not listed? Add them on the Family page.</small></label>
        <label class="field"><span>From</span><input id="g-from" value="${esc(g.from)}"></label>
        <label class="field"><span>Date of the occasion</span><input id="g-date" type="date" value="${esc(g.date)}"></label></div>
        ${t0.startLabel ? `<label class="field" style="max-width:320px"><span>${esc(t0.startLabel)}</span><input id="g-start" type="date" value="${esc(g.start || '')}"><small>Each chapter is dated from this. Future chapters stay locked until their day.</small></label>` : ''}
        <label class="field"><span>Title</span><input id="g-title" value="${esc(g.title)}"></label>
        <label class="field"><span>First words they will see</span><input id="g-greet" value="${esc(g.greeting)}"></label>
      </section>
      ${t0.chapters ? `<section class="step" data-title="${esc(t0.journey)}">
        <p class="muted">Add photos and a few words to each chapter. Skip any you do not have yet; you can come back later.</p>
        <div class="chapters-edit">${t0.chapters.map((ch, i) => chapterCard(g, ch, i)).join('')}</div>
      </section>` : ''}
      <section class="step" data-title="Your story">
        <label class="field"><span>The story behind this gift</span><textarea id="g-story" class="story" placeholder="${esc(t0.storyHint)}">${esc(g.story)}</textarea></label>
        <div class="field"><span>Important dates</span>${repeater('g-ms', g.milestones || [], msRow, 'Add a date')}
          ${S.events.length ? `<details class="pick"><summary>Add memories from your story</summary><div class="chips" style="margin-top:10px;max-height:180px;overflow:auto">${sortEvents(S.events).map(e => `<span class="chip" role="button" tabindex="0" data-mem="${e.id}" aria-pressed="${g.memoryIds.includes(e.id)}">${esc(e.date.slice(0, 4))} · ${esc(e.title)}</span>`).join('')}</div></details>` : ''}</div>
      </section>
      <section class="step" data-title="Photos">${photoField('Photos and videos for the gallery')}</section>
      <section class="step" data-title="Messages">
        <div class="field"><span>Messages from family and friends</span><small>Ask each person for one line and type it here.</small>${repeater('g-msg', g.messages || [], msgRow, 'Add a message')}</div>
      </section>
      <section class="step" data-title="Surprises">
        <div class="field"><span>Special moments and surprises</span><small>Tick “Hide as a surprise” and it stays hidden until they tap it.</small>${repeater('g-mom', g.moments || [], momRow, 'Add a moment')}</div>
        <div class="card flat" style="background:var(--sheet-2)"><b>Future letters are added for you</b><p class="muted" style="font-size:.86rem;margin-top:4px">Every future letter written to this person appears in the gift with a countdown to the day it opens.</p></div>
      </section>`,
      foot: `${existing ? `<button class="btn danger" data-del>${icon('trash')} Delete</button>` : ''}<span class="sp"></span><button class="btn" data-cancel>Cancel</button><button class="btn primary" data-save>${existing ? 'Save gift' : 'Create gift'}</button>`
    });
    mountPhotos(m, g.photos);
    const getMs = mountRepeater(m, 'g-ms', msRow), getMsg = mountRepeater(m, 'g-msg', msgRow), getMom = mountRepeater(m, 'g-mom', momRow);
    const getCh = mountChapters(m, g, t0);
    makeSteps(m, { alwaysFinal: !!existing, validate: i => { if (i === 0 && !$('#g-title', m).value.trim()) { toast('Give the gift a title.'); return false; } } });
    $$('[data-mem]', m).forEach(c => { const tg = () => c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); c.onclick = tg; c.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tg(); } }; });
    const toSel = $('#g-to', m);
    if (toSel && !existing) toSel.onchange = () => { const p = person(toSel.value); $('#g-title', m).value = fillT(t0.title, p); $('#g-greet', m).value = fillT(t0.greeting, p); if (t0.startFromBirth && $('#g-start', m) && p?.born) { $('#g-start', m).value = p.born; $('#g-start', m).dispatchEvent(new Event('input')); } };
    $('[data-cancel]', m).onclick = m.close;
    const del = $('[data-del]', m);
    if (del) del.onclick = () => { m.close(); confirmBox('This gift will be deleted. The memories and letters in it stay.', 'Delete gift', async () => { await Store.del('gifts', g.id); await load(); render(); }); };
    $('[data-save]', m).onclick = async () => {
      const title = $('#g-title', m).value.trim();
      if (!title) { toast('Give the gift a title.'); return; }
      Object.assign(g, {
        to: toSel.value, from: $('#g-from', m).value.trim(), date: $('#g-date', m).value, title, greeting: $('#g-greet', m).value.trim(), story: $('#g-story', m).value.trim(),
        milestones: getMs(), messages: getMsg().filter(x => x.text), moments: getMom(), chapters: getCh(), start: $('#g-start', m)?.value || '', memoryIds: $$('[data-mem][aria-pressed=true]', m).map(c => c.dataset.mem), updatedAt: Date.now()
      });
      await Store.put('gifts', g); await load(); m.close(); toast(existing ? 'Gift saved' : 'Gift created. Open it to see what they will see.'); go('gifts');
    };
  }

  const GIFT_SECTIONS = [['welcome', 'Welcome'], ['story', 'Our story'], ['milestones', 'Milestones'], ['gallery', 'Gallery'], ['messages', 'Messages'], ['future', 'Future chapters'], ['moments', 'Special moments']];
  async function openGift(id) {
    const g = S.gifts.find(x => x.id === id); if (!g) return;
    const t = tmpl(g.template), p = person(g.to);
    const SECS = giftSections(g);
    const stage = document.createElement('div');
    stage.className = 'gift-stage';
    stage.style.setProperty('--g', t.accent);
    stage.setAttribute('role', 'dialog'); stage.setAttribute('aria-modal', 'true'); stage.setAttribute('aria-label', g.title);
    stage.innerHTML = `<div class="gift-top"><span class="eyebrow">${esc(t.occasion)} · for ${esc(p?.name || '')}</span><span class="sp"></span>${S.viewAs ? '' : `<button class="btn sm" data-gedit>${icon('edit')} Edit</button>`}<button class="btn sm ghost" data-gclose aria-label="Close">${icon('x')}</button></div>
      <div class="gift-intro"><button class="giftbox" aria-label="Open the gift"><span class="box"></span><span class="lid"></span><span class="ribbon-v"></span><span class="bow"><i></i><i></i></span></button><h2>${esc(g.title)}</h2><p class="muted">A gift from ${esc(g.from)}. Tap the box to open it.</p></div>
      <div class="gift-body" hidden><nav class="gift-nav" aria-label="Gift sections">${SECS.map(([k, l], i) => `<button data-sec="${k}"><span class="mono">${i + 1}</span>${l}</button>`).join('')}</nav><div class="gift-main"><div class="gift-sec" id="gift-sec"></div><div class="gift-pager"><button class="btn" data-gprev>${icon('back')} Previous</button><span class="sp"></span><button class="btn primary" data-gnext>Next</button></div></div></div>`;
    document.body.appendChild(stage);
    document.body.style.overflow = 'hidden';
    const close = () => { stage.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape' && !document.querySelector('.overlay')) close(); };
    document.addEventListener('keydown', onKey);
    $('[data-gclose]', stage).onclick = close;
    const ed = $('[data-gedit]', stage); if (ed) ed.onclick = () => { close(); giftComposer(g); };
    let cur = 0;
    const show = async i => {
      cur = Math.max(0, Math.min(SECS.length - 1, i));
      $$('.gift-nav button', stage).forEach((b, j) => b.setAttribute('aria-current', j === cur ? 'step' : 'false'));
      const sec = $('#gift-sec', stage);
      sec.innerHTML = await giftSection(g, SECS[cur][0], p);
      sec.classList.remove('in'); void sec.offsetWidth; sec.classList.add('in');
      await hydrateMedia(sec);
      animateIn(sec);
      $('[data-gprev]', stage).disabled = cur === 0;
      $('[data-gnext]', stage).innerHTML = cur === SECS.length - 1 ? 'Close the gift' : `Next: ${SECS[cur + 1][1]} ${icon('next')}`;
      $('.gift-main', stage).scrollTop = 0;
      $$('.pol', sec).forEach(b => b.onclick = () => openChapter(g, b.dataset.ch));
      $$('.flip', sec).forEach(f => f.onclick = () => { f.classList.add('revealed'); f.setAttribute('aria-label', 'Surprise revealed'); });
    };
    $$('.gift-nav button', stage).forEach((b, j) => b.onclick = () => show(j));
    $('[data-gprev]', stage).onclick = () => show(cur - 1);
    $('[data-gnext]', stage).onclick = () => cur === SECS.length - 1 ? close() : show(cur + 1);
    const box = $('.giftbox', stage);
    box.onclick = () => {
      box.classList.add('opening'); confetti(box);
      setTimeout(() => { $('.gift-intro', stage).hidden = true; $('.gift-body', stage).hidden = false; show(0); }, 700);
    };
    box.focus();
  }

  async function giftSection(g, key, p) {
    const fn = firstName(p?.name);
    const none = txt => `<p class="muted" style="margin-top:12px">${txt}</p>`;
    if (key === 'welcome') return `<div class="g-welcome">${g.photos?.[0] ? `<div class="g-cover" data-media="${esc(g.photos[0])}" data-alt="${esc(g.title)}"></div>` : ''}<span class="eyebrow">${g.date ? esc(fmtDate(g.date)) : ''}</span><h1 class="g-name">${esc(g.title)}</h1><p class="g-greet">${esc(g.greeting)}</p><p class="muted">With love, ${esc(g.from)}</p></div>`;
    if (key === 'story') {
      const mems = (g.memoryIds || []).map(id => S.events.find(e => e.id === id)).filter(Boolean);
      return `<span class="eyebrow">Our story</span><h2>The story behind this gift</h2><p class="detail-story" style="margin-top:14px">${esc(g.story || 'No story written yet.')}</p>${mems.length ? `<h3 style="margin:28px 0 6px">The memories behind it, in ${esc(firstName(S.profile?.name))}’s own words</h3><div class="mini-list">${mems.map(e => `<button class="mini-item" data-act="view-memory" data-id="${e.id}"><span class="th" ${e.media?.[0] ? `data-media="${esc(e.media[0])}"` : ''}></span><span><b>${esc(e.title)}</b><small>${esc(fmtDate(e.date, e.precision))}</small></span>${icon('next')}</button>`).join('')}</div>` : ''}`;
    }
    if (key === 'milestones') {
      const items = [...(g.milestones || []).map(m => ({ ...m, kind: 'm' })), ...(g.memoryIds || []).map(id => S.events.find(e => e.id === id)).filter(Boolean).filter(e => !(g.milestones || []).some(m => m.date === e.date)).map(e => ({ date: e.date, title: e.title, text: '', id: e.id, kind: 'e' }))]
        .filter(x => x.date || x.title).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      return `<span class="eyebrow">Milestones</span><h2>The important days</h2>${items.length ? `<ol class="g-ms">${items.map(x => `<li><span class="mono">${esc(x.date ? fmtDate(x.date) : '')}</span><b>${esc(x.title)}</b>${x.text ? `<p class="muted">${esc(x.text)}</p>` : ''}${x.kind === 'e' ? `<button class="btn sm ghost" style="padding-left:0;align-self:flex-start" data-act="view-memory" data-id="${x.id}">Read the full memory →</button>` : ''}</li>`).join('')}</ol>` : none('No milestones yet.')}`;
    }
    if (key === 'journey') return journeySection(g);
    if (key === 'gallery') return `<span class="eyebrow">Gallery</span><h2>Photos and videos</h2>${g.photos?.length ? `<div class="gallery g-gallery" style="margin-top:16px">${g.photos.map(r => `<div class="g" data-media="${esc(r)}"></div>`).join('')}</div>` : none('No photos yet.')}`;
    if (key === 'messages') return `<span class="eyebrow">Letters and messages</span><h2>From the people who love you</h2>${g.messages?.length ? `<div class="notes">${g.messages.map(x => `<figure class="note"><blockquote>${esc(x.text)}</blockquote><figcaption>— ${esc(x.from || 'Someone who loves you')}</figcaption></figure>`).join('')}</div>` : none('No messages yet.')}`;
    if (key === 'future') {
      const ls = S.letters.filter(l => (l.to === g.to || l.to === 'all') && l.status !== 'draft').sort((a, b) => (unlockDate(a) || '9999').localeCompare(unlockDate(b) || '9999'));
      return `<span class="eyebrow">Future chapters</span><h2>Still to come, ${esc(fn)}</h2><p class="muted" style="margin-top:6px">These letters were written for you and sealed. Each one opens on its day.</p>${ls.length ? `<div class="g-future">${ls.map(l => { const open = isUnlocked(l); const d = unlockDate(l); const u = d && !open ? untilParts(d) : null; return `<button class="g-letter ${open ? 'open' : ''}" data-act="open-letter" data-id="${l.id}"><span class="g-lseal">${open ? icon('key') : icon('lock')}</span><span style="min-width:0"><b>${esc(l.title)}</b><small>${esc(unlockText(l))}</small></span><span class="mono g-lcount">${open ? (l.openedAt ? 'Opened' : 'Open now') : u ? `${u.y}y ${u.d}d` : 'Sealed'}</span></button>`; }).join('')}</div>` : none('No sealed letters for them yet. Write some on the Future letters page and they appear here.')}`;
    }
    if (key === 'moments') return `<span class="eyebrow">Special moments</span><h2>A few more things</h2>${g.moments?.length ? `<div class="moments">${g.moments.map(x => x.surprise ? `<button class="moment flip" aria-label="Reveal a surprise"><span class="face front">${icon('gift')}<b>A surprise</b><small>Tap to reveal</small></span><span class="face back"><b>${esc(x.title)}</b><span>${esc(x.text)}</span></span></button>` : `<div class="moment"><b>${esc(x.title)}</b><span>${esc(x.text)}</span></div>`).join('')}</div>` : none('No moments yet.')}`;
    return '';
  }

  /* ---------------- life at a glance: weeks grid and numbers ---------------- */
  function weeksGrid(ev) {
    const born = S.profile?.born; if (!born) return '';
    const nowAge = Math.max(0, ageAt(born, todayISO()));
    const years = Math.max(80, Math.ceil((nowAge + 6) / 10) * 10);
    const b = new Date(born + 'T12:00:00');
    const cellOf = d => { const a = ageAt(born, d); if (a == null || a < 0) return null; const start = new Date(addYears(born, a) + 'T12:00:00'); return { a, w: Math.min(51, Math.floor((new Date(d + 'T12:00:00') - start) / (7 * 864e5))) }; };
    const map = new Map();
    ev.forEach(e => { const c = cellOf(e.date); if (!c) return; const k = c.a * 52 + c.w; const cur = map.get(k); if (!cur || Math.abs(e.mood || 0) > Math.abs(cur.mood || 0)) map.set(k, e); });
    const nowCell = cellOf(todayISO());
    const nowK = nowCell ? nowCell.a * 52 + nowCell.w : 0;
    let rows = '';
    for (let a = 0; a < years; a++) {
      let cells = '';
      for (let w = 0; w < 52; w++) {
        const k = a * 52 + w, e = map.get(k);
        if (e) cells += `<button class="wk m ${e.mood > 0 ? 'up' : e.mood < 0 ? 'down' : ''}" data-act="view-memory" data-id="${e.id}" title="${esc(fmtDate(e.date, e.precision) + ': ' + e.title)}" aria-label="${esc(e.title)}"></button>`;
        else cells += `<i class="wk ${k < nowK ? 'lived' : k === nowK ? 'now' : ''}"></i>`;
      }
      rows += `<div class="wk-row">${a % 10 === 0 ? `<span class="wk-age">${a}</span>` : '<span class="wk-age"></span>'}${cells}</div>`;
    }
    return `<div class="card"><div class="sec-head" style="flex-wrap:wrap"><div><span class="eyebrow">Life in weeks</span><h2 style="margin-top:4px">Every week of ${S.viewAs ? 'this' : 'your'} life, one square each</h2></div>
      <div class="legend"><span><i style="background:var(--gold)"></i>High point</span><span><i style="background:var(--slate)"></i>Hard time</span><span><i style="background:var(--ink-2)"></i>Memory</span><span><i style="background:var(--line)"></i>Lived</span></div></div>
      <p class="muted" style="font-size:.86rem;margin-bottom:12px">${(nowAge * 52).toLocaleString()} weeks lived, ${ev.length} of them remembered here. Each row is one year of age. Select a coloured square to read that memory.</p>
      <div class="wk-wrap"><div class="wk-grid">${rows}</div></div></div>`;
  }

  function lifeNumbers(ev) {
    const born = S.profile?.born;
    if (!ev.length || !born) return '';
    const by = Number(born.slice(0, 4)), now = new Date().getFullYear();
    const years = new Set(ev.map(e => Number(e.date.slice(0, 4))));
    const gaps = []; let start = null;
    for (let y = by + 5; y <= now; y++) {
      if (!years.has(y)) { if (start == null) start = y; }
      else { if (start != null && y - start >= 4) gaps.push([start, y - 1]); start = null; }
    }
    if (start != null && now - start >= 3) gaps.push([start, now]);
    gaps.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])); gaps.length = Math.min(gaps.length, 4); gaps.sort((x, y) => x[0] - y[0]);
    const decades = {}; ev.forEach(e => { const d = Math.floor(Number(e.date.slice(0, 4)) / 10) * 10; decades[d] = (decades[d] || 0) + 1; });
    const maxD = Math.max(...Object.values(decades));
    const pc = {}; ev.forEach(e => (e.people || []).forEach(id => pc[id] = (pc[id] || 0) + 1));
    const topPeople = Object.entries(pc).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ p: person(id), n })).filter(x => x.p);
    const towns = new Set(ev.map(e => townOf(e.place)).filter(Boolean));
    const cc = {}; ev.forEach(e => cc[e.category] = (cc[e.category] || 0) + 1);
    const topCats = Object.entries(cc).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const ups = ev.filter(e => e.mood > 0).length, downs = ev.filter(e => e.mood < 0).length;
    return `<section class="card"><div class="sec-head"><div><span class="eyebrow">Life in numbers</span><h2 style="margin-top:4px">At a glance</h2></div></div>
      <div class="stats" style="margin-bottom:18px"><div class="stat"><b>${now - by}</b><span>years of life</span></div><div class="stat"><b>${years.size}</b><span>years with a story</span></div><div class="stat"><b>${towns.size}</b><span>towns and cities</span></div><div class="stat"><b>${ups}:${downs}</b><span>high points to hard times</span></div></div>
      <div class="numbers">
        <div><h3>Stories by decade</h3><div class="chapters" style="margin-top:10px">${Object.keys(decades).sort().map(d => `<div class="chapter-row"><span>${d}s</span><span class="bar"><i style="width:${decades[d] / maxD * 100}%"></i></span><span class="mono muted" style="text-align:right">${decades[d]}</span></div>`).join('')}</div></div>
        <div><h3>Most often in the story</h3><div class="mini-people">${topPeople.map(x => `<span class="tag">${avatar(x.p, 'xs')} ${esc(firstName(x.p.name))} <b class="mono">${x.n}</b></span>`).join('') || '<span class="muted">Tag people in memories to see this.</span>'}</div>
          <h3 style="margin-top:18px">Most common kinds</h3><div class="mini-people">${topCats.map(([c, n]) => `<span class="tag">${esc(catName(c))} <b class="mono">${n}</b></span>`).join('')}</div></div>
      </div>
      ${gaps.length && !S.viewAs ? `<div class="gaps"><h3>Years nobody knows about yet</h3><p class="muted" style="font-size:.86rem;margin:4px 0 10px">The longest stretches with no stories. Your family will wonder what happened in them.</p><div class="chips">${gaps.map(([a, z]) => `<button class="btn sm" data-act="fill-gap" data-year="${Math.round((a + z) / 2)}">${icon('plus')} ${a}–${z} · age ${a - by}–${z - by}</button>`).join('')}</div></div>` : ''}
    </section>`;
  }

  /* ---------------- places ---------------- */
  function townOf(place) {
    if (!place) return '';
    const parts = String(place).split(',').map(s => s.trim()).filter(Boolean);
    return parts[parts.length - 1] || '';
  }
  VIEWS.places = async () => {
    const ev = sortEvents(visibleEvents()).filter(e => e.place);
    const stops = [];
    ev.forEach(e => {
      const t = townOf(e.place), last = stops[stops.length - 1];
      if (last && last.town === t) { last.list.push(e); last.to = e.date; }
      else stops.push({ town: t, from: e.date, to: e.date, list: [e] });
    });
    const towns = new Set(stops.map(s => s.town));
    const noPlace = visibleEvents().length - ev.length;
    return `
    <header class="page-head"><div><span class="eyebrow">${towns.size} towns and cities · ${stops.length} stops</span><h1>Places</h1><p class="lede">Where the life happened, in the order it happened. Every memory with a place joins the journey. Write the town last, like “Marine Drive, Kochi”, and it is grouped automatically.</p></div></header>
    ${stops.length ? `<ol class="route">${stops.map((s, i) => {
      const y0 = s.from.slice(0, 4), y1 = s.to.slice(0, 4);
      return `<li class="stop"><div class="stop-dot">${i + 1}</div><div class="stop-body"><div class="stop-head"><h2>${esc(s.town)}</h2><span class="mono muted">${y0 === y1 ? y0 : y0 + '–' + y1} · age ${ageAt(S.profile?.born, s.from)}${y0 === y1 ? '' : '–' + ageAt(S.profile?.born, s.to)}</span></div>
        <div class="stop-list">${s.list.map(e => `<button class="mini-item" data-act="view-memory" data-id="${e.id}"><span class="th" ${e.media?.[0] ? `data-media="${esc(e.media[0])}"` : ''}>${e.media?.[0] ? '' : `<span class="monogram">${icon('pin')}</span>`}</span><span><b>${esc(e.title)}</b><small>${esc(e.place)} · ${esc(fmtDate(e.date, e.precision))}</small></span>${moodTag(e.mood)}</button>`).join('')}</div></div></li>`;
    }).join('')}</ol>` : '<div class="empty">Add a place to your memories and the journey of your life appears here.</div>'}
    ${noPlace && !S.viewAs ? `<p class="muted" style="font-size:.86rem">${noPlace} ${noPlace === 1 ? 'memory has' : 'memories have'} no place yet.</p>` : ''}`;
  };

  /* ---------------- life reel ---------------- */
  async function playReel() {
    const ev = sortEvents(visibleEvents());
    if (!ev.length) { toast('Add a few memories first.'); return; }
    const music = S.settings.reelMusic || null;
    const el = document.createElement('div');
    el.className = 'reel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Life reel');
    el.innerHTML = `<div class="reel-slide" id="reel-slide"></div>
      <div class="reel-bar"><div class="reel-progress"><i id="reel-prog"></i></div><div class="reel-controls">
      <button class="btn sm" data-r="prev" aria-label="Previous">${icon('back')}</button><button class="btn sm" data-r="play" aria-label="Pause">${icon('stop')}</button><button class="btn sm" data-r="next" aria-label="Next">${icon('next')}</button>
      <span class="sp"></span>${S.viewAs ? '' : `<label class="btn sm">${icon('upload')} ${music ? 'Change music' : 'Add music'}<input type="file" accept="audio/*" hidden></label>`}<button class="btn sm" data-r="close" aria-label="Close">${icon('x')}</button></div></div>`;
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    let i = 0, playing = true, timer = null, audio = null;
    const DUR = 6500;
    if (music) { audio = new Audio(await Store.mediaUrl(music)); audio.loop = true; audio.volume = 0.6; audio.play().catch(() => {}); }
    const slide = $('#reel-slide', el), prog = $('#reel-prog', el);
    const show = async () => {
      const e = ev[i];
      const info = e.media?.[0] ? await Store.mediaInfo(e.media[0]) : null;
      const a = ageAt(S.profile?.born, e.date);
      slide.innerHTML = `<div class="reel-frame ${info ? '' : 'text'}">${info ? (info.kind === 'video' ? `<video src="${esc(info.url)}" autoplay muted playsinline></video>` : `<img src="${esc(info.url)}" alt="">`) : `<div class="reel-quote">“${esc((e.story || e.title).split(/(?<=[.!?])\s/)[0])}”</div>`}</div>
        <div class="reel-cap"><span class="mono">${esc(e.date.slice(0, 4))}${a != null ? ' · age ' + a : ''}${e.place ? ' · ' + esc(townOf(e.place)) : ''}</span><h2>${esc(e.title)}</h2>${e.lesson ? `<p>${esc(e.lesson)}</p>` : ''}</div>`;
      prog.style.width = ((i + 1) / ev.length * 100) + '%';
    };
    const tick = () => { clearTimeout(timer); if (playing) timer = setTimeout(() => { if (i < ev.length - 1) { i++; show(); tick(); } else end(); }, DUR); };
    const end = () => { playing = false; slide.innerHTML = `<div class="reel-end"><span class="eyebrow">${esc(ev[0].date.slice(0, 4))} – ${new Date().getFullYear()}</span><h2>${esc(S.profile?.name)}</h2><p>${esc(S.profile?.motto || '')}</p></div>`; };
    const close = () => { clearTimeout(timer); audio && audio.pause(); el.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); };
    const go2 = d => { i = Math.max(0, Math.min(ev.length - 1, i + d)); show(); tick(); };
    const toggle = () => { playing = !playing; $('[data-r=play]', el).innerHTML = playing ? icon('stop') : icon('next'); $('[data-r=play]', el).setAttribute('aria-label', playing ? 'Pause' : 'Play'); playing ? (audio && audio.play().catch(() => {}), tick()) : (audio && audio.pause(), clearTimeout(timer)); };
    const key = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go2(1); if (e.key === 'ArrowLeft') go2(-1); if (e.key === ' ') { e.preventDefault(); toggle(); } };
    document.addEventListener('keydown', key);
    $('[data-r=prev]', el).onclick = () => go2(-1);
    $('[data-r=next]', el).onclick = () => go2(1);
    $('[data-r=play]', el).onclick = toggle;
    $('[data-r=close]', el).onclick = close;
    const mf = $('input[type=file]', el);
    if (mf) mf.onchange = async () => {
      if (!mf.files[0]) return;
      const ref = await Store.putBlob(mf.files[0]);
      S.settings.reelMusic = ref; await Store.put('meta', Object.assign({ id: 'settings' }, S.settings));
      audio && audio.pause(); audio = new Audio(await Store.mediaUrl(ref)); audio.loop = true; audio.volume = 0.6; audio.play().catch(() => {});
      toast('Music added to your reel');
    };
    show(); tick();
  }

  /* ---------------- passcode lock ---------------- */
  async function hashPin(pin, salt) {
    const data = new TextEncoder().encode(salt + ':' + pin);
    if (window.crypto?.subtle) return [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map(b => b.toString(16).padStart(2, '0')).join('');
    let h = 0; for (const c of data) h = (h * 31 + c) | 0; return String(h);
  }
  function lockScreen(lock) {
    return new Promise(resolve => {
      const el = document.createElement('div');
      el.className = 'lockscreen';
      el.innerHTML = `<form class="lock-box"><div style="display:flex;justify-content:center">${LOGO}</div><h2>Heirloom is locked</h2><p class="muted">Enter your passcode to open Heirloom.</p>
        <input id="lock-pin" class="input" type="password" inputmode="numeric" autocomplete="current-password" aria-label="Passcode" maxlength="8"><p class="lock-err" role="alert"></p>
        <button class="btn primary" type="submit">Unlock</button><details><summary>Forgot your passcode?</summary><p class="muted" style="font-size:.84rem;margin-top:6px">The passcode is stored only on this device, so nobody can reset it for you. You can clear this site’s data in your browser settings and restore from your last exported archive.</p></details></form>`;
      document.body.appendChild(el);
      const inp = $('#lock-pin', el); inp.focus();
      $('form', el).onsubmit = async ev => {
        ev.preventDefault();
        if (await hashPin(inp.value, lock.salt) === lock.hash) { try { sessionStorage.setItem('heirloom-unlocked', '1'); } catch (e) {} el.remove(); resolve(); }
        else { $('.lock-err', el).textContent = 'That passcode is not right. Try again.'; $('.lock-box', el).classList.remove('shake'); void el.offsetWidth; $('.lock-box', el).classList.add('shake'); inp.value = ''; inp.focus(); }
      };
    });
  }
  function lockComposer(current) {
    const m = modal({
      title: current ? 'Change or remove passcode' : 'Set a passcode',
      body: `<p class="muted">Ask for a passcode whenever Heirloom is opened on this device. Useful on a shared family computer, so sealed letters and private memories stay private.</p>
        <div class="grid2"><label class="field"><span>New passcode (4 to 8 digits)</span><input id="pin1" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label><label class="field"><span>Type it again</span><input id="pin2" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label></div>
        <p class="muted" style="font-size:.84rem">If you forget it, nobody can reset it. Export your archive first.</p>`,
      foot: `${current ? `<button class="btn danger" data-off>Remove passcode</button>` : ''}<span class="sp"></span><button class="btn" data-cancel>Cancel</button><button class="btn primary" data-save>Save passcode</button>`
    });
    $('[data-cancel]', m).onclick = m.close;
    const off = $('[data-off]', m);
    if (off) off.onclick = async () => { await Store.del('meta', 'lock'); m.close(); toast('Passcode removed'); render(); };
    $('[data-save]', m).onclick = async () => {
      const a = $('#pin1', m).value, b = $('#pin2', m).value;
      if (!/^\d{4,8}$/.test(a)) { toast('Use 4 to 8 digits.'); return; }
      if (a !== b) { toast('The two passcodes do not match.'); return; }
      const salt = Store.uid('s');
      await Store.put('meta', { id: 'lock', salt, hash: await hashPin(a, salt) });
      try { sessionStorage.setItem('heirloom-unlocked', '1'); } catch (e) {}
      m.close(); toast('Passcode set. Heirloom asks for it next time it opens.'); render();
    };
  }

  /* ---------------- step-by-step forms ---------------- */
  function makeSteps(m, opts = {}) {
    const steps = $$('.step', m);
    if (steps.length < 2) return;
    const head = document.createElement('ol');
    head.className = 'steps-head';
    head.innerHTML = steps.map((s, i) => `<li><button type="button" data-goto="${i}"><span class="n">${i + 1}</span><em>${esc(s.dataset.title)}</em></button></li>`).join('');
    $('.modal-body', m).prepend(head);
    const foot = $('.modal-foot', m);
    const finals = $$(opts.finals || '[data-save]', foot);
    const back = document.createElement('button'); back.type = 'button'; back.className = 'btn'; back.innerHTML = icon('back') + ' Back';
    const next = document.createElement('button'); next.type = 'button'; next.className = 'btn primary'; next.innerHTML = 'Next ' + icon('next');
    foot.insertBefore(back, finals[0]); foot.appendChild(next);
    const cancel = $('[data-cancel]', foot);
    let cur = 0, reached = opts.alwaysFinal ? steps.length - 1 : 0;
    const show = i => {
      cur = i; reached = Math.max(reached, i);
      steps.forEach((s, j) => { s.hidden = j !== i; });
      $$('li', head).forEach((li, j) => { li.className = j === i ? 'cur' : j <= reached ? 'done' : ''; });
      const last = i === steps.length - 1;
      back.hidden = i === 0;
      if (cancel) cancel.hidden = i !== 0;
      next.hidden = last;
      finals.forEach(f => { f.hidden = !last && !opts.alwaysFinal; });
      $('.modal', m).scrollTop = 0;
      const f = steps[i].querySelector('input:not([type=hidden]):not([type=file]):not([hidden]), textarea, select');
      if (f && window.innerWidth > 700) setTimeout(() => f.focus(), 20);
    };
    next.onclick = () => { if (opts.validate && opts.validate(cur) === false) return; show(cur + 1); };
    back.onclick = () => show(cur - 1);
    head.addEventListener('click', e => {
      const b = e.target.closest('[data-goto]'); if (!b) return;
      const j = Number(b.dataset.goto);
      if (j <= reached || opts.alwaysFinal) { if (j > cur && opts.validate && opts.validate(cur) === false) return; show(j); }
    });
    show(0);
  }

  /* ---------------- the one + button ---------------- */
  const ADD_CHOICES = [
    { act: 'new-memory', icon: 'timeline', title: 'Tell a memory', text: 'A moment from your life. Write it, or just say it out loud.' },
    { act: 'new-heirloom', icon: 'object', title: 'Add a treasure', text: 'An object with a story, like Dad’s watch or Amma’s saree.' },
    { act: 'new-letter', icon: 'letter', title: 'Write a future letter', text: 'It stays locked until a birthday or a special day.' },
    { act: 'new-gift', icon: 'gift', title: 'Make a gift', text: 'For a birthday, wedding or anniversary. It opens like a present.' }
  ];
  const choiceTiles = () => ADD_CHOICES.map(c => `<button class="choice-tile" data-act="${c.act}" data-close-sheet><span class="ct-icon">${icon(c.icon)}</span><span><b>${c.title}</b><small>${c.text}</small></span></button>`).join('');
  function addChooser() {
    const m = modal({
      title: 'What would you like to add?',
      body: `<div class="choice-grid">${choiceTiles()}</div>
        <div class="choice-more"><button class="btn sm" data-act="answer-random" data-close-sheet>${icon('prompt')} Answer a question instead</button><button class="btn sm" data-act="new-person" data-close-sheet>${icon('family')} Add a family member</button></div>`
    });
    m.addEventListener('click', e => { if (e.target.closest('[data-close-sheet]')) m.close(); });
  }
  function moreSheet() {
    const items = [
      ['family', 'family', 'Family', 'The people you are leaving this to'],
      ['life', 'graph', 'Life at a glance', 'Your ups and downs, life in weeks, and numbers'],
      ['places', 'pin', 'Places', 'Every town your life passed through'],
      ['heirlooms', 'object', 'Treasures', 'Objects with a story, and who gets them'],
      ['gifts', 'gift', 'Gifts', 'Gifts that open like a present'],
      ['prompts', 'prompt', 'Questions', 'Easy questions that help you remember'],
      ['book', 'book', 'Life book', 'Your story as a book to print'],
      ['vault', 'vault', 'Settings', 'Text size, passcode, backup and privacy']
    ];
    const m = modal({ title: 'Everything in Heirloom', body: `<div class="sheet-list">${items.map(([id, ic, t, d]) => `<a href="#${id}" class="sheet-item" data-close-sheet>${icon(ic)}<span><b>${t}</b><small>${d}</small></span>${icon('next')}</a>`).join('')}</div>` });
    m.addEventListener('click', e => { if (e.target.closest('[data-close-sheet]')) m.close(); });
  }

  /* ---------------- help for first-time visitors ---------------- */
  const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  function howItWorks() {
    if (S.viewAs || pref('heirloom-hide-how') === '1') return '';
    const steps = [
      ['timeline', 'Tell your stories', 'Write or say a memory. Add a photo if you have one.'],
      ['object', 'Keep your treasures', 'Photograph the things that matter and say who gets them.'],
      ['letter', 'Write letters for later', 'They stay locked until a birthday or a big day.'],
      ['family', 'Hand it down', 'Your family sees what you chose for each of them.']
    ];
    return `<section class="how"><div class="how-head"><h2>How Heirloom works</h2><button class="btn sm ghost" data-act="hide-how">Got it, hide this</button></div>
      <ol class="how-steps">${steps.map(([ic, t, d], i) => `<li><span class="how-n">${i + 1}</span>${icon(ic)}<b>${t}</b><small>${d}</small></li>`).join('')}</ol></section>`;
  }
  function gettingStarted() {
    if (S.viewAs || S.profile?.demo || pref('heirloom-hide-start') === '1') return '';
    const tasks = [
      ['Tell your first memory', S.events.length > 1, 'new-memory'],
      ['Add someone from your family', S.people.length > 0, 'new-person'],
      ['Add a treasure', S.heirlooms.length > 0, 'new-heirloom'],
      ['Write a future letter', S.letters.length > 0, 'new-letter']
    ];
    const done = tasks.filter(t => t[1]).length;
    if (done === tasks.length) return '';
    return `<section class="card start"><div class="sec-head"><div><span class="eyebrow">Getting started · ${done} of ${tasks.length} done</span><h2 style="margin-top:4px">Four small steps</h2></div><button class="btn sm ghost" data-act="hide-start">Hide</button></div>
      <div class="bar" style="margin-bottom:14px"><i style="width:${done / tasks.length * 100}%"></i></div>
      <div class="start-list">${tasks.map(([t, ok, act]) => `<button class="start-item ${ok ? 'ok' : ''}" ${ok ? 'disabled' : `data-act="${act}"`}><span class="tick">${ok ? '✓' : ''}</span><b>${t}</b>${ok ? '' : icon('next')}</button>`).join('')}</div></section>`;
  }
  function textSizeChips() {
    const cur = S.settings.textSize || 'standard';
    return [['standard', 'Standard'], ['large', 'Large'], ['xl', 'Extra large']].map(([v, t]) => `<span class="chip" role="button" tabindex="0" data-size-set="${v}" aria-pressed="${cur === v}">${t}</span>`).join('');
  }
  async function setTextSize(v) {
    S.settings.textSize = v;
    await Store.put('meta', Object.assign({ id: 'settings' }, S.settings));
    applyTheme();
  }

  /* ---------------- flagship chapters ---------------- */
  const chapterUnlock = (g, ch) => (ch.unit && g.start ? addYears(g.start, ch.n) : null);
  const chapterBadge = (ch, i) => ch.unit === 'age' ? `Age ${ch.n}` : ch.unit === 'year' ? (ch.n === 0 ? 'The day' : `Year ${ch.n}`) : String(i + 1);
  const trunc = (t, n) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
  const giftSections = g => {
    const t = tmpl(g.template);
    const has = t.chapters && Object.values(g.chapters || {}).some(d => d && (d.photos?.length || d.text));
    const list = GIFT_SECTIONS.slice();
    if (has) list.splice(2, 0, ['journey', t.journey]);
    return list;
  };

  function chapterCard(g, ch, i) {
    const d = (g.chapters || {})[ch.k] || {};
    return `<div class="ch-card" data-ch="${ch.k}">
      <div class="ch-top"><span class="ch-badge">${esc(chapterBadge(ch, i))}</span><div style="min-width:0"><b>${esc(ch.title)}</b><small>${esc(ch.hint)}</small></div></div>
      <span class="ch-when" data-when></span>
      <div class="gallery"></div><div class="drop ch-drop" role="button" tabindex="0">${icon('image')}<b>Add photos</b></div><input type="file" accept="image/*,video/*" multiple hidden>
      <textarea class="input ch-text" rows="2" placeholder="A few words about this chapter">${esc(d.text || '')}</textarea>
    </div>`;
  }
  function mountChapters(m, g, t) {
    if (!t.chapters) return () => {};
    g.chapters = g.chapters || {};
    $$('.ch-card', m).forEach(card => {
      const k = card.dataset.ch;
      g.chapters[k] = g.chapters[k] || { photos: [], text: '' };
      g.chapters[k].photos = g.chapters[k].photos || [];
      mountPhotos(card, g.chapters[k].photos);
    });
    const updWhen = () => {
      const start = $('#g-start', m)?.value;
      $$('.ch-card', m).forEach(card => {
        const ch = t.chapters.find(c => c.k === card.dataset.ch), el = $('[data-when]', card);
        const u = start && ch.unit ? addYears(start, ch.n) : null;
        const future = u && u > todayISO();
        el.innerHTML = u ? (future ? `${icon('lock')} Opens on ${esc(fmtDate(u))}` : esc(fmtDate(u))) : '';
        el.classList.toggle('future', !!future);
        $('.ch-text', card).placeholder = future ? 'A message they will read on this day' : 'A few words about this chapter';
      });
    };
    const st = $('#g-start', m); if (st) st.addEventListener('input', updWhen);
    updWhen();
    return () => {
      const out = {};
      $$('.ch-card', m).forEach(card => {
        const k = card.dataset.ch, text = $('.ch-text', card).value.trim(), photos = g.chapters[k].photos;
        if (text || photos.length) out[k] = { photos, text };
      });
      return out;
    };
  }

  function journeySection(g) {
    const t = tmpl(g.template);
    const items = t.chapters.map((ch, i) => ({ ch, i, d: (g.chapters || {})[ch.k] })).filter(x => x.d && (x.d.photos?.length || x.d.text));
    const lockedCount = items.filter(x => { const u = chapterUnlock(g, x.ch); return u && u > todayISO(); }).length;
    return `<span class="eyebrow">${esc(t.journey)}</span><h2>${t.id === 'life-journey' ? 'A photo for every age' : t.id === 'anniversary' ? 'Your marriage, year by year' : 'Chapter by chapter'}</h2>
      <p class="muted" style="margin-top:6px">${items.length} chapters${lockedCount ? `, ${lockedCount} still locked until their day` : ''}. Select one to open it.</p>
      <div class="journey"><div class="journey-track">${items.map(({ ch, i, d }) => {
        const u = chapterUnlock(g, ch), locked = !!(u && u > todayISO()), left = locked ? untilParts(u) : null;
        return `<button class="pol ${locked ? 'locked' : ''}" data-ch="${ch.k}"><span class="pol-photo" ${!locked && d.photos?.[0] ? `data-media="${esc(d.photos[0])}"` : ''}>${locked ? `<span class="pol-lock">${icon('lock')}<small>Opens ${esc(fmtDate(u))}</small></span>` : d.photos?.[0] ? '' : `<span class="pol-quote">“${esc(trunc(d.text, 80))}”</span>`}</span>
          <span class="pol-badge">${esc(chapterBadge(ch, i))}</span><b>${esc(ch.title)}</b><small class="mono">${locked ? `${left.y ? left.y + 'y ' : ''}${left.d}d to go` : u ? esc(fmtDate(u)) : ''}</small></button>`;
      }).join('')}</div></div>`;
  }
  async function openChapter(g, k) {
    const t = tmpl(g.template), i = t.chapters.findIndex(c => c.k === k), ch = t.chapters[i], d = (g.chapters || {})[k];
    if (!ch || !d) return;
    const u = chapterUnlock(g, ch);
    if (u && u > todayISO()) { toast(`This chapter is locked until ${fmtDate(u)}.`); return; }
    const m = modal({
      title: `${chapterBadge(ch, i)} · ${ch.title}`, wide: true,
      body: `${d.photos?.[0] ? `<div class="detail-hero" data-media="${esc(d.photos[0])}"></div>` : ''}
        ${u ? `<span class="eyebrow">${esc(fmtDate(u))}</span>` : ''}<h2>${esc(ch.title)}</h2>
        ${d.text ? `<p class="detail-story">${esc(d.text)}</p>` : ''}
        ${d.photos?.length > 1 ? `<div class="gallery">${d.photos.slice(1).map(r => `<div class="g" data-media="${esc(r)}"></div>`).join('')}</div>` : ''}`,
      foot: `<button class="btn primary" data-x>Close</button>`
    });
    await hydrateMedia(m);
    $('[data-x]', m).onclick = m.close;
  }

  function flagshipSection() {
    const flags = GIFT_TEMPLATES.filter(t => t.flagship).sort((a, b) => a.flagship - b.flagship);
    return `<section><div class="sec-head"><div><span class="eyebrow">Flagship templates</span><h2 style="margin-top:4px">Our most loved gifts</h2></div></div>
      <div class="flagships">${flags.map(t => {
        const ex = S.gifts.find(g => g.template === t.id);
        const chips = t.chapters.slice(0, t.chapters[0].unit ? 7 : 4).map((c, i) => `<span>${esc(c.unit ? chapterBadge(c, i) : c.title)}</span>`).join('');
        const more = t.chapters.length - (t.chapters[0].unit ? 7 : 4);
        return `<article class="flag" style="--g:${esc(t.accent)}"><div class="flag-cover" data-media="url:assets/img/${esc(t.cover)}.jpg" data-alt="${esc(t.name)}"><span class="flag-occ">${esc(t.occasion)}</span></div>
          <div class="flag-body"><h3>${esc(t.name)}</h3><p>${esc(t.blurb)}</p><div class="flag-ch">${chips}${more > 0 ? `<span>+${more} more</span>` : ''}</div>
          <div class="toolbar"><button class="btn primary" data-act="new-gift" data-tmpl="${t.id}">Use this template</button>${ex ? `<button class="btn" data-act="open-gift" data-id="${ex.id}">See an example</button>` : ''}</div></div></article>`;
      }).join('')}</div></section>`;
  }

  /* ---------------- family sharing: screens ---------------- */
  const ago = d => { if (!d) return 'not yet'; const s = Math.round((Date.now() - d) / 1000); return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : Math.round(s / 3600) + ' h ago'; };

  /* email + 6-digit code; resolves with the signed-in user, or null if closed */
  function signInModal(intro) {
    return new Promise(resolve => {
      let done = false;
      const m = modal({
        title: 'Sign in',
        body: `<p class="muted">${esc(intro || 'We will email you a 6-digit code. No password needed.')}</p>
          <div id="si-1" class="si"><label class="field"><span>Your email</span><input id="si-email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com"></label></div>
          <div id="si-2" class="si" hidden><p>We sent a code to <b id="si-to"></b>. Type it below, or tap the link in the email on this device.</p>
            <label class="field"><span>6-digit code</span><input id="si-code" class="input code-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••"></label>
            <button type="button" class="btn sm ghost" id="si-back">Use a different email</button></div>
          <p class="si-err" role="alert"></p>`,
        foot: `<button class="btn" data-cancel>Cancel</button><button class="btn primary" id="si-go">Send my code</button>`,
        onClose: () => { if (!done) resolve(null); }
      });
      const err = $('.si-err', m), go = $('#si-go', m);
      let step = 1;
      $('[data-cancel]', m).onclick = m.close;
      $('#si-back', m).onclick = () => { step = 1; $('#si-1', m).hidden = false; $('#si-2', m).hidden = true; go.textContent = 'Send my code'; };
      const submit = async () => {
        err.textContent = ''; go.disabled = true;
        try {
          if (step === 1) {
            const email = $('#si-email', m).value.trim();
            if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email address.');
            await Cloud.sendCode(email);
            $('#si-to', m).textContent = email; step = 2; $('#si-1', m).hidden = true; $('#si-2', m).hidden = false; go.textContent = 'Sign in'; $('#si-code', m).focus();
          } else {
            const code = $('#si-code', m).value.replace(/\D/g, '');
            if (code.length !== 6) throw new Error('The code has 6 digits.');
            const u = await Cloud.verifyCode($('#si-email', m).value, code);
            done = true; m.close(); resolve(u);
          }
        } catch (e) { err.textContent = e.message || 'That did not work. Try again.'; }
        go.disabled = false;
      };
      go.onclick = submit;
      m.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    });
  }

  /* someone opened an invite link */
  async function joinScreen(code) {
    const clean = () => { try { const u = new URL(location.href); u.searchParams.delete('invite'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {} };
    let info = null, problem = '';
    if (!Cloud.configured) problem = 'This copy of Heirloom is not connected to a family yet, so the invite cannot be opened here. Open the link exactly as it was sent to you.';
    else { try { info = await Cloud.inviteInfo(code); } catch (e) { problem = e.message; } if (!info && !problem) problem = 'This invite link has already been used or is no longer valid. Ask for a new one.'; }
    return new Promise(resolve => {
      const el = document.createElement('div');
      el.className = 'join';
      el.innerHTML = `<div class="join-box"><div class="join-logo">${LOGO}<b>Heirloom</b></div>
        ${info ? `<span class="eyebrow">You are invited</span><h1>${esc(info.inviter)} saved something for you</h1>
          <p class="muted">Join to see the stories, treasures and letters kept for <b>${esc(info.person_name)}</b> in ${esc(info.family_name)}.${info.role === 'keeper' ? ' You are also a keeper: you confirm big days so letters can open.' : ''}</p>
          <div class="join-steps"><span>${icon('mail')} Sign in with your email</span><span>${icon('lock')} Private to your family</span><span>${icon('letter')} Letters open on their day</span></div>
          <button class="btn primary big" id="join-go">${Cloud.user ? `Continue as ${esc(Cloud.user.email)}` : 'Join with my email'}</button>
          ${Cloud.user ? `<button class="btn ghost" id="join-other">Use a different email</button>` : ''}`
        : `<h1>This invite cannot be opened</h1><p class="muted">${esc(problem)}</p>`}
        <p class="join-err" role="alert"></p><button class="btn ghost sm" id="join-skip">Not now, just look around</button></div>`;
      document.body.appendChild(el);
      const finish = v => { el.remove(); clean(); resolve(v); };
      $('#join-skip', el).onclick = () => finish(false);
      const accept = async () => {
        try { const mm = await Cloud.joinWithInvite(code); toast(`Welcome, ${firstName(mm.display_name)}.`); finish(true); }
        catch (e) { $('.join-err', el).textContent = e.message; }
      };
      const go = $('#join-go', el);
      if (go) go.onclick = async () => {
        if (!Cloud.user) { const u = await signInModal(`Sign in to join ${info.family_name}. We will email you a 6-digit code.`); if (!u) return; }
        accept();
      };
      const other = $('#join-other', el);
      if (other) other.onclick = async () => { await Cloud.signOut(); const u = await signInModal(); if (u) accept(); };
    });
  }

  /* turn sharing on, or sign in on another device */
  async function startSharingFlow() {
    if (S.profile?.demo) { toast('Start your own story first. The sample family cannot be shared.'); return; }
    if (!Cloud.user) { const u = await signInModal('Sign in to turn on family sharing. We will email you a 6-digit code.'); if (!u) return; }
    try {
      const ms = await Cloud.memberships();
      const asMember = ms.find(x => x.role !== 'owner');
      if (asMember && !ms.some(x => x.role === 'owner')) {
        confirmBox(`This email belongs to ${asMember.display_name} in ${asMember.family_name}. Open that family on this device? The sample family here will be replaced.`, 'Open my family', async () => { await Cloud.becomeMember(asMember.family_id); await load(); go('home'); });
        return;
      }
      toast('Turning on family sharing…');
      await Cloud.startSharing(S.profile);
      await load(); toast('Family sharing is on. Now invite your family.'); go('family');
    } catch (e) { toast(e.message); }
  }
  async function signInExisting() {
    const u = await signInModal('Sign in with the email you were invited with. We will email you a 6-digit code.'); if (!u) return;
    try {
      const ms = await Cloud.memberships();
      if (!ms.length) { toast('This email is not part of a family yet. Ask for an invite link.'); return; }
      const own = ms.find(x => x.role === 'owner');
      if (own && !S.profile?.demo) { await Cloud.startSharing(S.profile); await load(); toast('Signed in. Your family copy is up to date.'); render(); return; }
      const mm = own || ms[0];
      if (own) { toast('Your story is stored in the cloud. Opening it here…'); }
      await Cloud.becomeMember(mm.family_id); await load(); toast(`Welcome back, ${firstName(mm.display_name)}.`); go('home');
    } catch (e) { toast(e.message); }
  }

  function sharingCard() {
    if (FRAMED) return `<div class="card share-card"><h3>Family sharing</h3><p class="muted" style="margin-top:6px">Invites and sign-in work when Heirloom runs on its own website, for example on GitHub Pages. This preview keeps everything on this device only.</p></div>`;
    if (!Cloud.configured) return `<div class="card share-card"><h3>Family sharing</h3><p class="muted" style="margin-top:6px">Invite your children and grandchildren so they can see what you saved for them on their own phones. It needs a free Supabase project, set up once.</p>
      <details class="setup"><summary>Set it up (about 10 minutes)</summary><ol><li>Create a free project at supabase.com.</li><li>In the project, open SQL Editor, paste the file <b>supabase/schema.sql</b> from this app and press Run.</li><li>In Authentication › Email templates, add <code>{{ .Token }}</code> to the Magic Link email so it contains a 6-digit code.</li><li>In Authentication › URL Configuration, add this website’s address.</li><li>Copy the Project URL and the anon public key from Project Settings › API and paste them below.</li></ol></details>
      <div class="grid2" style="margin-top:12px"><label class="field"><span>Project URL</span><input id="cfg-url" placeholder="https://xxxx.supabase.co"></label><label class="field"><span>Anon public key</span><input id="cfg-key" placeholder="eyJhbGciOi…"></label></div>
      <div class="toolbar" style="margin-top:12px"><button class="btn primary" data-act="cloud-connect">Connect</button></div></div>`;
    if (Cloud.isOwner) return `<div class="card share-card on"><div class="share-head"><span class="live-dot"></span><h3>Family sharing is on</h3></div><p class="muted" style="margin-top:6px">Signed in as ${esc(Cloud.user.email)}. Last synced ${esc(ago(Cloud.lastSync))}${Cloud.status === 'error' ? ` · <b style="color:var(--wax)">${esc(Cloud.error)}</b>` : ''}.</p>
      <div class="toolbar" style="margin-top:14px"><a class="btn primary" href="#family">${icon('family')} Invite family</a><button class="btn" data-act="cloud-sync">Sync now</button><button class="btn ghost" data-act="cloud-signout">Sign out</button></div></div>`;
    return `<div class="card share-card"><h3>Family sharing</h3><p class="muted" style="margin-top:6px">${S.profile?.demo ? 'Start your own story, then turn on sharing to invite your family.' : 'Share your story with your family. Each person sees only what you choose for them.'}</p>
      <div class="toolbar" style="margin-top:14px">${S.profile?.demo ? `<button class="btn primary" data-act="start-own">Start my own story</button>` : `<button class="btn primary" data-act="cloud-start">Turn on family sharing</button>`}<button class="btn" data-act="cloud-signin">I was invited: sign in</button></div>
      <details class="setup"><summary>Project connection</summary><p class="muted" style="margin:8px 0">Connected to ${esc((Cloud.config() || {}).url || 'a test server')}.</p><button class="btn sm ghost danger" data-act="cloud-disconnect">Disconnect</button></details></div>`;
  }
  function memberSettings() {
    return `<header class="page-head"><div><span class="eyebrow">${esc(Cloud.state.familyName || 'Your family')}</span><h1>Settings</h1><p class="lede">You are signed in as ${esc(Cloud.user?.email || Cloud.state.email)}. Everything here was shared with you by your family.</p></div></header>
      <div class="settings">
        <div class="card share-card on"><div class="share-head"><span class="live-dot"></span><h3>Connected to your family</h3></div><p class="muted" style="margin-top:6px">You see the stories, treasures and letters kept for ${esc(Cloud.state.name || 'you')}. Letters open on their day. Last updated ${esc(ago(Cloud.lastSync))}.</p>
          <div class="toolbar" style="margin-top:14px"><button class="btn" data-act="cloud-sync">Check for new stories</button><button class="btn ghost" data-act="cloud-signout">Sign out</button></div></div>
        <div class="card"><h3>Text size</h3><div class="chips" style="margin-top:12px">${textSizeChips()}</div></div>
        <div class="card"><h3>Appearance</h3><div class="chips" style="margin-top:12px">${['system', 'light', 'dark'].map(t => `<span class="chip" role="button" tabindex="0" data-theme-set="${t}" aria-pressed="${(S.settings.theme || 'system') === t}">${t[0].toUpperCase() + t.slice(1)}</span>`).join('')}</div></div>
        <div class="card"><h3>Passcode lock</h3><p class="muted" style="margin-top:6px">${S.lock ? 'On.' : 'Off.'}</p><div class="toolbar" style="margin-top:14px"><button class="btn" data-act="set-lock">${icon('lock')} ${S.lock ? 'Change or remove passcode' : 'Set a passcode'}</button></div></div>
      </div>`;
  }

  /* invite one person */
  function inviteModal(p) {
    const m = modal({
      title: `Invite ${firstName(p.name)}`,
      body: `<div id="iv-1"><p class="muted">${esc(firstName(p.name))} will see the memories you shared with everyone or with them, the treasures, and their own future letters when each one opens.</p>
          <div class="choices" id="iv-role" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button type="button" class="choice" data-role="family" aria-pressed="${!p.keeper}"><b>Family member</b><small>Sees what you saved for them.</small></button><button type="button" class="choice" data-role="keeper" aria-pressed="${!!p.keeper}"><b>Keeper</b><small>Also confirms big days, like a wedding, so those letters can open.</small></button></div>
          <label class="field" style="margin-top:12px"><span>Their email (optional, just for your records)</span><input id="iv-email" type="email" placeholder="name@example.com"></label></div>
        <div id="iv-2" hidden><p>Send this link to <b>${esc(firstName(p.name))}</b>. It works once, for them only.</p>
          <div class="invite-link"><input id="iv-link" class="input" readonly><button class="btn" data-act="iv-copy">${icon('copy')} Copy</button></div>
          <div class="toolbar" style="margin-top:12px"><a class="btn primary" id="iv-wa" target="_blank" rel="noopener">Share on WhatsApp</a><a class="btn" id="iv-mail">Send by email</a></div>
          <p class="muted" style="font-size:.84rem;margin-top:10px">Anyone with this link can join as ${esc(firstName(p.name))}, so send it only to them.</p></div>`,
      foot: `<button class="btn" data-cancel>Cancel</button><button class="btn primary" id="iv-go">Create invite link</button>`
    });
    let role = p.keeper ? 'keeper' : 'family';
    $$('[data-role]', m).forEach(b => b.onclick = () => { role = b.dataset.role; $$('[data-role]', m).forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $('[data-cancel]', m).onclick = m.close;
    const showLink = code => {
      const link = Cloud.inviteLink(code);
      const msg = `${S.profile?.name || 'I'} saved some stories, treasures and letters for you in Heirloom. Open this link to see them: ${link}`;
      $('#iv-1', m).hidden = true; $('#iv-2', m).hidden = false; $('#iv-link', m).value = link;
      $('#iv-wa', m).href = 'https://wa.me/?text=' + encodeURIComponent(msg);
      $('#iv-mail', m).href = 'mailto:' + encodeURIComponent($('#iv-email', m).value || '') + '?subject=' + encodeURIComponent('Something saved for you in Heirloom') + '&body=' + encodeURIComponent(msg);
      $('#iv-go', m).hidden = true; $('[data-cancel]', m).textContent = 'Done';
    };
    m.addEventListener('click', async e => {
      if (!e.target.closest('[data-act="iv-copy"]')) return;
      const inp = $('#iv-link', m);
      try { await navigator.clipboard.writeText(inp.value); toast('Link copied'); } catch (er) { inp.select(); toast('Select the link and copy it'); }
    });
    $('#iv-go', m).onclick = async () => {
      try { const r = await Cloud.invite(p, role, $('#iv-email', m).value.trim()); showLink(r.invite_code); S.cloudMembers = await Cloud.members(); }
      catch (e) { toast(e.message); }
    };
    m.showLink = showLink;
    return m;
  }
  function inviteControls(p) {
    if (p.passed) return '';
    if (!Cloud.isOwner) return `<button class="btn sm" data-act="invite" data-id="${p.id}">${icon('mail')} Invite</button>`;
    const mem = (S.cloudMembers || []).filter(x => x.person_id === p.id && x.status !== 'revoked').sort((a, b) => (a.status === 'active' ? -1 : 1))[0];
    if (!mem) return `<button class="btn sm primary" data-act="invite" data-id="${p.id}">${icon('mail')} Invite</button>`;
    if (mem.status === 'active') return `<span class="tag joined">✓ Joined</span>`;
    return `<span class="tag">Invited</span><button class="btn sm" data-act="invite-copy" data-code="${esc(mem.invite_code)}" data-id="${p.id}">Send link again</button><button class="btn sm ghost" data-act="invite-cancel" data-mid="${mem.id}">Cancel</button>`;
  }

  /* ---------------- people & profile ---------------- */
  const COLORS = ['#6b2d56', '#4d6380', '#3f7a55', '#9c7630', '#8e2b3b', '#2f6f73', '#5b4b8a'];
  function personComposer(existing) {
    const p = existing ? { ...existing } : { id: Store.uid('p'), name: '', relation: '', born: '', color: COLORS[S.people.length % COLORS.length], keeper: false };
    const m = modal({
      title: existing ? 'Edit ' + firstName(p.name) : 'Add a person',
      body: `<label class="field"><span>Full name</span><input id="p-name" value="${esc(p.name)}" placeholder="Aarav Menon"></label>
        <div class="grid2"><label class="field"><span>Relationship to you</span><input id="p-rel" value="${esc(p.relation)}" list="rels" placeholder="Grandson"><datalist id="rels">${['Wife', 'Husband', 'Son', 'Daughter', 'Grandson', 'Granddaughter', 'Father', 'Mother', 'Grandfather', 'Grandmother', 'Brother', 'Sister', 'Nephew', 'Niece', 'Friend'].map(r => `<option value="${r}">`).join('')}</datalist></label>
        <label class="field"><span>Birth date</span><input id="p-born" type="date" value="${esc(p.born)}"><small>Used for birthday letters. Future dates work for a baby on the way.</small></label></div>
        <label class="field" style="max-width:260px"><span>Year they passed away (if they have)</span><input id="p-passed" inputmode="numeric" maxlength="4" value="${esc(p.passed || '')}" placeholder="Leave empty if living"></label>
        <label class="check"><input id="p-keeper" type="checkbox" ${p.keeper ? 'checked' : ''}><span><b>Make them a keeper</b><br><small class="muted">Keepers confirm life moments so milestone letters can open.</small></span></label>`,
      foot: `${existing ? `<button class="btn danger" data-del>${icon('trash')} Remove</button>` : ''}<span class="sp"></span><button class="btn" data-cancel>Cancel</button><button class="btn primary" data-save>Save</button>`
    });
    $('[data-cancel]', m).onclick = m.close;
    const del = $('[data-del]', m);
    if (del) del.onclick = () => { m.close(); confirmBox(`${p.name} will be removed. Memories stay, but letters for them will have no recipient.`, 'Remove', async () => { await Store.del('people', p.id); await load(); render(); }); };
    $('[data-save]', m).onclick = async () => {
      const name = $('#p-name', m).value.trim();
      if (!name) { toast('Add their name.'); return; }
      Object.assign(p, { name, relation: $('#p-rel', m).value.trim() || 'Family', born: $('#p-born', m).value, keeper: $('#p-keeper', m).checked, passed: /^\d{4}$/.test($('#p-passed', m).value.trim()) ? $('#p-passed', m).value.trim() : '' });
      await Store.put('people', p); await load(); m.close(); toast(existing ? 'Saved' : `${firstName(name)} added`); render();
    };
  }
  function profileComposer(fresh) {
    const p = fresh ? { name: '', born: '', place: '', motto: '' } : { ...S.profile };
    const m = modal({
      title: fresh ? 'Start your own story' : 'Your profile',
      body: fresh ? `
      <section class="step" data-title="Welcome">
        <div class="welcome"><div style="display:flex;justify-content:center">${LOGO}</div><h2>Welcome to Heirloom</h2><p class="muted">A private place to keep your life story for your children and grandchildren.</p>
        <ul class="welcome-list"><li>${icon('timeline')}<span><b>Tell your stories</b> by typing or just talking.</span></li><li>${icon('object')}<span><b>Keep your treasures</b> with a photo and the story behind them.</span></li><li>${icon('letter')}<span><b>Write future letters</b> that open on a birthday or a big day.</span></li><li>${icon('lock')}<span><b>It is private.</b> Everything stays on this device until you choose to share it.</span></li></ul>
        <p class="muted" style="font-size:.84rem">The example family will be removed from this device.</p></div>
      </section>
      <section class="step" data-title="About you">
        <label class="field"><span>Your name</span><input id="pr-name" value="${esc(p.name)}" placeholder="Your full name"></label>
        <div class="grid2"><label class="field"><span>Your birth date</span><input id="pr-born" type="date" value="${esc(p.born)}" max="${todayISO()}"><small>Used to sort your memories by age.</small></label>
        <label class="field"><span>Where you were born</span><input id="pr-place" value="${esc(p.place)}" placeholder="Town, state"></label></div>
      </section>
      <section class="step" data-title="Your words">
        <label class="field"><span>A line you live by (optional)</span><input id="pr-motto" value="${esc(p.motto)}" placeholder="Work hard, stay kind, call your mother"><small>It appears on the cover of your life book.</small></label>
      </section>` : `
        <label class="field"><span>Your name</span><input id="pr-name" value="${esc(p.name)}" placeholder="Your full name"></label>
        <div class="grid2"><label class="field"><span>Your birth date</span><input id="pr-born" type="date" value="${esc(p.born)}" max="${todayISO()}"></label>
        <label class="field"><span>Where you were born</span><input id="pr-place" value="${esc(p.place)}" placeholder="Town, state"></label></div>
        <label class="field"><span>A line you live by (optional)</span><input id="pr-motto" value="${esc(p.motto)}" placeholder="Work hard, stay kind, call your mother"></label>`,
      foot: `<button class="btn" data-cancel>Cancel</button><button class="btn primary" data-save>${fresh ? 'Start my story' : 'Save'}</button>`
    });
    $('[data-cancel]', m).onclick = m.close;
    if (fresh) makeSteps(m, { validate: i => { if (i === 1 && (!$('#pr-name', m).value.trim() || !$('#pr-born', m).value)) { toast('Add your name and birth date.'); return false; } } });
    $('[data-save]', m).onclick = async () => {
      const name = $('#pr-name', m).value.trim(), born = $('#pr-born', m).value;
      if (!name || !born) { toast('Add your name and birth date.'); return; }
      if (fresh) await Store.clear();
      await Store.put('meta', Object.assign({}, fresh ? { createdAt: Date.now() } : S.profile, { id: 'profile', name, born, place: $('#pr-place', m).value.trim(), motto: $('#pr-motto', m).value.trim(), demo: false }));
      if (fresh) {
        await Store.put('meta', { id: 'settings', theme: S.settings.theme || 'system' });
        await Store.put('events', { id: Store.uid('ev'), title: 'The day I was born', date: born, precision: 'day', category: 'birthday', mood: 1, place: $('#pr-place', m).value.trim(), story: '', media: [], people: [], visibleTo: 'all', createdAt: Date.now() });
      }
      await load(); m.close(); S.viewAs = null;
      toast(fresh ? 'All set. Start with your first memory.' : 'Profile saved');
      go('home');
    };
  }

  /* ---------------- actions ---------------- */
  document.addEventListener('click', async ev => {
    const sz = ev.target.closest('[data-size-set]');
    if (sz) { await setTextSize(sz.dataset.sizeSet); render(); return; }
    const a = ev.target.closest('[data-act]'); if (!a) return;
    const id = a.dataset.id, act = a.dataset.act;
    switch (act) {
      case 'new-memory': memoryComposer(); break;
      case 'answer': memoryComposer(null, { prompt: a.dataset.q }); break;
      case 'answer-voice': memoryComposer(null, { prompt: a.dataset.q, voiceFirst: true }); break;
      case 'view-memory': viewMemory(id); break;
      case 'new-heirloom': heirloomComposer(); break;
      case 'view-heirloom': viewHeirloom(id); break;
      case 'new-letter': if (!S.people.length) { toast('Add a family member first, so the letter has someone to go to.'); go('family'); } else letterComposer(); break;
      case 'open-letter': openLetter(id); break;
      case 'ladder-write': { const age = Number(a.dataset.age), pr = LADDER.find(x => x.age === age); letterComposer(null, null, { to: S.ladderFor, age, title: pr ? pr.title : '', hint: pr ? pr.hint : '' }); break; }
      case 'add': addChooser(); break;
      case 'member-memory': memoryComposer(null, { toldBy: Cloud.state.personId }); break;
      case 'cloud-connect': { const url = $('#cfg-url').value.trim(), key = $('#cfg-key').value.trim(); if (!/^https:\/\/.+/.test(url) || key.length < 20) { toast('Paste the Project URL (https://…) and the anon public key.'); break; } Cloud.setConfig(url, key); toast('Connected. Now turn on family sharing.'); render(); break; }
      case 'cloud-disconnect': Cloud.setConfig(null); toast('Disconnected from the project.'); render(); break;
      case 'cloud-start': startSharingFlow(); break;
      case 'cloud-signin': signInExisting(); break;
      case 'cloud-sync': try { await Cloud.flush(); await Cloud.pull(); await load(); toast('Up to date'); render(); } catch (e) { toast(e.message); } break;
      case 'cloud-signout': confirmBox(S.member ? 'You will be signed out and the family’s stories will be removed from this device. You can sign in again any time.' : 'Your story stays on this device but stops syncing to your family until you sign in again.', 'Sign out', async () => {
        const wasMember = await Cloud.signOut();
        if (wasMember) { await Store.clear(); location.reload(); return; }
        await load(); toast('Signed out'); render();
      }); break;
      case 'invite': {
        const p = person(id); if (!p) break;
        if (!Cloud.isOwner) { if (FRAMED) { toast('Invites work when Heirloom runs on its own website.'); break; } toast('Turn on family sharing first.'); go('vault'); break; }
        inviteModal(p); break;
      }
      case 'invite-copy': { const m = inviteModal(person(id)); m.showLink(a.dataset.code); break; }
      case 'invite-cancel': confirmBox('This invite link will stop working.', 'Cancel invite', async () => { await Cloud.revoke(a.dataset.mid); render(); }); break;
      case 'more': moreSheet(); break;
      case 'answer-random': memoryComposer(null, { prompt: weeklyPrompt().q }); break;
      case 'hide-how': pref('heirloom-hide-how', '1'); render(); break;
      case 'hide-start': pref('heirloom-hide-start', '1'); render(); break;
      case 'cycle-size': { const order = ['standard', 'large', 'xl']; const nx = order[(order.indexOf(S.settings.textSize || 'standard') + 1) % 3]; await setTextSize(nx); toast(nx === 'standard' ? 'Standard text' : nx === 'large' ? 'Large text' : 'Extra large text'); render(); break; }
      case 'new-gift': if (!a.dataset.tmpl) { go('gifts'); break; } if (!S.people.length) { toast('Add the person on the Family page first.'); go('family'); } else giftComposer(null, a.dataset.tmpl); break;
      case 'open-gift': openGift(id); break;
      case 'play-reel': playReel(); break;
      case 'fill-gap': memoryComposer(null, { date: a.dataset.year + '-06-15', precision: 'year' }); break;
      case 'set-lock': lockComposer(S.lock); break;
      case 'new-person': personComposer(); break;
      case 'edit-person': personComposer(person(id)); break;
      case 'view-as': S.viewAs = id; go('home'); window.scrollTo(0, 0); break;
      case 'exit-heir': if (S.member) break; S.viewAs = null; go('family'); break;
      case 'start-own': profileComposer(true); break;
      case 'edit-profile': profileComposer(false); break;
      case 'print': window.print(); break;
      case 'export': {
        try {
          const blob = await Store.exportArchive();
          const u = URL.createObjectURL(blob);
          const link = Object.assign(document.createElement('a'), { href: u, download: `heirloom-${(S.profile?.name || 'archive').toLowerCase().replace(/\s+/g, '-')}-${todayISO()}.json` });
          document.body.appendChild(link); link.click(); link.remove();
          setTimeout(() => URL.revokeObjectURL(u), 4000);
          toast(FRAMED ? 'If no file appeared, open Heirloom from its own website to export.' : 'Archive exported');
        } catch (e) { toast('Export failed. Try again.'); }
        break;
      }
      case 'reset': confirmBox(S.profile?.demo ? 'The example family will be reloaded as it was.' : 'Everything on this device will be deleted: memories, heirlooms, letters and recordings.', S.profile?.demo ? 'Reload example' : 'Delete everything', async () => {
        await Store.clear(); await seedDemo(Store, Seal); await load(); S.viewAs = null; toast('Example family reloaded'); go('home');
      }); break;
    }
  });

  /* ---------------- boot ---------------- */
  async function boot() {
    $('#brand-slot').innerHTML = LOGO;
    $('#brand-slot-m').innerHTML = LOGO;
    await Store.init();
    Cloud.unlockFor = l => unlockDate(l);
    Cloud.onChange = async () => { await load(); render(); };
    Cloud.onStatus = () => renderChrome();
    const cb = await Cloud.boot(Store);
    let profile = await Store.get('meta', 'profile');
    /* the example family is refreshed when it gains new content; a real vault is never touched */
    const DEMO_VERSION = 4;
    const mark = await Store.get('meta', 'demo-version');
    if (!Cloud.isMember && (!profile || (profile.demo && (!mark || mark.v < DEMO_VERSION)))) {
      await Store.clear(); await seedDemo(Store, Seal);
      await Store.put('meta', { id: 'demo-version', v: DEMO_VERSION });
    }
    const lock = await Store.get('meta', 'lock');
    let unlocked = false; try { unlocked = sessionStorage.getItem('heirloom-unlocked') === '1'; } catch (e) {}
    if (lock && !unlocked) await lockScreen(lock);
    if (cb.invite) await joinScreen(cb.invite);
    await load();
    window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
    await render();
    if (!FRAMED && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }
  boot();
})();
