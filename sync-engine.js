
/* إعدادات مزامنة Google Drive — ملف واحد بيقراه البرنامج على الكمبيوتر (main.js) وعلى الموبايل (index.html).
   عشان معرّف التطبيق وعناوين الرجوع ما يختلفوش بين النسختين.
   مفيش أي سر هنا: التطبيق public client وبيستخدم PKCE، ومفيش client secret في البرنامج. */
/* =====================================================================================
   حسابات الصيدلية — OneDrive sync engine (v6)

   Shared by both builds:
     * Electron (index.html in a BrowserWindow) -> Graph calls go through preload/main
     * browser / PWA (GitHub Pages)             -> Graph calls go straight to fetch()

   Nothing here touches the DOM or Electron: the document, the token source and the
   transport are injected, so the same file runs under Node for the tests.

   Rules the engine keeps:
     * one file in the app folder: /me/drive/special/approot:/pharmacy-data.json
     * every write carries If-Match with the eTag we last saw, so a write that would
       land on top of someone else's write is refused by the service (412)
     * on a conflict BOTH copies survive: the remote copy is saved as a dated
       conflict file next to the data, then this device's copy is written as the
       live file. The UI is told which copy was kept.
     * offline: the app keeps working from its local copy; the push is retried with
       backoff and as soon as the browser reports it is online again.
   ===================================================================================== */
/* =====================================================================================
   حسابات الصيدلية — OneDrive sync engine (v6)

   Shared by both builds:
     * Electron (index.html in a BrowserWindow) -> Graph calls go through preload/main
     * browser / PWA (GitHub Pages)             -> Graph calls go straight to fetch()

   Nothing here touches the DOM or Electron: the document, the token source and the
   transport are injected, so the same file runs under Node for the tests.

   Rules the engine keeps:
     * one file in the app folder: /me/drive/special/approot:/pharmacy-data.json
     * every write carries If-Match with the eTag we last saw, so a write that would
       land on top of someone else's write is refused by the service (412)
     * on a conflict BOTH copies survive: the remote copy is saved as a dated
       conflict file next to the data, then this device's copy is written as the
       live file. The UI is told which copy was kept.
     * offline: the app keeps working from its local copy; the push is retried with
       backoff and as soon as the browser reports it is online again.
   ===================================================================================== */
/* =====================================================================================
   حسابات الصيدلية — OneDrive sync engine (v6)

   Shared by both builds:
     * Electron (index.html in a BrowserWindow) -> Graph calls go through preload/main
     * browser / PWA (GitHub Pages)             -> Graph calls go straight to fetch()

   Nothing here touches the DOM or Electron: the document, the token source and the
   transport are injected, so the same file runs under Node for the tests.

   Rules the engine keeps:
     * one file in the app folder: /me/drive/special/approot:/pharmacy-data.json
     * every write carries If-Match with the eTag we last saw, so a write that would
       land on top of someone else's write is refused by the service (412)
     * on a conflict BOTH copies survive: the remote copy is saved as a dated
       conflict file next to the data, then this device's copy is written as the
       live file. The UI is told which copy was kept.
     * offline: the app keeps working from its local copy; the push is retried with
       backoff and as soon as the browser reports it is online again.
   ===================================================================================== */
