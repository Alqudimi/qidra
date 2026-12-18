/** اختبارات محرك المطبخ النقي — مطابقة المخزن والتحجيم، القلب الحسابي المشترك. */
import { describe, expect, it } from 'vitest';
import {
  buildShoppingList,
  friendlyRound,
  matchRecipeToPantry,
  normalizePantry,
  rankSuggestions,
  scaleAmount,
  scaleFactorFor,
  scaleRecipe,
} from './kitchen-engine';
import type { IngredientRequirement, RecipeSeed } from './kitchen-engine';

function req(ingredient: string, optional = false): IngredientRequirement {
  return { ingredient, amount: { value: 1, unit: 'cup' }, optional };
}

function taste(ingredient: string): IngredientRequirement {
  return { ingredient, amount: null, optional: false };
}

const saltah: RecipeSeed = {
  slug: 'saltah',
  title: 'سلتة',
  servings: 6,
  ingredients: [
    req('bread'),
    req('meat-broth'),
    req('lamb'),
    req('fenugreek-ground'),
    req('tomato'),
    req('egg', true),
    taste('salt'),
  ],
};

const asid: RecipeSeed = {
  slug: 'asid',
  title: 'عصيد',
  servings: 4,
  ingredients: [req('flour'), req('water'), req('samn'), taste('salt')],
};

const shorba: RecipeSeed = {
  slug: 'shorba-adas',
  title: 'شربة عدس',
  servings: 6,
  ingredients: [req('lentils'), req('onion'), req('tomato'), req('cumin'), req('water')],
};

describe('تطبيع المخزن', () => {
  it('يزيل الفراغ والمكرر ويتجاهل المدخلات الفارغة', () => {
    const pantry = normalizePantry([' tomato ', 'tomato', '', '  ', 'rice']);
    expect(pantry.size).toBe(2);
    expect(pantry.has('tomato')).toBe(true);
    expect(pantry.has('rice')).toBe(true);
  });
});

describe('مطابقة الوصفة بالمخزن', () => {
  it('مخزن كامل يعطي تغطية 1 ودرجة 1 مع حساب الاختياري', () => {
    const match = matchRecipeToPantry(saltah.ingredients, [
      'bread',
      'meat-broth',
      'lamb',
      'fenugreek-ground',
      'tomato',
      'egg',
    ]);
    expect(match.requiredCount).toBe(5);
    expect(match.coverage).toBe(1);
    expect(match.score).toBe(1);
    expect(match.exact).toHaveLength(5);
    expect(match.missingRequired).toHaveLength(0);
    expect(match.missingOptional).toHaveLength(0);
  });

  it('نقص مكوّن إلزامي واحد من خمسة يعطي تغطية 0.8', () => {
    const match = matchRecipeToPantry(saltah.ingredients, [
      'bread',
      'meat-broth',
      'lamb',
      'fenugreek-ground',
    ]);
    expect(match.coverage).toBeCloseTo(0.8, 10);
    expect(match.missingRequired).toEqual(['tomato']);
    // الاختياري الغائب يضيف مكافأة صغيرة على الدرجة لكن ليس على التغطية.
    expect(match.score).toBeCloseTo(0.8, 10);
    expect(match.missingOptional).toEqual(['egg']);
  });

  it('مخزن فارغ يعطي تغطية صفرًا ولا ينهار مع المكوّنات حسب الذوق', () => {
    const match = matchRecipeToPantry(saltah.ingredients, []);
    expect(match.coverage).toBe(0);
    expect(match.requiredCount).toBe(5);
    expect(match.missingRequired).toHaveLength(5);
  });

  it('المكوّن حسب الذوق يطابق دائمًا ولا يدخل في عدد الإلزامي', () => {
    const match = matchRecipeToPantry(asid.ingredients, ['flour', 'water', 'samn']);
    expect(match.requiredCount).toBe(3);
    expect(match.coverage).toBe(1);
    // الملح حسب الذوق مطابق لكنه غير معدود في الإلزامي.
    expect(match.exact).toHaveLength(3);
  });

  it('مطابقة عبر بديل موثق تحسب بوزن أخف من التامة', () => {
    // العصيد يطلب سمنًا — الزيت بديل موثق من مجموعة [samn, oil].
    const match = matchRecipeToPantry(asid.ingredients, ['flour', 'water', 'oil']);
    expect(match.substituted).toEqual(['samn']);
    expect(match.exact).toHaveLength(2);
    expect(match.coverage).toBeCloseTo((2 + 0.75) / 3, 10);
    expect(match.score).toBeCloseTo((2 + 0.75) / 3, 10);
  });

  it('الطماطم تُطابق معجون الطماطم كبديل بوزن أخف من التامة', () => {
    const withPaste = matchRecipeToPantry(shorba.ingredients, ['lentils', 'onion', 'tomato-paste', 'cumin', 'water']);
    expect(withPaste.substituted).toEqual(['tomato']);
    expect(withPaste.coverage).toBeCloseTo(0.95, 10);
  });

  it('النعنع الطازج والنعنع الناشف بدلان متبادلان في الاتجاهين', () => {
    const tea: IngredientRequirement[] = [req('black-tea'), req('mint')];
    expect(matchRecipeToPantry(tea, ['black-tea', 'mint-dried']).substituted).toEqual(['mint']);
    const teaDried: IngredientRequirement[] = [req('black-tea'), req('mint-dried')];
    expect(matchRecipeToPantry(teaDried, ['black-tea', 'mint']).substituted).toEqual(['mint-dried']);
  });
});

