import { REPO_URL } from '@qidra/shared';

/** عن قِدرة — الهدف والمبادئ والانتماء التقني. */
export function AboutPage(): JSX.Element {
  return (
    <div className="space-y-5">
      <section className="card">
        <h1 className="text-xl font-extrabold">عن قِدرة</h1>
        <p className="mt-2 text-sm leading-7 text-stone-300">
          «قِدرة» هو إناء الطهي التراثي في اليمن — الوعاء الذي يجتمع حوله البيت. بهذا الاسم
          نبنّي منصة مفتوحة المصدر توثّق المطبخ اليمني وتخدم سؤاله اليومي الأول:
          «ماذا أطبخ بما عندي؟».
        </p>
      </section>

      <section className="card">
        <h2 className="text-sm font-bold text-stone-200">لماذا هذه المنصة؟</h2>
        <ul className="mt-2 space-y-2 text-sm leading-7 text-stone-300">
          <li>
            <b>المعرفة شفوية ومهددة بالذوبان:</b> وصفات اليمن تعيش في البيوت لا في الكتب —
            ومجتمع يوثقها معًا يحميها من الاندثار.
          </li>
          <li>
            <b>الشبكة متقطعة والمطبخ لا ينتظر:</b> كل شيء يعمل دون اتصال — المخزن والكتالوج
            والتحجيم والاقتراحات كلها في جهازك.
          </li>
          <li>
            <b>الأمانة قبل العرض:</b> الوصفات المرجعية «نقطة انطلاق» موسومة بصراحة، والإقليمية
            غير الموثقة لا تنتحل — المجتمع يصحح والمنصة تحفظ.
          </li>
          <li>
            <b>الجودة بقفل بشر:</b> لا وصفة مجتمعية تنشر قبل مراجعة مشرف صريحة — كما تُراجع
            الشيفرة في المستودع نفسه.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2 className="text-sm font-bold text-stone-200">كيف يعمل؟</h2>
        <ul className="mt-2 space-y-2 text-sm leading-7 text-stone-300">
          <li>
            <b>محرك المطابقة:</b> يقارن مخزنك بكل وصفة، يحسب تغطية المكونات الإلزامية، ويطابق
            عبر بدائل موثقة (سمن↔زيت، طماطم↔معجون، نعنع↔نعنع ناشف) بوزن أخف.
          </li>
          <li>
            <b>محرك التحجيم:</b> من فرد إلى آخر بسياسة تقريب مفهومة — لا «0.83 ملعقة» بل
            «ثلاثة أرباع ملعقة»، ولا نصف بيضة أبدًا.
          </li>
          <li>
            <b>نفس المحرك في كل مكان:</b> الحساب الذي يعمل في الخادم هو حرفيًا نفسه في
            المتصفح وفي الاختبارات — حزمة مشتركة واحدة مصدر حقيقة واحد.
          </li>
          <li>
            <b>API عام موثق:</b> كل بيانات الكتالوج والاقتراحات متاحة عبر واجهة REST
            بعقود Zod معلنة لمن يريد البناء فوقها.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2 className="text-sm font-bold text-stone-200">انضم للمطبخ</h2>
        <p className="mt-2 text-sm leading-7 text-stone-300">
          أرسل وصفة بيتك من صفحة المساهمة، أو ساهم بالشيفرة في المستودع المفتوح
          برخصة MIT. تعديل الوصفات المرجعية يجري بمساهمة تُراجع، والفراغ أفضل من رقم مخترع.
        </p>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn-ghost mt-3 inline-block">
          المستودع على GitHub
        </a>
      </section>

      <footer className="text-center text-[11px] text-stone-500">
        قِدرة — مشروع مجتمعي مفتوح المصدر يخدم اليمن · رخصة MIT
      </footer>
    </div>
  );
}
