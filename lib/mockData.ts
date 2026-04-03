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
    title: 'Massa com Alho, Cenoura e Azeite',
    image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&h=300&fit=crop',
    readyInMinutes: 20,
    difficulty: 1,
    missedIngredients: [],
    usedIngredients: ['massa', 'alho', 'cenoura', 'azeite'],
    servings: 2,
    tags: ['vegetariano', 'rápido'],
  },
  {
    id: 2,
    title: 'Sopa Cremosa de Cenoura e Gengibre',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&h=300&fit=crop',
    readyInMinutes: 35,
    difficulty: 2,
    missedIngredients: ['gengibre'],
    usedIngredients: ['cenoura', 'alho', 'azeite'],
    servings: 4,
    tags: ['vegetariano', 'sopa', 'saudável'],
  },
  {
    id: 3,
    title: 'Frango Assado com Legumes da Época',
    image: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c7?w=400&h=300&fit=crop',
    readyInMinutes: 55,
    difficulty: 3,
    missedIngredients: ['frango', 'tomilho'],
    usedIngredients: ['cenoura', 'alho', 'azeite'],
    servings: 4,
    tags: ['carne', 'assado'],
  },
  {
    id: 4,
    title: 'Risotto de Cogumelos e Parmesão',
    image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400&h=300&fit=crop',
    readyInMinutes: 40,
    difficulty: 4,
    missedIngredients: ['cogumelos', 'parmesão', 'arroz arbóreo'],
    usedIngredients: ['alho', 'azeite'],
    servings: 2,
    tags: ['vegetariano', 'italiano'],
  },
  {
    id: 5,
    title: 'Wrap de Cenoura Ralada com Hummus',
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&h=300&fit=crop',
    readyInMinutes: 10,
    difficulty: 1,
    missedIngredients: ['wrap', 'hummus'],
    usedIngredients: ['cenoura'],
    servings: 1,
    tags: ['vegetariano', 'rápido', 'lanche'],
  },
  {
    id: 6,
    title: 'Esparguete Aglio e Olio Clássico',
    image: 'https://images.unsplash.com/photo-1556761223-4c4282c73f77?w=400&h=300&fit=crop',
    readyInMinutes: 15,
    difficulty: 2,
    missedIngredients: ['malagueta'],
    usedIngredients: ['massa', 'alho', 'azeite'],
    servings: 2,
    tags: ['vegetariano', 'italiano', 'rápido'],
  },
]

export const SUGGESTED_INGREDIENTS = [
  'frango', 'ovos', 'tomate', 'cebola', 'alho', 'batata',
  'cenoura', 'massa', 'arroz', 'azeite', 'limão', 'espinafres',
  'cogumelos', 'atum', 'queijo', 'manteiga', 'natas', 'feijão',
]
