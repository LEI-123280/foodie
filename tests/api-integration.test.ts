import { describe, it, expect, vi } from 'vitest'
import { buscarReceitasPorIngredientes, getRecipesByIds } from '../lib/api'
import { MOCK_RECIPES } from '../lib/mockData'

// Mock prisma to avoid requiring a live DB in test runner
vi.mock('../lib/prisma', () => ({
  prisma: {
    ingredient: {
      findMany: vi.fn().mockImplementation(async ({ where }) => {
        const ors = where?.OR || []
        const names = MOCK_RECIPES.flatMap(r => r.usedIngredients)
        const matched = names.filter(n => ors.some((o: any) => n.toLowerCase().includes((o.name.contains || '').toLowerCase())))
        return matched.map((name, i) => ({ id: `ing-${i}`, name }))
      })
    },
    recipeIngredient: {
      findMany: vi.fn().mockImplementation(async ({ where }) => {
        return MOCK_RECIPES.map(r => ({ recipeId: r.id }))
      })
    },
    recipe: {
      findMany: vi.fn().mockImplementation(async ({ where }) => {
        if (where?.id?.in) {
          const ids: string[] = where.id.in
          return MOCK_RECIPES.filter(r => ids.includes(r.id)).map(r => ({
            ...r,
            category: r.tags[0] || 'General',
            ingredients: r.usedIngredients.map(i => ({ ingredient: { name: i } }))
          }))
        }
        return MOCK_RECIPES.map(r => ({
          ...r,
          category: r.tags[0] || 'General',
          ingredients: r.usedIngredients.map(i => ({ ingredient: { name: i } }))
        }))
      })
    }
  }
}))

describe('Integration Test: Recipe API & Ingredient Matching', () => {
  it('should match plural and singular ingredient stems correctly', async () => {
    // "tomatoes" should match recipes with "tomato"
    const resultsPlural = await buscarReceitasPorIngredientes(['carrots'])
    expect(resultsPlural.length).toBeGreaterThan(0)
    expect(resultsPlural.some(r => r.usedIngredients.some((i: string) => i.includes('carrot')))).toBe(true)

    // "garlics" / "garlic"
    const resultsSingular = await buscarReceitasPorIngredientes(['garlic'])
    expect(resultsSingular.length).toBeGreaterThan(0)
  })

  it('should return empty list when no ingredients provided', async () => {
    const results = await buscarReceitasPorIngredientes([])
    expect(results).toEqual([])
  })

  it('should retrieve recipes by IDs preserving requested order', async () => {
    const targetIds = ['3', '1']
    const fetched = await getRecipesByIds(targetIds)
    expect(fetched.length).toBe(2)
    expect(fetched[0]!.id).toBe('3')
    expect(fetched[1]!.id).toBe('1')
  })

  it('should fall back to mock recipes when DB search yields mock IDs', async () => {
    const fetched = await getRecipesByIds(['2'])
    expect(fetched.length).toBe(1)
    expect(fetched[0]!.title).toBe('Creamy Carrot & Ginger Soup')
  })
})
