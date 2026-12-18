import { submissionToRecipe } from '../../../domain/entities';
import type { Recipe, RecipeSubmission } from '../../../domain/entities';
import type { SubmissionFilters, SubmissionRepository } from '../../../domain/repositories';
import type { IngredientRequirement } from '@qidra/shared';
import type { SqliteConnection } from './sqlite-connection';

interface SubmissionRow {
  id: string;
  title: string;
  description: string;
  category: string;
  region: string;
  difficulty: string;
  servings: number;
  ingredients_json: string;
  steps_json: string;
  author_name: string | null;
  status: string;
  review_note: string | null;
  assigned_slug: string | null;
  created_at: string;
  reviewed_at: string | null;
}

/**
 * مستودع الوصفات المجتمعية المتزامن مع SQLite — better-sqlite3 متزامن عمدًا
 * (سريع بلا طبقات وعد وعملية بملف واحد قابل للنسخ الاحتياطي بالنقل)،
 * ولهذا معفى هذا الملف من قاعدة require-await في إعداد ESLint (وثيقة في ARCHITECTURE.md).
 */
export class SqliteSubmissionRepository implements SubmissionRepository {
  private readonly insert;
  private readonly selectById;
  private readonly selectAll;
  private readonly updateStatement;
  private readonly selectApproved;
  private readonly countStatement;
  private readonly countPendingStatement;

  constructor(connection: SqliteConnection) {
    this.insert = connection.prepare(
      `INSERT INTO recipe_submissions
         (id, title, description, category, region, difficulty, servings,
          ingredients_json, steps_json, author_name, status, review_note, assigned_slug, created_at, reviewed_at)
       VALUES (@id, @title, @description, @category, @region, @difficulty, @servings,
          @ingredients_json, @steps_json, @author_name, @status, @review_note, @assigned_slug, @created_at, @reviewed_at)`,
    );
    this.selectById = connection.prepare('SELECT * FROM recipe_submissions WHERE id = ?');
    this.selectAll = connection.prepare(
      `SELECT * FROM recipe_submissions
       WHERE (@status IS NULL OR status = @status)
       ORDER BY created_at DESC
       LIMIT @limit`,
    );
    this.updateStatement = connection.prepare(
      `UPDATE recipe_submissions
       SET status = @status, reviewed_at = @reviewed_at, review_note = @review_note, assigned_slug = @assigned_slug
       WHERE id = @id AND status = 'pending'`,
    );
    this.selectApproved = connection.prepare(
      `SELECT * FROM recipe_submissions
       WHERE status = 'approved' AND assigned_slug IS NOT NULL
       ORDER BY created_at DESC`,
    );
    this.countStatement = connection.prepare('SELECT COUNT(*) AS total FROM recipe_submissions');
    this.countPendingStatement = connection.prepare(
      "SELECT COUNT(*) AS total FROM recipe_submissions WHERE status = 'pending'",
    );
  }

  async create(submission: RecipeSubmission): Promise<void> {
    this.insert.run(toRow(submission));
  }

  async findById(id: string): Promise<RecipeSubmission | null> {
    const row = this.selectById.get(id) as SubmissionRow | undefined;
    return row ? toSubmission(row) : null;
  }

  async list(filters: SubmissionFilters = {}): Promise<readonly RecipeSubmission[]> {
    const rows = this.selectAll.all({
      status: filters.status ?? null,
      limit: filters.limit ?? 200,
    }) as SubmissionRow[];
    return rows.map(toSubmission);
  }

  async updateStatus(
    id: string,
    status: 'approved' | 'rejected',
    reviewedAt: Date,
    reviewNote: string | null,
    assignedSlug: string | null,
  ): Promise<boolean> {
    return (
      this.updateStatement.run({
        id,
        status,
        reviewed_at: reviewedAt.toISOString(),
        review_note: reviewNote,
        assigned_slug: assignedSlug,
      }).changes > 0
    );
  }

  async listApprovedEntries(): Promise<
    readonly { submission: RecipeSubmission; recipe: Recipe }[]
  > {
    const rows = this.selectApproved.all() as SubmissionRow[];
    return rows
      .map(toSubmission)
      .map((submission) => ({ submission, recipe: submissionToRecipe(submission) }));
  }

  async count(): Promise<number> {
    const row = this.countStatement.get() as { total: number };
    return row.total;
  }

  async countByStatus(status: 'pending'): Promise<number> {
    // واجهة العقد تقبل حالة عامة، والقاعدة اليوم تحفظ وصفات المجتمع فقط — pending ثابتة هنا.
    void status;
    const row = this.countPendingStatement.get() as { total: number };
    return row.total;
  }
}

function toRow(submission: RecipeSubmission): Record<string, string | number | null> {
  return {
    id: submission.id,
    title: submission.title,
    description: submission.description,
    category: submission.category,
    region: submission.region,
    difficulty: submission.difficulty,
    servings: submission.servings,
    ingredients_json: JSON.stringify(submission.ingredients),
    steps_json: JSON.stringify(submission.steps),
    author_name: submission.authorName,
    status: submission.status,
    review_note: submission.reviewNote,
    assigned_slug: submission.assignedSlug,
    created_at: submission.createdAt.toISOString(),
    reviewed_at: submission.reviewedAt?.toISOString() ?? null,
  };
}

function toSubmission(row: SubmissionRow): RecipeSubmission {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category as RecipeSubmission['category'],
    region: row.region as RecipeSubmission['region'],
    difficulty: row.difficulty as RecipeSubmission['difficulty'],
    servings: row.servings,
    ingredients: JSON.parse(row.ingredients_json) as readonly IngredientRequirement[],
    steps: JSON.parse(row.steps_json) as readonly string[],
    authorName: row.author_name,
    status: row.status as RecipeSubmission['status'],
    createdAt: new Date(row.created_at),
    reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : null,
    reviewNote: row.review_note,
    assignedSlug: row.assigned_slug,
  };
}
