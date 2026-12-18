/** اختبارات دورة وصفات المجتمع الكاملة: إرسال → مراجعة → دخول الكتالوج → قفل إعادة المراجعة. */
import { describe, expect, it } from 'vitest';
import { SubmitRecipeUseCase } from './submit-recipe.use-case';
import { ReviewSubmissionUseCase } from './review-submission.use-case';
import { ListSubmissionsUseCase } from './list-submissions.use-case';
import { ListCommunityRecipesUseCase } from './list-community-recipes.use-case';
import { InMemorySubmissionRepository } from '../../infrastructure/persistence/memory/memory-submission.repository';
import { StaticIngredientRepository } from '../../infrastructure/persistence/static-ingredient.repository';
import { MergedRecipeRepository } from '../../infrastructure/persistence/merged-recipe.repository';
import { catalogSeedToRecipe } from '../mappers';
import { RECIPE_SEEDS } from '../../catalog/recipes';
import { INGREDIENT_SEEDS } from '../../catalog/ingredients';
import { FixedClock, SeqIdGenerator } from '../../testing/stubs';
import { RecordNotFoundError, SubmissionStateConflictError } from '../../domain/errors';
import type { SubmitRecipeDto } from '@qidra/shared';

const clock = new FixedClock(new Date('2026-12-18T08:00:00.000Z'));
const ids = new SeqIdGenerator();

const validDto: SubmitRecipeDto = {
  title: 'مرقة عدس بيضاء',
  description: 'وصفة بيوت وسط اليمن لمرقة العدس الأبيض الخفيفة مع الخبز البلدي.',
  category: 'soups',
  region: 'taiz-central',
  difficulty: 'easy',
  servings: 4,
  ingredients: [
    { ingredient: 'lentils', amount: { value: 1, unit: 'cup' }, optional: false },
    { ingredient: 'garlic', amount: { value: 2, unit: 'clove' }, optional: false },
    { ingredient: 'water', amount: { value: 1, unit: 'liter' }, optional: false },
  ],
  steps: ['اسلق العدس', 'أضف الثوم والتوابل', 'قدّم ساخنة'],
  authorName: 'مجربة من بيتنا',
};

function makeSetup(): {
  submissions: InMemorySubmissionRepository;
  submit: SubmitRecipeUseCase;
  review: ReviewSubmissionUseCase;
  list: ListSubmissionsUseCase;
  community: ListCommunityRecipesUseCase;
  recipes: MergedRecipeRepository;
} {
  const submissions = new InMemorySubmissionRepository();
  const ingredients = new StaticIngredientRepository(INGREDIENT_SEEDS);
  const submit = new SubmitRecipeUseCase(submissions, ingredients, clock, ids);
  const review = new ReviewSubmissionUseCase(submissions, clock);
  const list = new ListSubmissionsUseCase(submissions);
  const community = new ListCommunityRecipesUseCase(submissions);
  const recipes = new MergedRecipeRepository(
    RECIPE_SEEDS.map(catalogSeedToRecipe),
    () => Promise.resolve(submissions.listApprovedEntries().then((entries) => entries.map((entry) => entry.recipe))),
  );
  return { submissions, submit, review, list, community, recipes };
}

describe('إرسال وصفة مجتمعية', () => {
  it('يُنشئ إرسالًا بانتظار المراجعة بمعرف وزمن معلومين', async () => {
    const { submit } = makeSetup();
    const dto = await submit.execute(validDto);
    expect(dto.status).toBe('pending');
    expect(dto.assignedSlug).toBeNull();
    expect(dto.createdAt).toBe(clock.now().toISOString());
    expect(dto.authorName).toBe('مجربة من بيتنا');
  });

  it('يرفض مكونًا غير موجود في الكتالوج برسالة تسميه صراحة', async () => {
    const { submit } = makeSetup();
    const bad = {
      ...validDto,
      ingredients: [
        { ingredient: 'lentils', amount: null, optional: false },
        { ingredient: 'pasta-xyzz', amount: null, optional: false },
      ],
    };
    await expect(submit.execute(bad)).rejects.toThrow(RecordNotFoundError);
    await expect(submit.execute(bad)).rejects.toThrow('pasta-xyzz');
  });
});

describe('مراجعة وصفة مجتمعية', () => {
  it('الاعتماد يعيّن مسارًا ثابتًا وتدخل الوصفة الكتالوج المدمج فورًا', async () => {
    const { submit, review, recipes, community } = makeSetup();
    const dto = await submit.execute(validDto);
    const reviewed = await review.execute({ id: dto.id, status: 'approved' });
    expect(reviewed.status).toBe('approved');
    expect(reviewed.assignedSlug).toMatch(/^community-/);
    expect(reviewed.reviewedAt).toBe(clock.now().toISOString());

    const catalog = await recipes.list();
    const merged = catalog.find((recipe) => recipe.slug === reviewed.assignedSlug);
    expect(merged).toBeDefined();
    expect(merged?.source).toBe('community');
    expect(merged?.title).toBe(validDto.title);

    const publicList = await community.execute();
    expect(publicList.total).toBe(1);
    expect(publicList.recipes[0].recipe.title).toBe(validDto.title);
    expect(publicList.recipes[0].submissionId).toBe(dto.id);
  });

  it('الرفض يوثق الملاحظة ولا تدخل الوصفة الكتالوج', async () => {
    const { submit, review, recipes } = makeSetup();
    const dto = await submit.execute(validDto);
    const reviewed = await review.execute({
      id: dto.id,
      status: 'rejected',
      reviewNote: 'الخطوات ناقصة للمبتدئ',
    });
    expect(reviewed.status).toBe('rejected');
    expect(reviewed.reviewNote).toBe('الخطوات ناقصة للمبتدئ');
    expect(reviewed.assignedSlug).toBeNull();
    const catalog = await recipes.list();
    expect(catalog.some((recipe) => recipe.title === validDto.title)).toBe(false);
  });

  it('إعادة مراجعة وصفة مراجعة مسبقًا تُرفض 409', async () => {
    const { submit, review } = makeSetup();
    const dto = await submit.execute(validDto);
    await review.execute({ id: dto.id, status: 'approved' });
    await expect(review.execute({ id: dto.id, status: 'rejected' })).rejects.toThrow(
      SubmissionStateConflictError,
    );
  });

  it('مراجعة وصفة غير موجودة تُرفض 404', async () => {
    const { review } = makeSetup();
    await expect(review.execute({ id: 'ghost', status: 'approved' })).rejects.toThrow(
      RecordNotFoundError,
    );
  });

  it('قائمة المشرف تعزل بانتظار المراجعة افتراضيًا', async () => {
    const { submit, review, list } = makeSetup();
    const first = await submit.execute(validDto);
    await submit.execute({ ...validDto, title: 'وصفة أخرى بانتظار' });
    await review.execute({ id: first.id, status: 'approved' });
    const pending = await list.execute({ status: 'pending' });
    expect(pending.total).toBe(1);
    expect(pending.submissions[0].title).toBe('وصفة أخرى بانتظار');
    const approved = await list.execute({ status: 'approved' });
    expect(approved.total).toBe(1);
  });
});
