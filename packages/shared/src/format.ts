/**
 * دوال التنسيق العربية — الطبقة الوحيدة التي تحول الكميات والأرقام إلى نص عربي مقروء.
 * تعمل في الخادم والواجهة بنفس النتيجة، وتحكم قواعد الفصيلة:
 * المفرد والمثنى وجمع العدد (3–10) والمفرد بعد 11، وكسور الربع والنصف والثلاثة أرباع.
 */
import { UNIT_MAP } from './constants';
import { type Amount, friendlyRound } from './kitchen-engine';

/** كسور الكميات الشائعة بأسمائها العربية قبل الوحدة المفردة. */
const FRACTION_AR: Readonly<Record<string, string>> = {
  '0.25': 'ربع',
  '0.5': 'نصف',
  '0.75': 'ثلاثة أرباع',
};

/** تنسيق كمية إلى نص عربي: «كوبان ونصف»، «ربع ملعقة صغيرة»، «3 ملاعق كبيرة»، «500 غرام». */
export function formatAmountAr(amount: Amount): string {
  const unit = UNIT_MAP[amount.unit];
  if (!unit) {
    return `${amount.value} ${amount.unit}`;
  }
  const v = amount.value;
  // كسور الربع والنصف والثلاثة أرباع قبل المفرد: «ربع كوب»، «نصف كوب».
  const fractionName = FRACTION_AR[String(v)];
  if (fractionName && v < 1) {
    return `${fractionName} ${unit.ar.one}`;
  }
  if (v === 1) {
    return unit.ar.one;
  }
  // 1.5 و2.5 بصيغة «كوب ونصف» و«كوبان ونصف».
  if (v === 1.5) {
    return `${unit.ar.one} ونصف`;
  }
  if (v === 2.5) {
    return `${unit.ar.two} ونصف`;
  }
  if (v === 2) {
    return unit.ar.two;
  }
  if (Number.isInteger(v)) {
    // جمع العدد للقيم 3–10، ومفرد بعد 11 — قاعدة الفصيلة العربية.
    return v >= 3 && v <= 10 ? `${v} ${unit.ar.many}` : `${v} ${unit.ar.one}`;
  }
  // كسور أخرى فوق 3: صيغة عشرية مقروءة مع الصيغة الجمعية أو المفردة بقاعدة العدد.
  const noun = v >= 3 && v < 11 ? unit.ar.many : unit.ar.one;
  return `${formatNumberAr(v)} ${noun}`;
}

/** تنسيق رقم عشري عربي: يقتطع الأصفار اللاحقة (2.5 يبقى 2.5 و2.0 يصير 2). */
export function formatNumberAr(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return String(rounded);
}

/** سطر مكوّن كامل: «حلبة مطحونة — ملعقتان كبيرتان» مع وسم الاختياري. */
export function formatIngredientAr(
  name: string,
  amount: Amount | null,
  optional: boolean,
): string {
  const quantity = amount ? formatAmountAr(amount) : 'حسب الذوق';
  const suffix = optional ? ' (اختياري)' : '';
  return `${name} — ${quantity}${suffix}`;
}

/** تنسيق عدد الأفراد: «فرد واحد»، «فردان»، «4 أفراد»، «12 فردًا». */
export function formatServingsAr(servings: number): string {
  if (servings === 1) {
    return 'فرد واحد';
  }
  if (servings === 2) {
    return 'فردان';
  }
  if (servings >= 3 && servings <= 10) {
    return `${servings} أفراد`;
  }
  return `${servings} فردًا`;
}

/** تنسيق زمن الطهي: «45 دقيقة»، «ساعة واحدة»، «ساعة ونصف»، «ساعتان و15 دقيقة»، «4 ساعات». */
export function formatMinutesAr(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes} دقيقة`;
  }
  if (hours === 1) {
    return minutes === 0 ? 'ساعة واحدة' : `ساعة و${minutes} دقيقة`;
  }
  if (hours === 2) {
    return minutes === 0 ? 'ساعتان' : `ساعتان و${minutes} دقيقة`;
  }
  const hoursText = hours <= 10 ? `${hours} ساعات` : `${hours} ساعة`;
  return minutes === 0 ? hoursText : `${hoursText} و${minutes} دقيقة`;
}

/**
 * تطبيع النص العربي للبحث: إزالة التشكيل وتوحيد الألف والهمزات والتاء المربوطة والألف المقصورة،
 * كي يجد «الأحد» من «احد» و«شوربة» من «شورِبَة». نفس الدالة في الخادم والمتصفح.
 */
export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '') // التشكيل والتطويل
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim()
    .toLowerCase();
}

/** بحث عربي مطبَّع: هل يحوي النص المصطلح البحثي بعد التطبيع؟ */
export function matchesArabicQuery(text: string, query: string): boolean {
  const normalizedQuery = normalizeArabic(query);
  if (normalizedQuery.length === 0) {
    return true;
  }
  return normalizeArabic(text).includes(normalizedQuery);
}

/** تقريب كمية لأغراض العرض عند تعديل الأفراد يدويًا في الواجهة — نفس سياسة المحرك. */
export function previewScaledAmount(amount: Amount, factor: number): Amount {
  const unit = UNIT_MAP[amount.unit];
  const raw = amount.value * factor;
  return {
    value: unit ? friendlyRound(unit.kind, raw) : friendlyRound('volume', raw),
    unit: amount.unit,
  };
}
