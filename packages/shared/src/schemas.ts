/**
 * عقود قِدرة المشتركة (Zod) — المصدر الوحيد للحقيقة لأشكال الطلب والاستجابة.
 * نفس المخططات تُستخدم للتحقق في الخادم وللتوثيق والعرض في الواجهة.
 */
import { z } from 'zod';
import {
  CUISINE_REGIONS,
  DEFAULT_SERVINGS,
  DIFFICULTIES,
  INGREDIENT_CATEGORIES,
  PANTRY_MAX_ITEMS,
  PANTRY_SUGGESTIONS_DEFAULT,
  PANTRY_SUGGESTIONS_MAX,
  RECIPES_LIST_DEFAULT_LIMIT,
  RECIPES_LIST_MAX_LIMIT,
  RECIPE_DESCRIPTION_MAX,
  RECIPE_STEPS_MAX,
  RECIPE_STEP_MAX_LENGTH,
  RECIPE_TITLE_MAX,
  REVIEW_NOTE_MAX,
  SERVINGS_MAX,
  SERVINGS_MIN,
  SUBMISSION_AUTHOR_NAME_MAX,
  SUBMISSION_DESCRIPTION_MAX,
  SUBMISSION_DESCRIPTION_MIN,
  SUBMISSION_INGREDIENTS_MAX,
  SUBMISSION_INGREDIENTS_MIN,
  SUBMISSION_STEPS_MAX,
  SUBMISSION_STEP_MAX_LENGTH,
  SUBMISSION_TITLE_MAX,
  SUBMISSION_TITLE_MIN,
  UNIT_SLUGS,
} from './constants';

/* ============ مخططات أساسية ============ */

export const RecipeCategorySchema = z.enum(['main', 'breakfast', 'soups', 'breads-sweets', 'drinks']);
export type RecipeCategoryDto = z.infer<typeof RecipeCategorySchema>;

export const CuisineRegionSchema = z.enum(CUISINE_REGIONS);
export type CuisineRegionDto = z.infer<typeof CuisineRegionSchema>;

export const DifficultySchema = z.enum(DIFFICULTIES);
export type DifficultyDto = z.infer<typeof DifficultySchema>;

export const IngredientCategorySchema = z.enum(INGREDIENT_CATEGORIES);
export type IngredientCategoryDto = z.infer<typeof IngredientCategorySchema>;

export const UnitSlugSchema = z.enum(UNIT_SLUGS);
export type UnitSlugDto = z.infer<typeof UnitSlugSchema>;

/** كمية مكوّن — null تعني «حسب الذوق». */
export const AmountSchema = z.object({
  value: z.number().positive().max(10_000),
  unit: UnitSlugSchema,
});
export type AmountDto = z.infer<typeof AmountSchema>;

export const IngredientRequirementSchema = z.object({
  ingredient: z.string().min(1).max(64),
  amount: AmountSchema.nullable(),
  optional: z.boolean().default(false),
});
export type IngredientRequirementDto = z.infer<typeof IngredientRequirementSchema>;

/* ============ المكوّن ============ */

export const IngredientDtoSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  category: IngredientCategorySchema,
  note: z.string().nullable(),
});
export type IngredientDto = z.infer<typeof IngredientDtoSchema>;

export const IngredientsListResponseSchema = z.object({
  ingredients: z.array(IngredientDtoSchema),
  total: z.number().int().nonnegative(),
});
export type IngredientsListResponse = z.infer<typeof IngredientsListResponseSchema>;

/* ============ الوصفة ============ */

export const RecipeDtoSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1).max(RECIPE_TITLE_MAX),
  description: z.string().min(1).max(RECIPE_DESCRIPTION_MAX),
  category: RecipeCategorySchema,
  region: CuisineRegionSchema,
  difficulty: DifficultySchema,
  prepMinutes: z.number().int().nonnegative().max(720),
  cookMinutes: z.number().int().nonnegative().max(1440),
  servings: z.number().int().min(SERVINGS_MIN).max(SERVINGS_MAX),
  ingredients: z.array(IngredientRequirementSchema).min(1),
  steps: z.array(z.string().min(1).max(RECIPE_STEP_MAX_LENGTH)).min(1).max(RECIPE_STEPS_MAX),
  /** مصدر الوصفة: مرجعية مُدارَة بالشيفرة أم وصفة مجتمعية معتمدة. */
  source: z.enum(['seed', 'community']),
  authorName: z.string().nullable(),
});
export type RecipeDto = z.infer<typeof RecipeDtoSchema>;

