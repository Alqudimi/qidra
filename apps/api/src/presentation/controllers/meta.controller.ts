import { Controller, Get, Inject, Query } from '@nestjs/common';
import {
  IngredientCategorySchema,
  ListRecipesQuerySchema,
  type IngredientCategoryDto,
  type IngredientsListResponse,
  type ListRecipesQuery,
  type MetaResponse,
  type RecipesListResponse,
} from '@qidra/shared';
import { ListIngredientsUseCase } from '../../application/ingredients/list-ingredients.use-case';
import { GetMetaUseCase } from '../../application/meta/get-meta.use-case';
import { ListRecipesUseCase } from '../../application/recipes/list-recipes.use-case';

/**
 * مسارات البيانات العامة — قراءة مفتوحة بلا مفاتيح: الكتالوج مرجع عام مقصود.
 * الفئة أو المنطقة غير المعروفة تُرفض 400 بمخطط Zod قبل الوصول لمنطق الأعمال.
 */
@Controller()
export class MetaController {
  constructor(
    @Inject(GetMetaUseCase)
    private readonly getMeta: GetMetaUseCase,
    @Inject(ListRecipesUseCase)
    private readonly listRecipes: ListRecipesUseCase,
    @Inject(ListIngredientsUseCase)
    private readonly listIngredients: ListIngredientsUseCase,
  ) {}

  @Get('meta')
  async meta(): Promise<MetaResponse> {
    return this.getMeta.execute();
  }

  @Get('recipes')
  async recipes(
    @Query('category') category?: string,
    @Query('region') region?: string,
    @Query('difficulty') difficulty?: string,
    @Query('source') source?: string,
    @Query('q') q?: string,
    @Query('limit') limit?: string,
  ): Promise<RecipesListResponse> {
    const query: ListRecipesQuery = ListRecipesQuerySchema.parse({
      category: blankToUndefined(category),
      region: blankToUndefined(region),
      difficulty: blankToUndefined(difficulty),
      source: blankToUndefined(source),
      q: blankToUndefined(q),
      limit: limit && limit.trim().length > 0 ? Number(limit) : undefined,
    });
    return this.listRecipes.execute(query);
  }

  @Get('ingredients')
  async ingredients(@Query('category') category?: string): Promise<IngredientsListResponse> {
    const parsedCategory: IngredientCategoryDto | undefined = blankToUndefined(category)
      ? IngredientCategorySchema.parse(blankToUndefined(category))
      : undefined;
    return this.listIngredients.execute(parsedCategory);
  }
}

function blankToUndefined(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}
