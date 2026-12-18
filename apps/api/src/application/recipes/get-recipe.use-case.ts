import { RecordNotFoundError } from '../../domain/errors';
import type { RecipeRepository } from '../../domain/repositories';
import { toRecipeDto } from '../mappers';
import type { RecipeDto } from '@qidra/shared';

/** جلب وصفة واحدة بمعرفها (المسار النصي slug). */
export class GetRecipeUseCase {
  constructor(private readonly recipes: RecipeRepository) {}

  async execute(slug: string): Promise<RecipeDto> {
    const recipe = await this.recipes.findBySlug(slug);
    if (!recipe) {
      throw new RecordNotFoundError('الوصفة');
    }
    return toRecipeDto(recipe);
  }
}
