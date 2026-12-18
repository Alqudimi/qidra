import {
  CUISINE_REGIONS,
  DIFFICULTIES,
  DIFFICULTY_LABELS_AR,
  REGION_LABELS_AR,
  RECIPE_CATEGORIES,
  CATEGORY_LABELS_AR,
  UNITS,
  SUBMISSION_STEP_MAX_LENGTH,
  SUBMISSION_TITLE_MAX,
  SUBMISSION_DESCRIPTION_MAX,
  type SubmitRecipeDto,
  type UnitSlug,
} from '@qidra/shared';
import { useEffect, useMemo, useState } from 'react';
import { Banner, SectionTitle } from '../components/StateViews';
import { useApiResource, useOnline } from '../lib/hooks';
import { qidraApi } from '../lib/api';
import { pendingCount, pushPending, syncPendingSubmissions } from '../lib/offline-queue';

interface IngredientRow {
  readonly key: number;
  ingredient: string;
  value: string;
  unit: UnitSlug;
  toTaste: boolean;
  optional: boolean;
}

let rowCounter = 0;
function newRow(): IngredientRow {
  rowCounter += 1;
  return {
    key: rowCounter,
    ingredient: '',
    value: '1',
    unit: 'cup' satisfies UnitSlug,
    toTaste: false,
    optional: false,
  };
}

/**
 * مساهمة وصفة مجتمعية — تُرسل «بانتظار المراجعة» ولا تُنشر قبل قرار مشرف.
 * دون اتصال تُحفظ في طابور الجهاز وتُرسل تلقائيًا عند أول اتصال.
 */
