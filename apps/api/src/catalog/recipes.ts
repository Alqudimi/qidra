import type { CuisineRegion, Difficulty, RecipeCategory } from '@qidra/shared';
import type { IngredientRequirement } from '@qidra/shared';

/**
 * كتالوج الوصفات اليمنية المرجعي — نسخ مرجعية أساسية مُدارة بالشيفرة.
 * مبدأ الأمانة المعلن في README: هذه «نقطة انطلاق» تنتظر إثراء وتصويب المجتمع،
 * فالوصفة المنزلية تختلف بيتًا عن بيت، والملاحظات الإقليمية مكتوبة بحذر دون انتحار توطين غير موثق.
 */
export interface RecipeCatalogSeed {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly category: RecipeCategory;
  readonly region: CuisineRegion;
  readonly difficulty: Difficulty;
  readonly prepMinutes: number;
  readonly cookMinutes: number;
  readonly servings: number;
  readonly ingredients: readonly IngredientRequirement[];
  readonly steps: readonly string[];
  readonly tags: readonly string[];
}

/** اختصار بناء متطلب مكوّن بكمية. */
function req(ingredient: string, value: number, unit: 'cup' | 'tbsp' | 'tsp' | 'ml' | 'liter' | 'g' | 'kg' | 'piece' | 'clove' | 'bunch'): IngredientRequirement {
  return { ingredient, amount: { value, unit }, optional: false };
}

/** اختصار مكوّن اختياري. */
function opt(ingredient: string, value: number, unit: 'cup' | 'tbsp' | 'tsp' | 'ml' | 'liter' | 'g' | 'kg' | 'piece' | 'clove' | 'bunch'): IngredientRequirement {
  return { ingredient, amount: { value, unit }, optional: true };
}

/** اختصار مكوّن حسب الذوق. */
function taste(ingredient: string): IngredientRequirement {
  return { ingredient, amount: null, optional: false };
}

