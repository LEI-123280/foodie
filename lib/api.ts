'use server'

import { MOCK_RECIPES } from './mockData'
import { prisma } from './prisma'

export async function buscarReceitasPorIngredientes(ingredientes: string[]) {
  if (!ingredientes || ingredientes.length === 0) return []

  const listaLimpa = ingredientes.map(i => i.trim().toLowerCase())

  // Simple English plural stemmer — covers 95% of food ingredients
  const stem = (w: string): string => {
    if (w.endsWith('ies'))  return w.slice(0, -3) + 'y'   // berries → berry
    if (w.endsWith('ves'))  return w.slice(0, -3) + 'f'   // leaves  → leaf
    if (w.endsWith('oes'))  return w.slice(0, -2)          // tomatoes → tomato
    if (w.endsWith('es'))   return w.slice(0, -2)          // sauces  → sauc
    if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1) // eggs → egg
    return w
  }

  // Bidirectional match: compares stems so plural ↔ singular always works
  const match = (dbIng: string, userIng: string): boolean => {
    const a = stem(dbIng.toLowerCase())
    const b = stem(userIng.toLowerCase())
    return a.includes(b) || b.includes(a)
  }

  const stems = listaLimpa.map(stem)

  let receitasBD: any[] = []
  try {
    // Step 1: Find matching ingredient records in Neon DB (FAST case-insensitive search)
    const matchingIngredients = await prisma.ingredient.findMany({
      where: {
        OR: stems.map(s => ({
          name: { contains: s, mode: 'insensitive' }
        }))
      },
      select: { id: true, name: true }
    })

    if (matchingIngredients.length > 0) {
      const matchingIngIds = matchingIngredients.map(i => i.id)

      // Step 2: Find Recipe IDs that contain these ingredients
      const recipeLinks = await prisma.recipeIngredient.findMany({
        where: {
          ingredientId: { in: matchingIngIds }
        },
        select: { recipeId: true }
      })

      const recipeIds = Array.from(new Set(recipeLinks.map(rl => rl.recipeId)))

      // Step 3: Fetch candidate recipes with full ingredient relations
      receitasBD = await prisma.recipe.findMany({
        where: {
          id: { in: recipeIds }
        },
        include: {
          ingredients: {
            include: {
              ingredient: true
            }
          }
        }
      })
    }
  } catch (erro) {
    console.error("Prisma Neon DB query error:", erro)
  }

  const processRecipeList = (list: any[]) => {
    return list
      .map((receita: any) => {
        let nomesIngredientes: string[] = []
        if (Array.isArray(receita.ingredients)) {
          nomesIngredientes = receita.ingredients.map((ri: any) => 
            typeof ri === 'string' ? ri : (ri.ingredient?.name || ri.name || String(ri))
          )
        } else if (Array.isArray(receita.usedIngredients)) {
          nomesIngredientes = [...receita.usedIngredients, ...(receita.missedIngredients || [])]
        }

        const usedIngredients = nomesIngredientes.filter(ing =>
          listaLimpa.some(userIng => match(ing, userIng))
        )
        const missedIngredients = nomesIngredientes.filter(ing =>
          !listaLimpa.some(userIng => match(ing, userIng))
        )

        return {
          id: String(receita.id),
          title: receita.title,
          image: receita.image,
          category: receita.category || (receita.tags ? receita.tags[0] : 'General'),
          tags: receita.tags || [receita.category || 'Geral'], 
          readyInMinutes: receita.readyInMinutes || 25,
          servings: receita.servings || 2,
          difficulty: (receita.difficulty as 1 | 2 | 3 | 4 | 5) || 2,
          isCreative: receita.isCreative || false,
          usedIngredients,
          missedIngredients,
          strArea: receita.strArea || 'International',
          strInstructions: receita.strInstructions || 'Combine fresh ingredients and cook to perfection.',
          strSource: receita.strSource || ''
        }
      })
      .filter((receita: any) => receita.usedIngredients.length > 0)
      .sort((a, b) => {
        // Sort recipes: most ingredients matched first, then fewest missing ingredients
        if (b.usedIngredients.length !== a.usedIngredients.length) {
          return b.usedIngredients.length - a.usedIngredients.length
        }
        return a.missedIngredients.length - b.missedIngredients.length
      })
  }

  const results = processRecipeList(receitasBD)

  // Fallback to MOCK_RECIPES only if Neon DB returns 0 results
  if (results.length === 0) {
    return processRecipeList(MOCK_RECIPES)
  }

  return results
}

export async function getRecipesByIds(ids: (string | number)[]) {
  if (!ids || ids.length === 0) return []
  const stringIds = ids.map(id => String(id).trim()).filter(Boolean)

  try {
    const receitasBD = await prisma.recipe.findMany({
      where: {
        id: { in: stringIds }
      },
      include: {
        ingredients: {
          include: { ingredient: true }
        }
      }
    })

    const dbMap = new Map((receitasBD as any[]).map((r: any) => [String(r.id), r]))
    const mockMap = new Map(MOCK_RECIPES.map(m => [String(m.id), m]))

    const result = stringIds
      .map(id => {
        if (dbMap.has(id)) {
          const r: any = dbMap.get(id)!
          const nomesIngredientes: string[] = (r.ingredients || []).map((ri: any) => ri.ingredient.name)
          return {
            id: String(r.id),
            title: r.title,
            image: r.image,
            category: r.category || '',
            tags: [r.category || 'Geral'],
            readyInMinutes: r.readyInMinutes,
            servings: r.servings,
            difficulty: r.difficulty as 1 | 2 | 3 | 4 | 5,
            isCreative: r.isCreative,
            usedIngredients: nomesIngredientes,
            missedIngredients: [],
            strArea: r.strArea || '',
            strInstructions: r.strInstructions || '',
            strSource: r.strSource || '',
          }
        }
        if (mockMap.has(id)) {
          return mockMap.get(id)!
        }
        return null
      })
      .filter(Boolean)

    return result
  } catch (erro) {
    console.error("Erro ao buscar receitas por IDs:", erro)
    const mockMap = new Map(MOCK_RECIPES.map(m => [String(m.id), m]))
    return stringIds.map(id => mockMap.get(id)).filter(Boolean)
  }
}
