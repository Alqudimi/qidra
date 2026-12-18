<div dir="rtl">

# قِدرة — مطبخ اليمن المفتوح

**ماذا أطبخ بما عندي؟** منصة يمنية مفتوحة المصدر توثّق المطبخ اليمني وتجيب عن سؤاله اليومي الأول:
علّم المخزن بما في بيتك، والمحرك يجيب بالوصفات الممكنة وينقصك — حتى دون اتصال.

«قِدرة» هو إناء الطهي التراثي الذي يجتمع حوله البيت، وبذاك الاسم تُبنى هذه المنصة.

> **حالة المشروع:** v0.1.0 — الإصدار الأولي: 14 وصفة يمنية مرجعية، 39 مكوّنًا مصنفًا،
> محركا مطابقة وتحجيم نقيان، وصفات مجتمعية بمراجعة بشرية، PWA عربية كاملة تعمل دون اتصال.

---

## الفكرة

المطبخ اليمني يعيش في الذاكرة والبيوت لا في الكتب، والشبكة في اليمن متقطعة والمطبخ لا ينتظر.
قِدرة تحل هاتين المشكلتين معًا:

1. **مطابقة المخزن («ماذا أطبخ؟»)**: تعلّم المكونات المتوفرة في مطبخك، فيحسب المحرك تغطية
   كل وصفة، ويطابق عبر **بدائل موثقة** (سمن↔زيت، طماطم↔معجون طماطم، نعنع↔نعنع ناشف)
   بوزن أخف من المطابقة التامة، ويعطيك **قائمة تسوق موحدة** بما ينقصك.
2. **التحجيم الفوري**: من فرد إلى آخر بسياسة تقريب مفهومة — لا «0.83 ملعقة» بل
   «ثلاثة أرباع ملعقة»، ولا نصف بيضة أبدًا.
3. **دون اتصال كاملًا**: نفس المحرك النقي يعمل في الخادم **والمتصفح** حرفيًا من نفس الحزمة —
   فالحساب يجري في جهازك حين تغيب الشبكة.
4. **وصفات المجتمع بقفل بشر**: كل وصفة تُرسل تبقى «بانتظار المراجعة» ولا تنشر قبل قرار مشرف
   صريح — جودة الكتالوج خط أحمر.

## الميزات

- **كتالوج مرجعي مُدار بالشيفرة**: 14 وصفة يمنية (سلتة، فحسة، فتة، بقول، عصيد، شربة عدس،
  حنيذ، مندي، زربيان، سمك ملبس، بنت الصحن، صاباية، زلابية، شاي بالنعنع) و39 مكوّنًا في
  10 فئات، مع مناطق مطبخ فضفاضة (صنعاء والشمال، حضرموت والشرق، عدن والجنوب، تعز والوسط،
  شائعة في اليمن).
- **PWA عربية RTL** بخدمة عاملة Stale-While-Revalidate: الكتالوج يُحفظ ويعمل بلا شبكة،
  و«وضع الطهي» يعرض الخطوات خطوة بخطوة بأزرار كبيرة ليد معجونة.
- **API عام موثق** بعقود Zod مشتركة مصدر حقيقة واحد: قراءة مفتوحة، وكتابة محدودة المعدل.
- **بحث عربي مطبّع**: يوحّد الهمزات والتاء المربوطة ويقص التشكيل — «أرز» يجد «ارز».
- **حد معدل Token Bucket** لكل IP على نقاط الكتابة، ومسارات مشرف مقفلة تمامًا بلا `ADMIN_KEY`
  (آمن افتراضيًا).

## مبدأ الأمانة في المحتوى (مهم)

الوصفات المرجعية **نسخ أساسية تنتظر إثراء وتصويب المجتمع** — الوصفة المنزلية تختلف بيتًا عن بيت.
التوطين الإقليمي مكتوب بحذر: ما هو شائع اليمن موسوم «شائعة»، ولا تنتحل المنصة توطينًا غير موثق.
تعديل الوصفات أو المكونات يجري بمساهمة عادية تُراجع بشرًا (راجع [CONTRIBUTING.md](CONTRIBUTING.md)).

## البدء السريع

المتطلبات: **Node.js 22+** (مطوَّر ومراقب على 24).

```bash
git clone https://github.com/Alqudimi/qidra.git
cd qidra
npm ci                # تثبيت حتمي من package-lock.json

npm run build         # بناء الحزمة المشتركة ثم API ثم الواجهة
npm test              # اختبارات Vitest (مشتركة + API)
npm run lint          # ESLint بأنواع صارمة
npm run typecheck     # TypeScript صارم عبر كل الحزم
```

تشغيل التطوير:

```bash
npm run dev:api       # API على http://localhost:3005 (بذر بيانات تجريبية تلقائيًا)
npm run dev:web       # واجهة على http://localhost:5175 مع وكيل /v1 إلى الخادم
```

تجربة API سريعة: افتح [docs/api.http](docs/api.http) بعينات نداءات جاهزة.

## هيكل المستودع (Monorepo)

```
qidra/
├── apps/
│   ├── api/          # NestJS + Fastify + SQLite — معمارية نظيفة رباعية
│   │   └── src/{domain, application, infrastructure, presentation, catalog, bootstrap}
│   └── web/          # React + Vite + Tailwind — PWA عربية RTL تعمل دون اتصال
├── packages/
│   └── shared/       # عقود Zod + محركا المطبخ النقيان + التنسيق العربي (مصدر حقيقة واحد)
├── docs/api.http     # عينات نداءات جاهزة
└── .github/workflows/ci.yml   # CI: npm ci → بناء مشتركة → lint → typecheck → test → build
```

