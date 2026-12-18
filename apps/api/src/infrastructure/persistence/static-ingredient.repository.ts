import type { Ingredient } from '../../domain/entities';
import type { IngredientRepository } from '../../domain/repositories';
import { ingredientSeedToEntity } from '../../application/mappers';
import { INGREDIENT_SEEDS } from '../../catalog/ingredients';

/**
 * مستودع المكونات الثابت — كتالوج مرجعي مُدار بالنسخ في الكود.
 * تعديل الكتالوج يجري عبر مساهمة عادية مع مراجعة بشرية، وليس كتابة وقت تشغيل.
 */
export class StaticIngredientRepository implements IngredientRepository {
  private readonly ingredients: readonly Ingredient[];

  constructor(seeds: readonly typeof INGREDIENT_SEEDS[number][] = INGREDIENT_SEEDS) {
    this.ingredients = seeds.map(ingredientSeedToEntity);
  }

  async list(): Promise<readonly Ingredient[]> {
    return this.ingredients;
  }

  async findBySlug(slug: string): Promise<Ingredient | null> {
    return this.ingredients.find((ingredient) => ingredient.slug === slug) ?? null;
  }

  async count(): Promise<number> {
    return this.ingredients.length;
  }
}