export const RECIPE_SEEDS: readonly RecipeCatalogSeed[] = [
  {
    slug: 'saltah-sanaani',
    title: 'سلتة صنعانية',
    description:
      'طبق صنعاء الأشهر: مرق لحم غني فوق خبز ساخن مع بطاطا وصلصة حمراء وفوم الحلبة — وجبة الغداء الوطنية في الشمال.',
    category: 'main',
    region: 'sanaa-north',
    difficulty: 'medium',
    prepMinutes: 25,
    cookMinutes: 45,
    servings: 6,
    ingredients: [
      req('bread', 2, 'piece'),
      req('meat-broth', 4, 'cup'),
      req('lamb', 400, 'g'),
      req('potato', 3, 'piece'),
      req('tomato', 3, 'piece'),
      req('fenugreek-ground', 2, 'tbsp'),
      req('garlic', 3, 'clove'),
      req('coriander-ground', 1, 'tsp'),
      req('oil', 1, 'tbsp'),
      opt('green-chili', 2, 'piece'),
      opt('egg', 3, 'piece'),
      taste('salt'),
    ],
    steps: [
      'اسلق اللحم مع ورقة من البصل حتى ينضج تمامًا واحتفظ بالمرق، فهو أساس السلتة.',
      'اخضر الحلبة: اخلط الحلبة المطحونة مع نصف كوب ماء دافئ وملعقة سكر صغيرة واتركها تتفتح ثم اخفقها حتى تفوم.',
      'اصنع الصلصة الحمراء: قلّ الثوم المهروس في الزيت، أضف الطماطم المقطعة والفلفل الحار والكزبرة الناشفة حتى تتكاثف.',
      'اسلق البطاطا مقطعة حتى تطرى في قليل من المرق.',
      'ضع طبقة خبز في قاع القدرة واسكب عليها مرقًا ساخنًا حتى تتشرّب.',
      'رتّب البطاطا واللحم فوق الخبز ثم أضف الصلصة الحمراء.',
      'غطّ الوجه بفوم الحلبة وأغلق القدرة على نار هادئة دقائق حتى تتجانس الطبقات، وقدّمها ساخنة مباشرة من القدرة.',
    ],
    tags: ['غداء صنعاء', 'قدرة حجارية'],
  },
  {
    slug: 'fahsa-lahm',
    title: 'فحسة لحم',
    description:
      'يخنة لحم صنعانية كثيفة تُطهى وتُقدَّم في القدرة الحجارية نفسها، تُمزج فيها الطماطم والبهارات مع اللحم حتى يتفتح بالملعقة.',
    category: 'main',
    region: 'sanaa-north',
    difficulty: 'medium',
    prepMinutes: 15,
    cookMinutes: 60,
    servings: 4,
    ingredients: [
      req('lamb', 700, 'g'),
      req('onion', 2, 'piece'),
      req('tomato', 3, 'piece'),
      req('garlic', 4, 'clove'),
      req('meat-broth', 2, 'cup'),
      req('black-pepper', 1, 'tsp'),
      req('turmeric', 1, 'tsp'),
      req('cilantro', 0.5, 'bunch'),
      req('oil', 2, 'tbsp'),
      opt('bread', 2, 'piece'),
      taste('salt'),
    ],
    steps: [
      'سوّق البصل المفروم في الزيت حتى يذبل، ثم أضف اللحم وقلبه حتى يُسّد من كل الجهات.',
      'أضف الثوم المهروس والكركم والفلفل الأسود وقلّ دقيقة حتى تفتح التوابل.',
      'أضف الطماطم المبروشة وقلبها مع اللحم حتى تتحلل وتصبح صلصة سميكة.',
      'اسكب المرق الساخن حتى يغطي اللحم، واتركه على نار هادئة 45 دقيقة حتى يتفتل اللحم.',
      'أضف الكزبرة الخضراء المفرومة في آخر خمس دقائق.',
      'قدّم الفحسة في القدرة الحجارية نفسها مع رغيف ساخن تُغمس فيه.',
    ],
    tags: ['قدرة حجارية', 'غداء'],
  },
  {
    slug: 'fata-ful',
    title: 'فتة فول',
    description:
      'فطور شائع في اليمن: خبز ممزق مغموس بالفول الساخن والسمن، يُعلّ بالبيض المسلوق والكمون — وجبة الفلاح المُشبِعة.',
    category: 'breakfast',
    region: 'widespread',
    difficulty: 'easy',
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 4,
    ingredients: [
      req('bread', 2, 'piece'),
      req('fava-beans', 1.5, 'cup'),
      req('samn', 2, 'tbsp'),
      opt('egg', 4, 'piece'),
      req('cumin', 1, 'tsp'),
      req('black-pepper', 0.5, 'tsp'),
      opt('lemon', 1, 'piece'),
      taste('salt'),
    ],
    steps: [
      'سخّن الفول المطبوخ مع قليل من ماء سلقه حتى يصبح صالحًا للغمس.',
      'اهرس جزءًا من الفول بتحريكه بالمغرفة واترك الباقي حبًّا كاملًا.',
      'أضف السمن والكمون والفلفل الأسود والملح وقلب حتى يتشرّب الفول السمن.',
      'قطّع الخبز قطعًا صغيرة في الأطباق واسكب الفول الساخن فوقه.',
      'قدّم مع بيضًا مسلوقًا وقطعة ليمون تُعصر فوق الفتة حسب الرغبة.',
    ],
    tags: ['فطور', 'سريعة'],
  },
  {
    slug: 'bagiul-sanaani',
    title: 'بقول صنعاني',
    description:
      'فطور صنعاء الصباحي: فول مدمس يُزيَّن بفوم الحلبة والثوم والسمن، يُقدَّم مع رغيف تنور ساخن — أقدم فطور في أسواق صنعاء.',
    category: 'breakfast',
    region: 'sanaa-north',
    difficulty: 'easy',
    prepMinutes: 10,
    cookMinutes: 30,
    servings: 4,
    ingredients: [
      req('fava-beans', 2, 'cup'),
      req('fenugreek-ground', 2, 'tbsp'),
      req('garlic', 2, 'clove'),
      req('samn', 1, 'tbsp'),
      req('cumin', 0.5, 'tsp'),
      opt('lemon', 1, 'piece'),
      opt('bread', 2, 'piece'),
      taste('salt'),
    ],
    steps: [
      'اخضر الحلبة بخلطها مع ماء دافئ وقليل من السكر واتركها تتفتح ثم اخفقها حتى تفوم.',
      'سخّن الفول المطبوخ مع ماء سلقه واهرسه جزئيًا على النار.',
      'أضف الثوم المهروس والكمون والملح وقلب حتى يتشرب الفول النكهة.',
      'اسكب الفول في الأطباق ثم زِن الوجه بفوم الحلبة وملعقة سمن.',
      'قدّمه ساخنًا مع رغيف وقطعة ليمون.',
    ],
    tags: ['فطور', 'أسواق صنعاء'],
  },
  {
    slug: 'asid',
    title: 'عصيد',
    description:
      'عجينة دقيق مطبوخة تُخفق قويًا حتى تصبح مطاطية، تُقدَّم مع مرق اللحم في صنعاء أو مع العسل والسمن في نمط حلو — طبق رمضان والولائم.',
    category: 'main',
    region: 'widespread',
    difficulty: 'easy',
    prepMinutes: 10,
    cookMinutes: 25,
    servings: 4,
    ingredients: [
      req('flour', 2, 'cup'),
      req('water', 3, 'cup'),
      req('samn', 3, 'tbsp'),
      opt('meat-broth', 2, 'cup'),
      opt('honey', 2, 'tbsp'),
      taste('salt'),
    ],
    steps: [
      'اسلق الماء مع قليل من الملح في قدر عريض.',
      'رشّ الدقيق تدريجيًا مع التحريك المتواصل كي لا تتكوّن كتل.',
      'استمر بالتحريك والخفق القوي على نار هادئة 10–15 دقيقة حتى تنضج العجينة وتصبح مطاطية تبتعد عن القاع.',
      'اعجنها بالمغرفة الخشبية بقوة باتجاهات متقابلة حتى تصبح ناعمة لامعة.',
      'اسكبها في الطبق وشكّل سطحها بملعقة، ثم احفر حفرة وسطها وضع فيها السمن.',
      'قدّمها مع مرق اللحم الساخن للنمط المالح، أو مع العسل والسمن للنمط الحلو.',
    ],
    tags: ['رمضان', 'ولائم'],
  },
  {
    slug: 'shorba-adas',
    title: 'شربة عدس',
    description:
      'شربة عدس صفراء سميكة بالكمون والكركم تُقدَّم مفتوحةً للصائم — أسرع شوربة تشبع وتدفئ في مائدة رمضان اليمنية.',
    category: 'soups',
    region: 'widespread',
    difficulty: 'easy',
    prepMinutes: 10,
    cookMinutes: 30,
    servings: 6,
    ingredients: [
      req('lentils', 1, 'cup'),
      req('onion', 1, 'piece'),
      req('tomato', 2, 'piece'),
      req('garlic', 2, 'clove'),
      req('cumin', 1, 'tsp'),
      req('turmeric', 0.5, 'tsp'),
      req('black-pepper', 0.5, 'tsp'),
      req('oil', 2, 'tbsp'),
      req('water', 1.5, 'liter'),
      opt('lemon', 1, 'piece'),
      taste('salt'),
    ],
    steps: [
      'اغسل العدس وانقِه من الحصى.',
      'سوّق البصل المفروم في الزيت حتى يذبل، ثم أضف الثوم والتوابل.',
      'أضف الطماطم المبروشة وقلب دقيقتين.',
      'أضف العدس والماء واتركه يغلي ثم اخفض النار 25 دقيقة حتى يتحلل العدس.',
      'اهرس الشربة بالمضرب اليدوي حتى تصبح ناعمة، واضبط الملح والقوام بالماء عند الحاجة.',
      'قدّمها مع عصرة ليمون ورفوف خبز.',
    ],
    tags: ['رمضان', 'شوربة'],
  },
  {
    slug: 'haneeth',
    title: 'حنيذ',
    description:
      'لحم غنم يُطهى بطيئًا على نار خفيفة لساعات حتى يذوب بالملعقة، رمز الضيافة في حضرموت وتعز — يُقدَّم فوق أرز ساخن بمرقه.',
    category: 'main',
    region: 'hadramawt-east',
    difficulty: 'advanced',
    prepMinutes: 40,
    cookMinutes: 240,
    servings: 6,
    ingredients: [
      req('lamb', 1500, 'g'),
      req('onion', 2, 'piece'),
      req('garlic', 4, 'clove'),
      req('cardamom', 1, 'tsp'),
      req('cloves', 0.5, 'tsp'),
      req('black-pepper', 1, 'tsp'),
      req('samn', 3, 'tbsp'),
      req('rice', 3, 'cup'),
      opt('vinegar', 2, 'tbsp'),
      taste('salt'),
    ],
    steps: [
      'تبّل قطع اللحم بالبصل المبروش والثوم والحبهان والقرنفل والفلفل الأسود والملح والخل، واتركها ساعتًا على الأقل.',
      'فَرِش اللحم في قدرة عميقة مع البصل المتبل وأضف كوب ماء فقط — الحنيذ يطهى بخارِه أكثر من مائه.',
      'غطِّ القدرة بإحكام وضعها على نار هادئة جدًا أو في تنور محكم من 3 إلى 4 ساعات حتى يتفتل اللحم.',
      'اسلق الأرز بنصف نضج ثم أبخّره بالبخار حتى تنفصل الحبات.',
      'فَرِش الأرز في الطبق، ضع اللحم فوقه، واسكب قليلًا من مرق الطهي وملعقة سمن.',
      'قدّمه ساخنًا في صحن واحد جماعي كما هو تقليد المائدة.',
    ],
    tags: ['ضيافة', 'طهي بطيء', 'مناسبات'],
  },
  {
    slug: 'mandi',
    title: 'مندي',
    description:
      'دجاجة كاملة تُطهى في تنور محكم فوق أرز مبتلّ بمرق التوابل — طبق حضرمي انتشر في كل الخليج، جوهره البخار المحبوس.',
    category: 'main',
    region: 'hadramawt-east',
    difficulty: 'advanced',
    prepMinutes: 40,
    cookMinutes: 180,
    servings: 6,
    ingredients: [
      req('chicken', 1, 'piece'),
      req('rice', 3, 'cup'),
      req('onion', 2, 'piece'),
      req('tomato-paste', 2, 'tbsp'),
      req('cardamom', 1, 'tsp'),
      req('cloves', 0.5, 'tsp'),
      req('lemon-dried', 1, 'piece'),
      req('black-pepper', 1, 'tsp'),
      req('oil', 3, 'tbsp'),
      taste('salt'),
    ],
    steps: [
      'سوّق البصل في الزيت، أضف معجون الطماطم والتوابل والليمون الأسود الكامل.',
      'أضف ماءً غليانًا واسلق مرق المندي 15 دقيقة حتى تتجمع النكهات، وصفِّه.',
      'انقع الأرز في المرق الساخن حتى يبتلّ، ثم فَرِشه في قدر عميق واسكب فوقه المرق بحيث يغطي الوجه قليلًا.',
      'ضع الدجاجة كاملة فوق الأرز، وأغلق القدرة بإحكام (غطاء مغطى بالعجين في التنور التقليدي).',
      'اطبخها على نار هادئة أو في تنور 1.5–2.5 ساعة حتى ينضج الأرز بالبخار وينضج الدجاج حتى يتفتل.',
      'افتح الغطاء قبيل التقديم وحمّر وجه الدجاج إن أردت، وقدّم الأرز والدجاج مع مرق جانبي.',
    ],
    tags: ['ضيافة', 'تنور', 'مناسبات'],
  },
  {
    slug: 'zurbian-adeni',
    title: 'زربيان عدني',
    description:
      'أرز متبّل بالزعفران البدل من الزبادي والبهارات فوق لحم وبطاطا — طقس الأعياد والأعراس في عدن والجنوب، أقرب ما يكون للبرياني بمصادر محلية.',
    category: 'main',
    region: 'aden-south',
    difficulty: 'advanced',
    prepMinutes: 45,
    cookMinutes: 90,
    servings: 6,
    ingredients: [
      req('beef', 800, 'g'),
      req('rice', 3, 'cup'),
      req('potato', 2, 'piece'),
      req('onion', 2, 'piece'),
      req('tomato', 2, 'piece'),
      req('tomato-paste', 3, 'tbsp'),
      req('yogurt', 1, 'cup'),
      req('cardamom', 1, 'tsp'),
      req('cinnamon', 1, 'tsp'),
      req('turmeric', 0.5, 'tsp'),
      req('black-pepper', 1, 'tsp'),
      req('oil', 3, 'tbsp'),
      taste('salt'),
    ],
    steps: [
      'انقع اللحم في الزبادي مع البصل المبروش ومعجون الطماطم والتوابل ساعةً كاملة.',
      'اقل اللحم المتبّل في الزيت حتى يُسّد، ثم أضف الطماطم المقطعة وقلب حتى تتحلل.',
      'أضف ماءً ساخنًا يغطي اللحم واطبخه 45 دقيقة حتى ينضج، ثم أضف البطاطا المقطعة.',
      'اسلق الأرز بنصف نضج في ماء مملح وصفِّه.',
      'رتّب طبقة أرز ثم طبقة خليط اللحم والبطاطا مع صوصها، ثم طبقة أرز أخيرة، واسكب فوقها قليلًا من مرق اللحم بلون الزعفران أو الكركم.',
      'غطِّ القدرة وأبخّرها على نار هادئة 25 دقيقة حتى تنفصل الحبات وتتشرب الطبقات، وقدّمها مقلوبة.',
    ],
    tags: ['أعياد', 'أعراس', 'مناسبات'],
  },
  {
    slug: 'samak-malbas',
    title: 'سمك ملبس',
    description:
      'طبق المكلا الساحلي: طبقة أرز أو خبز أسفل «تلبس» بالسمك والصلصة الحارة — السمك يطهى فوق الأساس حتى تتشرب طبقاته نكهة البحر.',
    category: 'main',
    region: 'hadramawt-east',
    difficulty: 'medium',
    prepMinutes: 25,
    cookMinutes: 50,
    servings: 4,
    ingredients: [
      req('fish', 1000, 'g'),
      req('rice', 2, 'cup'),
      req('onion', 2, 'piece'),
      req('tomato', 3, 'piece'),
      req('garlic', 4, 'clove'),
      req('green-chili', 2, 'piece'),
      req('turmeric', 1, 'tsp'),
      req('cumin', 1, 'tsp'),
      req('oil', 3, 'tbsp'),
      opt('lemon', 1, 'piece'),
      taste('salt'),
    ],
    steps: [
      'نقّف السمك وغسله وتبّله بالملح والكمون والكركم ربع ساعة.',
      'سوّق البصل والثوم والفلفل الحار في الزيت، ثم أضف الطماطم المبروشة حتى تصبح صلصة.',
      'اطبخ السمك في الصلصة 10 دقائق على كل وجه بحذر كي لا يتفتت.',
      'اسلق الأرز بنصف نضج وصفّه.',
      'في قدر واسع فَرِش الأرز ثم اسكب الصلصة جزئيًا، ورتّب السمك فوقها واسكب بقيّة الصلصة.',
      'غطِّ وأبخّر على نار هادئة 15–20 دقيقة حتى «يتلبس» الأرز بمرق السمك، وقدّمه مع ليمون.',
    ],
    tags: ['ساحلي', 'سمك', 'حضرموت'],
  },
  {
    slug: 'bint-al-sahn',
    title: 'بنت الصحن',
    description:
      'حلى صنعاء الأشهر: طبقات عجين رقيقة تُدهن كل طبقة بالسمن وتُخبز حتى تُذهّب، ثم تُروى بالعسل الساخن وتُقطع بالمعروفة — يُقدَّم حارًا في المناسبات.',
    category: 'breads-sweets',
    region: 'sanaa-north',
    difficulty: 'advanced',
    prepMinutes: 70,
    cookMinutes: 25,
    servings: 8,
    ingredients: [
      req('flour', 3, 'cup'),
      req('yeast', 1, 'tsp'),
      req('water', 1, 'cup'),
      req('samn', 1, 'cup'),
      req('honey', 1, 'cup'),
      opt('cardamom', 0.5, 'tsp'),
      req('salt', 0.25, 'tsp'),
    ],
    steps: [
      'اعجن الدقيق مع الخميرة والملح والماء الفاتر حتى تحصل على عجينة طرية، واتركها تتخمر حتى يتضاعف حجمها.',
      'قسّم العجينة كرات متساوية، وافرد كل كرة رقيقًا حتى تُشف باليدين.',
      'دهن كل طبقة بالسمن الذائب ورتّب الطبقات فوق بعضها في صحن فرن كبير (من 8 إلى 10 طبقات).',
      'قطّع السطح مربعات قبل الخبز كي يتشرّب السمن بين الطبقات.',
      'اخبزه في فرن متوسط الحرارة 20–25 دقيقة حتى يصبح ذهبيًا مقرمشًا.',
      'سخّن العسل مع رشة حبهان واسكبه فورًا فوق بنت الصحن الساخنة، وقدّمها مباشرة.',
    ],
    tags: ['حلى', 'مناسبات', 'صنعاء'],
  },
  {
    slug: 'sabaya',
    title: 'صاباية',
    description:
      'معجونة صنعائية مثلثة الطبقات: عجين مدهون بالسمن ومطوي على شكل مثلثات تُخبز ثم تُسقى بالعسل — أخف من بنت الصحن وأسرع منه.',
    category: 'breads-sweets',
    region: 'sanaa-north',
    difficulty: 'medium',
    prepMinutes: 45,
    cookMinutes: 20,
    servings: 6,
    ingredients: [
      req('flour', 3, 'cup'),
      req('yeast', 1, 'tsp'),
      req('water', 1.25, 'cup'),
      req('samn', 0.5, 'cup'),
      req('honey', 0.75, 'cup'),
      opt('cardamom', 0.5, 'tsp'),
      req('salt', 0.25, 'tsp'),
    ],
    steps: [
      'اعجن الدقيق مع الخميرة والملح والماء حتى تصبح عجينة ناعمة، واتركها تتخمر نصف ساعة.',
      'قسّم العجينة وافرد كل جزء دائرة رقيقة ودهنها بالسمن.',
      'اطوِ الدائرة مثلثًا (طيّات متتالية من الجهات الثلاث) لتتكوّن طبقات مدهونة.',
      'رتّب المثلثات في صحن فرن مدهون واتركها ترتاح 10 دقائق.',
      'اخبزها 20 دقيقة حتى تذهّب، ثم اسقها بالعسل الساخن الممزوج بالحبهان وتقدّم دافئة.',
    ],
    tags: ['حلى', 'صنعاء'],
  },
  {
    slug: 'zalabia',
    title: 'زلابية',
    description:
      'كرات أو أشرطة مقلية تُسقى بشراب السكر — رمز مائدة رمضان اليمنية، تُعدّ فور الإفطار وتوزّع على الجيران ساخنة.',
    category: 'breads-sweets',
    region: 'widespread',
    difficulty: 'easy',
    prepMinutes: 25,
    cookMinutes: 20,
    servings: 6,
    ingredients: [
      req('flour', 2, 'cup'),
      req('yeast', 1, 'tsp'),
      req('water', 1.5, 'cup'),
      req('sugar', 1, 'cup'),
      req('oil', 2, 'cup'),
      opt('cardamom', 0.5, 'tsp'),
      taste('salt'),
    ],
    steps: [
      'اخلط الدقيق والخميرة وقليل من الملح مع الماء الفاتر حتى تحصل على خليط سائل سميك، واتركه يتخمر ربع ساعة.',
      'اصنع شرابًا: أذب السكر في نصف كوب ماء على النار حتى يتكاثف قليلًا، وأضف الحبهان.',
      'سخّن الزيت جيدًا، واسكب الخليط من كيس بقص أو بقمع متساوي الأحجام.',
      'اقل الزلابية حتى تذهّب وتنفخ، ثم أخرجها ورشحها من الزيت.',
      'اغمسها في الشراب الساخن لحظات ثم أخرجها على شبكة، وقدّمها دافئة.',
    ],
    tags: ['رمضان', 'حلى', 'توزيع جيران'],
  },
  {
    slug: 'yemeni-mint-tea',
    title: 'شاي يمني بالنعنع',
    description:
      'شاي أسود قوي يُمزج بالنعنع والحبهان على نار مباشرة، يُقدَّم في كاسات صغيرة بعد الوجبات وفي مجالس الغداة — أكثر مشروب تكرارًا في اليمن.',
    category: 'drinks',
    region: 'widespread',
    difficulty: 'easy',
    prepMinutes: 5,
    cookMinutes: 10,
    servings: 4,
    ingredients: [
      req('black-tea', 2, 'tbsp'),
      req('water', 1, 'liter'),
      req('mint-dried', 1, 'tbsp'),
      opt('sugar', 0.5, 'cup'),
      opt('cardamom', 0.5, 'tsp'),
    ],
    steps: [
      'اغلِ الماء في إبريق على النار.',
      'أضف الشاي الأسود والحبهان المفتول واتركه يغلي دقيقة أو دقيقتين حتى يشتد لونه.',
      'أضف النعنع (الناشف أو الطازج) وسكرًا حسب الذوق واتركه على نار هادئة دقيقة.',
      'صفِّ الشاي في كاسات صغيرة وقدّمه ساخنًا مع حلوى جانبية إن وجدت.',
    ],
    tags: ['مشروب', 'مجالس', 'يومي'],
  },
];