## واجهة الـ API العامة (ملخص)

| المسار | الوصف |
| --- | --- |
| `GET /v1/meta` | ملخص المنصة: أعداد الوصفات والمكونات والإرسالات |
| `GET /v1/ingredients?category=` | كتالوج المكونات مع تصفية بفئة |
| `GET /v1/recipes?category=&region=&difficulty=&source=&q=&limit=` | قائمة الوصفات (بمكوناتها كاملة لتشغيل المحرك محليًا) |
| `GET /v1/recipes/:slug` | تفصيل وصفة كامل |
| `GET /v1/recipes/:slug/scale?servings=8` | تحجيم الوصفة إلى عدد أفراد |
| `POST /v1/cook/what-can-i-make` | «ماذا أطبخ بما عندي؟» — اقتراحات + قائمة تسوق |
| `GET /v1/community/recipes` | الوصفات المجتمعية المعتمدة |
| `POST /v1/community/recipes` | إرسال وصفة مجتمعية (بانتظار مراجعة، محمي بحد معدل) |
| `GET /v1/admin/submissions?status=pending` | مسارات المشرف (تتطلب `x-admin-key`) |
| `POST /v1/admin/submissions/:id/review` | اعتماد/رفض مع ملاحظة — إعادة المراجعة ترفض 409 |

القراءة العامة مفتوحة بلا مفاتيح؛ الكتابة محدودة المعدل؛ مسارات المشرف مقفلة إن لم يُضبط
`ADMIN_KEY`. راجع [SECURITY.md](SECURITY.md) لنموذج الأمان الكامل.

## مثال سريع

```bash
curl -s http://localhost:3005/v1/cook/what-can-i-make \
  -H 'Content-Type: application/json' \
  -d '{"pantry":["flour","water","oil","salt"],"limit":5}'
```

الاستجابة تعطي «عصيد» بتغطية عبر بديل السمن، مع ما ينقصك من مكونات وقائمة تسوق موحدة.

## التطوير

```bash
npm run format        # Prettier على كل الملفات
npm run format:check  # فحص التنسيق في CI المحلي
```

المعمارية الكاملة (الطبقات الأربع، قرار `better-sqlite3` المتزامن، سياسات التقريب، استراتيجية
عدم الاتصال، حدود الحماية) موثقة في [ARCHITECTURE.md](ARCHITECTURE.md)، وقواعد المساهمة
وإضافة الوصفات في [CONTRIBUTING.md](CONTRIBUTING.md).

## خارطة الطريق (مقترحات مرحلة قادمة)

- استيراد/تصدير كتالوج JSON للمجتمع (نفس نمط الحزم القابلة للنشر).
- بديل مضاد حساسية كوسم مكون (لا بنية بدائل جديدة — فقط وسوم).
- تقارير «جربت هذه الوصفة» بمراجعة مشرف — نبض المطبخ.
- وحدات أوزان إقليمية (الرطل والقفة) كطبقة عرض فوق وحدات الكتالوج المرجعية.

## الرخصة

[MIT](LICENSE) — © Abdulaziz Mohammed Alqudimi. يُبنى هذا المشروع ليخدم اليمن أولًا،
وكل مطبخ مجتمعي يستحق أدوات توثيق أفضل.

---

<div dir="ltr">

# Qidra — The Open Yemeni Kitchen (English)

**"What can I cook with what I have?"** An open-source platform documenting Yemeni cuisine
and answering its most common daily question: mark the ingredients in your pantry, and the
engine replies with the recipes you can make — and what you are missing — fully offline.

## Highlights

- **Pantry matching engine**: coverage scoring per recipe with documented substitutions
  (ghee↔oil, tomato↔tomato paste, fresh↔dried mint) weighted lighter than exact matches,
  plus a unified shopping list.
- **Serving scaling engine**: human-friendly rounding policy (quarters, halves, integer
  pieces) — never "0.83 tsp", never half an egg.
- **One pure engine everywhere**: the exact same TypeScript module powers the API, the
  browser (offline-first) and the tests — single source of truth.
- **Community recipes with human review**: submissions stay `pending` until an explicit
  moderator decision; re-review conflicts return `409`.
- **Arabic-first PWA**: RTL UI, service worker with stale-while-revalidate, cook mode,
  Arabic-normalized search (hamza/taa-marbuta/diacritics folding).
- **Public documented API** with shared Zod contracts, token-bucket rate limiting, and
  fail-locked admin routes (`ADMIN_KEY` unset ⇒ admin routes fully locked).

## Quick start

Requires Node.js 22+.

```bash
git clone https://github.com/Alqudimi/qidra.git
cd qidra
npm ci && npm run build && npm test
npm run dev:api   # API on :3005
npm run dev:web   # PWA on :5175 (proxies /v1)
```

Try it:

```bash
curl -s http://localhost:3005/v1/cook/what-can-i-make \
  -H 'Content-Type: application/json' \
  -d '{"pantry":["flour","water","oil","salt"],"limit":5}'
```

## Content honesty

Reference recipes are **starter versions awaiting community enrichment**; regional
attributions are deliberately conservative — unverified locality is never invented.
Corrections land through reviewed pull requests (see CONTRIBUTING.md).

## Repository layout

- `apps/api` — NestJS + Fastify + SQLite, four-layer clean architecture.
- `apps/web` — React + Vite + Tailwind, offline-first Arabic PWA.
- `packages/shared` — Zod contracts + pure kitchen engines + Arabic formatting.

## License

MIT — see [LICENSE](LICENSE). Built to serve Yemen first, and every community kitchen
that deserves better documentation tools.

</div>
