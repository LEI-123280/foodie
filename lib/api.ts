'use server'

import { GoogleGenerativeAI } from "@google/generative-ai"
import { Recipe } from './mockData'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!)
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

const SPOON_KEY = process.env.SPOONACULAR_API_KEY
const BASE_URL = 'https://api.spoonacular.com/recipes'

// --- AI Translation Function ---
async function translateIngredients(ingredients: string[]): Promise<string> {
  const prompt = `Translate the following English food ingredients to a comma-separated list of English keywords. Return ONLY the translated words: ${ingredients.join(', ')}`
  
  const result = await model.generateContent(prompt)
  return result.response.text().trim()
}

export async function fetchRecipesByIngredients(ingredients: string[]): Promise<Recipe[]> {
  if (ingredients.length === 0) return []

  try {
    // 1. Translate EN -> EN (e.g.: "carrot, garlic" -> "carrot, garlic")
    const ingredientsEN = await translateIngredients(ingredients)
    
    // 2. Search on Spoonacular using English terms
    const findRes = await fetch(
      `${BASE_URL}/findByIngredients?ingredients=${ingredientsEN}&number=12&ranking=1&apiKey=${SPOON_KEY}`
    )
    const basicRecipes = await findRes.json()

    if (!basicRecipes || basicRecipes.length === 0) return []

    // 3. Get details and explicitly request result in English (&language=en)
    const ids = basicRecipes.map((r: any) => r.id).join(',')
    const infoRes = await fetch(
      `${BASE_URL}/informationBulk?ids=${ids}&language=en&apiKey=${SPOON_KEY}`
    )
    const detailedInfo = await infoRes.json()

    // 4. Map to your 'Recipe' format (mockData.ts)
    return basicRecipes.map((base: any) => {
      const details = detailedInfo.find((d: any) => d.id === base.id)
      
      const time = details?.readyInMinutes || 30
      let diff: 1|2|3|4|5 = 2
      if (time <= 20) diff = 1
      else if (time <= 45) diff = 2
      else if (time <= 60) diff = 3
      else diff = 4

      return {
        id: base.id,
        title: details?.title || base.title, // Title in English
        image: base.image,
        readyInMinutes: time,
        difficulty: diff,
        missedIngredients: base.missedIngredients.map((i: any) => i.name),
        usedIngredients: base.usedIngredients.map((i: any) => i.name),
        servings: details?.servings || 2,
        tags: [...(details?.cuisines || []), ...(details?.dishTypes || [])].slice(0, 3)
      }
    })
  } catch (error) {
    console.error("Error in processing:", error)
    return []
  }
}