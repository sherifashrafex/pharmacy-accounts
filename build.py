#!/usr/bin/env python3
"""يبني index.html من src/ — التقسيم بيرجع نفس الملف بالحرف.

الاستخدام:
  python3 build.py            # يبني ويكتب 1-index.html و index.html
  python3 build.py --check    # يبني في الذاكرة ويقارن بالبصمة المحفوظة في build.json
"""
import hashlib
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT
MODULES = ['styles.css', 'theme-boot.js', 'build-version.js',
           'sync-engine.js', 'sync-ops.js', 'sync-config.js', 'app-core.js']
# اسم العلامة في shell.html لكل ملف
TOKENS = {'styles.css': 'STYLES'}


def build_text():
    shell = (SRC / 'shell.html').read_text(encoding='utf-8')
    for name in MODULES:
        token = '@@' + TOKENS.get(name, name) + '@@'
        if shell.count(token) != 1:
            raise SystemExit('الملف shell.html لازم يحتوي %s مرة واحدة بس' % token)
        shell = shell.replace(token, (SRC / name).read_text(encoding='utf-8'))
    if '@@' in shell:
        raise SystemExit('فيه علامة تضمين ما اتستبدلتش')
    return shell


def main():
    text = build_text()
    digest = hashlib.sha256(text.encode('utf-8')).hexdigest()
    meta = json.loads((ROOT / 'build.json').read_text(encoding='utf-8'))
    base = meta.get('baseline_sha256')
    if '--check' in sys.argv:
        ok = digest == base
        print(('مطابق' if ok else 'مختلف') + ' — ' + digest)
        return 0 if ok else 1
    for name in ('1-index.html', 'index.html'):
        (ROOT / name).write_text(text, encoding='utf-8')
    print('اتبنى: %s بايت — sha256 %s' % (len(text.encode('utf-8')), digest))
    if base and digest != base:
        print('تنبيه: البناء مختلف عن البصمة المحفوظة (%s)' % base)
    return 0


if __name__ == '__main__':
    sys.exit(main())
