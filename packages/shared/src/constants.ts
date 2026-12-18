/**
 * ثوابت منصة قِدرة — القيم المشتركة بين الـ API والواجهة، مصدر واحد للحقيقة.
 * كل تسمية عربية تعرض في الواجهة تأتي من هنا كي لا تتناقض الطبقتان أبدًا.
 */

/** بادئة مسارات الـ API العامة. */
export const API_PREFIX = 'v1';
export const API_VERSION = 'v1';
export const APP_NAME_AR = 'قِدرة';
export const APP_VERSION = '0.1.0';
export const REPO_URL = 'https://github.com/Alqudimi/qidra';

/* ============ فئات الوصفات ============ */

export const RECIPE_CATEGORIES = ['main', 'breakfast', 'soups', 'breads-sweets', 'drinks'] as const;
export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number];

export const CATEGORY_LABELS_AR: Readonly<Record<RecipeCategory, string>> = {
  main: 'الأطباق الرئيسية',
  breakfast: 'الفطور',
  soups: 'الشوربات',
  'breads-sweets': 'الخبز والحلويات',
  drinks: 'المشروبات',
};

/* ============ مناطق المطبخ اليمني ============ */

/**
 * تقسيم ثقافي فضفاض للمطبخ اليمني — مرجعية مبدئية قابلة للتصويب المجتمعي.
 * الوصفات ذات الانتشار العام موسومة بشائعة بدل انتحار توطين غير موثق.
 */
export const CUISINE_REGIONS = [
  'sanaa-north',
  'hadramawt-east',
  'aden-south',
  'taiz-central',
  'widespread',
] as const;
export type CuisineRegion = (typeof CUISINE_REGIONS)[number];

export const REGION_LABELS_AR: Readonly<Record<CuisineRegion, string>> = {
  'sanaa-north': 'صنعاء والشمال',
  'hadramawt-east': 'حضرموت والشرق',
  'aden-south': 'عدن والجنوب',
  'taiz-central': 'تعز والوسط',
  widespread: 'شائعة في اليمن',
};

/* ============ مستويات الصعوبة ============ */

