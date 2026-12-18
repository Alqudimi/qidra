/**
 * طابور الوصفات المؤجلة — جوهر العمل دون اتصال للمحتوى المجتمعي.
 * كل وصفة تُكتب دون شبكة تُحفظ محليًا، ثم يُعاد إرسالها
 * بالترتيب عند توفر الاتصال، فلا يخسر الطاهي وصفته مهما انقطعت الشبكة.
 */
import type { SubmitRecipeDto } from '@qidra/shared';
import { qidraApi } from './api';

export interface PendingSubmission {
  readonly submission: SubmitRecipeDto;
  readonly queuedAt: string;
}

const QUEUE_KEY = 'qidra:pending-submissions';
const MAX_PENDING = 20;

/** قراءة الطابور الحالي — بيانات تالفة تُهمل بهدوء. */
export function readPending(): readonly PendingSubmission[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isPendingSubmission);
  } catch {
    return [];
  }
}

export function pendingCount(): number {
  return readPending().length;
}

export function pushPending(submission: SubmitRecipeDto): void {
  try {
    const queue = [...readPending(), { submission, queuedAt: new Date().toISOString() }].slice(
      -MAX_PENDING,
    );
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    /* المساحة ممتلئة — نتجاهل؛ الإرسال الفردي قابل لإعادة المحاولة يدويًا */
  }
}

/** إعادة إرسال الوصفات المؤجلة بالترتيب — تتوقف عند أول فشل لتُحاول لاحقًا. */
export async function syncPendingSubmissions(): Promise<{ synced: number; remaining: number }> {
  const queue = readPending();
  let synced = 0;
  for (const entry of queue) {
    try {
      await qidraApi.submitRecipe(entry.submission);
      synced += 1;
    } catch {
      break;
    }
  }
  if (synced > 0) {
    removeFirst(synced);
  }
  return { synced, remaining: queue.length - synced };
}

function removeFirst(count: number): void {
  try {
    const queue = [...readPending()];
    queue.splice(0, count);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    /* نتجاهل بصمت */
  }
}

function isPendingSubmission(value: unknown): value is PendingSubmission {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as { submission?: unknown; queuedAt?: unknown };
  if (
    typeof record.queuedAt !== 'string' ||
    typeof record.submission !== 'object' ||
    record.submission === null
  ) {
    return false;
  }
  const submission = record.submission as {
    title?: unknown;
    ingredients?: unknown;
    steps?: unknown;
  };
  return (
    typeof submission.title === 'string' &&
    submission.title.length > 0 &&
    Array.isArray(submission.ingredients) &&
    Array.isArray(submission.steps)
  );
}
