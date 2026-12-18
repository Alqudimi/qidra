/** اختبارات «ماذا أطبخ بما عندي؟» — المحرك النقي عبر حالة الاستخدام والمستودعات الحقيقية. */
import { describe, expect, it } from 'vitest';
import { SuggestFromPantryUseCase } from './suggest-from-pantry.use-case';
import { StaticIngredientRepository } from '../../infrastructure/persistence/static-ingredient.repository';
import { MergedRecipeRepository } from '../../infrastructure/persistence/merged-recipe.repository';
import { InMemorySubmissionRepository } from '../../infrastructure/persistence/memory/memory-submission.repository';
import { catalogSeedToRecipe } from '../mappers';
import { RECIPE_SEEDS } from '../../catalog/recipes';
import { INGREDIENT_SEEDS } from '../../catalog/ingredients';
import type { Recipe } from '../../domain/entities';

function makeUseCase(): { useCase: SuggestFromPantryUseCase } {
  const submissions = new InMemorySubmissionRepository();
  const recipes = new MergedRecipeRepository(RECIPE_SEEDS.map(catalogSeedToRecipe), (): Promise<readonly Recipe[]> => Promise.resolve([]));
  void submissions;
  return {
    useCase: new SuggestFromPantryUseCase(recipes, new StaticIngredientRepository(INGREDIENT_SEEDS)),
  };
}

describe('اقتراحات المخزن عبر الـ API', () => {
  it('مخزن فطور كامل يقدم الفتة والبقول بأعلى الدرجات', async () => {
    const { useCase } = makeUseCase();
    const result = await useCase.execute({
      pantry: ['bread', 'fava-beans', 'samn', 'egg', 'cumin', 'black-pepper'],
      limit: 12,
    });
    expect(result.pantrySize).toBe(6);
    expect(result.suggestions.length).toBeGreaterThan(0);
    const top = result.suggestions[0];
    expect(['fata-ful', 'bagiul-sanaani']).toContain(top.recipeSlug);
    expect(top.coverage).toBeGreaterThan(0.5);
    expect(top.missingRequired.every((item) => typeof item.name === 'string')).toBe(true);
  });

  it('مكوّن بدل يعطي اقتراحًا مع قائمة بدل مسماة', async () => {
    const { useCase } = makeUseCase();
    const result = await useCase.execute({ pantry: ['oil', 'flour', 'water'], limit: 20 });
    const asid = result.suggestions.find((s) => s.recipeSlug === 'asid');
    expect(asid).toBeDefined();
    expect(asid?.substitutedNames).toContain('سمن بلدي');
    expect(asid?.coverage).toBeLessThan(1);
    expect(asid?.coverage).toBeGreaterThan(0.5);
  });

  it('قائمة التسوق توحد الغائب وتحسب عدد الوصفات المحتاجة', async () => {
    const { useCase } = makeUseCase();
    const result = await useCase.execute({ pantry: ['water', 'salt'], limit: 12 });
    expect(result.shoppingList.length).toBeGreaterThan(0);
    for (const item of result.shoppingList) {
      expect(item.neededIn).toBeGreaterThanOrEqual(1);
      expect(item.name.length).toBeGreaterThan(0);
    }
    // الطماطم تدخل أكثر من وصفة مرجعية — تتصدر القائمة أو قربها.
    const tomato = result.shoppingList.find((item) => item.slug === 'tomato');
    expect(tomato).toBeDefined();
    expect(result.shoppingList[0].neededIn).toBeGreaterThanOrEqual(tomato?.neededIn ?? 0);
  });

  it('التصفية بفئة تعزل المشروبات فقط', async () => {
    const { useCase } = makeUseCase();
    const result = await useCase.execute({
      pantry: ['black-tea', 'water', 'mint-dried', 'cardamom'],
      category: 'drinks',
      limit: 5,
    });
    expect(result.suggestions.length).toBeGreaterThanOrEqual(1);
    for (const suggestion of result.suggestions) {
      expect(suggestion.category).toBe('drinks');
    }
    const tea = result.suggestions.find((s) => s.recipeSlug === 'yemeni-mint-tea');
    expect(tea?.coverage).toBe(1);
  });

  it('مخزن فارغ يعيد كل الاقتراحات بتغطية صفر دون انهيار', async () => {
    const { useCase } = makeUseCase();
    const result = await useCase.execute({ pantry: [], limit: 5 });
    expect(result.suggestions).toHaveLength(5);
    for (const suggestion of result.suggestions) {
      expect(suggestion.coverage).toBe(0);
    }
  });

  it('الوصفات المجتمعية المعتمدة تدخل الاقتراحات بعد الاعتماد', async () => {
    const recipes = new MergedRecipeRepository(RECIPE_SEEDS.map(catalogSeedToRecipe), (): Promise<readonly Recipe[]> => Promise.resolve([
      {
        slug: 'community-x',
        title: 'وصفة تجريبية معتمدة',
        description: 'وصفة مجتمعية',
        category: 'soups',
        region: 'widespread',
        difficulty: 'easy',
        prepMinutes: 5,
        cookMinutes: 10,
        servings: 4,
        ingredients: [
          { ingredient: 'lentils', amount: { value: 1, unit: 'cup' }, optional: false },
          { ingredient: 'water', amount: { value: 1, unit: 'liter' }, optional: false },
        ],
        steps: ['اطبخ العدس في الماء.'],
        tags: [],
        source: 'community',
        authorName: 'مجتمعي',
      },
    ]));
    const useCase = new SuggestFromPantryUseCase(
      recipes,
      new StaticIngredientRepository(INGREDIENT_SEEDS),
    );
    const result = await useCase.execute({ pantry: ['lentils', 'water'], limit: 30 });
    const community = result.suggestions.find((s) => s.recipeSlug === 'community-x');
    expect(community).toBeDefined();
    expect(community?.coverage).toBe(1);
    expect(community?.source).toBe('community');
  });
});
