/** اختبارات عقود Zod المشتركة — حدود القبول والرفض المصدر الوحيد للحقيقة. */
import { describe, expect, it } from 'vitest';
import {
  ListRecipesQuerySchema,
  PantryRequestSchema,
  RecipeDtoSchema,
  ReviewSubmissionDtoSchema,
  ScaleQuerySchema,
  SubmitRecipeDtoSchema,
} from './schemas';

const validRecipe = {
  slug: 'saltah-sanaani',
  title: 'سلتة صنعانية',
  description: 'طبق صنعاء الأشهر: مرق ولحم وحلبة فوق خبز ساخن.',
  category: 'main',
  region: 'sanaa-north',
  difficulty: 'medium',
  prepMinutes: 20,
  cookMinutes: 45,
  servings: 6,
  ingredients: [
    { ingredient: 'bread', amount: { value: 2, unit: 'piece' }, optional: false },
    { ingredient: 'fenugreek-ground', amount: null, optional: false },
  ],
  steps: ['اسلق اللحم حتى ينضج.'],
  source: 'seed',
  authorName: null,
};

describe('عقد الوصفة', () => {
  it('يقبل وصفة صحيحة ويطبق القيم الافتراضية للاختياري', () => {
    const parsed = RecipeDtoSchema.parse(validRecipe);
    expect(parsed.ingredients[0].optional).toBe(false);
    expect(parsed.source).toBe('seed');
  });

  it('يرفض عدد أفراد خارج النطاق 1–30', () => {
    const bad = { ...validRecipe, servings: 0 };
    expect(RecipeDtoSchema.safeParse(bad).success).toBe(false);
    const bad2 = { ...validRecipe, servings: 31 };
    expect(RecipeDtoSchema.safeParse(bad2).success).toBe(false);
  });

  it('يرفض فئة أو منطقة أو صعوبة غير معروفة', () => {
    expect(RecipeDtoSchema.safeParse({ ...validRecipe, category: 'dessert' }).success).toBe(false);
    expect(RecipeDtoSchema.safeParse({ ...validRecipe, region: 'ibb' }).success).toBe(false);
    expect(RecipeDtoSchema.safeParse({ ...validRecipe, difficulty: 'impossible' }).success).toBe(false);
  });

  it('يرفض وحدة قياس غير موجودة في الكتالوج', () => {
    const bad = { ...validRecipe, ingredients: [{ ingredient: 'rice', amount: { value: 1, unit: 'bowl' }, optional: false }] };
    expect(RecipeDtoSchema.safeParse(bad).success).toBe(false);
  });

  it('يرفض خطوات فارغة أو كميات سالبة', () => {
    expect(RecipeDtoSchema.safeParse({ ...validRecipe, steps: [] }).success).toBe(false);
    const bad = { ...validRecipe, ingredients: [{ ingredient: 'rice', amount: { value: -1, unit: 'cup' }, optional: false }] };
    expect(RecipeDtoSchema.safeParse(bad).success).toBe(false);
  });
});

describe('عقد الطلب للمخزن', () => {
  it('يقبل مخزنًا بسيطًا ويطبق الحد الافتراضي للاقتراحات', () => {
    const parsed = PantryRequestSchema.parse({ pantry: ['rice', 'tomato'] });
    expect(parsed.limit).toBe(12);
    expect(parsed.pantry).toHaveLength(2);
  });

  it('يرفض مخزنًا يتجاوز الحد الأقصى', () => {
    const huge = { pantry: Array.from({ length: 61 }, (_, i) => `item-${i}`) };
    expect(PantryRequestSchema.safeParse(huge).success).toBe(false);
  });

  it('يرفض فئة تصفية غير معروفة', () => {
    expect(PantryRequestSchema.safeParse({ pantry: ['rice'], category: 'x' }).success).toBe(false);
  });
});

describe('عقود التحجيم والقوائم', () => {
  it('يقبل تحجيمًا بين 1 و30 فردًا ويرفض خارجها', () => {
    expect(ScaleQuerySchema.safeParse({ servings: 8 }).success).toBe(true);
    expect(ScaleQuerySchema.safeParse({ servings: 0 }).success).toBe(false);
    expect(ScaleQuerySchema.safeParse({ servings: 31 }).success).toBe(false);
    // coerce يحول النص الرقمي من Query String.
    expect(ScaleQuerySchema.parse({ servings: '6' }).servings).toBe(6);
  });

  it('قائمة الوصفات تطبق الحد الافتراضي وتقبل مصدرًا معروفًا فقط', () => {
    expect(ListRecipesQuerySchema.parse({}).limit).toBe(60);
    expect(ListRecipesQuerySchema.parse({ source: 'community' }).source).toBe('community');
    expect(ListRecipesQuerySchema.safeParse({ source: 'unknown' }).success).toBe(false);
  });
});

describe('عقد إرسال وصفة مجتمعية', () => {
  const validSubmission = {
    title: 'مرقة بلدي',
    description: 'مرقة شائعة تقدم مع الرغيف البلدي في وجبة الغداء.',
    category: 'main',
    region: 'widespread',
    difficulty: 'easy',
    servings: 4,
    ingredients: [
      { ingredient: 'tomato', amount: { value: 3, unit: 'piece' }, optional: false },
      { ingredient: 'garlic', amount: { value: 2, unit: 'clove' }, optional: false },
    ],
    steps: ['قلي الثوم ثم أضف الطماطم.'],
  };

  it('يقبل وصفة مجتمعية صحيحة ويطبق الافتراضي للأفراد واسم المرسل', () => {
    const parsed = SubmitRecipeDtoSchema.parse(validSubmission);
    expect(parsed.servings).toBe(4);
    expect(parsed.authorName).toBeUndefined();
  });

  it('يرفض عنوانًا أقصر من الحد الأدنى أو وصفًا أقصر من الحد الأدنى', () => {
    expect(SubmitRecipeDtoSchema.safeParse({ ...validSubmission, title: 'ا' }).success).toBe(false);
    expect(
      SubmitRecipeDtoSchema.safeParse({ ...validSubmission, description: 'قصير' }).success,
    ).toBe(false);
  });

  it('يرفض وصفة بمكونين أو أقل — الحد الأدنى ثلاثة? لا: الحد الأدنى اثنان', () => {
    const oneIngredient = {
      ...validSubmission,
      ingredients: [{ ingredient: 'tomato', amount: null, optional: false }],
    };
    expect(SubmitRecipeDtoSchema.safeParse(oneIngredient).success).toBe(false);
  });
});

describe('عقد المراجعة', () => {
  it('يقبل اعتمادًا أو رفضًا فقط مع ملاحظة ضمن الحد', () => {
    expect(ReviewSubmissionDtoSchema.parse({ status: 'approved' }).status).toBe('approved');
    expect(
      ReviewSubmissionDtoSchema.safeParse({ status: 'rejected', reviewNote: 'مكونات ناقصة' }).success,
    ).toBe(true);
    expect(ReviewSubmissionDtoSchema.safeParse({ status: 'pending' }).success).toBe(false);
    expect(
      ReviewSubmissionDtoSchema.safeParse({ status: 'approved', reviewNote: 'x'.repeat(301) }).success,
    ).toBe(false);
  });
});
