/**
 * Local recipe database
 * 
 * Structure:
 * - Recipe: Defines a recipe with required and optional ingredients
 * - RECIPES: Empty array ready for your recipes
 * - SUGGESTED_INGREDIENTS: List of ingredients for autocomplete
 */

export interface Recipe {
  id: number
  title: string
  image: string
  readyInMinutes: number
  difficulty: 1 | 2 | 3 | 4 | 5
  requiredIngredients: string[] // Required ingredients
  optionalIngredients: string[] // Optional ingredients
  servings: number
  tags: string[]
  // Optional runtime-calculated fields (added by filtering logic)
  usedIngredients?: string[]
  missedIngredients?: string[]
  isCreative?: boolean
}

/**
 * Local recipe database
 * Add your recipes here in the following format:
 * 
 * {
 *   id: 1,
 *   title: 'Recipe Name',
 *   image: 'Image URL',
 *   readyInMinutes: 30,
 *   difficulty: 2,
 *   requiredIngredients: ['ingredient1', 'ingredient2'],
 *   optionalIngredients: ['ingredient3'],
 *   servings: 4,
 *   tags: ['tag1', 'tag2']
 * }
 */
export const RECIPES: Recipe[] = []

/**
 * Suggested ingredients for autocomplete
 * Add here the ingredients you want to appear in quick suggestions
 */
export const SUGGESTED_INGREDIENTS = [
  'chicken',
  'eggs',
  'tomato',
  'onion',
  'garlic',
  'potato',
  'carrot',
  'pasta',
  'rice',
  'olive oil',
  'lemon',
  'spinach',
  'mushrooms',
  'tuna',
  'cheese',
  'butter',
  'cream',
  'beans',
]