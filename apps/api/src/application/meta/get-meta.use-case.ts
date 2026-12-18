import { APP_NAME_AR, APP_VERSION, type MetaResponse } from '@qidra/shared';
import type { IngredientRepository, RecipeRepository, SubmissionRepository } from '../../domain/repositories';

/** ملخص المنصة العامة — أعداد الكتالوجات وبيانات النسخة للواجهة والتوثيق. */
export class GetMetaUseCase {
  constructor(
    private readonly ingredients: IngredientRepository,
    private readonly recipes: RecipeRepository,
    private readonly submissions: SubmissionRepository,
  ) {}

  async execute(): Promise<MetaResponse> {
    const [ingredientCount, recipeCount, pendingCount] = await Promise.all([
      this.ingredients.count(),
      this.recipes.count(),
      this.submissions.countByStatus('pending'),
    ]);
    const seedCount = (await this.recipes.list({ source: 'seed' })).length;
    return {
      name: APP_NAME_AR,
      version: APP_VERSION,
      recipesSeed: seedCount,
      recipesCommunity: recipeCount - seedCount,
      ingredients: ingredientCount,
      pendingSubmissions: pendingCount,
    };
  }
}
