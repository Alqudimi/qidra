/**
 * محرك المطبخ النقي — القلب الحسابي المشترك بين الخادم والمتصفح والاختبارات.
 * لا يعرف شيئًا عن NestJS ولا عن قواعد البيانات ولا عن HTTP: مدخلات وخروجات صرفة.
 *
 * محركان:
 *  1) مطابقة مخزن الغذاء: «ماذا أطبخ بما عندي؟» — تغطية المكونات مع بدائل موثقة.
 *  2) تحجيم الوصفة: من عدد أفراد إلى آخر، بسياسة تقريب مفهومة وموثقة.
 */
import {
  SUBSTITUTION_GROUPS,
  UNIT_MAP,
  type UnitSlug,
} from './constants';

/* ============ أشكال البيانات النقية ============ */

/** كمية مكوّن: قيمة بوحدة، أو null إن كان المكوّن «حسب الذوق». */
export interface Amount {
  readonly value: number;
  readonly unit: UnitSlug;
}

/** متطلب مكوّن في وصفة: المكوّن وكميته وهل هو اختياري. */
export interface IngredientRequirement {
  readonly ingredient: string;
  readonly amount: Amount | null;
  readonly optional: boolean;
}

/** وصفة بصيغة المحرك النقي — نفس شكل بذرة الكتالوج المستخدم في الخادم والمتصفح. */
export interface RecipeSeed {
  readonly slug: string;
  readonly title: string;
  readonly servings: number;
  readonly ingredients: readonly IngredientRequirement[];
}

/* ============ محرك مطابقة مخزن الغذاء ============ */

/** فهرس مجموعات البدل: مكون → أعضاء مجموعته الآخرين. */
const SUBSTITUTES_BY_INGREDIENT: Readonly<Record<string, ReadonlySet<string>>> = (() => {
  const index: Record<string, ReadonlySet<string>> = {};
  for (const group of SUBSTITUTION_GROUPS) {
    for (const member of group) {
      index[member] = new Set(group.filter((other) => other !== member));
    }
  }
  return index;
})();

/** وزن المطابقة: تامة = 1، عبر بديل = 0.75 (البدل ليس مطابقة كاملة أبدًا). */
export const EXACT_MATCH_WEIGHT = 1;
export const SUBSTITUTE_MATCH_WEIGHT = 0.75;
/** كل مجموعة اختيارية مطابقة تضيف مكافأة صغيرة على الدرجة (سقف 0.1). */
export const OPTIONAL_BONUS_CAP = 0.1;

export interface PantryMatchResult {
  /** مكونات مطابقة تمامًا (موجودة في المخزن). */
  readonly exact: readonly string[];
  /** مكونات مطابقة عبر بديل مقبول. */
  readonly substituted: readonly string[];
  /** المكوّنات الإلزامية الغائبة — قائمة التسوق. */
  readonly missingRequired: readonly string[];
  /** المكوّنات الاختيارية الغائبة (لا تمنع الطبخ). */
  readonly missingOptional: readonly string[];
  /** عدد المكوّنات الإلزامية في الوصفة. */
  readonly requiredCount: number;
  /** تغطية الإلزامي: 0 إلى 1 (وزن البدل 0.75). */
  readonly coverage: number;
  /** الدرجة النهائية: التغطية + مكافأة الاختياري المطابق، بسقف 1. */
  readonly score: number;
}

/** خريطة مخزن المستخدم إلى مجموعة بحث سريعة، مع تجاهل المكرر والمجهول. */
export function normalizePantry(pantry: readonly string[]): ReadonlySet<string> {
  return new Set(
    pantry
      .filter((item) => typeof item === 'string' && item.trim().length > 0)
      .map((item) => item.trim()),
  );
}

/**
 * مطابقة وصفة واحدة مع المخزن.
 * قاعدة البدل: المكوّن يُطابق إن وجد نفسه أو أحد أعضاء مجموعة بدله في المخزن.
 * المكوّن «حسب الذوق» (كمية null) يُطابق دائمًا ولا يدخل في التغطية.
 */
