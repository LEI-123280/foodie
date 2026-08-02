'use server'

import { prisma } from './prisma'

export async function buscarReceitasPorIngredientes(ingredientes: string[]) {
  if (!ingredientes || ingredientes.length === 0) return []

  const listaLimpa = ingredientes.map(i => i.trim().toLowerCase())

  try {
    const receitasBD = await prisma.recipe.findMany({
      where: {
        ingredients: {
          some: {
            ingredient: {
              name: {
                in: listaLimpa
              }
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

    const receitasValidas = receitasBD
      .map(receita => {
        const nomesIngredientes = receita.ingredients.map(ri => ri.ingredient.name)

        const usedIngredients = nomesIngredientes.filter(ing => 
          listaLimpa.some(userIng => ing.includes(userIng))
        )
        const missedIngredients = nomesIngredientes.filter(ing => 
          !listaLimpa.some(userIng => ing.includes(userIng))
        )

        return {
          id: receita.id,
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
      .filter(receita => 
        listaLimpa.every(ingBuscado => 
          receita.usedIngredients.some(ingPrato => ingPrato.includes(ingBuscado))
        )
      )

    return receitasValidas

  } catch (erro) {
    console.error("Erro ao procurar receitas no Prisma:", erro)
    return []
  }
}
