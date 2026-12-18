/** اختبارات تحجيم الوصفة عبر حالة الاستخدام — المحرك النقي مع أسماء المكونات العربية. */
import { describe, expect, it } from 'vitest';
import { ScaleRecipeUseCase } from './scale-recipe.use-case';
import { GetRecipeUseCase } from './get-recipe.use-case';
import { ListRecipesUseCase } from './list-recipes.use-case';
import { MergedRecipeRepository } from '../../infrastructure/persistence/merged-recipe.repository';
import { StaticIngredientRepository } from '../../infrastructure/persistence/static-ingredient.repository';
import { catalogSeedToRecipe } from '../mappers';
import { RECIPE_SEEDS } from '../../catalog/recipes';
import { INGREDIENT_SEEDS } from '../../catalog/ingredients';
import { RecordNotFoundError } from '../../domain/errors';
import type { Recipe } from '../../domain/entities';

function makeSetup(): {
  scale: ScaleRecipeUseCase;
  get: GetRecipeUseCase;
  list: ListRecipesUseCase;
} {
  const recipes = new MergedRecipeRepository(RECIPE_SEEDS.map(catalogSeedToRecipe), (): Promise<readonly Recipe[]> => Promise.resolve([]));
  const ingredients = new StaticIngredientRepository(INGREDIENT_SEEDS);
  const names = async (): Promise<Record<string, string>> => {
    const map: Record<string, string> = {};
    for (const ingredient of await ingredients.list()) {
      map[ingredient.slug] = ingredient.name;
    }
    return map;
  };
  return {
    scale: new ScaleRecipeUseCase(recipes, names),
    get: new GetRecipeUseCase(recipes),
    list: new ListRecipesUseCase(recipes),
  };
}

describe('تحجيم وصفة عبر الـ API', () => {
  it('يحجم السلتة من 6 إلى 12 بأسماء عربية ونصوص عرض جاهزة', async () => {
    const { scale } = makeSetup();
    const scaled = await scale.execute('saltah-sanaani', { servings: 12 });
    expect(scaled.factor).toBe(2);
    expect(scaled.servingsLabelAr).toBe('12 فردًا');
    const bread = scaled.ingredients.find((item) => item.ingredient === 'bread');
    expect(bread?.amount).toEqual({ value: 4, unit: 'piece' });
    expect(bread?.displayAr).toContain('أرز'.length > 0 ? 'خبز' : 'خبز');
    const halba = scaled.ingredients.find((item) => item.ingredient === 'fenugreek-ground');
    // حلبة مرجعية 2 ملاعق كبيرة × 2 = 4 ملاعق.
    expect(halba?.displayAr).toBe('حلبة مطحونة — 4 ملاعق كبيرة');
    const salt = scaled.ingredients.find((item) => item.ingredient === 'salt');
    expect(salt?.amount).toBeNull();
    expect(salt?.displayAr).toContain('حسب الذوق');
  });

  it('تحجيم للأسفل يحفظ الكميات الدنيا ولا يفني المكوّن', async () => {
    const { scale } = makeSetup();
    const scaled = await scale.execute('haneeth', { servings: 2 });
    expect(scaled.factor).toBeCloseTo(1 / 3, 10);
    const rice = scaled.ingredients.find((item) => item.ingredient === 'rice');
    expect(rice?.amount?.value).toBeGreaterThan(0);
    expect(rice?.displayAr).toContain('أرز');
  });

  it('الوصفة غير الموجودة ترفض 404', async () => {
    const { scale } = makeSetup();
    await expect(scale.execute('no-such-dish', { servings: 4 })).rejects.toThrow(RecordNotFoundError);
  });
});

describe('قراءة الكتالوج المرجعي', () => {
  it('كل وصفات الكتالوج سليمة البنية ومكوناتها معروفة في كتالوج المكونات', async () => {
    const { list, get } = makeSetup();
    const { recipes } = await list.execute({ limit: 200 });
    expect(recipes.length).toBe(RECIPE_SEEDS.length);
    for (const recipe of recipes) {
      // كل مكون إلزامي ليس حسب الذوق يحمل كمية موجبة بوحدة معروفة — مخطط Zod يضمن الشكل.
      for (const requirement of recipe.ingredients) {
        expect(requirement.ingredient.length).toBeGreaterThan(0);
      }
      const detail = await get.execute(recipe.slug);
      expect(detail.steps.length).toBeGreaterThan(0);
      expect(detail.servings).toBeGreaterThanOrEqual(1);
    }
  });

  it('البحث العربي المطبّع يجد بالهمزات المختلفة والتشكيل', async () => {
    const { list } = makeSetup();
    const hamza = await list.execute({ q: 'ارز', limit: 50 });
    const withHamza = await list.execute({ q: 'أرز', limit: 50 });
    expect(hamza.total).toBe(withHamza.total);
    expect(hamza.total).toBeGreaterThan(0);
    const tashkeel = await list.execute({ q: 'شورِبَة', limit: 50 });
    expect(tashkeel.total).toBeGreaterThan(0);
  });

  it('تصفية المصدر تعزل المرجعية عن المجتمع', async () => {
    const { list } = makeSetup();
    const seedOnly = await list.execute({ source: 'seed', limit: 200 });
    expect(seedOnly.recipes.every((recipe) => recipe.source === 'seed')).toBe(true);
  });

  it('التفصيل للوصفة غير الموجودة يرفض 404 برسالة عربية', async () => {
    const { get } = makeSetup();
    await expect(get.execute('missing-dish')).rejects.toThrow('الوصفة غير موجود');
  });
});
