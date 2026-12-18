/**
 * ذاكرة التخزين المحلية (localStorage) — تعزل تفاصيل التخزين خلف واجهتين صغيرتين،
 * وتتحمل امتلاء المساحة أو تلف البيانات بصمت (التخزين المؤقت تحسين لا يعتمد عليه الصحة).
 */
const CACHE_PREFIX = 'qidra:cache:';

interface Snapshot<T> {
  data: T;
  fetchedAt: string;
}

export function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) {
      return null;
    }
    const snapshot = JSON.parse(raw) as Snapshot<T> | null;
    if (!snapshot || typeof snapshot !== 'object') {
      return null;
    }
    return snapshot.data;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, data: T): void {
  try {
    const snapshot: Snapshot<T> = { data, fetchedAt: new Date().toISOString() };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(snapshot));
  } catch {
    /* المساحة قد تكون ممتلئة أو التخزين معطلًا — نتجاهل بهدوء */
  }
}
