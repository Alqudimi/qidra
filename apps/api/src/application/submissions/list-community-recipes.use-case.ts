import type { CommunityRecipesResponse } from '@qidra/shared';
import type { SubmissionRepository } from '../../domain/repositories';
import { toCommunityRecipeDto } from '../mappers';

/** الوصفات المجتمعية المعتمدة — أعضاء كاملون في الكتالوج بصيغة وصفة قياسية. */
export class ListCommunityRecipesUseCase {
  constructor(private readonly submissions: SubmissionRepository) {}

  async execute(): Promise<CommunityRecipesResponse> {
    const entries = await this.submissions.listApprovedEntries();
    return {
      recipes: entries.map((entry) => toCommunityRecipeDto(entry.submission, entry.recipe)),
      total: entries.length,
    };
  }
}
