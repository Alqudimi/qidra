import type { SubmissionsListResponse } from '@qidra/shared';
import type { SubmissionFilters, SubmissionRepository } from '../../domain/repositories';
import { toSubmissionDto } from '../mappers';

/** قائمة الوصفات المرسلة للمشرف — تُقرأ بحالة واحدة عادة (بانتظار المراجعة). */
export class ListSubmissionsUseCase {
  constructor(private readonly submissions: SubmissionRepository) {}

  async execute(filters: SubmissionFilters = {}): Promise<SubmissionsListResponse> {
    const all = await this.submissions.list(filters);
    const limited = all.slice(0, filters.limit ?? 100);
    return {
      submissions: limited.map(toSubmissionDto),
      total: limited.length,
    };
  }
}
