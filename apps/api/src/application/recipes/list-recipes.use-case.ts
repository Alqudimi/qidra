import { matchesArabicQuery } from '@qidra/shared';
import type { ListRecipesQuery, RecipesListResponse } from '@qidra/shared';
import type { RecipeFilters } from '../../domain/repositories';
import type { RecipeRepository } from '../../domain/repositories';
import { toRecipeDto } from '../mappers';

/**
 * قائمة الوصفات مع تصفية وبحث عربي مطبّع.
 * الاستجابة تشمل المكونات كاملة عن قصد: هذه القائمة نفسها هي التي تشغّل
 * محرك «ماذا أطبخ؟» في المتصفح دون اتصال، فصغر حجمها مقصود ووثّق في README.
 */
export class ListRecipesUseCase {
  constructor(private readonly recipes: RecipeRepository) {}

  async execute(query: ListRecipesQuery): Promise<RecipesListResponse> {
    const filters: RecipeFilters = {
      category: query.category,
      region: query.region,
      difficulty: query.difficulty,
      source: query.source,
      query: query.q,
    };
    const all = await this.recipes.list(filters);
    const searched = query.q
      ? all.filter(
          (recipe) =>
            matchesArabicQuery(recipe.title, query.q ?? '') ||
            matchesArabicQuery(recipe.description, query.q ?? ''),
        )
      : all;
    const limited = searched.slice(0, query.limit);
    return {
      recipes: limited.map(toRecipeDto),
      total: limited.length,
    };
  }
}
