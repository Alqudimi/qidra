import type { Recipe } from '../../domain/entities';
import type { RecipeFilters, RecipeRepository } from '../../domain/repositories';

/**
 * مستودع الوصفات المدمج — يوحّد الوصفات المرجعية (الشيفرة) والوصفات المجتمعية المعتمدة
 * في قائمة واحدة منظمة، بحيث تستهلك حالات الاستخدام مصدرًا واحدًا دون أن تعرف مصادر الفصل.
 */
export class MergedRecipeRepository implements RecipeRepository {
  constructor(
    private readonly seedRecipes: readonly Recipe[],
    private readonly approvedProvider: () => Promise<readonly Recipe[]>,
  ) {}

  async list(filters: RecipeFilters = {}): Promise<readonly Recipe[]> {
    const community = await this.approvedProvider();
    const all = [...this.seedRecipes, ...community];
    return all.filter((recipe) => matchesFilters(recipe, filters));
  }

  async findBySlug(slug: string): Promise<Recipe | null> {
    const community = await this.approvedProvider();
    const all = [...this.seedRecipes, ...community];
    return all.find((recipe) => recipe.slug === slug) ?? null;
  }

  async count(): Promise<number> {
    const community = await this.approvedProvider();
    return this.seedRecipes.length + community.length;
  }
}

function matchesFilters(recipe: Recipe, filters: RecipeFilters): boolean {
  if (filters.category && recipe.category !== filters.category) {
    return false;
  }
  if (filters.region && recipe.region !== filters.region) {
    return false;
  }
  if (filters.difficulty && recipe.difficulty !== filters.difficulty) {
    return false;
  }
  if (filters.source && recipe.source !== filters.source) {
    return false;
  }
  // البحث النصي يُطبَّع ويُقارن في حالة الاستخدام (ListRecipesUseCase) — هنا نمرر الكل عند وجود q.
  return true;
}
