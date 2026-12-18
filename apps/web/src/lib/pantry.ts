/**
 * مخزن الغذاء المحلي — جوهر «ماذا أطبخ؟» دون اتصال.
 * قائمة مكونات المستخدم تُحفظ في الجهاز وتعمل بلا شبكة،
 * والمحرك النقي المشترك يحسب الاقتراحات في المتصفح نفسه.
 */
import { PANTRY_MAX_ITEMS } from '@qidra/shared';

const PANTRY_KEY = 'qidra:pantry';

/** قراءة المخزن الحالي — بيانات تالفة تُهمل بهدوء. */
export function readPantry(): string[] {
  try {
    const raw = localStorage.getItem(PANTRY_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is string => typeof item === 'string' && item.length > 0);
  } catch {
    return [];
  }
}

export function writePantry(pantry: readonly string[]): void {
  try {
    localStorage.setItem(PANTRY_KEY, JSON.stringify(pantry.slice(0, PANTRY_MAX_ITEMS)));
  } catch {
    /* المساحة ممتلئة أو التخزين معطل — نتجاهل بهدوء */
  }
}

export function togglePantryItem(item: string): string[] {
  const current = readPantry();
  const exists = current.includes(item);
  const next = exists ? current.filter((entry) => entry !== item) : [...current, item];
  writePantry(next);
  return next;
}
