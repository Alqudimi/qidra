import { Module, type Provider } from '@nestjs/common';
import {
  CLOCK,
  ID_GENERATOR,
  INGREDIENT_REPOSITORY,
  RECIPE_REPOSITORY,
  SUBMISSION_REPOSITORY,
} from './application/tokens';
import type { Clock, IdGenerator } from './application/ports';
import type {
  IngredientRepository,
  RecipeRepository,
  SubmissionRepository,
} from './domain/repositories';
import { ListIngredientsUseCase } from './application/ingredients/list-ingredients.use-case';
import { GetMetaUseCase } from './application/meta/get-meta.use-case';
import { GetRecipeUseCase } from './application/recipes/get-recipe.use-case';
import { ListRecipesUseCase } from './application/recipes/list-recipes.use-case';
import { ScaleRecipeUseCase } from './application/recipes/scale-recipe.use-case';
import { SuggestFromPantryUseCase } from './application/cook/suggest-from-pantry.use-case';
import { ListCommunityRecipesUseCase } from './application/submissions/list-community-recipes.use-case';
import { ListSubmissionsUseCase } from './application/submissions/list-submissions.use-case';
import { ReviewSubmissionUseCase } from './application/submissions/review-submission.use-case';
import { SubmitRecipeUseCase } from './application/submissions/submit-recipe.use-case';
import { CryptoIdGenerator } from './infrastructure/id/crypto-id-generator';
import { PersistenceModule } from './infrastructure/persistence/persistence.module';
import { RateLimiterService } from './infrastructure/rate-limit/rate-limiter.service';
import { SystemClock } from './infrastructure/time/system-clock';
import { AdminController } from './presentation/controllers/admin.controller';
import { CommunityController } from './presentation/controllers/community.controller';
import { CookController } from './presentation/controllers/cook.controller';
import { HealthController } from './presentation/controllers/health.controller';
import { MetaController } from './presentation/controllers/meta.controller';
import { RecipeController } from './presentation/controllers/recipe.controller';
import { RateLimitGuard } from './presentation/guards/rate-limit.guard';
import { DemoSeeder } from './bootstrap/demo-seeder';

/**
 * جذر التركيب — المكان الوحيد الذي يجمع فيه كل شيء.
 * حالات الاستخدام تُصنع بمصانع صريحة (لا تعرف أبدًا اسم NestJS)،
 * والمستودعات تأتي من وحدة الثبات حسب المحرك المختار في الإعدادات.
 */
const useCaseProviders: Provider[] = [
  {
    provide: ListIngredientsUseCase,
    useFactory: (ingredients: IngredientRepository) => new ListIngredientsUseCase(ingredients),
    inject: [INGREDIENT_REPOSITORY],
  },
  {
    provide: ListRecipesUseCase,
    useFactory: (recipes: RecipeRepository) => new ListRecipesUseCase(recipes),
    inject: [RECIPE_REPOSITORY],
  },
  {
    provide: GetRecipeUseCase,
    useFactory: (recipes: RecipeRepository) => new GetRecipeUseCase(recipes),
    inject: [RECIPE_REPOSITORY],
  },
  {
    provide: ScaleRecipeUseCase,
    useFactory: (recipes: RecipeRepository, ingredients: IngredientRepository) =>
      new ScaleRecipeUseCase(recipes, async () => {
        const map: Record<string, string> = {};
        for (const ingredient of await ingredients.list()) {
          map[ingredient.slug] = ingredient.name;
        }
        return map;
      }),
    inject: [RECIPE_REPOSITORY, INGREDIENT_REPOSITORY],
  },
  {
    provide: SuggestFromPantryUseCase,
    useFactory: (recipes: RecipeRepository, ingredients: IngredientRepository) =>
      new SuggestFromPantryUseCase(recipes, ingredients),
    inject: [RECIPE_REPOSITORY, INGREDIENT_REPOSITORY],
  },
  {
    provide: SubmitRecipeUseCase,
    useFactory: (
      submissions: SubmissionRepository,
      ingredients: IngredientRepository,
      clock: Clock,
      ids: IdGenerator,
    ) => new SubmitRecipeUseCase(submissions, ingredients, clock, ids),
    inject: [SUBMISSION_REPOSITORY, INGREDIENT_REPOSITORY, CLOCK, ID_GENERATOR],
  },
  {
    provide: ListSubmissionsUseCase,
    useFactory: (submissions: SubmissionRepository) => new ListSubmissionsUseCase(submissions),
    inject: [SUBMISSION_REPOSITORY],
  },
  {
    provide: ReviewSubmissionUseCase,
    useFactory: (submissions: SubmissionRepository, clock: Clock) =>
      new ReviewSubmissionUseCase(submissions, clock),
    inject: [SUBMISSION_REPOSITORY, CLOCK],
  },
  {
    provide: ListCommunityRecipesUseCase,
    useFactory: (submissions: SubmissionRepository) =>
      new ListCommunityRecipesUseCase(submissions),
    inject: [SUBMISSION_REPOSITORY],
  },
  {
    provide: GetMetaUseCase,
    useFactory: (
      ingredients: IngredientRepository,
      recipes: RecipeRepository,
      submissions: SubmissionRepository,
    ) => new GetMetaUseCase(ingredients, recipes, submissions),
    inject: [INGREDIENT_REPOSITORY, RECIPE_REPOSITORY, SUBMISSION_REPOSITORY],
  },
];

@Module({
  imports: [PersistenceModule],
  controllers: [
    HealthController,
    MetaController,
    RecipeController,
    CookController,
    CommunityController,
    AdminController,
  ],
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    { provide: ID_GENERATOR, useClass: CryptoIdGenerator },
    RateLimiterService,
    RateLimitGuard,
    DemoSeeder,
    ...useCaseProviders,
  ],
})
export class AppModule {}
