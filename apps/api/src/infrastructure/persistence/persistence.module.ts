import { Inject, Module, type OnModuleDestroy } from '@nestjs/common';
import { provideConfig } from '../../config/config.provider';
import type { AppConfig } from '../../config/config.provider';
import {
  APP_CONFIG,
  INGREDIENT_REPOSITORY,
  RECIPE_REPOSITORY,
  SUBMISSION_REPOSITORY,
} from '../../application/tokens';
import { catalogSeedToRecipe } from '../../application/mappers';
import { INGREDIENT_SEEDS } from '../../catalog/ingredients';
import { RECIPE_SEEDS } from '../../catalog/recipes';
import type { Recipe, RecipeSubmission } from '../../domain/entities';
import type { SubmissionRepository } from '../../domain/repositories';
import { InMemorySubmissionRepository } from './memory/memory-submission.repository';
import { MergedRecipeRepository } from './merged-recipe.repository';
import { StaticIngredientRepository } from './static-ingredient.repository';
import { SqliteConnection } from './sqlite/sqlite-connection';
import { SqliteSubmissionRepository } from './sqlite/sqlite-submission.repository';
import { ensureSchema } from './sqlite/sqlite-schema';

/** رمز اتصال SQLite — لا يُستخدم خارج هذه الوحدة. */
export const SQLITE_CONNECTION = Symbol('SQLITE_CONNECTION');

/**
 * جذر التركيب للثبات (Persistence) — يختار المحرك من الإعدادات:
 * SQLite في الإنتاج والذاكرة في الاختبارات، دون تغيير سطر واحد في منطق الأعمال.
 * الكتالوجات المرجعية ثابتة في كل الأوضاع لأنها بيانات منقّحة بالشيفرة،
 * والقاعدة تُستخدم حصرًا للبيانات المجتمعية التي يكتبها المستخدمون.
 */
@Module({
  providers: [
    {
      provide: APP_CONFIG,
      useFactory: provideConfig,
    },
    {
      provide: SQLITE_CONNECTION,
      useFactory: (config: AppConfig): SqliteConnection | null => {
        if (config.PERSISTENCE !== 'sqlite') {
          return null;
        }
        const connection = new SqliteConnection(config.DB_PATH);
        ensureSchema(connection);
        return connection;
      },
      inject: [APP_CONFIG],
    },
    {
      provide: INGREDIENT_REPOSITORY,
      useFactory: () => new StaticIngredientRepository(INGREDIENT_SEEDS),
    },
    {
      provide: SUBMISSION_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection
          ? new SqliteSubmissionRepository(connection)
          : new InMemorySubmissionRepository(),
      inject: [SQLITE_CONNECTION],
    },
    {
      provide: RECIPE_REPOSITORY,
      useFactory: (submissions: SubmissionRepository) => {
        const provider = async (): Promise<readonly Recipe[]> => {
          const entries: readonly {
            submission: RecipeSubmission;
            recipe: Recipe;
          }[] = await submissions.listApprovedEntries();
          return entries.map((entry) => entry.recipe);
        };
        return new MergedRecipeRepository(RECIPE_SEEDS.map(catalogSeedToRecipe), provider);
      },
      inject: [SUBMISSION_REPOSITORY],
    },
  ],
  exports: [APP_CONFIG, INGREDIENT_REPOSITORY, RECIPE_REPOSITORY, SUBMISSION_REPOSITORY],
})
export class PersistenceModule implements OnModuleDestroy {
  constructor(
    @Inject(SQLITE_CONNECTION)
    private readonly connection: SqliteConnection | null,
  ) {}

  onModuleDestroy(): void {
    this.connection?.close();
  }
}
