/* البيانات على الجهاز + المزامنة. السحابة ما بتشوف إلا نص مشفّر: المفتاح مشتق من رمز المزامنة اللي معك. */
(function () {
  'use strict';
  const KEY = 'rc:db:v1', SYNC = 'rc:sync:v1';
  const subs = new Set();
  let db = load();

  function load() { try { return RC.clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return RC.clean(null); } }
  const emit = why => subs.forEach(f => f(why));
  function persist(next) {
    localStorage.setItem(KEY, JSON.stringify(next)); // لو الذاكرة مليانة بيرمي خطأ والشاشة بتخبّر
    db = next;
  }
  const uid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => (b % 36).toString(36)).join('');
  const stamp = old => Math.max(Date.now(), ((old && old.u) || 0) + 1);

  function commit(changes) { // [[coll, record], ...] مرة وحدة
    const next = { ...db };
    changes.forEach(([c, r]) => {
      if (c === 'settings') { next.settings = { ...db.settings, ...r, u: stamp(db.settings) }; return; }
      const old = next[c].find(x => x.id === r.id), rec = { ...r, u: stamp(old) };
      next[c] = old ? next[c].map(x => x.id === r.id ? rec : x) : [...next[c], rec];
    });
    persist(RC.clean(next));
    emit('local'); later();
  }
  const Store = {
    get db() { return db; }, uid, commit,
    on: f => subs.add(f),
    put: (c, r) => commit([[c, r]]),
    del: (c, id) => commit([[c, { id, d: 1 }]]),
    importFile(raw) {
      const j = JSON.parse(raw);
      if (!j || j.app !== 'recipe-cost' || !j.db) throw new Error('bad file');
      const inc = RC.clean(j.db), ch = [['settings', inc.settings]];
      RC.COLLS.forEach(c => inc[c].forEach(r => { if (!r.d) ch.push([c, r]); }));
      commit(ch);
      return ch.length - 1;
    },
    exportFile: () => JSON.stringify({ app: 'recipe-cost', at: new Date().toISOString(), db }, null, 1)
  };
  addEventListener('storage', e => { if (e.key === KEY) { db = load(); emit('remote'); } });

  /* ───── المزامنة ───── */
  const URL_ = 'https://ygeyqhjrjvstczrbbzrx.supabase.co/rest/v1/inventory_sync';
  const API = 'sb_publishable_f33Cf2VzJM_aXNIppG_APQ_0csM9L12'; // مفتاح عام مصمم يكون بالكود
  const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 32 حرف بدون المتشابه
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); };
  const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const valid = c => c.length === 16 && [...c].every(x => ABC.includes(x));
  const pretty = c => c.replace(/(.{4})(?=.)/g, '$1-');
  let code = '', keys = null, busy = null, timer = 0;
  try { const s = norm(localStorage.getItem(SYNC)); if (valid(s)) code = s; } catch (e) { /* بدون مزامنة */ }

  async function derive(c) {
    const raw = await crypto.subtle.importKey('raw', te.encode(c), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('recipe-cost-v1'), iterations: 250000 }, raw, 384));
    return { row: 'recipecost_' + [...bits.slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', bits.slice(16), 'AES-GCM', false, ['encrypt', 'decrypt']) };
  }
  async function seal(k, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    return { v: 1, iv: b64(iv), ct: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k.key, te.encode(JSON.stringify(obj))))) };
  }
  const unseal = async (k, p) => RC.clean(JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(p.iv) }, k.key, un64(p.ct)))));
  async function api(query, opt = {}) {
    const r = await fetch(URL_ + query, { ...opt, cache: 'no-store', signal: AbortSignal.timeout(20000), headers: { apikey: API, 'Content-Type': 'application/json', Prefer: 'return=representation' } });
    if (r.status === 409) return [];
    if (!r.ok) throw new Error('cloud ' + r.status);
    return r.json();
  }
  const read = async k => (await api(`?select=payload,updated_at&branch_id=eq.${k.row}`))[0];

  async function round(k) {
    for (let i = 0; i < 5; i++) {
      const row = await read(k), remote = row ? await unseal(k, row.payload) : null;
      if (keys !== k) return; // انطفت المزامنة بالنص
      if (remote) {
        const m = RC.merge(db, remote);
        if (RC.signature(m) !== RC.signature(db)) { persist(m); emit('remote'); }
        if (RC.signature(m) === RC.signature(remote)) return;
      }
      const sent = RC.signature(db), body = { payload: await seal(k, db), updated_at: new Date().toISOString() };
      // الكتابة بتمشي بس إذا ما حدا غيّر الصف من لما قريناه، وإلا بنعيد الدمج
      const done = row ? await api(`?branch_id=eq.${k.row}&updated_at=eq.${encodeURIComponent(row.updated_at)}`, { method: 'PATCH', body: JSON.stringify(body) })
        : await api('', { method: 'POST', body: JSON.stringify({ branch_id: k.row, history: [], ...body }) });
      if (done.length) { if (RC.signature(db) !== sent) later(); return; }
    }
    throw new Error('conflict');
  }
  const Sync = {
    state: 'off', at: 0, pretty: () => pretty(code), get on() { return !!code; }, valid: c => valid(norm(c)),
    run() {
      if (!code) return Promise.resolve(false);
      if (busy) return busy;
      set('busy');
      busy = (async () => {
        try { if (!keys) keys = await derive(code); await round(keys); Sync.at = Date.now(); if (code) set('ok'); return true; }
        catch (e) { console.warn('sync', e); if (code) set(navigator.onLine ? 'error' : 'offline'); return false; }
        finally { busy = null; }
      })();
      return busy;
    },
    start() { code = [...crypto.getRandomValues(new Uint8Array(16))].map(b => ABC[b % 32]).join(''); keys = null; localStorage.setItem(SYNC, code); return Sync.run(); },
    async join(c) { // 'ok' | 'missing' | 'fail'
      c = norm(c);
      try { const k = await derive(c), row = await read(k); if (!row) return 'missing'; await unseal(k, row.payload); code = c; keys = k; localStorage.setItem(SYNC, c); }
      catch (e) { console.warn('join', e); return 'fail'; }
      return await Sync.run() ? 'ok' : 'fail';
    },
    stop() { code = ''; keys = null; localStorage.removeItem(SYNC); set('off'); }
  };
  function set(s) { Sync.state = s; emit('sync'); }
  function later() { if (!code) return; clearTimeout(timer); timer = setTimeout(() => busy ? later() : Sync.run(), 2000); }
  addEventListener('online', () => Sync.run());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Sync.run(); });
  setInterval(() => { if (!document.hidden && navigator.onLine) Sync.run(); }, 60000);

  window.Store = Store; window.Sync = Sync;
})();
