import type { RecipeSummaryDto } from '@qidra/shared';
import { CATEGORY_LABELS_AR, DIFFICULTY_LABELS_AR, REGION_LABELS_AR } from '@qidra/shared';
import { Link } from 'react-router-dom';

/** بطاقة وصفة مختصرة — تُستخدم في القوائم ونتائج «ماذا أطبخ؟». */
export function RecipeCard({ recipe }: { recipe: RecipeSummaryDto }): JSX.Element {
  return (
    <Link
      to={`/recipes/${encodeURIComponent(recipe.slug)}`}
      className="card block transition-colors hover:border-ember-500/40"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-bold text-stone-100">{recipe.title}</h3>
        <span className="chip shrink-0">{DIFFICULTY_LABELS_AR[recipe.difficulty]}</span>
      </div>
      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-stone-400">{recipe.description}</p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <span className="chip">{CATEGORY_LABELS_AR[recipe.category]}</span>
        <span className="chip">{REGION_LABELS_AR[recipe.region]}</span>
        {recipe.source === 'community' ? (
          <span className="chip chip-active">مجتمعية</span>
        ) : null}
      </div>
    </Link>
  );
}
