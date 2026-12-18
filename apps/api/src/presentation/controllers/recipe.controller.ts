import { Controller, Get, Inject, Param, Query } from '@nestjs/common';
import {
  ScaleQuerySchema,
  type RecipeDto,
  type ScaleQuery,
  type ScaledRecipeResponse,
} from '@qidra/shared';
import { GetRecipeUseCase } from '../../application/recipes/get-recipe.use-case';
import { ScaleRecipeUseCase } from '../../application/recipes/scale-recipe.use-case';

/**
 * مسارات الوصفة الفردية — التفصيل الكامل والتحجيم إلى عدد أفراد مطلوب.
 * الوصفة غير الموجودة ترفض 404 برسالة عربية واضحة،
 * وعدد الأفراد خارج النطاق (1–30) يرفض 400 بمخطط Zod.
 */
@Controller('recipes')
export class RecipeController {
  constructor(
    @Inject(GetRecipeUseCase)
    private readonly recipeDetail: GetRecipeUseCase,
    @Inject(ScaleRecipeUseCase)
    private readonly recipeScaler: ScaleRecipeUseCase,
  ) {}

  @Get(':slug')
  async getRecipe(@Param('slug') slug: string): Promise<RecipeDto> {
    return this.recipeDetail.execute(slug);
  }

  @Get(':slug/scale')
  async scale(
    @Param('slug') slug: string,
    @Query('servings') servings?: string,
  ): Promise<ScaledRecipeResponse> {
    const query: ScaleQuery = ScaleQuerySchema.parse({
      servings: servings && servings.trim().length > 0 ? Number(servings) : undefined,
    });
    return this.recipeScaler.execute(slug, query);
  }
}
