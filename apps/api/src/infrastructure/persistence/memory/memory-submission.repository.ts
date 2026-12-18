import type { Recipe, RecipeSubmission } from '../../../domain/entities';
import type { SubmissionFilters, SubmissionRepository } from '../../../domain/repositories';
import { submissionToRecipe } from '../../../domain/entities';

/**
 * مستودع الوصفات المجتمعية في الذاكرة — يُستخدم في الاختبارات وفي وضع PERSISTENCE=memory.
 * يثبت أن منطق الأعمال لا يعرف شيئًا عن SQLite.
 */
export class InMemorySubmissionRepository implements SubmissionRepository {
  private readonly records = new Map<string, RecipeSubmission>();

  async create(submission: RecipeSubmission): Promise<void> {
    this.records.set(submission.id, submission);
  }

  async findById(id: string): Promise<RecipeSubmission | null> {
    return this.records.get(id) ?? null;
  }

  async list(filters: SubmissionFilters = {}): Promise<readonly RecipeSubmission[]> {
    const all = [...this.records.values()];
    const filtered = filters.status
      ? all.filter((submission) => submission.status === filters.status)
      : all;
    return filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateStatus(
    id: string,
    status: 'approved' | 'rejected',
    reviewedAt: Date,
    reviewNote: string | null,
    assignedSlug: string | null,
  ): Promise<boolean> {
    const record = this.records.get(id);
    if (!record || record.status !== 'pending') {
      return false;
    }
    this.records.set(id, {
      ...record,
      status,
      reviewedAt,
      reviewNote,
      assignedSlug,
    });
    return true;
  }

  async listApprovedEntries(): Promise<readonly { submission: RecipeSubmission; recipe: Recipe }[]> {
    return [...this.records.values()]
      .filter((submission) => submission.status === 'approved' && submission.assignedSlug !== null)
      .sort((a, b) => (a.assignedSlug ?? '').localeCompare(b.assignedSlug ?? '', 'ar'))
      .map((submission) => ({ submission, recipe: submissionToRecipe(submission) }));
  }

  async count(): Promise<number> {
    return this.records.size;
  }

  async countByStatus(status: 'pending'): Promise<number> {
    let total = 0;
    for (const record of this.records.values()) {
      if (record.status === status) {
        total += 1;
      }
    }
    return total;
  }
}
