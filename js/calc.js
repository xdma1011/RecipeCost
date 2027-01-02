/* الحسبة كلها هون: بدون شاشة وبدون تخزين، عشان تنفحص لحالها (tests/calc.test.js).
   القاعدة: ما في تقريب إلا وقت العرض، وأي مكوّن ناقص بيطلع تنبيه بدل ما تنزل التكلفة بالغلط. */
(function (root) {
  'use strict';
  const UNITS = {
    g: { dim: 'w', f: 1, ar: 'غرام' }, kg: { dim: 'w', f: 1000, ar: 'كيلو' },
    ml: { dim: 'v', f: 1, ar: 'مل' }, l: { dim: 'v', f: 1000, ar: 'لتر' },
    pc: { dim: 'c', f: 1, ar: 'حبة' }
  };
  // الترتيب ثابت: هو نفسه ترتيب الألوان المفحوصة لعمى الألوان
  const CATS = [
    { id: 'dairy', ar: 'أجبان وألبان وبيض' }, { id: 'meat', ar: 'لحوم ودواجن' }, { id: 'sweet', ar: 'سكر وتحلية' },
    { id: 'flour', ar: 'طحين ونشويات' }, { id: 'fat', ar: 'زيوت وبهارات' }, { id: 'veg', ar: 'خضار وحشوات' },
    { id: 'pack', ar: 'تغليف' }, { id: 'ops', ar: 'غاز وشغل ومصاريف' }
  ];
  const BATCH = 'bt', BASE_UNIT = { w: 'g', v: 'ml', c: 'pc' };
  const pos = n => typeof n === 'number' && isFinite(n) && n > 0;
  const nn = n => typeof n === 'number' && isFinite(n) && n >= 0;

  function parseNum(v) {
    if (typeof v === 'number') return isFinite(v) ? v : null;
    const s = String(v == null ? '' : v).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0)
      .replace(/[٫,،]/g, '.').replace(/\s/g, '');
    return /^(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : null;
  }

  // سعر الوحدة الأساسية (غرام / مل / حبة) بعد الهدر
  function baseCost(ing) {
    if (!ing || !nn(ing.price) || !pos(ing.qty) || !UNITS[ing.unit]) return null;
    const w = nn(ing.waste) ? ing.waste : 0;
    if (w >= 100) return null;
    return ing.price / (ing.qty * UNITS[ing.unit].f * (1 - w / 100));
  }
  // gpu = وزن الحبة بالغرام، أو وزن اللتر بالغرام للسوائل
  const gramsPerBase = ing => !pos(ing.gpu) ? null : UNITS[ing.unit].dim === 'v' ? ing.gpu / 1000 : UNITS[ing.unit].dim === 'c' ? ing.gpu : null;
  function toBase(ing, qty, unit) {
    const from = UNITS[unit], own = UNITS[ing.unit];
    if (!from || !own) return null;
    if (from.dim === own.dim) return qty * from.f;
    const g = gramsPerBase(ing);
    return from.dim === 'w' && g ? qty * from.f / g : null;
  }
  function unitsFor(ing) {
    const own = UNITS[ing.unit].dim, all = Object.keys(UNITS);
    return all.filter(u => UNITS[u].dim === own).concat(gramsPerBase(ing) ? ['g', 'kg'] : []);
  }
  const margin = (price, cost) => pos(price) ? (price - cost) / price * 100 : null;
  // أقل سعر = أقل ربح بترضاه (تقريب لفوق)، أعلى سعر = أعلى ربح (تقريب لتحت)، والأنسب بنصهم
  function range(cost, set) {
    const lo = set.mmin, hi = set.mmax, step = pos(set.step) ? set.step : 0.05;
    if (!pos(cost) || !(lo >= 0 && lo <= hi && hi < 100)) return null;
    const at = (m, f) => f(+(cost / (1 - m / 100) / step).toFixed(6)) * step, r3 = n => +n.toFixed(3);
    const low = at(lo, Math.ceil), high = Math.max(low, at(hi, Math.floor));
    return { low: r3(low), mid: r3(Math.min(high, Math.max(low, at((lo + hi) / 2, Math.round)))), high: r3(high) };
  }

  /* الغاز: سعر الكيلو من الجرة × كم كيلو بيحرق الفرن بالساعة.
     weigh = وزن الجرة قبل وبعد تشغيل معروف (الأدق)، hours = كم ساعة بتكفّي الجرة، kw = قدرة الفرن (تقدير: كيلو الغاز فيه 12.8 كيلوواط ساعة) */
  const KWH_PER_KG = 12.8;
  // est = تقدير جاهز حسب نوع الفرن (كيلو غاز بالساعة، متوسط مع فصل الترموستات). أرقام تقريبية.
  const OVENS = { home: 0.2, big: 0.3, pro: 0.7 };
  function gas(set) {
    const kgPrice = pos(set.gasPrice) && pos(set.gasKg) ? set.gasPrice / set.gasKg : null;
    let rate = null;
    if (set.gasMode === 'est') rate = OVENS[set.gasOven] || OVENS.home;
    else if (set.gasMode === 'hours') rate = pos(set.gasH) && pos(set.gasKg) ? set.gasKg / set.gasH : null;
    else if (set.gasMode === 'kw') rate = pos(set.gasKw) ? set.gasKw / KWH_PER_KG : null;
    else rate = pos(set.gasA) && nn(set.gasB) && set.gasA > set.gasB && pos(set.gasM) ? (set.gasA - set.gasB) / (set.gasM / 60) : null;
    return { kgPrice, rate, minute: kgPrice != null && rate != null ? kgPrice * rate / 60 : null };
  }

  /* كهربا العجانة: قوتها × الوقت × سعر الكيلوواط. بلا أرقام من المستخدم = تقدير لعجانة 20 لتر، وبينعرض إنه تقدير */
  const MIXER = { kw: 1.1, kwh: 0.15 };
  const mixer = set => { const kw = pos(set.mixKw) ? set.mixKw : MIXER.kw, kwh = nn(set.kwh) ? set.kwh : MIXER.kwh; return { kw, kwh, est: !pos(set.mixKw) || !nn(set.kwh), minute: kw * kwh / 60 }; };

  function Calc(db) {
    const live = c => (db[c] || []).filter(x => !x.d);
    const map = c => new Map(live(c).map(x => [x.id, x]));
    const ings = map('ings'), recs = map('recs'), set = db.settings || {}, cache = new Map();
    const ohp = nn(set.ohp) ? set.ohp / 100 : 0;

    function line(l, path) {
      const isRec = l.t === 'r', src = (isRec ? recs : ings).get(l.id);
      const out = { t: l.t, id: l.id, qty: l.qty, unit: l.unit, name: src ? src.name : 'محذوف', cat: src && !isRec ? src.cat : 'base', cost: 0, groups: {}, issue: null, gf: '' };
      if (!src) { out.issue = 'في مكوّن محذوف بالوصفة'; return out; }
      let per, qty;
      if (isRec) {
        if (path.includes(l.id)) { out.issue = `«${src.name}» داخلة بنفسها`; return out; }
        const r = recipe(l.id, path);
        out.gf = r.gf;
        if (r.issues.length) out.issue = `«${src.name}»: ${r.issues[0]}`;
        if (!pos(src.yield) || !UNITS[src.yunit]) return out;
        per = r.batch / (src.yield * UNITS[src.yunit].f);
        out.full = src.yield * UNITS[src.yunit].f; out.bu = BASE_UNIT[UNITS[src.yunit].dim];
        // bt = الطبخة كلها: «عجنت العجينة كلها وطلع معي 28 حبة»
        qty = !pos(l.qty) ? null : l.unit === BATCH ? l.qty * out.full : toBase({ unit: src.yunit }, l.qty, l.unit);
        if (qty != null) for (const k in r.batchGroups) out.groups[k] = r.batchGroups[k] / (src.yield * UNITS[src.yunit].f) * qty;
      } else {
        out.gf = src.gf || '';
        per = baseCost(src);
        if (per == null) { out.issue = `«${src.name}» بدون سعر أو كمية شراء`; return out; }
        qty = pos(l.qty) ? toBase(src, l.qty, l.unit) : null;
      }
      if (!pos(l.qty)) { out.issue = `كمية «${src.name}» ناقصة`; return out; }
      if (qty == null) { out.issue = `وحدة «${src.name}» ما بتركب مع وحدة الشراء`; return out; }
      out.cost = per * qty; out.bq = qty;
      if (!isRec) out.groups[src.cat] = out.cost;
      return out;
    }
    const gfOf = lines => !lines.length ? '' : lines.some(l => l.gf === 'no') ? 'no' : lines.every(l => l.gf === 'yes') ? 'yes' : '';
    const addGroups = (to, from) => { for (const k in from) to[k] = (to[k] || 0) + from[k]; };

    // نفس الحسبة للوصفة المحفوظة وللمسودة اللي لسا بتتعدّل
    function compute(r, path) {
      const lines = (r.lines || []).map(l => line(l, path));
      const issues = lines.filter(l => l.issue).map(l => l.issue), batchGroups = {};
      lines.forEach(l => addGroups(batchGroups, l.groups));
      if (!lines.length) issues.push('ما في مكونات لسا');
      if (!pos(r.yield)) issues.push('كم بتطلّع الوصفة؟');
      const y = pos(r.yield) ? r.yield : 1, g = gas(set);
      // الدقايق بتنقسم على اللي بيطلع فيها فعلاً (صينية كاملة مثلاً)، مش على كمية الوصفة
      let labor = 0, gasCost = 0;
      if (pos(r.mins)) {
        if (!pos(set.hour)) issues.push('سعر ساعة الشغل ناقص بالإعدادات');
        // بدون mper / gper: الدقايق للمقادير كلها
        if (pos(set.hour)) labor = r.mins / 60 * set.hour * (pos(r.mper) ? y / r.mper : 1);
      }
      if (pos(r.gmins)) {
        if (g.minute == null) issues.push('بيانات جرة الغاز ناقصة بالإعدادات');
        if (g.minute != null) gasCost = r.gmins * g.minute * (pos(r.gper) ? y / r.gper : 1);
      }
      const mixCost = pos(r.kmins) ? r.kmins * mixer(set).minute : 0;
      const mat = lines.reduce((s, l) => s + l.cost, 0);
      const other = nn(r.other) ? r.other : 0, ops = labor + gasCost + mixCost + other;
      if (ops > 0) batchGroups.ops = (batchGroups.ops || 0) + ops;
      const batch = mat + ops;
      // المصاريف العامة بتنحسب مرة وحدة على الصنف النهائي، مش على التحضيرات كمان
      const over = r.kind === 'base' ? 0 : batch * ohp;
      const groups = {};
      for (const k in batchGroups) groups[k] = batchGroups[k] / y;
      if (over) groups.ops = (groups.ops || 0) + over / y;
      return { lines, issues, mat, labor, gas: gasCost, mixer: mixCost, other, y, batch, batchGroups, over, total: batch + over, unit: (batch + over) / y, groups, gf: gfOf(lines) };
    }
    function recipe(id, path) {
      path = path || [];
      const r = recs.get(id);
      if (!r) return { lines: [], issues: ['الصنف محذوف'], mat: 0, labor: 0, gas: 0, mixer: 0, other: 0, y: 1, batch: 0, batchGroups: {}, over: 0, total: 0, unit: 0, groups: {}, gf: '' };
      if (cache.has(id)) return cache.get(id);
      const res = compute(r, path.concat(id));
      if (!path.length) cache.set(id, res);
      return res;
    }
    function offer(o) {
      const issues = [], groups = {}, items = (o.items || []).map(it => {
        const r = recs.get(it.id), c = recipe(it.id), n = pos(it.qty) ? it.qty : 0;
        if (c.issues.length) issues.push(r ? `«${r.name}»: ${c.issues[0]}` : 'في صنف محذوف بالعرض');
        if (!n) issues.push(`كمية «${r ? r.name : 'محذوف'}» ناقصة`);
        for (const k in c.groups) groups[k] = (groups[k] || 0) + c.groups[k] * n;
        return { id: it.id, qty: it.qty, name: r ? r.name : 'محذوف', emoji: r ? r.emoji : '', unit: c.unit, cost: c.unit * n, regular: r && pos(r.price) ? r.price * n : null };
      });
      const extras = (o.extras || []).map(l => line(l, []));
      extras.forEach(l => { if (l.issue) issues.push(l.issue); addGroups(groups, l.groups); });
      const ex = extras.reduce((s, l) => s + l.cost, 0), over = ex * ohp;
      if (over) groups.ops = (groups.ops || 0) + over;
      if (!items.length) issues.push('ما في أصناف بالعرض لسا');
      const total = items.reduce((s, i) => s + i.cost, 0) + ex + over;
      const regular = items.length && items.every(i => i.regular != null) ? items.reduce((s, i) => s + i.regular, 0) : null;
      return { items, extras, issues, groups, total, over, regular };
    }
    const lineUses = (l, t, id) => l.t === t && l.id === id;
    const uses = (t, id) => ({
      recs: live('recs').filter(r => (r.lines || []).some(l => lineUses(l, t, id))),
      offers: live('offers').filter(o => (t === 'r' && (o.items || []).some(i => i.id === id)) || (o.extras || []).some(l => lineUses(l, t, id)))
    });
    // كل الأصناف اللي بتتأثر، حتى لو المكوّن داخل عن طريق عجينة
    function affected(ingId) {
      const seen = new Set(), walk = (t, id) => uses(t, id).recs.forEach(r => { if (!seen.has(r.id)) { seen.add(r.id); walk('r', r.id); } });
      walk('i', ingId);
      return [...seen].map(id => recs.get(id));
    }
    function reaches(from, target) { // هل from بتحتوي target؟ (لمنع الدوران)
      const seen = new Set(), go = id => id === target || (!seen.has(id) && !!seen.add(id) && ((recs.get(id) || {}).lines || []).some(l => l.t === 'r' && go(l.id)));
      return go(from);
    }
    return { ings, recs, live, recipe, draft: r => compute(r, r.id ? [r.id] : []), offer, line: l => line(l, []), uses, affected, reaches };
  }

  /* ───── الأرباح اليومية: كله بالفلس (أعداد صحيحة)، عشان مجموع الحصتين = صافي الربح بالزبط ───── */
  const fils = n => Math.round((n || 0) * 1000);
  const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  function sumDays(days) {
    const t = { sales: 0, cost: 0, other: 0 };
    days.forEach(d => { for (const k in t) t[k] += fils(d[k]); });
    const net = t.sales - t.cost - t.other;
    return { sales: t.sales / 1000, cost: t.cost / 1000, other: t.other / 1000, net: net / 1000 };
  }
  // pctB = حصة الشريك الثاني، والأول بياخد الباقي. خسارة = ما في إشي ينقسم
  function split(net, pctB) {
    const n = Math.max(0, fils(net)), b = Math.round(n * pctB / 100);
    return { a: (n - b) / 1000, b: b / 1000 };
  }
  // اللي انباع من الأصناف والعروض: السعر والتكلفة متثبّتين من يوم التسجيل، فتغيير سعر مكوّن بعدين ما بيغيّر ربح قديم
  const soldTotals = items => ({
    sales: items.length && items.every(i => pos(i.price) && pos(i.qty)) ? items.reduce((s, i) => s + fils(i.price * i.qty), 0) / 1000 : null,
    cost: items.length && items.every(i => nn(i.cost) && pos(i.qty)) ? items.reduce((s, i) => s + fils(i.cost * i.qty), 0) / 1000 : null
  });

  /* ───── الحسبات: كل تسجيل تابع لحسبة (pid). الأولى اسمها first وما إلها سجل، وكل حسبة جديدة بتسكّر اللي قبلها ───── */
  const FIRST = 'first', KEEP_MONTHS = 6, MAX_LOG = 3000;
  function tallies(db) {
    const l = (db.tals || []).filter(t => !t.d).sort((a, b) => a.s - b.s || (a.id < b.id ? -1 : 1));
    // نسب الحسبة المسكّرة متثبّتة بسجل اللي بعدها، فتغيير النسبة ما بيلعب بحساب قديم
    return [{ id: FIRST, s: 0, ra: 0, rb: 0 }, ...l].map((t, i, all) => ({ id: t.id, s: t.s, own: t, end: all[i + 1] ? all[i + 1].s : 0, by: all[i + 1] || null }));
  }
  const tallyOf = (db, d, list) => { const t = list || tallies(db); return t.some(x => x.id === d.pid) ? d.pid : (db.tals || []).some(x => x.id === d.pid) ? t[t.length - 1].id : null; };
  // لكل شريك: اللي ضل من الحسبة اللي قبل + حصته − اللي أخده = الباقي (سالب = أخد زيادة)
  function balances(tally, days, pays, pctB) {
    const sh = split(sumDays(days).net, pctB), one = (k, carry) => {
      const c = fils(carry), s = fils(sh[k]), t = pays.filter(p => p.who === k).reduce((x, p) => x + fils(p.amt), 0);
      return { carry: c / 1000, share: s / 1000, taken: t / 1000, left: (c + s - t) / 1000 };
    };
    return { a: one('a', tally.own.ra), b: one('b', tally.own.rb) };
  }
  /* مسح اللي صارله أكثر من 6 شهور: السجل بتاريخه، والمبيعات لما حسبتها تصير مسكّرة من 6 شهور (كلها سوا، عشان ما يضل نص حسبة بمجموع غلط).
     «هلأ» = آخر كتابة فعلية، فجهاز ساعته غلط وبس بيقرا ما بيمسح إشي. */
  function prune(db, now) {
    const newest = COLLS.reduce((m, c) => db[c].reduce((x, r) => Math.max(x, r.u), m), db.settings.u), t = new Date(Math.min(now, newest || now));
    t.setMonth(t.getMonth() - KEEP_MONTHS);
    const cut = t.getTime(), list = tallies(db), gone = new Set(list.filter(x => x.end && x.end < cut).map(x => x.id));
    const keep = d => d.d ? d.u >= cut : (id => id && !gone.has(id))(tallyOf(db, d, list)), days = db.days.filter(keep), pays = db.pays.filter(keep);
    const log = db.log.filter(l => l.u >= cut).sort((a, b) => b.u - a.u || (a.id < b.id ? -1 : 1)).slice(0, MAX_LOG);
    const orders = db.orders.filter(o => o.d || o.done ? o.u >= cut : true); // الطلبية اللي لسا ما خلصت ما بتنمسح لحالها أبدًا
    return days.length === db.days.length && pays.length === db.pays.length && orders.length === db.orders.length && log.length === db.log.length ? db : { ...db, days, pays, orders, log };
  }

  /* ───── تنظيف أي بيانات جاية من ملف أو من السحابة ───── */
  const COLLS = ['ings', 'recs', 'offers', 'days', 'pays', 'orders', 'tals', 'log'];
  const ID = /^[a-z0-9]{4,32}$/;
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const num = v => nn(v) ? v : null, fin = v => typeof v === 'number' && isFinite(v) ? v : 0;
  const arr = (v, f) => Array.isArray(v) ? v.slice(0, 300).map(f).filter(Boolean) : [];
  const unit = (v, d) => Object.prototype.hasOwnProperty.call(UNITS, v) ? v : d;
  const cLine = l => l && ID.test(l.id) ? { t: l.t === 'r' ? 'r' : 'i', id: l.id, qty: num(l.qty), unit: l.t === 'r' && l.unit === BATCH ? BATCH : unit(l.unit, 'g') } : null;
  function cleanRecord(c, x) {
    if (!x || typeof x !== 'object' || !ID.test(x.id)) return null;
    const b = { id: x.id, u: nn(x.u) ? x.u : 0 };
    if (x.d) return { ...b, d: 1 };
    if (c === 'days') return DATE.test(x.at) ? { ...b, at: x.at, pid: ID.test(x.pid) ? x.pid : FIRST, by: str(x.by, 40), cb: str(x.cb, 40), c: nn(x.c) ? x.c : b.u, sales: num(x.sales), cost: num(x.cost), other: num(x.other), note: str(x.note, 200),
      items: arr(x.items, i => i && ID.test(i.id) ? { t: i.t === 'o' ? 'o' : 'r', id: i.id, name: str(i.name, 80) || 'بدون اسم', emoji: str(i.emoji, 12), qty: num(i.qty), price: num(i.price), cost: num(i.cost) } : null) } : null;
    if (c === 'pays') return DATE.test(x.at) && pos(x.amt) ? { ...b, at: x.at, pid: ID.test(x.pid) ? x.pid : FIRST, who: x.who === 'a' ? 'a' : 'b', amt: x.amt, note: str(x.note, 200), by: str(x.by, 40), cb: str(x.cb, 40), c: nn(x.c) ? x.c : b.u } : null;
    if (c === 'tals') return { ...b, ra: fin(x.ra), rb: fin(x.rb), s: nn(x.s) ? x.s : b.u, pa: str(x.pa, 40), pb: str(x.pb, 40), pbp: nn(x.pbp) && x.pbp <= 100 ? x.pbp : 20 };
    if (c === 'orders') {
      const tx = str(x.tx, 1000).trim(), items = arr(x.items, i => i && ID.test(i.id) && pos(i.qty) ? { id: i.id, name: str(i.name, 80), emoji: str(i.emoji, 8), qty: i.qty } : null);
      return tx || items.length ? { ...b, at: DATE.test(x.at) ? x.at : '', free: x.free && DATE.test(x.at) ? 1 : 0, tx, items, done: nn(x.done) ? x.done : 0, by: str(x.by, 40), cb: str(x.cb, 40), c: nn(x.c) ? x.c : b.u } : null;
    }
    if (c === 'log') return { ...b, by: str(x.by, 40), dev: str(x.dev, 8), ua: str(x.ua, 40), tx: str(x.tx, 300) };
    if (x.demo) b.demo = 1;
    b.name = str(x.name, 80) || 'بدون اسم';
    if (c === 'ings') return { ...b, cat: CATS.some(k => k.id === x.cat && k.id !== 'ops') ? x.cat : 'veg', price: num(x.price), qty: num(x.qty), unit: unit(x.unit, 'g'), waste: num(x.waste), gpu: num(x.gpu), gf: x.gf === 'yes' || x.gf === 'no' ? x.gf : '', hist: arr(x.hist, h => h && nn(h.p) && pos(h.q) ? { p: h.p, q: h.q, n: unit(h.n, 'g'), at: nn(h.at) ? h.at : 0 } : null).slice(-20) };
    b.emoji = str(x.emoji, 12) || '🥟';
    b.price = num(x.price);
    if (c === 'recs') return { ...b, kind: x.kind === 'base' ? 'base' : 'product', yield: num(x.yield), yunit: unit(x.yunit, 'pc'), lines: arr(x.lines, cLine), mins: num(x.mins), mper: num(x.mper), gmins: num(x.gmins), gper: num(x.gper), kmins: num(x.kmins), other: num(x.other) };
    return { ...b, items: arr(x.items, i => i && ID.test(i.id) ? { id: i.id, qty: num(i.qty) } : null), extras: arr(x.extras, cLine) };
  }
  const pct = s => nn(s.mmin) && nn(s.mmax) && s.mmin <= s.mmax && s.mmax < 100 ? { mmin: s.mmin, mmax: s.mmax } : { mmin: 40, mmax: 65 };
  function clean(db) {
    db = db && typeof db === 'object' ? db : {};
    const s = db.settings && typeof db.settings === 'object' ? db.settings : {}, out = {};
    COLLS.forEach(c => { const m = new Map(); (Array.isArray(db[c]) ? db[c] : []).forEach(x => { const r = cleanRecord(c, x); if (r) m.set(r.id, r); }); out[c] = [...m.values()]; });
    out.settings = { u: nn(s.u) ? s.u : 0, ...pct(s), step: pos(s.step) ? s.step : 0.05, hour: num(s.hour), ohp: num(s.ohp), pa: str(s.pa, 40), pb: str(s.pb, 40), pbp: nn(s.pbp) && s.pbp <= 100 ? s.pbp : 20,
      gasPrice: num(s.gasPrice), gasKg: num(s.gasKg), gasMode: ['hours', 'kw', 'est'].includes(s.gasMode) ? s.gasMode : 'weigh', gasOven: Object.prototype.hasOwnProperty.call(OVENS, s.gasOven) ? s.gasOven : 'home', gasA: num(s.gasA), gasB: num(s.gasB), gasM: num(s.gasM), gasH: num(s.gasH), gasKw: num(s.gasKw), mixKw: num(s.mixKw), kwh: num(s.kwh),
      fm: s.fm === 'week' ? 'week' : 'once', fo: DATE.test(s.fo) ? s.fo : '', fd: [...new Set(arr(s.fd, d => Number.isInteger(d) && d >= 0 && d <= 6 ? d + 1 : 0))].map(d => d - 1).sort(), fdn: Number.isInteger(s.fdn) && s.fdn >= 0 && s.fdn <= 30 ? s.fdn : 2, fmax: Number.isInteger(s.fmax) && s.fmax > 0 && s.fmax <= 999 ? s.fmax : null };
    return out;
  }
  // دمج جهازين: لكل سجل، آخر تعديل بيفوز. والتعادل بينحسم بنفس الطريقة على كل الأجهزة
  const newer = (a, b) => !a ? b : !b ? a : a.u !== b.u ? (a.u > b.u ? a : b) : (JSON.stringify(a) >= JSON.stringify(b) ? a : b);
  function merge(a, b) {
    const out = { settings: newer(a.settings, b.settings) };
    COLLS.forEach(c => { const m = new Map(a[c].map(x => [x.id, x])); b[c].forEach(x => m.set(x.id, newer(m.get(x.id), x))); out[c] = [...m.values()]; });
    return out;
  }
  const signature = db => JSON.stringify([db.settings, ...COLLS.map(c => [...db[c]].sort((x, y) => x.id < y.id ? -1 : 1))]);

  /* ───── التوصيل المجاني: مرة وحدة بتاريخ (fo)، أو دوري بأيام ثابتة بالأسبوع (fm = week و fd). والطلب لازم يكون قبلها بـ fdn يوم على الأقل. التواريخ نصوص محلية بلا توقيت ───── */
  const shiftDay = (at, n) => { const d = new Date(at + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const Free = {
    on: set => set.fm === 'week' ? set.fd.length > 0 : !!set.fo,
    isDay: (set, at) => DATE.test(at) && (set.fm === 'week' ? set.fd.includes(new Date(at + 'T00:00:00Z').getUTCDay()) : at === set.fo),
    last: (set, at) => shiftDay(at, -set.fdn), // آخر يوم بينقبل فيه الطلب، وهو داخل
    ok: (set, at, ordered) => Free.isDay(set, at) && ordered <= Free.last(set, at),
    // أقرب يوم مجاني لسا بيلحقه طلب اليوم وفيه محل (full = اكتمل عدده)، واللي قبله لو تسكّر
    next(set, now, full = () => false) {
      if (set.fm !== 'week') return set.fo && Free.ok(set, set.fo, now) && !full(set.fo) ? { at: set.fo, last: Free.last(set, set.fo), closed: '' } : null;
      let closed = '';
      for (let n = 0; Free.on(set) && n <= set.fdn + 70; n++) { const at = shiftDay(now, n); if (Free.ok(set, at, now) && !full(at)) return { at, last: Free.last(set, at), closed }; if (!closed && Free.isDay(set, at)) closed = at; }
      return null;
    }
  };

  const api = { Free, UNITS, CATS, COLLS, BATCH, OVENS, parseNum, baseCost, unitsFor, margin, range, gas, mixer, Calc, DATE, sumDays, split, soldTotals, FIRST, balances, tallies, tallyOf, prune, clean, merge, signature };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RC = api;
})(typeof window !== 'undefined' ? window : globalThis);
