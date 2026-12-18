import { buildShoppingList, rankSuggestions, type PantryRequest, type PantryResponse } from '@qidra/shared';
import type { RecipeRepository } from '../../domain/repositories';
import type { IngredientRepository } from '../../domain/repositories';
import { toPantrySuggestionDto } from '../mappers';

/**
 * «ماذا أطبخ بما عندي؟» — نقطة النهوض الكبرى للـ API.
 * يستقبل مخزن المستخدم، يشغّل المحرك النقي على كل الوصفات، ويحوّل النتائج
 * إلى اقتراحات بأسماء عربية مع قائمة تسوق موحدة. نفس الحساب يعمل في المتصفح دون اتصال.
 */
export class SuggestFromPantryUseCase {
  constructor(
    private readonly recipes: RecipeRepository,
    private readonly ingredients: IngredientRepository,
  ) {}

  async execute(request: PantryRequest): Promise<PantryResponse> {
    const allRecipes = await this.recipes.list({
      category: request.category,
      region: request.region,
    });
    const ranked = rankSuggestions(allRecipes, request.pantry);
    const limited = ranked.slice(0, request.limit);
    const shoppingList = buildShoppingList(limited);

    const names = await this.ingredientNameMap();
    const nameOf = (slug: string): string => names[slug] ?? slug;

    const suggestions = limited.map((suggestion) =>
      toPantrySuggestionDto(suggestion.recipe, {
        requiredCount: suggestion.match.requiredCount,
        coverage: suggestion.match.coverage,
        score: suggestion.match.score,
        substitutedNames: suggestion.match.substituted.map(nameOf),
        missingRequired: suggestion.match.missingRequired.map((slug) => ({
          slug,
          name: nameOf(slug),
        })),
        missingOptional: suggestion.match.missingOptional.map((slug) => ({
          slug,
          name: nameOf(slug),
        })),
      }),
    );

    return {
      pantrySize: request.pantry.length,
      suggestions,
      shoppingList: shoppingList.map((item) => ({
        slug: item.ingredient,
        name: nameOf(item.ingredient),
        neededIn: item.neededIn,
      })),
    };
  }

  private async ingredientNameMap(): Promise<Readonly<Record<string, string>>> {
    const ingredients = await this.ingredients.list();
    const map: Record<string, string> = {};
    for (const ingredient of ingredients) {
      map[ingredient.slug] = ingredient.name;
    }
    return map;
  }
}