export const DIFFICULTIES = ['easy', 'medium', 'advanced'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const DIFFICULTY_LABELS_AR: Readonly<Record<Difficulty, string>> = {
  easy: 'سهل',
  medium: 'متوسط',
  advanced: 'متقدم',
};

/* ============ فئات المكونات ============ */

export const INGREDIENT_CATEGORIES = [
  'grains',
  'legumes',
  'meat-fish',
  'dairy-eggs',
  'vegetables',
  'herbs',
  'spices',
  'fats-oils',
  'sweeteners',
  'others',
] as const;
export type IngredientCategory = (typeof INGREDIENT_CATEGORIES)[number];

export const INGREDIENT_CATEGORY_LABELS_AR: Readonly<Record<IngredientCategory, string>> = {
  grains: 'الحبوب والنشويات',
  legumes: 'البقوليات',
  'meat-fish': 'اللحوم والأسماك',
  'dairy-eggs': 'الألبان والبيض',
  vegetables: 'الخضروات والفواكه',
  herbs: 'الأعشاب والورقيات',
  spices: 'التوابل والبهارات',
  'fats-oils': 'الزيوت والسمن',
  sweeteners: 'المحليات',
  others: 'معلبات وأخرى',
};

/* ============ وحدات القياس ============ */

/** نوع الوحدة يحدد سياسة التقريب عند التحجيم. */
export const UNIT_KINDS = ['volume', 'weight', 'piece', 'to-taste'] as const;
export type UnitKind = (typeof UNIT_KINDS)[number];

export const UNIT_SLUGS = [
  'cup',
  'tbsp',
  'tsp',
  'ml',
  'liter',
  'g',
  'kg',
  'piece',
  'clove',
  'bunch',
] as const;
export type UnitSlug = (typeof UNIT_SLUGS)[number];

export interface UnitDef {
  readonly slug: UnitSlug;
  readonly kind: UnitKind;
  /** صيغ الوحدة العربية: الواحدة والمثنى والجمع (ثلاثة فأكثر إلى عشرة). */
  readonly ar: { readonly one: string; readonly two: string; readonly many: string };
}

/** كتالوج الوحدات المرجعي — يتحكم بصيغ العربية وسياسة تقريب التحجيم. */
export const UNITS: readonly UnitDef[] = [
  { slug: 'cup', kind: 'volume', ar: { one: 'كوب', two: 'كوبان', many: 'أكواب' } },
  {
    slug: 'tbsp',
    kind: 'volume',
    ar: { one: 'ملعقة كبيرة', two: 'ملعقتان كبيرتان', many: 'ملاعق كبيرة' },
  },
  {
    slug: 'tsp',
    kind: 'volume',
    ar: { one: 'ملعقة صغيرة', two: 'ملعقتان صغيرتان', many: 'ملاعق صغيرة' },
  },
  { slug: 'ml', kind: 'volume', ar: { one: 'مليلتر', two: 'مليلتران', many: 'مليلترات' } },
  { slug: 'liter', kind: 'volume', ar: { one: 'لتر', two: 'لتران', many: 'لترات' } },
  { slug: 'g', kind: 'weight', ar: { one: 'غرام', two: 'غرامان', many: 'غرامات' } },
  { slug: 'kg', kind: 'weight', ar: { one: 'كيلوغرام', two: 'كيلوغرامان', many: 'كيلوغرامات' } },
  { slug: 'piece', kind: 'piece', ar: { one: 'حبة', two: 'حبتان', many: 'حبات' } },
  { slug: 'clove', kind: 'piece', ar: { one: 'فص', two: 'فصان', many: 'فصوص' } },
  { slug: 'bunch', kind: 'piece', ar: { one: 'ربطة', two: 'ربطتان', many: 'ربط' } },
];

export const UNIT_MAP: Readonly<Record<UnitSlug, UnitDef>> = Object.fromEntries(
  UNITS.map((unit) => [unit.slug, unit]),
) as Readonly<Record<UnitSlug, UnitDef>>;

/* ============ مجاميع البذل والبدائل ============ */

/**
 * مجموعات البدل المقبولة ثقافيًا — كل صفيف أعضاء متبادلة الوظيفة الطهوية.
 * المطابقة عبر مجموعة البدل تحسب بوزن أخف من المطابقة التامة (وثيقة في ARCHITECTURE.md).
 */
export const SUBSTITUTION_GROUPS: readonly (readonly string[])[] = [
  ['samn', 'oil'],
  ['tomato', 'tomato-paste'],
  ['mint', 'mint-dried'],
];

/* ============ حدود التحقق والحماية ============ */

/** أقصى عدد مكونات في مخزن المستخدم. */
export const PANTRY_MAX_ITEMS = 60;
/** أقصى عدد اقتراحات يعاد من محرك «ماذا أطبخ؟». */
export const PANTRY_SUGGESTIONS_MAX = 50;
export const PANTRY_SUGGESTIONS_DEFAULT = 12;

/** حدود وصفة مجتمعية مرسلة. */
export const SUBMISSION_TITLE_MAX = 80;
export const SUBMISSION_TITLE_MIN = 3;
export const SUBMISSION_DESCRIPTION_MAX = 400;
export const SUBMISSION_DESCRIPTION_MIN = 10;
export const SUBMISSION_STEPS_MAX = 14;
export const SUBMISSION_STEP_MAX_LENGTH = 400;
export const SUBMISSION_INGREDIENTS_MIN = 2;
export const SUBMISSION_INGREDIENTS_MAX = 20;
export const SUBMISSION_AUTHOR_NAME_MAX = 40;
export const REVIEW_NOTE_MAX = 300;

/** حدود عدد الأفراد في الوصفة والتحجيم. */
export const SERVINGS_MIN = 1;
export const SERVINGS_MAX = 30;
export const DEFAULT_SERVINGS = 4;

/** حدود قوائم القراءة. */
export const RECIPES_LIST_DEFAULT_LIMIT = 60;
export const RECIPES_LIST_MAX_LIMIT = 200;

/** أقصى طول لأقصر وصفة مرجعية (حماية عامة). */
export const RECIPE_TITLE_MAX = 80;
export const RECIPE_DESCRIPTION_MAX = 400;
export const RECIPE_STEPS_MAX = 14;
export const RECIPE_STEP_MAX_LENGTH = 400;
