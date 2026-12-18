/**
 * رموز حقن الاعتماديات — يملكها جذر التركيب (Composition Root)
 * حتى تبقى طبقتا النطاق والتطبيق نظيفتين تمامًا من أي أطر عمل.
 */
export const APP_CONFIG = Symbol('APP_CONFIG');
export const CLOCK = Symbol('CLOCK');
export const ID_GENERATOR = Symbol('ID_GENERATOR');

export const INGREDIENT_REPOSITORY = Symbol('INGREDIENT_REPOSITORY');
export const RECIPE_REPOSITORY = Symbol('RECIPE_REPOSITORY');
export const SUBMISSION_REPOSITORY = Symbol('SUBMISSION_REPOSITORY');
