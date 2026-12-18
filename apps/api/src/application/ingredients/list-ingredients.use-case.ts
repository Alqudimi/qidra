import type { IngredientCategoryDto, IngredientsListResponse } from '@qidra/shared';
import type { IngredientRepository } from '../../domain/repositories';
import { toIngredientDto } from '../mappers';

/** قائمة مكونات الكتالوج مع تصفية اختيارية بفئة واحدة. */
export class ListIngredientsUseCase {
  constructor(private readonly ingredients: IngredientRepository) {}

  async execute(category?: IngredientCategoryDto): Promise<IngredientsListResponse> {
    const all = await this.ingredients.list();
    const filtered = category
      ? all.filter((ingredient) => ingredient.category === category)
      : all;
    return {
      ingredients: filtered.map(toIngredientDto),
      total: filtered.length,
    };
  }
}
