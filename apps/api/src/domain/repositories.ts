/** عقود المستودعات — عقود النطاق التي تُنفذها البنية التحتية (كتالوج ثابت وSQLite وذاكرة). */
import type { Ingredient, Recipe, RecipeSubmission } from './entities';

export interface IngredientRepository {
  list(): Promise<readonly Ingredient[]>;
  findBySlug(slug: string): Promise<Ingredient | null>;
  count(): Promise<number>;
}

export interface RecipeFilters {
  readonly category?: string;
  readonly region?: string;
  readonly difficulty?: string;
  readonly source?: 'seed' | 'community';
  /** بحث نصي مطبّع في العنوان والوصف — التطبيع العربي يتم في حالة الاستخدام. */
  readonly query?: string;
}

export interface RecipeRepository {
  list(filters?: RecipeFilters): Promise<readonly Recipe[]>;
  findBySlug(slug: string): Promise<Recipe | null>;
  count(): Promise<number>;
}

export interface SubmissionFilters {
  readonly status?: 'pending' | 'approved' | 'rejected';
  readonly limit?: number;
}

export interface SubmissionRepository {
  create(submission: RecipeSubmission): Promise<void>;
  findById(id: string): Promise<RecipeSubmission | null>;
  list(filters?: SubmissionFilters): Promise<readonly RecipeSubmission[]>;
  updateStatus(
    id: string,
    status: 'approved' | 'rejected',
    reviewedAt: Date,
    reviewNote: string | null,
    assignedSlug: string | null,
  ): Promise<boolean>;
  /** الوصفات المجتمعية المعتمدة بأزواجها (الإرسال الأصلي + صيغة الوصفة) — تدمج في كتالوج القراءة. */
  listApprovedEntries(): Promise<readonly { submission: RecipeSubmission; recipe: Recipe }[]>;
  count(): Promise<number>;
  countByStatus(status: 'pending'): Promise<number>;
}
