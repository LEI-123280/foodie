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
    const a = stem(dbIng), b = stem(userIng)
    return a.includes(b) || b.includes(a)
  }

  const stems = listaLimpa.map(stem)

  try {
    const receitasBD = await prisma.recipe.findMany({
      where: {
        ingredients: {
          some: {
            ingredient: {
              OR: stems.map(s => ({
                name: { contains: s }
              }))
            }
          }
        }
      },
      include: {
        ingredients: {
          include: {
            ingredient: true
          }
        }
      }
    })

    const receitasValidas = (receitasBD as any[])
      .map((receita: any) => {
        const nomesIngredientes: string[] = (receita.ingredients || []).map((ri: any) => ri.ingredient.name)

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
          category: receita.category || '',
          tags: [receita.category || 'Geral'], 
          readyInMinutes: receita.readyInMinutes,
          servings: receita.servings,
          difficulty: receita.difficulty as 1 | 2 | 3 | 4 | 5,
          isCreative: receita.isCreative,
          usedIngredients,
          missedIngredients,
          strArea: receita.strArea || '',
          strInstructions: receita.strInstructions || '',
          strSource: receita.strSource || ''
        }
      })
      .filter((receita: any) => 
        listaLimpa.every(ingBuscado => 
          receita.usedIngredients.some((ingPrato: string) => match(ingPrato, ingBuscado))
        )
      )

    return receitasValidas

  } catch (erro) {
    console.error("Erro ao procurar receitas no Prisma:", erro)
    return []
  }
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