export function matchRecipeToPantry(
  requirements: readonly IngredientRequirement[],
  pantry: readonly string[],
): PantryMatchResult {
  const available = normalizePantry(pantry);
  const exact: string[] = [];
  const substituted: string[] = [];
  const missingRequired: string[] = [];
  const missingOptional: string[] = [];

  let requiredWeight = 0;
  let requiredCount = 0;
  let optionalMatched = 0;
  let optionalCount = 0;

  for (const requirement of requirements) {
    // المكوّن «حسب الذوق» (كمية null) يطابق دائمًا ولا يُعدّ ولا يُدرج في أي قائمة.
    if (requirement.amount === null) {
      continue;
    }
    const substitutes = SUBSTITUTES_BY_INGREDIENT[requirement.ingredient];
    const isAvailable =
      available.has(requirement.ingredient) ||
      (substitutes ? [...substitutes].some((sub) => available.has(sub)) : false);

    if (requirement.optional) {
      optionalCount += 1;
      if (isAvailable) {
        optionalMatched += 1;
      } else {
        missingOptional.push(requirement.ingredient);
      }
      continue;
    }

    requiredCount += 1;
    if (isAvailable) {
      const isExact = available.has(requirement.ingredient);
      if (isExact) {
        exact.push(requirement.ingredient);
        requiredWeight += EXACT_MATCH_WEIGHT;
      } else {
        substituted.push(requirement.ingredient);
        requiredWeight += SUBSTITUTE_MATCH_WEIGHT;
      }
    } else {
      missingRequired.push(requirement.ingredient);
    }
  }

  const coverage = requiredCount === 0 ? 1 : requiredWeight / requiredCount;
  const optionalBonus =
    optionalCount === 0 ? 0 : (optionalMatched / optionalCount) * OPTIONAL_BONUS_CAP;
  const score = Math.min(1, coverage + optionalBonus);

  return {
    exact,
    substituted,
    missingRequired,
    missingOptional,
    requiredCount,
    coverage: clamp01(coverage),
    score: clamp01(score),
  };
}

/** اقتراح واحد من محرك «ماذا أطبخ؟»: وصفة + نتيجة مطابقتها — عام للحفاظ على نوع الوصفة الأصلي. */
export interface PantrySuggestion<T extends RecipeSeed = RecipeSeed> {
  readonly recipe: T;
  readonly match: PantryMatchResult;
}

/** ترتيب حتمي: الدرجة تنازليًا، ثم الإلزامي الأقل غيابًا، ثم المكونات الأقل، ثم الاسم. */
export function rankSuggestions<T extends RecipeSeed>(
  recipes: readonly T[],
  pantry: readonly string[],
): readonly PantrySuggestion<T>[] {
  const suggestions = recipes.map((recipe) => ({
    recipe,
    match: matchRecipeToPantry(recipe.ingredients, pantry),
  }));
  return suggestions.sort((a, b) => {
    if (b.match.score !== a.match.score) {
      return b.match.score - a.match.score;
    }
    if (a.match.missingRequired.length !== b.match.missingRequired.length) {
      return a.match.missingRequired.length - b.match.missingRequired.length;
    }
    if (a.recipe.ingredients.length !== b.recipe.ingredients.length) {
      return a.recipe.ingredients.length - b.recipe.ingredients.length;
    }
    return a.recipe.slug.localeCompare(b.recipe.slug, 'ar');
  });
}

/** سطر قائمة التسوق: مكوّن غائب وكمية الوصفات التي تحتاجه من القائمة المختارة. */
export interface ShoppingListItem {
  readonly ingredient: string;
  readonly neededIn: number;
}

/**
 * قائمة تسوق موحدة من قائمة اقتراحات: اتحاد الإلزامي الغائب،
 * مرتبة بعدد الوصفات المحتاجة تنازليًا ثم بالاسم لأي ترتيب حتمي.
 */
