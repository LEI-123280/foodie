export interface Recipe {
  id: number
  title: string
  image: string
  readyInMinutes: number
  difficulty: 1 | 2 | 3 | 4 | 5
  missedIngredients: string[]
  usedIngredients: string[]
  servings: number
  tags: string[]
  isCreative?: boolean
}

export const MOCK_RECIPES: Recipe[] = [
  {
    id: 1,
    title: 'Pasta with Garlic, Carrot and Olive Oil',
    image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&h=300&fit=crop',
    readyInMinutes: 20,
    difficulty: 1,
    missedIngredients: [],
    usedIngredients: ['pasta', 'garlic', 'carrot', 'olive oil'],
    servings: 2,
    tags: ['vegetarian', 'quick'],
  },
  {
    id: 2,
    title: 'Creamy Carrot and Ginger Soup',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&h=300&fit=crop',
    readyInMinutes: 35,
    difficulty: 2,
    missedIngredients: ['ginger'],
    usedIngredients: ['carrot', 'garlic', 'olive oil'],
    servings: 4,
    tags: ['vegetarian', 'soup', 'healthy'],
  },
  {
    id: 3,
    title: 'Roasted Chicken with Seasonal Vegetables',
    image: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c7?w=400&h=300&fit=crop',
    readyInMinutes: 55,
    difficulty: 3,
    missedIngredients: ['chicken', 'thyme'],
    usedIngredients: ['carrot', 'garlic', 'olive oil'],
    servings: 4,
    tags: ['meat', 'roasted'],
  },
  {
    id: 4,
    title: 'Mushroom and Parmesan Risotto',
    image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400&h=300&fit=crop',
    readyInMinutes: 40,
    difficulty: 4,
    missedIngredients: ['mushrooms', 'parmesan', 'arborio rice'],
    usedIngredients: ['garlic', 'olive oil'],
    servings: 2,
    tags: ['vegetarian', 'italian'],
  },
  {
    id: 5,
    title: 'Shredded Carrot Wrap with Hummus',
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&h=300&fit=crop',
    readyInMinutes: 10,
    difficulty: 1,
    missedIngredients: ['wrap', 'hummus'],
    usedIngredients: ['carrot'],
    servings: 1,
    tags: ['vegetarian', 'quick', 'snack'],
  },
  {
    id: 6,
    title: 'Classic Spaghetti Aglio e Olio',
    image: 'https://images.unsplash.com/photo-1556761223-4c4282c73f77?w=400&h=300&fit=crop',
    readyInMinutes: 15,
    difficulty: 2,
    missedIngredients: ['chili pepper'],
    usedIngredients: ['pasta', 'garlic', 'olive oil'],
    servings: 2,
    tags: ['vegetarian', 'italian', 'quick'],
  },
]

export const SUGGESTED_INGREDIENTS = [
  'chicken', 'eggs', 'tomato', 'onion', 'garlic', 'potato',
  'carrot', 'pasta', 'rice', 'olive oil', 'lemon', 'spinach',
  'mushrooms', 'tuna', 'cheese', 'butter', 'cream', 'beans',
]
