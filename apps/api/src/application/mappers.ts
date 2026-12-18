import type { RecipeCatalogSeed } from '../catalog/recipes';
import type {
  Ingredient,
  Recipe,
  RecipeSubmission,
} from '../domain/entities';
import type {
  CommunityRecipeDto,
  IngredientDto,
  PantrySuggestionDto,
  RecipeDto,
  ScaledRecipeResponse,
  SubmissionDto,
} from '@qidra/shared';
import type { IngredientSeed } from '../catalog/ingredients';
import { formatIngredientAr, formatServingsAr } from '@qidra/shared';
import type { ScaledRecipe } from '@qidra/shared';

/**
 * دوال تحويل الكيانات إلى نماذج النقل (DTO) وبالعكس.
 * نقطة واحدة فقط تعرف شكل الاستجابة — أي تغيير في الشكل يظهر هنا أولًا.
 */
export function toIngredientDto(ingredient: Ingredient): IngredientDto {
  return {
    slug: ingredient.slug,
    name: ingredient.name,
    category: ingredient.category,
    note: ingredient.note,
  };
}

export function toRecipeDto(recipe: Recipe): RecipeDto {
  return {
    slug: recipe.slug,
    title: recipe.title,
    description: recipe.description,
    category: recipe.category,
    region: recipe.region,
    difficulty: recipe.difficulty,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    servings: recipe.servings,
    ingredients: recipe.ingredients.map((requirement) => ({
      ingredient: requirement.ingredient,
      amount: requirement.amount,
      optional: requirement.optional,
    })),
    steps: [...recipe.steps],
    source: recipe.source,
    authorName: recipe.authorName,
  };
}

/** تحويل وصفة الكتالوج إلى كيان الوصفة الكامل. */
export function catalogSeedToRecipe(seed: RecipeCatalogSeed): Recipe {
  return {
    slug: seed.slug,
    title: seed.title,
    description: seed.description,
    category: seed.category,
    region: seed.region,
    difficulty: seed.difficulty,
    prepMinutes: seed.prepMinutes,
    cookMinutes: seed.cookMinutes,
    servings: seed.servings,
    ingredients: seed.ingredients,
    steps: seed.steps,
    tags: seed.tags,
    source: 'seed',
    authorName: null,
  };
}

export function ingredientSeedToEntity(seed: IngredientSeed): Ingredient {
  return {
    slug: seed.slug,
    name: seed.name,
    category: seed.category,
    note: seed.note ?? null,
  };
}

/** وصفة محجمة إلى استجابة API مع نصوص عربية جاهزة للعرض. */
export function toScaledRecipeResponse(scaled: ScaledRecipe, names: Readonly<Record<string, string>>): ScaledRecipeResponse {
  return {
    slug: scaled.slug,
    title: scaled.title,
    originalServings: scaled.originalServings,
    servings: scaled.servings,
    factor: scaled.factor,
    servingsLabelAr: formatServingsAr(scaled.servings),
    ingredients: scaled.ingredients.map((requirement) => ({
      ingredient: requirement.ingredient,
      amount: requirement.amount,
      originalAmount: requirement.originalAmount,
      optional: requirement.optional,
      displayAr: formatIngredientAr(
        names[requirement.ingredient] ?? requirement.ingredient,
        requirement.amount,
        requirement.optional,
      ),
    })),
  };
}

export function toSubmissionDto(submission: RecipeSubmission): SubmissionDto {
  return {
    id: submission.id,
    title: submission.title,
    category: submission.category,
    region: submission.region,
    difficulty: submission.difficulty,
    servings: submission.servings,
    authorName: submission.authorName,
    status: submission.status,
    createdAt: submission.createdAt.toISOString(),
    reviewedAt: submission.reviewedAt?.toISOString() ?? null,
    reviewNote: submission.reviewNote,
    assignedSlug: submission.assignedSlug,
  };
}

export function toCommunityRecipeDto(submission: RecipeSubmission, recipe: Recipe): CommunityRecipeDto {
  return {
    submissionId: submission.id,
    recipe: toRecipeDto(recipe),
  };
}

export function toPantrySuggestionDto(
  recipe: Recipe,
  suggestion: {
    requiredCount: number;
    coverage: number;
    score: number;
    substitutedNames: readonly string[];
    missingRequired: readonly { slug: string; name: string }[];
    missingOptional: readonly { slug: string; name: string }[];
  },
): PantrySuggestionDto {
  return {
    recipeSlug: recipe.slug,
    title: recipe.title,
    description: recipe.description,
    category: recipe.category,
    region: recipe.region,
    difficulty: recipe.difficulty,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    servings: recipe.servings,
    source: recipe.source,
    requiredCount: suggestion.requiredCount,
    coverage: suggestion.coverage,
    score: suggestion.score,
    substitutedNames: [...suggestion.substitutedNames],
    missingRequired: [...suggestion.missingRequired],
    missingOptional: [...suggestion.missingOptional],
  };
}
