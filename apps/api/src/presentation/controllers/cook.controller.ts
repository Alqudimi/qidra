import { Body, Controller, Inject, Post, UseGuards } from '@nestjs/common';
import {
  PantryRequestSchema,
  type PantryRequest,
  type PantryResponse,
} from '@qidra/shared';
import { SuggestFromPantryUseCase } from '../../application/cook/suggest-from-pantry.use-case';
import { RateLimitGuard } from '../guards/rate-limit.guard';

/**
 * مسار «ماذا أطبخ بما عندي؟» — نقطة النهوض الكبرى للـ API.
 * محمي بحد المعدل لأنه الحساب الأثقل، ونتيجته ذاتها تعمل محليًا في الواجهة دون اتصال.
 */
@Controller('cook')
export class CookController {
  constructor(
    @Inject(SuggestFromPantryUseCase)
    private readonly suggest: SuggestFromPantryUseCase,
  ) {}

  @Post('what-can-i-make')
  @UseGuards(RateLimitGuard)
  async whatCanIMake(@Body() body: unknown): Promise<PantryResponse> {
    const request: PantryRequest = PantryRequestSchema.parse(body);
    return this.suggest.execute(request);
  }
}
