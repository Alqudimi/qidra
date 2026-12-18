import { Body, Controller, Get, Inject, Param, Post, Query, UseGuards } from '@nestjs/common';
import {
  ReviewSubmissionDtoSchema,
  type SubmissionDto,
  type SubmissionsListResponse,
} from '@qidra/shared';
import { ListSubmissionsUseCase } from '../../application/submissions/list-submissions.use-case';
import { ReviewSubmissionUseCase } from '../../application/submissions/review-submission.use-case';
import { AdminGuard } from '../guards/admin.guard';

/**
 * مسارات المشرف — مراجعة الوصفات المجتمعية قبل نشرها في الكتالوج.
 * محمية بمفتاح x-admin-key؛ إن لم يُضبط ADMIN_KEY تظل مقفلة تمامًا.
 */
@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    @Inject(ListSubmissionsUseCase)
    private readonly listSubmissions: ListSubmissionsUseCase,
    @Inject(ReviewSubmissionUseCase)
    private readonly reviewSubmission: ReviewSubmissionUseCase,
  ) {}

  @Get('submissions')
  async list(@Query('status') status?: string): Promise<SubmissionsListResponse> {
    const effectiveStatus = status === 'approved' || status === 'rejected' || status === 'pending'
      ? status
      : 'pending';
    return this.listSubmissions.execute({ status: effectiveStatus, limit: 100 });
  }

  @Post('submissions/:id/review')
  async review(@Param('id') id: string, @Body() body: unknown): Promise<SubmissionDto> {
    const dto = ReviewSubmissionDtoSchema.parse(body);
    return this.reviewSubmission.execute({ id, ...dto });
  }
}
