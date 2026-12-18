import type {
  CuisineRegion,
  Difficulty,
  IngredientCategory,
  RecipeCategory,
} from '@qidra/shared';
import type { IngredientRequirement } from '@qidra/shared';

/** كيان المكوّن — مرجع الكتالوج المستخدم في الوصفات والبحث. */
export interface Ingredient {
  readonly slug: string;
  readonly name: string;
  readonly category: IngredientCategory;
  readonly note: string | null;
}

/** كيان الوصفة — المرجعية المُدارة بالشيفرة أو وصفة مجتمعية معتمدة. */
export interface Recipe {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly category: RecipeCategory;
  readonly region: CuisineRegion;
  readonly difficulty: Difficulty;
  readonly prepMinutes: number;
  readonly cookMinutes: number;
  readonly servings: number;
  readonly ingredients: readonly IngredientRequirement[];
  readonly steps: readonly string[];
  readonly tags: readonly string[];
  readonly source: 'seed' | 'community';
  readonly authorName: string | null;
}

/** كيان وصفة مجتمعية مرسلة — بانتظار مراجعة بشرية قبل دخول الكتالوج. */
export interface RecipeSubmission {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: RecipeCategory;
  readonly region: CuisineRegion;
  readonly difficulty: Difficulty;
  readonly servings: number;
  readonly ingredients: readonly IngredientRequirement[];
  readonly steps: readonly string[];
  readonly authorName: string | null;
  readonly status: 'pending' | 'approved' | 'rejected';
  readonly createdAt: Date;
  readonly reviewedAt: Date | null;
  readonly reviewNote: string | null;
  /** يُعيَّن عند الاعتماد: وصفة المجتمع تدخل الكتالوج بمعرف ثابت. */
  readonly assignedSlug: string | null;
}

/** الوصفة قابلة للمراجعة فقط إذا كانت بانتظار المراجعة. */
export function isReviewable(submission: RecipeSubmission): boolean {
  return submission.status === 'pending';
}

/** تحويل وصفة مجتمعية معتمدة إلى كيان وصفة كامل بصيغة الكتالوج. */
export function submissionToRecipe(submission: RecipeSubmission): Recipe {
  return {
    slug: submission.assignedSlug ?? `community-${submission.id.slice(0, 8)}`,
    title: submission.title,
    description: submission.description,
    category: submission.category,
    region: submission.region,
    difficulty: submission.difficulty,
    prepMinutes: 15,
    cookMinutes: 45,
    servings: submission.servings,
    ingredients: submission.ingredients,
    steps: submission.steps,
    tags: ['مجتمعية'],
    source: 'community',
    authorName: submission.authorName,
  };
}
