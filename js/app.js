/* الشاشات. كل نص جاي من المستخدم بيمر على esc قبل ما ينعرض. */
(function () {
  'use strict';
  const UPDATED = '2027-01-02 17:09'; // آخر تعديل على الكود (بتوقيت عمّان). غيّره مع كل نشر
  const { UNITS, CATS, parseNum } = RC;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const pos = n => typeof n === 'number' && n > 0;
  const uAr = u => u === RC.BATCH ? 'طبخة كاملة' : UNITS[u].ar;
  const EMOJI = ['🥟', '🥧', '🧀', '🥔', '🥬', '🍗', '🥩', '🍕', '🥐', '🥖', '🍞', '🫓', '🧁', '🍰', '🍪', '🎂', '🍫', '🥪', '🌯', '🧆', '🍅', '🥚', '🌽', '🥗', '🥣', '☕', '📦', '🎁'];
  const P = {
    home: '<path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10M10 19.5v-5h4v5"/>', ings: '<path d="M6 8.5h12l1 11.5H5L6 8.5ZM8 8.5V5.5a4 4 0 0 1 8 0v3M9.5 13.5h5"/>',
    recs: '<path d="M3 16.5C3 10.500 7 6.500 12 6.500s9 4 9 10c0 1-.8 1.500-1.700 1.500H4.700C3.800 18 3 17.500 3 16.500ZM8.500 11.500l1 2M12 10.500v2.200M15.500 11.500l-1 2"/>',
    offers: '<path d="M4 4.500h8l8 8-7.500 7.500-8.500-8v-7.500Z"/><circle cx="8.300" cy="8.800" r="1.300"/>', set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
    van: '<path d="M2.500 6.500h11v10h-11zM13.500 10h4l3.500 3.500v3h-7.500zM5 16.500a2 2 0 1 0 4 0M15 16.500a2 2 0 1 0 4 0"/>',
    orders: '<path d="M8 4.500H6.500A1.500 1.500 0 0 0 5 6v13a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19V6a1.500 1.500 0 0 0-1.500-1.500H16M9 3.500h6v3H9v-3ZM8.500 11h7M8.500 15h5"/>',
    days: '<path d="M4 19.500h16M7 16v-4M12 16V6M17 16v-7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z"/>',
    sun: '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.200M12 19.300v2.200M2.500 12h2.200M19.300 12h2.200M5.300 5.300l1.500 1.500M17.200 17.200l1.500 1.500M18.700 5.300l-1.500 1.500M6.800 17.200l-1.500 1.500"/>',
    cloud: '<path d="M7 18.500a4.500 4.500 0 0 1-.500-8.950A6 6 0 0 1 18 10.800a3.900 3.900 0 0 1-.500 7.700H7Z"/>', trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.200 10.500v5.500M13.800 10.500v5.500"/>',
    copy: '<rect x="8.500" y="8.500" width="11" height="11" rx="2.500"/><path d="M15.500 8.500V7A2.500 2.500 0 0 0 13 4.500H7A2.500 2.500 0 0 0 4.500 7v6A2.500 2.500 0 0 0 7 15.500h1.500"/>', edit: '<path d="M4.500 19.500l.900-4L16 4.900l3.100 3.100L8.500 18.600l-4 .900ZM13.800 7.100l3.100 3.100"/>',
    warn: '<path d="M12 4 2.800 19.500h18.400L12 4ZM12 10v4.500M12 17v.200"/>', bolt: '<path d="M13 3 5 13.500h6L10.500 21 19 10.500h-6L13 3Z"/>', flame: '<path d="M12 3c.500 3.500 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.300 1.200-3.700 2.300-5 .300 1.500 1 2.200 1.700 2.500C10.300 8.500 10.500 5.500 12 3Z"/>',
    go: '<path d="m14.500 6-6 6 6 6"/>', find: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>', phone: '<path d="M12 3.500v11M7.500 10.500l4.500 4.500 4.500-4.500M5 19.500h14"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

  /* ───── الأرقام ───── */
  const trim = (n, d) => String(+n.toFixed(d));
  const fix = n => (Math.abs(n) > 0 && Math.abs(n) < 0.01 ? n.toFixed(4) : n.toFixed(3));
  const num = s => `<bdi dir="ltr" class="n">${s}</bdi>`;
  const money = n => `${num(fix(n))}<small class="cur">د.أ</small>`;
  const qirsh = n => `${num(trim(n * 100, 2))} قرش`;
  const pc = n => num(trim(n, 1) + '%');
  const plural = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : `${num(n)} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`;
  const nProducts = n => plural(n, 'صنف واحد', 'صنفين', 'أصناف', 'صنف');

  let calc, tab = 'home', q = '', recKind = 'product';
  try { tab = sessionStorage.getItem('rc:tab') || 'home'; } catch (e) { /* عادي */ }
  const S = () => Store.db.settings;
  const recompute = () => { calc = RC.Calc(Store.db); };
  recompute();

  /* ───── رسمة المعجنة: كل شريحة = نوع كلفة، بلون ثابت لكل نوع ───── */
  function ring(groups, inner, cls = '') {
    const parts = CATS.map(c => ({ ...c, v: groups[c.id] || 0 })).filter(c => c.v > 0), sum = parts.reduce((s, c) => s + c.v, 0);
    const R = 42, C = 2 * Math.PI * R, gap = parts.length > 1 ? 2.4 : 0;
    let at = 0;
    const arcs = parts.map(c => {
      const len = c.v / sum * C, seg = `<circle r="${R}" cx="50" cy="50" stroke="var(--c-${c.id})" stroke-dasharray="${Math.max(len - gap, 0.6).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-at).toFixed(2)}"><title>${c.ar}: ${fix(c.v)} د.أ (${trim(c.v / sum * 100, 1)}%)</title></circle>`;
      at += len; return seg;
    }).join('');
    return `<div class="ring ${cls}"><svg viewBox="0 0 100 100" role="img" aria-label="توزيع التكلفة: ${parts.map(c => `${c.ar} ${trim(c.v / sum * 100, 0)}%`).join('، ') || 'فاضي'}"><circle class="track" r="${R}" cx="50" cy="50"/><g transform="rotate(-90 50 50)">${arcs}</g></svg><div class="ring-in">${inner}</div></div>`;
  }
  const dot = cat => `<i class="dot" style="--c:var(--c-${cat})"></i>`;
  function status(price, cost) {
    if (!pos(price)) return { k: 'none', t: 'بدون سعر بيع' };
    const m = RC.margin(price, cost);
    if (m < 0) return { k: 'bad', t: 'خسارة', m };
    if (m < S().mmin - 0.05) return { k: 'warn', t: 'تحت أقل ربح', m };
    if (m > S().mmax + 0.05) return { k: 'high', t: 'فوق الأعلى', m };
    return { k: 'good', t: 'ربح مناسب', m };
  }
  const pill = st => `<span class="pill ${st.k}">${st.m == null ? '' : pc(st.m) + ' · '}${st.t}</span>`;
  const issuesBox = list => list.length ? `<div class="issue">${ic('warn')}<div><b>التكلفة لسا ناقصة</b>${[...new Set(list)].map(i => `<span>${esc(i)}</span>`).join('')}</div></div>` : '';
  const gfBadge = gf => gf === 'yes' ? `<span class="pill good">${ic('check')}كل المكونات خالية غلوتن</span>` : gf === 'no' ? `<span class="pill bad">${ic('warn')}فيه مكوّن بغلوتن</span>` : '';

  /* ───── النوافذ + زر الرجوع بالموبايل ───── */
  const stack = [];
  let depth = 0, ignore = 0, hTimer = 0;
  function syncHist() {
    clearTimeout(hTimer);
    hTimer = setTimeout(() => {
      if (stack.length < depth) { ignore++; const by = stack.length - depth; depth = stack.length; history.go(by); }
      else while (depth < stack.length) { depth++; history.pushState({ d: depth }, ''); }
    }, 0);
  }
  addEventListener('popstate', () => {
    if (ignore) { ignore--; return; }
    if (depth) depth--;
    const top = stack.at(-1);
    if (top) top.ask();
    syncHist();
  });
  function sheet({ title, body, foot = '', cls = '', onInput, onAct, render, dirty, onClose }) {
    const d = document.createElement('dialog');
    d.className = 'sheet ' + cls; d.tabIndex = -1;
    d.innerHTML = `<div class="sheet-h"><h2>${title}</h2><button class="ib" data-x aria-label="إغلاق">${ic('x')}</button></div><div class="sheet-b">${body || ''}</div>${foot ? `<div class="sheet-f">${foot}</div>` : ''}`;
    document.body.append(d);
    const s = {
      el: d, body: $('.sheet-b', d), foot: $('.sheet-f', d), result: undefined,
      close(res) {
        const i = stack.indexOf(s);
        if (i < 0) return;
        stack.splice(i, 1); syncHist();
        if (d.open) d.close();
        d.classList.add('gone'); d.remove();
        document.body.classList.toggle('locked', !!stack.length);
        if (onClose) onClose(res);
      },
      async ask() { if (dirty && dirty()) { if (await confirmBox('تطلع بدون حفظ؟', 'التعديلات اللي عملتها رح تروح.', 'اطلع بدون حفظ', true)) s.close(); } else s.close(); },
      draw() { if (render) s.body.innerHTML = render(); }
    };
    d.addEventListener('cancel', e => { e.preventDefault(); s.ask(); });
    d.addEventListener('close', () => { if (stack.includes(s)) s.close(); });
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('[data-x]')) return s.ask();
      const b = e.target.closest('[data-act]');
      if (b && onAct && onAct(b.dataset.act, b, s) !== false) e.stopPropagation();
    });
    d.addEventListener('input', e => { tidy(e.target); if (onInput) onInput(e.target, s); });
    s.draw(); stack.push(s); d.showModal(); d.focus(); document.body.classList.add('locked'); syncHist();
    return s;
  }
  const confirmBox = (title, text, yes, danger) => new Promise(res => {
    sheet({ title: esc(title), cls: 'small', body: `<p>${esc(text)}</p>`, foot: `<button class="btn ${danger ? 'danger' : 'main'}" data-act="yes">${esc(yes)}</button><button class="btn" data-act="no">لا، ارجع</button>`, onAct: (a, b, s) => s.close(a === 'yes'), onClose: r => res(!!r) });
  });
  let tTimer = 0;
  function toast(html) {
    const t = $('#toast');
    if (t.hidePopover && t.matches(':popover-open')) t.hidePopover();
    t.innerHTML = html;
    if (t.showPopover) t.showPopover();
    clearTimeout(tTimer); tTimer = setTimeout(() => { if (t.hidePopover && t.matches(':popover-open')) t.hidePopover(); }, 3600);
  }
  /* ───── مين عم يكتب؟ أول حفظ على الجهاز بيسأل عن الاسم، وبعدها بيكمّل الحفظ لحاله ───── */
  const Me = Store.Me;
  let lastBtn = null;
  document.addEventListener('click', e => { lastBtn = e.target.closest('[data-act]') || lastBtn; }, true);
  // كل اللي انكتب اسمهم قبل، من أي جهاز. نفس الشخص من كم متصفح = نفس الاسم، وكل متصفح إله رقمه
  const people = () => { const m = new Map(); [S().pa, S().pb, Me.name, ...[...calc.live('log')].sort((a, b) => b.u - a.u).map(l => l.by), ...calc.live('days').map(d => d.cb), ...calc.live('pays').map(d => d.cb)].forEach(n => { if (n && !m.has(norm(n))) m.set(norm(n), n); }); return [...m.values()].slice(0, 12); };
  function meSheet(after) {
    const known = people();
    let fresh = !known.length;
    const done = (n, s) => { const was = Me.name; if (n !== was) Me.rename(n); s.close(); if (n !== was) toast(was ? `صار الحساب ${esc(n)}` : `أهلين ${esc(n)}`); if (after) after(); };
    sheet({
      title: Me.name ? 'تبديل الحساب' : 'مين إنت؟', cls: 'small',
      render: () => fresh ? `<label class="fld"><span>اكتب اسمك</span><span class="box"><input data-me maxlength="40" autocomplete="off" enterkeyhint="done"></span><small>بينكتب جنب كل إشي بتسجّله، عشان تعرفوا مين كتب شو.</small></label><button class="btn main wide" data-act="ok">حفظ</button>${known.length ? '<button class="btn wide" data-act="back">رجوع للأسماء</button>' : Sync.on ? '' : '<button class="btn wide" data-act="code">مسجّلين من قبل؟ ادخل برمز المزامنة</button>'}`
        : `<p class="note">${Me.name ? `هالجهاز هلأ باسم <b>${esc(Me.name)}</b>. مين رح يسجّل من هلأ؟` : 'اختار اسمك مرة وحدة، وبيضل محفوظ على هالجهاز.'}</p><div class="people">${known.map(n => `<button type="button" data-act="name" data-v="${esc(n)}" ${n === Me.name ? 'aria-current="true"' : ''}><i>${esc([...n][0])}</i><b>${esc(n)}</b>${n === Me.name ? ic('check') : ic('go')}</button>`).join('')}</div><button class="btn add" data-act="new">${ic('plus')}أنا شخص جديد</button>`,
      onAct(a, b, s) {
        if (a === 'name') done(b.dataset.v, s);
        if (a === 'new' || a === 'back') { fresh = a === 'new'; s.draw(); if (fresh) $('[data-me]', s.el).focus(); }
        if (a === 'code') { s.close(); joinSheet(); }
        if (a === 'ok') {
          const n = $('[data-me]', s.el).value.trim(), same = known.find(k => norm(k) === norm(n));
          if (!n) return toast('اكتب الاسم');
          if (same) { toast(`«${esc(same)}» موجود. إذا هو إنت، اختاره من الأسماء. وإذا شخص ثاني، ميّز الاسم`); return; }
          done(n, s);
        }
      }
    });
  }
  // متصفح جديد: بيسأل أول ما يفتح. بعدها الاسم ثابت لحد «تبديل الحساب»
  function askMe() { if (!Me.name && !stack.length && (tab === 'days' || people().length)) meSheet(draw); }
  function save(fn) { if (!Me.name) { const b = lastBtn; meSheet(() => { if (b && b.isConnected) b.click(); }); return false; } try { fn(); return true; } catch (e) { console.error(e); toast('ما انحفظ: ذاكرة المتصفح مليانة أو مسكّرة'); return false; } }

  /* ───── الحقول ───── */
  function tidy(el) { // أرقام عربية وفواصل ← أرقام واضحة وقت الكتابة
    if (el.inputMode !== 'decimal') return;
    let v = el.value.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0).replace(/[٫,،]/g, '.').replace(/[^\d.]/g, '');
    const i = v.indexOf('.');
    if (i >= 0) v = v.slice(0, i + 1) + v.slice(i + 1).replace(/\./g, '');
    if (v !== el.value) el.value = v;
  }
  const nInput = (f, val, x = '') => `<input class="num" type="text" inputmode="decimal" autocomplete="off" data-f="${f}" value="${val == null ? '' : val}" ${x}>`;
  const field = (label, f, val, { suf = '', hint = '', ph = '' } = {}) => `<label class="fld"><span>${label}</span><span class="box">${nInput(f, val, `placeholder="${ph}"`)}${suf ? `<em>${suf}</em>` : ''}</span>${hint ? `<small>${hint}</small>` : ''}</label>`;
  const unitSel = (f, val, list) => `<select data-f="${f}" aria-label="الوحدة">${list.map(u => `<option value="${u}" ${u === val ? 'selected' : ''}>${uAr(u)}</option>`).join('')}</select>`;
  const seg = (f, val, opts) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button type="button" data-act="seg" data-k="${f}" data-v="${v}" aria-pressed="${v === val}">${t}</button>`).join('')}</div>`;
  const setSeg = b => $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b));
  const emojiRow = cur => `<div class="emojis" role="group" aria-label="الأيقونة">${EMOJI.map(e => `<button type="button" data-act="emoji" data-v="${e}" aria-pressed="${e === cur}">${e}</button>`).join('')}</div>`;

  /* ───── الرئيسية ───── */
  const quick = { p: 4, q: 300, unit: 'g', use: 20, uunit: 'g' };
  function quickCost() {
    const per = RC.baseCost({ price: quick.p, qty: quick.q, unit: quick.unit });
    return per == null || quick.use == null || UNITS[quick.unit].dim !== UNITS[quick.uunit].dim ? null : per * quick.use * UNITS[quick.uunit].f;
  }
  function quickOut() {
    const c = quickCost();
    $('#qOut').innerHTML = c == null ? '<span class="dim">عبّي الأرقام</span>' : `${money(c)}<span class="q">${qirsh(c)} على الحبة</span>`;
  }
  const vHome = () => {
    const db = Store.db, prods = calc.live('recs').filter(r => r.kind === 'product').map(r => ({ r, c: calc.recipe(r.id) }));
    const ok = prods.filter(p => !p.c.issues.length), priced = ok.filter(p => pos(p.r.price));
    const avg = priced.length ? priced.reduce((s, p) => s + RC.margin(p.r.price, p.c.unit), 0) / priced.length : null;
    const look = prods.map(p => ({ ...p, st: p.c.issues.length ? { k: 'warn', t: 'تكلفة ناقصة' } : status(p.r.price, p.c.unit) })).filter(p => ['bad', 'warn', 'none'].includes(p.st.k)).sort((a, b) => (a.st.m ?? 0) - (b.st.m ?? 0));
    const gasOk = RC.gas(db.settings).minute != null, empty = !calc.live('ings').length && !prods.length;
    const best = [...priced].sort((a, b) => (b.r.price - b.c.unit) - (a.r.price - a.c.unit)).slice(0, 3);
    return `${ordersCard()}<section class="hero"><h1>كم بتكلّف الحبة؟</h1>
      <p class="mad">اشتريت ${nInput('q', quick.q, 'aria-label="كمية الشراء"')} ${unitSel('unit', quick.unit, Object.keys(UNITS))} بـ ${nInput('p', quick.p, 'aria-label="سعر الشراء بالدينار"')} دينار، وبحط على الحبة ${nInput('use', quick.use, 'aria-label="الكمية بالحبة"')} ${unitSel('uunit', quick.uunit, RC.unitsFor({ unit: quick.unit }))}</p>
      <div class="hero-out" id="qOut" aria-live="polite"></div>
      <button class="btn on-hero" data-act="quick-save">${ic('plus')}احفظها كمكوّن</button></section>
      ${empty ? `<section class="card start"><h2>ثلاث خطوات وبس</h2><ol><li><b>شو حطيت؟</b><span>كل مكوّن: كم حطيت منه، وبكم اشتريته.</span></li><li><b>كم حبة طلعت؟</b><span>عدّ الحبات اللي طلعت من الطبخة.</span></li><li><b>النتيجة</b><span>كلفة الحبة بالضبط، واقتراح بكم تبيعها.</span></li></ol>
        <div class="row"><button class="btn main" data-act="new-batch">${ic('plus')}ابدأ أول طبخة</button><button class="btn" data-act="demo">جرّب مثال جاهز</button></div></section>` : `<button class="btn main wide" data-act="new-batch">${ic('plus')}طبخة جديدة</button>`}
      ${gasOk ? '' : `<button class="card gascta" data-act="gas"><span class="blob">${ic('flame')}</span><span><b>عرّفني على جرة الغاز</b><small>سعرها ووزنها ونوع فرنك، وبيصير الغاز محسوب بالتقدير على كل حبة.</small></span>${ic('go')}</button>`}
      ${empty ? '' : `<section class="stats"><div class="card"><small>متوسط الربح من سعر البيع</small><strong>${avg == null ? '—' : pc(avg)}</strong></div><div class="card"><small>أصناف محسوبة</small><strong>${num(ok.length + '/' + prods.length)}</strong></div></section>
      ${look.length ? `<h2 class="sec">بدها انتباهك</h2><div class="card list">${look.slice(0, 6).map(p => `<button data-act="open-rec" data-id="${p.r.id}"><span class="em">${esc(p.r.emoji)}</span><b>${esc(p.r.name)}</b>${pill(p.st)}</button>`).join('')}</div>` : ''}
      ${best.length ? `<h2 class="sec">أكثر أصناف بتربّح بالحبة</h2><div class="card list">${best.map(p => `<button data-act="open-rec" data-id="${p.r.id}"><span class="em">${esc(p.r.emoji)}</span><b>${esc(p.r.name)}</b><span class="prof">${money(p.r.price - p.c.unit)}</span></button>`).join('')}</div>` : ''}`}
      ${demoBar()}`;
  };
  /* ───── الطلبيات: تاريخ وملاحظة، وعروض اختياري. بلا حساب. «خلصت» بتشيلها من الحالية وبتضل تحت ───── */
  let doneOpen = false;
  const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const current = () => calc.live('orders').filter(o => !o.done).sort((a, b) => (a.at || '9') < (b.at || '9') ? -1 : (a.at || '9') > (b.at || '9') ? 1 : a.c - b.c); // الأقرب موعد أول
  const dueTxt = at => !at ? 'بدون تاريخ' : at === today() ? 'اليوم' : at === tomorrow() ? 'بكرا' : dayAr(at);
  const orderTxt = o => `${o.free ? `<span class="frt">${ic('van')}توصيل مجاني</span>` : ''}${o.items.length ? `<span class="oit">${o.items.map(i => `<b>${esc(i.emoji)} ${esc(i.name)} × ${num(trim(i.qty, 2))}</b>`).join('')}</span>` : ''}${o.tx ? `<span>${esc(o.tx)}</span>` : ''}`;
  /* التوصيل المجاني: يوم ثابت بالأسبوع، وآخر موعد للطلب قبله */
  const Free = RC.Free, before = n => n === 0 ? 'بنفس اليوم' : `قبل ${plural(n, 'يوم', 'يومين', 'أيام', 'يوم')}`;
  const leftTxt = at => { const n = Math.round((Date.parse(at) - Date.parse(today())) / 864e5); return n === 0 ? 'اليوم آخر يوم' : n === 1 ? 'باقي لبكرا' : `باقي ${plural(n, 'يوم', 'يومين', 'أيام', 'يوم')}`; };
  // اللي خلصت بتضل محسوبة من العدد: أخذت محلها بهاليوم
  const freeCount = (at, but) => calc.live('orders').filter(o => o.free && o.at === at && o.id !== but).length;
  const isFull = (at, but) => !!S().fmax && freeCount(at, but) >= S().fmax;
  const orders = n => plural(n, 'طلبية وحدة', 'طلبيتين', 'طلبيات', 'طلبية');
  function freeCard() {
    const s = S(), f = Free.next(s, today(), isFull);
    if (!f && s.fm === 'once' && s.fo >= today()) return `<section class="card free"><div class="frh">${ic('van')}<div><b>التوصيل المجاني: ${dayAr(s.fo)}</b><p>${isFull(s.fo) ? `اكتمل العدد: ${orders(freeCount(s.fo))}.` : `تسكّر التسجيل. آخر موعد كان ${dayAr(Free.last(s, s.fo))}.`}</p></div></div><div class="row"><button class="btn" data-act="free">${ic('edit')}تعديل</button></div></section>`;
    if (!f) return `<button class="card gascta" data-act="free"><span class="blob">${ic('van')}</span><span><b>عندك يوم توصيل مجاني؟</b><small>حدد اليوم، وقبل كم يوم لازم ينطلب.</small></span>${ic('go')}</button>`;
    const n = freeCount(f.at);
    return `<section class="card free"><div class="frh">${ic('van')}<div><b>التوصيل المجاني: ${dayAr(f.at)}</b>${s.fm === 'week' ? '<small>كل أسبوع</small>' : ''}<p>آخر موعد للطلب ${dayAr(f.last)} <span class="left">${leftTxt(f.last)}</span></p>${s.fmax ? `<div class="cap"><div class="bar"><i style="width:${Math.min(100, n / s.fmax * 100).toFixed(1)}%"></i></div><small>انحجز ${num(n + '/' + s.fmax)}، باقي محل لـ${orders(s.fmax - n)}</small></div>` : n ? `<small>انسجّل عليه ${orders(n)}.</small>` : ''}${f.closed ? `<small>${dayAr(f.closed)} ${isFull(f.closed) ? 'اكتمل عدده' : 'تسكّر تسجيله'}.</small>` : ''}</div></div>
      <div class="row"><button class="btn" data-act="free-copy">${ic('copy')}انسخ للزباين</button><button class="btn" data-act="free">${ic('edit')}تعديل</button></div></section>`;
  }
  async function freeCopy() {
    const f = Free.next(S(), today(), isFull); if (!f) return;
    const plain = h => { const e = document.createElement('i'); e.innerHTML = h; return e.textContent; };
    try { await navigator.clipboard.writeText(`🚚 التوصيل المجاني يوم ${plain(dayAr(f.at))}\nآخر موعد للطلب: ${plain(dayAr(f.last))}`); toast('انتسخت. الصقها بالواتساب'); } catch (e) { toast('ما زبط النسخ'); }
  }
  function freeSheet() {
    const s0 = S(), d = { fm: s0.fm, fo: s0.fo >= today() ? s0.fo : '', fd: [...s0.fd], fdn: s0.fdn, fmax: s0.fmax }, was = JSON.stringify(d);
    let badMax = false;
    const how = () => d.fm === 'week' ? `<div class="fld"><span>أي يوم بالأسبوع؟</span><div class="chips">${WEEK.map((t, i) => `<button type="button" data-act="wd" data-v="${i}" aria-pressed="${d.fd.includes(i)}">${t}</button>`).join('')}</div><small>بيتكرر كل أسبوع، وبتقدر تختار أكثر من يوم.</small></div>`
      : `<label class="fld"><span>أي يوم؟</span><span class="box"><input type="date" data-fo min="${today()}" value="${d.fo}"></span><small>هاليوم بس، وبعده بيتوقف لحاله.</small></label>`;
    const out = () => { if (!Free.on(d)) return '<span class="dim">اختار اليوم.</span>'; if (d.fdn == null) return '<span class="dim">اكتب عدد الأيام.</span>'; const f = Free.next(d, today()); if (!f) return `<span class="amber">آخر موعد للطلب بيطلع ${dayAr(Free.last(d, d.fo))}، يعني فات. اختار يوم أبعد أو قلل الأيام.</span>`; return `<div><small>اللي بيطلب اليوم</small>مجاني ${dayAr(f.at)}</div><div><small>آخر موعد لهاليوم</small>${dayAr(f.last)}</div>`; };
    sheet({
      title: 'التوصيل المجاني', dirty: () => JSON.stringify(d) !== was,
      body: `${seg('fm', d.fm, [['once', 'مرة وحدة'], ['week', 'دوري كل أسبوع']])}<div data-how>${how()}</div>
        ${field('لازم ينطلب قبله بكم يوم؟', 'fdn', d.fdn, { suf: 'يوم', hint: 'مثلاً 2: التوصيل الخميس، وآخر موعد للطلب الثلاثاء.' })}${field('أقصى عدد طلبيات باليوم المجاني (اختياري)', 'fmax', d.fmax, { suf: 'طلبية', ph: 'بلا حد', hint: 'لما يكتمل العدد، الطلبية الجديدة بتنحفظ بس مش مجاني.' })}<div class="calcbar" data-out aria-live="polite">${out()}</div>`,
      foot: `${Free.on(s0) ? `<button class="btn" data-act="stop">وقّفه</button>` : ''}<button class="btn main" data-act="save">حفظ</button>`,
      onInput(el, s) { if (el.matches('[data-fo]')) d.fo = el.value; else if (el.dataset.f === 'fdn') { const n = parseNum(el.value); d.fdn = Number.isInteger(n) && n <= 30 ? n : null; } else if (el.dataset.f === 'fmax') { const n = parseNum(el.value); badMax = !!el.value.trim() && !(Number.isInteger(n) && n > 0 && n <= 999); d.fmax = el.value.trim() && !badMax ? n : null; } $('[data-out]', s.el).innerHTML = out(); },
      onAct(a, b, s) {
        if (a === 'wd') { const v = +b.dataset.v, on = d.fd.includes(v); d.fd = on ? d.fd.filter(x => x !== v) : [...d.fd, v].sort(); b.setAttribute('aria-pressed', String(!on)); $('[data-out]', s.el).innerHTML = out(); }
        if (a === 'seg') { d.fm = b.dataset.v; setSeg(b); $('[data-how]', s.el).innerHTML = how(); $('[data-out]', s.el).innerHTML = out(); }
        if (a === 'stop') { if (save(() => Store.commit([['settings', { fm: 'once', fo: '', fd: [], fmax: null }]]))) { s.close(); draw(); toast('توقّف التوصيل المجاني'); } }
        if (a !== 'save') return;
        if (!Free.on(d)) return toast(d.fm === 'week' ? 'اختار يوم واحد على الأقل' : 'اختار اليوم');
        if (d.fdn == null) return toast('عدد الأيام لازم يكون من 0 لـ 30');
        if (badMax) return toast('أقصى عدد لازم يكون رقم من 1 لـ 999، أو فاضي بلا حد');
        if (!Free.next(d, today())) return toast('آخر موعد للطلب فات. اختار يوم أبعد أو قلل الأيام');
        if (save(() => Store.commit([['settings', d]]))) { s.close(); draw(); toast('انحفظ يوم التوصيل المجاني'); }
      }
    });
  }
  function vOrders() {
    const now = current(), done = calc.live('orders').filter(o => o.done).sort((a, b) => b.done - a.done), days = [...new Set(now.map(o => o.at))];
    return `<div class="ph"><h1>الطلبيات</h1><button class="btn main" data-act="new-order">${ic('plus')}طلبية</button></div>
      ${freeCard()}
      ${now.length ? days.map(at => `<h2 class="sec ${at && at < today() ? 'late' : ''}"><span>${dueTxt(at)}${at && at < today() ? ' · فات موعدها' : ''}</span></h2><div class="card orders">${now.filter(o => o.at === at).map(o => `<div class="ord"><button class="otx" data-act="edit-order" data-id="${o.id}" aria-label="تعديل الطلبية">${orderTxt(o)}<small>${esc(o.cb || 'بدون اسم')} · ${stampAr(o.c)}</small></button><button class="btn sm" data-act="order-done" data-id="${o.id}">${ic('check')}خلصت</button></div>`).join('')}</div>`).join('') : none('ما في طلبيات هلق', 'اكبس «طلبية» واكتب التاريخ وشو بدهم.')}
      ${done.length ? `<details class="card odone" ${doneOpen ? 'open' : ''}><summary>خلصت ${num(done.length)}</summary>${done.slice(0, 30).map(o => `<div class="ord"><div class="otx">${orderTxt(o)}<small>خلّصها ${esc(o.by || 'بدون اسم')} · ${stampAr(o.done)}</small></div><button class="btn sm" data-act="order-back" data-id="${o.id}">رجّعها</button></div>`).join('')}</details>` : ''}`;
  }
  // بالرئيسية: تذكير بسطر واحد، بس لو في طلبيات
  function ordersCard() {
    const now = current(); if (!now.length) return '';
    const due = now.filter(o => o.at && o.at <= today()).length;
    return `<button class="card gascta" data-act="tab" data-v="orders"><span class="blob">${ic('orders')}</span><span><b>${plural(now.length, 'طلبية وحدة', 'طلبيتين', 'طلبيات', 'طلبية')}</b><small>${due ? `${num(due)} منهم لليوم أو فات موعدها.` : `أقرب وحدة: ${dueTxt(now[0].at)}.`}</small></span>${ic('go')}</button>`;
  }
  const order = id => calc.live('orders').find(o => o.id === id);
  function setDone(id, on) {
    const o = order(id); if (!o) return;
    if (save(() => Store.put('orders', { ...o, done: on ? Date.now() : 0 }))) toast(on ? 'خلصت. بتلاقيها تحت «خلصت»' : 'رجعت للطلبيات الحالية');
  }
  function editOrder(id) {
    const old = id && order(id); if (id && !old) return;
    const d = structuredClone(old || { id: Store.uid(), at: today(), tx: '', items: [], done: 0 }), was = JSON.stringify(d);
    const items = () => d.items.map((it, i) => `<div class="line it nocost"><b class="grow"><span class="em">${esc(it.emoji)}</span>${esc(it.name)}</b><span class="step"><button type="button" class="ib" data-act="dec" data-i="${i}" aria-label="نقّص">−</button>${nInput(`items.${i}.qty`, it.qty, 'aria-label="العدد"')}<button type="button" class="ib" data-act="inc" data-i="${i}" aria-label="زيد">+</button></span><button type="button" class="ib" data-act="rm" data-i="${i}" aria-label="شيل">${ic('trash')}</button></div>`).join('');
    const redraw = s => { $('[data-items]', s.el).innerHTML = items(); };
    // الموعد اللي ما تغيّر بيضل على حاله، حتى لو تغيّرت إعدادات اليوم المجاني بعدها. موعد جديد = محسوب من اليوم
    let asked = false; // كبس «خليها على المجاني» بإيده: بينحسب من جديد حتى لو التاريخ نفسه (فضي محل مثلاً)
    const isFree = () => old && old.at === d.at && !asked ? !!old.free : Free.ok(S(), d.at, today()) && !isFull(d.at, d.id);
    const freeBox = () => {
      const f = Free.next(S(), today(), isFull);
      if (isFree()) return `<p class="frn ok">${ic('check')}<span>توصيل مجاني ${dayAr(d.at)}.</span></p>`;
      const miss = Free.isDay(S(), d.at) && d.at >= today() ? Free.ok(S(), d.at, today()) ? `<span>اكتمل عدد المجاني ليوم ${dayAr(d.at)} (${num(S().fmax)}).</span>` : `<span>فات موعد المجاني ليوم ${dayAr(d.at)}. آخر يوم للطلب كان ${dayAr(Free.last(S(), d.at))}.</span>` : '';
      return f || miss ? `<div class="frn ${miss ? 'no' : ''}">${miss}${f ? `<button type="button" class="btn sm" data-act="to-free" data-v="${f.at}">${ic('van')}<span>خليها على المجاني، ${dayAr(f.at)}</span></button>` : ''}</div>` : '';
    };
    const when = () => dateFld(d.at, true), freeDraw = s => { $('[data-free]', s.el).innerHTML = freeBox(); };
    sheet({
      title: old ? 'تعديل الطلبية' : 'طلبية جديدة', dirty: () => JSON.stringify(d) !== was,
      body: `<div class="fld"><span>إيمتى؟</span></div><div data-when>${when()}</div><div data-free>${freeBox()}</div>
        <label class="fld"><span>الملاحظة</span><span class="box"><textarea data-tx rows="4" maxlength="1000" placeholder="لمين وشو بدهم">${esc(d.tx)}</textarea></span></label>
        <div data-items>${items()}</div><button type="button" class="btn add" data-act="add">${ic('offers')}اختار من العروض (اختياري)</button>`,
      foot: `${old ? `<button class="btn ghost" data-act="del" aria-label="حذف">${ic('trash')}</button>` : ''}<button class="btn main" data-act="save">حفظ</button>`,
      onInput(el, s) { if (el.matches('[data-at]')) { d.at = el.value; freeDraw(s); } else if (el.matches('[data-tx]')) d.tx = el.value; else if (el.dataset.f) d.items[+el.dataset.f.split('.')[1]].qty = parseNum(el.value); },
      async onAct(a, b, s) {
        const i = +b.dataset.i;
        if (a === 'seg') { dateAct(b, d); freeDraw(s); }
        if (a === 'to-free') { asked = true; d.at = b.dataset.v; $('[data-when]', s.el).innerHTML = when(); freeDraw(s); }
        if (a === 'inc' || a === 'dec') { const it = d.items[i]; it.qty = Math.max(1, (it.qty || 0) + (a === 'inc' ? 1 : -1)); $('input', b.parentNode).value = it.qty; }
        if (a === 'rm') { d.items.splice(i, 1); redraw(s); }
        if (a === 'add') pickSold((t, x) => { const e = d.items.find(k => k.id === x), o = calc.live('offers').find(k => k.id === x); if (e) e.qty = (e.qty || 0) + 1; else d.items.push({ id: x, name: o.name, emoji: o.emoji, qty: 1 }); redraw(s); }, { title: 'أي عرض؟', only: true });
        if (a === 'del' && await confirmBox('حذف الطلبية؟', 'لو خلصت، اكبس «خلصت» أحسن من الحذف.', 'احذف', true)) { if (save(() => Store.del('orders', d.id))) { s.close(); toast('انحذفت'); } }
        if (a !== 'save') return;
        d.tx = d.tx.trim();
        if (!d.tx && !d.items.length) return toast('اكتب الملاحظة أو اختار عرض');
        if (!RC.DATE.test(d.at)) return toast('اختار التاريخ');
        if (d.items.some(k => !pos(k.qty))) return toast('اكتب عدد كل عرض');
        d.free = isFree() ? 1 : 0;
        const live = old && order(old.id); // ممكن تكون خلصت من جهاز ثاني والنافذة مفتوحة
        if (save(() => Store.put('orders', live ? { ...live, at: d.at, free: d.free, tx: d.tx, items: d.items } : d))) { s.close(); toast('انحفظت الطلبية'); }
      }
    });
    if (!old) $('dialog[open]:last-of-type textarea').focus();
  }
  const demoBar = () => RC.COLLS.some(c => calc.live(c).some(x => x.demo)) ? `<div class="card demo"><span>في بيانات مثال، وأسعارها من عندي مش حقيقية.</span><button class="btn sm" data-act="demo-clear">امسح المثال</button></div>` : '';

  /* ───── القوائم ───── */
  const norm = s => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْ]/g, '');
  const hit = x => norm(x.name).includes(norm(q.trim()));
  const head = (title, act, label) => `<div class="ph"><h1>${title}</h1><button class="btn main" data-act="${act}">${ic('plus')}${label}</button></div><label class="search">${ic('find')}<input type="search" id="q" placeholder="دوّر بالاسم" value="${esc(q)}" aria-label="بحث"></label>`;
  const none = (t, s) => `<div class="empty"><div class="ring"><svg viewBox="0 0 100 100"><circle class="track dash" r="42" cx="50" cy="50"/></svg></div><b>${t}</b><p>${s}</p></div>`;
  const perUnit = i => { // السعر بالكيلو/اللتر/الحبة + بالغرام/المل
    const b = RC.baseCost(i), dim = UNITS[i.unit].dim;
    return b == null ? '<span class="pill warn">بدون سعر</span>' : dim === 'c' ? `${money(b)}<small>للحبة</small>` : `${money(b * 1000)}<small>${dim === 'w' ? 'للكيلو' : 'للتر'}</small>`;
  };
  function lIngs() {
    const all = calc.live('ings').filter(hit).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    if (!all.length) return none(q ? 'ما في مكوّن بهالاسم' : 'ما في مكونات لسا', q ? 'جرّب كلمة ثانية، أو ضيفه جديد.' : 'ابدأ بالطحين والجبنة: الكمية اللي اشتريتها وسعرها.');
    return CATS.map(c => [c, all.filter(i => i.cat === c.id)]).filter(x => x[1].length).map(([c, l]) => `<h2 class="sec">${dot(c.id)}${c.ar}</h2><div class="card list ings">${l.map(i => `<button data-act="edit-ing" data-id="${i.id}"><span class="grow"><b>${esc(i.name)}</b><small>${i.price == null || !pos(i.qty) ? '' : `${num(trim(i.qty, 3))} ${UNITS[i.unit].ar} بـ ${num(trim(i.price, 3))} د.أ`}${pos(i.waste) ? ` · هدر ${pc(i.waste)}` : ''}${i.gf === 'no' ? ' · <em class="red">فيه غلوتن</em>' : ''}</small></span><span class="per">${perUnit(i)}</span></button>`).join('')}</div>`).join('');
  }
  function lRecs() {
    const all = calc.live('recs').filter(r => r.kind === recKind && hit(r)).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    if (!all.length) return none(q ? 'ما في صنف بهالاسم' : recKind === 'base' ? 'ما في تحضيرات لسا' : 'ما في أصناف لسا', recKind === 'base' ? 'العجينة أو الحشوة اللي بتدخل بأكثر من صنف: احسبها مرة، وكل الأصناف بتاخد سعرها.' : 'معجنة البطاطا، السبانخ، الجبنة: كل وحدة بوصفتها.');
    return `<div class="grid">${all.map(r => {
      const c = calc.recipe(r.id), bad = c.issues.length, st = bad ? { k: 'warn', t: 'تكلفة ناقصة' } : r.kind === 'base' ? null : status(r.price, c.unit), rg = !bad && r.kind === 'product' ? RC.range(c.unit, S()) : null;
      return `<button class="card prod" data-act="open-rec" data-id="${r.id}">${ring(c.groups, esc(r.emoji))}<span class="grow"><b>${esc(r.name)}</b><span class="cost">${r.kind === 'base' ? baseUnit(r, c) : money(c.unit)}</span>${st ? pill(st) : ''}${rg ? `<small>البيع: ${num(rg.low.toFixed(2))} إلى ${num(rg.high.toFixed(2))} د.أ</small>` : ''}</span>${pos(r.price) && r.kind === 'product' ? `<span class="tag">${num(r.price.toFixed(2))}<small>د.أ</small></span>` : ''}</button>`;
    }).join('')}</div>`;
  }
  const baseUnit = (r, c) => { const d = UNITS[r.yunit]; return d.dim === 'c' ? `${money(c.unit)} <small>للحبة</small>` : `${money(c.unit / d.f * 1000)} <small>${d.dim === 'w' ? 'للكيلو' : 'للتر'}</small>`; };
  function lOffers() {
    const all = calc.live('offers').filter(hit);
    if (!all.length) return none(q ? 'ما في عرض بهالاسم' : 'ما في عروض لسا', 'اجمع أصناف مع بعض، وشوف كم بيكلّفك العرض وكم أقل سعر بتقدر تنزله.');
    return `<div class="grid">${all.map(o => {
      const c = calc.offer(o), st = c.issues.length ? { k: 'warn', t: 'تكلفة ناقصة' } : status(o.price, c.total);
      return `<button class="card prod" data-act="open-offer" data-id="${o.id}">${ring(c.groups, esc(o.emoji))}<span class="grow"><b>${esc(o.name)}</b><small>${c.items.map(i => `${num(i.qty == null ? '؟' : trim(i.qty, 2))} ${esc(i.name)}`).join(' + ')}</small><span class="cost">${money(c.total)}</span>${pill(st)}</span>${pos(o.price) ? `<span class="tag">${num(o.price.toFixed(2))}<small>د.أ</small></span>` : ''}</button>`;
    }).join('')}</div>`;
  }
  /* ───── الأرباح: تسجيل كل يوم، ومجموع الشهر، وحصة كل شريك ───── */
  const pad = n => String(n).padStart(2, '0'), today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
  const WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const dayAr = d => { const [y, m, n] = d.split('-').map(Number); return `${WEEK[new Date(y, m - 1, n).getDay()]} ${num(n)} ${MONTHS[m - 1]}`; };
  const stampAr = u => { const d = new Date(u); return `${num(d.getDate() + '/' + (d.getMonth() + 1))} ${num(d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }))}`; };
  const dateOf = u => { const d = new Date(u); return num(`${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`); };
  let back = 0; // كم حسبة لورا. 0 = الحالية
  const partners = (s = S()) => [{ name: s.pa || 'الشريك الأول', pct: 100 - s.pbp, k: 'a' }, { name: s.pb || 'الشريك الثاني', pct: s.pbp, k: 'b' }];
  const netTxt = n => n < 0 ? `<span class="red">${money(-n)} خسارة</span>` : `<span class="prof">${money(n)}</span>`;
  const shares = (net, set = S()) => { const sh = RC.split(net, set.pbp); return partners(set).map(p => ({ ...p, v: sh[p.k] })); };
  // الحسبات اللي فيها كتابات + الحالية، من الأحدث للأقدم
  function book() {
    const all = RC.tallies(Store.db), m = new Map(all.map(t => [t.id, { days: [], pays: [] }]));
    ['days', 'pays'].forEach(c => calc.live(c).forEach(d => { const id = RC.tallyOf(Store.db, d, all); if (id) m.get(id)[c].push(d); }));
    return all.map((t, i) => ({ ...t, last: i === all.length - 1, ...m.get(t.id) })).filter(t => t.last || t.days.length || t.pays.length).reverse()
      .map(t => { const set = t.last ? S() : t.by; return { ...t, set, sum: RC.sumDays(t.days), bal: RC.balances(t, t.days, t.pays, set.pbp) }; });
  }
  const who = d => `<small class="who">${esc(d.cb || 'بدون اسم')} · ${stampAr(d.c)}${d.u > d.c + 1000 ? ` · عدّلها ${esc(d.by || 'بدون اسم')} ${stampAr(d.u)}` : ''}</small>`;
  const newest = (x, y) => x.at < y.at ? 1 : x.at > y.at ? -1 : y.c - x.c;
  function partnerCard(p, b, last) {
    const due = b.share + b.carry, w = due > 0 ? Math.min(100, b.taken / due * 100) : 0;
    return `<section class="card part"><div class="pt"><span><b>${esc(p.name)}</b><small>${pc(p.pct)} من الربح</small></span><span class="left"><small>${b.left < 0 ? 'أخد زيادة' : 'الباقي'}</small><strong class="${b.left < 0 ? 'red' : ''}">${money(Math.abs(b.left))}</strong></span></div>
      <div class="bar" role="img" aria-label="انأخد ${trim(w, 0)}%"><i style="width:${w.toFixed(1)}%"></i></div>
      <div class="pt sub"><span>الحصة ${money(b.share)}${b.carry ? `<br>من الحسبة اللي قبل ${money(b.carry)}` : ''}</span><span>انأخد ${money(b.taken)}</span></div>
      ${last ? `<button class="btn wide" data-act="new-pay" data-id="${p.k}">${ic('plus')}سجّل دفعة لـ${esc(p.name)}</button>` : ''}</section>`;
  }
  function vDays() {
    const bk = book(); back = Math.max(0, Math.min(back, bk.length - 1));
    const T = bk[back], t = T.sum, list = [...T.days].sort(newest), pays = [...T.pays].sort(newest), named = S().pa && S().pb, ps = partners(T.set), nm = Object.fromEntries(ps.map(p => [p.k, p.name]));
    const byDay = [...new Set(list.map(d => d.at))], from = byDay.length ? dateOf(new Date(byDay.at(-1) + 'T12:00').getTime()) : '', empty = !list.length && !pays.length;
    const did = T.last && list.some(d => d.at === today());
    return `<div class="ph"><h1>الأرباح</h1><button class="btn" data-act="log">${ic('find')}السجل</button></div>
      ${Me.name ? `<div class="mebar"><i>${esc([...Me.name][0])}</i><span>عم تسجّل باسم <b>${esc(Me.name)}</b></span><button class="btn sm" data-act="me">تبديل الحساب</button></div>` : ''}
      ${bk.length > 1 ? `<div class="mon"><button class="ib" data-act="tally" data-v="1" aria-label="الحسبة اللي قبل" ${back >= bk.length - 1 ? 'disabled' : ''}>${ic('go')}</button><b>${T.last ? 'الحسبة الحالية' : 'حسبة مسكّرة'}<small>${T.last ? (from ? `من ${from}` : 'بلّشت من صفر') : `${from ? `من ${from} ` : ''}لـ ${dateOf(T.end)}`}</small></b><button class="ib" data-act="tally" data-v="-1" aria-label="الحسبة اللي بعد" ${back ? '' : 'disabled'}>${ic('go')}</button></div>` : ''}
      <section class="hero pnl"><small>صافي الربح${t.net < 0 ? ' (خسارة)' : ''}</small><div class="hero-out">${t.net < 0 ? '−' : ''}${money(Math.abs(t.net))}</div>
        <div class="trio"><span><small>المبيعات</small>${num(fix(t.sales))}</span><span><small>التكلفة</small>${num(fix(t.cost))}</span><span><small>مصاريف</small>${num(fix(t.other))}</span></div>
        ${T.last ? `<button class="btn on-hero wide" data-act="new-day">${ic('plus')}${did ? 'سجّل كمان لليوم' : 'سجّل بيع اليوم'}</button>` : ''}</section>
      ${!named ? `<button class="card gascta" data-act="partners"><span class="blob">${ic('edit')}</span><span><b>مين الشركاء؟</b><small>اكتب الاسمين مرة وحدة. النسبة هلأ ${pc(100 - S().pbp)} و${pc(S().pbp)}.</small></span>${ic('go')}</button>` : empty && !T.bal.a.carry && !T.bal.b.carry ? '' : ps.map(p => partnerCard(p, T.bal[p.k], T.last)).join('')}
      ${list.length && t.net <= 0 ? `<div class="issue">${ic('warn')}<div><b>ما في ربح ينقسم</b><span>المصروف بهالحسبة أكثر من المبيعات أو قدّها.</span></div></div>` : ''}
      ${pays.length ? `<h2 class="sec">الدفعات</h2><div class="card list dayl">${pays.map(p => `<button data-act="edit-pay" data-id="${p.id}"><span class="grow"><b>${esc(nm[p.who])}</b><small>${dayAr(p.at)}${p.note ? ` · ${esc(p.note)}` : ''}</small>${who(p)}</span><span class="per">${money(p.amt)}</span></button>`).join('')}</div>` : ''}
      ${byDay.map(a => { const l = list.filter(d => d.at === a), s = RC.sumDays(l); return `<h2 class="sec daysec"><span>${a === today() ? 'اليوم' : dayAr(a)}</span>${l.length > 1 ? `<span class="per">${netTxt(s.net)}</span>` : ''}</h2><div class="card list dayl">${l.map(d => { const x = RC.sumDays([d]); return `<button data-act="edit-day" data-id="${d.id}"><span class="grow"><b>بيع ${money(x.sales)}</b><small>تكلفة ${money(x.cost)}${x.other ? ` · مصاريف ${money(x.other)}` : ''}${d.note ? ` · ${esc(d.note)}` : ''}</small>${who(d)}</span><span class="per">${netTxt(x.net)}</span></button>`; }).join('')}</div>`; }).join('')}
      ${T.last ? `<div class="row daybtns">${named ? `<button class="btn" data-act="partners">${ic('edit')}الأسماء والنسب</button>` : ''}${empty ? (bk.length > 1 || T.id !== RC.FIRST ? '<button class="btn" data-act="undo-tally">ارجع للحسبة اللي قبل</button>' : '') : `<button class="btn" data-act="new-tally">${ic('plus')}ابدأ حسبة جديدة</button>`}</div>` : ''}
      ${empty ? '' : '<p class="note">الحسبة المسكّرة وسجل الكتابات بينمسحوا لحالهم بعد 6 شهور.</p>'}`;
  }
  async function newTally() {
    const T = book()[0], s = S(), left = partners().map(p => [p.name, T.bal[p.k].left]).filter(x => x[1]).map(([n, v]) => v > 0 ? `باقي لـ${n} ${fix(v)}` : `${n} ماخد زيادة ${fix(-v)}`).join('، ');
    if (!T.days.length && !T.pays.length) return;
    if (!await confirmBox('تبدأ حسبة جديدة؟', `صافي هالحسبة ${fix(T.sum.net)} د.أ. رح تتسكّر وتصير للقراءة بس، والمبيعات بتبلّش من صفر. ${left ? `${left}، وبينتقل للحسبة الجديدة عشان ما يضيع.` : 'كل الحصص مدفوعة.'}`, 'سكّرها وابدأ')) return;
    if (save(() => Store.commit([['tals', { id: Store.uid(), s: Date.now(), pa: s.pa, pb: s.pb, pbp: s.pbp, ra: T.bal.a.left, rb: T.bal.b.left }]]))) { back = 0; draw(); scrollTo(0, 0); toast('بلّشت حسبة جديدة'); }
  }
  // next = موعد جاي (بكرا) بدل تسجيل فات (مبارح)
  const dateFld = (at, next) => { const y = new Date(); y.setDate(y.getDate() + (next ? 1 : -1)); const yd = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`, k = at === today() ? 't' : at === yd ? 'y' : 'o'; return `<div data-date data-yd="${yd}">${seg('date', k, [['t', 'اليوم'], ['y', next ? 'بكرا' : 'مبارح'], ['o', 'يوم ثاني']])}<span class="box" ${k === 'o' ? '' : 'hidden'}><input type="date" data-at value="${at}" ${next ? '' : `max="${today()}"`} aria-label="التاريخ"></span></div>`; };
  function dateAct(b, d) { // كبسات «اليوم / مبارح / يوم ثاني»
    const w = b.closest('[data-date]'), i = $('[data-at]', w); setSeg(b);
    $('.box', w).hidden = b.dataset.v !== 'o';
    if (b.dataset.v === 'o') { i.focus(); if (i.showPicker) try { i.showPicker(); } catch (e) { /* بيفتحها بإيده */ } } else { d.at = b.dataset.v === 't' ? today() : w.dataset.yd; i.value = d.at; }
  }
  function editPay(id, k) {
    const old = id && calc.live('pays').find(p => p.id === id), d = { ...(old || { id: Store.uid(), at: today(), pid: RC.tallies(Store.db).at(-1).id, who: k || 'b', amt: null, note: '' }) }, was = JSON.stringify(d);
    const p = () => partners().find(x => x.k === d.who), left = () => +(book()[0].bal[d.who].left + (old && old.who === d.who ? old.amt : 0)).toFixed(3);
    const foot = () => { const v = left() - (d.amt || 0); return `<div class="live"><small>${v < -0.0004 ? 'ماخد زيادة' : 'بيضل'}</small><strong class="${v < -0.0004 ? 'red' : ''}">${money(Math.abs(v))}</strong></div>`; };
    const refresh = s => { $('[data-foot]', s.el).innerHTML = foot(); $('[data-all]', s.el).innerHTML = left() > 0 ? `<button type="button" class="btn sm" data-act="all">كل الباقي ${money(left())}</button>` : '<span class="note">ما في باقي هلأ. لو سجّلت، بينكتب زيادة وبينخصم من الجاي.</span>'; };
    refresh(sheet({
      title: old ? 'تعديل دفعة' : `دفعة لـ${esc(p().name)}`, cls: 'small', dirty: () => JSON.stringify(d) !== was,
      body: `${old ? seg('who', d.who, partners().map(x => [x.k, esc(x.name)])) : ''}<div class="bigf">${field('كم انأخد؟', 'amt', d.amt, { suf: 'دينار' })}</div><div data-all></div>${dateFld(d.at)}
        <label class="fld"><span>ملاحظة (اختياري)</span><span class="box"><input data-note maxlength="200" value="${esc(d.note)}" autocomplete="off"></span></label>`,
      foot: `<div data-foot></div>${old ? `<button class="btn ghost" data-act="del" aria-label="حذف">${ic('trash')}</button>` : ''}<button class="btn main" data-act="save">حفظ</button>`,
      onInput(el, s) { if (el.matches('[data-at]')) d.at = el.value; else if (el.matches('[data-note]')) d.note = el.value; else { d.amt = parseNum(el.value); refresh(s); } },
      async onAct(a, b, s) {
        if (a === 'seg' && b.dataset.k === 'date') dateAct(b, d);
        if (a === 'seg' && b.dataset.k === 'who') { d.who = b.dataset.v; setSeg(b); refresh(s); }
        if (a === 'all') { d.amt = left(); $('[data-f=amt]', s.el).value = trim(d.amt, 3); refresh(s); }
        if (a === 'del' && await confirmBox('حذف هالدفعة؟', 'الباقي بيرجع يزيد، والحذف بينكتب بالسجل.', 'احذف', true)) { if (save(() => Store.del('pays', d.id))) { s.close(); toast('انحذفت'); } }
        if (a === 'save') {
          if (!pos(d.amt)) return toast('اكتب المبلغ');
          if (!RC.DATE.test(d.at) || d.at > today()) return toast('اختار تاريخ صح');
          d.amt = +d.amt.toFixed(3); d.note = d.note.trim();
          if (save(() => Store.put('pays', d))) { s.close(); toast(`انحفظت دفعة ${esc(p().name)}`); }
        }
      }
    }));
    if (!old) $('dialog[open]:last-of-type [data-f=amt]').focus();
  }
  async function undoTally() {
    const all = RC.tallies(Store.db), cur = all.at(-1);
    if (cur.id === RC.FIRST || book()[0].days.length || book()[0].pays.length) return;
    if (await confirmBox('ترجع للحسبة اللي قبل؟', 'الحسبة الجديدة فاضية، فبتنلغى وبتنفتح اللي قبلها للتسجيل.', 'ارجع') && save(() => Store.del('tals', cur.id))) { back = 0; draw(); toast('انفتحت الحسبة اللي قبل'); }
  }
  function logSheet() {
    let n = 60;
    sheet({
      title: 'سجل الكتابات', cls: 'tall',
      render() {
        const l = calc.live('log').sort((a, b) => b.u - a.u), day = u => new Date(u).toDateString();
        return (l.slice(0, n).map((x, i, a) => `${!i || day(a[i - 1].u) !== day(x.u) ? `<h3>${dateOf(x.u)}</h3>` : ''}<div class="logr"><div><b>${esc(x.by || 'بدون اسم')}</b><small>${num(new Date(x.u).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }))}</small></div><p>${esc(x.tx)}</p><small>${esc(x.ua)} · جهاز <bdi dir="ltr">${esc(x.dev)}</bdi></small></div>`).join('') || '<p class="note">ما في كتابات لسا.</p>') + (l.length > n ? '<button class="btn wide" data-act="more">أقدم</button>' : '');
      },
      onAct(a, b, s) { if (a === 'more') { n += 100; s.draw(); } }
    });
  }
  function partnersSheet() {
    const s0 = S();
    sheet({
      title: 'الشركاء', cls: 'small',
      body: `<label class="fld"><span>الشريك الأول</span><span class="box"><input data-n="pa" maxlength="40" value="${esc(s0.pa)}" autocomplete="off"></span><small>بياخد الباقي: <b data-rest>${pc(100 - s0.pbp)}</b></small></label>
        <label class="fld"><span>الشريك الثاني</span><span class="box"><input data-n="pb" maxlength="40" value="${esc(s0.pb)}" autocomplete="off"></span></label>${field('حصة الشريك الثاني من صافي الربح', 'pbp', s0.pbp, { suf: '%', hint: 'بتنطبق على الحسبة الحالية كلها. الحسبات المسكّرة ما بتتغيّر.' })}`,
      foot: '<button class="btn main" data-act="save">حفظ</button>',
      onInput(el, s) { if (el.dataset.f === 'pbp') { const v = parseNum(el.value); $('[data-rest]', s.el).innerHTML = v == null || v > 100 ? '—' : pc(100 - v); } },
      onAct(a, b, s) {
        if (a !== 'save') return;
        const v = { pa: $('[data-n=pa]', s.el).value.trim(), pb: $('[data-n=pb]', s.el).value.trim(), pbp: parseNum($('[data-f=pbp]', s.el).value) };
        if (!v.pa || !v.pb) return toast('اكتب الاسمين');
        if (v.pbp == null || v.pbp > 100) return toast('النسبة لازم تكون من 0 لـ 100');
        if (save(() => Store.commit([['settings', v]]))) { s.close(); toast('انحفظ'); }
      }
    });
  }
  function pickSold(onPick, { title = 'شو انباع؟', only = false } = {}) { // only = العروض بس
    let s0 = '';
    const list = () => {
      const m = x => norm(x.name).includes(norm(s0.trim())), row = (t, x, cost) => `<button data-act="pick" data-t="${t}" data-id="${x.id}"><span class="em">${esc(x.emoji)}</span><b class="grow">${esc(x.name)}</b><span class="per">${pos(x.price) ? money(x.price) : '<small>بدون سعر</small>'}<small>كلفة ${num(fix(cost))}</small></span></button>`;
      const a = [...calc.live('offers').filter(m).map(o => row('o', o, calc.offer(o).total)), ...(only ? [] : calc.live('recs')).filter(r => r.kind === 'product' && m(r)).map(r => row('r', r, calc.recipe(r.id).unit))];
      return a.length ? `<div class="list">${a.join('')}</div>` : `<p class="note">${only ? 'ما في عروض. بتضيفها من صفحة العروض.' : 'ما في صنف أو عرض بهالاسم.'}</p>`;
    };
    sheet({
      title, cls: 'tall', body: `<label class="search">${ic('find')}<input type="search" placeholder="دوّر بالاسم" aria-label="بحث"></label><div data-list>${list()}</div>`,
      onInput(el, s) { s0 = el.value; $('[data-list]', s.el).innerHTML = list(); },
      onAct(a, b, s) { if (a === 'pick') { s.close(); onPick(b.dataset.t, b.dataset.id); } }
    });
  }
  function editDay(id) {
    const old = id && calc.live('days').find(d => d.id === id), d = structuredClone(old || { id: Store.uid(), at: today(), pid: RC.tallies(Store.db).at(-1).id, sales: null, cost: null, other: null, note: '', items: [] }), was = JSON.stringify(d);
    // الرقم بيتعبّى من الأصناف لحد ما تكتبه بإيدك، وبعدها رقمك هو اللي بيمشي
    const auto0 = RC.soldTotals(d.items), mine = { sales: d.sales != null && d.sales !== auto0.sales, cost: d.cost != null && d.cost !== auto0.cost };
    const items = () => d.items.map((it, i) => `<div class="line it" data-i="${i}"><b class="grow"><span class="em">${esc(it.emoji)}</span>${esc(it.name)}</b><span class="lc">${pos(it.price) ? money(it.price) : '<em class="amber">بدون سعر</em>'}</span><span class="step"><button type="button" class="ib" data-act="dec" data-i="${i}" aria-label="نقّص">−</button>${nInput(`items.${i}.qty`, it.qty, 'aria-label="العدد"')}<button type="button" class="ib" data-act="inc" data-i="${i}" aria-label="زيد">+</button></span><button type="button" class="ib" data-act="rm" data-i="${i}" aria-label="شيل">${ic('trash')}</button></div>`).join('');
    const warn = () => { const bad = d.items.filter(i => i.cost == null).map(i => i.name); return bad.length && !mine.cost ? `<p class="note amber">تكلفة ${esc(bad.join('، '))} ناقصة بالوصفة، فاكتب التكلفة بإيدك.</p>` : ''; };
    const foot = () => { const t = RC.sumDays([d]); return `<div class="live"><small>صافي الربح</small><strong>${d.sales == null && d.cost == null ? '—' : netTxt(t.net)}</strong>${t.net > 0 ? `<small>${shares(t.net).map(p => `${esc(p.name)} ${num(fix(p.v))}`).join(' · ')}</small>` : ''}</div>`; };
    const refresh = s => {
      const t = RC.soldTotals(d.items);
      ['sales', 'cost'].forEach(k => { if (d.items.length && !mine[k]) { d[k] = t[k]; $(`[data-f=${k}]`, s.el).value = t[k] == null ? '' : trim(t[k], 3); } });
      $('[data-warn]', s.el).innerHTML = warn(); $('[data-foot]', s.el).innerHTML = foot();
    };
    const redraw = s => { $('[data-items]', s.el).innerHTML = items(); refresh(s); };
    refresh(sheet({
      title: old ? 'تعديل التسجيل' : 'كم بعت؟', cls: 'tall', dirty: () => JSON.stringify(d) !== was,
      body: `${dateFld(d.at)}<div class="two dayf bigf">${field('المبيعات', 'sales', d.sales, { ph: '0' })}${field('التكلفة', 'cost', d.cost, { ph: '0' })}</div>
        <button type="button" class="btn add" data-act="add">${ic('plus')}احسبها من الأصناف اللي انباعت</button><div data-items>${items()}</div><div data-warn></div>
        <details class="more" ${d.other || d.note ? 'open' : ''}><summary>مصاريف ثانية أو ملاحظة</summary>${field('مصاريف ثانية', 'other', d.other, { suf: 'دينار', hint: 'توصيل أو إعلان مثلاً. بتنخصم قبل التقسيم.' })}
        <label class="fld"><span>ملاحظة</span><span class="box"><input data-note maxlength="200" value="${esc(d.note)}" autocomplete="off"></span></label></details>
        <p class="note">التكلفة = كلفة اللي انباع، مش كل اللي اشتريته للمخزن.</p>`,
      foot: `<div data-foot></div>${old ? `<button class="btn ghost" data-act="del" aria-label="حذف">${ic('trash')}</button>` : ''}<button class="btn main" data-act="save">حفظ</button>`,
      onInput(el, s) {
        if (el.matches('[data-at]')) { d.at = el.value; return; }
        if (el.matches('[data-note]')) { d.note = el.value; return; }
        const f = el.dataset.f; if (!f) return;
        const [k, i, p] = f.split('.');
        if (p) d.items[i].qty = parseNum(el.value); else { d[f] = parseNum(el.value); if (f in mine) mine[f] = d[f] != null; }
        if (p) refresh(s); else { $('[data-warn]', s.el).innerHTML = warn(); $('[data-foot]', s.el).innerHTML = foot(); }
      },
      async onAct(a, b, s) {
        const i = +b.dataset.i;
        if (a === 'seg') dateAct(b, d);
        if (a === 'inc' || a === 'dec') { const it = d.items[i]; it.qty = Math.max(1, (it.qty || 0) + (a === 'inc' ? 1 : -1)); $('input', b.parentNode).value = it.qty; refresh(s); }
        if (a === 'rm') { d.items.splice(i, 1); if (!d.items.length) ['sales', 'cost'].forEach(k => { if (!mine[k]) { d[k] = null; $(`[data-f=${k}]`, s.el).value = ''; } }); redraw(s); }
        if (a === 'add') {
          if (!calc.live('offers').length && !calc.live('recs').some(r => r.kind === 'product')) return toast('ما عندك أصناف محسوبة لسا. اكتب المبيعات والتكلفة بإيدك');
          pickSold((t, x) => {
            const e = d.items.find(k => k.t === t && k.id === x);
            if (e) e.qty = (e.qty || 0) + 1;
            else { const r = t === 'o' ? calc.live('offers').find(o => o.id === x) : calc.recs.get(x), c = t === 'o' ? calc.offer(r) : calc.recipe(x); d.items.push({ t, id: x, name: r.name, emoji: r.emoji, qty: 1, price: pos(r.price) ? r.price : null, cost: c.issues.length ? null : +(t === 'o' ? c.total : c.unit).toFixed(6) }); }
            redraw(s);
          });
        }
        if (a === 'del' && await confirmBox('حذف هالتسجيل؟', 'رح ينحذف من كل أجهزتك، والحسبة بتنحسب من جديد. الحذف بينكتب بالسجل.', 'احذف', true)) { if (save(() => Store.del('days', d.id))) { s.close(); toast('انحذف'); } }
        if (a === 'save') {
          if (!RC.DATE.test(d.at)) return toast('اختار التاريخ');
          if (d.at > today()) return toast('التاريخ لسا ما إجا');
          if (d.items.some(x => !pos(x.qty))) return toast('في صنف بدون عدد');
          if (d.sales == null) return toast('اكتب المبيعات. لو ما بعت، اكتب 0');
          if (d.cost == null) return toast('اكتب التكلفة. لو ما في، اكتب 0');
          d.note = d.note.trim();
          if (!save(() => Store.put('days', d))) return;
          back = 0; s.close(); draw(); toast('انحفظ');
        }
      }
    }));
  }

  const updated = () => { const [d, h] = UPDATED.split(' '), [y, m, n] = d.split('-').map(Number); return `<p class="note upd">آخر تحديث للبرنامج: ${num(`${n}/${m}/${y}`)} الساعة ${num(h)}</p>`; };
  const VIEWS = {
    home: { t: 'الرئيسية', i: 'home', v: vHome, after: quickOut },
    orders: { t: 'الطلبيات', i: 'orders', v: vOrders },
    ings: { t: 'المكونات', i: 'ings', v: () => head('المكونات', 'new-ing', 'مكوّن') + '<div id="list"></div>', list: lIngs },
    recs: { t: 'الأصناف', i: 'recs', v: () => head('الأصناف', 'new-rec', recKind === 'base' ? 'تحضيرة' : 'صنف') + seg('kind', recKind, [['product', 'للبيع'], ['base', 'تحضيرات (عجينة، حشوة)']]) + '<div id="list"></div>', list: lRecs },
    offers: { t: 'العروض', i: 'offers', v: () => head('العروض', 'new-offer', 'عرض') + '<div id="list"></div>', list: lOffers },
    days: { t: 'الأرباح', i: 'days', v: vDays },
    set: { t: 'الإعدادات', i: 'set', v: vSet }
  };
  if (!VIEWS[tab]) tab = 'home';
  function draw() {
    const v = VIEWS[tab];
    $('#nav').innerHTML = Object.entries(VIEWS).map(([k, x]) => `<button data-act="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(x.i)}<span>${x.t}</span></button>`).join('');
    $('#main').innerHTML = updated() + v.v();
    if (v.list) $('#list').innerHTML = v.list();
    if (v.after) v.after();
    drawTop();
  }
  function drawTop() {
    const g = $('#setBtn'); g.innerHTML = ic('set'); g.toggleAttribute('aria-current', tab === 'set');
    $('#themeBtn').innerHTML = ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon');
    const p = $('#syncPill'); p.hidden = !Sync.on; p.className = 'ib sync ' + Sync.state; p.innerHTML = ic('cloud'); p.setAttribute('aria-label', syncText());
    const s = $('#syncState'); if (s) s.innerHTML = syncText();
  }
  function go(t) { tab = t; q = ''; try { sessionStorage.setItem('rc:tab', t); } catch (e) { /* عادي */ } draw(); scrollTo(0, 0); $('#main').classList.remove('in'); void $('#main').offsetWidth; $('#main').classList.add('in'); askMe(); }

  const GUESS = [['pack', /علب|كيس|اكياس|كرتون|ورق|تغليف|ستيكر|صحن/], ['flour', /طحين|نشا|خمير|سميد|بيكنج|باودر|شوفان|زانثان|رز|ذره/], ['dairy', /جبن|حليب|لبن|زبد|قشط|بيض|كريم/], ['meat', /لحم|دجاج|جاج|سجق|مرتديلا|تونا|سمك/],
    ['sweet', /سكر|عسل|شوكولا|دبس|فانيلا|كاكاو|تمر/], ['fat', /زيت|سمن|ملح|بهار|فلفل|سماق|زعتر|كمون|سمسم/]];
  const guessCat = name => (GUESS.find(g => g[1].test(norm(name))) || ['veg'])[0];

  /* ───── نافذة المكوّن ───── */
  function editIng(id, preset, done) {
    const old = id && calc.ings.get(id), d = old ? { ...old } : { id: Store.uid(), name: '', cat: 'dairy', price: null, qty: 1, unit: 'kg', waste: null, gpu: null, gf: '', hist: [], ...preset };
    const was = JSON.stringify(d), used = old ? calc.uses('i', id) : null, nUsed = used ? used.recs.length + used.offers.length : 0;
    const out = () => {
      const b = RC.baseCost(d), dim = UNITS[d.unit].dim;
      return b == null ? '<span class="dim">اكتب السعر والكمية</span>' : dim === 'c' ? `<div><small>الحبة</small>${money(b)}</div><div><small>بالقروش</small>${qirsh(b)}</div>`
        : `<div><small>${dim === 'w' ? 'الكيلو' : 'اللتر'}</small>${money(b * 1000)}</div><div><small>${dim === 'w' ? 'الغرام' : 'المل'}</small>${num(b.toFixed(5))}<small class="cur">د.أ</small></div>`;
    };
    const gpu = () => { const dim = UNITS[d.unit].dim; return dim === 'w' ? '' : field(dim === 'v' ? 'وزن اللتر بالغرام (اختياري)' : 'وزن الحبة بالغرام (اختياري)', 'gpu', d.gpu, { suf: 'غرام', hint: dim === 'v' ? 'عبّيه إذا بتوزن السائل بالوصفة. زيت الزيتون تقريباً 915.' : 'عبّيه إذا بتستعمله بالغرام بدل الحبة.' }); };
    sheet({
      title: old ? 'تعديل مكوّن' : 'مكوّن جديد', dirty: () => JSON.stringify(d) !== was,
      body: `<label class="fld"><span>الاسم</span><span class="box"><input data-f="name" maxlength="80" value="${esc(d.name)}" placeholder="جبنة عكاوي" autocomplete="off"></span></label>
        <div class="two">${field('الكمية اللي اشتريتها', 'qty', d.qty)}<label class="fld"><span>الوحدة</span><span class="box">${unitSel('unit', d.unit, Object.keys(UNITS))}</span></label></div>
        ${field('دفعت عليها كلها', 'price', d.price, { suf: 'دينار', ph: '4' })}
        <div class="calcbar" data-out aria-live="polite">${out()}</div>
        <details class="more" ${old && (pos(d.waste) || pos(d.gpu)) ? 'open' : ''}><summary>تفاصيل أكثر (مش ضرورية)</summary>
        <div class="fld"><span>النوع</span><div class="chips">${CATS.filter(c => c.id !== 'ops').map(c => `<button type="button" data-act="cat" data-v="${c.id}" aria-pressed="${c.id === d.cat}">${dot(c.id)}${c.ar}</button>`).join('')}</div></div>
        <div class="fld"><span>الغلوتن</span>${seg('gf', d.gf, [['yes', 'خالي'], ['', 'مش متأكد'], ['no', 'فيه غلوتن']])}</div>
        ${field('هدر (قشر، تنظيف)', 'waste', d.waste, { suf: '%', hint: 'كيلو بطاطا بيطلع منه 850 غرام بعد القشر = هدر 15%.' })}
        <div data-gpu>${gpu()}</div>
        ${old && old.hist.length > 1 ? `<div class="fld"><span>أسعاره قبل</span><div class="hist">${[...old.hist].reverse().slice(0, 6).map(h => `<span>${num(new Date(h.at).toLocaleDateString('en-GB'))}<b>${num(trim(h.p, 3))} د.أ</b>${num(trim(h.q, 3))} ${UNITS[h.n].ar}</span>`).join('')}</div></div>` : ''}</details>
        ${nUsed ? `<p class="note">داخل بـ: ${[...used.recs, ...used.offers].map(r => esc(r.name)).join('، ')}</p>` : ''}`,
      foot: `<button class="btn main" data-act="save">حفظ</button>${old ? `<button class="btn ghost" data-act="del" aria-label="حذف المكوّن">${ic('trash')}</button>` : ''}`,
      onInput(el, s) {
        const f = el.dataset.f; if (!f) return;
        d[f] = f === 'name' || f === 'unit' ? el.value : parseNum(el.value);
        if (f === 'unit') { d.gpu = null; $('[data-gpu]', s.el).innerHTML = gpu(); }
        $('[data-out]', s.el).innerHTML = out();
      },
      async onAct(a, b, s) {
        if (a === 'cat') { d.cat = b.dataset.v; d.catSet = 1; setSeg(b); }
        if (a === 'seg') { d.gf = b.dataset.v; setSeg(b); }
        if (a === 'del') {
          if (nUsed) return toast('ما بينحذف: داخل بأصناف أو عروض. شيله منها أول.');
          if (await confirmBox(`حذف «${d.name}»؟`, 'رح ينحذف من كل أجهزتك.', 'احذف', true) && save(() => Store.del('ings', d.id))) s.close();
        }
        if (a === 'save') {
          d.name = d.name.trim();
          if (!d.name) return toast('اكتب اسم المكوّن');
          if (d.price == null || !pos(d.qty)) return toast('السعر والكمية لازمين عشان تطلع التكلفة');
          if (pos(d.waste) && d.waste >= 100) return toast('الهدر لازم يكون أقل من 100%');
          if (calc.live('ings').some(i => i.id !== d.id && norm(i.name) === norm(d.name)) && !await confirmBox('الاسم موجود', `عندك مكوّن ثاني اسمه «${d.name}».`, 'احفظه على كل حال')) return;
          const changed = !old || old.price !== d.price || old.qty !== d.qty || old.unit !== d.unit, before = old ? RC.baseCost(old) : null, now = RC.baseCost(d);
          if (changed) d.hist = [...d.hist, { p: d.price, q: d.qty, n: d.unit, at: Date.now() }];
          if (!old && !d.catSet && !(preset && preset.cat)) d.cat = guessCat(d.name); // النوع مخبّى بالتفاصيل، فبنخمّنه من الاسم
          delete d.demo; delete d.catSet;
          if (!save(() => Store.put('ings', d))) return;
          s.close();
          const hitN = old ? calc.affected(d.id).filter(r => r.kind === 'product').length : 0;
          toast(old && before && now !== before && hitN ? `${now > before ? 'ارتفع' : 'نزل'} السعر ${pc(Math.abs(now / before - 1) * 100)}، وتحدّث ${nProducts(hitN)}` : 'انحفظ');
          if (done) done(d.id);
        }
      }
    });
  }

  /* ───── اختيار مكوّن ───── */
  // added = سطور الوصفة الحالية: اللي داخل فيها بيبين آخر القائمة «مضاف»، وكبسته بتودّي على سطره بدل ما ينضاف مرتين
  function pick({ title, bases, products, forId, added = [], onHas, onPick }) {
    const has = (t, id) => added.some(l => l.t === t && l.id === id);
    const choose = (t, id) => { if (has(t, id)) { toast('مضاف قبل. عدّل كميته'); onHas(t, id); } else onPick(t, id); };
    let s0 = '';
    const list = () => {
      const m = x => norm(x.name).includes(norm(s0.trim())), row = (t, x, e, sub) => ({ on: has(t, x.id), h: `<button data-act="pick" data-t="${t}" data-id="${x.id}" ${has(t, x.id) ? 'class="had"' : ''}>${e}<b class="grow">${esc(x.name)}</b><span class="per">${has(t, x.id) ? `<span class="added">${ic('check')}مضاف</span>` : sub}</span></button>` });
      const R = calc.live('recs').filter(m), all = products ? R.filter(r => r.kind === 'product').map(r => row('r', r, `<span class="em">${esc(r.emoji)}</span>`, money(calc.recipe(r.id).unit))) : [
        ...(bases ? R.filter(r => r.kind === 'base' && !(forId && calc.reaches(r.id, forId))).map(r => row('r', r, `<span class="em">${esc(r.emoji)}</span>`, baseUnit(r, calc.recipe(r.id)))) : []),
        ...calc.live('ings').filter(m).sort((x, y) => x.name.localeCompare(y.name, 'ar')).map(i => row('i', i, dot(i.cat), perUnit(i)))];
      const a = all.filter(x => !x.on), old = all.filter(x => x.on), box = l => `<div class="list">${l.map(x => x.h).join('')}</div>`;
      return (all.length ? (a.length ? box(a) : '') + (old.length ? `<h3>مضافة قبل</h3>${box(old)}` : '') : `<p class="note">${products ? 'ما في أصناف بهالاسم. ضيف الصنف من صفحة الأصناف أول.' : 'مش موجود. ضيفه جديد من تحت.'}</p>`);
    };
    sheet({
      title, cls: 'tall', body: `<label class="search">${ic('find')}<input type="search" placeholder="دوّر بالاسم" aria-label="بحث"></label><div data-list>${list()}</div>`,
      foot: products ? '' : `<button class="btn main" data-act="new">${ic('plus')}مكوّن جديد</button>`,
      onInput(el, s) { s0 = el.value; $('[data-list]', s.el).innerHTML = list(); },
      onAct(a, b, s) {
        if (a === 'pick') { const t = b.dataset.t, id = b.dataset.id; s.close(); choose(t, id); }
        // نفس الاسم موجود: بنستعمله بدل ما ينعمل مكوّن مكرر
        const twin = a === 'new' && s0.trim() ? calc.live('ings').find(i => norm(i.name) === norm(s0.trim())) : null;
        if (twin) { s.close(); choose('i', twin.id); }
        else if (a === 'new') editIng(null, { name: s0.trim() }, id => { s.close(); onPick('i', id); });
      }
    });
  }
  const srcOf = l => l.t === 'r' ? calc.recs.get(l.id) : calc.ings.get(l.id);
  const lineUnits = l => { const s = srcOf(l); const u = !s ? [l.unit] : l.t === 'r' ? [...RC.unitsFor({ unit: s.yunit }), RC.BATCH] : RC.unitsFor(s); return u.includes(l.unit) ? u : [...u, l.unit]; };
  const newLine = (t, id) => { const l = { t, id, qty: null, unit: 'g' }, s = srcOf(l); l.unit = { w: 'g', v: 'ml', c: 'pc' }[UNITS[t === 'r' ? s.yunit : s.unit].dim]; if (l.unit === 'pc') l.qty = 1; return l; };
  const lineRow = (l, i, c, key) => { const s = srcOf(l); return `<div class="line" data-i="${i}"><b class="grow">${l.t === 'r' ? `<span class="em">${esc(s ? s.emoji : '')}</span>` : dot(s ? s.cat : 'ops')}${esc(s ? s.name : 'محذوف')}</b><span class="lc" data-lc>${lc(c)}</span><span class="box amount"><small>الكمية</small>${nInput(`${key}.${i}.qty`, l.qty, 'aria-label="الكمية" placeholder="كم؟"')}${unitSel(`${key}.${i}.unit`, l.unit, lineUnits(l))}</span><button type="button" class="ib" data-act="rm" data-k="${key}" data-i="${i}" aria-label="شيل من الوصفة">${ic('trash')}</button></div>`; };
  const lc = c => c.issue ? `<em class="amber">${ic('warn')}</em>` : money(c.cost);
  const focusLine = (s, list, sel, t, id) => { const a = $('input', $$(sel, s.el)[list.findIndex(l => l.t === t && l.id === id)]); a.scrollIntoView({ block: 'center' }); a.focus(); a.select(); };
  const focusLast = s => { const a = $$('.line input', s.el).at(-1); if (a) { a.focus(); a.select(); a.scrollIntoView({ block: 'center' }); } };

  /* ───── نافذة الوصفة ───── */
  function editRec(id, preset) {
    const old = id && calc.recs.get(id), d = structuredClone(old || { id: Store.uid(), name: '', emoji: '🥟', kind: recKind, yield: null, yunit: recKind === 'base' ? 'g' : 'pc', lines: [], mins: null, mper: null, gmins: null, gper: null, kmins: null, other: null, price: null, ...preset });
    const was = JSON.stringify(d), usedBy = old ? calc.uses('r', id) : { recs: [], offers: [] };
    const U = () => UNITS[d.yunit].ar;
    const yieldBox = () => d.kind === 'base'
      ? `<div class="two">${field('المقادير بتطلّع', 'yield', d.yield, { hint: 'الوزن بعد التحضير، مش مجموع المكونات.' })}<label class="fld"><span>الوحدة</span><span class="box">${unitSel('yunit', d.yunit, Object.keys(UNITS))}</span></label></div>`
      : field('كم حبة طلعت معك؟', 'yield', d.yield, { suf: 'حبة', hint: 'عدّ الحبات السليمة بس، وهيك بتطلع كلفة الحبة بالضبط.' });
    const gasFld = () => `<div class="fld"><span>${ic('flame')}الفرن (اختياري)</span><div class="phrase">الفرن اشتغل ${nInput('gmins', d.gmins, 'aria-label="دقايق الفرن"')} دقيقة لهالمقادير كلها</div><small>احسب التسخين كمان. <button type="button" class="link" data-act="gas">${RC.gas(S()).minute == null ? 'عبّي سعر جرة الغاز مرة وحدة' : 'بيانات الجرة'}</button></small></div>`;
    const mixCost = () => { const m = RC.mixer(S()); return `${pos(d.kmins) ? `كهربتها ${money(d.kmins * m.minute)}. ` : ''}${m.est ? 'تقدير لعجانة 20 لتر: ' : ''}${num(trim(m.kw, 2))} كيلوواط، والكيلوواط بـ ${money(m.kwh)}.`; };
    const mixFld = () => `<div class="fld"><span>${ic('bolt')}العجانة (اختياري)</span><div class="phrase">العجانة اشتغلت ${nInput('kmins', d.kmins, 'aria-label="دقايق العجانة"')} دقيقة لهالمقادير كلها</div><small><span data-mixc>${mixCost()}</span> <button type="button" class="link" data-act="mixer">عدّل القوة والسعر</button></small></div>`;
    const times = () => `<div class="fld"><span>الفرن ما بيوسعها كلها مرة وحدة؟</span><div class="phrase">بيوسع ${nInput('gper', d.gper, 'aria-label="كم بيوسع الفرن"')} ${U()} بالمرة</div><small>وقتها دقايق الفرن اللي فوق بتنحسب لخبزة وحدة. اتركها فاضية إذا الدقايق للمقادير كلها.</small></div>
      <div class="fld"><span>الشغل</span><div class="phrase">بـ ${nInput('mins', d.mins, 'aria-label="دقايق الشغل"')} دقيقة بنجهّز ${nInput('mper', d.mper, 'aria-label="كم بنجهز"')} ${U()}</div><small>اترك الخانة الثانية فاضية إذا الدقايق للمقادير كلها. سعر ساعة الشغل من الإعدادات.</small></div>
      ${field('مصروف ثاني على المقادير كلها (اختياري)', 'other', d.other, { suf: 'دينار' })}`;
    const lines = () => { const c = calc.draft(d); return d.lines.map((l, i) => lineRow(l, i, c.lines[i], 'lines')).join('') || '<p class="note">ضيف أول مكوّن: الطحين مثلاً.</p>'; };
    const foot = () => {
      const c = calc.draft(d), rg = d.kind === 'product' && !c.issues.length ? RC.range(c.unit, S()) : null;
      return `<div class="live"><small>${d.kind === 'base' ? 'التكلفة' : 'تكلفة الحبة'}${c.issues.length ? ' (ناقصة)' : ''}</small><strong>${d.kind === 'base' ? baseUnit(d, c) : money(c.unit)}</strong>${c.issues.length ? `<small class="amber">${esc(c.issues[0])}</small>` : rg ? `<small>البيع من ${num(rg.low.toFixed(2))} لـ ${num(rg.high.toFixed(2))} د.أ</small>` : ''}</div>`;
    };
    const refresh = s => { const c = calc.draft(d); $$('.line', s.el).forEach((e, i) => { $('[data-lc]', e).innerHTML = lc(c.lines[i]); }); $('[data-foot]', s.el).innerHTML = foot(); };
    const redraw = s => { $('[data-lines]', s.el).innerHTML = lines(); refresh(s); };
    sheet({
      title: old ? 'تعديل الوصفة' : d.kind === 'base' ? 'تحضيرة جديدة' : 'صنف جديد', cls: 'tall', dirty: () => JSON.stringify(d) !== was,
      body: `<label class="fld"><span>الاسم</span><span class="box"><input data-f="name" maxlength="80" value="${esc(d.name)}" placeholder="${d.kind === 'base' ? 'عجينة المعجنات' : 'معجنة بطاطا'}" autocomplete="off"></span></label>
        <h3>شو حطيت؟</h3><div data-lines>${lines()}</div><button type="button" class="btn add" data-act="add">${ic('plus')}ضيف مكوّن</button>
        ${calc.live('recs').some(r => r.kind === 'base') ? '<p class="note">عندك عجينة محفوظة؟ ضيفها واختار وحدتها «طبخة كاملة».</p>' : ''}
        <div data-yield>${yieldBox()}</div><div data-gasf>${gasFld()}</div><div data-mixf>${mixFld()}</div>
        <details class="more" ${d.kind === 'base' || pos(d.gper) || pos(d.mins) || pos(d.other) ? 'open' : ''}><summary>تفاصيل أكثر (مش ضرورية)</summary>
        ${emojiRow(d.emoji)}
        ${seg('kind', d.kind, [['product', 'صنف للبيع'], ['base', 'تحضيرة (عجينة، حشوة)']])}
        <div data-times>${times()}</div>
        <div data-price>${d.kind === 'product' ? field('سعر بيعك للحبة (اختياري)', 'price', d.price, { suf: 'دينار' }) : ''}</div></details>`,
      foot: `<div data-foot>${foot()}</div><button class="btn main" data-act="save">حفظ</button>`,
      onInput(el, s) {
        const f = el.dataset.f; if (!f) return;
        const [k, i, p] = f.split('.');
        if (p) d[k][i][p] = p === 'unit' ? el.value : parseNum(el.value);
        else d[f] = f === 'name' || f === 'yunit' ? el.value : parseNum(el.value);
        if (p === 'unit' && el.value === RC.BATCH) { d[k][i].qty = 1; $('input', el.parentNode).value = 1; } // طبخة كاملة = 1 إلا إذا غيّرها
        if (f === 'yunit') $('[data-times]', s.el).innerHTML = times();
        if (f === 'kmins') $('[data-mixc]', s.el).innerHTML = mixCost();
        refresh(s);
      },
      async onAct(a, b, s) {
        if (a === 'emoji') { d.emoji = b.dataset.v; setSeg(b); }
        if (a === 'seg' && b.dataset.v !== d.kind) {
          if (usedBy.recs.length || usedBy.offers.length) return toast('ما بيتغيّر نوعه وهو داخل بأصناف أو عروض');
          d.kind = b.dataset.v; setSeg(b); d.yunit = d.kind === 'base' ? 'g' : 'pc'; d.yield = null;
          if (d.kind === 'base') d.price = null;
          $('[data-yield]', s.el).innerHTML = yieldBox(); $('[data-times]', s.el).innerHTML = times();
          $('[data-price]', s.el).innerHTML = d.kind === 'product' ? field('سعر بيعك للحبة (اختياري)', 'price', d.price, { suf: 'دينار' }) : ''; refresh(s);
        }
        if (a === 'gas') gasSheet(() => { $('[data-gasf]', s.el).innerHTML = gasFld(); refresh(s); });
        if (a === 'mixer') mixerSheet(() => { $('[data-mixf]', s.el).innerHTML = mixFld(); refresh(s); });
        if (a === 'rm') { d.lines.splice(+b.dataset.i, 1); redraw(s); }
        if (a === 'add' && !calc.live('ings').length && !calc.live('recs').some(r => r.kind === 'base')) return editIng(null, {}, x => { d.lines.push(newLine('i', x)); redraw(s); focusLast(s); }); // أول مكوّن: بدون قائمة فاضية
        if (a === 'add') pick({ title: 'شو بتحط؟', bases: true, forId: d.id, added: d.lines, onHas: (t, x) => focusLine(s, d.lines, '[data-lines] .line', t, x), onPick: (t, x) => { d.lines.push(newLine(t, x)); redraw(s); focusLast(s); } });
        if (a === 'save') {
          d.name = d.name.trim();
          if (!d.name) return toast('اكتب اسم الصنف');
          const c = calc.draft(d);
          if (c.issues.length && !await confirmBox('التكلفة لسا ناقصة', [...new Set(c.issues)].join('، '), 'احفظ وبكمّل بعدين')) return;
          delete d.demo;
          if (!save(() => Store.put('recs', d))) return;
          s.close(); toast('انحفظ');
          if (!old) openRec(d.id);
        }
      }
    });
  }

  /* ───── مختبر السعر: للأصناف وللعروض ───── */
  function offerRange(c) {
    const r = RC.range(c.total, S());
    if (r && c.regular != null && c.regular >= r.low && c.regular <= r.high) { // العرض ما بينباع أغلى من أصنافه لحالها
      const st = S().step; r.high = +c.regular.toFixed(3); r.mid = +Math.min(r.high, Math.max(r.low, Math.round((r.low + r.high) / 2 / st) * st)).toFixed(3);
    }
    return r;
  }
  function lab(cost, rg, price, regular, tip = '', n = 1) {
    if (!rg) return '';
    const reco = `<p class="reco"><b>اقتراحي: بيع ${regular === undefined ? 'الحبة' : 'العرض'} بـ ${money(rg.mid)}</b> بتربح ${money(rg.mid - cost)} ${regular === undefined ? 'بكل حبة' : 'بكل عرض'} (${pc(RC.margin(rg.mid, cost))} من السعر). ${tip.replace('{N}', money(rg.mid * n)).replace('{P}', money((rg.mid - cost) * n))}</p>`;
    const start = pos(price) ? price : rg.mid, max = Math.max(rg.high * 1.4, start * 1.2, regular || 0), col = (k, t, p) => `<button type="button" data-act="try" data-v="${p}" class="${k}"><small>${t}</small><strong>${num(p.toFixed(2))}</strong><span>ربح ${num(fix(p - cost))}</span><em>${pc(RC.margin(p, cost))}</em></button>`;
    return `<h3>بكم تبيع؟</h3>${reco}<div class="trio">${col('lo', 'أقل سعر', rg.low)}${col('mid', 'الأنسب', rg.mid)}${col('hi', 'أعلى سعر', rg.high)}</div>
      <p class="note">محسوبة على ربح من ${pc(S().mmin)} إلى ${pc(S().mmax)} من سعر البيع. <button type="button" class="link" data-act="goto-set">غيّرها</button></p>
      <div class="lab" data-cost="${cost}" data-reg="${regular || ''}"><div class="lab-top"><label for="labP">جرّب سعر</label><span class="box">${nInput('lab', trim(start, 3), 'id="labP"')}<em>دينار</em></span></div>
      <input type="range" min="${(cost * 0.8).toFixed(2)}" max="${max.toFixed(2)}" step="0.01" value="${start}" data-range aria-label="السعر"><div data-lab></div>
      <div class="lab-top"><label for="labN">وإذا بعت</label><span class="box">${nInput('labn', 50, 'id="labN"')}<em>${regular === undefined ? 'حبة' : 'عرض'}</em></span></div><div data-labn class="labn"></div>
      <button type="button" class="btn main wide" data-act="adopt">اعتمد هالسعر</button></div>`;
  }
  function labDraw(s) {
    const box = $('.lab', s.el); if (!box) return;
    const cost = +box.dataset.cost, reg = +box.dataset.reg, p = parseNum($('#labP', box).value), n = parseNum($('#labN', box).value), st = status(p, cost), r = $('[data-range]', box);
    r.style.setProperty('--at', Math.max(0, Math.min(100, (r.value - r.min) / (r.max - r.min) * 100)) + '%');
    $('[data-lab]', box).innerHTML = p == null ? '' : `<div class="labres"><div><small>ربحك بالبيعة</small><strong class="${p < cost ? 'red' : 'prof'}">${money(p - cost)}</strong></div>${pill(st)}</div>${reg ? `<p class="note">${p < reg ? `الزبون بيوفّر ${money(reg - p)} (${pc((reg - p) / reg * 100)}) عن سعر الأصناف لحالها.` : 'هالسعر مش أقل من شراء الأصناف لحالها، يعني مش عرض فعلياً.'}</p>` : ''}`;
    $('[data-labn]', box).innerHTML = p == null || n == null ? '' : `بتقبض ${money(p * n)}، منها ربح <b>${money((p - cost) * n)}</b>`;
  }
  const labInput = (el, s) => {
    if (el.matches('[data-range]')) $('#labP', s.el).value = trim(+el.value, 3);
    else if (el.id === 'labP') { const v = parseNum(el.value); if (v != null) $('[data-range]', s.el).value = v; }
    labDraw(s);
  };
  const labAct = (a, b, s, coll, rec) => {
    if (a === 'try') { $('#labP', s.el).value = b.dataset.v; $('[data-range]', s.el).value = b.dataset.v; labDraw(s); }
    if (a === 'goto-set') { s.close(); go('set'); }
    if (a === 'adopt') { const p = parseNum($('#labP', s.el).value); if (!pos(p)) return toast('اكتب سعر أول'); if (save(() => Store.put(coll, { ...rec(), price: p }))) toast(`صار سعر البيع ${num(p.toFixed(2))} د.أ`); }
  };
  const breakdown = (rows, total) => `<table class="bd"><tbody>${rows.filter(r => r.cost > 0 || r.issue).sort((a, b) => b.cost - a.cost).map(r => `<tr><td>${r.mark}${esc(r.name)}<small>${r.sub || ''}</small></td><td>${total ? pc(r.cost / total * 100) : ''}</td><td>${r.issue ? `<em class="amber">ناقص</em>` : money(r.cost)}</td></tr>`).join('')}</tbody></table>`;
  const legend = g => `<div class="legend">${CATS.filter(c => g[c.id] > 0).map(c => `<span>${dot(c.id)}${c.ar}</span>`).join('')}</div>`;
  const lineMark = l => l.t === 'r' ? `<span class="em">${esc((calc.recs.get(l.id) || {}).emoji || '')}</span>` : dot(l.cat);
  const qtyTxt = (q0, u) => q0 == null ? '' : `${num(trim(q0, 2))} ${uAr(u)}`;
  // الطبخة الكاملة بتنعرض بوزنها الفعلي للحبة، مش «0.03 طبخة»
  const lineQty = (l, div) => l.unit === RC.BATCH ? (l.bq == null ? '' : qtyTxt(l.bq / div, l.bu)) : qtyTxt(l.qty == null ? null : l.qty / div, l.unit);
  // كم حبة بتطلع من طبخة كاملة من كل تحضيرة داخلة بالصنف
  const makes = c => {
    const m = new Map();
    c.lines.forEach(l => { if (l.t === 'r' && pos(l.bq) && pos(l.full)) { const x = m.get(l.id) || { id: l.id, name: l.name, full: l.full, bu: l.bu, each: 0 }; x.each += l.bq / c.y; m.set(l.id, x); } });
    return [...m.values()].map(x => ({ ...x, n: x.full / x.each }));
  };
  const countRows = rows => rows.length ? `<h3>كم حبة بتطلع؟</h3><table class="bd"><tbody>${rows.map(r => `<tr><td>${r.mark || ''}${esc(r.name)}<small>${r.sub || ''}</small></td><td></td><td><b>${r.val}</b></td></tr>`).join('')}</tbody></table>` : '';
  const pieces = n => `${num(trim(n, 1))} حبة`;

  function openRec(id) {
    const rec = () => calc.recs.get(id);
    if (!rec()) return;
    const s = sheet({
      title: esc(rec().name), cls: 'tall',
      render() {
        const r = rec(); if (!r) return '<p class="note">هالصنف انحذف.</p>';
        const c = calc.recipe(id), y = c.y, base = r.kind === 'base', bad = c.issues.length;
        const rows = [...c.lines.map(l => ({ name: l.name, sub: lineQty(l, base ? 1 : y), cost: l.cost / y, issue: l.issue, mark: lineMark(l) })), { name: 'الغاز', cost: c.gas / y }, { name: 'كهربا العجانة', cost: c.mixer / y }, { name: 'الشغل', cost: c.labor / y }, { name: 'مصروف ثاني', cost: c.other / y }, { name: 'مصاريف عامة', sub: pc(S().ohp || 0), cost: c.over / y }].map(x => ({ mark: dot('ops'), ...x }));
        // تحضيرة: كم حبة بتطلّع من كل صنف بيستعملها. صنف: كم حبة طلعت الطبخة، وكم بتطلّع كل عجينة داخلة فيه
        const counts = base ? calc.uses('r', id).recs.filter(p => p.kind === 'product').flatMap(p => makes(calc.recipe(p.id)).filter(m => m.id === id).map(m => ({ mark: `<span class="em">${esc(p.emoji)}</span>`, name: p.name, sub: `${qtyTxt(m.each, m.bu)} للحبة`, val: pieces(m.n) })))
          : [...(y > 1 ? [{ name: 'هالطبخة طلّعت', sub: `كلّفت كلها ${money(c.total)}`, val: pieces(y) }] : []), ...makes(c).map(m => ({ mark: lineMark({ t: 'r', id: m.id }), name: `طبخة «${m.name}» الكاملة بتكفّي`, sub: `${qtyTxt(m.each, m.bu)} للحبة`, val: pieces(m.n) }))];
        const tip = (y > 1 ? `الطبخة كلها (${pieces(y)}) بتجيب {N}، منها ربح {P}. ` : '') + (c.gf === 'yes' ? 'والخالي من الغلوتن بينباع أغلى من العادي، فما في داعي تنزل عن هالسعر.' : '');
        return `<div class="big">${ring(c.groups, `<small>${base ? 'المقادير كلها' : 'تكلفة الحبة'}</small><strong>${num(fix(base ? c.batch : c.unit))}</strong><small>${base ? 'د.أ' : trim(c.unit * 100, 1) + ' قرش'}</small>`, 'xl')}${legend(c.groups)}${gfBadge(c.gf)}${base && !bad ? `<div>${baseUnit(r, c)}</div>` : ''}</div>${issuesBox(c.issues)}
          ${bad ? '' : countRows(counts)}${bad || base ? '' : lab(c.unit, RC.range(c.unit, S()), r.price, undefined, tip, y)}<h3>وين راحت التكلفة؟</h3>${breakdown(base ? rows.map(x => ({ ...x, cost: x.cost * y })) : rows, base ? c.batch : c.unit)}`;
      },
      foot: `<button class="btn main" data-act="edit">${ic('edit')}تعديل الوصفة</button><button class="btn" data-act="dup">${ic('copy')}نسخة</button><button class="btn ghost" data-act="del" aria-label="حذف">${ic('trash')}</button>`,
      onInput: labInput,
      async onAct(a, b, sh) {
        const r = rec(); if (!r) return sh.close();
        labAct(a, b, sh, 'recs', rec);
        if (a === 'edit') editRec(id);
        if (a === 'dup') { const { u, demo, ...copy } = structuredClone(r); sh.close(); editRec(null, { ...copy, id: Store.uid(), name: r.name + ' (نسخة)', price: null }); }
        if (a === 'del') {
          const us = calc.uses('r', id), names = [...us.recs, ...us.offers].map(x => x.name);
          if (names.length) return toast('ما بينحذف وهو داخل بـ: ' + esc(names.join('، ')));
          if (await confirmBox(`حذف «${r.name}»؟`, 'رح ينحذف من كل أجهزتك.', 'احذف', true)) { sh.close(); save(() => Store.del('recs', id)); }
        }
      }
    });
    labDraw(s); s.after = () => labDraw(s);
  }

  /* ───── العروض ───── */
  function openOffer(id) {
    const rec = () => calc.live('offers').find(o => o.id === id);
    if (!rec()) return;
    const s = sheet({
      title: esc(rec().name), cls: 'tall',
      render() {
        const o = rec(); if (!o) return '<p class="note">هالعرض انحذف.</p>';
        const c = calc.offer(o), rg = c.issues.length ? null : offerRange(c);
        const rows = [...c.items.map(i => ({ name: i.name, sub: `${num(trim(i.qty || 0, 2))} × ${num(fix(i.unit))}`, cost: i.cost, mark: `<span class="em">${esc(i.emoji)}</span>` })), ...c.extras.map(l => ({ name: l.name, sub: lineQty(l, 1), cost: l.cost, issue: l.issue, mark: lineMark(l) })), { name: 'مصاريف عامة على التغليف', cost: c.over, mark: dot('ops') }];
        return `<div class="big">${ring(c.groups, `<small>العرض بيكلّفك</small><strong>${num(fix(c.total))}</strong><small>د.أ</small>`, 'xl')}${legend(c.groups)}</div>${issuesBox(c.issues)}
          ${c.regular != null ? `<p class="note">الأصناف لحالها بتنباع بـ ${money(c.regular)}.${rg && c.regular < rg.low ? ' <b class="amber">وهاد أصلاً تحت أقل ربح عندك، فالعرض ما بيزبط قبل ما ترفع أسعار الأصناف.</b>' : ''}</p>` : c.items.length ? '<p class="note">حط سعر بيع لكل صنف عشان يبيّن كم بيوفّر الزبون.</p>' : ''}
          ${lab(c.total, rg, o.price, c.regular)}<h3>من شو مكوّن؟</h3>${breakdown(rows, c.total)}`;
      },
      foot: `<button class="btn main" data-act="edit">${ic('edit')}تعديل العرض</button><button class="btn ghost" data-act="del" aria-label="حذف">${ic('trash')}</button>`,
      onInput: labInput,
      async onAct(a, b, sh) {
        const o = rec(); if (!o) return sh.close();
        labAct(a, b, sh, 'offers', rec);
        if (a === 'edit') editOffer(id);
        if (a === 'del' && await confirmBox(`حذف «${o.name}»؟`, 'رح ينحذف من كل أجهزتك.', 'احذف', true)) { sh.close(); save(() => Store.del('offers', id)); }
      }
    });
    labDraw(s); s.after = () => labDraw(s);
  }
  function editOffer(id) {
    const old = id && calc.live('offers').find(o => o.id === id), d = structuredClone(old || { id: Store.uid(), name: '', emoji: '🎁', items: [], extras: [], price: null }), was = JSON.stringify(d);
    const items = () => d.items.map((it, i) => { const r = calc.recs.get(it.id); return `<div class="line it" data-i="${i}"><b class="grow"><span class="em">${esc(r ? r.emoji : '')}</span>${esc(r ? r.name : 'محذوف')}</b><span class="lc" data-ic></span><span class="step"><button type="button" class="ib" data-act="dec" data-i="${i}" aria-label="نقّص">−</button>${nInput(`items.${i}.qty`, it.qty, 'aria-label="العدد"')}<button type="button" class="ib" data-act="inc" data-i="${i}" aria-label="زيد">+</button></span><button type="button" class="ib" data-act="rm" data-k="items" data-i="${i}" aria-label="شيل من العرض">${ic('trash')}</button></div>`; }).join('') || '<p class="note">ضيف الأصناف اللي بالعرض.</p>';
    const extras = () => { const c = calc.offer(d); return d.extras.map((l, i) => lineRow(l, i, c.extras[i], 'extras')).join(''); };
    const foot = () => { const c = calc.offer(d), rg = c.issues.length ? null : offerRange(c); return `<div class="live"><small>العرض بيكلّفك${c.issues.length ? ' (ناقصة)' : ''}</small><strong>${money(c.total)}</strong>${c.issues.length ? `<small class="amber">${esc(c.issues[0])}</small>` : `<small>${rg ? `البيع من ${num(rg.low.toFixed(2))} لـ ${num(rg.high.toFixed(2))} د.أ` : ''}</small>`}</div>`; };
    const refresh = s => { const c = calc.offer(d); $$('.it', s.el).forEach((e, i) => { $('[data-ic]', e).innerHTML = money(c.items[i].cost); }); $$('[data-ex] .line', s.el).forEach((e, i) => { $('[data-lc]', e).innerHTML = lc(c.extras[i]); }); $('[data-foot]', s.el).innerHTML = foot(); };
    const redraw = s => { $('[data-items]', s.el).innerHTML = items(); $('[data-ex]', s.el).innerHTML = extras(); refresh(s); };
    refresh(sheet({
      title: old ? 'تعديل العرض' : 'عرض جديد', cls: 'tall', dirty: () => JSON.stringify(d) !== was,
      body: `<label class="fld"><span>اسم العرض</span><span class="box"><input data-f="name" maxlength="80" value="${esc(d.name)}" placeholder="دزينة مشكّلة" autocomplete="off"></span></label>${emojiRow(d.emoji)}
        <h3>الأصناف</h3><div data-items>${items()}</div><button type="button" class="btn add" data-act="add">${ic('plus')}ضيف صنف</button>
        <h3>علب وتغليف وإضافات</h3><div data-ex>${extras()}</div><button type="button" class="btn add" data-act="addx">${ic('plus')}ضيف علبة أو إضافة</button>`,
      foot: `<div data-foot></div><button class="btn main" data-act="save">حفظ</button>`,
      onInput(el, s) {
        const f = el.dataset.f; if (!f) return;
        const [k, i, p] = f.split('.');
        if (p) d[k][i][p] = p === 'unit' ? el.value : parseNum(el.value); else d[f] = el.value;
        refresh(s);
      },
      async onAct(a, b, s) {
        const i = +b.dataset.i;
        if (a === 'emoji') { d.emoji = b.dataset.v; setSeg(b); }
        if (a === 'inc' || a === 'dec') { const it = d.items[i]; it.qty = Math.max(1, (it.qty || 0) + (a === 'inc' ? 1 : -1)); $('input', b.parentNode).value = it.qty; refresh(s); }
        if (a === 'rm') { d[b.dataset.k].splice(i, 1); redraw(s); }
        if (a === 'add') pick({ title: 'أي صنف؟', products: true, onPick: (t, x) => { const e = d.items.find(k => k.id === x); if (e) e.qty = (e.qty || 0) + 1; else d.items.push({ id: x, qty: 1 }); redraw(s); } });
        if (a === 'addx') pick({ title: 'شو بتضيف؟', bases: true, added: d.extras, onHas: (t, x) => focusLine(s, d.extras, '[data-ex] .line', t, x), onPick: (t, x) => { d.extras.push(newLine(t, x)); redraw(s); } });
        if (a === 'save') {
          d.name = d.name.trim();
          if (!d.name) return toast('اكتب اسم العرض');
          if (!d.items.length) return toast('ضيف صنف واحد على الأقل');
          delete d.demo;
          if (!save(() => Store.put('offers', d))) return;
          s.close(); toast('انحفظ'); if (!old) openOffer(d.id);
        }
      }
    }));
  }

  /* ───── جرة الغاز ───── */
  function mixerSheet(done) {
    const d = { mixKw: S().mixKw, kwh: S().kwh }, was = JSON.stringify(d);
    const out = () => { const m = RC.mixer(d); return `<div><small>كل 10 دقايق</small>${money(m.minute * 10)}</div><div><small>ساعة العجانة</small>${money(m.minute * 60)}</div>${m.est ? '<span class="dim">الخانة الفاضية بتنحسب بالتقدير</span>' : ''}`; };
    sheet({
      title: 'العجانة', cls: 'small', dirty: () => JSON.stringify(d) !== was,
      body: `${field('قوة العجانة', 'mixKw', d.mixKw, { suf: 'كيلوواط', ph: '1.1', hint: 'مكتوبة على لزقة العجانة. لو مكتوبة 1100W اكتب 1.1' })}${field('سعر كيلوواط الكهربا', 'kwh', d.kwh, { suf: 'دينار', ph: '0.15', hint: 'من فاتورة الكهربا: المبلغ ÷ الاستهلاك.' })}<div class="calcbar" data-out aria-live="polite">${out()}</div>`,
      foot: '<button class="btn main" data-act="save">حفظ</button>',
      onInput(el, s) { if (el.dataset.f) { d[el.dataset.f] = parseNum(el.value); $('[data-out]', s.el).innerHTML = out(); } },
      onAct(a, b, s) {
        if (a !== 'save') return;
        if (d.mixKw > 50) return toast('القوة بالكيلوواط: 1100W يعني 1.1');
        if (save(() => Store.commit([['settings', d]]))) { s.close(); toast('انحفظ'); if (done) done(); }
      }
    });
  }
  function gasSheet(done) {
    const keys = ['gasPrice', 'gasKg', 'gasMode', 'gasOven', 'gasA', 'gasB', 'gasM', 'gasH', 'gasKw'], d = Object.fromEntries(keys.map(k => [k, S()[k]]));
    if (RC.gas(d).rate == null && d.gasMode === 'weigh') d.gasMode = 'est'; // أول مرة: التقدير الجاهز، بدون وزن ولا حسابات
    const was = JSON.stringify(d);
    const how = () => d.gasMode === 'est' ? `<div class="fld"><span>أي فرن عندك؟</span>${seg('gasOven', d.gasOven, [['home', 'فرن بيت'], ['big', 'فرن بيت كبير (90 سم)'], ['pro', 'فرن محل']])}<small>رقم تقريبي لاستهلاك الفرن، بيكفي لحساب التكلفة. بدك أدق؟ جرّب طريقة الوزن.</small></div>`
      : d.gasMode === 'hours' ? field('الجرة بتكفّي كم ساعة تشغيل؟', 'gasH', d.gasH, { suf: 'ساعة', hint: 'احسب ساعات الفرن الفعلية من يوم ركّبتها لحد ما خلصت.' })
      : d.gasMode === 'kw' ? field('قدرة الفرن', 'gasKw', d.gasKw, { suf: 'كيلوواط', hint: 'مكتوبة على لوحة الفرن. هاي على أعلى نار، فالرقم تقديري.' })
      : `<div class="two">${field('وزن الجرة قبل', 'gasA', d.gasA, { suf: 'كيلو' })}${field('وزنها بعد', 'gasB', d.gasB, { suf: 'كيلو' })}</div>${field('وكم دقيقة اشتغل الفرن بينهم؟', 'gasM', d.gasM, { suf: 'دقيقة', hint: 'وزن الجرة كاملة بالحديد عادي، المهم الفرق. كل ما طال التشغيل صار الرقم أدق.' })}`;
    const out = () => { const g = RC.gas(d); return g.kgPrice == null ? '<span class="dim">اكتب سعر الجرة ووزن الغاز</span>' : `<div><small>كيلو الغاز</small>${money(g.kgPrice)}</div>` + (g.minute == null ? '<span class="dim">باقي استهلاك الفرن</span>' : `<div><small>الفرن بالساعة</small>${num(trim(g.rate, 3))} كيلو</div><div><small>ساعة الفرن</small>${money(g.minute * 60)}</div>`); };
    sheet({
      title: 'جرة الغاز', dirty: () => JSON.stringify(d) !== was,
      body: `<div class="two">${field('سعر الجرة', 'gasPrice', d.gasPrice, { suf: 'دينار' })}${field('وزن الغاز اللي فيها', 'gasKg', d.gasKg, { suf: 'كيلو', hint: 'الغاز لحاله بدون الحديد.' })}</div>
        <div class="fld"><span>كيف نعرف كم بيحرق فرنك؟</span>${seg('gasMode', d.gasMode, [['est', 'تقدير جاهز'], ['weigh', 'بالوزن (الأدق)'], ['hours', 'كم ساعة بتكفّي'], ['kw', 'قدرة الفرن']])}</div><div data-how>${how()}</div><div class="calcbar" data-out aria-live="polite">${out()}</div>`,
      foot: '<button class="btn main" data-act="save">حفظ</button>',
      onInput(el, s) { if (el.dataset.f) { d[el.dataset.f] = parseNum(el.value); $('[data-out]', s.el).innerHTML = out(); } },
      onAct(a, b, s) {
        if (a === 'seg' && b.dataset.k === 'gasOven') { d.gasOven = b.dataset.v; setSeg(b); $('[data-out]', s.el).innerHTML = out(); }
        else if (a === 'seg') { d.gasMode = b.dataset.v; setSeg(b); $('[data-how]', s.el).innerHTML = how(); $('[data-out]', s.el).innerHTML = out(); }
        if (a === 'save') {
          if (d.gasMode === 'weigh' && pos(d.gasA) && d.gasB != null && d.gasB >= d.gasA) return toast('الوزن بعد التشغيل لازم يكون أقل من قبل');
          if (save(() => Store.commit([['settings', d]]))) { s.close(); toast(RC.gas(d).minute == null ? 'انحفظ، بس لسا ناقص عشان ينحسب الغاز' : 'انحفظ. هلأ حط دقايق الفرن بكل وصفة'); if (done) done(); }
        }
      }
    });
  }

  /* ───── الإعدادات ───── */
  const theme = () => { try { return localStorage.getItem('rc:theme') || 'auto'; } catch (e) { return 'auto'; } };
  const syncText = () => ({ off: 'المزامنة مطفية', busy: 'عم بزامن…', ok: `كل شي محفوظ بالسحابة${Sync.at ? ` (${num(new Date(Sync.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }))})` : ''}`, offline: 'ما في نت. شغلك محفوظ عالجهاز وبيترفع لما يرجع', error: 'ما زبطت المزامنة. شغلك محفوظ عالجهاز، جرّب كمان شوي' }[Sync.state]);
  let installEvt = null;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function vSet() {
    const s = S(), g = RC.gas(s);
    return `<div class="ph"><h1>الإعدادات</h1></div>
      ${standalone ? '' : `<section class="card"><h2>نزّله على الموبايل</h2>${installEvt ? `<button class="btn main" data-act="install">${ic('phone')}نزّل التطبيق</button>` : `<p>${ios ? 'من سفاري: كبسة المشاركة، بعدين «إضافة إلى الشاشة الرئيسية».' : 'من كروم: القائمة ⋮، بعدين «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'}</p>`}</section>`}
      <section class="card"><h2>${ic('bolt')}العجانة</h2><p>كل 10 دقايق بتكلّفك ${money(RC.mixer(s).minute * 10)} كهربا${RC.mixer(s).est ? ' (تقدير لعجانة 20 لتر)' : ''}.</p><button class="btn" data-act="mixer">عدّل القوة وسعر الكهربا</button></section>
      <section class="card"><h2>${ic('flame')}الغاز</h2><p>${g.minute == null ? 'لسا ما عبّيت بيانات الجرة والفرن.' : `ساعة الفرن بتكلّفك ${money(g.minute * 60)}، وبيحرق ${num(trim(g.rate, 3))} كيلو بالساعة.`}</p><button class="btn ${g.minute == null ? 'main' : ''}" data-act="gas">${g.minute == null ? 'عبّي بيانات الجرة' : 'تعديل'}</button></section>
      <section class="card"><h2>الربح والتسعير</h2><div class="two">${field('أقل ربح بترضاه', 'mmin', s.mmin, { suf: '%' })}${field('أعلى ربح', 'mmax', s.mmax, { suf: '%' })}</div><p class="note">النسبة من سعر البيع: ربح 50% يعني اللي بيكلّفك 0.30 بتبيعه 0.60. حدد الأعلى حسب أسعار السوق عندك.</p>
        ${field('تقريب السعر لأقرب', 'step', s.step, { suf: 'دينار' })}${field('سعر ساعة الشغل', 'hour', s.hour, { suf: 'دينار' })}${field('مصاريف عامة (كهربا، إيجار…)', 'ohp', s.ohp, { suf: '%', hint: 'بتنزاد على تكلفة كل صنف.' })}<button class="btn main" data-act="save-set">حفظ</button></section>
      <section class="card"><h2>${ic('cloud')}المزامنة بين الأجهزة</h2>${Sync.on ? `<p id="syncState">${syncText()}</p><div class="code"><bdi dir="ltr">${Sync.pretty()}</bdi></div><p class="note">ابعت رابط الدخول للشركاء: بيفتحوه، بيختاروا اسمهم، وبيشوفوا نفس الحساب.</p><p class="note">احتفظ بالرمز: هو مفتاح بياناتك المشفّرة، وبدونه ما بترجع من السحابة. أي حدا معه الرمز أو الرابط بيشوفها وبيعدّلها.</p><div class="row"><button class="btn main" data-act="sync-link">${ic('copy')}انسخ رابط الدخول</button><button class="btn" data-act="sync-copy">${ic('copy')}انسخ الرمز</button><button class="btn" data-act="sync-now">زامن هلأ</button><button class="btn ghost" data-act="sync-off">وقّفها عالجهاز</button></div>`
        : `<p>بياناتك هلأ على هالجهاز بس. فعّلها عشان تفتحها من الموبايل والكمبيوتر، وبتترفع مشفّرة.</p><div class="row"><button class="btn main" data-act="sync-on">فعّل المزامنة</button><button class="btn" data-act="sync-join">عندي رمز</button></div>`}</section>
      <section class="card"><h2>هالجهاز</h2><p>${Me.name ? `الاسم: <b>${esc(Me.name)}</b>` : 'لسا بدون اسم.'}</p><p class="note">رقم الجهاز <bdi dir="ltr">${Me.dev}</bdi> (${esc(Me.ua)}). بينكتب مع الاسم جنب كل تسجيل. لو انمسحت بيانات المتصفح بيصير جهاز جديد.</p><div class="row"><button class="btn" data-act="me">${Me.name ? 'تبديل الحساب' : 'مين إنت؟'}</button><button class="btn" data-act="log">سجل الكتابات</button></div></section>
      <section class="card"><h2>الشكل</h2>${seg('theme', theme(), [['light', 'فاتح'], ['dark', 'داكن'], ['auto', 'مثل الجهاز']])}</section>
      <section class="card"><h2>نسخة احتياطية</h2><div class="row"><button class="btn" data-act="export">نزّل ملف</button><label class="btn">رجّع من ملف<input type="file" id="imp" accept=".json,application/json" class="vh"></label></div></section>${demoBar()}`;
  }
  function applyTheme(t, ev) {
    const set = () => {
      const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      $('meta[name=theme-color]').content = dark ? '#170e19' : '#f5f1f6'; drawTop();
    };
    try { localStorage.setItem('rc:theme', t); } catch (e) { /* عادي */ }
    if (!ev || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return set();
    const r = ev.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(set).ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 480, easing: 'cubic-bezier(.3,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  }
  function joinSheet(preset = '') {
    sheet({
      title: preset ? 'افتح الحساب المشترك' : 'عندي رمز مزامنة', cls: 'small', body: `<label class="fld"><span>الرمز</span><span class="box"><input data-code dir="ltr" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" value="${esc(preset)}"></span><small>اللي على هالجهاز بينضاف للي بالسحابة، وما بينمحى شي.</small></label>`,
      foot: `<button class="btn main" data-act="join">${preset ? 'افتح' : 'اربط الجهاز'}</button>`,
      async onAct(a, b, s) {
        if (a !== 'join') return;
        const c = $('[data-code]', s.el).value;
        if (!Sync.valid(c)) return toast('الرمز 16 حرف ورقم. تأكد إنك نسخته كامل');
        b.disabled = true; const r = await Sync.join(c); b.disabled = false;
        if (r === 'ok') { s.close(); toast('انربط الجهاز'); go('days'); } else toast(r === 'missing' ? 'ما لقيت بيانات بهالرمز. راجعه حرف حرف' : 'ما زبط الاتصال. تأكد من النت وجرّب كمان مرة');
      }
    });
  }

  /* ───── مثال جاهز ───── */
  function demo() {
    const id = {}, k = n => id[n] || (id[n] = Store.uid()), at = Date.now();
    const I = (n, name, cat, price, qty, unit, x) => ['ings', { id: k(n), demo: 1, name, cat, price, qty, unit, waste: null, gpu: null, gf: 'yes', hist: [{ p: price, q: qty, n: unit, at }], ...x }];
    const L = (n, qty, unit = 'g', t = 'i') => ({ t, id: k(n), qty, unit }), R = (n, name, emoji, lines, x) => ['recs', { id: k(n), demo: 1, name, emoji, kind: 'product', yield: 1, yunit: 'pc', lines, ...x }];
    Store.commit([
      I('fl', 'طحين خالي غلوتن', 'flour', 9, 5, 'kg'), I('ch', 'جبنة', 'dairy', 4, 300, 'g'), I('po', 'بطاطا', 'veg', 0.6, 1, 'kg', { waste: 15 }), I('sp', 'سبانخ', 'veg', 0.8, 1, 'kg', { waste: 25 }), I('on', 'بصل', 'veg', 0.5, 1, 'kg', { waste: 10 }),
      I('ol', 'زيت زيتون', 'fat', 5, 1, 'l', { gpu: 915 }), I('ye', 'خميرة', 'flour', 1.2, 100, 'g'), I('su', 'سكر', 'sweet', 0.65, 1, 'kg'), I('bx', 'علبة كرتون', 'pack', 5, 50, 'pc'),
      R('do', 'عجينة المعجنات', '🥣', [L('fl', 1000), L('ol', 80, 'ml'), L('ye', 12), L('su', 25)], { kind: 'base', yield: 1650, yunit: 'g' }),
      R('r1', 'معجنة بطاطا', '🥔', [L('do', 1, RC.BATCH, 'r'), L('po', 1200), L('on', 240), L('ol', 90)], { yield: 30, price: 0.35 }), R('r2', 'معجنة سبانخ', '🥬', [L('do', 55, 'g', 'r'), L('sp', 45), L('on', 10), L('ol', 4)], { price: 0.35 }), R('r3', 'معجنة جبنة', '🧀', [L('do', 55, 'g', 'r'), L('ch', 20)], { price: 0.6 }),
      ['offers', { id: k('of'), demo: 1, name: 'دزينة مشكّلة', emoji: '🎁', items: [{ id: k('r1'), qty: 4 }, { id: k('r2'), qty: 4 }, { id: k('r3'), qty: 4 }], extras: [L('bx', 1, 'pc')], price: 4.75 }]
    ], 'ضاف المثال الجاهز');
  }
  function clearDemo() { // المثال اللي صار داخل بشغلك الحقيقي بيضل
    const keep = new Set(), mark = r => [...(r.lines || []), ...(r.items || []), ...(r.extras || [])].forEach(l => { if (keep.has(l.id)) return; keep.add(l.id); const x = calc.recs.get(l.id); if (x) mark(x); });
    [...calc.live('recs'), ...calc.live('offers')].filter(r => !r.demo).forEach(mark);
    Store.commit(RC.COLLS.flatMap(c => calc.live(c).filter(x => x.demo && !keep.has(x.id)).map(x => [c, { id: x.id, d: 1 }])).concat(RC.COLLS.flatMap(c => calc.live(c).filter(x => x.demo && keep.has(x.id)).map(({ demo: _, ...x }) => [c, x]))), 'مسح المثال الجاهز');
  }

  /* ───── الكبسات ───── */
  const ACT = {
    tab: b => go(b.dataset.v), 'new-ing': () => editIng(), 'edit-ing': b => editIng(b.dataset.id), 'new-rec': () => editRec(), 'new-batch': () => { recKind = 'product'; editRec(); }, 'open-rec': b => openRec(b.dataset.id), 'new-offer': () => calc.live('recs').some(r => r.kind === 'product') ? editOffer() : toast('ضيف أصناف أول، بعدين اجمعها بعرض'), 'open-offer': b => openOffer(b.dataset.id),
    'new-day': () => editDay(), 'edit-day': b => back ? toast('هالحسبة مسكّرة، للقراءة بس') : editDay(b.dataset.id), 'new-pay': b => editPay(null, b.dataset.id), 'edit-pay': b => back ? toast('هالحسبة مسكّرة، للقراءة بس') : editPay(b.dataset.id), partners: () => partnersSheet(), tally: b => { back += +b.dataset.v; draw(); }, 'new-tally': () => newTally(), 'undo-tally': () => undoTally(), log: () => logSheet(), me: () => meSheet(draw),
    free: () => freeSheet(), 'free-copy': () => freeCopy(), 'new-order': () => editOrder(), 'edit-order': b => editOrder(b.dataset.id), 'order-done': b => setDone(b.dataset.id, true), 'order-back': b => { doneOpen = true; setDone(b.dataset.id, false); },
    gas: () => gasSheet(), mixer: () => mixerSheet(() => draw()), demo: () => { if (save(demo)) { go('recs'); toast('هاي أسعار مثال، غيّرها لأسعارك'); } },
    'demo-clear': async () => { if (await confirmBox('مسح المثال؟', 'شغلك ما بيتأثر، وأي مكوّن مثال داخل بوصفاتك بيضل.', 'امسحه', true)) save(clearDemo); },
    'quick-save': () => editIng(null, { price: quick.p, qty: quick.q, unit: quick.unit }),
    theme: b => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', b),
    seg: b => { if (b.dataset.k === 'kind') { recKind = b.dataset.v; draw(); } if (b.dataset.k === 'theme') { setSeg(b); applyTheme(b.dataset.v, b); } },
    'save-set': () => {
      const v = Object.fromEntries(['mmin', 'mmax', 'step', 'hour', 'ohp'].map(f => [f, parseNum($(`#main [data-f=${f}]`).value)]));
      if (v.mmin == null || v.mmax == null || v.mmin > v.mmax || v.mmax >= 100) return toast('أقل ربح لازم يكون أصغر من الأعلى، والأعلى تحت 100%');
      if (!pos(v.step)) return toast('التقريب لازم يكون أكبر من صفر، مثلاً 0.05');
      if (save(() => Store.commit([['settings', v]]))) toast('انحفظ، وتحدّثت كل الأسعار');
    },
    'sync-pill': () => { go('set'); Sync.run(); }, 'sync-now': () => Sync.run(), 'sync-join': () => joinSheet(),
    'sync-on': async b => { b.disabled = true; const ok = await Sync.start(); draw(); $('.code').scrollIntoView({ block: 'center' }); toast(ok ? 'تفعّلت. انسخ الرمز واحفظه' : 'ما زبط الاتصال، وبضل أحاول لحالي'); },
    'sync-link': async () => { try { await navigator.clipboard.writeText(location.href.split('#')[0] + '#join=' + Sync.pretty()); toast('انتسخ الرابط. ابعته للشركاء بس'); } catch (e) { toast('ما زبط النسخ، ابعت الرمز بدله'); } },
    'sync-copy': async () => { try { await navigator.clipboard.writeText(Sync.pretty()); toast('انتسخ الرمز'); } catch (e) { toast('ما زبط النسخ، حدده بإيدك'); } },
    'sync-off': async () => { if (await confirmBox('توقيف المزامنة عالجهاز؟', 'بياناتك بتضل هون وبالسحابة. احفظ الرمز قبل إذا بدك ترجع تربط.', 'وقّفها', true)) { Sync.stop(); draw(); } },
    install: async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; draw(); },
    export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Store.exportFile()], { type: 'application/json' })); a.download = `recipe-cost-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.closest('dialog') && ACT[b.dataset.act]) ACT[b.dataset.act](b); });
  $('#main').addEventListener('input', e => {
    const el = e.target, f = el.dataset.f; tidy(el);
    if (el.id === 'q') { q = el.value; $('#list').innerHTML = VIEWS[tab].list(); }
    if (tab === 'home' && f) {
      quick[f] = f === 'unit' || f === 'uunit' ? el.value : parseNum(el.value);
      if (f === 'unit') { const u = RC.unitsFor({ unit: quick.unit }); quick.uunit = u[0]; $('[data-f=uunit]').outerHTML = unitSel('uunit', u[0], u); }
      quickOut();
    }
  });
  $('#main').addEventListener('change', async e => {
    if (e.target.id !== 'imp' || !e.target.files[0]) return;
    const f = e.target.files[0]; e.target.value = '';
    if (!await confirmBox('ترجيع النسخة؟', 'اللي بالملف بيرجع فوق الموجود بنفس الاسم، والباقي ما بينلمس.', 'رجّعها')) return;
    try { const n = Store.importFile(await f.text()); toast(`رجعت النسخة (${num(n)} سجل)`); } catch (err) { console.warn(err); toast('هالملف مش نسخة احتياطية من التطبيق'); }
  });
  Store.on(why => {
    if (why === 'sync') return drawTop();
    recompute();
    const typing = document.activeElement && document.activeElement.closest('#main') && document.activeElement.matches('input,select');
    if (why === 'local' || !typing) draw(); // تحديث جاي من جهاز ثاني ما بيقطع عليك الكتابة
    stack.forEach(s => { if (s.after && (why === 'local' || !s.el.contains(document.activeElement) || !document.activeElement.matches('input'))) { s.draw(); s.after(); } });
  });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (tab === 'set') draw(); });
  addEventListener('appinstalled', () => { installEvt = null; if (tab === 'set') draw(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (theme() === 'auto') applyTheme('auto'); });

  // رابط الدخول: الرمز بعد # فما بينبعت لأي سيرفر، وبينمسح من شريط العنوان
  const invited = /^#join=([A-Z0-9-]{16,24})$/i.exec(location.hash);
  if (invited) history.replaceState(null, '', location.pathname + location.search);

  // فات من صفحة «تطبيقاتي»: بنعرضله كبسة الرجوع إلها
  try { document.getElementById('hubBtn').hidden = sessionStorage.getItem('hub') !== '1'; } catch (e) { /* بدونها */ }
  applyTheme(theme()); draw();
  if (invited && Sync.valid(invited[1]) && !Sync.on) joinSheet(invited[1]);
  else if (invited && Sync.on) go('days');
  else askMe();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(e => console.warn('offline off', e));
  Sync.run();
})();
