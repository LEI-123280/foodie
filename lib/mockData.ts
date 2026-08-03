export interface Recipe {
  id: string
  title: string
  image: string
  readyInMinutes: number
  difficulty: 1 | 2 | 3 | 4 | 5
  missedIngredients: string[]
  usedIngredients: string[]
  servings: number
  tags: string[]
  isCreative?: boolean
  strArea?: string
  strInstructions?: string
  strSource?: string
  strYoutube?: string
}

export const AREA_FLAG_MAP: Record<string, string> = {
  'American':     '🇺🇸',
  'British':      '🇬🇧',
  'Canadian':     '🇨🇦',
  'Chinese':      '🇨🇳',
  'Croatian':     '🇭🇷',
  'Dutch':        '🇳🇱',
  'Egyptian':     '🇪🇬',
  'Filipino':     '🇵🇭',
  'French':       '🇫🇷',
  'Greek':        '🇬🇷',
  'Indian':       '🇮🇳',
  'Irish':        '🇮🇪',
  'Italian':      '🇮🇹',
  'Jamaican':     '🇯🇲',
  'Japanese':     '🇯🇵',
  'Kenyan':       '🇰🇪',
  'Malaysian':    '🇲🇾',
  'Mexican':      '🇲🇽',
  'Moroccan':     '🇲🇦',
  'Polish':       '🇵🇱',
  'Portuguese':   '🇵🇹',
  'Russian':      '🇷🇺',
  'Spanish':      '🇪🇸',
  'Thai':         '🇹🇭',
  'Tunisian':     '🇹🇳',
  'Turkish':      '🇹🇷',
  'Ukrainian':    '🇺🇦',
  'Unknown':      '🌍',
  'Vietnamese':   '🇻🇳',
}

export const SUGGESTED_INGREDIENTS = [
  'chicken', 
  'eggs', 
  'tomato', 
  'onion', 
  'garlic', 
  'potatoes', 
  'carrot', 
  'pasta'
]