export function ContributePage(): JSX.Element {
  const online = useOnline();
  const ingredients = useApiResource('qidra:ingredients-all', () => qidraApi.ingredients());
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('main');
  const [region, setRegion] = useState<string>('widespread');
  const [difficulty, setDifficulty] = useState<string>('easy');
  const [servings, setServings] = useState('4');
  const [authorName, setAuthorName] = useState('');
  const [rows, setRows] = useState<IngredientRow[]>([newRow(), newRow()]);
  const [stepsText, setStepsText] = useState('');
  const [status, setStatus] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [queued, setQueued] = useState(() => pendingCount());
  const [submitting, setSubmitting] = useState(false);

  // عند عودة الاتصال نزامن أي وصفات مؤجلة سابقًا.
  useEffect(() => {
    if (!online) {
      return;
    }
    void syncPendingSubmissions().then((result) => {
      if (result.synced > 0) {
        setQueued(result.remaining);
        setStatus({ tone: 'ok', text: `أُعيد إرسال ${result.synced} وصفة محفوظة من طابور عدم الاتصال.` });
      }
    });
  }, [online]);

  const knownIngredients = useMemo(
    () => ingredients.state.data?.ingredients ?? [],
    [ingredients.state.data],
  );

  const buildDto = (): SubmitRecipeDto | null => {
    const cleanIngredients = rows
      .filter((row) => row.ingredient.trim().length > 0)
      .map((row) => ({
        ingredient: row.ingredient,
        amount: row.toTaste ? null : { value: Number(row.value), unit: row.unit },
        optional: row.optional,
      }));
    const cleanSteps = stepsText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (title.trim().length < 3) {
      setStatus({ tone: 'err', text: 'العنوان قصير جدًا (3 أحرف على الأقل).' });
      return null;
    }
    if (description.trim().length < 10) {
      setStatus({ tone: 'err', text: 'الوصف قصير جدًا — صف الوصفة بجملتين.' });
      return null;
    }
    if (cleanIngredients.length < 2) {
      setStatus({ tone: 'err', text: 'الوصفة تحتاج مكوّنين على الأقل.' });
      return null;
    }
    if (cleanSteps.length < 1) {
      setStatus({ tone: 'err', text: 'اكتب خطوة طهي واحدة على الأقل — سطر لكل خطوة.' });
      return null;
    }
    for (const ingredient of cleanIngredients) {
      if (ingredient.amount !== null && (!Number.isFinite(ingredient.amount.value) || ingredient.amount.value <= 0)) {
        setStatus({ tone: 'err', text: 'كل كمية يجب أن تكون رقمًا موجبًا (أو علّمها حسب الذوق).' });
        return null;
      }
    }
    return {
      title: title.trim(),
      description: description.trim(),
      category: category as SubmitRecipeDto['category'],
      region: region as SubmitRecipeDto['region'],
      difficulty: difficulty as SubmitRecipeDto['difficulty'],
      servings: Number(servings) || 4,
      ingredients: cleanIngredients,
      steps: cleanSteps,
      ...(authorName.trim() ? { authorName: authorName.trim() } : {}),
    };
  };

  const handleSubmit = async (): Promise<void> => {
    const dto = buildDto();
    if (!dto) {
      return;
    }
    setSubmitting(true);
    try {
      if (online) {
        await qidraApi.submitRecipe(dto);
        setStatus({ tone: 'ok', text: 'وصلت الوصفة وتنتظر مراجعة مشرف — شكرًا لإثراء المطبخ اليمني.' });
      } else {
        pushPending(dto);
        setQueued(pendingCount());
        setStatus({ tone: 'ok', text: 'دون اتصال: حُفظت الوصفة في طابور جهازك وستُرسل تلقائيًا عند أول اتصال.' });
      }
      setTitle('');
      setDescription('');
      setStepsText('');
      setRows([newRow(), newRow()]);
    } catch (error) {
      setStatus({
        tone: 'err',
        text: error instanceof Error && error.message ? error.message : 'تعذر الإرسال — أعد المحاولة.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="card">
        <h1 className="text-xl font-extrabold">أرسل وصفة من مطبخ بيتك</h1>
        <p className="mt-1.5 text-sm leading-6 text-stone-400">
          المطبخ اليمني يعيش في الذاكرة والبيوت — وصفة أمك تستحق أن تُوثق. كل وصفة تُراجع
          بشرًا قبل النشر، وتبقى موسومة باسمك إن أحببت. المكوّنات تُختار من الكتالوج المرجعي.
        </p>
        {!online ? (
          <Banner tone="warn">
            أنت دون اتصال الآن — الوصفة تُحفظ في طابور الجهاز ({queued} بانتظار المزامنة) وتُرسل تلقائيًا.
          </Banner>
        ) : null}
      </section>

      {status ? (
        <Banner tone={status.tone === 'ok' ? 'info' : 'warn'}>{status.text}</Banner>
      ) : null}

      <section className="card space-y-3">
        <div>
          <label className="label-text" htmlFor="title">عنوان الوصفة (حتى {SUBMISSION_TITLE_MAX} حرفًا)</label>
          <input
            id="title"
            className="input-field"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="مثال: مرقة السمك الحضرمية على طريقة جدتي"
          />
        </div>
        <div>
          <label className="label-text" htmlFor="description">
            وصف موجز ({SUBMISSION_DESCRIPTION_MAX} حرفًا كحد أقصى)
          </label>
          <textarea
            id="description"
            className="input-field"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="ما الذي يميز هذه الوصفة؟ متى تُقدَّم؟"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="label-text" htmlFor="category">الفئة</label>
            <select id="category" className="input-field" value={category} onChange={(event) => setCategory(event.target.value)}>
              {RECIPE_CATEGORIES.map((item) => (
                <option key={item} value={item}>{CATEGORY_LABELS_AR[item]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text" htmlFor="region">المنطقة</label>
            <select id="region" className="input-field" value={region} onChange={(event) => setRegion(event.target.value)}>
              {CUISINE_REGIONS.map((item) => (
                <option key={item} value={item}>{REGION_LABELS_AR[item]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text" htmlFor="difficulty">الصعوبة</label>
            <select id="difficulty" className="input-field" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
              {DIFFICULTIES.map((item) => (
                <option key={item} value={item}>{DIFFICULTY_LABELS_AR[item]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text" htmlFor="servings">عدد الأفراد (1–30)</label>
            <input
              id="servings"
              type="number"
              min={1}
              max={30}
              className="input-field"
              value={servings}
              onChange={(event) => setServings(event.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="label-text" htmlFor="author">اسمك (اختياري — يظهر مع الوصفة بعد الاعتماد)</label>
          <input
            id="author"
            className="input-field"
            value={authorName}
            onChange={(event) => setAuthorName(event.target.value)}
            placeholder="مثال: أم محمد — حي الحصبة"
          />
        </div>
      </section>

      <section className="card space-y-3">
        <SectionTitle title="المكونات — اختر من الكتالوج وحدد الكمية">
          <button type="button" className="btn-ghost" onClick={() => setRows((current) => [...current, newRow()])}>
            + مكوّن
          </button>
        </SectionTitle>
        {rows.map((row, index) => (
          <div key={row.key} className="grid grid-cols-12 items-end gap-2">
            <div className="col-span-6 sm:col-span-5">
              <label className="label-text">المكوّن {index + 1}</label>
              <select
                className="input-field"
                value={row.ingredient}
                onChange={(event) =>
                  setRows((current) =>
                    current.map((entry) =>
                      entry.key === row.key ? { ...entry, ingredient: event.target.value } : entry,
                    ),
                  )
                }
              >
                <option value="">— اختر —</option>
                {knownIngredients.map((ingredient) => (
                  <option key={ingredient.slug} value={ingredient.slug}>
                    {ingredient.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-3 sm:col-span-3">
              <label className="label-text">الكمية</label>
              <input
                type="number"
                min={0.25}
                step={0.25}
                className="input-field"
                value={row.toTaste ? '' : row.value}
                disabled={row.toTaste}
                onChange={(event) =>
                  setRows((current) =>
                    current.map((entry) =>
                      entry.key === row.key ? { ...entry, value: event.target.value } : entry,
                    ),
                  )
                }
              />
            </div>
            <div className="col-span-3 sm:col-span-2">
              <label className="label-text">الوحدة</label>
              <select
                className="input-field"
                value={row.unit}
                disabled={row.toTaste}
                onChange={(event) =>
                  setRows((current) =>
                    current.map((entry) =>
                      entry.key === row.key
                        ? { ...entry, unit: event.target.value as UnitSlug }
                        : entry,
                    ),
                  )
                }
              >
                {UNITS.map((unit) => (
                  <option key={unit.slug} value={unit.slug}>{unit.ar.one}</option>
                ))}
              </select>
            </div>
            <div className="col-span-6 flex flex-wrap items-center gap-2 sm:col-span-2">
              <button
                type="button"
                className={`btn-ghost ${row.toTaste ? 'chip-active' : ''}`}
                onClick={() =>
                  setRows((current) =>
                    current.map((entry) =>
                      entry.key === row.key ? { ...entry, toTaste: !entry.toTaste } : entry,
                    ),
                  )
                }
              >
                حسب الذوق
              </button>
              <button
                type="button"
                className={`btn-ghost ${row.optional ? 'chip-active' : ''}`}
                onClick={() =>
                  setRows((current) =>
                    current.map((entry) =>
                      entry.key === row.key ? { ...entry, optional: !entry.optional } : entry,
                    ),
                  )
                }
              >
                اختياري
              </button>
              {rows.length > 2 ? (
                <button
                  type="button"
                  className="btn-ghost text-rose-300"
                  onClick={() => setRows((current) => current.filter((entry) => entry.key !== row.key))}
                  aria-label="حذف المكوّن"
                >
                  حذف
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <label className="label-text" htmlFor="steps">
          الخطوات — سطر لكل خطوة (حتى {SUBMISSION_STEP_MAX_LENGTH} حرفًا للسطر)
        </label>
        <textarea
          id="steps"
          className="input-field"
          rows={6}
          value={stepsText}
          onChange={(event) => setStepsText(event.target.value)}
          placeholder={'اقل البصل حتى يذبل\nأضف الطماطم والتوابل\nاتركها على نار هادئة 30 دقيقة'}
        />
        <button
          type="button"
          className="btn-primary mt-3 w-full"
          disabled={submitting}
          onClick={() => void handleSubmit()}
        >
          {submitting ? 'جارٍ الإرسال...' : online ? 'أرسل للمراجعة' : 'احفظ في طابور عدم الاتصال'}
        </button>
        <p className="mt-2 text-[10px] leading-4 text-stone-500">
          الإرسال لا ينشر الوصفة فورًا: تدخل قائمة المراجعة ويقرر المشرف اعتمادها أو رفضها مع ملاحظة
          — هذا القفل يحمي جودة الكتالوج للجميع.
        </p>
      </section>
    </div>
  );
}