describe('ترتيب الاقتراحات', () => {
  it('يرتب بالدرجة تنازليًا ويحسم التعادل حتميًا بالاسم', () => {
    const ranked = rankSuggestions([shorba, saltah, asid], [
      'flour',
      'water',
      'samn',
      'lentils',
      'onion',
      'cumin',
    ]);
    // العصيد: السمن نفسه في المخزن — تغطية تامة 1.0.
    // الشربة: تنقصها الطماطم — (3 مطابق من 5) = 0.6. السلتة: صفر.
    expect(ranked[0].recipe.slug).toBe('asid');
    expect(ranked[1].recipe.slug).toBe('shorba-adas');
    expect(ranked[2].recipe.slug).toBe('saltah');
  });

  it('تعادل تام يحسم بأقل عدد مكونات ثم بالاسم', () => {
    const a: RecipeSeed = {
      slug: 'b-recipe',
      title: 'ب',
      servings: 4,
      ingredients: [req('flour'), req('water')],
    };
    const b: RecipeSeed = {
      slug: 'a-recipe',
      title: 'أ',
      servings: 4,
      ingredients: [req('flour'), req('water')],
    };
    const ranked = rankSuggestions([a, b], ['flour', 'water']);
    expect(ranked[0].recipe.slug).toBe('a-recipe');
    expect(ranked[1].recipe.slug).toBe('b-recipe');
  });
});

describe('قائمة التسوق', () => {
  it('توحد المكوّنات الغائبة وتحسب كم وصفة تحتاجها وترتب تنازليًا', () => {
    const ranked = rankSuggestions([saltah, shorba], []);
    const list = buildShoppingList(ranked);
    // الطماطم تحتاجها الوصفتان، والباقي وصفة واحدة.
    const tomato = list.find((item) => item.ingredient === 'tomato');
    expect(tomato?.neededIn).toBe(2);
    const singles = list.filter((item) => item.neededIn === 1);
    expect(singles.length).toBe(list.length - 1);
    for (let i = 1; i < list.length; i += 1) {
      expect(list[i - 1].neededIn).toBeGreaterThanOrEqual(list[i].neededIn);
    }
  });
});

describe('عامل التحجيم والتقريب المفهوم', () => {
  it('العامل نسبة الأفراد المطلوب إلى الأصلي', () => {
    expect(scaleFactorFor(4, 8)).toBe(2);
    expect(scaleFactorFor(6, 3)).toBeCloseTo(0.5, 12);
    expect(scaleFactorFor(4, 4)).toBe(1);
  });

  it('سياسة تقريب الحجوم: أرباع حتى 3، أنصاف حتى 10، أعداد حتى 30، خمسيات فوقها', () => {
    expect(friendlyRound('volume', 0.83)).toBe(0.75);
    expect(friendlyRound('volume', 1.4)).toBe(1.5);
    expect(friendlyRound('volume', 2.3)).toBe(2.25);
    expect(friendlyRound('volume', 5.2)).toBe(5);
    expect(friendlyRound('volume', 7.6)).toBe(7.5);
    expect(friendlyRound('volume', 14.4)).toBe(14);
    expect(friendlyRound('volume', 33)).toBe(35);
  });

  it('التقريب لا يسمح بصفر لمكوّن مدرج في الوصفة', () => {
    expect(friendlyRound('volume', 0.05)).toBe(0.25);
    expect(friendlyRound('weight', 0.1)).toBe(0.25);
  });

  it('المكوّنات بالعد تقرَّب لأقرب عدد صحيح بسقف أدنى 1', () => {
    expect(friendlyRound('piece', 0.5)).toBe(1);
    expect(friendlyRound('piece', 2.3)).toBe(2);
    expect(friendlyRound('piece', 3.6)).toBe(4);
    expect(friendlyRound('piece', 0)).toBe(0);
  });

  it('تحجيم كمية يحكم بنوع الوحدة — وزن يدور على خمسيات عند الكبير', () => {
    expect(scaleAmount({ value: 1, unit: 'kg' }, 2.3)).toEqual({ value: 2.5, unit: 'kg' });
    expect(scaleAmount({ value: 2, unit: 'tbsp' }, 0.75)).toEqual({ value: 1.5, unit: 'tbsp' });
  });
});

describe('تحجيم وصفة كاملة', () => {
  it('يحجيم المكونات بعامل واحد ويحفظ الأصل ويترك حسب الذوق كما هو', () => {
    const scaled = scaleRecipe(saltah, 12);
    expect(scaled.factor).toBe(2);
    expect(scaled.originalServings).toBe(6);
    expect(scaled.servings).toBe(12);
    const bread = scaled.ingredients.find((r) => r.ingredient === 'bread');
    expect(bread?.amount).toEqual({ value: 2, unit: 'cup' });
    expect(bread?.originalAmount).toEqual({ value: 1, unit: 'cup' });
    const salt = scaled.ingredients.find((r) => r.ingredient === 'salt');
    expect(salt?.amount).toBeNull();
    expect(salt?.originalAmount).toBeNull();
    const egg = scaled.ingredients.find((r) => r.ingredient === 'egg');
    // الاختياري يتحجم بعامل واحد كالإلزامي: 1 كوب × 2 = 2.
    expect(egg?.amount).toEqual({ value: 2, unit: 'cup' });
  });

  it('التحجيم للأسفل لا يفني المكوّن الصغير — يرفع إلى ربع على الأقل', () => {
    const scaled = scaleRecipe(asid, 1);
    expect(scaled.factor).toBeCloseTo(0.25, 12);
    const samn = scaled.ingredients.find((r) => r.ingredient === 'samn');
    expect(samn?.amount?.value).toBeGreaterThan(0);
  });
});