export function buildShoppingList(
  suggestions: readonly PantrySuggestion[],
): readonly ShoppingListItem[] {
  const counts = new Map<string, number>();
  for (const suggestion of suggestions) {
    for (const ingredient of suggestion.match.missingRequired) {
      counts.set(ingredient, (counts.get(ingredient) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([ingredient, neededIn]) => ({ ingredient, neededIn }))
    .sort((a, b) => {
      if (b.neededIn !== a.neededIn) {
        return b.neededIn - a.neededIn;
      }
      return a.ingredient.localeCompare(b.ingredient, 'ar');
    });
}

/* ============ محرك تحجيم الوصفة ============ */

/**
 * التقريب المفهوم — سياسة موثقة تمنع «0.83 ملعقة» في واجهة الطاهي:
 * - المكوّنات بالعد (بيض، حبات، فصوص): أقرب عدد صحيح مع سقف أدنى 1 (لا يوجد نصف بيضة).
 * - الأوزان (غرام/كيلوغرام): أقل من 0.5 → أقرب ربع، أقل من 5 → أقرب نصف،
 *   أقل من 30 → أقرب عدد صحيح، وفوق ذلك → أقرب خمسة.
 * - الحجوم (كوب/ملعقة): أقل من 3 → أقرب ربع، أقل من 10 → أقرب نصف،
 *   أقل من 30 → أقرب عدد صحيح، وفوق ذلك → أقرب خمسة.
 * الصفر المستدير يُرفع إلى ¼ لأن مكوّنًا مدرجًا في الوصفة لا يختفي لأن الأفراد قلوا.
 */
export function friendlyRound(kind: (typeof UNIT_MAP)[UnitSlug]['kind'], raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) {
    return 0;
  }
  if (kind === 'piece') {
    return Math.max(1, Math.round(raw));
  }
  const quarterBreak = kind === 'weight' ? 0.5 : 3;
  let rounded: number;
  if (raw < quarterBreak) {
    rounded = Math.round(raw * 4) / 4;
  } else if (raw < 10) {
    rounded = Math.round(raw * 2) / 2;
  } else if (raw < 30) {
    rounded = Math.round(raw);
  } else {
    rounded = Math.round(raw / 5) * 5;
  }
  return rounded > 0 ? rounded : 0.25;
}

/** عامل التحجيم من عدد أفراد الوصفة الأصلي إلى المطلوب (متطابق الأعداد = 1). */
export function scaleFactorFor(originalServings: number, desiredServings: number): number {
  if (originalServings <= 0) {
    return 1;
  }
  return desiredServings / originalServings;
}

/** تحجيم كمية واحدة بسياسة التقريب المفهوم؛ «حسب الذوق» يبقى حسب الذوق. */
export function scaleAmount(amount: Amount, factor: number): Amount {
  const unit = UNIT_MAP[amount.unit];
  const raw = amount.value * factor;
  return {
    value: unit ? friendlyRound(unit.kind, raw) : friendlyRound('volume', raw),
    unit: amount.unit,
  };
}

/** متطلب محجم: الكمية تتحجيم و«حسب الذوق» تبقى كما هي. */
export interface ScaledRequirement extends IngredientRequirement {
  /** الكمية الأصلية كما وردت في الوصفة المرجعية (لعرض الفرق). */
  readonly originalAmount: Amount | null;
}

/** وصفة محجمة كاملة: المكوّنات بعامل واحد والخطوات كما هي والوقت لا يتحجيم خطيًا. */
export interface ScaledRecipe {
  readonly slug: string;
  readonly title: string;
  readonly originalServings: number;
  readonly servings: number;
  readonly factor: number;
  readonly ingredients: readonly ScaledRequirement[];
}

/**
 * تحجيم وصفة كاملة إلى عدد أفراد جديد.
 * ملاحظة عمدية: زمن الطهي لا يتحجيم خطيًا (قدرة أكبر تسخن بطيء مختلف) —
 * لذلك يخرج المحرك الزمن الأصلي دون مساس والمسؤولية على واجهة العرض.
 */
export function scaleRecipe(recipe: RecipeSeed, desiredServings: number): ScaledRecipe {
  const factor = scaleFactorFor(recipe.servings, desiredServings);
  return {
    slug: recipe.slug,
    title: recipe.title,
    originalServings: recipe.servings,
    servings: desiredServings,
    factor,
    ingredients: recipe.ingredients.map((requirement) => ({
      ...requirement,
      originalAmount: requirement.amount,
      amount: requirement.amount ? scaleAmount(requirement.amount, factor) : null,
    })),
  };
}

function clamp01(value: number): number {
  if (Number.isNaN(value)) {
    return 0;
  }
  return Math.max(0, Math.min(1, value));
}