/* =====================================================================================
   حسابات الصيدلية — Google Drive sync engine (v6)

   Shared by both builds:
     * Electron (index.html in a BrowserWindow) -> Drive calls go through preload/main
     * browser / PWA (GitHub Pages)             -> Drive calls go straight to fetch()

   Nothing here touches the DOM or Electron: the document, the token source and the
   transport are injected, so the same file runs under Node for the tests.

   Rules the engine keeps:
     * one file in the app folder: /me/drive/special/approot:/pharmacy-data.json
     * every write carries If-Match with the eTag we last saw, so a write that would
       land on top of someone else's write is refused by the service (412)
     * on a conflict BOTH copies survive: the remote copy is saved as a dated
       conflict file next to the data, then this device's copy is written as the
       live file. The UI is told which copy was kept.
     * offline: the app keeps working from its local copy; the push is retried with
       backoff and as soon as the browser reports it is online again.
   ===================================================================================== */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PharmacySync = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  var GRAPH = 'https://graph.microsoft.com/v1.0';
  var DATA_NAME = 'pharmacy-data.json';

  /* ---------------------------------------------------------------- helpers */

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // local wall-clock stamp used in conflict file names: 2026-12-12-204500
  function stamp(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '-' +
      pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
  }

  function conflictName(base, date, deviceId) {
    return String(base).replace(/\.json$/i, '') + '-conflict-' + stamp(date) +
      (deviceId ? '-' + deviceId : '') + '.json';
  }

  function SyncError(code, message, info) {
    var e = new Error(message || code);
    e.code = code;
    e.info = info || null;
    e.isSyncError = true;
    return e;
  }

  function isNetwork(e) { return !!(e && (e.network === true || e.code === 'network')); }

  function parseJson(text) { try { return JSON.parse(text); } catch (e) { return null; } }

  // Google/Microsoft put the real reason in the response body. Keep a short copy so the app
  // can show it instead of a bare status code (a wrong `fields` param looks identical to a
  // permissions problem otherwise).
  // Does `a` hold anything `b` does not? Used to decide whether a saved conflict copy
  // still needs the user's attention. Objects are compared key by key, arrays element by
  // element (an element of `a` may match any element of `b`), so two copies of the same
  // accounts file compare correctly even when order differs.
  function jsonSubset(a, b) {
    if (a === b) return true;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      for (var i = 0; i < a.length; i++) {
        var hit = false;
        for (var j = 0; j < b.length && !hit; j++) if (jsonSubset(a[i], b[j])) hit = true;
        if (!hit) return false;
      }
      return true;
    }
    for (var k in a) {
      if (!Object.prototype.hasOwnProperty.call(a, k)) continue;
      if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
      if (!jsonSubset(a[k], b[k])) return false;
    }
    return true;
  }

  /* ------------------------------------------------------------ uniting two copies
     A conflict used to mean "one copy wins, the other is saved aside". When the two
     copies only differ by work each device did, nothing has to win: the two can be
     united and both devices end up with everything. The engine keeps the document it
     last shared with the other side (`state.base`), so it can tell which side changed
     what. The rules are deliberately narrow, because a wrong union on accounts data is
     worse than a conflict:

       * only one side changed a value  -> take the changed value;
       * both sides added a row        -> keep both rows (rows carry their own id);
       * both sides changed one record -> the newer edit stamp (`up`) wins;
       * a row the last shared copy had is gone on either side -> that is a deletion,
         and a deletion is never merged away: it stays a conflict, surfaced;
       * anything else is a disagreement the app does not guess at.
  */
  var NO_MERGE = { noMerge: true };

  function isPlain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

  function hasId(v) { return isPlain(v) && (typeof v.id === 'string' || typeof v.id === 'number'); }

  // Same content, whatever the key order was.
  function stableKey(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) {
      var out = [];
      for (var i = 0; i < v.length; i++) out.push(stableKey(v[i]));
      return '[' + out.join(',') + ']';
    }
    var keys = Object.keys(v).sort(), parts = [];
    for (var j = 0; j < keys.length; j++) parts.push(JSON.stringify(keys[j]) + ':' + stableKey(v[keys[j]]));
    return '{' + parts.join(',') + '}';
  }

  function same(a, b) { return stableKey(a) === stableKey(b); }

  // Ids a copy says it deleted on purpose (`del`). A deletion that carries a mark settles
  // itself on the other device instead of turning into a question.
  function tombstones(doc) {
    var out = {}, list = isPlain(doc) && Array.isArray(doc.del) ? doc.del : [];
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (typeof x === 'string' && x) out[x] = 0;
      else if (isPlain(x) && x.id != null) out[String(x.id)] = +x.ts || 0;
    }
    // the trash entry for a deleted row carries the moment it was deleted
    var tr = isPlain(doc) && Array.isArray(doc.trash) ? doc.trash : [];
    for (var j = 0; j < tr.length; j++) {
      var k = trashKey(tr[j]);
      if (!k) continue;
      var id = k.slice(1);
      if (!hasOwn(out, id)) continue;
      var ts = +tr[j].ts || 0;
      if (ts > out[id]) out[id] = ts;
    }
    return out;
  }

  // base = what both sides last agreed on, a = the other device's copy, b = this device's.
  // The base is only used to spot a deletion: a value is never picked because one copy still
  // matches the base, since a copy that never received a change looks exactly the same.
  /* ---------------------------------------------------------------- merge rules
     كل حقل في ملف البيانات وليه قاعدة. القواعد دي بتشتغل قبل الدمج نفسه، عشان قيمة
     مختلفة في حقل واحد ما توقفش المزامنة كلها وتخلي الجهازين يقفوا مستنيين حد.
     - عدادات بتزيد بس (users.rev, users.pwRev): الأحدث.
     - إعدادات مفيهاش بصمة وقت (pname, logo, grace, users.mname): اللي جهاز واحد غيّره
       هو الصح؛ ولو الاتنين غيّروه، الاتنين بيختاروا نفس القيمة (والنسخة التانية محفوظة
       في ملف الاسترجاع اللي بيتكتب قبل الرفع).
     - قوائم بتزيد بس (log, trash, archive, del): بتتحد من غير ما تعتبر سطر ناقص حذف.
     - sel: الاختيار الظاهر على الشاشة، حالة عرض خاصة بكل جهاز، مش بتتنقل.
     - الحسابات والحركات: زي ما هي — دمج بالمعرّف، وبصمة up بتحسم التعديل، والحذف ضد
       تعديل بيفضل سؤال (ده قرار متعمد: بيانات فلوس مش بتتحسم بالتخمين).
  */
  function settleGrowList(base, a, b, key, idOf, cap) {
    var out = [], seen = {};
    [base, a, b].forEach(function (d) {
      if (!isPlain(d) || !Array.isArray(d[key])) return;
      d[key].forEach(function (x) {
        var k = idOf(x);
        if (k == null || k === '' || seen[k]) return;
        seen[k] = 1; out.push(x);
      });
    });
    if (cap && out.length > cap) out = out.slice(out.length - cap);
    if (isPlain(a)) a[key] = out.slice();
    if (isPlain(b)) b[key] = out.slice();
  }
  function rowId(x) { return isPlain(x) && x.id != null ? String(x.id) : stableKey(x); }
  function rawId(x) { return x == null ? '' : String(x); }

  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* A stop the person answered. `picks` holds the row they chose, by id, with the time of
     the choice: the newest choice wins, and it is written into both copies before the rules
     run, so the two copies become the same row and the merge goes through. Without this a
     picked value would meet the other device's edit again and ask forever. */
  function applyPicks(base, a, b) {
    var picks = {};
    [base, a, b].forEach(function (d) {
      if (!isPlain(d) || !isPlain(d.picks)) return;
      Object.keys(d.picks).forEach(function (id) {
        var p = d.picks[id];
        if (!isPlain(p)) return;
        if (!hasOwn(picks, id) || (+p.at || 0) > (+picks[id].at || 0)) picks[id] = p;
      });
    });
    Object.keys(picks).forEach(function (id) {
      var p = picks[id];
      [a, b].forEach(function (d) {
        if (!isPlain(d) || !Array.isArray(d.accounts)) return;
        d.accounts.forEach(function (acc) {
          if (!isPlain(acc) || !Array.isArray(acc.tx)) return;
          for (var i = 0; i < acc.tx.length; i++) {
            if (String(acc.tx[i].id) !== id) continue;
            if (p.row === null) acc.tx.splice(i, 1);
            else acc.tx[i] = parseJson(JSON.stringify(p.row));
            return;
          }
        });
        if (p.row === null || !Array.isArray(d.archive)) return;
        for (var j = 0; j < d.archive.length; j++) {
          if (String(d.archive[j].id) === id) { d.archive[j] = parseJson(JSON.stringify(p.row)); return; }
        }
      });
    });
  }

  /* Which fields stop a merge, so the app can name them instead of leaving a stopped sync.
     Walks the same rules as uniteValue and returns up to five {path, here, there} leaves. */
  function diffFields(base, a, b) {
    var out = [];
    function note(baseV, aV, bV, path, depth) {
      if (out.length >= 5 || depth > 4) return;
      if (uniteValue(baseV, aV, bV) !== NO_MERGE) return;
      if (isPlain(baseV) && isPlain(aV) && isPlain(bV)) {
        var keys = {};
        [baseV, aV, bV].forEach(function (o) { Object.keys(o).forEach(function (k) { keys[k] = 1; }); });
        Object.keys(keys).forEach(function (k) { note(baseV[k], aV[k], bV[k], path.concat([k]), depth + 1); });
        return;
      }
      if (Array.isArray(baseV) && Array.isArray(aV) && Array.isArray(bV)) {
        var bm = {}, am = {}, lm = {};
        baseV.forEach(function (x) { if (hasId(x)) bm[String(x.id)] = x; });
        aV.forEach(function (x) { if (hasId(x)) am[String(x.id)] = x; });
        bV.forEach(function (x) { if (hasId(x)) lm[String(x.id)] = x; });
        Object.keys(bm).forEach(function (id) {
          if (!am[id] || !lm[id]) return;            // a row gone on one side is the missing-row question
          note(bm[id], am[id], lm[id], path.concat(['#' + id]), depth + 1);
        });
        return;
      }
      out.push({ path: path, here: bV === undefined ? null : bV, there: aV === undefined ? null : aV });
    }
    if (isPlain(base) && isPlain(a) && isPlain(b)) note(base, a, b, [], 0);
    return out;
  }

  /* ------------------------------------------------------------ year closing
     A year close used to carry a fresh random id on every device, so closing the
     same year on two devices left two «رصيد مرحّل» rows and two archive rows, and
     the carried balance doubled. The identity of a year close is the year (and the
     account), not the moment it was made: same id, same stamp, on every device. */
  function carryYear(t) {
    if (!isPlain(t) || t.type !== 'open' || typeof t.note !== 'string') return null;
    var m = /^رصيد مرحّل من سنة (\d{4})$/.exec(t.note.trim());
    return m ? m[1] : null;
  }

  function settleYearIds(doc) {
    if (!isPlain(doc)) return;
    if (Array.isArray(doc.accounts)) {
      doc.accounts.forEach(function (a) {
        if (!isPlain(a) || !Array.isArray(a.tx)) return;
        var byYear = {};
        a.tx.forEach(function (t) { var y = carryYear(t); if (y) (byYear[y] = byYear[y] || []).push(t); });
        Object.keys(byYear).forEach(function (y) {
          if (byYear[y].length !== 1) return;         // two rows for one year: leave it to be seen
          var t = byYear[y][0];
          t.id = 'carry-' + y + '-' + a.id;
          t.ts = Date.UTC(+y + 1, 0, 1);
        });
      });
    }
    if (Array.isArray(doc.archive)) {
      var seen = {};
      doc.archive.forEach(function (r) { if (isPlain(r) && r.year) seen[r.year] = (seen[r.year] || 0) + 1; });
      doc.archive.forEach(function (r) {
        if (!isPlain(r) || !r.year || seen[r.year] !== 1) return;
        r.id = 'arch-' + r.year;
        r.ts = Date.UTC(+r.year + 1, 0, 1);
      });
    }
  }

  /* The trash is the record of when a row was deleted, so it is also the deletion
     stamp the merge uses. One entry per deleted row: the newest wins. A stale copy
     of an entry must never come back after the row was restored. */
  function trashKey(x) {
    if (!isPlain(x)) return null;
    if (x.k === 'acc') return isPlain(x.acc) && x.acc.id != null ? 'a' + x.acc.id : null;
    if (x.k === 'tx') return isPlain(x.tx) && x.tx.id != null ? 't' + x.tx.id : null;
    return null;
  }

  function settleTrash(base, a, b) {
    var best = {}, order = [];
    [base, a, b].forEach(function (d) {
      if (!isPlain(d) || !Array.isArray(d.trash)) return;
      d.trash.forEach(function (x) {
        var k = trashKey(x);
        if (!k) return;
        if (!hasOwn(best, k)) { best[k] = x; order.push(k); return; }
        if ((+x.ts || 0) > (+best[k].ts || 0)) best[k] = x;
      });
    });
    var out = order.map(function (k) { return best[k]; });
    out.sort(function (x, y) { return (+x.ts || 0) - (+y.ts || 0); });
    if (isPlain(a)) a.trash = out.slice();
    if (isPlain(b)) b.trash = out.slice();
  }

  /* A row that is in its account cannot still be in the trash or carry a delete
     mark, otherwise it can be restored a second time and the amount doubles.
     The rule reads the row itself, never a clock. */
  function settleRestored(doc) {
    if (!isPlain(doc) || !Array.isArray(doc.accounts)) return doc;
    var live = {};
    doc.accounts.forEach(function (a) {
      if (!isPlain(a)) return;
      if (a.id != null) live['a' + a.id] = 1;
      (Array.isArray(a.tx) ? a.tx : []).forEach(function (t) { if (isPlain(t) && t.id != null) live['t' + t.id] = 1; });
    });
    if (Array.isArray(doc.trash)) {
      var seen = {}, keep = [];
      for (var i = doc.trash.length - 1; i >= 0; i--) {
        var k = trashKey(doc.trash[i]);
        if (!k || live[k] || seen[k]) continue;
        seen[k] = 1; keep.push(doc.trash[i]);
      }
      doc.trash = keep.reverse();
    }
    if (Array.isArray(doc.del)) doc.del = doc.del.filter(function (id) { return !live['t' + id] && !live['a' + id]; });
    if (isPlain(doc.picks)) {                       // a decision list that never grows forever
      var ids = Object.keys(doc.picks);
      if (ids.length > 200) {
        ids.sort(function (x, y) { return (+doc.picks[x].at || 0) - (+doc.picks[y].at || 0); });
        var trimmed = {};
        ids.slice(ids.length - 200).forEach(function (id) { trimmed[id] = doc.picks[id]; });
        doc.picks = trimmed;
      }
    }
    return doc;
  }

  /* What the two copies disagree about, named so a person can decide: a year closed
     twice with two different balances, and one transaction changed on both devices
     into two different values. */
  function carryAmounts(doc) {
    var out = {}, accs = isPlain(doc) && Array.isArray(doc.accounts) ? doc.accounts : [];
    accs.forEach(function (a) {
      if (!isPlain(a) || !Array.isArray(a.tx)) return;
      a.tx.forEach(function (t) {
        var y = carryYear(t);
        if (!y) return;
        out[String(a.id) + '|' + y] = { year: +y, acc: String(a.id), name: String(a.name || ''), amount: +t.amount };
      });
    });
    return out;
  }

  function txById(doc) {
    var out = {}, accs = isPlain(doc) && Array.isArray(doc.accounts) ? doc.accounts : [];
    accs.forEach(function (a) {
      if (!isPlain(a) || !Array.isArray(a.tx)) return;
      a.tx.forEach(function (t) { if (isPlain(t) && t.id != null) out[String(t.id)] = t; });
    });
    return out;
  }

  // b is this device, a is the other one.
  function clashes(b, a) {
    var years = [], rows = [];
    var here = carryAmounts(b), there = carryAmounts(a);
    Object.keys(here).forEach(function (k) {
      if (!hasOwn(there, k)) return;
      if (same(here[k].amount, there[k].amount)) return;
      years.push({ year: here[k].year, acc: here[k].acc, name: here[k].name, here: here[k].amount, there: there[k].amount });
    });
    var hb = txById(b), ht = txById(a);
    Object.keys(hb).forEach(function (id) {
      var x = hb[id], y = ht[id];
      if (!y || same(x, y)) return;
      if (!(+x.up > 0) || !(+y.up > 0)) return;        // only one side edited it: no question
      rows.push({
        id: id,
        here: { type: x.type, amount: x.amount, date: x.date, note: x.note, up: +x.up || 0 },
        there: { type: y.type, amount: y.amount, date: y.date, note: y.note, up: +y.up || 0 }
      });
    });
    return { years: years.slice(0, 5), rows: rows.slice(0, 5) };
  }

  // سجل الحركات: بيتزود بس، ومفيش سطر بيتحذف منه. الاتحاد بالوقت وبيرجع مرتب.
  function settleLog(base, a, b) {
    settleGrowList(base, a, b, 'log', function (x) {
      return isPlain(x) ? (String(x.ts) + '|' + String(x.act) + '|' + String(x.acc) + '|' + String(x.txt) + '|' + String(x.u)) : stableKey(x);
    });
    [a, b].forEach(function (d) {
      if (isPlain(d) && Array.isArray(d.log) && d.log.every(function (x) { return isPlain(x) && typeof x.ts === 'number'; })) {
        d.log = d.log.slice().sort(function (x, y) { return x.ts - y.ts; });
      }
    });
  }

  // إعداد مالوش بصمة وقت: تغيير جهاز واحد هو الإجابة، ولو الاتنين غيّروه بيختاروا نفس القيمة.
  function settleSetting(base, a, b, k) {
    if (!isPlain(a) || !isPlain(b)) return;
    var va = a[k], vb = b[k];
    if (same(va, vb)) return;
    if (isPlain(base) && same(base[k], va)) return;
    if (isPlain(base) && same(base[k], vb)) return;
    var pick = stableKey(va) >= stableKey(vb) ? va : vb;
    a[k] = pick; b[k] = pick;
  }

  function uniteValue(base, a, b, tombA, tombB) {
    if (same(a, b)) return b;
    if (Array.isArray(a) && Array.isArray(b)) return uniteList(base, a, b, tombA, tombB);
    /* A single value only one device touched since the shared copy is that device's answer:
       the other copy still holds exactly what both agreed on. Rows keep the deletion rules
       below; this is for the plain values inside them (a name, a setting, a marker). */
    if (base !== undefined && !isPlain(a) && !isPlain(b)) {
      if (same(base, a)) return b;
      if (same(base, b)) return a;
    }
    if (isPlain(a) && isPlain(b)) {
      var m = uniteMap(base, a, b, tombA, tombB);
      if (m !== NO_MERGE) return m;
      // the same record changed on both sides: the edit stamp decides, newest first
      var upA = +a.up, upB = +b.up, hasA = isFinite(upA) && upA > 0, hasB = isFinite(upB) && upB > 0;
      /* Both sides changed this record and the results differ. The edit stamps are two
         different machines' wall clocks, so they cannot decide a money value: stop and ask. */
      if (hasA && hasB) return NO_MERGE;
      if (hasA) return a;                          // only the other device recorded an edit
      if (hasB) return b;                          // only this device recorded an edit
      return NO_MERGE;                             // no way to tell which value is the later one
    }
    return NO_MERGE;                               // two different values for one field
  }

  function uniteMap(base, a, b, tombA, tombB) {
    if (!isPlain(base)) return NO_MERGE;
    var kb = Object.keys(b), ka = Object.keys(a), bk = Object.keys(base), out = {}, i, k;
    var settled = {};
    for (i = 0; i < bk.length; i++) {              // a key the last shared copy had is gone on one side
      k = bk[i];
      var ha = Object.prototype.hasOwnProperty.call(a, k), hb = Object.prototype.hasOwnProperty.call(b, k);
      if (ha && hb) continue;
      /* A field one device cleared (a payment term, a phone, a note) is a decision, not a
         disagreement: compare the missing side as empty. Clearing wins when the other side
         still holds the shared value; if the other side changed it, the rules below still
         refuse and the person is asked. */
      var uv = uniteValue(base[k], ha ? a[k] : undefined, hb ? b[k] : undefined, tombA, tombB);
      if (uv === NO_MERGE) return NO_MERGE;
      if (uv !== undefined) out[k] = uv;
      settled[k] = 1;
    }
    for (i = 0; i < kb.length; i++) {              // this device's key order, so the file reads the same
      k = kb[i];
      if (settled[k]) continue;
      if (!Object.prototype.hasOwnProperty.call(a, k)) { out[k] = b[k]; continue; }   // new on this device
      var v = uniteValue(base[k], a[k], b[k], tombA, tombB);
      if (v === NO_MERGE) return NO_MERGE;
      out[k] = v;
    }
    for (i = 0; i < ka.length; i++) {              // added by the other device
      k = ka[i];
      if (settled[k]) continue;
      if (!Object.prototype.hasOwnProperty.call(out, k)) out[k] = a[k];
    }
    return out;
  }

  function uniteList(base, a, b, tombA, tombB) {
    if (!Array.isArray(base)) return NO_MERGE;
    var i, all = base.concat(a, b), byId = all.length > 0;
    for (i = 0; i < all.length; i++) if (!hasId(all[i])) byId = false;
    if (byId) {                                    // rows carry their own id: unite by id
      var baseById = {}, aById = {}, bById = {}, seen = {}, out = [], drop = {}, i2;
      for (i2 = 0; i2 < base.length; i2++) baseById[String(base[i2].id)] = base[i2];
      for (i2 = 0; i2 < a.length; i2++) aById[String(a[i2].id)] = a[i2];
      for (i2 = 0; i2 < b.length; i2++) bById[String(b[i2].id)] = b[i2];
      for (var k in baseById) {                    // a row the last shared copy had, gone on either side
        var hasA = Object.prototype.hasOwnProperty.call(aById, k), hasB = Object.prototype.hasOwnProperty.call(bById, k);
        if (hasA && hasB) continue;
        // A deletion only settles itself when the side that removed the row recorded that it did.
        // Then it is the answer, on both devices, and nobody is asked. An unmarked deletion is
        // still a question.
        var deleter = !hasA ? tombA : tombB;
        if (!deleter || !hasOwn(deleter, k)) return NO_MERGE;        // unmarked: a question
        /* A marked deletion is the answer only when the other side did not change the row,
           or when the deletion is provably later than that change (the trash records when
           it happened). Otherwise a delete against an edit stops and asks: money is never
           thrown away because one device happened to be quicker. */
        var survivor = hasA ? aById[k] : bById[k];
        if (!same(baseById[k], survivor)) {
          var tdel = +deleter[k] || 0, tedit = +((survivor && survivor.up) || 0);
          if (!(tdel && tedit && tdel > tedit)) return NO_MERGE;
        }
        drop[k] = 1;                               // settled: the row stays deleted, in both copies
      }
      for (i2 = 0; i2 < b.length; i2++) {
        var bid = String(b[i2].id);
        if (drop[bid]) continue;
        seen[bid] = out.length;
        out.push(b[i2]);
      }
      for (i2 = 0; i2 < a.length; i2++) {
        var aid = String(a[i2].id);
        if (drop[aid]) continue;
        if (!Object.prototype.hasOwnProperty.call(seen, aid)) { out.push(a[i2]); continue; }
        var m = uniteValue(baseById[aid], a[i2], out[seen[aid]], tombA, tombB);
        if (m === NO_MERGE) return NO_MERGE;
        out[seen[aid]] = m;
      }
      return out;
    }
    // no ids (the operations log, the trash): unite by content, and order by time when every row has one
    var hb = {}, ha = {}, list = [], byTs = all.length > 0;
    for (i = 0; i < all.length; i++) if (!(isPlain(all[i]) && typeof all[i].ts === 'number')) byTs = false;
    for (i = 0; i < b.length; i++) { hb[stableKey(b[i])] = 1; list.push(b[i]); }
    for (i = 0; i < a.length; i++) { ha[stableKey(a[i])] = 1; if (!hb[stableKey(a[i])]) list.push(a[i]); }
    for (i = 0; i < base.length; i++) {            // something the last shared copy had is gone on one side
      var kk = stableKey(base[i]);
      if (!ha[kk] || !hb[kk]) return NO_MERGE;
    }
    if (byTs) {                                    // insertion sort keeps equal times in place
      for (i = 1; i < list.length; i++) {
        var x = list[i], j = i - 1;
        while (j >= 0 && list[j].ts > x.ts) { list[j + 1] = list[j]; j--; }
        list[j + 1] = x;
      }
    }
    return list;
  }

  // Rows the shared copy had that one side no longer has, with the version from the side that
  // still holds it. A deletion against an edit is the only conflict a person has to settle,
  // so the engine hands the app exactly what it needs to ask: which row, and which side kept it.
  function collectMissing(baseNode, aNode, bNode, path, out, marks) {
    marks = marks || {};
    if (!isPlain(baseNode) || !isPlain(aNode) || !isPlain(bNode)) return out;
    var keys = Object.keys(baseNode);
    for (var n = 0; n < keys.length; n++) {
      var k = keys[n], bv = baseNode[k], av = aNode[k], cv = bNode[k];
      if (!Array.isArray(bv) || !Array.isArray(av) || !Array.isArray(cv) || !bv.length) continue;
      var allId = true;
      for (var i = 0; i < bv.length; i++) if (!hasId(bv[i])) allId = false;
      if (!allId) continue;
      var inA = {}, inC = {};
      for (i = 0; i < av.length; i++) if (hasId(av[i])) inA[String(av[i].id)] = av[i];
      for (i = 0; i < cv.length; i++) if (hasId(cv[i])) inC[String(cv[i].id)] = cv[i];
      for (i = 0; i < bv.length; i++) {
        var id = String(bv[i].id), ea = inA[id], ec = inC[id];
        var segs = path.concat([{ k: k, id: id }]);
        if (!ea || !ec) {
          var surv = ea || ec || null;
          if (hasOwn(marks, id)) {                       // marked: settled only if the survivor is untouched
            if (same(bv[i], surv)) continue;
            var td = +marks[id] || 0, te = +((surv && surv.up) || 0);
            if (td && te && td > te) continue;
          }
          out.push({ segs: segs, gone: !ea ? 'there' : 'here', row: surv });
          continue;
        }
        collectMissing(bv[i], ea, ec, segs, out, marks); // a row inside a row: a transaction inside an account
      }
    }
    return out;
  }

  function apiMessage(res) {
    var j = parseJson(res && res.text);
    var e = j && j.error;
    var m = e && (e.message || (typeof e === 'string' ? e : ''));
    return m ? (' - ' + String(m).slice(0, 140)) : '';
  }

  function headerOf(res, name) {
    var h = res && res.headers;
    if (!h) return null;
    var want = String(name).toLowerCase();
    for (var k in h) if (Object.prototype.hasOwnProperty.call(h, k) && String(k).toLowerCase() === want) return h[k];
    return null;
  }

  // SHA-256 hex of a string. Web Crypto everywhere that matters; the fallback is only
  // used on very old engines and is a fingerprint, not a cryptographic hash.
  async function sha256Hex(text) {
    var s = String(text == null ? '' : text);
    var wc = root.crypto && root.crypto.subtle;
    if (wc && typeof TextEncoder !== 'undefined') {
      try {
        var buf = await wc.digest('SHA-256', new TextEncoder().encode(s));
        var b = new Uint8Array(buf), out = '';
        for (var i = 0; i < b.length; i++) out += (b[i] < 16 ? '0' : '') + b[i].toString(16);
        return out;
      } catch (e) { /* fall through */ }
    }
    var h1 = 0x811c9dc5, h2 = (0x01000193 ^ s.length) >>> 0;
    for (var j = 0; j < s.length; j++) {
      var c = s.charCodeAt(j);
      h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
      h2 = Math.imul(h2 + c, 2654435761) >>> 0;
    }
    return 'f' + h1.toString(16) + h2.toString(16);
  }

  // An empty document: a fresh install that has nothing of its own to lose.
  function isEmptyDoc(text) {
    var d = parseJson(text);
    if (!d || typeof d !== 'object' || !Array.isArray(d.accounts)) return true;
    return d.accounts.length === 0 &&
      !(d.trash && d.trash.length) && !(d.archive && d.archive.length) && !(d.log && d.log.length);
  }

  function randomString(len) {
    var bytes = new Uint8Array(len), out = '';
    if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(bytes);
    else for (var i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < len; j++) out += ('0' + bytes[j].toString(16)).slice(-2);
    return out;
  }

  function base64url(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    var b64 = (typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64'));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function pkcePair() {
    var verifier = base64url(new TextEncoder().encode(randomString(32))).slice(0, 64);
    var digest = await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    return { verifier: verifier, challenge: base64url(new Uint8Array(digest)) };
  }

  /* ------------------------------------------------------------- Graph drive */

  function Drive(opts) {
    opts = opts || {};
    if (typeof opts.request !== 'function') throw SyncError('config', 'Drive needs a request function');
    this.request = opts.request;
    this.base = opts.base || GRAPH;
    this.folder = opts.folder || '/me/drive/special/approot';
  }

  Drive.prototype.itemUrl = function (name, content) {
    return this.base + this.folder + ':/' + encodeURIComponent(name) + (content ? ':/content' : '');
  };

  Drive.prototype._do = async function (method, url, opts) {
    var res;
    try { res = await this.request(method, url, opts || {}); }
    catch (e) { if (e && e.isSyncError) throw e; throw SyncError('network', (e && e.message) || 'network error', e); }
    if (!res || typeof res.status !== 'number') throw SyncError('network', 'no response');
    if (res.status === 0 || res.status === 408 || res.status === 429 || res.status >= 500) {
      throw SyncError(res.status === 401 ? 'auth' : 'network', 'HTTP ' + res.status, res);
    }
    return res;
  };

  // metadata of the file, or null when it is not there yet
  Drive.prototype.meta = async function (name) {
    var r = await this._do('GET', this.itemUrl(name));
    if (r.status === 404) return null;
    if (r.status >= 400) throw SyncError(r.status === 401 ? 'auth' : 'graph', 'meta HTTP ' + r.status, r);
    var j = parseJson(r.text);
    if (!j) throw SyncError('graph', 'meta: not json', r);
    return j;
  };

  Drive.prototype.read = async function (name) {
    var r = await this._do('GET', this.itemUrl(name, true));
    if (r.status === 404) return null;
    if (r.status >= 400) throw SyncError(r.status === 401 ? 'auth' : 'graph', 'read HTTP ' + r.status, r);
    return { text: r.text, eTag: headerOf(r, 'etag') };
  };

  // o: { ifMatch, ifNoneMatch }
  Drive.prototype.write = async function (name, text, o) {
    o = o || {};
    var headers = { 'Content-Type': 'application/json' };
    if (o.ifMatch) headers['If-Match'] = o.ifMatch;
    if (o.ifNoneMatch) headers['If-None-Match'] = o.ifNoneMatch;
    var r = await this._do('PUT', this.itemUrl(name, true), { body: text, headers: headers });
    if (r.status >= 400 && r.status !== 412 && r.status !== 409 && r.status !== 404) {
      throw SyncError(r.status === 401 ? 'auth' : 'graph', 'write HTTP ' + r.status, r);
    }
    var item = parseJson(r.text);
    return { status: r.status, item: item };
  };

  /* --------------------------------------------------------- Google Drive */

  // Drive REST v3, the same three calls the engine uses (meta / read / write).
  // The file lives in one folder the app creates in My Drive; with the drive.file
  // scope the app can only ever see files it made itself.
  function GoogleDrive(opts) {
    opts = opts || {};
    if (typeof opts.request !== 'function') throw SyncError('config', 'GoogleDrive needs a request function');
    this.request = opts.request;
    this.base = opts.base || 'https://www.googleapis.com/drive/v3';
    this.upload = opts.upload || 'https://www.googleapis.com/upload/drive/v3';
    this.folderName = opts.folderName || 'حسابات الصيدلية';
    this._folderId = opts.folderId || null;this._folderFixed=!!opts.folderId;
    this._cache = {};                       // name -> file id (a hint only, never trusted for writes)
  }

  GoogleDrive.prototype._do = async function (method, url, opts) {
    var res;
    try { res = await this.request(method, url, opts || {}); }
    catch (e) { if (e && e.isSyncError) throw e; throw SyncError('network', (e && e.message) || 'network error', e); }
    if (!res || typeof res.status !== 'number') throw SyncError('network', 'no response');
    if (res.status === 0 || res.status === 408 || res.status === 429 || res.status >= 500) {
      throw SyncError(res.status === 401 ? 'auth' : 'network', 'HTTP ' + res.status, res);
    }
    return res;
  };

  GoogleDrive.prototype._q = function (q) {
    return this.base + '/files?spaces=drive&fields=' + encodeURIComponent('nextPageToken,incompleteSearch,files(id,name,version,createdTime,modifiedTime,mimeType)') +
      '&q=' + encodeURIComponent(q);
  };

  GoogleDrive.prototype._listExact = async function (q) {
    var rows=[], token='', pages=new Set(), seen=new Set();
    do {
      if(pages.has(token))throw SyncError('graph','Drive lookup returned the same page twice');pages.add(token);
      var r=await this._do('GET',this._q(q)+(token?'&pageToken='+encodeURIComponent(token):''));
      if(r.status!==200)throw SyncError(r.status===401?'auth':'graph','Drive lookup HTTP '+r.status+apiMessage(r),r);
      var obj=parseJson(r.text);
      if(!obj||!Array.isArray(obj.files)||obj.incompleteSearch===true||obj.nextPageToken!=null&&typeof obj.nextPageToken!=='string')throw SyncError('graph','Drive lookup incomplete; no files were created');
      obj.files.forEach(function(f){if(!f||typeof f.id!=='string'||!f.id)throw SyncError('graph','Drive lookup returned an invalid item');if(!seen.has(f.id)){rows.push(f);seen.add(f.id)}});
      token=obj.nextPageToken||'';
    }while(token);
    return rows;
  };

  GoogleDrive.prototype.folderId = async function () {
    // Recheck the uniquely matching folder on each operation; a cached folder can
    // diverge if another device performed a simultaneous first-time setup.
    /* The folder id is cached for five minutes: looking it up on every check doubled the
       requests for no gain. A stale id simply falls back to a fresh lookup on the next error. */
    if(this._folderId&&this._folderAt&&(Date.now()-this._folderAt)<300000)return this._folderId;
    if(this._folderPending)return this._folderPending;
    var self=this;
    this._folderPending=(async function(){
      var name=self.folderName.replace(/\\/g, '\\\\').replace(/'/g,"\\'");
      var q="name='"+name+"' and mimeType='application/vnd.google-apps.folder' and trashed=false";
      var files=await self._listExact(q);
      if(files.length>1)files.sort(function(a,b){return String(a.createdTime||'').localeCompare(String(b.createdTime||''))||a.id.localeCompare(b.id)});
      if(files.length){self._folderId=files[0].id;self._folderAt=Date.now();return self._folderId}
      var body=JSON.stringify({name:self.folderName,mimeType:'application/vnd.google-apps.folder'});
      var c=await self._do('POST',self.base+'/files?fields=id',{body:body,headers:{'Content-Type':'application/json'}}), cj=parseJson(c.text);
      if(c.status>=400||!cj||!cj.id)throw SyncError('graph','could not create the Drive folder'+apiMessage(c),c);
      // Do not write an independent ledger if another device initialized the same folder.
      files=await self._listExact(q);
      files.sort(function(a,b){return String(a.createdTime||'').localeCompare(String(b.createdTime||''))||a.id.localeCompare(b.id)});
      self._folderId=cj.id;self._folderAt=Date.now();return self._folderId;
    })();
    try{return await this._folderPending}finally{this._folderPending=null}
  };

  GoogleDrive.prototype._find = async function (name) {
    var fid=await this.folderId();
    var q="name='"+String(name).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"' and '"+fid+"' in parents and trashed=false";
    var files=await this._listExact(q);
    if(files.length>1)files.sort(function(a,b){return String(b.modifiedTime||'').localeCompare(String(a.modifiedTime||''))||a.id.localeCompare(b.id)});
    return files.length?files[0]:null;
  };

  // كل ملفات مجلد البرنامج: محرك المزامنة بالعمليات بيحتاج يشوف سجلات كل الأجهزة.
  GoogleDrive.prototype.children = async function () {
    var fid = await this.folderId();
    return await this._listExact("'" + fid + "' in parents and trashed=false");
  };

  GoogleDrive.prototype.meta = async function (name) {
    var f = await this._find(name);
    return f ? { id: f.id, eTag: f.version, name: f.name, modified: f.modifiedTime } : null;
  };

  GoogleDrive.prototype.read = async function (name) {
    var f = await this._find(name);
    if (!f) return null;
    var r = await this._do('GET', this.base + '/files/' + encodeURIComponent(f.id) + '?alt=media');
    if (r.status === 404) return null;
    if (r.status >= 400) throw SyncError(r.status === 401 ? 'auth' : 'graph', 'read HTTP ' + r.status, r);
    return { text: r.text, eTag: f.version };
  };

  // Multipart create: metadata + content in one request.
  GoogleDrive.prototype._create = async function (name, text, appProperties) {
    var fid = await this.folderId();
    var boundary = 'pharmacy' + randomString(12);
    var obj={name:name,parents:[fid],mimeType:'application/json'};if(appProperties)obj.appProperties=appProperties;var meta=JSON.stringify(obj);
    var body = '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta +
      '\r\n--' + boundary + '\r\nContent-Type: application/json\r\n\r\n' + text + '\r\n--' + boundary + '--\r\n';
    var r = await this._do('POST', this.upload + '/files?uploadType=multipart&fields=id,name,version', {
      body: body, headers: { 'Content-Type': 'multipart/related; boundary=' + boundary }
    });
    if (r.status >= 400) return { status: r.status, item: null, error: apiMessage(r) };
    var j = parseJson(r.text);
    return { status: r.status, item: j ? { eTag: j.version, id: j.id } : null };
  };

  GoogleDrive.prototype.readById = async function (id) {
    var r = await this._do('GET', this.base + '/files/' + encodeURIComponent(id) + '?alt=media');
    if (r.status >= 400) throw SyncError('verify','could not read the recovery copy (HTTP '+r.status+')',r);
    return r.text;
  };

  GoogleDrive.prototype.recoveryCopy = async function (name, text, device) {
    var backup = name.replace(/\.json$/i,'')+'-recovery-'+stamp(new Date())+'-'+device+'-'+randomString(12)+'.json';
    var r = await this._create(backup,text,{pharmacyBackup:'pending'}), id = r.item && r.item.id;
    if (r.status >= 400 || !id || await this.readById(id) !== text) {
      throw SyncError('verify','recovery copy not verified; the shared file was not changed');
    }
    return {name:backup,id:id};
  };

  // Only snapshots this version tagged as confirmed automatic backups are eligible.
  // Keep the primary ledger, older untagged files and unresolved recovery copies out of retention.
  GoogleDrive.prototype.confirmBackup = async function (id,text) {
    var opt={headers:{'Content-Type':'application/json'},body:JSON.stringify({appProperties:{pharmacyBackup:'auto-3.0.1'}})};
    var confirmed=await this._do('PATCH',this.base+'/files/'+encodeURIComponent(id)+'?fields=id',opt);
    if(confirmed.status>=400)throw SyncError('graph','could not confirm automatic backup');
    var fid=await this.folderId(), filter="'"+fid+"' in parents and trashed=false and appProperties has { key='pharmacyBackup' and value='auto-3.0.1' }";
    var url=this.base+'/files?spaces=drive&pageSize=100&orderBy=createdTime%20desc&fields='+encodeURIComponent('nextPageToken,files(id,createdTime,appProperties)')+'&q='+encodeURIComponent(filter);
    var seen=new Set(),pages=new Set(),all=[],token='';
    do {
      if(pages.has(token))throw SyncError('graph','backup listing repeated a page');pages.add(token);
      var response=await this._do('GET',url+(token?'&pageToken='+encodeURIComponent(token):''));
      if(response.status>=400)throw SyncError('graph','could not list confirmed backups');
      var obj=parseJson(response.text);if(!obj||!Array.isArray(obj.files))throw SyncError('graph','invalid backup list');
      obj.files.forEach(function(f){if(f&&f.id&&f.createdTime&&f.appProperties&&f.appProperties.pharmacyBackup==='auto-3.0.1'&&!seen.has(f.id)){seen.add(f.id);all.push(f)}});
      token=obj.nextPageToken||'';
    } while(token);
    all.sort(function(a,b){return b.createdTime.localeCompare(a.createdTime)||a.id.localeCompare(b.id)});
    var current=parseJson(text);
    if(!isPlain(current)||!Array.isArray(current.accounts))throw SyncError('apply','invalid recovery source');
    for(var n=10;n<all.length;n++){
      var oldId=all[n].id, before=parseJson(await this.readById(oldId));
      // A stale client may have confirmed a write before another landed. Preserve an older
      // snapshot with missing rows as an unresolved conflict, not an automatic backup.
      var unique=!isPlain(before)||!Array.isArray(before.accounts)||collectMissing(before,before,current,[],[],tombstones(current)).length>0;
      var old=await this._do('PATCH',this.base+'/files/'+encodeURIComponent(oldId)+'?fields=id,trashed',{
        headers:{'Content-Type':'application/json'},body:JSON.stringify(unique?{appProperties:{pharmacyBackup:'conflict'}}:{trashed:true})});
      if(old.status>=400&&old.status!==404)throw SyncError('graph','could not move old backup to trash');
    }
  };

  GoogleDrive.prototype.write = async function (name, text, o) {
    o = o || {};
    var f = await this._find(name);
    if (o.ifNoneMatch) {                       // "only if it is not there yet"
      if (f) return { status: 412, item: null };
      return await this._create(name, text);
    }
    if (!f) return { status: 404, item: null };
    // Drive v3 files carry no ETag, so If-Match is not available here. `version` is the
    // revision counter; _find() above just read it, so a mismatch means the file moved
    // since the caller last saw it and the engine must keep both copies.
    if (o.ifMatch != null && String(f.version) !== String(o.ifMatch)) return { status: 412, item: null };
    var headers = { 'Content-Type': 'application/json' };
    var r = await this._do('PATCH', this.upload + '/files/' + encodeURIComponent(f.id) + '?uploadType=media&fields=id,name,version', {
      body: text, headers: headers
    });
    if (r.status >= 400) return { status: r.status, item: null, error: apiMessage(r) };
    var j = parseJson(r.text);
    return { status: r.status, item: j ? { eTag: j.version, id: j.id } : null };
  };

  /* ------------------------------------------------------------ sync engine */

  function Engine(cfg) {
    cfg = cfg || {};
    this.drive = cfg.drive;
    this.name = cfg.name || DATA_NAME;
    this.deviceId = String(cfg.deviceId || 'dev').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 16) || 'dev';
    this.getText = cfg.getText;
    this.applyText = cfg.applyText || null;
    this.canApply = cfg.canApply || function () { return true; };
    this.confirmFirst = cfg.confirmFirst || null;
    this.getState = cfg.getState || function () { return null; };
    this.setState = cfg.setState || function () {};
    this.onStatus = cfg.onStatus || function () {};
    this.now = cfg.now || function () { return Date.now(); };
    this.retry = cfg.retry || [3000, 10000, 30000, 60000, 120000, 300000];
    this.pollMs = cfg.pollMs || 60000;
    this.pushFollowMs = cfg.pushFollowMs || 300;   // a quick look right after a push
    this._paused = false;                          // true while the app is hidden
    this.touchDelay = cfg.touchDelay || 1200;

    this.enabled = false;
    this._busy = false;
    this._queued = false;
    this._fails = 0;
    this._timer = null;
    this._touchTimer = null;
    this._status = {
      phase: 'off', lastAt: null, lastResult: 'none', pending: false,
      conflict: cfg.lastConflict || null, error: null, device: this.deviceId
    };
  }

  Engine.prototype.status = function () { return this._status; };

  Engine.prototype._emit = function (patch) {
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) this._status[k] = patch[k];
    try { this.onStatus(this._status); } catch (e) { /* a broken listener must not stop sync */ }
  };

  Engine.prototype._clearTimers = function () {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
    if (this._touchTimer) { clearTimeout(this._touchTimer); this._touchTimer = null; }
  };

  /* While the app is hidden there is nothing to look at: stop the timer so a phone in a
     pocket is not polling, and look again immediately when it comes back. */
  Engine.prototype.pause = function () {
    this._paused = true;
    this._clearTimers();
  };

  Engine.prototype.resume = function () {
    this._paused = false;
    if (this.enabled && !this._blocked) this.runNow();
  };

  Engine.prototype._schedule = function (ms) {
    var self = this;
    if (this._timer) clearTimeout(this._timer);
    if (this._paused) { this._timer = null; return; }
    this._timer = setTimeout(function () { self._timer = null; self.runNow(); }, Math.max(1000, ms+Math.random()*1500));
  };

  Engine.prototype.setEnabled = function (on) {
    this.enabled = !!on;
    this._blocked=false;
    if (this.enabled) {
      this._emit({ phase: 'idle', error: null });
      this.runNow();
    } else {
      this._clearTimers();
      this._emit({ phase: 'off', pending: false, error: null });
    }
  };

  // a local change happened: push it shortly, and keep it marked until it lands
  Engine.prototype.touch = function () {
    if (!this.enabled||this._blocked||this._paused) return;
    var self = this;
    this._emit({ pending: true });
    if (this._touchTimer) clearTimeout(this._touchTimer);
    this._touchTimer = setTimeout(function () { self._touchTimer = null; self.runNow(); }, this.touchDelay);
  };

  Engine.prototype.runNow = function () {
    if (!this.enabled||this._blocked) return Promise.resolve({ result: 'off' });
    if (this._paused) return Promise.resolve({ result: 'paused' });
    return this._run();
  };

  Engine.prototype._run = async function () {
    if (!this.enabled) return { result: 'off' };
    if (this._busy) { this._queued = true; return { result: 'busy' }; }
    this._busy = true;
    if (this._touchTimer) { clearTimeout(this._touchTimer); this._touchTimer = null; }
    this._emit({ phase: 'syncing', error: null, busy: false });
    var out;
    try {
      out = await this._sync(0);
    } catch (e) {
      out = this._failed(e);
    } finally {
      this._busy = false;
    }
    if (out && (out.result === 'push' || out.result === 'pull' || out.result === 'conflict' || out.result === 'none')) {
      this._fails = 0;
      /* right after a push, look again at once: the other device may have written in between,
         and the device that just pushed must not be the one left behind. */
      this._schedule(out.result === 'push' ? this.pushFollowMs : this.pollMs);
    }
    if (this._queued) {
      this._queued = false;
      if (this.enabled) this.runNow();
    }
    return out;
  };

  Engine.prototype._failed = function (e) {
    var net = isNetwork(e);
    var code = (e && e.code) || 'error';
    this._fails++;
    this._emit({
      phase: net ? 'offline' : (code === 'auth' ? 'auth' : 'error'),
      busy: false,
      code: code,
      error: (e && e.message) || String(e),
      // pending means "this device holds work the file does not have yet"
      pending: this._dirtyLocal === true ? true : this._status.pending
    });
    if(code==='race'||code==='diverged'||code==='dup'){this._schedule(3000+Math.random()*5000);}
    /* A sign-in that expired is not retried on a timer: Google answers that with a login
       window, and a timer has no tap behind it. The app waits for «مزامنة الآن». */
    else if(code==='auth'){this._clearTimers();this._queued=false;}
    else this._schedule(this.retry[Math.min(this._fails - 1, this.retry.length - 1)]);
    return { result: net ? 'offline' : 'error', error: e, code: code };
  };

  Engine.prototype._sync = async function (depth) {
    if (depth > 3) throw SyncError('loop', 'sync gave up after 3 retries');
    var text = String(await this.getText() || '');
    var h = await sha256Hex(text);
    var st = this.getState() || {};
    this._dirtyLocal = !(st && st.hash === h);
    var meta = await this.drive.meta(this.name);
    if (!meta) return await this._create(text, h, depth);
    return await this._reconcile(text, h, st, meta, depth);
  };

  // Remember the document both sides now share: the next unite needs it to see who
  // changed what. A very large document skips it rather than risk the storage quota.
  Engine.prototype._shared = function (text) {
    return (typeof text === 'string' && text.length > 0 && text.length <= 300000) ? text : null;
  };

  Engine.prototype._saved = function (res, h, text) {
    var item = res && res.item;
    var et = item && (item.eTag || item.cTag) || null;
    var st = { etag: et, hash: h, at: this.now() };
    var shared = this._shared(text);
    if (shared) st.base = shared;
    if(this._recovery&&this._recovery.hash===h)st.recovery=this._recovery;
    this.setState(st);
  };

  // this device now runs on the copy that came from the other side
  Engine.prototype._pulled = async function (et, applied) {
    var st = { etag: et, hash: await sha256Hex(applied), at: this.now() };
    var shared = this._shared(applied);
    if (shared) st.base = shared;
    this.setState(st);
  };

  // A write that lands half-way is worse than a write that fails: the app would go on
  // believing the cloud copy is what it sent. Every write to the data file is read back and
  // compared; a mismatch is retried once, and then reported instead of being left as a
  // silent bad state.
  Engine.prototype._writeVerified = async function (text, opts) {
    if (this.drive.recoveryCopy) {
      var d = await sha256Hex(text), old = this._recovery || (this.getState()||{}).recovery;
      var safe=false;if(old&&old.hash===d){try{safe=await this.drive.readById(old.id)===text}catch(e){if(e.code!=='verify')throw e}}
      if(safe)this._recovery=old;else { this._recovery=await this.drive.recoveryCopy(this.name,text,this.deviceId);this._recovery.hash=d; }
      var st=Object.assign({},this.getState()||{}); st.recovery=this._recovery; this.setState(st);
    }
    var r = await this.drive.write(this.name, text, opts);
    if (r.status >= 400) return r;
    var back = await this.drive.read(this.name);
    if (back && back.text === text && (!back.eTag||!r.item||String(back.eTag)===String(r.item.eTag))) {
      if(this.drive.confirmBackup&&this._recovery){
        try { await this.drive.confirmBackup(this._recovery.id,text);this._emit({backupWarning:false}); }
        catch(e){this._emit({backupWarning:true});}
      }
      return r;
    }
    // Never retry a payload against a newer cloud version: it may be a different device's save.
    return { status: 412, item: null }; // another device wrote at the same moment: caller re-merges
  };

  // The union of the two copies, or null when uniting would mean guessing.
  Engine.prototype._unite = function (localText, remoteText, st) {
    var baseText = st && typeof st.base === 'string' ? st.base : null;
    if (!baseText) return null;                    // no shared history: keep the old rule
    var base = parseJson(baseText), a = parseJson(remoteText), b = parseJson(localText);
    if (!isPlain(base) || !isPlain(a) || !isPlain(b)) return null;
    if (!Array.isArray(a.del)) a.del = [];                 // a copy written before deletions were marked
    if (!Array.isArray(b.del)) b.del = [];
    if (!Array.isArray(base.del)) base.del = [];
        /* ---- قواعد الدمج لكل حقل، قبل ما الدمج يحاول ---- */
    delete a.sel; delete b.sel; delete base.sel;                 // الاختيار على الشاشة: لكل جهاز
    if (isPlain(a.users) && isPlain(b.users)) {
      ['rev', 'pwRev'].forEach(function (k) {                    // عدادات بتزيد بس
        var va = +a.users[k] || 0, vb = +b.users[k] || 0;
        if (va !== vb) { var vm = Math.max(va, vb); a.users[k] = vm; b.users[k] = vm; }
      });
      settleSetting(base.users, a.users, b.users, 'mname');
    }
    ['pname', 'logo', 'grace'].forEach(function (k) { settleSetting(base, a, b, k); });
    settleLog(base, a, b);                                       // سجل الحركات: اتحاد بالوقت
    applyPicks(base, a, b);                                       // قرار اتاخد بالضغط: بيتكتب في النسختين
    [base, a, b].forEach(settleYearIds);                          // إقفال السنة: هوية واحدة لكل سنة
    settleTrash(base, a, b);                                      // المحذوف المؤقت: صف واحد لكل صف، الأحدث
    settleGrowList(base, a, b, 'del', rawId, 500);                // علامات الحذف: اتحاد
var merged = uniteValue(base, a, b, tombstones(a), tombstones(b));
    if (merged === NO_MERGE) return null;
    return JSON.stringify(settleRestored(merged));
  };

  Engine.prototype._done = function (result, extra) {
    var patch = { lastResult: result, pending: false, error: null, busy: false };
    if (result !== 'conflict') patch.conflict = null;      // nothing is left for the user to settle
    if (result === 'none') patch.phase = this._status.phase === 'syncing' ? 'ok' : this._status.phase;
    else patch.phase = result === 'conflict' ? 'conflict' : 'ok';
    if (result !== 'none') patch.lastAt = this.now();
    if (extra && extra.conflict) patch.conflict = extra.conflict;
    this._emit(patch);
    return { result: result, conflict: (extra && extra.conflict) || null };
  };

  Engine.prototype._create = async function (text, h, depth) {
    this._emit({ busy: true });
    var r = await this._writeVerified(text, { ifNoneMatch: '*' });
    if (r.status === 412 || r.status === 409) {
      var meta = await this.drive.meta(this.name);
      if (meta) return await this._reconcile(text, h, this.getState() || {}, meta, (depth || 0) + 1);
      throw SyncError('graph', 'create raced and the file vanished');
    }
    if (r.status >= 400) throw SyncError('graph', 'create HTTP ' + r.status + (r.error || ''), r);
    this._saved(r, h, text);
    return this._done('push');
  };

  Engine.prototype._reconcile = async function (text, h, st, meta, depth) {
    var et = meta.eTag || meta.cTag || null;
    /* The routine look is silent: only a real transfer counts as work for the status chip. */
    if (!(st.etag && et && st.etag === et && st.hash === h)) this._emit({ busy: true });

    // 1) the remote file is the one we last synced
    if (st.etag && et && st.etag === et) {
      if (st.hash === h) return this._done('none');           // nothing changed anywhere
      var r = await this._writeVerified(text, { ifMatch: st.etag });
      if (r.status === 412) return await this._conflict(text, h, depth);   // someone wrote in between
      if (r.status >= 400) throw SyncError('graph', 'push HTTP ' + r.status + (r.error || ''), r);
      this._saved(r, h, text);
      return this._done('push');
    }

    // 2) the remote moved (or we have never synced this file)
    if (st.hash === h) return await this._adopt(text, et, depth, h);          // local is untouched: take the remote

    if (!st.etag) {
      // first sync with no shared history
      var remote0 = await this.drive.read(this.name);
      if (!remote0) return await this._sync((depth || 0) + 1);
      if (isEmptyDoc(text)) return await this._adopt(text, et, depth, h);      // fresh install: nothing of ours to lose
      // The other side already holds everything this device holds (a device that came back
      // without its sync history, for instance): take it instead of writing over it. There
      // is nothing of ours to keep, so this needs no copy and no question.
      var mine = parseJson(text), theirs = parseJson(remote0.text);
      if (mine !== null && theirs !== null && jsonSubset(mine, theirs)) {
        if (!await this._unchanged(text) || !this.canApply()) return this._postpone();
        var taken = await this._apply(remote0.text,text);
        if (taken === null) throw SyncError('apply', 'could not apply the Drive copy');
        await this._pulled(et, taken);
        return this._done('pull');
      }
      var choice = this.confirmFirst ? await this.confirmFirst(remote0.text, text) : 'local';
      if (choice === 'remote') {
        var copy = this.drive.recoveryCopy?(await this.drive.recoveryCopy(this.name,text,this.deviceId)).name:await this._saveCopy(text);                              // our own copy is kept, never dropped
        if (!await this._unchanged(text) || !this.canApply()) return this._postpone();
        var applied = await this._apply(remote0.text,text);
        if (applied === null) throw SyncError('apply', 'could not apply the Drive copy');
        await this._pulled(et, applied);
        return this._done('pull', { conflict: { name: copy, at: this.now(), kept: 'remote', unique:true } });
      }
      if (choice === null || choice === undefined) {this._clearTimers();this._queued=false;this._blocked=true;this._emit({phase:'choice',pending:false});return {result:'cancelled'};}
      if(this.drive.recoveryCopy){
        if(!await this._unchanged(text))return this._postpone();
        var previous=await this.drive.recoveryCopy(this.name,remote0.text,this.deviceId);
        var result=await this._writeVerified(text,{ifMatch:remote0.eTag||et});
        if(result.status===412||result.status===409)return await this._sync((depth||0)+1);
        if(result.status>=400)throw SyncError('graph','push HTTP '+result.status+apiMessage(result),result);
        this._saved(result,h,text);
        return this._done('conflict',{conflict:{name:previous.name,unique:!(isPlain(mine)&&isPlain(theirs)&&jsonSubset(theirs,mine)),kept:'local',at:this.now()}});
      }
      return await this._conflict(text, h, depth);
    }

    // 3) both sides changed since the last common version
    return await this._conflict(text, h, depth);
  };

  // What the two copies disagree about, or null when the merge failed for another reason.
  Engine.prototype._ask = function (baseDoc, localText, remoteText) {
    var local = parseJson(localText), remote = parseJson(remoteText);
    if (!isPlain(local) || !isPlain(remote)) return null;
    var marks = tombstones(remote), mine = tombstones(local), k;
    for (k in mine) if (hasOwn(mine, k)) marks[k] = Math.max(+marks[k] || 0, +mine[k] || 0);
    var missing = [];
    if (isPlain(baseDoc)) missing = collectMissing(baseDoc, remote, local, [], [], marks);
    var clash = clashes(local, remote);
    if (!missing.length && !clash.years.length && !clash.rows.length) return null;
    return { missing: missing.slice(0, 5), clash: clash };
  };

  Engine.prototype._unchanged = async function (text) {
    return String(await this.getText()||'')===text;
  };
  Engine.prototype._recoveryError = function (code,copy) {
    return SyncError(code,copy&&copy.name?copy.name:'',copy||null);
  };
  Engine.prototype._apply = async function (remoteText, expectedText) {
    if (!this.applyText) return null;
    var out = await this.applyText(remoteText,expectedText);
    return out === undefined ? null : out;
  };

  Engine.prototype._adopt = async function (text, et, depth, h) {
    if (!this.canApply()) return this._postpone();
    var remote = await this.drive.read(this.name);
    if (!remote) return await this._sync((depth || 0) + 1);              // deleted under us
    if (!await this._unchanged(text) || !this.canApply()) return this._postpone();
    // A successful write can be replaced by a concurrent Google upload *after* verification.
    // Never pull a version missing saved rows unless it explicitly records their deletion.
    if (this.drive.recoveryCopy) {
      var from=parseJson(text), to=parseJson(remote.text), marks=tombstones(to);
      if(!isPlain(from)||!isPlain(to)||!Array.isArray(to.accounts))throw SyncError('apply','invalid Drive copy');
      if(collectMissing(from,from,to,[],[],marks).length){
        var st=this.getState()||{}, saved=st.recovery;
        if(!saved || saved.hash !== st.hash){
          saved=await this.drive.recoveryCopy(this.name,text,this.deviceId); saved.hash=st.hash;
          this.setState(Object.assign({},st,{recovery:saved}));
        }
        return await this._conflict(text, h, depth);
      }
    }
    var applied = await this._apply(remote.text,text);
    if (applied === null) throw SyncError('apply', 'could not apply the Drive copy');
    await this._pulled(remote.eTag||et, applied);
    return this._done('pull');
  };

  Engine.prototype._postpone = function () {
    this._emit({ phase: 'idle', pending: this._status.pending });
    this._schedule(10000);
    return { result: 'postponed' };
  };

  // Save one copy of a document as a dated conflict file next to the data.
  Engine.prototype._saveCopy = async function (text) {
    var base = this.name.replace(/\.json$/i, '');
    var when = new Date(this.now());
    for (var n = 0; n < 6; n++) {
      var name = base + '-conflict-' + stamp(when) + '-' + this.deviceId + (n ? '-' + n : '') + '.json';
      var r = await this.drive.write(name, text, { ifNoneMatch: '*' });
      if (r.status === 409 || r.status === 412) continue;               // that name is taken: next suffix
      if (r.status >= 400) throw SyncError('graph', 'conflict copy HTTP ' + r.status, r);
      return name;
    }
    throw SyncError('conflict', 'could not save the conflict copy');
  };

  // Both sides wrote. Keep the other device's copy as a file, then make this
  // device's copy the live file. Nothing is thrown away.
  Engine.prototype._conflict = async function (text, h, depth) {
    var copy = null;
    // the copy both sides last agreed on, read before this write replaces it
    var baseDoc = parseJson((this.getState() || {}).base || 'null');
    for (var attempt = 0; attempt < 3; attempt++) {
      var meta = await this.drive.meta(this.name);
      if (!meta) return await this._sync((depth || 0) + 1);            // deleted under us
      var remote = await this.drive.read(this.name);
      if (!remote) return await this._sync((depth || 0) + 1);
      if(!await this._unchanged(text)) return this._postpone();
      if(this.drive.recoveryCopy && remote.eTag && String(remote.eTag)!==String(meta.eTag||meta.cTag))continue;
      // Only additions on both sides: unite them instead of letting one copy win. No
      // conflict file, and neither device loses what it did.
      var united = this._unite(text, remote.text, this.getState() || {});
      if (united !== null) {
        if (!this.canApply()) return this._postpone();
        var hu = await sha256Hex(united);
        var ru = await this._writeVerified(united, { ifMatch: meta.eTag || meta.cTag });
        if (ru.status === 412 || ru.status === 409) continue;
        if (ru.status >= 400) throw SyncError('graph', 'united push HTTP ' + ru.status, ru);
        if (!await this._unchanged(text) || !this.canApply()) return this._postpone();
        var appliedU = await this._apply(united,text);
        if (appliedU === null) throw SyncError('apply', 'could not apply the united copy');
        this._saved(ru, await sha256Hex(appliedU), appliedU);
        return this._done('pull');
      }
      if(this.drive.recoveryCopy){
        // A copy that adds no new content is not a conflict. Check the subset before
        // considering a write; a newer cloud superset can be adopted safely even with no base.
        var localDoc=parseJson(text), remoteDoc=parseJson(remote.text);
        if(isPlain(localDoc)&&isPlain(remoteDoc)&&Array.isArray(localDoc.accounts)&&Array.isArray(remoteDoc.accounts)&&jsonSubset(localDoc,remoteDoc)){
          if(!this.canApply())return this._postpone();
          var adopted=await this._apply(remote.text,text);
          if(adopted===null)throw SyncError('apply','could not adopt the Drive copy');
          await this._pulled(remote.eTag||meta.eTag||meta.cTag,adopted);
          return this._done('pull');
        }
        var st=this.getState()||{}, saved=st.recovery;
        if(!saved || saved.hash!==h){saved=await this.drive.recoveryCopy(this.name,text,this.deviceId);saved.hash=h;this.setState(Object.assign({},st,{recovery:saved}));}
        /* Nothing is written and nothing is dropped. When the disagreement can be named,
           the app is told exactly what it is and the person decides; both versions stay,
           this one on the device and the other in the recovery file. */
        var ask = this._ask(baseDoc, text, remote.text);
        if (ask) return this._done('conflict', { conflict: Object.assign({ name: saved.name, at: this.now(), kept: 'local', unique: true }, ask) });
        /* Nothing is written and nothing is dropped, and the sync keeps running: the field
           that stopped the merge is named, the other copy is kept in a file, and the person
           decides from the panel. Stopping the sync here is what left the phone with no way
           out, so only a disagreement we cannot even name stops it. */
        var fields = diffFields(baseDoc, parseJson(remote.text), parseJson(text));
        if (fields.length) return this._done('conflict', { conflict: { name: saved.name, at: this.now(), kept: 'local', unique: true, missing: [], clash: { years: [], rows: [], fields: fields } } });
        throw this._recoveryError('diverged',saved);
      }
      copy = await this._saveCopy(remote.text);
      var r = await this._writeVerified(text, { ifMatch: meta.eTag || meta.cTag });
      if (r.status === 412 || r.status === 409) continue;              // written again: that version is saved next round
      if (r.status >= 400) throw SyncError('graph', 'conflict push HTTP ' + r.status, r);
      this._saved(r, h, text);
      // The copy is kept either way; `unique` says whether it still holds something the live
      // file does not, which is the only case the user has to act on.
      var unique = true, missing = [], clash = { years: [], rows: [] };
      try {
        var savedDoc = parseJson(remote.text), liveDoc = parseJson(text);
        if (savedDoc !== null && liveDoc !== null) { unique = !jsonSubset(savedDoc, liveDoc); clash = clashes(liveDoc, savedDoc); }
        if (isPlain(baseDoc) && isPlain(savedDoc) && isPlain(liveDoc)) {
          var marks = tombstones(savedDoc), marksB = tombstones(liveDoc);
          for (var mk in marksB) if (Object.prototype.hasOwnProperty.call(marksB, mk)) marks[mk] = 1;
          collectMissing(baseDoc, savedDoc, liveDoc, [], missing, marks);
        }
      } catch (e) { /* unreadable: keep the notice */ }
      return this._done('conflict', { conflict: { name: copy, at: this.now(), kept: 'local', unique: unique, missing: missing.slice(0, 5), clash: clash } });
    }
    throw SyncError('conflict', 'the file kept changing; the other copy is saved, this one will retry');
  };

  /* ------------------------------------------- identity (web) — Microsoft or Google */

  // Public clients only: authorization code + PKCE, no secret anywhere.
  // Microsoft: Files.ReadWrite.AppFolder (the app folder in OneDrive).
  // Google:    drive.file (only the files this app created).
  var PROVIDERS = {
    microsoft: {
      authorize: function (tenant) { return 'https://login.microsoftonline.com/' + (tenant || 'common') + '/oauth2/v2.0/authorize'; },
      token: function (tenant) { return 'https://login.microsoftonline.com/' + (tenant || 'common') + '/oauth2/v2.0/token'; },
      extra: { prompt: 'select_account' },
      me: 'https://graph.microsoft.com/v1.0/me?$select=displayName,userPrincipalName,mail',
      account: function (j) { return { name: j.displayName || '', email: j.mail || j.userPrincipalName || '' }; }
    },
    google: {
      authorize: function () { return 'https://accounts.google.com/o/oauth2/v2/auth'; },
      token: function () { return 'https://oauth2.googleapis.com/token'; },
      // access_type=offline + prompt=consent is what makes Google hand out a refresh token
      extra: { access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true' },
      me: 'https://www.googleapis.com/oauth2/v3/userinfo',
      account: function (j) { return { name: j.name || '', email: j.email || '' }; }
    }
  };

  function Auth(cfg, store) {
    this.cfg = cfg || {};
    this.store = store;
    this.p = PROVIDERS[this.cfg.provider || 'microsoft'];
    this.key = 'pharmacy-sync-tokens';
    this.pkceKey = 'pharmacy-sync-pkce';
  }

  Auth.prototype.redirectUri = function () {
    if (this.cfg.redirectUri) return this.cfg.redirectUri;
    var l = root.location;
    return l ? (l.origin + l.pathname) : '';
  };

  Auth.prototype.tokens = function () {
    var t = parseJson(this.store && this.store.get(this.key));
    return (t && typeof t === 'object') ? t : null;
  };

  Auth.prototype.account = function () {
    var t = this.tokens();
    return (t && t.account) || null;
  };

  Auth.prototype.connected = function () {
    var t = this.tokens();
    return !!(t && (t.refresh_token || (t.expires_at && t.expires_at > Date.now())));
  };

  Auth.prototype.disconnect = function () {
    this.store.del(this.key);
    this.store.del(this.pkceKey);
  };

  Auth.prototype.begin = async function () {
    var pk = await pkcePair();
    var state = randomString(16);
    this.store.set(this.pkceKey, JSON.stringify({ verifier: pk.verifier, state: state, at: Date.now() }));
    var parts = [
      'client_id=' + encodeURIComponent(this.cfg.clientId),
      'response_type=code',
      'redirect_uri=' + encodeURIComponent(this.redirectUri()),
      'response_mode=query',
      'scope=' + encodeURIComponent(this.cfg.scopes || ''),
      'state=' + encodeURIComponent(state),
      'code_challenge=' + encodeURIComponent(pk.challenge),
      'code_challenge_method=S256'
    ];
    var extra = this.p.extra || {};
    for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(extra[k]));
    root.location.assign(this.p.authorize(this.cfg.tenant) + '?' + parts.join('&'));
  };

  Auth.prototype._post = async function (body) {
    var r;
    try {
      r = await root.fetch(this.p.token(this.cfg.tenant), {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body
      });
    } catch (e) { throw SyncError('network', (e && e.message) || 'token request failed'); }
    var j = parseJson(await r.text());
    if (!r.ok || !j || !j.access_token) {
      var msg = (j && (j.error_description || j.error)) || ('token HTTP ' + r.status);
      throw SyncError('auth', String(msg).split('\r\n')[0]);
    }
    return j;
  };

  Auth.prototype._save = function (j, previous) {
    var t = {
      access_token: j.access_token,
      refresh_token: j.refresh_token || (previous && previous.refresh_token) || null,
      expires_at: Date.now() + ((j.expires_in || 3600) - 120) * 1000,
      scope: j.scope || (previous && previous.scope) || null,
      account: (previous && previous.account) || null
    };
    this.store.set(this.key, JSON.stringify(t));
    return t;
  };

  // Called on every load: finishes the sign-in if the page came back with ?code=
  Auth.prototype.complete = async function (href) {
    var url;
    try { url = new URL(href || root.location.href); } catch (e) { return null; }
    var code = url.searchParams.get('code');
    var err = url.searchParams.get('error');
    if (!code && !err) return null;
    var saved = parseJson(this.store.get(this.pkceKey));
    var state = url.searchParams.get('state');
    var clean = function () {
      try { history.replaceState(null, '', url.pathname + (url.hash || '')); } catch (e) { /* ignore */ }
    };
    if (err) { clean(); throw SyncError('auth', url.searchParams.get('error_description') || err); }
    if (!saved || !state || saved.state !== state) {
      clean();
      throw SyncError('auth', 'sign-in state mismatch, please try again');
    }
    var j = await this._post([
      'client_id=' + encodeURIComponent(this.cfg.clientId),
      'grant_type=authorization_code',
      'code=' + encodeURIComponent(code),
      'redirect_uri=' + encodeURIComponent(this.redirectUri()),
      'code_verifier=' + encodeURIComponent(saved.verifier)
    ].join('&'));
    var t = this._save(j, null);
    this.store.del(this.pkceKey);
    clean();
    t.account = await this._me(t.access_token);
    this.store.set(this.key, JSON.stringify(t));
    return t.account;
  };

  Auth.prototype._me = async function (token) {
    try {
      var r = await root.fetch(this.p.me, { headers: { Authorization: 'Bearer ' + token } });
      var j = parseJson(await r.text());
      if (j) return this.p.account(j);
    } catch (e) { /* the account label is a nicety, not a requirement */ }
    return null;
  };

  Auth.prototype.token = async function (force) {
    var t = this.tokens();
    if (!t) throw SyncError('auth', 'not signed in');
    if (!force && t.expires_at && t.expires_at > Date.now()) return t.access_token;
    if (!t.refresh_token) throw SyncError('auth', 'the sign-in expired, please connect again');
    var j = await this._post([
      'client_id=' + encodeURIComponent(this.cfg.clientId),
      'grant_type=refresh_token',
      'refresh_token=' + encodeURIComponent(t.refresh_token)
    ].join('&'));
    return this._save(j, t).access_token;
  };

  /* ------------------------------------------- Google Identity Services (browser only) */

  // The only secret-free way to get a Google token in a page. Google hands out a one-hour
  // access token and renews it silently while the page is open; there is no refresh token,
  // so the phone syncs while the app is open. The PC build does not use this: it keeps a
  // refresh token in the main process (see main.js).
  function GisAuth(cfg, store) {
    this.cfg = cfg || {};
    this.store = store;
    this.key = 'pharmacy-sync-tokens';
    this.script = 'https://accounts.google.com/gsi/client';
  }

  GisAuth.prototype._load = function () {
    var self = this;
    return new Promise(function (resolve, reject) {
      if (root.google && root.google.accounts && root.google.accounts.oauth2) return resolve();
      if (!root.document) return reject(SyncError('auth', 'no browser'));
      var existing = root.document.querySelector('script[data-gis]');
      if (existing) { existing.addEventListener('load', function () { resolve(); }); return; }
      var s = root.document.createElement('script');
      s.src = self.script; s.async = true; s.setAttribute('data-gis', '1');
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(SyncError('auth', 'could not load Google sign-in')); };
      root.document.head.appendChild(s);
    });
  };

  GisAuth.prototype._request = async function (prompt) {
    await this._load();
    var self = this;
    return new Promise(function (resolve, reject) {
      var hint = null;
      try { var t0 = self._read(); hint = (t0 && t0.account && t0.account.email) || null; } catch (e) { hint = null; }
      var client = root.google.accounts.oauth2.initTokenClient({
        client_id: self.cfg.clientId,
        hint: hint || undefined,
        scope: self.cfg.scopes,
        callback: function (r) {
          if (r && r.access_token) resolve(r);
          else reject(SyncError('auth', (r && (r.error_description || r.error)) || 'sign-in was cancelled'));
        },
        error_callback: function (e) {
          reject(SyncError('auth', (e && (e.message || e.type)) || 'sign-in was cancelled'));
        }
      });
      try { client.requestAccessToken({ prompt: prompt || '' }); }
      catch (e) { reject(e); }
    });
  };

  GisAuth.prototype._read = function () {
    var t = parseJson(this.store && this.store.get(this.key));
    return (t && typeof t === 'object') ? t : null;
  };

  GisAuth.prototype._save = async function (r, previous) {
    var t = {
      access_token: r.access_token,
      expires_at: Date.now() + ((r.expires_in || 3600) - 120) * 1000,
      account: (previous && previous.account) || null,
      gis: true
    };
    if (!t.account) t.account = await this._me(t.access_token);
    this.store.set(this.key, JSON.stringify(t));
    return t;
  };

  GisAuth.prototype._me = async function (token) {
    try {
      var r = await root.fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + token } });
      var j = parseJson(await r.text());
      if (j) return { name: j.name || '', email: j.email || '' };
    } catch (e) { /* label only */ }
    return null;
  };

  GisAuth.prototype.connected = function () { return !!this._read(); };
  GisAuth.prototype.account = function () { var t = this._read(); return (t && t.account) || null; };
  GisAuth.prototype.complete = async function () { return null; };   // no redirect to finish

  GisAuth.prototype.begin = async function () {
    /* prompt '' = Google بيسأل بس لما يكون لازم. 'consent' كان بيعرض شاشة الموافقة كل مرة،
       وده اللي كان بيخلي الموبايل يطلب حساب Google من جديد على طول. */
    var r = await this._request('');
    var t = await this._save(r, null);
    return t.account;
  };

  GisAuth.prototype.token = async function (force) {
    var t = this._read();
    if (!force && t && t.expires_at && t.expires_at > Date.now()) return t.access_token;
    /* Never from a timer or a page load: when Google needs a person, it opens a login
       window, and that is only fair as an answer to a tap the person made. */
    if (!this._gesture) throw SyncError('auth', 'محتاج تدوس «مزامنة الآن» عشان تجدد الدخول');
    var r = await this._request('');                       // silent when his Google session is live
    return (await this._save(r, t)).access_token;
  };

  /* تجديد صامت: بيرجّع توكن جديد لو Google مش محتاج يسأل، وغير كده null بدل ما يرمي */
  GisAuth.prototype.silent = async function () {
    var t = this._read();
    if (t && t.expires_at && t.expires_at > Date.now()) return t.access_token;
    if (!this._gesture) return null;                       // no tap behind it: do not ask Google
    try { var r = await this._request(''); return (await this._save(r, t)).access_token; }
    catch (e) { return null; }
  };

  GisAuth.prototype.disconnect = function () {
    var t = this._read();
    try {
      if (t && t.access_token && root.google && root.google.accounts && root.google.accounts.oauth2) {
        root.google.accounts.oauth2.revoke(t.access_token, function () {});
      }
    } catch (e) { /* best effort */ }
    this.store.del(this.key);
  };

  /* ------------------------------------------------------------- transports */

  // browser / PWA: fetch straight to Graph with a bearer token
  function browserRequest(auth) {
    return async function (method, url, opts) {
      opts = opts || {};
      var token = await auth.token();
      var headers = { Authorization: 'Bearer ' + token };
      if (opts.headers) for (var k in opts.headers) if (Object.prototype.hasOwnProperty.call(opts.headers, k)) headers[k] = opts.headers[k];
      var res;
      try {
        res = await root.fetch(url, { method: method, headers: headers, body: opts.body });
      } catch (e) { throw SyncError('network', (e && e.message) || 'network error'); }
      if (res.status === 401) {                       // token died early: refresh once, then retry
        token = await auth.token(true);
        headers.Authorization = 'Bearer ' + token;
        try {
          res = await root.fetch(url, { method: method, headers: headers, body: opts.body });
        } catch (e) { throw SyncError('network', (e && e.message) || 'network error'); }
      }
      var text = await res.text();
      var out = {};
      try { res.headers.forEach(function (v, k) { out[k] = v; }); } catch (e) { /* no header iteration */ }
      return { status: res.status, headers: out, text: text };
    };
  }

  // Electron: the main process holds the tokens and makes the call
  function bridgeRequest(bridge) {
    return async function (method, url, opts) {
      opts = opts || {};
      var r;
      try {
        r = await bridge.graph({ method: method, url: url, body: opts.body == null ? null : opts.body, headers: opts.headers || {} });
      } catch (e) { throw SyncError('network', (e && e.message) || 'network error'); }
      if (!r || typeof r.status !== 'number') {
        if (r && r.error === 'network') throw SyncError('network', 'network error');
        throw SyncError('network', (r && r.error) || 'no response');
      }
      return { status: r.status, headers: r.headers || {}, text: r.text || '' };
    };
  }

  return {
    DATA_NAME: DATA_NAME,
    Engine: Engine,
    Drive: Drive,
    GoogleDrive: GoogleDrive,
    Auth: Auth,
    GisAuth: GisAuth,
    PROVIDERS: PROVIDERS,
    browserRequest: browserRequest,
    bridgeRequest: bridgeRequest,
    sha256Hex: sha256Hex,
    stamp: stamp,
    conflictName: conflictName,
    unite: uniteValue,                      // exported so a test can drive the merge rules directly
    // دمج نسختين كاملتين بنفس قواعد المزامنة القديمة — بيستخدمه محرك العمليات مع الأجهزة القديمة
    mergeDoc: function (base, a, b) { try { return uniteValue(base, a, b, tombstones(a), tombstones(b)); } catch (e) { return null; } },
    collectMissing: collectMissing,
    NO_MERGE: NO_MERGE,
    isEmptyDoc: isEmptyDoc,
    SyncError: SyncError
  };
});

