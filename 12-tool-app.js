'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var secretKey = null;
  var last = '';

  function b32(buf) {
    var bits = 0, val = 0, out = '';
    for (var i = 0; i < buf.length; i++) {
      val = (val << 8) | buf[i]; bits += 8;
      while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) out += B32[(val << (5 - bits)) & 31];
    return out;
  }
  function groups(s, n) {
    var m = s.match(new RegExp('.{1,' + n + '}', 'g'));
    return m ? m.join('-') : s;
  }
  function lat(s) {
    return String(s || '')
      .replace(/[\u0660-\u0669]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 1632 + 48); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 1776 + 48); });
  }
  function digitsOnly(s) { return lat(s).replace(/[^0-9]/g, ''); }
  function normalize(v) {
    var d = digitsOnly(v);
    if (!d) return '';
    if (d.indexOf('0020') === 0) d = d.slice(4);
    if (d.length === 12 && d.indexOf('20') === 0) d = '0' + d.slice(2);
    if (d.length === 10 && d.indexOf('1') === 0) d = '0' + d;
    return d;
  }
  function validPhone(v) { return /^01[0-9]{9}$/.test(normalize(v)); }
  function b64buf(s) {
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function msg(text) { return new TextEncoder().encode(text); }
  function setMsg(el, text, err) { el.textContent = text || ''; el.className = 'msg' + (err ? ' err' : ''); }

  var blob = null;
  function loadBlob() {
    if (blob) return Promise.resolve(blob);
    return fetch('key.json', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('no-blob');
      return r.json();
    }).then(function (j) { blob = j; return j; });
  }

  async function unlock(password) {
    var b = await loadBlob();
    var baseKey = await crypto.subtle.importKey('raw', msg(password), { name: 'PBKDF2' }, false, ['deriveKey']);
    var aes = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64buf(b.kdf.salt), iterations: b.kdf.iter, hash: 'SHA-256' },
      baseKey, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
    );
    var raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64buf(b.iv) }, aes, b64buf(b.ct));
    var sk = new Uint8Array(raw);
    if (sk.length !== 64) throw new Error('bad-key');
    var kp = nacl.sign.keyPair.fromSecretKey(sk);
    if (b64buf(b.pub).some(function (v, i) { return v !== kp.publicKey[i]; })) throw new Error('pub-mismatch');
    secretKey = sk;
    return true;
  }

  function makeCode(phone) {
    var p = normalize(phone);
    if (!validPhone(p) || !secretKey) return null;
    var sig = nacl.sign.detached(msg('PHARMA-LIC|v1|' + p), secretKey);
    return { phone: p, code: groups(b32(sig), 4) };
  }

  $('phone').addEventListener('input', function () {
    var v = digitsOnly($('phone').value);
    if (v !== $('phone').value) $('phone').value = v;
  });

  $('btnUnlock').addEventListener('click', function () {
    var pw = $('pw').value;
    if (!pw) { setMsg($('lockMsg'), 'اكتب كلمة السر.', true); return; }
    $('btnUnlock').disabled = true;
    setMsg($('lockMsg'), 'بيفتح…', false);
    unlock(pw).then(function () {
      $('pw').value = '';
      $('lockCard').classList.add('hidden');
      $('toolCard').classList.remove('hidden');
      setMsg($('lockMsg'), '', false);
      $('btnUnlock').disabled = false;
      $('phone').focus();
    }).catch(function () {
      $('btnUnlock').disabled = false;
      setMsg($('lockMsg'), 'كلمة السر غلط.', true);
    });
  });
  $('pw').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('btnUnlock').click(); });

  $('btnMake').addEventListener('click', function () {
    var r = makeCode($('phone').value);
    if (!r) {
      $('outCard').classList.add('hidden');
      last = '';
      setMsg($('toolMsg'), 'اكتب رقم موبايل صحيح (11 رقم يبدأ بـ 01).', true);
      return;
    }
    last = r.code;
    $('codeOut').textContent = r.code;
    $('outCard').classList.remove('hidden');
    setMsg($('copyMsg'), '', false);
    setMsg($('toolMsg'), 'الرقم: ' + r.phone, false);
  });
  $('phone').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('btnMake').click(); });

  $('btnCopy').addEventListener('click', function () {
    if (!last) return;
    var done = function () { setMsg($('copyMsg'), 'اتنسخ.', false); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(last).then(done, function () { setMsg($('copyMsg'), 'انسخه بإيدك من فوق.', true); });
    } else { setMsg($('copyMsg'), 'انسخه بإيدك من فوق.', true); }
  });
})();