/**
 * ملخص الوصفة في القوائم — يشمل المكونات كاملة عن قصد: قائمة الوصفات نفسها
 * هي ما يشغّل محرك «ماذا أطبخ؟» في المتصفح دون اتصال، فالوزن الصغير مقصود.
 */
export const RecipeSummaryDtoSchema = RecipeDtoSchema;
export type RecipeSummaryDto = z.infer<typeof RecipeSummaryDtoSchema>;

export const RecipesListResponseSchema = z.object({
  recipes: z.array(RecipeSummaryDtoSchema),
  total: z.number().int().nonnegative(),
});
export type RecipesListResponse = z.infer<typeof RecipesListResponseSchema>;

export const ListRecipesQuerySchema = z.object({
  category: RecipeCategorySchema.optional(),
  region: CuisineRegionSchema.optional(),
  difficulty: DifficultySchema.optional(),
  source: z.enum(['seed', 'community']).optional(),
  q: z.string().max(80).optional(),
  limit: z.coerce.number().int().min(1).max(RECIPES_LIST_MAX_LIMIT).default(RECIPES_LIST_DEFAULT_LIMIT),
});
export type ListRecipesQuery = z.infer<typeof ListRecipesQuerySchema>;

/* ============ التحجيم ============ */

export const ScaleQuerySchema = z.object({
  servings: z.coerce.number().int().min(SERVINGS_MIN).max(SERVINGS_MAX),
});
export type ScaleQuery = z.infer<typeof ScaleQuerySchema>;

export const ScaledRequirementDtoSchema = z.object({
  ingredient: z.string().min(1),
  /** الكمية المحجمة — null تعني «حسب الذوق». */
  amount: AmountSchema.nullable(),
  /** الكمية الأصلية المرجعية قبل التحجيم. */
  originalAmount: AmountSchema.nullable(),
  optional: z.boolean(),
  /** نص عربي جاهز للعرض: «كوبان ونصف» — منسق بمحرك التنسيق المشترك. */
  displayAr: z.string(),
});
export type ScaledRequirementDto = z.infer<typeof ScaledRequirementDtoSchema>;

export const ScaledRecipeResponseSchema = z.object({
  slug: z.string(),
  title: z.string(),
  originalServings: z.number().int().min(SERVINGS_MIN).max(SERVINGS_MAX),
  servings: z.number().int().min(SERVINGS_MIN).max(SERVINGS_MAX),
  factor: z.number().positive(),
  servingsLabelAr: z.string(),
  ingredients: z.array(ScaledRequirementDtoSchema),
});
export type ScaledRecipeResponse = z.infer<typeof ScaledRecipeResponseSchema>;

/* ============ محرك «ماذا أطبخ بما عندي؟» ============ */

export const PantryRequestSchema = z.object({
  pantry: z.array(z.string().min(1).max(64)).max(PANTRY_MAX_ITEMS),
  category: RecipeCategorySchema.optional(),
  region: CuisineRegionSchema.optional(),
  limit: z.coerce.number().int().min(1).max(PANTRY_SUGGESTIONS_MAX).default(PANTRY_SUGGESTIONS_DEFAULT),
});
export type PantryRequest = z.infer<typeof PantryRequestSchema>;

export const MissingIngredientDtoSchema = z.object({
  slug: z.string(),
  name: z.string(),
});
export type MissingIngredientDto = z.infer<typeof MissingIngredientDtoSchema>;

export const PantrySuggestionDtoSchema = z.object({
  recipeSlug: z.string(),
  title: z.string(),
  description: z.string(),
  category: RecipeCategorySchema,
  region: CuisineRegionSchema,
  difficulty: DifficultySchema,
  prepMinutes: z.number().int().nonnegative(),
  cookMinutes: z.number().int().nonnegative(),
  servings: z.number().int().min(SERVINGS_MIN).max(SERVINGS_MAX),
  source: z.enum(['seed', 'community']),
  requiredCount: z.number().int().nonnegative(),
  coverage: z.number().min(0).max(1),
  score: z.number().min(0).max(1),
  /** أسماء المكوّنات المطابقة عبر بديل — تُعرض للمستخدم بلون مختلف. */
  substitutedNames: z.array(z.string()),
  missingRequired: z.array(MissingIngredientDtoSchema),
  missingOptional: z.array(MissingIngredientDtoSchema),
});
export type PantrySuggestionDto = z.infer<typeof PantrySuggestionDtoSchema>;

