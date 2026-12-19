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
  function list(v) { return Array.isArray(v) ? v : []; }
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
      Object.keys(pt).forEach(function (tid) { if (!nt[tid]) ops.push({ op: 'del', e: 'tx', a: id, r: tid, p: clone(pt[tid]) }); });
    });
    Object.keys(pa).forEach(function (id) { if (!na[id]) ops.push({ op: 'del', e: 'acc', r: id, p: clone(pa[id]) }); });

    (function () {
      var p1 = {}, n1 = {};
      list(prev.trash).forEach(function (x) { var k = x && (x.id || x.ts); if (k != null) p1[k] = x; });
      list(next.trash).forEach(function (x) { var k = x && (x.id || x.ts); if (k != null) n1[k] = x; });
      Object.keys(n1).forEach(function (k) { if (!p1[k]) ops.push({ op: 'add', e: 'trash', r: k, p: clone(n1[k]) }); });
      Object.keys(p1).forEach(function (k) { if (!n1[k]) ops.push({ op: 'del', e: 'trash', r: k }); });
    })();

    var pd = {};
    (prev.del || []).forEach(function (x) { pd[x] = 1; });
    (next.del || []).forEach(function (x) { if (!pd[x]) ops.push({ op: 'delmark', r: x }); });

    ['grace', 'pname', 'logo', 'snooze', 'archive', 'users'].forEach(function (f) {
      if (same(prev[f], next[f])) return;
      if (DELTA.doc[f] && num(prev[f]) && num(next[f])) ops.push({ op: 'delta', e: 'doc', f: f, o: clone(prev[f]), x: round(next[f] - prev[f]) });
      else ops.push({ op: 'set', e: 'doc', f: f, o: clone(prev[f]), n: clone(next[f]) });
    });

    return ops;
  }

  /* ------------------------------------------------------------------ تطبيق العمليات */

  /* delta لا تتطبق إلا لو القيمة الحالية هي قيمة الأساس اللي اتعملت منها،
     أو الدمج المتزامن في نفس الاتجاه طلبها صراحة (force). غير كده فهي
     منعكسة أصلًا في البيانات (مرآة/لقطة) أو تجاوزتها قيمة أحدث، وتطبيقها
     تاني بيضخّم الرقم. */
  function deltaApplies(cur, o, force) {
    if (!num(cur) || !num(o.x)) return false;
    if (!num(o.o)) return !!force;
    if (cur === round(o.o + o.x)) return false;      // اتطبقت خلاص
    if (cur === o.o) return true;
    return !!force;
  }

  function applyOne(doc, o, force) {
    var acc = null, row = null, i;
    if (o.e === 'doc') {
      if (o.op === 'delta') { if (deltaApplies(doc[o.f], o, force)) { doc[o.f] = round(doc[o.f] + o.x); return true; } return false; }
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
      if (o.op === 'del') {
        if (!acc) return false;
        doc.accounts.splice(doc.accounts.indexOf(acc), 1);
        doc.del = Array.isArray(doc.del) ? doc.del : [];
        if (doc.del.indexOf(o.r) < 0) doc.del.push(o.r);
        return true;
      }
      if (!acc) return false;
      if (o.op === 'delta') { if (deltaApplies(acc[o.f], o, force)) { acc[o.f] = round(acc[o.f] + o.x); return true; } return false; }
      acc[o.f] = o.n === undefined ? null : clone(o.n);
      return true;
    }
    if (o.e === 'tx') {
      doc.accounts = Array.isArray(doc.accounts) ? doc.accounts : [];
      for (i = 0; i < doc.accounts.length; i++) if (doc.accounts[i] && doc.accounts[i].id === o.a) { acc = doc.accounts[i]; break; }
      if (!acc && o.op !== 'add') {
        for (i = 0; i < doc.accounts.length && !row; i++) {
          var txs = doc.accounts[i].tx || [];
          for (var j = 0; j < txs.length; j++) if (txs[j] && txs[j].id === o.r) { acc = doc.accounts[i]; row = txs[j]; break; }
        }
      }
      if (!acc) return false;
      acc.tx = Array.isArray(acc.tx) ? acc.tx : [];
      if (!row) for (i = 0; i < acc.tx.length; i++) if (acc.tx[i] && acc.tx[i].id === o.r) { row = acc.tx[i]; break; }
      if (!row && o.op !== 'add') {
        for (i = 0; i < doc.accounts.length && !row; i++) {
          var txs2 = doc.accounts[i].tx || [];
          for (var j2 = 0; j2 < txs2.length; j2++) if (txs2[j2] && txs2[j2].id === o.r) { acc = doc.accounts[i]; row = txs2[j2]; break; }
        }
      }
      if (o.op === 'add') { if (!row) { acc.tx.push(clone(o.p)); return true; } return false; }
      if (o.op === 'del') {
        if (!row) return false;
        acc.tx.splice(acc.tx.indexOf(row), 1);
        doc.del = Array.isArray(doc.del) ? doc.del : [];
        if (doc.del.indexOf(o.r) < 0) doc.del.push(o.r);
        return true;
      }
      if (!row) return false;
      if (o.op === 'delta') { if (deltaApplies(row[o.f], o, force)) { row[o.f] = round(row[o.f] + o.x); return true; } return false; }
      row[o.f] = o.n === undefined ? null : clone(o.n);
      return true;
    }
    if (o.e === 'trash') {
      var key = 'trash';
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
    if (o.e === 'acc') return acc ? (o.f ? acc[o.f] : acc) : undefined;
    if (acc) for (i = 0; i < (acc.tx || []).length; i++) if (acc.tx[i].id === o.r) { row = acc.tx[i]; break; }
    if (!row) {   // الحركة اتنقلت أو حسابها اتدمج: دور عليها بمعرفها
      for (i = 0; i < (doc.accounts || []).length && !row; i++) {
        var txs = doc.accounts[i].tx || [];
        for (var j = 0; j < txs.length; j++) if (txs[j].id === o.r) { row = txs[j]; break; }
      }
    }
    if (!row) return undefined;
    return o.f ? row[o.f] : row;
  }

  function causalSort(ops) {
    var byKey = {}, indeg = {}, edges = {};
    ops.forEach(function (o) { if (o && o.d && o.s > 0) byKey[o.d + '|' + o.s] = o; });
    ops.forEach(function (o) {
      if (!o || !o.d || !(o.s > 0)) return;
      var k = o.d + '|' + o.s, deps = {};
      if (byKey[o.d + '|' + (o.s - 1)]) deps[o.d + '|' + (o.s - 1)] = 1;
      Object.keys(o.v || {}).forEach(function (d) {
        var s = (o.v || {})[d];
        if (s > 0 && byKey[d + '|' + s] && !(d === o.d && s >= o.s)) deps[d + '|' + s] = 1;
      });
      indeg[k] = Object.keys(deps).length;
      Object.keys(deps).forEach(function (dep) { (edges[dep] = edges[dep] || []).push(k); });
    });
    var ready = ops.filter(function (o) { return o && o.d && o.s > 0 && !indeg[o.d + '|' + o.s]; });
    var out = [], done = {};
    function cmp(a, b) { return (a.s - b.s) || String(a.d).localeCompare(String(b.d)); }
    while (ready.length) {
      ready.sort(cmp);
      var o = ready.shift(), k = o.d + '|' + o.s;
      if (done[k]) continue;
      done[k] = 1; out.push(o);
      (edges[k] || []).forEach(function (nk) { if (--indeg[nk] === 0) ready.push(byKey[nk]); });
    }
    ops.slice().sort(cmp).forEach(function (o) {   // دورة أو عملية ناقصة الشكل: في الآخر
      if (o && o.d && o.s > 0 && !done[o.d + '|' + o.s]) out.push(o);
    });
    return out;
  }

  function entityMissing(doc, o) {
    if (o.op === 'add' || o.op === 'del' || o.op === 'delmark' || o.e === 'doc' || o.e === 'trash') return false;
    return currentValue(doc, { e: o.e, a: o.a, r: o.r }) === undefined;
  }

  function applyOps(doc, ops, applied, ctx) {
    var out = clone(doc) || { accounts: [] };
    applied = applied || {};
    ctx = ctx || {};
    var conflicts = ctx.conflicts || [];
    var resolutions = ctx.resolutions || [];
    var changed = false, seen = {}, fresh = [], pendingOps = [], resolvedCids = {};

    /* ترتيب سببي: العملية بعد اللي شافتها (v) وبعد اللي قبلها من نفس الجهاز.
       الترتيب برقم التسلسل بس كان بيطبق حذف/تعديل قبل الإضافة اللي اعتمد عليها،
       فالمحذوف يرجع والتعديل يضيع. */
    var pendingFilter = (ops || []).filter(function (o) {
      if (!o || !o.d || !(o.s > 0)) return false;
      var k0 = o.d + '|' + o.s;
      if (seen[k0] || ((applied[o.d] || 0) >= o.s && !(ctx.pendingIds || {})[o.d + '-' + o.s])) return false;
      seen[k0] = 1;
      return true;
    });
    fresh = causalSort(pendingFilter);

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
          if (c.kind === 'del-edit' && chosen === null) {
            applyOne(out, { op: 'del', e: c.e, a: c.a, r: c.r });   // اختيار الحذف يحذف فعليًا
          } else if (c.kind === 'del-edit') {
            ensureEntity(out, c);                                    // اختيار الإبقاء يرجّع الكيان بالتعديل
            if (c.f) setPath(out, c, chosen);
            if (Array.isArray(out.del)) out.del = out.del.filter(function (x) { return x !== c.r; });
          } else {
            setPath(out, c, chosen);
          }
        }
        conflicts.splice(at, 1);
        resolvedCids[o.cid] = 1;
        resolutions.push({ cid: o.cid, kind: c.kind, e: c.e, a: c.a, r: c.r, f: c.f, acc: c.accName, row: c.rowName, field: c.field, choice: o.choice, value: o.value !== undefined ? o.value : null, by: o.by || o.d, t: o.t || 0, v: clone(o.v || {}), consumed: clone(o.consumed || []) });
        changed = true;
      } else if (o.kind) {
        /* سجل التعارض مش عند الجهاز ده أو بزوج مختلف: القرار نفسه يتنفذ */
        if (o.kind === 'dup-name') {
          if (o.choice === 'merge' && mergeAccounts(out, o.idA, o.idB)) changed = true;
        } else if (o.kind === 'del-edit' && (o.value === null || o.value === undefined)) {
          if (applyOne(out, { op: 'del', e: o.e, a: o.a, r: o.r })) changed = true;
          out.del = Array.isArray(out.del) ? out.del : [];
          if (out.del.indexOf(o.r) < 0) out.del.push(o.r);
        } else if (o.kind === 'del-edit') {
          ensureEntity(out, o);
          if (o.f) setPath(out, o, o.value);
          if (Array.isArray(out.del)) out.del = out.del.filter(function (x) { return x !== o.r; });
          changed = true;
        } else if (o.e) {
          if (setPath(out, o, o.value)) changed = true;
        }
        resolvedCids[o.cid] = 1;
        if (!resolutions.some(function (r) { return r.cid === o.cid; })) {
          resolutions.push({ cid: o.cid, kind: o.kind, e: o.e, a: o.a, r: o.r, f: o.f, choice: o.choice, value: o.value !== undefined ? o.value : null, by: o.by || o.d, t: o.t || 0, v: clone(o.v || {}), consumed: clone(o.consumed || []) });
        }
        /* تعارضات تانية على نفس الحقل/الكيان اتحسمت بالقرار ده */
        for (var k = conflicts.length - 1; k >= 0; k--) {
          var cc = conflicts[k];
          if (cc.e === o.e && cc.a === o.a && cc.r === o.r && (cc.f === o.f || cc.kind === 'del-edit' || o.kind === 'del-edit')) conflicts.splice(k, 1);
        }
      }
      applied[o.d] = Math.max(applied[o.d] || 0, o.s);
    });

    var dataOps = fresh.filter(function (o) { return o.op !== 'resolve' && o.op !== 'conflict'; });
    var held = {};   // مفاتيح واقفة على تضارب في الدفعة دي

    for (var n = 0; n < dataOps.length; n++) {
      var op = dataOps[n];
      var key = keyOf(op), ek = entKey(op);
      var opTag = op.d + '-' + op.s;
      if (resolutions.some(function (r) { return (r.consumed || []).indexOf(opTag) >= 0; })) {
        applied[op.d] = Math.max(applied[op.d] || 0, op.s); continue;   // فرق لاحق انعكس أصلًا في قيمة الحل المعدّلة
      }
      if ((ctx.pendingIds || {})[opTag] && Object.keys(resolvedCids).some(function (cid) { return cid.indexOf(opTag) >= 0; })) {
        applied[op.d] = Math.max(applied[op.d] || 0, op.s); continue;   // تعارضها اتحل: القرار هو المرجع
      }
      if (held[key] || held[ek]) { pendingOps.push(op); applied[op.d] = Math.max(applied[op.d] || 0, op.s); continue; }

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
      }).filter(function (p) {
        if (!concurrent(p, op)) return false;
        var cid1 = 'c:' + p.d + '-' + p.s + ':' + op.d + '-' + op.s;
        var cid2 = 'c:' + op.d + '-' + op.s + ':' + p.d + '-' + p.s;
        return !resolutions.some(function (r) {
          return r.cid === cid1 || r.cid === cid2 ||
            (r.e === op.e && (r.a || '') === (op.a || '') && (r.r || '') === (op.r || '') && r.f === op.f &&
              ((ctx.pendingIds || {})[op.d + '-' + op.s] ||
               String(r.cid || '').indexOf(p.d + '-' + p.s) >= 0 ||
               (r.v && (r.v[p.d] || 0) >= p.s && (r.v[op.d] || 0) >= op.s)));
        });
      });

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
          applied[op.d] = Math.max(applied[op.d] || 0, op.s);
          continue;
        }
        if (verdict === 'merged') {          // اتنين في نفس الاتجاه: بيتجمعوا
          if (entityMissing(out, op)) pendingOps.push(op);
          else if (applyOne(out, op, true)) changed = true;
          applied[op.d] = Math.max(applied[op.d] || 0, op.s);
          continue;
        }
      }
      if (entityMissing(out, op)) pendingOps.push(op);
      else if (applyOne(out, op, !!(ctx.pendingIds || {})[opTag] && resolutions.some(function (r) {
        return r.e === op.e && (r.a || '') === (op.a || '') && (r.r || '') === (op.r || '') && r.f === op.f;
      }))) changed = true;
      applied[op.d] = Math.max(applied[op.d] || 0, op.s);
    }

    pendingOps = pendingOps.filter(function (o) {
      if (!entityMissing(out, o)) return true;
      var del = Array.isArray(out.del) ? out.del : [];
      return del.indexOf(o.r) < 0 && del.indexOf(o.a) < 0;   // الكيان اتحذف واتحل: العملية ما عادش ليها مكان
    });
    if (pendingOps.length && Object.keys(resolvedCids).length) {
      var retryIds = {};
      pendingOps.forEach(function (o) { retryIds[o.d + '-' + o.s] = 1; });
      var retry = applyOps(out, pendingOps, applied, {
        conflicts: conflicts, resolutions: resolutions, localOps: ctx.localOps || [], pendingIds: retryIds, retryAfterResolve: true
      });
      return { doc: retry.doc, applied: retry.applied, changed: changed || retry.changed,
        conflicts: retry.conflicts, resolutions: retry.resolutions, pending: retry.pending };
    }
    return { doc: out, applied: applied, changed: changed, conflicts: conflicts, resolutions: resolutions, pending: pendingOps };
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
    if ((isNumOp(a) && b.op === 'set') || (isNumOp(b) && a.op === 'set')) return 'conflict';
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
    var editOp = a.op === 'del' ? b : a;
    var delOp = a.op === 'del' ? a : (b.op === 'del' ? b : null);
    var snap = null;
    if (kind === 'del-edit') {
      var curEnt = currentValue(doc, { e: editOp.e, a: editOp.a, r: editOp.r });
      snap = clone(curEnt && typeof curEnt === 'object' ? curEnt : (delOp && delOp.p) || null);
      if (snap && editOp.f) snap[editOp.f] = val(editOp);
    }
    return {
      id: 'c:' + [a.d + '-' + a.s, b.d + '-' + b.s].sort().join(':'),
      kind: kind, e: editOp.e, a: editOp.a || '', r: editOp.r || '', f: editOp.f || '',
      snap: snap,
      accName: lab.acc, rowName: lab.row,
      field: editOp.f || '',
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
    if (c.e === 'acc') { if (!acc) return false; acc[c.f] = value; return true; }
    if (acc) for (i = 0; i < (acc.tx || []).length; i++) if (acc.tx[i].id === c.r) { row = acc.tx[i]; break; }
    if (!row) for (i = 0; i < (doc.accounts || []).length && !row; i++) {
      var txs = doc.accounts[i].tx || [];
      for (var j = 0; j < txs.length; j++) if (txs[j].id === c.r) { row = txs[j]; break; }
    }
    if (!row) return false;
    row[c.f] = value; return true;
  }

  function ensureEntity(doc, c) {
    if (!c.snap) return;
    doc.accounts = Array.isArray(doc.accounts) ? doc.accounts : [];
    if (c.e === 'acc') { ensureAccount(doc, c.snap); return; }
    if (c.e !== 'tx') return;
    var acc = null;
    for (var i = 0; i < doc.accounts.length; i++) if (doc.accounts[i].id === c.a) { acc = doc.accounts[i]; break; }
    if (!acc) return;
    acc.tx = Array.isArray(acc.tx) ? acc.tx : [];
    for (var j = 0; j < acc.tx.length; j++) if (acc.tx[j].id === c.r) return;
    acc.tx.push(clone(c.snap));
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
    var BK = KEY + '-base';
    var storeGet = cfg.storeGet || function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
    var storeSet = cfg.storeSet || function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
    var now = cfg.now || function () { return Date.now(); };

    var status = { phase: 'off', lastAt: null, lastResult: 'none', pending: false, conflict: null, error: null, device: device };
    var enabled = false, busy = false, paused = false, timer = null, pushTimer = null, fails = 0;
    var generation = 0, activeGen = null;   // إيقاف/إعادة تشغيل: دورة قديمة ما تكتبش بعد ما اتوقفت
    var cache = {};                 // name -> {version, text, parsed}
    var base = null;                // نسخة البيانات وقت آخر توليد عمليات (محفوظة: إعادة التشغيل ما تنساش تعديل لسه ما اتسجلش)
    try { var storedBase = JSON.parse(storeGet(BK) || 'null'); if (storedBase && Array.isArray(storedBase.accounts)) base = storedBase; } catch (e) { }
    function setBase(doc) {
      if (activeGen !== null && activeGen !== generation) return;
      base = clone(doc);
      try { storeSet(BK, JSON.stringify(base)); } catch (e) { }
    }
    var logLines = [];              // سجل المزامنة اللي بيتعرض للمستخدم

    function loadMeta() {
      var m = null;
      try { m = JSON.parse(storeGet(KEY) || 'null'); } catch (e) { m = null; }
      if (!m || typeof m !== 'object') m = {};
      if (m.device !== device) { m = { device: device, seq: 0, uploaded: 0, applied: {} }; }
      m.applied = m.applied || {};
      m.conflicts = Array.isArray(m.conflicts) ? m.conflicts : [];
      m.resolutions = Array.isArray(m.resolutions) ? m.resolutions : [];
      m.pendingOps = Array.isArray(m.pendingOps) ? m.pendingOps : [];
      if (typeof m.seq !== 'number') m.seq = 0;
      if (typeof m.uploaded !== 'number') m.uploaded = 0;
      return m;
    }
    var meta = loadMeta();

    function saveMeta() { if (activeGen !== null && activeGen !== generation) return; storeSet(KEY, JSON.stringify(meta)); }
    function loadOutbox() {
      var o = null;
      try { o = JSON.parse(storeGet(OK) || 'null'); } catch (e) { o = null; }
      return Array.isArray(o) ? o : [];
    }
    function saveOutbox() { if (activeGen !== null && activeGen !== generation) return; storeSet(OK, outbox.length ? JSON.stringify(outbox) : null); }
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
      var out = { ops: [], snaps: [], bases: [], data: null };
      (rows || []).forEach(function (f) {
        if (!f || typeof f.name !== 'string') return;
        var row = { name: f.name, id: f.id, version: String(f.version), modified: f.modifiedTime || '' };
        if (f.name.indexOf('ops-') === 0 && /\.json$/i.test(f.name)) out.ops.push(row);
        else if (f.name.indexOf('snap-') === 0 && /\.json$/i.test(f.name)) out.snaps.push(row);
        else if (f.name.indexOf('base-') === 0 && /\.json$/i.test(f.name)) out.bases.push(row);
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
      if (activeGen !== null && activeGen !== generation) throw Object.assign(new Error('stopped'), { code: 'stopped' });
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
      if (!base) { setBase(doc); return 0; }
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
      raw.forEach(function (o) {
        if (o.op === 'del' && (o.e === 'tx' || o.e === 'acc')) {
          doc.del = Array.isArray(doc.del) ? doc.del : [];
          if (doc.del.indexOf(o.r) < 0) doc.del.push(o.r);
        }
      });
      setBase(doc);
      meta.recent = (meta.recent || []).concat(raw).slice(-1000);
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
      (doc.ops || []).forEach(function (o) { if (o && o.id) have[o.id] = o; });
      outbox.forEach(function (o) {
        if (have[o.id] && !same(have[o.id], o)) {
          /* رقم اتستخدم قبل كده لعملية مختلفة (محركين بنفس الهوية أو ذاكرة ضاعت):
             العملية ما تضيعش، تاخد رقم جديد وتترفع بيه. */
          meta.seq = Math.max(meta.seq, doc.seq || 0) + 1;
          o.s = meta.seq; o.id = device + '-' + o.s;
          meta.applied[device] = Math.max(meta.applied[device] || 0, meta.seq);
          note('اتصلح تعارض ترقيم عملية محلية بدل ما تضيع');
        }
      });
      var add = outbox.filter(function (o) { return !have[o.id]; });
      if (!add.length) { outbox = outbox.filter(function (o) { return !have[o.id]; }); saveOutbox(); return; }
      doc.v = VER; doc.d = device;
      doc.seq = Math.max(doc.seq || 0, meta.seq);
      doc.ops = (doc.ops || []).concat(add);
      var text = JSON.stringify(doc);
      var res = await put(name, text, row);
      if (res.status === 412) { delete cache[name]; note('سجل الجهاز اتغير تحت إيدينا، هنعيد المحاولة'); throw Object.assign(new Error('412'), { code: 'network' }); }
      if (!res.item) throw new Error('رفع السجل فشل (' + res.status + ')');
      meta.uploaded = Math.max(meta.uploaded, doc.seq);
      var flushedIds = {};
      add.forEach(function (o) { flushedIds[o.id] = 1; });
      outbox = outbox.filter(function (o) { return !flushedIds[o.id]; });   // عمليات اتضافت أثناء الرفع ما تتمسحش
      saveMeta(); saveOutbox();
      note('اترفع سجل الجهاز لحد ' + meta.uploaded);
    }

    /* ---------- سحب ودمج سجلات الأجهزة التانية ---------- */

    function dominates(a, b) {
      for (var k in b) if (Object.prototype.hasOwnProperty.call(b, k)) if ((a[k] || 0) < b[k]) return false;
      return true;
    }


    function counts(doc) {
      var acc = doc && Array.isArray(doc.accounts) ? doc.accounts : [], tx = 0;
      acc.forEach(function (a) { tx += a && Array.isArray(a.tx) ? a.tx.length : 0; });
      return { acc: acc.length, tx: tx };
    }
    function metaFresh() { return !meta.seq && !outbox.length && !Object.keys(meta.applied || {}).length; }

    function seenVector() {
      var v = Object.assign({}, meta.applied);
      v[device] = Math.max(v[device] || 0, meta.seq);
      return v;
    }

    /* اللي انعكس فعلًا في البيانات: المطبق من غير العمليات المعلقة على تعارض/ناقص */
    function coveredVector() {
      var v = Object.assign({}, meta.applied);
      v[device] = Math.max(v[device] || 0, meta.seq);
      (meta.pendingOps || []).forEach(function (o) {
        if (o && o.d && o.s > 0) v[o.d] = Math.min(v[o.d] || 0, o.s - 1);
      });
      (meta.conflicts || []).forEach(function (c) {
        String(c.id || '').split(':').slice(1).forEach(function (tag) {
          var m = /^(.*)-(\d+)$/.exec(tag);
          if (m) v[m[1]] = Math.min(v[m[1]] || 0, Number(m[2]) - 1);
        });
      });
      return v;
    }

    /* علامة _ops في المرآة: آخر عمليات انعكست فيها فعلًا. بيها الجهاز الجديد
       يعرف إيه يطبقه من السجلات وإيه موجود أصلًا في المرآة، فلا تضخم ولا بعث. */
    function stripMarker(doc) {
      if (!isPlain(doc)) return doc;
      var marker = isPlain(doc._ops) ? clone(doc._ops) : null;
      delete doc._ops;
      return marker;
    }
    async function markOpsApplied(files) {
      for (var i = 0; i < files.ops.length; i++) {
        var c = await load(files.ops[i]), d = c && c.parsed;
        if (d && d.d && d.seq > 0) meta.applied[d.d] = Math.max(meta.applied[d.d] || 0, d.seq);
        (d && Array.isArray(d.ops) ? d.ops : []).forEach(function (o) {
          if (o && o.d && o.s > 0) meta.applied[o.d] = Math.max(meta.applied[o.d] || 0, o.s);
        });
      }
    }

    /* جهاز جديد أو بياناته اتمسحت: البيانات القديمة مش موجودة في سجل العمليات
       (العمليات فروق بس)، فبنبدأ من ملف البيانات نفسه بدل ما نبدأ فاضي
       ونكتب الفراغ فوقه. */
    async function bootstrap(files) {
      if (outbox.length || meta.intentionalEmpty || counts(cfg.getDoc()).acc > 0 || !files.data) return false;
      var cur = await load(files.data);
      var remote = cur && cur.text ? parse(cur.text) : null;
      if (!remote || counts(remote).acc === 0) return false;
      var marker = stripMarker(remote);
      /* جهاز كان عنده بيانات وفضي قصدًا ومرآة قديمة من غير علامة:
         ما نبعثش البيانات؛ أول جهاز محدّث هيكتب مرآة بعلامة ونبدأ منها. */
      if (!marker && !metaFresh()) return false;
      if (counts(cfg.getDoc()).acc > 0) return false;   // المستخدم بدأ يدخل بيانات في النص
      if (!cfg.canApply()) return 'wait';
      if (!cfg.applyDoc(clone(remote))) return 'wait';
      setBase(cfg.getDoc());
      meta.legacyText = cur.text;
      if (marker) {
        Object.keys(marker).forEach(function (d) { meta.applied[d] = Math.max(meta.applied[d] || 0, marker[d] || 0); });
      } else {
        await markOpsApplied(files);   // مرآة قديمة: هي المرجع، العمليات منعكسة فيها
      }
      saveMeta();
      note('جهاز جديد: اتاخدت البيانات الموجودة على Drive كنقطة بداية');
      return true;
    }

    /* لو ذاكرة المزامنة اتمسحت وبقي سجل الجهاز على Drive، نكمل الترقيم من
       آخر رقم موجود بدل إعادة استخدام أرقام قديمة تتجاهلها الأجهزة التانية. */
    async function recoverSeq(files) {
      var name = 'ops-' + device + '.json';
      var row = files.ops.filter(function (f) { return f.name === name; })[0];
      if (!row) return;
      var cur = await load(row);
      var doc = cur && cur.parsed;
      if (!doc || !(doc.seq > meta.seq)) return;
      outbox.forEach(function (o) { doc.seq += 1; o.s = doc.seq; o.id = device + '-' + o.s; });
      meta.seq = doc.seq;
      meta.uploaded = Math.max(meta.uploaded, doc.seq - outbox.length);
      meta.applied[device] = Math.max(meta.applied[device] || 0, meta.seq);
      saveMeta(); saveOutbox();
      note('اتستعاد ترقيم عمليات الجهاز من سجله على Drive');
    }

    /* لقطة بداية بدري: من غيرها الجهاز الجديد ما يقدرش يعيد بناء البيانات
       من العمليات لوحدها. */
    async function ensureSnap(files) {
      if (files.snaps.length || outbox.length || counts(cfg.getDoc()).acc === 0) return;
      var mine = coveredVector();
      var snap = { v: VER, d: device, covered: mine, state: clone(cfg.getDoc()), conflicts: clone(meta.conflicts || []), resolutions: clone(meta.resolutions || []), at: now() };
      var r = await put('snap-' + device + '.json', JSON.stringify(snap), null);
      if (r.item) note('اتعملت لقطة بداية عشان أي جهاز جديد يبدأ من البيانات كاملة');
    }

    async function pull(files, opts) {
      opts = opts || {};
      var localAtStart = opts.localRef ? clone(opts.localRef) : clone(cfg.getDoc());
      var best = null;
      for (var i = 0; i < files.snaps.length; i++) {
        var c = await load(files.snaps[i]);
        var s = c && c.parsed;
        if (!s || !isPlain(s.state) || !isPlain(s.covered)) continue;
        if (!best || dominates(s.covered, best.covered)) best = { covered: s.covered, state: s.state, name: files.snaps[i].name, conflicts: s.conflicts, resolutions: s.resolutions };
      }
      var startDoc, covered;
      var canAdopt = best && !opts.noAdopt && !outbox.length
        && (counts(cfg.getDoc()).acc === 0 || metaFresh())   // جهاز قائم يسحب العمليات، اللقطة ما ترجعوش لورا
        && !same(canonDoc(cfg.getDoc()), canonDoc(best.state))
        && !(metaFresh() && counts(cfg.getDoc()).acc > 0)          // استرجاع/استيراد محلي ما يتكتبش فوقه بلقطة
        && dominates(best.covered, meta.applied || {}) && ((best.covered[device] || 0) <= meta.uploaded || counts(cfg.getDoc()).acc === 0 || metaFresh())
        && !(counts(cfg.getDoc()).acc > counts(best.state).acc);   // لقطة أقدم من البيانات المحلية ما ترجّعش لورا
      if (canAdopt) {
        startDoc = best.state; covered = clone(best.covered);
        if (Array.isArray(best.conflicts)) meta.conflicts = clone(best.conflicts);
        if (Array.isArray(best.resolutions)) meta.resolutions = clone(best.resolutions);
      } else {
        startDoc = cfg.getDoc(); covered = {};
      }
      /* ذاكرة مزامنة جديدة والبيانات المحلية موجودة (استرجاع/استيراد/مسح ذاكرة):
         المحلي هو نقطة البداية، والعمليات القديمة منعكسة أو متجاوزة،
         فما تتطبقش فوقه تاني. */
      if (!canAdopt && metaFresh() && counts(cfg.getDoc()).acc > 0) {
        await markOpsApplied(files);
        if (files.data) { var mcur = await load(files.data); if (mcur && mcur.text) meta.legacyText = mcur.text; }
        saveMeta();
        note('البيانات المحلية نقطة بداية، فالعمليات القديمة ما اتطبقتش فوقها تاني');
      }
      var ops = [], presentSeq = {};
      for (var j = 0; j < files.ops.length; j++) {
        var f = files.ops[j];
        var cc = await load(f);
        var d = cc && cc.parsed;
        if (!d || !Array.isArray(d.ops)) continue;
        d.ops.forEach(function (o) {
          if (!o || !o.d || !(o.s > 0)) return;
          (presentSeq[o.d] = presentSeq[o.d] || {})[o.s] = 1;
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
      /* تعديل محلي حصل أثناء السحب: ما نكتبش فوقه، الدورة الجاية هتسجله
         عملية الأول وبعدين تدمج. */
      (meta.pendingOps || []).forEach(function (o) {
        if (o && o.d && o.s > 0 && !ops.some(function (x) { return x.d === o.d && x.s === o.s; })) ops.push(o);
      });
      var localChanged = !same(canonDoc(cfg.getDoc()), canonDoc(localAtStart));
      if (!ops.length) {
        if (best && startDoc !== cfg.getDoc()) {
          if (localChanged || !cfg.canApply()) return 'wait';
          if (!cfg.applyDoc(clone(startDoc))) return 'wait';
          setBase(startDoc);
        }
        meta.applied = applied; saveMeta();
        return false;
      }
      var pendingIds = {};
      (meta.pendingOps || []).forEach(function (o) { if (o) pendingIds[o.d + '-' + o.s] = 1; });
      ops.forEach(function (o) {
        if (o.op === 'resolve' && (meta.conflicts || []).some(function (c) { return c.id === o.cid; })) pendingIds[o.d + '-' + o.s] = 1;
      });
      var appliedBefore = clone(applied);
      var res = applyOps(startDoc, ops, applied, { conflicts: clone(meta.conflicts || []), resolutions: clone(meta.resolutions || []), localOps: meta.recent || [], pendingIds: pendingIds });
      Object.keys(presentSeq).forEach(function (d) {
        if (d === device) return;
        var next = (appliedBefore[d] || 0) + 1;
        while (presentSeq[d][next]) next++;
        if ((res.applied[d] || 0) >= next) res.applied[d] = next - 1;   // فجوة في السجل: ما ندّعيش إن اللي بعدها غطّاها
      });
      if (localChanged && res.changed) { note('حصل تعديل محلي أثناء المزامنة، هنعيد الدمج في الدورة الجاية'); return 'wait'; }
      meta.conflicts = res.conflicts; meta.resolutions = res.resolutions;
      if (!res.changed) { meta.applied = res.applied; meta.pendingOps = res.pending || []; saveMeta(); return false; }
      if (!cfg.canApply()) { note('وصلت عمليات وهنطبقها أول ما الإدخال يخلص'); return 'wait'; }
      if (!cfg.applyDoc(res.doc)) return 'wait';
      meta.applied = res.applied;
      meta.pendingOps = res.pending || [];
      meta.conflicts = res.conflicts;
      meta.resolutions = res.resolutions;
      setBase(res.doc);
      saveMeta();
      note('اتطبقت ' + ops.length + ' عملية من الأجهزة التانية');
      return true;
    }

    /* أساس ثابت لا يُكتب فوقه: منه تتعاد العمليات بترتيب سببي واحد على كل
       الأجهزة لو البيانات اختلفت رغم إن كل العمليات وصلت واتحلت تعارضاتها. */
    async function ensureBase(files) {
      var name = 'base-' + device + '.json';
      if ((files.bases || []).some(function (f) { return f.name === name; })) return;
      if (outbox.length || (meta.conflicts || []).length || (meta.pendingOps || []).length) return;
      if (counts(cfg.getDoc()).acc === 0) return;
      if (files.data) {
        var cur = await load(files.data);
        var remote = cur && cur.text ? parse(cur.text) : null;
        if (remote && Array.isArray(remote.accounts)) {
          stripMarker(remote);
          if (!same(canonDoc(remote), canonDoc(cfg.getDoc()))) return;
        }
      }
      var rec = { v: VER, d: device, covered: seenVector(), state: clone(cfg.getDoc()), at: now() };
      var r = await put(name, JSON.stringify(rec), null);
      if (r.item) note('اتحفظ أساس ثابت للمزامنة');
    }

    async function reconcile(files) {
      if (outbox.length || (meta.conflicts || []).length || (meta.pendingOps || []).length) return false;
      if (!files.data || !(files.bases || []).length) return false;
      var cur = await load(files.data);
      var remote = cur && cur.text ? parse(cur.text) : null;
      if (!remote || !Array.isArray(remote.accounts)) return false;
      var marker = stripMarker(remote);
      if (!marker) return false;
      var seen = seenVector();
      var keys = {};
      Object.keys(marker).concat(Object.keys(seen)).forEach(function (k) { keys[k] = 1; });
      if (!Object.keys(keys).every(function (k) { return (marker[k] || 0) === (seen[k] || 0); })) return false;
      if (same(canonDoc(remote), canonDoc(cfg.getDoc()))) return false;
      var best = null;
      for (var i = 0; i < files.bases.length; i++) {
        var c = await load(files.bases[i]);
        var b = c && c.parsed;
        if (!b || !isPlain(b.state) || !isPlain(b.covered)) continue;
        var sum = Object.keys(b.covered).reduce(function (s, k) { return s + (b.covered[k] || 0); }, 0);
        if (!best || sum < best.sum || (sum === best.sum && files.bases[i].name < best.name)) {
          best = { sum: sum, name: files.bases[i].name, covered: b.covered, state: b.state };
        }
      }
      if (!best) return false;
      var ops = [];
      for (var j = 0; j < files.ops.length; j++) {
        var cc = await load(files.ops[j]);
        var d = cc && cc.parsed;
        (d && Array.isArray(d.ops) ? d.ops : []).forEach(function (o) {
          if (o && o.d && o.s > (best.covered[o.d] || 0)) ops.push(o);
        });
      }
      var res = applyOps(best.state, ops, clone(best.covered), { conflicts: [], resolutions: [], localOps: [] });
      if ((res.conflicts || []).length || (res.pending || []).length) {
        var resolveOps = ops.filter(function (o) { return o.op === 'resolve'; });
        var res2 = applyOps(res.doc, resolveOps, {}, { conflicts: res.conflicts || [], resolutions: res.resolutions || [], localOps: [] });
        var pendingIds = {};
        (res.pending || []).forEach(function (o) { pendingIds[o.d + '-' + o.s] = 1; });
        var res3 = applyOps(res2.doc, res.pending || [], {}, {
          conflicts: res2.conflicts || [], resolutions: res2.resolutions || [], localOps: [], pendingIds: pendingIds, retryAfterResolve: true
        });
        res = { doc: res3.doc, conflicts: res3.conflicts, pending: res3.pending, resolutions: res3.resolutions };
      }
      if ((res.conflicts || []).length || (res.pending || []).length) {
        note('المصالحة وقفت: تعارضات ' + (res.conflicts || []).map(function (c) { return c.kind + ':' + c.id; }).join(',') +
          ' ومعلقة ' + (res.pending || []).slice(0, 8).map(function (o) { return o.d + '-' + o.s + ':' + o.op + ':' + o.a + ':' + o.r; }).join(','));
        return false;
      }
      var rebuiltDel = Array.isArray(res.doc.del) ? res.doc.del : [];
      var rebuiltIds = {};
      (res.doc.accounts || []).forEach(function (a) { rebuiltIds[a.id] = 1; (a.tx || []).forEach(function (t) { rebuiltIds[t.id] = 1; }); });
      var missingLocal = cfg.getDoc().accounts.some(function (a) {
        return (!rebuiltIds[a.id] && rebuiltDel.indexOf(a.id) < 0) ||
          (a.tx || []).some(function (t) { return !rebuiltIds[t.id] && rebuiltDel.indexOf(t.id) < 0; });
      });
      if (missingLocal) {
        var missingIds = [];
        cfg.getDoc().accounts.forEach(function (a) {
          if (!rebuiltIds[a.id] && rebuiltDel.indexOf(a.id) < 0) missingIds.push(a.id);
          (a.tx || []).forEach(function (t) { if (!rebuiltIds[t.id] && rebuiltDel.indexOf(t.id) < 0) missingIds.push(a.id + '/' + t.id); });
        });
        note('المصالحة وقفت: نسخة الأساس ناقصة ' + missingIds.slice(0, 8).join(','));
        return false;
      }
      if (same(canonDoc(res.doc), canonDoc(cfg.getDoc()))) return false;
      if (!cfg.canApply()) return 'wait';
      var lc = counts(cfg.getDoc()), rc = counts(res.doc);
      if ((rc.acc < lc.acc || rc.tx < lc.tx) && drive.recoveryCopy) {
        await drive.recoveryCopy(dataName, cfg.serialize ? cfg.serialize() : JSON.stringify(cfg.getDoc()), device);
      }
      if (!cfg.applyDoc(res.doc)) return 'wait';
      setBase(res.doc);
      meta.resolutions = res.resolutions || meta.resolutions;
      saveMeta();
      note('اتصالحت البيانات بإعادة العمليات من الأساس الثابت');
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
      if (meta.snapSeq && meta.seq - meta.snapSeq < snapEvery) return;
      var mine = coveredVector();
      var snapName = 'snap-' + device + '.json';
      var srow = files.snaps.filter(function (f) { return f.name === snapName; })[0];
      var snap = { v: VER, d: device, covered: mine, state: clone(cfg.getDoc()), conflicts: clone(meta.conflicts || []), resolutions: clone(meta.resolutions || []), at: now() };
      var r1 = await put(snapName, JSON.stringify(snap), srow);
      if (!r1.item) return;
      meta.snapSeq = meta.seq; saveMeta();
      /* السجل ما يتمسحش: جهاز متأخر أو غائب ممكن يكون محتاج عمليات قديمة،
         وحذفها بعد اللقطة كان بيضيّعها نهائيًا. اللقطة للبداية السريعة بس. */
      note('اتعملت لقطة بداية محدثة');
    }

    /* ---------- مرآة ملف البيانات القديم ---------- */

    /* النسخ القديمة (الكمبيوتر 4.0.4) بتكتب ملف البيانات كله. بنقراه ونعمل نفس الدمج
       القديم (base/local/remote) عشان تعديلاتها توصل، وتتحول بعدين لعمليات. */
    async function absorbLegacy(files, opts) {
      if (!cfg.mergeDoc) return;
      opts = opts || {};
      var localAtStart = opts.localRef ? clone(opts.localRef) : clone(cfg.getDoc());
      if (!same(canonDoc(cfg.getDoc()), canonDoc(localAtStart))) return 'wait';
      var row = files.data;
      if (!row) return;
      var cur = await load(row);
      if (!cur || !cur.text) return;
      var remote = parse(cur.text);
      if (!remote || !Array.isArray(remote.accounts)) return;
      var marker = stripMarker(remote);
      if (meta.legacyText === cur.text && same(canonDoc(remote), canonDoc(cfg.getDoc()))) return;
      if (counts(cfg.getDoc()).acc === 0) return;   // bootstrap مسؤول عن البداية الفاضية
      if (counts(remote).acc === 0 && !marker) {
        if (drive.recoveryCopy) await drive.recoveryCopy(dataName, cur.text, device);
        note('مرآة فاضية على Drive والجهاز فيه بيانات: هتتكتب من جديد');
        return false;
      }
      var baseDoc = meta.legacyText ? (parse(meta.legacyText) || { accounts: [] }) : clone(cfg.getDoc());
      stripMarker(baseDoc);
      if (same(canonDoc(remote), canonDoc(cfg.getDoc()))) { meta.legacyText = cur.text; saveMeta(); return false; }
      if (marker) {
        var mine = seenVector();
        if (dominates(mine, marker) && Object.keys(mine).some(function (d) { return mine[d] > (marker[d] || 0); })) return 'stale';   // مرآة جهاز عمليات أقدم بصرامة: لا دمج يبعث المحذوف
        if (!dominates(marker, mine)) return 'ops';   // أقدم جزئيًا: العمليات هي المرجع، والدمج ممكن يحذف الجديد
      }
      var merged = null;
      if (marker && Object.keys(marker).some(function (d) { return marker[d] > (seenVector()[d] || 0); })) {
        var remoteDel = Array.isArray(remote.del) ? remote.del : [];
        var remoteIds = {};
        remote.accounts.forEach(function (a) { remoteIds[a.id] = 1; (a.tx || []).forEach(function (t) { remoteIds[t.id] = 1; }); });
        var missingLocal = cfg.getDoc().accounts.some(function (a) {
          return (!remoteIds[a.id] && remoteDel.indexOf(a.id) < 0) ||
            (a.tx || []).some(function (t) { return !remoteIds[t.id] && remoteDel.indexOf(t.id) < 0; });
        });
        if (missingLocal) return 'ops';   // نسخة ناقصة من غير حذف معلن: العمليات والمصالحة يحسموا
        merged = clone(remote);   // مرآة أحدث بعمليات معروفة: تُتبنى كما هي
      } else {
        try { merged = cfg.mergeDoc(clone(baseDoc), clone(cfg.getDoc()), clone(remote)); } catch (e) { merged = null; }
        if ((!merged || !Array.isArray(merged.accounts)) && marker && dominates(marker, seenVector())) {
          var remoteDel2 = Array.isArray(remote.del) ? remote.del : [];
          var remoteIds2 = {};
          remote.accounts.forEach(function (a) { remoteIds2[a.id] = 1; (a.tx || []).forEach(function (t) { remoteIds2[t.id] = 1; }); });
          var missingLocal2 = cfg.getDoc().accounts.some(function (a) {
            return (!remoteIds2[a.id] && remoteDel2.indexOf(a.id) < 0) ||
              (a.tx || []).some(function (t) { return !remoteIds2[t.id] && remoteDel2.indexOf(t.id) < 0; });
          });
          if (!missingLocal2) merged = clone(remote);   // دمج فشل والمرآة أشمل: تُتبنى بدل الوقوف
        }
      }
      if (!merged || !Array.isArray(merged.accounts)) { note('ملف البيانات القديم اتغير ومقدرناش ندمجه'); return 'nomerge'; }
      stripMarker(merged);
      var localDel = Array.isArray(cfg.getDoc().del) ? cfg.getDoc().del : [];
      if (localDel.length) {
        merged.accounts = merged.accounts.filter(function (a) { return localDel.indexOf(a.id) < 0; });
        merged.accounts.forEach(function (a) {
          a.tx = (a.tx || []).filter(function (t) { return localDel.indexOf(t.id) < 0; });
        });
        merged.del = [...new Set([].concat(Array.isArray(merged.del) ? merged.del : [], localDel))];
      }
      var mergedDel = Array.isArray(merged.del) ? merged.del : [];
      var mergedIds = {};
      merged.accounts.forEach(function (a) { mergedIds[a.id] = 1; (a.tx || []).forEach(function (t) { mergedIds[t.id] = 1; }); });
      var mergedMissingLocal = cfg.getDoc().accounts.some(function (a) {
        return (!mergedIds[a.id] && mergedDel.indexOf(a.id) < 0) ||
          (a.tx || []).some(function (t) { return !mergedIds[t.id] && mergedDel.indexOf(t.id) < 0; });
      });
      if (mergedMissingLocal) return marker ? 'ops' : 'nomerge';
      if (same(canonDoc(merged), canonDoc(cfg.getDoc()))) { meta.legacyText = cur.text; saveMeta(); return false; }
      if (!same(canonDoc(cfg.getDoc()), canonDoc(localAtStart))) return 'wait';   // تعديل محلي في النص
      if (!cfg.canApply()) return 'wait';          // legacyText ما تتحدثش قبل الدمج فعليًا
      if (!cfg.applyDoc(merged)) return 'wait';
      meta.legacyText = cur.text; saveMeta();
      if (marker) {
        Object.keys(marker).forEach(function (d) { meta.applied[d] = Math.max(meta.applied[d] || 0, marker[d] || 0); });
        saveMeta();
        setBase(cfg.getDoc());   // تغييرات جهاز عمليات: عملياتها في سجله، لا توليد مكرر
        note('اتدمج تغيير من ملف البيانات القديم');
        return 'ops';
      }
      setBase(localAtStart);   // تعديل قديم بلا عمليات: لازم يتحول لعمليات في syncLocal اللي بعدها
      note('اتدمج تغيير من ملف البيانات القديم');
      return true;
    }
    function canonDoc(doc) {
      var d = clone(doc) || {};
      delete d._ops; delete d.sel;
      d.accounts = (d.accounts || []).slice().sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); });
      d.accounts.forEach(function (a) { a.tx = (a.tx || []).slice().sort(function (x, y) { return String(x.id).localeCompare(String(y.id)); }); });
      return d;
    }

    async function mirror(files, forceStale) {
      var rawText = cfg.serialize ? cfg.serialize() : JSON.stringify(cfg.getDoc());
      var docObj = parse(rawText);
      var text = rawText;
      if (isPlain(docObj)) {
        docObj._ops = coveredVector();
        text = JSON.stringify(docObj);
      }
      var row = files.data;
      var cur = row ? await load(row) : null;
      if (cur && cur.text === text) return;
      if (cur && cur.text) {
        var remote = parse(cur.text), lc = counts(cfg.getDoc());
        var seenMirror = meta.legacyText === cur.text;
        if (!remote || !Array.isArray(remote.accounts)) {
          /* مرآة تالفة: نسخة احتياطية منها قبل أي كتابة فوقها */
          if (drive.recoveryCopy) await drive.recoveryCopy(dataName, cur.text, device);
          note('ملف البيانات على Drive تالف، اتحفظت نسخة منه قبل إعادة كتابته');
        } else {
          var marker = stripMarker(remote);
          var mine = coveredVector();
          if (marker && dominates(marker, mine) && same(canonDoc(remote), canonDoc(cfg.getDoc()))) {
            meta.legacyText = cur.text; saveMeta(); return;   // المرآة مطابقة وبعلامة أحدث: لا كتابة مكررة
          }
          var rc = counts(remote);
          /* ممنوع الفراغ يكتب فوق بيانات إلا لو الجهاز شاف المرآة الحالية
             والحذف قصدي ومتسجل عمليات. جهاز فاضي أو قديم ما يمسحش أبدًا. */
          if (rc.acc > 0 && lc.acc === 0 && !seenMirror && !forceStale) { note('اتمنعت كتابة نسخة فاضية فوق بيانات موجودة على Drive'); return; }
          if (rc.tx > 0 && lc.tx === 0 && lc.acc <= rc.acc && !seenMirror && !forceStale) { note('اتمنعت كتابة نسخة من غير حركات فوق بيانات فيها حركات'); return; }
          if ((lc.acc < rc.acc || lc.tx < rc.tx)) {
            var localIds = {}, localDel = Array.isArray(cfg.getDoc().del) ? cfg.getDoc().del : [];
            cfg.getDoc().accounts.forEach(function (a) { localIds[a.id] = 1; (a.tx || []).forEach(function (t) { localIds[t.id] = 1; }); });
            var remoteMissingLocal = remote.accounts.some(function (a) {
              return (!localIds[a.id] && localDel.indexOf(a.id) < 0) ||
                (a.tx || []).some(function (t) { return !localIds[t.id] && localDel.indexOf(t.id) < 0; });
            });
            var mineNewer = marker && dominates(mine, marker) && Object.keys(mine).some(function (d) { return mine[d] > (marker[d] || 0); });
            if (remoteMissingLocal && !mineNewer && !meta.intentionalEmpty) { note('اتمنعت كتابة نسخة أصغر فوق بيانات لسه ما وصلتش الجهاز ده'); return; }
            if (!seenMirror && !forceStale && !mineNewer) { note('اتمنعت كتابة نسخة أصغر من جهاز ما شافش المرآة الحالية'); return; }
            if (drive.recoveryCopy) {
              await drive.recoveryCopy(dataName, cur.text, device);
              note('اتحفظت نسخة احتياطية قبل كتابة نسخة أصغر على Drive');
            }
          }
        }
      }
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
      var gen = generation; activeGen = gen;
      emit({ phase: 'syncing', error: null });
      try {
        var files = await listAll();
        await recoverSeq(files);
        var booted = await bootstrap(files);
        var pulled = booted === 'wait' ? 'wait' : false;
        if (pulled !== 'wait') {
          syncLocal();
          var docAfterSync = clone(cfg.getDoc());
          await backupOnce(files);
          await flush(files);
          files = await listAll();
          var absorbed = await absorbLegacy(files, { localRef: docAfterSync });
          if (absorbed === 'wait') pulled = 'wait';
          else {
            if (absorbed === true) { syncLocal(); files = await listAll(); await flush(files); }
            files = await listAll();
            pulled = await pull(files, { noAdopt: booted === true || absorbed === true || absorbed === 'ops', localRef: (absorbed === true || absorbed === 'ops') ? clone(cfg.getDoc()) : docAfterSync });
          }
          /* انتظار تطبيق = البيانات المحلية قديمة، فلا مرآة ولا لقطة فوق الأحدث.
             فشل دمج المرآة ما يوقفش العمليات، بس يمنع كتابة المرآة الدورة دي. */
          if (pulled !== 'wait') {
            var reconciled = await reconcile(files);
            if (reconciled === 'wait') pulled = 'wait';
            else {
              await mirror(files, absorbed === 'stale');
              await ensureBase(files);
              await ensureSnap(files);
              await compact(files);
            }
          }
        }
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
        if (activeGen === gen) activeGen = null;
        if (gen === generation) schedule(fails ? Math.min(30000, pollMs * Math.pow(2, Math.min(fails, 4))) : pollMs);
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
      if (counts(cfg.getDoc()).acc === 0 && base && counts(base).acc > 0) { meta.intentionalEmpty = true; saveMeta(); }
      if (!busy) syncLocal();   // أثناء دورة شغالة: الدورة الجاية تسجل التعديل قبل الدمج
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
        if (enabled) { if (!base) setBase(cfg.getDoc()); run(); }
        else { generation++; if (timer) clearTimeout(timer); timer = null; if (pushTimer) clearTimeout(pushTimer); pushTimer = null; emit({ phase: 'off' }); }
      },
      touch: touch,
      runNow: function () { if (!enabled) return Promise.resolve({ result: 'off' }); fails = 0; return run(); },
      pause: function () { paused = true; generation++; if (timer) { clearTimeout(timer); timer = null; } if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; } },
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
        /* تعديلات رقمية لاحقة للتعارض على الجهاز ده تفضل فوق القيمة المختارة */
        if (typeof chosen === 'number' && c.f) {
          var curVal = currentValue(cfg.getDoc(), c);
          var sideVal = c.devA === device ? c.valA : (c.devB === device ? c.valB : chosen);
          if (typeof curVal === 'number' && typeof sideVal === 'number') chosen = chosen + (curVal - sideVal);
        }
        var pairSeq = {};
        String(cid || '').split(':').slice(1).forEach(function (tag) {
          var m = /^(.*)-(\d+)$/.exec(tag); if (m) pairSeq[m[1]] = Number(m[2]);
        });
        var consumed = (typeof chosen === 'number' && c.f) ? (meta.recent || []).filter(function (x) {
          return x && x.d === device && x.op === 'delta' && x.e === c.e && (x.a || '') === (c.a || '') &&
            (x.r || '') === (c.r || '') && x.f === c.f && x.s > (pairSeq[device] || 0);
        }).map(function (x) { return x.d + '-' + x.s; }) : [];
        var o = { id: device + '-' + meta.seq, d: device, s: meta.seq, t: now(), v: clone(meta.applied || {}), op: 'resolve', cid: cid, choice: choice, value: chosen === undefined ? null : chosen, by: device,
          kind: c.kind, e: c.e, a: c.a, r: c.r, f: c.f, idA: c.idA, idB: c.idB, snap: c.snap || null, consumed: consumed };
        var res = applyOps(cfg.getDoc(), [o], {}, { conflicts: clone(meta.conflicts || []), resolutions: clone(meta.resolutions || []) });
        meta.conflicts = res.conflicts; meta.resolutions = res.resolutions;
        if (res.changed) { if (!cfg.applyDoc(res.doc)) { meta.seq -= 1; return false; } setBase(res.doc); }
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
