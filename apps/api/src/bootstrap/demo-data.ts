import type { SubmitRecipeDto } from '@qidra/shared';
import type { SubmissionRepository } from '../domain/repositories';
import type { Clock, IdGenerator } from '../application/ports';
import type { RecipeSubmission } from '../domain/entities';

/**
 * بيانات وصفات مجتمعية تجريبية — موسومة صراحة بالتجريبية (DEMO) عبر اسم المرسل،
 * تُزرع في قاعدة فارغة فقط، ومرجعية المكونات ملتزمة بكتالوج المكونات المرجعي.
 */
export interface DemoSeedResult {
  readonly submissions: number;
  readonly approved: number;
  readonly pending: number;
}

export interface DemoSeed {
  readonly title: string;
  readonly description: string;
  readonly category: 'main' | 'breakfast' | 'soups' | 'breads-sweets' | 'drinks';
  readonly region: 'sanaa-north' | 'hadramawt-east' | 'aden-south' | 'taiz-central' | 'widespread';
  readonly difficulty: 'easy' | 'medium' | 'advanced';
  readonly servings?: number;
  readonly ingredients: SubmitRecipeDto['ingredients'];
  readonly steps: readonly string[];
}

const APPROVED_DEMO: readonly DemoSeed[] = [
  {
    title: 'مرقة بنات سلتة',
    description:
      'وصفة بيتية شائعة في البيوت الصنعانية لمرقة السلتة الأخف: طماطم وثوم وحلبة فوق خبز بلا لحم، اقتصادية وسريعة.',
    category: 'main',
    region: 'sanaa-north',
    difficulty: 'easy',
    servings: 4,
    ingredients: [
      { ingredient: 'bread', amount: { value: 2, unit: 'piece' }, optional: false },
      { ingredient: 'tomato', amount: { value: 3, unit: 'piece' }, optional: false },
      { ingredient: 'fenugreek-ground', amount: { value: 1, unit: 'tbsp' }, optional: false },
      { ingredient: 'garlic', amount: { value: 2, unit: 'clove' }, optional: false },
      { ingredient: 'meat-broth', amount: { value: 1, unit: 'cup' }, optional: true },
    ],
    steps: [
      'اقل الثوم في الزيت ثم أضف الطماطم المبروشة حتى تتكاثف.',
      'ضع طبقة خبز في القدرة واسكب الصلصة مع قليل من المرق.',
      'غطّ الوجه بحلبة مخفوقة وقدّم ساخنة.',
    ],
  },
  {
    title: 'شربة شعيرية رمضان',
    description:
      'شربة رمضان اليومية في بيوت اليمن: شعيرية محمصة في مرق بالطماطم والكمون — تختم الصوم بخفة ودفء.',
    category: 'soups',
    region: 'widespread',
    difficulty: 'easy',
    servings: 6,
    ingredients: [
      { ingredient: 'flour', amount: { value: 1, unit: 'cup' }, optional: false },
      { ingredient: 'tomato', amount: { value: 2, unit: 'piece' }, optional: false },
      { ingredient: 'cumin', amount: { value: 1, unit: 'tsp' }, optional: false },
      { ingredient: 'black-pepper', amount: { value: 0.5, unit: 'tsp' }, optional: false },
      { ingredient: 'water', amount: { value: 1.5, unit: 'liter' }, optional: false },
      { ingredient: 'oil', amount: { value: 2, unit: 'tbsp' }, optional: false },
    ],
    steps: [
      'حمّص الدقيق المنخول مع قليل من الزيت حتى يصير ذهبيًا (شعيرية منزلية).',
      'أضف الطماطم المبروشة والتوابل وقلّ دقيقتين.',
      'اسكب الماء الساخن واتركها تغلي هادئة 15 دقيقة حتى تتكاثف.',
    ],
  },
];

const PENDING_DEMO: readonly DemoSeed[] = [
  {
    title: 'باقة تعزية بالسمسم',
    description:
      'حلى وسط اليمن يُقدَّم في المناسبات: طبقات خبز رقيقة مع عسل وسمسم محمص — وصفة أرسلها مجتمعيًا وتحتاج مراجعة مشرف قبل النشر.',
    category: 'breads-sweets',
    region: 'taiz-central',
    difficulty: 'medium',
    servings: 5,
    ingredients: [
      { ingredient: 'flour', amount: { value: 2, unit: 'cup' }, optional: false },
      { ingredient: 'honey', amount: { value: 0.5, unit: 'cup' }, optional: false },
      { ingredient: 'samn', amount: { value: 0.25, unit: 'cup' }, optional: false },
      { ingredient: 'water', amount: { value: 0.75, unit: 'cup' }, optional: false },
      { ingredient: 'yeast', amount: { value: 0.5, unit: 'tsp' }, optional: false },
    ],
    steps: [
      'اعجن المكونات واتركها تتخمر.',
      'افرد طبقات رقيقة ودهن كل طبقة بالسمن.',
      'اخبز حتى الذهبي ثم اسقها بالعسل وزِن الوجه بالسمسم المحمص.',
    ],
  },
];

export async function seedDemoData(deps: {
  submissions: SubmissionRepository;
  clock: Clock;
  ids: IdGenerator;
}): Promise<DemoSeedResult> {
  const demoAuthor = 'DEMO — حساب تجريبي للعرض';
  let approved = 0;
  for (const seed of APPROVED_DEMO) {
    const submission: RecipeSubmission = {
      id: deps.ids.next(),
      title: seed.title,
      description: seed.description,
      category: seed.category,
      region: seed.region,
      difficulty: seed.difficulty,
      servings: seed.servings ?? 4,
      ingredients: seed.ingredients,
      steps: seed.steps,
      authorName: demoAuthor,
      status: 'approved',
      createdAt: new Date(deps.clock.now().getTime() - 3 * 86_400_000),
      reviewedAt: deps.clock.now(),
      reviewNote: 'بذر تجريبي للعرض — استُبدل بواقع المجتمع عند أول مساهمة حقيقية.',
      assignedSlug: `community-${deps.ids.next().slice(0, 8)}`,
    };
    await deps.submissions.create(submission);
    approved += 1;
  }
  let pending = 0;
  for (const seed of PENDING_DEMO) {
    const submission: RecipeSubmission = {
      id: deps.ids.next(),
      title: seed.title,
      description: seed.description,
      category: seed.category,
      region: seed.region,
      difficulty: seed.difficulty,
      servings: seed.servings ?? 4,
      ingredients: seed.ingredients,
      steps: seed.steps,
      authorName: demoAuthor,
      status: 'pending',
      createdAt: deps.clock.now(),
      reviewedAt: null,
      reviewNote: null,
      assignedSlug: null,
    };
    await deps.submissions.create(submission);
    pending += 1;
  }
  return { submissions: approved + pending, approved, pending };
}
