import {
  INGREDIENT_CATEGORIES,
  INGREDIENT_CATEGORY_LABELS_AR,
  rankSuggestions,
  buildShoppingList,
  type PantryResponse,
  type RecipeSummaryDto,
} from '@qidra/shared';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banner, ErrorView, LoadingView, SectionTitle } from '../components/StateViews';
import { useApiResource } from '../lib/hooks';
import { qidraApi } from '../lib/api';
import { readPantry, togglePantryItem } from '../lib/pantry';

/**
 * «ماذا أطبخ؟» — قلب الواجهة: يعمل دون اتصال بالكامل.
 * المخزن في الجهاز، والكتالوج المحفوظ يغذي المحرك النقي في المتصفح نفسه،
 * فلا يحتاج الطاهي شبكة ليقرر غداء اليوم.
 */
export function CookPage(): JSX.Element {
  const [pantry, setPantry] = useState<string[]>(() => readPantry());
  const recipes = useApiResource('qidra:recipes-all', () => qidraApi.recipes({ limit: 200 }));
  const ingredients = useApiResource('qidra:ingredients-all', () => qidraApi.ingredients());
  const [serverMode, setServerMode] = useState(false);
  const serverResult = useApiResource(
    `qidra:pantry:${pantry.join(',')}`,
    () => qidraApi.whatCanIMake({ pantry, limit: 12 }),
  );

  /** الحساب المحلي: المحرك المشترك نفسه الذي يعمل في الخادم — دون اتصال. */
  const local: PantryResponse | null = useMemo(() => {
    const allRecipes = recipes.state.data?.recipes;
    const allIngredients = ingredients.state.data?.ingredients;
    if (!allRecipes || !allIngredients) {
      return null;
    }
    const ranked = rankSuggestions(allRecipes as never, pantry).slice(0, 12);
    const nameOf = (slug: string): string =>
      allIngredients.find((ingredient) => ingredient.slug === slug)?.name ?? slug;
    return {
      pantrySize: pantry.length,
      suggestions: ranked.map((suggestion) => {
        const recipe = suggestion.recipe as unknown as RecipeSummaryDto;
        return {
          recipeSlug: recipe.slug,
          title: recipe.title,
          description: recipe.description,
          category: recipe.category,
          region: recipe.region,
          difficulty: recipe.difficulty,
          prepMinutes: recipe.prepMinutes,
          cookMinutes: recipe.cookMinutes,
          servings: recipe.servings,
          source: recipe.source,
          requiredCount: suggestion.match.requiredCount,
          coverage: suggestion.match.coverage,
          score: suggestion.match.score,
          substitutedNames: suggestion.match.substituted.map(nameOf),
          missingRequired: suggestion.match.missingRequired.map((slug) => ({ slug, name: nameOf(slug) })),
          missingOptional: suggestion.match.missingOptional.map((slug) => ({ slug, name: nameOf(slug) })),
        };
      }),
      shoppingList: buildShoppingList(ranked).map((item) => ({
        slug: item.ingredient,
        name: nameOf(item.ingredient),
        neededIn: item.neededIn,
      })),
    };
  }, [recipes.state.data, ingredients.state.data, pantry]);

  const result = serverMode ? serverResult.state.data : local;

  const grouped = useMemo(() => {
    const all = ingredients.state.data?.ingredients ?? [];
    return INGREDIENT_CATEGORIES.map((category) => ({
      category,
      label: INGREDIENT_CATEGORY_LABELS_AR[category],
      items: all.filter((ingredient) => ingredient.category === category),
    })).filter((group) => group.items.length > 0);
  }, [ingredients.state.data]);

  if (recipes.state.error && !local) {
    return <ErrorView message={recipes.state.error} onRetry={recipes.refresh} />;
  }

  return (
    <div className="space-y-6">
      <section className="card">
        <h1 className="text-xl font-extrabold">ماذا أطبخ بما عندي؟</h1>
        <p className="mt-1.5 text-sm leading-6 text-stone-400">
          علّم المكونات المتوفرة في مطبخك — القائمة تُحفظ في جهازك، والحساب يجري في المتصفح
          حتى دون اتصال. المكوّن الذي يطابق عبر بديل يظهر بعلامة «بديل».
        </p>
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span className="chip">المخزن: {pantry.length} مكوّنًا</span>
          {pantry.length > 0 ? (
            <button type="button" className="btn-ghost" onClick={() => setPantry([])}>
              تفريغ المخزن
            </button>
          ) : null}
        </div>
      </section>

      {ingredients.state.data ? (
        <section className="space-y-4">
          {grouped.map((group) => (
            <div key={group.category}>
              <SectionTitle title={group.label} />
              <div className="flex flex-wrap gap-2">
                {group.items.map((ingredient) => {
                  const active = pantry.includes(ingredient.slug);
                  return (
                    <button
                      key={ingredient.slug}
                      type="button"
                      onClick={() => setPantry(togglePantryItem(ingredient.slug))}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active ? 'chip chip-active' : 'border-white/10 bg-white/5 text-stone-300 hover:bg-white/10'
                      }`}
                    >
                      {ingredient.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ) : (
        <LoadingView label="جارٍ تحميل المكونات" />
      )}

      <section>
        <SectionTitle title={`الاقتراحات ${result ? `(${result.suggestions.length})` : ''}`}>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setServerMode((mode) => !mode)}
            title="قارن نتيجة الخادم بنتيجة متصفحك — نفس المحرك بنفس النتيجة"
          >
            {serverMode ? 'حساب في المتصفح (دون اتصال)' : 'حساب في الخادم (مقارنة)'}
          </button>
        </SectionTitle>

        {serverMode && serverResult.state.isStale ? (
          <Banner tone="info">هذه النتيجة من الخادم عبر نسخة محفوظة — نفس محرك متصفحك تمامًا.</Banner>
        ) : null}

        {result && result.suggestions.length > 0 ? (
          <div className="space-y-3">
            {result.suggestions.map((suggestion) => (
              <SuggestionCard key={suggestion.recipeSlug} suggestion={suggestion} />
            ))}
            {result.shoppingList.length > 0 ? (
              <div className="card">
                <h3 className="text-sm font-bold text-stone-200">قائمة التسوق الموحدة</h3>
                <p className="mt-1 text-[11px] text-stone-400">
                  اتحاد ما ينقصك من الاقتراحات المعروضة، مرتبة بعدد الوصفات التي تحتاجها.
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.shoppingList.map((item) => (
                    <span key={item.slug} className="chip">
                      {item.name} · {item.neededIn}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : result ? (
          <p className="card text-sm text-stone-400">علّم بعض المكونات أولًا كي يبدأ المحرك بالاقتراح.</p>
        ) : (
          <LoadingView />
        )}
      </section>
    </div>
  );
}

function SuggestionCard({ suggestion }: { suggestion: PantryResponse['suggestions'][number] }): JSX.Element {
  const coveragePercent = Math.round(suggestion.coverage * 100);
  return (
    <Link to={`/recipes/${encodeURIComponent(suggestion.recipeSlug)}`} className="card block hover:border-ember-500/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold">{suggestion.title}</h3>
          <p className="mt-1 line-clamp-1 text-xs text-stone-400">{suggestion.description}</p>
        </div>
        <div className="shrink-0 text-center">
          <p className={`text-xl font-extrabold ${coveragePercent >= 100 ? 'text-ember-400' : coveragePercent >= 60 ? 'text-amber-300' : 'text-stone-500'}`}>
            {coveragePercent}٪
          </p>
          <p className="text-[10px] text-stone-500">تغطية</p>
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {suggestion.substitutedNames.map((name) => (
          <span key={name} className="chip chip-active">بديل: {name}</span>
        ))}
        {suggestion.missingRequired.map((item) => (
          <span key={item.slug} className="chip text-rose-300">ينقص: {item.name}</span>
        ))}
        {suggestion.missingRequired.length === 0 ? (
          <span className="chip text-emerald-300">اكتمل الإلزامي — مطبخك يكفي</span>
        ) : null}
      </div>
    </Link>
  );
}
