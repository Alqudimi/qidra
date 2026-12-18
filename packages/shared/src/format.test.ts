/** اختبارات التنسيق العربي — قواعد الفصيلة: المفرد والمثنى والجمع والكسور. */
import { describe, expect, it } from 'vitest';
import {
  formatAmountAr,
  formatIngredientAr,
  formatMinutesAr,
  formatNumberAr,
  formatServingsAr,
  matchesArabicQuery,
  normalizeArabic,
} from './format';

describe('تنسيق الكميات العربية', () => {
  it('الكسور قبل المفرد: ربع ونصف وثلاثة أرباع', () => {
    expect(formatAmountAr({ value: 0.25, unit: 'cup' })).toBe('ربع كوب');
    expect(formatAmountAr({ value: 0.5, unit: 'tsp' })).toBe('نصف ملعقة صغيرة');
    expect(formatAmountAr({ value: 0.75, unit: 'cup' })).toBe('ثلاثة أرباع كوب');
  });

  it('المفرد والمثنى', () => {
    expect(formatAmountAr({ value: 1, unit: 'cup' })).toBe('كوب');
    expect(formatAmountAr({ value: 2, unit: 'cup' })).toBe('كوبان');
    expect(formatAmountAr({ value: 2, unit: 'tbsp' })).toBe('ملعقتان كبيرتان');
  });

  it('النصفان المركبان: كوب ونصف وكوبان ونصف', () => {
    expect(formatAmountAr({ value: 1.5, unit: 'cup' })).toBe('كوب ونصف');
    expect(formatAmountAr({ value: 2.5, unit: 'cup' })).toBe('كوبان ونصف');
    expect(formatAmountAr({ value: 1.5, unit: 'tbsp' })).toBe('ملعقة كبيرة ونصف');
  });

  it('جمع العدد للقيم 3–10 والمفرد بعد 11', () => {
    expect(formatAmountAr({ value: 3, unit: 'tbsp' })).toBe('3 ملاعق كبيرة');
    expect(formatAmountAr({ value: 6, unit: 'piece' })).toBe('6 حبات');
    expect(formatAmountAr({ value: 10, unit: 'clove' })).toBe('10 فصوص');
    expect(formatAmountAr({ value: 12, unit: 'clove' })).toBe('12 فص');
    expect(formatAmountAr({ value: 500, unit: 'g' })).toBe('500 غرام');
    expect(formatAmountAr({ value: 11, unit: 'piece' })).toBe('11 حبة');
  });

  it('الأوزان الكبيرة والأعداد غير الصحيحة فوق 3', () => {
    expect(formatAmountAr({ value: 1.5, unit: 'kg' })).toBe('كيلوغرام ونصف');
    expect(formatAmountAr({ value: 3.5, unit: 'tbsp' })).toBe('3.5 ملاعق كبيرة');
    expect(formatAmountAr({ value: 4.25, unit: 'cup' })).toBe('4.25 أكواب');
    expect(formatAmountAr({ value: 12.5, unit: 'cup' })).toBe('12.5 كوب');
  });

  it('وحدة غير معروفة لا تكسر التنسيق', () => {
    expect(formatAmountAr({ value: 2, unit: 'cay' as never })).toBe('2 cay');
  });
});

describe('سطر المكوّن وعدد الأفراد', () => {
  it('سطر كامل مع الاختياري وحسب الذوق', () => {
    expect(formatIngredientAr('حلبة مطحونة', { value: 2, unit: 'tbsp' }, false)).toBe(
      'حلبة مطحونة — ملعقتان كبيرتان',
    );
    expect(formatIngredientAr('بيض مسلوق', { value: 3, unit: 'piece' }, true)).toBe(
      'بيض مسلوق — 3 حبات (اختياري)',
    );
    expect(formatIngredientAr('ملح', null, false)).toBe('ملح — حسب الذوق');
  });

  it('صيغ عدد الأفراد', () => {
    expect(formatServingsAr(1)).toBe('فرد واحد');
    expect(formatServingsAr(2)).toBe('فردان');
    expect(formatServingsAr(6)).toBe('6 أفراد');
    expect(formatServingsAr(12)).toBe('12 فردًا');
  });
});

describe('تنسيق الزمن', () => {
  it('الدقائق والساعة والساعتان وجمع الساعات', () => {
    expect(formatMinutesAr(45)).toBe('45 دقيقة');
    expect(formatMinutesAr(60)).toBe('ساعة واحدة');
    expect(formatMinutesAr(90)).toBe('ساعة و30 دقيقة');
    expect(formatMinutesAr(120)).toBe('ساعتان');
    expect(formatMinutesAr(135)).toBe('ساعتان و15 دقيقة');
    expect(formatMinutesAr(180)).toBe('3 ساعات');
    expect(formatMinutesAr(240)).toBe('4 ساعات');
    expect(formatMinutesAr(650)).toBe('10 ساعات و50 دقيقة');
  });
});

describe('تطبيع البحث العربي', () => {
  it('يوحد الهمزات والتاء المربوطة ويقص التشكيل', () => {
    expect(normalizeArabic('شورِبَة العَدِس')).toBe(normalizeArabic('شوربة العدس'));
    expect(normalizeArabic('أرز')).toBe(normalizeArabic('ارز'));
    expect(normalizeArabic('سلتة')).toBe(normalizeArabic('سلته'));
  });

  it('البحث المطبّع يجد الوصفة رغم الاختلاف الهمزي والتشكيلي', () => {
    expect(matchesArabicQuery('زربيان عدني باللحم', 'اللحم')).toBe(true);
    expect(matchesArabicQuery('سلتة صنعانية', 'سلته')).toBe(true);
    expect(matchesArabicQuery('بنت الصحن', 'صحن')).toBe(true);
    expect(matchesArabicQuery('شربة عدس', 'دجاج')).toBe(false);
    expect(matchesArabicQuery('أي نص', '')).toBe(true);
  });
});

describe('تنسيق الأرقام', () => {
  it('يقتطع الأصفار اللاحقة', () => {
    expect(formatNumberAr(2.5)).toBe('2.5');
    expect(formatNumberAr(2)).toBe('2');
    expect(formatNumberAr(3.25)).toBe('3.25');
  });
});
