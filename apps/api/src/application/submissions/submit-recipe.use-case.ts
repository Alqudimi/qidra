import type { IngredientRequirement, SubmitRecipeDto, SubmissionDto } from '@qidra/shared';
import { RecordNotFoundError } from '../../domain/errors';
import type { IngredientRepository, SubmissionRepository } from '../../domain/repositories';
import type { Clock, IdGenerator } from '../ports';
import { toSubmissionDto } from '../mappers';

/**
 * إرسال وصفة مجتمعية — تُحفظ «بانتظار المراجعة» ولا تدخل كتالوج القراءة
 * أبدًا قبل قرار مشرف صريح. كل مكون مرسل يجب أن يكون موجودًا في الكتالوج المرجعي،
 * فالمجتمع يوصف بالوصفات لا يخترع مكونات غامضة.
 */
export class SubmitRecipeUseCase {
  constructor(
    private readonly submissions: SubmissionRepository,
    private readonly ingredients: IngredientRepository,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  async execute(dto: SubmitRecipeDto): Promise<SubmissionDto> {
    const uniqueIngredients = [...new Set(dto.ingredients.map((requirement) => requirement.ingredient))];
    const missing: string[] = [];
    for (const slug of uniqueIngredients) {
      const exists = await this.ingredients.findBySlug(slug);
      if (!exists) {
        missing.push(slug);
      }
    }
    if (missing.length > 0) {
      throw new RecordNotFoundError(`المكونات غير المعروفة: ${missing.join('، ')}`);
    }

    const submission = {
      id: this.ids.next(),
      title: dto.title.trim(),
      description: dto.description.trim(),
      category: dto.category,
      region: dto.region,
      difficulty: dto.difficulty,
      servings: dto.servings,
      ingredients: normalizeIngredients(dto.ingredients),
      steps: dto.steps.map((step) => step.trim()).filter((step) => step.length > 0),
      authorName: dto.authorName?.trim() ? dto.authorName.trim() : null,
      status: 'pending' as const,
      createdAt: this.clock.now(),
      reviewedAt: null,
      reviewNote: null,
      assignedSlug: null,
    };

    await this.submissions.create(submission);
    return toSubmissionDto(submission);
  }
}

function normalizeIngredients(
  ingredients: readonly IngredientRequirement[],
): readonly IngredientRequirement[] {
  return ingredients.map((requirement) => ({
    ingredient: requirement.ingredient,
    amount: requirement.amount,
    optional: requirement.optional,
  }));
}
