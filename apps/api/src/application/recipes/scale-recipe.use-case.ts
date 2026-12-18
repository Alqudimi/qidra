import {
  scaleRecipe,
  type IngredientDto,
  type ScaleQuery,
  type ScaledRecipeResponse,
} from '@qidra/shared';
import { RecordNotFoundError } from '../../domain/errors';
import type { RecipeRepository } from '../../domain/repositories';
import { toScaledRecipeResponse } from '../mappers';

/**
 * تحجيم وصفة إلى عدد أفراد جديد — المحرك النقي المشترك يشغّل الخادم والمتصفح بنفس النتيجة،
 * وهذا المسار موجود للـ API العام ولتوثيق السلوك لا لأن الواجهة تعتمد عليه للعمل دون اتصال.
 */
export class ScaleRecipeUseCase {
  constructor(
    private readonly recipes: RecipeRepository,
    private readonly ingredientNames: () => Promise<Readonly<Record<string, string>>>,
  ) {}

  async execute(slug: string, query: ScaleQuery): Promise<ScaledRecipeResponse> {
    const recipe = await this.recipes.findBySlug(slug);
    if (!recipe) {
      throw new RecordNotFoundError('الوصفة');
    }
    const scaled = scaleRecipe(recipe, query.servings);
    const names = await this.ingredientNames();
    return toScaledRecipeResponse(scaled, names);
  }
}

/** النوع المستورد للاستخدام اللاحق في التوثيق — يحفظ الاعتماد على الحزمة المشتركة صريحًا. */
export type IngredientNameRecord = Record<string, IngredientDto['name']>;