export const ShoppingListItemDtoSchema = z.object({
  slug: z.string(),
  name: z.string(),
  /** كم وصفة من الاقتراحات المعروضة تحتاج هذا المكوّن. */
  neededIn: z.number().int().positive(),
});
export type ShoppingListItemDto = z.infer<typeof ShoppingListItemDtoSchema>;

export const PantryResponseSchema = z.object({
  pantrySize: z.number().int().nonnegative(),
  suggestions: z.array(PantrySuggestionDtoSchema),
  shoppingList: z.array(ShoppingListItemDtoSchema),
});
export type PantryResponse = z.infer<typeof PantryResponseSchema>;

/* ============ الوصفات المجتمعية ============ */

export const SubmitRecipeDtoSchema = z.object({
  title: z.string().min(SUBMISSION_TITLE_MIN).max(SUBMISSION_TITLE_MAX),
  description: z.string().min(SUBMISSION_DESCRIPTION_MIN).max(SUBMISSION_DESCRIPTION_MAX),
  category: RecipeCategorySchema,
  region: CuisineRegionSchema,
  difficulty: DifficultySchema,
  servings: z.number().int().min(SERVINGS_MIN).max(SERVINGS_MAX).default(DEFAULT_SERVINGS),
  ingredients: z.array(IngredientRequirementSchema).min(SUBMISSION_INGREDIENTS_MIN).max(SUBMISSION_INGREDIENTS_MAX),
  steps: z
    .array(z.string().min(1).max(SUBMISSION_STEP_MAX_LENGTH))
    .min(1)
    .max(SUBMISSION_STEPS_MAX),
  authorName: z.string().max(SUBMISSION_AUTHOR_NAME_MAX).optional(),
});
export type SubmitRecipeDto = z.infer<typeof SubmitRecipeDtoSchema>;

export const SubmissionDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: RecipeCategorySchema,
  region: CuisineRegionSchema,
  difficulty: DifficultySchema,
  servings: z.number().int().min(SERVINGS_MIN).max(SERVINGS_MAX),
  authorName: z.string().nullable(),
  status: z.enum(['pending', 'approved', 'rejected']),
  createdAt: z.string(),
  reviewedAt: z.string().nullable(),
  reviewNote: z.string().nullable(),
  /** يُعيَّن عند الاعتماد فقط: وصفة المجتمع تدخل الكتالوج بمعرف ثابت. */
  assignedSlug: z.string().nullable(),
});
export type SubmissionDto = z.infer<typeof SubmissionDtoSchema>;

export const SubmissionsListResponseSchema = z.object({
  submissions: z.array(SubmissionDtoSchema),
  total: z.number().int().nonnegative(),
});
export type SubmissionsListResponse = z.infer<typeof SubmissionsListResponseSchema>;

export const ReviewSubmissionDtoSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reviewNote: z.string().max(REVIEW_NOTE_MAX).optional(),
});
export type ReviewSubmissionDto = z.infer<typeof ReviewSubmissionDtoSchema>;

/* ============ الوصفة المجتمعية المعتمدة كوصفة ============ */

export const CommunityRecipeDtoSchema = z.object({
  submissionId: z.string(),
  recipe: RecipeDtoSchema,
});
export type CommunityRecipeDto = z.infer<typeof CommunityRecipeDtoSchema>;

export const CommunityRecipesResponseSchema = z.object({
  recipes: z.array(CommunityRecipeDtoSchema),
  total: z.number().int().nonnegative(),
});
export type CommunityRecipesResponse = z.infer<typeof CommunityRecipesResponseSchema>;

/* ============ الاستجابات العامة ============ */

export const HealthResponseSchema = z.object({
  status: z.string(),
  version: z.string(),
  uptimeSeconds: z.number().int().nonnegative(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const MetaResponseSchema = z.object({
  name: z.string(),
  version: z.string(),
  recipesSeed: z.number().int().nonnegative(),
  recipesCommunity: z.number().int().nonnegative(),
  ingredients: z.number().int().nonnegative(),
  pendingSubmissions: z.number().int().nonnegative(),
});
export type MetaResponse = z.infer<typeof MetaResponseSchema>;
