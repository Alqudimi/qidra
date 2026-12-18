import type { SqliteConnection } from './sqlite-connection';

/**
 * مخطط قاعدة البيانات — idempotent بحيث يُنشئ الجداول مرة واحدة فقط.
 * الكتالوجات المرجعية (مكونات ووصفات مرجعية) خارج القاعدة عمدًا: هي بيانات منقّحة بالشيفرة،
 * والقاعدة تُستخدم حصرًا للبيانات التي يكتبها المستخدمون (وصفات مجتمعية مرسلة).
 */
const DDL = `
CREATE TABLE IF NOT EXISTS recipe_submissions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  region TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  servings INTEGER NOT NULL,
  ingredients_json TEXT NOT NULL,
  steps_json TEXT NOT NULL,
  author_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  review_note TEXT,
  assigned_slug TEXT,
  created_at TEXT NOT NULL,
  reviewed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_submissions_status
  ON recipe_submissions (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_slug
  ON recipe_submissions (assigned_slug);
`;

export function ensureSchema(connection: SqliteConnection): void {
  connection.exec(DDL);
}
