import { CATEGORY_LABELS_AR, formatMinutesAr, formatServingsAr, type RecipeSummaryDto } from '@qidra/shared';
import { Link } from 'react-router-dom';
import { Banner } from '../components/StateViews';
import { RecipeCard } from '../components/RecipeCard';
import { useApiResource } from '../lib/hooks';
import { qidraApi } from '../lib/api';
import { formatNumberAr } from '@qidra/shared';

/** رقم اليوم منذ بداية العام — يعطي «وصفة اليوم» حتمية تتغير كل 24 ساعة. */
function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86_400_000);
}

export function Dashboard(): JSX.Element {
  const meta = useApiResource('qidra:meta', () => qidraApi.meta());
  const recipes = useApiResource('qidra:recipes-all', () => qidraApi.recipes({ limit: 200 }));

  const data = recipes.state.data;
  const featured = pickRecipeOfDay(data?.recipes ?? []);

  return (
    <div className="space-y-6">
      {meta.state.isStale ? (
        <Banner tone="warn">
          تعمل الآن على نسخة محفوظة من المطبخ — ستتحدث البيانات تلقائيًا عند عودة الاتصال.
        </Banner>
      ) : null}

      <section className="card bg-gradient-to-bl from-ember-500/15 to-transparent">
        <h1 className="text-2xl font-extrabold leading-9">ماذا أطبخ بما عندي؟</h1>
        <p className="mt-2 text-sm leading-6 text-stone-300">
          قِدرة مطبخ اليمن المفتوح: علّم المخزن بما في بيتك، والمحرك يجيب بالوصفات
          الممكنة وينقصك — كل ذلك في متصفحك دون اتصال.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/cook" className="btn-primary">اطبخ بما عندك الآن</Link>
          <Link to="/recipes" className="btn-ghost">تصفح الوصفات اليمنية</Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="وصفات مرجعية" value={meta.state.data?.recipesSeed ?? '—'} />
        <StatCard label="وصفات مجتمعية معتمدة" value={meta.state.data?.recipesCommunity ?? '—'} />
        <StatCard label="مكونات مصنفة" value={meta.state.data?.ingredients ?? '—'} />
        <StatCard label="بانتظار مراجعة" value={meta.state.data?.pendingSubmissions ?? '—'} />
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-stone-300">وصفة اليوم</h2>
        {featured ? <RecipeOfDay recipe={featured} /> : <p className="card text-sm text-stone-400">تُحمّل الوصفة...</p>}
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-300">وصفات سريعة (أقل من نصف ساعة)</h2>
          <Link to="/recipes" className="btn-ghost">الكل</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(data?.recipes ?? [])
            .filter((recipe) => recipe.prepMinutes + recipe.cookMinutes <= 30)
            .slice(0, 4)
            .map((recipe) => (
              <RecipeCard key={recipe.slug} recipe={recipe} />
            ))}
        </div>
      </section>
    </div>
  );
}

/** اختيار حتمي: رقم اليوم يحدد الوصفة بين الوصفات المرجعية أولًا. */
function pickRecipeOfDay(recipes: readonly RecipeSummaryDto[]): RecipeSummaryDto | null {
  if (recipes.length === 0) {
    return null;
  }
  const seeds = recipes.filter((recipe) => recipe.source === 'seed');
  const pool = seeds.length > 0 ? seeds : recipes;
  const index = dayOfYear(new Date()) % pool.length;
  return pool[index] ?? null;
}

function RecipeOfDay({ recipe }: { recipe: RecipeSummaryDto }): JSX.Element {
  return (
    <div className="card border-ember-500/30">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-bold">{recipe.title}</h3>
        <span className="chip">{CATEGORY_LABELS_AR[recipe.category]}</span>
      </div>
      <p className="mt-2 text-sm leading-6 text-stone-300">{recipe.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
        <span className="chip">{formatServingsAr(recipe.servings)}</span>
        <span className="chip">تحضير {formatMinutesAr(recipe.prepMinutes)}</span>
        <span className="chip">طبخ {formatMinutesAr(recipe.cookMinutes)}</span>
        <span className="chip">{formatNumberAr(recipe.ingredients.length)} مكونًا</span>
      </div>
      <Link to={`/recipes/${encodeURIComponent(recipe.slug)}`} className="btn-primary mt-4 inline-block">
        اقرأ الوصفة كاملة
      </Link>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }): JSX.Element {
  return (
    <div className="card text-center">
      <p className="text-2xl font-extrabold text-ember-400">{value}</p>
      <p className="mt-1 text-[11px] text-stone-400">{label}</p>
    </div>
  );
}
