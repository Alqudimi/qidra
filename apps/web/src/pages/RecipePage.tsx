import {
  CATEGORY_LABELS_AR,
  DIFFICULTY_LABELS_AR,
  formatIngredientAr,
  formatMinutesAr,
  formatNumberAr,
  formatServingsAr,
  REGION_LABELS_AR,
  scaleRecipe,
} from '@qidra/shared';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Banner, ErrorView } from '../components/StateViews';
import { useApiResource } from '../lib/hooks';
import { qidraApi } from '../lib/api';

/**
 * صفحة الوصفة — التفصيل الكامل مع التحجيم الفوري و«وضع الطهي» خطوة بخطوة.
 * كل شيء يعمل من الكتالوج المحفوظ في الجهاز: التحجيم والمطابقة محسوبة في المتصفح بالمحرك المشترك.
 */
export function RecipePage(): JSX.Element {
  const { slug } = useParams<{ slug: string }>();
  const recipes = useApiResource('qidra:recipes-all', () => qidraApi.recipes({ limit: 200 }));
  const ingredients = useApiResource('qidra:ingredients-all', () => qidraApi.ingredients());
  const [servings, setServings] = useState<number | null>(null);
  const [cookMode, setCookMode] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const recipe = useMemo(
    () => recipes.state.data?.recipes.find((entry) => entry.slug === slug) ?? null,
    [recipes.state.data, slug],
  );

  const nameOf = useMemo(() => {
    const all = ingredients.state.data?.ingredients ?? [];
    const map = new Map(all.map((ingredient) => [ingredient.slug, ingredient.name]));
    return (slugOf: string): string => map.get(slugOf) ?? slugOf;
  }, [ingredients.state.data]);

  const scaled = useMemo(() => {
    if (!recipe) {
      return null;
    }
    return scaleRecipe(recipe, servings ?? recipe.servings);
  }, [recipe, servings]);

  if (recipes.state.error && !recipes.state.data) {
    return <ErrorView message={recipes.state.error} onRetry={recipes.refresh} />;
  }

  if (!recipe) {
    return (
      <div className="card mt-10 text-center">
        <p className="text-lg font-bold">{recipes.state.data ? 'الوصفة غير موجودة' : 'جارٍ التحميل...'}</p>
        <p className="mt-2 text-sm text-stone-400">
          عُد إلى <Link className="text-ember-400" to="/recipes">قائمة الوصفات</Link>.
        </p>
      </div>
    );
  }

  const steps = recipe.steps;
  const stepIndex = Math.min(currentStep, steps.length - 1);

  return (
    <article className="space-y-5">
      {recipes.state.isStale ? (
        <Banner tone="info">تعمل من نسخة محفوظة في جهازك — الوصفة كاملة دون اتصال.</Banner>
      ) : null}

      <header className="card">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="chip">{CATEGORY_LABELS_AR[recipe.category]}</span>
          <span className="chip">{REGION_LABELS_AR[recipe.region]}</span>
          <span className="chip">{DIFFICULTY_LABELS_AR[recipe.difficulty]}</span>
          <span className="chip">
            {recipe.source === 'community' ? 'وصفة مجتمعية معتمدة' : 'نسخة مرجعية أساسية'}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold">{recipe.title}</h1>
        <p className="mt-2 text-sm leading-6 text-stone-300">{recipe.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
          <span className="chip">{formatServingsAr(recipe.servings)} أصلًا</span>
          <span className="chip">تحضير {formatMinutesAr(recipe.prepMinutes)}</span>
          <span className="chip">طبخ {formatMinutesAr(recipe.cookMinutes)}</span>
          {recipe.authorName ? <span className="chip">أرسلتها: {recipe.authorName}</span> : null}
        </div>
      </header>

      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-300">المكونات</h2>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-stone-400">الأفراد:</span>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setServings(Math.max(1, (servings ?? recipe.servings) - 1))}
              aria-label="إنقاص الأفراد"
            >
              −
            </button>
            <span className="w-8 text-center text-sm font-bold text-ember-400">
              {formatNumberAr(servings ?? recipe.servings)}
            </span>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setServings(Math.min(30, (servings ?? recipe.servings) + 1))}
              aria-label="زيادة الأفراد"
            >
              +
            </button>
            {servings !== null && servings !== recipe.servings ? (
              <button type="button" className="btn-ghost" onClick={() => setServings(null)}>
                الأصل
              </button>
            ) : null}
          </div>
        </div>
        {scaled && servings !== null && servings !== recipe.servings ? (
          <p className="mt-2 text-[11px] text-amber-300">
            محجمة من {formatServingsAr(recipe.servings)} إلى {formatServingsAr(servings)} — أزمنة الطهي لا تتحجم خطيًا، راقب النضج.
          </p>
        ) : null}
        <ul className="mt-3 space-y-1.5 text-sm">
          {recipe.ingredients.map((requirement) => {
            const scaledRequirement = scaled?.ingredients.find(
              (entry) => entry.ingredient === requirement.ingredient,
            );
            const amount = servings !== null && servings !== recipe.servings && scaledRequirement
              ? scaledRequirement.amount
              : requirement.amount;
            const name = nameOf(requirement.ingredient);
            return (
              <li key={requirement.ingredient} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1 text-ember-400">•</span>
                <span>
                  {formatIngredientAr(name, amount, requirement.optional)}
                  {scaledRequirement && scaledRequirement.amount !== null && requirement.amount !== null
                    ? ` (الأصل: ${formatIngredientAr(name, requirement.amount, false)})`
                    : ''}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[10px] leading-4 text-stone-500">
          أسماء المكونات تظهر بالمعرف إن لم يُحمل كتالوج الأسماء بعد — افتح صفحة «ماذا أطبخ؟» مرة
          واحدة باتصال لتُحفظ الأسماء.
        </p>
      </section>

      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-300">الخطوات</h2>
          <button type="button" className="btn-ghost" onClick={() => setCookMode((mode) => !mode)}>
            {cookMode ? 'عرض الكل' : 'وضع الطهي خطوة بخطوة'}
          </button>
        </div>

        {cookMode ? (
          <div className="mt-3">
            <div className="rounded-xl border border-ember-500/30 bg-clay-950 p-5 text-center">
              <p className="text-[11px] text-stone-500">
                الخطوة {formatNumberAr(stepIndex + 1)} من {formatNumberAr(steps.length)}
              </p>
              <p className="mt-3 text-lg leading-8">{steps[stepIndex]}</p>
              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setCurrentStep(Math.max(0, stepIndex - 1))}
                  disabled={stepIndex === 0}
                >
                  السابق
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setCurrentStep(Math.min(steps.length - 1, stepIndex + 1))}
                  disabled={stepIndex === steps.length - 1}
                >
                  التالي
                </button>
              </div>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-ember-500 transition-all"
                style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <ol className="mt-3 space-y-2.5">
            {steps.map((step, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm leading-6">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ember-500/15 text-xs font-bold text-ember-400">
                  {formatNumberAr(index + 1)}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <footer className="text-center text-[11px] text-stone-500">
        الوصفة المرجعية نقطة انطلاق تنتظر تصويب المجتمع — إن لاحظت خطأً في الكميات أو الخطوات،
        <Link className="text-ember-400" to="/contribute"> أرسل نسختك الأفضل</Link>.
      </footer>
    </article>
  );
}
