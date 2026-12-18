import type { IngredientCategory } from '@qidra/shared';

/**
 * كتالوج المكونات اليمنية المرجعي — بيانات مُدارة بالشيفرة تتبع مراجعة الشيفرة
 * وليس جدول قاعدة بيانات، تمامًا كسياسة كتالوجات المرجعية في هذه العائلة من المشاريع.
 * إضافة أو تصويب مكون يجري عبر مساهمة عادية تُراجع بشرًا.
 */
export interface IngredientSeed {
  readonly slug: string;
  readonly name: string;
  readonly category: IngredientCategory;
  readonly note?: string;
}

export const INGREDIENT_SEEDS: readonly IngredientSeed[] = [
  // الحبوب والنشويات
  { slug: 'rice', name: 'أرز', category: 'grains', note: 'أرز بسمتي أو محلي' },
  { slug: 'flour', name: 'دقيق', category: 'grains', note: 'دقيق قمح أبيض' },
  { slug: 'bread', name: 'خبز', category: 'grains', note: 'خبز تنور أو رغيف بلدي' },
  // البقوليات
  { slug: 'fava-beans', name: 'فول', category: 'legumes', note: 'فول مدمس مطبوخ' },
  { slug: 'lentils', name: 'عدس', category: 'legumes' },
  // اللحوم والأسماك
  { slug: 'lamb', name: 'لحم غنم', category: 'meat-fish' },
  { slug: 'beef', name: 'لحم بقري', category: 'meat-fish' },
  { slug: 'chicken', name: 'دجاج', category: 'meat-fish' },
  { slug: 'fish', name: 'سمك', category: 'meat-fish', note: 'سمك طازج مقطع' },
  // الألبان والبيض
  { slug: 'egg', name: 'بيض', category: 'dairy-eggs' },
  { slug: 'yogurt', name: 'زبادي', category: 'dairy-eggs' },
  // الخضروات والفواكه
  { slug: 'onion', name: 'بصل', category: 'vegetables' },
  { slug: 'tomato', name: 'طماطم', category: 'vegetables' },
  { slug: 'potato', name: 'بطاطا', category: 'vegetables' },
  { slug: 'garlic', name: 'ثوم', category: 'vegetables' },
  { slug: 'green-chili', name: 'فلفل حار', category: 'vegetables' },
  { slug: 'lemon', name: 'ليمون', category: 'vegetables' },
  // الأعشاب والورقيات
  { slug: 'mint', name: 'نعنع طازج', category: 'herbs' },
  { slug: 'cilantro', name: 'كزبرة خضراء', category: 'herbs' },
  // التوابل والبهارات
  { slug: 'salt', name: 'ملح', category: 'spices' },
  { slug: 'black-pepper', name: 'فلفل أسود', category: 'spices' },
  { slug: 'cumin', name: 'كمون', category: 'spices' },
  { slug: 'turmeric', name: 'كركم', category: 'spices' },
  { slug: 'cardamom', name: 'حبهان', category: 'spices', note: 'هيل — بهار اليمن الأساسي' },
  { slug: 'cloves', name: 'قرنفل', category: 'spices' },
  { slug: 'cinnamon', name: 'قرفة', category: 'spices' },
  { slug: 'coriander-ground', name: 'كزبرة ناشفة', category: 'spices' },
  { slug: 'fenugreek-ground', name: 'حلبة مطحونة', category: 'spices', note: 'نجم السلتة والبقول' },
  { slug: 'lemon-dried', name: 'ليمون أسود', category: 'spices', note: 'قافعي — يوضع كاملًا في الأرز' },
  // الزيوت والسمن
  { slug: 'samn', name: 'سمن بلدي', category: 'fats-oils', note: 'سمن حيواني أصفر' },
  { slug: 'oil', name: 'زيت نباتي', category: 'fats-oils' },
  // المحليات
  { slug: 'sugar', name: 'سكر', category: 'sweeteners' },
  { slug: 'honey', name: 'عسل', category: 'sweeteners', note: 'عسل سدر يمني إن توفر' },
  // معلبات وأخرى
  { slug: 'tomato-paste', name: 'معجون طماطم', category: 'others' },
  { slug: 'meat-broth', name: 'مرق لحم', category: 'others', note: 'شوربة اللحم الجاهزة' },
  { slug: 'water', name: 'ماء', category: 'others' },
  { slug: 'yeast', name: 'خميرة فورية', category: 'others' },
  { slug: 'black-tea', name: 'شاي أسود', category: 'others' },
  { slug: 'vinegar', name: 'خل', category: 'others' },
];
