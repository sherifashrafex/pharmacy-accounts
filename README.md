<div dir="rtl" align="right">

# حسابات الصيدلية — الموقع

دي نسخة الويب من برنامج حسابات الصيدلية، بتفتح من المتصفح على أي جهاز.

[افتح حسابات الصيدلية في المتصفح](https://sherifashrafex.github.io/pharmacy-accounts/)

نسخ التحميل للكمبيوتر والموبايل موجودة لوحدها في [Pharmacy Accounts apps](https://github.com/sherifashrafex/Pharmacy-Accounts-apps/releases/latest).

</div>

## بناء الموقع من المصدر

الكود مقسوم لملفات في جذر المستودع:

| الملف | بيعمل إيه |
| --- | --- |
| `shell.html` | هيكل الصفحة (HTML) وعلامات التضمين |
| `styles.css` | كل التنسيقات |
| `theme-boot.js` | قراءة الثيم قبل الرسم |
| `build-version.js` | رقم البناء |
| `sync-engine.js` | محرك Google Drive (النقل والدمج القديم) |
| `sync-ops.js` | محرك المزامنة بالعمليات |
| `sync-config.js` | إعدادات المزامنة |
| `app-core.js` | قلب البرنامج (التخزين والشاشات والتقارير) |

البناء:

```
python3 build.py           # يكتب 1-index.html و index.html
python3 build.py --check   # يتأكد إن البناء مطابق للبصمة المحفوظة في build.json
```

الناتج لازم يطلع نفس الملف المنشور بالحرف؛ لو اختلف، `--check` بيرجع بخطأ.

