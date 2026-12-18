import type { ReviewSubmissionDto, SubmissionDto } from '@qidra/shared';
import { RecordNotFoundError, SubmissionStateConflictError } from '../../domain/errors';
import { isReviewable } from '../../domain/entities';
import type { SubmissionRepository } from '../../domain/repositories';
import type { Clock } from '../ports';
import { toSubmissionDto } from '../mappers';

export interface ReviewSubmissionInput extends ReviewSubmissionDto {
  readonly id: string;
}

/**
 * مراجعة وصفة مجتمعية — القفل الذي يحمي جودة المحتوى المجتمعي:
 * لا تدخل أي وصفة الكتالوج قبل قرار صريح اعتمادًا أو رفضًا مع دوّن الوقت والملاحظة.
 * الاعتماد يعيّن مسارًا ثابتًا للوصفة (slug) يظل مرجعها في الكتالوج.
 */
export class ReviewSubmissionUseCase {
  constructor(
    private readonly submissions: SubmissionRepository,
    private readonly clock: Clock,
  ) {}

  async execute(input: ReviewSubmissionInput): Promise<SubmissionDto> {
    const submission = await this.submissions.findById(input.id);
    if (!submission) {
      throw new RecordNotFoundError('الوصفة المرسلة');
    }
    if (!isReviewable(submission)) {
      throw new SubmissionStateConflictError(submission.id);
    }
    const assignedSlug =
      input.status === 'approved'
        ? `community-${submission.id.slice(0, 8)}`
        : submission.assignedSlug;
    const updated = await this.submissions.updateStatus(
      input.id,
      input.status,
      this.clock.now(),
      input.reviewNote?.trim() ? input.reviewNote.trim() : null,
      assignedSlug,
    );
    if (!updated) {
      throw new SubmissionStateConflictError(input.id);
    }
    const after = await this.submissions.findById(input.id);
    if (!after) {
      throw new RecordNotFoundError('الوصفة المرسلة');
    }
    return toSubmissionDto(after);
  }
}
