/* البيانات على الجهاز + المزامنة. السحابة ما بتشوف إلا نص مشفّر: المفتاح مشتق من رمز المزامنة اللي معك. */
(function () {
  'use strict';
  const KEY = 'rc:db:v1', SYNC = 'rc:sync:v1', ME = 'rc:me:v1';
  const subs = new Set();
  let db = load();
  const live = d => RC.prune(d, Date.now());

  function load() { try { return RC.prune(RC.clean(JSON.parse(localStorage.getItem(KEY))), Date.now()); } catch (e) { return RC.clean(null); } }
  const emit = why => subs.forEach(f => f(why));
  function persist(next) {
    localStorage.setItem(KEY, JSON.stringify(next)); // لو الذاكرة مليانة بيرمي خطأ والشاشة بتخبّر
    db = next;
  }
  const uid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => (b % 36).toString(36)).join('');
  const stamp = old => Math.max(Date.now(), ((old && old.u) || 0) + 1);

  /* ───── مين على هالجهاز: رقم عشوائي بيضل بهالمتصفح + الاسم اللي انكتب. مسح بيانات المتصفح = جهاز جديد ───── */
  const Me = (() => {
    let m = {};
    try { m = JSON.parse(localStorage.getItem(ME)) || {}; } catch (e) { /* جديد */ }
    const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', ua = navigator.userAgent;
    const os = /iPhone|iPad/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'كمبيوتر';
    const br = /Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : '';
    if (!/^[A-Z0-9]{6}$/.test(m.dev || '')) m = { name: '', dev: [...crypto.getRandomValues(new Uint8Array(6))].map(b => ABC[b % 32]).join('') };
    const keep = () => { try { localStorage.setItem(ME, JSON.stringify(m)); } catch (e) { /* بنحاول المرة الجاي */ } };
    keep();
    return {
      get name() { return m.name || ''; }, get dev() { return m.dev; }, ua: [os, br].filter(Boolean).join(' '),
      rename(n) { const was = m.name; m.name = String(n).trim().slice(0, 40); keep(); if (was !== m.name) commit([], was ? `بدّل الحساب على هالجهاز من «${was}» لـ «${m.name}»` : `عرّف هالجهاز باسم «${m.name}»`); }
    };
  })();

  /* ───── السجل: كل كتابة بتنكتب لحالها هون، من مكان واحد، فما في شاشة بتنسى ───── */
  const KIND = { ings: 'المكوّن', recs: 'الصنف', offers: 'العرض' };
  const n3 = v => String(+(v || 0).toFixed(3)), dm = at => at.slice(8) + '/' + at.slice(5, 7);
  const facts = d => `بيع ${n3(d.sales)}، تكلفة ${n3(d.cost)}${d.other ? `، مصاريف ${n3(d.other)}` : ''}`;
  const bare = ({ u, by, ...r }) => JSON.stringify(r);
  function describe(c, old, rec) {
    if (c === 'log') return '';
    if (c === 'settings') {
      const fr = x => x.fm === 'week' ? 'w' + x.fd : x.fo;
      const mx = rec.fmax ? `، والحد ${rec.fmax} طلبيات` : '';
      if (fr(rec) !== fr(old) || rec.fdn !== old.fdn || rec.fmax !== old.fmax) return !(rec.fm === 'week' ? rec.fd.length : rec.fo) ? 'وقّف التوصيل المجاني' : rec.fm === 'once' ? `التوصيل المجاني: مرة وحدة يوم ${dm(rec.fo)}، والطلب قبلها بـ${rec.fdn} يوم${mx}` : `التوصيل المجاني: كل ${rec.fd.map(d => ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][d]).join(' و')}، والطلب قبلها بـ${rec.fdn} يوم${mx}`;
      if (rec.pa === old.pa && rec.pb === old.pb && rec.pbp === old.pbp) return bare(rec) === bare(old) ? '' : 'عدّل الإعدادات';
      return `عدّل الشركاء: ${rec.pa} ${n3(100 - rec.pbp)}%، ${rec.pb} ${n3(rec.pbp)}%${old.pbp !== rec.pbp ? ` (كانت ${n3(100 - old.pbp)}% و${n3(old.pbp)}%)` : ''}`;
    }
    if (c === 'tals') return rec.d ? 'لغى الحسبة الجديدة ورجع للي قبلها' : 'سكّر الحسبة وبدأ حسبة جديدة';
    if (c === 'orders') {
      const t = o => `«${[o.at && dm(o.at), o.free && 'توصيل مجاني', ...(o.items || []).map(i => `${i.name} × ${n3(i.qty)}`), (o.tx || '').replace(/\s+/g, ' ')].filter(Boolean).join('، ').slice(0, 110)}»`;
      if (rec.d) return old && !old.d ? `حذف طلبية ${t(old)}` : '';
      if (!old || old.d) return `سجّل طلبية ${t(rec)}`;
      if (!!old.done !== !!rec.done) return rec.done ? `خلّص طلبية ${t(rec)}` : `رجّع طلبية للحالية ${t(rec)}`;
      return t(old) === t(rec) ? (bare(old) === bare(rec) ? '' : `عدّل طلبية ${t(rec)}`) : `عدّل طلبية: كانت ${t(old)}، صارت ${t(rec)}`;
    }
    if (c === 'pays') {
      const t = p => `${(p.who === 'a' ? db.settings.pa : db.settings.pb) || 'الشريك'} ${n3(p.amt)} (${dm(p.at)})`;
      if (rec.d) return old && !old.d ? `حذف دفعة ${t(old)}` : '';
      return !old || old.d ? `سجّل دفعة ${t(rec)}` : bare(old) === bare(rec) ? '' : `عدّل دفعة: كانت ${t(old)}، صارت ${t(rec)}`;
    }
    if (c === 'days') {
      if (rec.d) return old && !old.d ? `حذف تسجيل ${dm(old.at)} (${facts(old)})` : '';
      if (!old || old.d) return `سجّل يوم ${dm(rec.at)}: ${facts(rec)}`;
      const ch = [['sales', 'البيع'], ['cost', 'التكلفة'], ['other', 'المصاريف']].filter(([k]) => (old[k] || 0) !== (rec[k] || 0)).map(([k, t]) => `${t} من ${n3(old[k])} لـ ${n3(rec[k])}`);
      if (old.at !== rec.at) ch.push(`التاريخ من ${dm(old.at)} لـ ${dm(rec.at)}`);
      if (!ch.length && bare(old) !== bare(rec)) ch.push('الأصناف أو الملاحظة');
      return ch.length ? `عدّل تسجيل ${dm(old.at)}: ${ch.join('، ')}` : '';
    }
    if (rec.d) return old && !old.d ? `حذف ${KIND[c]} «${old.name}»` : '';
    if (!old || old.d) return `ضاف ${KIND[c]} «${rec.name}»`;
    if (bare(old) === bare(rec)) return '';
    return `عدّل ${KIND[c]} «${rec.name}»${(old.price || 0) !== (rec.price || 0) ? `: السعر من ${n3(old.price)} لـ ${n3(rec.price)}` : ''}`;
  }

  function commit(changes, note) { // [[coll, record], ...] مرة وحدة. note = سطر واحد بالسجل بدل سطر لكل سجل
    const next = { ...db }, said = [];
    changes.forEach(([c, r]) => {
      if (c === 'settings') { next.settings = { ...db.settings, ...r, u: stamp(db.settings) }; said.push(describe(c, db.settings, next.settings)); return; }
      const old = next[c].find(x => x.id === r.id), rec = { ...r, u: stamp(old) };
      if (['days', 'pays', 'orders'].includes(c) && !r.d && !note) { rec.by = Me.name; rec.cb = old && !old.d ? old.cb : Me.name; rec.c = old && !old.d ? old.c : rec.u; }
      said.push(describe(c, old, rec));
      next[c] = old ? next[c].map(x => x.id === r.id ? rec : x) : [...next[c], rec];
    });
    const now = stamp(), lines = note ? [note] : said.filter(Boolean);
    next.log = [...next.log, ...lines.map((tx, i) => ({ id: uid(), u: now + i, by: Me.name, dev: Me.dev, ua: Me.ua, tx }))];
    persist(live(RC.clean(next)));
    emit('local'); later();
  }
  const Store = {
    get db() { return db; }, uid, commit, Me,
    on: f => subs.add(f),
    put: (c, r) => commit([[c, r]]),
    del: (c, id) => commit([[c, { id, d: 1 }]]),
    importFile(raw) {
      const j = JSON.parse(raw);
      if (!j || j.app !== 'recipe-cost' || !j.db) throw new Error('bad file');
      const inc = RC.clean(j.db), ch = [['settings', inc.settings]];
      RC.COLLS.forEach(c => inc[c].forEach(r => { if (!r.d) ch.push([c, r]); }));
      const n = ch.filter(([c]) => c !== 'settings' && c !== 'log').length;
      commit(ch, `رجّع نسخة احتياطية (${n} سجل)`);
      return n;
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
        const m = live(RC.merge(db, remote));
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
