
/* =====================================================================================
   حسابات الصيدلية — محرك المزامنة بالعمليات (المرحلة 1)

   الفكرة: مفيش جهازين بيكتبوا نفس الملف. كل جهاز عنده ملف سجل خاص بيه على Drive
   (ops-<device>.json) بيكتب فيه عملياته هو بس، وبيقرأ سجلات الأجهزة التانية ويدمجها
   عند نفسه عملية عملية. ملف البيانات القديم (pharmacy-data.json) بيفضل موجود كمرآة
   للنسخ القديمة (الكمبيوتر 4.0.4 مثلاً) لحد ما كل الأجهزة تتحدث.

   العملية: {id, d(الجهاز), s(رقم متسلسل للجهاز), v(آخر نسخ شافها من الأجهزة التانية),
             t(وقت للعرض), op(add|del|set|delta|delmark), e(acc|tx|user|trash|doc),
             a(الحساب), r(السجل), f(الحقل), o(القيمة القديمة), n(الجديدة), x(الفرق)}
   ===================================================================================== */
window.PharmacyOps = (function () {
  'use strict';

  var VER = 1;
  var SNAP_EVERY = 200;          // عدد العمليات في السجل قبل ما نعمله لقطة

  function isPlain(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function clone(o) { return o == null ? null : JSON.parse(JSON.stringify(o)); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function round(v) { return Math.round(v * 100) / 100; }
  function same(a, b) { return JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b); }

  /* الحقول الرقمية اللي بتتزامن كفرق. أي رقم تاني بيتزامن كقيمة. */
  var DELTA = { tx: { amount: 1 }, acc: { term: 1 }, doc: { grace: 1 } };

  /* ------------------------------------------------------------------ الفرق بين نسختين */

  function diff(prev, next) {
    var ops = [];
    prev = prev || {}; next = next || {};

    var pa = {}, na = {};
    (prev.accounts || []).forEach(function (a) { if (a && a.id) pa[a.id] = a; });
    (next.accounts || []).forEach(function (a) { if (a && a.id) na[a.id] = a; });

    Object.keys(na).forEach(function (id) {
      var n = na[id], p = pa[id];
      if (!p) { ops.push({ op: 'add', e: 'acc', r: id, p: clone(n) }); return; }
      var done = {};
      Object.keys(n).concat(Object.keys(p)).forEach(function (f) {
        if (f === 'tx' || done[f]) return;
        done[f] = 1;
        if (same(p[f], n[f])) return;
        if (DELTA.acc[f] && num(p[f]) && num(n[f])) ops.push({ op: 'delta', e: 'acc', r: id, f: f, o: clone(p[f]), x: round(n[f] - p[f]) });
        else ops.push({ op: 'set', e: 'acc', r: id, f: f, o: clone(p[f]), n: clone(n[f]) });
      });
      var pt = {}, nt = {};
      (p.tx || []).forEach(function (t) { if (t && t.id) pt[t.id] = t; });
      (n.tx || []).forEach(function (t) { if (t && t.id) nt[t.id] = t; });
      Object.keys(nt).forEach(function (tid) {
        var t2 = nt[tid], t1 = pt[tid];
        if (!t1) { ops.push({ op: 'add', e: 'tx', a: id, r: tid, p: clone(t2) }); return; }
        Object.keys(t2).forEach(function (f) {
          if (same(t1[f], t2[f])) return;
          if (DELTA.tx[f] && num(t1[f]) && num(t2[f])) ops.push({ op: 'delta', e: 'tx', a: id, r: tid, f: f, o: clone(t1[f]), x: round(t2[f] - t1[f]) });
          else ops.push({ op: 'set', e: 'tx', a: id, r: tid, f: f, o: clone(t1[f]), n: clone(t2[f]) });
        });
      });
      Object.keys(pt).forEach(function (tid) { if (!nt[tid]) ops.push({ op: 'del', e: 'tx', a: id, r: tid }); });
    });
    Object.keys(pa).forEach(function (id) { if (!na[id]) ops.push({ op: 'del', e: 'acc', r: id }); });

    [['users', 'user'], ['trash', 'trash']].forEach(function (pair) {
      var coll = pair[0], kind = pair[1], p1 = {}, n1 = {};
      (prev[coll] || []).forEach(function (x) { var k = x && (x.id || x.name); if (k) p1[k] = x; });
      (next[coll] || []).forEach(function (x) { var k = x && (x.id || x.name); if (k) n1[k] = x; });
      Object.keys(n1).forEach(function (k) { if (!p1[k]) ops.push({ op: 'add', e: kind, r: k, p: clone(n1[k]) }); });
      Object.keys(p1).forEach(function (k) { if (!n1[k]) ops.push({ op: 'del', e: kind, r: k }); });
    });

    var pd = {};
    (prev.del || []).forEach(function (x) { pd[x] = 1; });
    (next.del || []).forEach(function (x) { if (!pd[x]) ops.push({ op: 'delmark', r: x }); });

    ['grace', 'pname', 'logo', 'snooze', 'archive'].forEach(function (f) {
      if (same(prev[f], next[f])) return;
      if (DELTA.doc[f] && num(prev[f]) && num(next[f])) ops.push({ op: 'delta', e: 'doc', f: f, o: clone(prev[f]), x: round(next[f] - prev[f]) });
      else ops.push({ op: 'set', e: 'doc', f: f, o: clone(prev[f]), n: clone(next[f]) });
    });

    return ops;
  }

  /* ------------------------------------------------------------------ تطبيق العمليات */

  function applyOne(doc, o) {
    var acc = null, row = null, i;
    if (o.e === 'doc') {
      if (o.op === 'delta') { if (num(doc[o.f])) doc[o.f] = round(doc[o.f] + o.x); }
      else doc[o.f] = o.n === undefined ? null : clone(o.n);
      return true;
    }
    if (o.op === 'delmark') {
      doc.del = Array.isArray(doc.del) ? doc.del : [];
      if (doc.del.indexOf(o.r) < 0) { doc.del.push(o.r); return true; }
      return false;
    }
    if (o.e === 'acc') {
      doc.accounts = Array.isArray(doc.accounts) ? doc.accounts : [];
      for (i = 0; i < doc.accounts.length; i++) if (doc.accounts[i] && doc.accounts[i].id === o.r) { acc = doc.accounts[i]; break; }
      if (o.op === 'add') { if (!acc) { doc.accounts.push(clone(o.p)); return true; } return false; }
      if (o.op === 'del') { if (acc) { doc.accounts.splice(doc.accounts.indexOf(acc), 1); return true; } return false; }
      if (!acc) return false;
      if (o.op === 'delta') { if (num(acc[o.f])) { acc[o.f] = round(acc[o.f] + o.x); return true; } return false; }
      acc[o.f] = o.n === undefined ? null : clone(o.n);
      return true;
    }
    if (o.e === 'tx') {
      doc.accounts = Array.isArray(doc.accounts) ? doc.accounts : [];
      for (i = 0; i < doc.accounts.length; i++) if (doc.accounts[i] && doc.accounts[i].id === o.a) { acc = doc.accounts[i]; break; }
      if (!acc) return false;
      acc.tx = Array.isArray(acc.tx) ? acc.tx : [];
      for (i = 0; i < acc.tx.length; i++) if (acc.tx[i] && acc.tx[i].id === o.r) { row = acc.tx[i]; break; }
      if (o.op === 'add') { if (!row) { acc.tx.push(clone(o.p)); return true; } return false; }
      if (o.op === 'del') {
        if (!row) return false;
        acc.tx.splice(acc.tx.indexOf(row), 1);
        doc.del = Array.isArray(doc.del) ? doc.del : [];
        if (doc.del.indexOf(o.r) < 0) doc.del.push(o.r);
        return true;
      }
      if (!row) return false;
      if (o.op === 'delta') { if (num(row[o.f])) { row[o.f] = round(row[o.f] + o.x); return true; } return false; }
      row[o.f] = o.n === undefined ? null : clone(o.n);
      return true;
    }
    if (o.e === 'user' || o.e === 'trash') {
      var key = o.e === 'user' ? 'users' : 'trash';
      doc[key] = Array.isArray(doc[key]) ? doc[key] : [];
      var at = -1;
      for (i = 0; i < doc[key].length; i++) {
        var x = doc[key][i] || {}, k = x.id || x.name;
        if (k === o.r) { at = i; break; }
      }
      if (o.op === 'add') { if (at < 0) { doc[key].push(clone(o.p)); return true; } return false; }
      if (o.op === 'del') { if (at >= 0) { doc[key].splice(at, 1); return true; } return false; }
    }
    return false;
  }

  /* ------------------------------------------------------------------ تطبيق العمليات + قواعد التضارب */

  function keyOf(o) {
    if (o.e === 'doc') return 'doc|' + o.f;
    if (o.op === 'delmark') return 'delmark|' + o.r;
    if (o.op === 'add' || o.op === 'del') return o.e + '|' + (o.a || '') + '|' + (o.r || '');
    return o.e + '|' + (o.a || '') + '|' + (o.r || '') + '|' + (o.f || '');
  }
  function entKey(o) { return o.e + '|' + (o.a || '') + '|' + (o.r || ''); }
  function sawOp(a, b) { return ((a.v || {})[b.d] || 0) >= b.s; }        // هل a شاف عملية b وقت ما عمل عمليته
  function concurrent(a, b) { return a.d !== b.d && !sawOp(a, b) && !sawOp(b, a); }
  function isNumOp(o) { return o.op === 'delta'; }

  function entityLabel(doc, o) {
    var acc = null, i;
    for (i = 0; i < (doc.accounts || []).length; i++) if (doc.accounts[i].id === (o.e === 'acc' ? o.r : o.a)) { acc = doc.accounts[i]; break; }
    var row = null;
    if (acc && o.e === 'tx') for (i = 0; i < (acc.tx || []).length; i++) if (acc.tx[i].id === o.r) { row = acc.tx[i]; break; }
    var out = { acc: acc ? acc.name : '', row: '' };
    if (row) out.row = (row.type === 'pay' ? 'دفع' : row.type === 'ret' ? 'مرتجع' : 'فاتورة') + (row.no ? ' ' + row.no : '') + ' — ' + (row.date || '');
    return out;
  }

  function currentValue(doc, o) {
    var i, acc = null, row = null;
    if (o.e === 'doc') return doc[o.f];
    for (i = 0; i < (doc.accounts || []).length; i++) if (doc.accounts[i].id === (o.e === 'acc' ? o.r : o.a)) { acc = doc.accounts[i]; break; }
    if (!acc) return undefined;
    if (o.e === 'acc') return o.f ? acc[o.f] : acc;
    for (i = 0; i < (acc.tx || []).length; i++) if (acc.tx[i].id === o.r) { row = acc.tx[i]; break; }
    if (!row) return undefined;
    return o.f ? row[o.f] : row;
  }

  function applyOps(doc, ops, applied, ctx) {
    var out = clone(doc) || { accounts: [] };
    applied = applied || {};
    ctx = ctx || {};
    var conflicts = ctx.conflicts || [];
    var resolutions = ctx.resolutions || [];
    var changed = false, seen = {}, fresh = [];

    var list = (ops || []).slice().sort(function (a, b) { return (a.s - b.s) || String(a.d).localeCompare(String(b.d)); });
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (!o || !o.d || !(o.s > 0)) continue;
      var k0 = o.d + '|' + o.s;
      if (seen[k0]) continue;
      if ((applied[o.d] || 0) >= o.s) continue;
      seen[k0] = 1;
      fresh.push(o);
    }

    /* قرارات الحل الأول: بتشيل التضارب وبتحدد القيمة */
    fresh.filter(function (o) { return o.op === 'resolve'; }).forEach(function (o) {
      var at = -1;
      for (var j = 0; j < conflicts.length; j++) if (conflicts[j].id === o.cid) { at = j; break; }
      if (at >= 0) {
        var c = conflicts[at];
        if (c.kind === 'dup-name') {
          ensureAccount(out, c.pA); ensureAccount(out, c.pB);
          if (o.choice === 'merge') mergeAccounts(out, c.idA, c.idB);
        } else if (o.choice === 'a' || o.choice === 'b' || o.choice === 'custom') {
          var chosen = o.value;
          if (chosen === undefined || chosen === null) chosen = (o.choice === 'a' ? c.valA : c.valB);
          setPath(out, c, chosen);
        }
        conflicts.splice(at, 1);
        resolutions.push({ cid: o.cid, kind: c.kind, acc: c.accName, row: c.rowName, field: c.field, choice: o.choice, value: o.value !== undefined ? o.value : null, by: o.by || o.d, t: o.t || 0 });
        changed = true;
      }
      applied[o.d] = o.s;
    });

    var dataOps = fresh.filter(function (o) { return o.op !== 'resolve' && o.op !== 'conflict'; });
    var held = {};   // مفاتيح واقفة على تضارب في الدفعة دي

    for (var n = 0; n < dataOps.length; n++) {
      var op = dataOps[n];
      var key = keyOf(op), ek = entKey(op);
      if (held[key] || held[ek]) { applied[op.d] = op.s; continue; }

      /* هل فيه عملية تانية من جهاز تاني على نفس الحقل/الكيان ومحدش شاف التاني؟ */
      var pool = dataOps.slice(0, n).concat(ctx.localOps || []);
      var rivals = pool.filter(function (p) {
        if (p.d === op.d) return false;
        if (keyOf(p) === key) return true;
        var pEnt = (p.op === 'add' || p.op === 'del'), oEnt = (op.op === 'add' || op.op === 'del');
        if (pEnt && oEnt && entKey(p) === ek) return true;
        if (op.op === 'del' && keyOf(p).indexOf(ek + '|') === 0) return true;
        if (p.op === 'del' && keyOf(op).indexOf(entKey(p) + '|') === 0) return true;
        if (op.op === 'add' && p.op === 'add' && op.e === 'acc' && p.e === 'acc') {
          var n1 = String(((op.p || {}).name) || '').trim(), n2 = String(((p.p || {}).name) || '').trim();
          if (n1 && n1 === n2) return true;
        }
        return false;
      }).filter(function (p) { return concurrent(p, op); });

      if (rivals.length) {
        var other = rivals[rivals.length - 1];
        var verdict = decide(out, other, op);
        if (verdict === 'conflict') {
          var rec = makeConflict(out, other, op);
          var known = false;
          for (var q = 0; q < conflicts.length; q++) if (conflicts[q].id === rec.id) known = true;
          if (!known) conflicts.push(rec);
          held[key] = 1;
          if (rec.kind === 'del-edit' || rec.kind === 'dup-name') held[ek] = 1;
          applied[op.d] = op.s;
          continue;
        }
        if (verdict === 'merged') {          // اتنين في نفس الاتجاه: بيتجمعوا
          if (applyOne(out, op)) changed = true;
          applied[op.d] = op.s;
          continue;
        }
      }
      if (applyOne(out, op)) changed = true;
      applied[op.d] = op.s;
    }

    return { doc: out, applied: applied, changed: changed, conflicts: conflicts, resolutions: resolutions };
  }

  /* 'ok' = مفيش مشكلة، 'merged' = اتنين في نفس الاتجاه اتجمعوا، 'conflict' = محتاج قرار */
  function decide(doc, a, b) {
    if (a.op === 'del' || b.op === 'del') {
      if (a.op === 'del' && b.op === 'del') return 'ok';
      return 'conflict';                                   // حذف ضد تعديل
    }
    if (a.op === 'add' && b.op === 'add') {
      var na = a.e === 'acc' ? (a.p || {}).name : null;
      var nb = b.e === 'acc' ? (b.p || {}).name : null;
      if (a.e === 'acc' && na && nb && String(na).trim() === String(nb).trim()) return 'conflict';   // نفس الاسم
      return 'ok';
    }
    if (isNumOp(a) && isNumOp(b)) {
      if ((a.x > 0 && b.x > 0) || (a.x < 0 && b.x < 0)) {
        var cur = currentValue(doc, b);
        var sum = (num(cur) ? cur : 0) + a.x + b.x;
        if (sum < 0) return 'conflict';                    // الدمج هيخلي الرقم سالب
        return 'merged';
      }
      return 'conflict';                                   // واحد زوّد والتاني نقّص
    }
    if (a.op === 'set' && b.op === 'set') {
      if (same(a.n, b.n)) return 'ok';
      return 'conflict';                                   // قيمتين مختلفتين
    }
    if (a.op === 'delmark' || b.op === 'delmark') return 'ok';
    return 'ok';
  }

  function makeConflict(doc, a, b) {
    if (String(a.d) > String(b.d)) { var sw = a; a = b; b = sw; }
    var lab = entityLabel(doc, b);
    var kind = 'text';
    if (a.op === 'del' || b.op === 'del') kind = 'del-edit';
    else if (a.op === 'add' && b.op === 'add') kind = 'dup-name';
    else if (isNumOp(a) && isNumOp(b)) kind = 'num-opposite';
    else if (a.op === 'set' && b.op === 'set' && (typeof a.n === 'number' || typeof b.n === 'number')) kind = 'num-opposite';
    var val = function (o) {
      if (isNumOp(o)) { var base = (o.o !== undefined && num(o.o)) ? o.o : (num(currentValue(doc, o)) ? currentValue(doc, o) : 0); return round(base + o.x); }
      if (o.op === 'del') return null;
      if (o.op === 'add') return (o.p || {});
      return o.n;
    };
    return {
      id: 'c:' + [a.d + '-' + a.s, b.d + '-' + b.s].sort().join(':'),
      kind: kind, e: b.e, a: b.a || '', r: b.r || '', f: b.f || '',
      accName: lab.acc, rowName: lab.row,
      field: b.f || '',
      original: (a.o !== undefined ? a.o : currentValue(doc, b)),
      devA: a.d, valA: val(a), tsA: a.t || 0,
      devB: b.d, valB: val(b), tsB: b.t || 0,
      idA: a.op === 'add' ? a.r : '', idB: b.op === 'add' ? b.r : '',
      pA: a.op === 'add' ? clone(a.p) : null, pB: b.op === 'add' ? clone(b.p) : null,
      nameA: a.op === 'add' ? (a.p || {}).name : '', nameB: b.op === 'add' ? (b.p || {}).name : '',
      at: Date.now()
    };
  }

  function setPath(doc, c, value) {
    var i, acc = null, row = null;
    if (c.e === 'doc') { doc[c.f] = value; return true; }
    for (i = 0; i < (doc.accounts || []).length; i++) if (doc.accounts[i].id === (c.e === 'acc' ? c.r : c.a)) { acc = doc.accounts[i]; break; }
    if (!acc) return false;
    if (c.e === 'acc') { acc[c.f] = value; return true; }
    for (i = 0; i < (acc.tx || []).length; i++) if (acc.tx[i].id === c.r) { row = acc.tx[i]; break; }
    if (!row) return false;
    row[c.f] = value; return true;
  }

  function ensureAccount(doc, p) {
    if (!p || !p.id) return;
    doc.accounts = Array.isArray(doc.accounts) ? doc.accounts : [];
    for (var i = 0; i < doc.accounts.length; i++) if (doc.accounts[i].id === p.id) return;
    doc.accounts.push(clone(p));
  }

  function mergeAccounts(doc, idA, idB) {
    var a = null, b = null, i;
    for (i = 0; i < (doc.accounts || []).length; i++) {
      if (doc.accounts[i].id === idA) a = doc.accounts[i];
      if (doc.accounts[i].id === idB) b = doc.accounts[i];
    }
    if (!a || !b || a === b) return false;
    a.tx = Array.isArray(a.tx) ? a.tx : [];
    var have = {};
    a.tx.forEach(function (t) { have[t.id] = 1; });
    (b.tx || []).forEach(function (t) { if (!have[t.id]) a.tx.push(t); });
    doc.accounts.splice(doc.accounts.indexOf(b), 1);
    return true;
  }

  /* ------------------------------------------------------------------ المحرك */

  function create(cfg) {
    cfg = cfg || {};
    var drive = cfg.drive;
    if (!drive) throw new Error('PharmacyOps needs a drive');
    var device = String(cfg.deviceId || 'dev');
    var dataName = cfg.dataName || 'pharmacy-data.json';
    var pollMs = cfg.pollMs || 2500;
    var snapEvery = cfg.snapEvery || SNAP_EVERY;
    var pushDelay = cfg.pushDelay || 800;
    var KEY = cfg.key || 'pharmacy-ops-v1';
    var OK = KEY + '-outbox';
    var storeGet = cfg.storeGet || function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
    var storeSet = cfg.storeSet || function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
    var now = cfg.now || function () { return Date.now(); };

    var status = { phase: 'off', lastAt: null, lastResult: 'none', pending: false, conflict: null, error: null, device: device };
    var enabled = false, busy = false, paused = false, timer = null, pushTimer = null, fails = 0;
    var cache = {};                 // name -> {version, text, parsed}
    var base = null;                // نسخة البيانات وقت آخر توليد عمليات
    var logLines = [];              // سجل المزامنة اللي بيتعرض للمستخدم

    function loadMeta() {
      var m = null;
      try { m = JSON.parse(storeGet(KEY) || 'null'); } catch (e) { m = null; }
      if (!m || typeof m !== 'object') m = {};
      if (m.device !== device) { m = { device: device, seq: 0, uploaded: 0, applied: {} }; }
      m.applied = m.applied || {};
      m.conflicts = Array.isArray(m.conflicts) ? m.conflicts : [];
      m.resolutions = Array.isArray(m.resolutions) ? m.resolutions : [];
      if (typeof m.seq !== 'number') m.seq = 0;
      if (typeof m.uploaded !== 'number') m.uploaded = 0;
      return m;
    }
    var meta = loadMeta();

    function saveMeta() { storeSet(KEY, JSON.stringify(meta)); }
    function loadOutbox() {
      var o = null;
      try { o = JSON.parse(storeGet(OK) || 'null'); } catch (e) { o = null; }
      return Array.isArray(o) ? o : [];
    }
    function saveOutbox() { storeSet(OK, outbox.length ? JSON.stringify(outbox) : null); }
    var outbox = loadOutbox();

    function emit(patch) {
      for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) status[k] = patch[k];
      status.pending = outbox.length > 0;
      status.device = device;
      try { cfg.onStatus(status); } catch (e) { }
    }
    function note(text) {
      logLines.push({ ts: now(), text: String(text) });
      if (logLines.length > 300) logLines = logLines.slice(-300);
      try { if (cfg.onLog) cfg.onLog(text); } catch (e) { }
    }

    /* ---------- القراءة والكتابة على Drive ---------- */

    function parse(text) { try { return JSON.parse(text); } catch (e) { return null; } }

    async function listAll() {
      var rows = await drive.children();
      var out = { ops: [], snaps: [], data: null };
      (rows || []).forEach(function (f) {
        if (!f || typeof f.name !== 'string') return;
        var row = { name: f.name, id: f.id, version: String(f.version), modified: f.modifiedTime || '' };
        if (f.name.indexOf('ops-') === 0 && /\.json$/i.test(f.name)) out.ops.push(row);
        else if (f.name.indexOf('snap-') === 0 && /\.json$/i.test(f.name)) out.snaps.push(row);
        else if (f.name === dataName) out.data = row;
      });
      return out;
    }

    async function load(row) {
      var c = cache[row.name];
      if (c && c.version === row.version && c.id === row.id) return c;
      var text = await drive.readById(row.id);
      var c2 = { id: row.id, version: row.version, text: text, parsed: parse(text) };
      cache[row.name] = c2;
      return c2;
    }

    async function put(name, text, row) {
      var res = row
        ? await drive.write(name, text, { ifMatch: row.version })
        : await drive._create(name, text);
      if (!res || res.status >= 400) return { status: (res && res.status) || 0, item: null };
      cache[name] = { id: res.item.id, version: String(res.item.eTag), text: text, parsed: parse(text) };
      return { status: res.status, item: res.item };
    }

    /* ---------- توليد العمليات من التغييرات المحلية ---------- */

    function syncLocal() {
      var doc = cfg.getDoc();
      if (!doc) return 0;
      if (!base) { base = clone(doc); return 0; }
      var raw = diff(base, doc);
      if (!raw.length) return 0;
      var seen = {};
      Object.keys(meta.applied || {}).forEach(function (d) { seen[d] = meta.applied[d]; });
      raw.forEach(function (o) {
        meta.seq += 1;
        o.id = device + '-' + meta.seq;
        o.d = device;
        o.s = meta.seq;
        o.t = now();
        o.v = clone(meta.applied || {});
        outbox.push(o);
      });
      base = clone(doc);
      meta.recent = (meta.recent || []).concat(raw).slice(-60);
      saveMeta(); saveOutbox();
      note('اتسجل ' + raw.length + ' عملية محلية (لسه ' + outbox.length + ' في الطابور)');
      return raw.length;
    }

    /* ---------- رفع سجل الجهاز ---------- */

    async function flush(files) {
      if (!outbox.length) return;
      var name = 'ops-' + device + '.json';
      var row = files && files.ops ? files.ops.filter(function (f) { return f.name === name; })[0] : null;
      var cur = row ? await load(row) : null;
      var doc = cur && cur.parsed ? cur.parsed : { v: VER, d: device, seq: 0, ops: [] };
      var have = {};
      (doc.ops || []).forEach(function (o) { if (o && o.id) have[o.id] = 1; });
      var add = outbox.filter(function (o) { return !have[o.id]; });
      if (!add.length) { outbox = []; saveOutbox(); return; }
      doc.v = VER; doc.d = device;
      doc.seq = Math.max(doc.seq || 0, meta.seq);
      doc.ops = (doc.ops || []).concat(add);
      var text = JSON.stringify(doc);
      var res = await put(name, text, row);
      if (res.status === 412) { delete cache[name]; note('سجل الجهاز اتغير تحت إيدينا، هنعيد المحاولة'); throw Object.assign(new Error('412'), { code: 'network' }); }
      if (!res.item) throw new Error('رفع السجل فشل (' + res.status + ')');
      meta.uploaded = Math.max(meta.uploaded, doc.seq);
      outbox = [];
      saveMeta(); saveOutbox();
      note('اترفع سجل الجهاز لحد ' + meta.uploaded);
    }

    /* ---------- سحب ودمج سجلات الأجهزة التانية ---------- */

    function dominates(a, b) {
      for (var k in b) if (Object.prototype.hasOwnProperty.call(b, k)) if ((a[k] || 0) < b[k]) return false;
      return true;
    }

    async function pull(files) {
      var best = null;
      for (var i = 0; i < files.snaps.length; i++) {
        var c = await load(files.snaps[i]);
        var s = c && c.parsed;
        if (!s || !isPlain(s.state) || !isPlain(s.covered)) continue;
        if (!best || dominates(s.covered, best.covered)) best = { covered: s.covered, state: s.state, name: files.snaps[i].name, conflicts: s.conflicts, resolutions: s.resolutions };
      }
      var startDoc, covered;
      var canAdopt = best && dominates(best.covered, meta.applied || {}) && (best.covered[device] || 0) <= meta.uploaded;
      if (canAdopt) {
        startDoc = best.state; covered = clone(best.covered);
        if (Array.isArray(best.conflicts)) meta.conflicts = clone(best.conflicts);
        if (Array.isArray(best.resolutions)) meta.resolutions = clone(best.resolutions);
      } else {
        startDoc = cfg.getDoc(); covered = {};
      }
      var ops = [];
      for (var j = 0; j < files.ops.length; j++) {
        var f = files.ops[j];
        var cc = await load(f);
        var d = cc && cc.parsed;
        if (!d || !Array.isArray(d.ops)) continue;
        d.ops.forEach(function (o) {
          if (!o || !o.d || !(o.s > 0)) return;
          if (o.s <= (covered[o.d] || 0)) return;
          ops.push(o);
        });
      }
      var applied;
      if (canAdopt) {
        /* بدأنا من اللقطة: كل اللي قبلها جواها، وعملياتنا اللي بعدها هتتطبق من سجلنا */
        applied = clone(covered) || {};
      } else {
        applied = clone(covered) || {};
        Object.keys(meta.applied || {}).forEach(function (k) {
          applied[k] = Math.max(applied[k] || 0, meta.applied[k]);
        });
        applied[device] = Math.max(applied[device] || 0, meta.seq);
      }
      if (!ops.length) {
        if (best && startDoc !== cfg.getDoc()) {
          if (!cfg.canApply()) return 'wait';
          if (!cfg.applyDoc(clone(startDoc))) return 'wait';
          base = clone(startDoc);
        }
        meta.applied = applied; saveMeta();
        return false;
      }
      var res = applyOps(startDoc, ops, applied, { conflicts: clone(meta.conflicts || []), resolutions: clone(meta.resolutions || []), localOps: meta.recent || [] });
      meta.conflicts = res.conflicts; meta.resolutions = res.resolutions;
      if (!res.changed) { meta.applied = res.applied; saveMeta(); return false; }
      if (!cfg.canApply()) { note('وصلت عمليات وهنطبقها أول ما الإدخال يخلص'); return 'wait'; }
      if (!cfg.applyDoc(res.doc)) return 'wait';
      meta.applied = res.applied;
      meta.conflicts = res.conflicts;
      meta.resolutions = res.resolutions;
      base = clone(res.doc);
      saveMeta();
      note('اتطبقت ' + ops.length + ' عملية من الأجهزة التانية');
      return true;
    }

    /* ---------- لقطة عشان السجل ما يكبرش ---------- */

    async function compact(files) {
      if (outbox.length) return;
      var name = 'ops-' + device + '.json';
      var row = files.ops.filter(function (f) { return f.name === name; })[0];
      if (!row) return;
      var cur = await load(row);
      if (!cur || !cur.parsed || (cur.parsed.ops || []).length < snapEvery) return;
      var mine = Object.assign({}, meta.applied);
      mine[device] = Math.max(mine[device] || 0, meta.seq);
      for (var i = 0; i < files.snaps.length; i++) {
        var c = await load(files.snaps[i]);
        var s = c && c.parsed;
        if (s && isPlain(s.covered) && !dominates(mine, s.covered)) { note('اللقطة اتأجلت: فيه جهاز لسه ما وصلتوش كل العمليات'); return; }
      }
      var snapName = 'snap-' + device + '.json';
      var srow = files.snaps.filter(function (f) { return f.name === snapName; })[0];
      var snap = { v: VER, d: device, covered: mine, state: clone(cfg.getDoc()), conflicts: clone(meta.conflicts || []), resolutions: clone(meta.resolutions || []), at: now() };
      var r1 = await put(snapName, JSON.stringify(snap), srow);
      if (!r1.item) return;
      var empty = { v: VER, d: device, seq: meta.seq, ops: [] };
      var r2 = await put(name, JSON.stringify(empty), row);
      if (!r2.item) return;
      note('اتعملت لقطة واتنضف السجل');
    }

    /* ---------- مرآة ملف البيانات القديم ---------- */

    /* النسخ القديمة (الكمبيوتر 4.0.4) بتكتب ملف البيانات كله. بنقراه ونعمل نفس الدمج
       القديم (base/local/remote) عشان تعديلاتها توصل، وتتحول بعدين لعمليات. */
    async function absorbLegacy(files) {
      if (!cfg.mergeDoc) return;
      var row = files.data;
      if (!row) return;
      var cur = await load(row);
      if (!cur || !cur.text) return;
      if (meta.legacyText === cur.text) return;
      if (!meta.legacyText) { meta.legacyText = cur.text; saveMeta(); return; }
      var remote = parse(cur.text);
      if (!remote || !Array.isArray(remote.accounts)) return;
      var baseDoc = parse(meta.legacyText) || { accounts: [] };
      var merged = null;
      try { merged = cfg.mergeDoc(baseDoc, cfg.getDoc(), remote); } catch (e) { merged = null; }
      meta.legacyText = cur.text;
      saveMeta();
      if (!merged) { note('ملف البيانات القديم اتغير ومقدرناش ندمجه'); return 'wait'; }
      if (!cfg.canApply()) return 'wait';
      if (!cfg.applyDoc(merged)) return 'wait';
      base = clone(cfg.getDoc());
      note('اتدمج تغيير من ملف البيانات القديم');
      return true;
    }

    async function mirror(files) {
      var text = cfg.serialize ? cfg.serialize() : JSON.stringify(cfg.getDoc());
      var row = files.data;
      var cur = row ? await load(row) : null;
      if (cur && cur.text === text) return;
      var res = await put(dataName, text, row);
      if (res.item) { meta.legacyText = text; saveMeta(); }
      else if (res.status === 412) { delete cache[dataName]; note('ملف البيانات اتغير، هنعيد كتابة المرآة'); }
    }

    async function backupOnce(files) {
      if (meta.backedUp) return;
      var row = files.data;
      if (row) {
        var cur = await load(row);
        if (cur && cur.text) {
          await drive.recoveryCopy(dataName, cur.text, device);
          meta.legacyText = cur.text;
          note('اتعملت نسخة احتياطية قبل أول تشغيل للنظام الجديد');
        }
      }
      meta.backedUp = 1; saveMeta();
    }

    /* ---------- الدورة ---------- */

    async function run() {
      if (!enabled || busy || paused) return;
      if (!cfg.online()) { emit({ phase: 'offline', lastResult: 'offline' }); schedule(pollMs); return; }
      busy = true;
      emit({ phase: 'syncing', error: null });
      try {
        syncLocal();
        var files = await listAll();
        await backupOnce(files);
        await flush(files);
        files = await listAll();
        await absorbLegacy(files);
        files = await listAll();
        var pulled = await pull(files);
        await mirror(files);
        await compact(files);
        fails = 0;
        emit({ phase: 'ok', code: '', lastAt: now(), lastResult: pulled === 'wait' ? 'waiting' : 'ok', error: null });
      } catch (e) {
        fails += 1;
        var code = (e && e.code) || '';
        var phase = code === 'auth' ? 'auth' : (code === 'network' ? 'offline' : 'error');
        emit({ phase: phase, code: code || 'error', lastResult: 'fail', error: (e && e.message) || 'error' });
        note('المزامنة وقفت مؤقتًا: ' + ((e && e.message) || e));
        if (cfg.debug && e && e.stack) console.log('OPS-ERR', e.stack);
      } finally {
        busy = false;
        schedule(fails ? Math.min(30000, pollMs * Math.pow(2, Math.min(fails, 4))) : pollMs);
      }
      return { result: status.phase === 'ok' ? 'ok' : (status.phase === 'offline' ? 'offline' : 'error'), error: status.error };
    }

    function schedule(ms) {
      if (!(pollMs > 0)) return;            // في الاختبارات بنشغل الدورة بإيدينا
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { timer = null; run(); }, ms);
    }

    function touch() {
      if (!enabled) return;
      syncLocal();
      if (pushTimer) clearTimeout(pushTimer);
      pushTimer = setTimeout(function () { pushTimer = null; run(); }, pushDelay);
      emit({ phase: outbox.length ? 'syncing' : status.phase });
    }

    return {
      get enabled() { return enabled; },
      set enabled(v) { this.setEnabled(v); },
      status: function () { return status; },
      log: function () { return logLines.slice(); },
      setEnabled: function (v) {
        enabled = !!v;
        if (enabled) { if (!base) base = clone(cfg.getDoc()); run(); }
        else { if (timer) clearTimeout(timer); timer = null; emit({ phase: 'off' }); }
      },
      touch: touch,
      runNow: function () { if (!enabled) return Promise.resolve({ result: 'off' }); fails = 0; return run(); },
      pause: function () { paused = true; if (timer) { clearTimeout(timer); timer = null; } },
      resume: function () { paused = false; if (enabled) run(); },
      flushNow: function () { return flush({ ops: [] }); },
      busy: function () { return busy; },
      conflicts: function () { return clone(meta.conflicts || []); },
      resolutions: function () { return clone(meta.resolutions || []); },
      resolve: function (cid, choice, value) {
        var c = (meta.conflicts || []).filter(function (x) { return x.id === cid; })[0];
        if (!c) return false;
        meta.seq += 1;
        var chosen = value;
        if (chosen === undefined || chosen === null) {
          if (choice === 'a') chosen = c.valA;
          else if (choice === 'b') chosen = c.valB;
        }
        var o = { id: device + '-' + meta.seq, d: device, s: meta.seq, t: now(), v: clone(meta.applied || {}), op: 'resolve', cid: cid, choice: choice, value: chosen === undefined ? null : chosen, by: device };
        var res = applyOps(cfg.getDoc(), [o], {}, { conflicts: clone(meta.conflicts || []), resolutions: clone(meta.resolutions || []) });
        meta.conflicts = res.conflicts; meta.resolutions = res.resolutions;
        if (res.changed) { if (!cfg.applyDoc(res.doc)) return false; base = clone(res.doc); }
        outbox.push(o); saveMeta(); saveOutbox();
        note('قرار في تعارض: ' + (choice === 'a' ? 'قيمة ' + c.devA : choice === 'b' ? 'قيمة ' + c.devB : choice === 'custom' ? 'قيمة يدوية' : choice === 'merge' ? 'دمج الحسابين' : 'إبقاء الاتنين'));
        if (pushTimer) clearTimeout(pushTimer);
        pushTimer = setTimeout(function () { pushTimer = null; run(); }, 50);
        return true;
      },
      _diff: diff,
      _apply: applyOps
    };
  }

  return { create: create, diff: diff, applyOps: applyOps, VER: VER, SNAP_EVERY: SNAP_EVERY };
})();
