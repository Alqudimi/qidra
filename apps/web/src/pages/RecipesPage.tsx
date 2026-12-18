import {
  CATEGORY_LABELS_AR,
  DIFFICULTIES,
  DIFFICULTY_LABELS_AR,
  REGION_LABELS_AR,
  RECIPE_CATEGORIES,
  matchesArabicQuery,
  type RecipeSummaryDto,
} from '@qidra/shared';
import { useMemo, useState } from 'react';
import { RecipeCard } from '../components/RecipeCard';
import { ErrorView, LoadingView } from '../components/StateViews';
import { useApiResource } from '../lib/hooks';
import { qidraApi } from '../lib/api';

/** تصفح الوصفات — كل التصفية محلية على الكتالوج المحفوظ، فتعمل دون اتصال. */
export function RecipesPage(): JSX.Element {
  const recipes = useApiResource('qidra:recipes-all', () => qidraApi.recipes({ limit: 200 }));
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('');
  const [region, setRegion] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('');

  const filtered: readonly RecipeSummaryDto[] = useMemo(() => {
    const all = recipes.state.data?.recipes ?? [];
    return all.filter((recipe) => {
      if (category && recipe.category !== category) {
        return false;
      }
      if (region && recipe.region !== region) {
        return false;
      }
      if (difficulty && recipe.difficulty !== difficulty) {
        return false;
      }
      if (query.trim()) {
        return (
          matchesArabicQuery(recipe.title, query) ||
          matchesArabicQuery(recipe.description, query)
        );
      }
      return true;
    });
  }, [recipes.state.data, query, category, region, difficulty]);

  if (recipes.state.error && !recipes.state.data) {
    return <ErrorView message={recipes.state.error} onRetry={recipes.refresh} />;
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold">الوصفات اليمنية</h1>

      <div className="card space-y-3">
        <input
          type="search"
          placeholder="ابحث: سلتة، عدس، حنيذ..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="input-field mt-0"
          aria-label="بحث في الوصفات"
        />
        <div className="flex flex-wrap gap-1.5">
          <FilterChip active={category === ''} onClick={() => setCategory('')} label="كل الفئات" />
          {RECIPE_CATEGORIES.map((item) => (
            <FilterChip
              key={item}
              active={category === item}
              onClick={() => setCategory(category === item ? '' : item)}
              label={CATEGORY_LABELS_AR[item]}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <FilterChip active={region === ''} onClick={() => setRegion('')} label="كل المناطق" />
          {(Object.keys(REGION_LABELS_AR) as (keyof typeof REGION_LABELS_AR)[]).map((item) => (
            <FilterChip
              key={item}
              active={region === item}
              onClick={() => setRegion(region === item ? '' : item)}
              label={REGION_LABELS_AR[item]}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <FilterChip active={difficulty === ''} onClick={() => setDifficulty('')} label="كل المستويات" />
          {DIFFICULTIES.map((item) => (
            <FilterChip
              key={item}
              active={difficulty === item}
              onClick={() => setDifficulty(difficulty === item ? '' : item)}
              label={DIFFICULTY_LABELS_AR[item]}
            />
          ))}
        </div>
      </div>

      {recipes.state.data ? (
        <>
          <p className="text-xs text-stone-400">
            {filtered.length} وصفة من أصل {recipes.state.data.total}
            {recipes.state.isStale ? ' — نسخة محفوظة تعمل دون اتصال' : ''}
          </p>
          {filtered.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((recipe) => (
                <RecipeCard key={recipe.slug} recipe={recipe} />
              ))}
            </div>
          ) : (
            <p className="card text-sm text-stone-400">لا وصفة تطابق التصفية الحالية — وسّع البحث قليلًا.</p>
          )}
        </>
      ) : (
        <LoadingView />
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
        active ? 'chip chip-active' : 'border-white/10 bg-white/5 text-stone-300 hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );
}
