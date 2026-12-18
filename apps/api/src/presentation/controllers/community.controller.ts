import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import {
  CommunityRecipesResponseSchema,
  SubmitRecipeDtoSchema,
  type CommunityRecipesResponse,
  type SubmitRecipeDto,
  type SubmissionDto,
} from '@qidra/shared';
import { ListCommunityRecipesUseCase } from '../../application/submissions/list-community-recipes.use-case';
import { SubmitRecipeUseCase } from '../../application/submissions/submit-recipe.use-case';
import { RateLimitGuard } from '../guards/rate-limit.guard';

/**
 * مسارات وصفات المجتمع — الإرسال يبقى «بانتظار المراجعة» دائمًا،
 * والقراءة تعرض المعتمد فقط. الكتابة محمية بحد المعدل لكل IP.
 */
@Controller('community')
export class CommunityController {
  constructor(
    @Inject(SubmitRecipeUseCase)
    private readonly submitRecipe: SubmitRecipeUseCase,
    @Inject(ListCommunityRecipesUseCase)
    private readonly listCommunity: ListCommunityRecipesUseCase,
  ) {}

  @Get('recipes')
  async approvedRecipes(): Promise<CommunityRecipesResponse> {
    const response: CommunityRecipesResponse = await this.listCommunity.execute();
    return CommunityRecipesResponseSchema.parse(response);
  }

  @Post('recipes')
  @UseGuards(RateLimitGuard)
  async submit(@Body() body: unknown): Promise<SubmissionDto> {
    const dto: SubmitRecipeDto = SubmitRecipeDtoSchema.parse(body);
    return this.submitRecipe.execute(dto);
  }
}
