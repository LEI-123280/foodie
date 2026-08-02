import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 A iniciar o download de receitas para a Base de Dados...')

  // Limpar a base de dados para não duplicar se correres o script 2 vezes
  await prisma.recipeIngredient.deleteMany()
  await prisma.recipe.deleteMany()
  await prisma.ingredient.deleteMany()

  // Alfabeto para procurar todas as receitas possíveis na TheMealDB
  const alfabeto = 'abcdefghijklmnopqrstuvwxyz'.split('')
  let totalReceitasInseridas = 0

  for (const letra of alfabeto) {
    console.log(`A procurar receitas com a letra '${letra}'...`)
    try {
      const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${letra}`)
      const data = await res.json()

      if (!data.meals) continue

      for (const prato of data.meals) {
        // Extrair ingredientes desta receita (strIngredient1 até strIngredient20)
        const ingredientesUnicos = new Set<string>()
        for (let i = 1; i <= 20; i++) {
          const ing = prato[`strIngredient${i}`]
          if (ing && ing.trim()) {
            ingredientesUnicos.add(ing.trim().toLowerCase())
          }
        }

        // Se por algum erro a receita não tiver ingredientes, ignoramos
        if (ingredientesUnicos.size === 0) continue

        // 1. Inserir a Receita
        const receitaCriada = await prisma.recipe.create({
          data: {
            title: prato.strMeal,
            image: prato.strMealThumb,
            category: prato.strCategory || 'Unknown',
            strArea: prato.strArea || 'Unknown',
            strInstructions: prato.strInstructions || '',
            strSource: prato.strSource || '',
            // Valores gerados para simular a nossa UI
            readyInMinutes: Math.floor(Math.random() * 40) + 15,
            servings: 2,
            difficulty: Math.floor(Math.random() * 3) + 2,
            isCreative: Math.random() > 0.8,
          },
        })

        // 2. Inserir os Ingredientes e criar as Relações (RecipeIngredient)
        for (const nomeIngrediente of Array.from(ingredientesUnicos)) {
          // Usa upsert para criar o ingrediente apenas se ele ainda não existir na DB geral
          const ingrediente = await prisma.ingredient.upsert({
            where: { name: nomeIngrediente },
            update: {},
            create: { name: nomeIngrediente },
          })

          // Liga a receita ao ingrediente
          await prisma.recipeIngredient.create({
            data: {
              recipeId: receitaCriada.id,
              ingredientId: ingrediente.id,
            },
          })
        }
        totalReceitasInseridas++
      }
    } catch (error) {
      console.error(`Erro ao processar a letra ${letra}:`, error)
    }
  }

  console.log(`✅ Concluído! Foram guardadas ${totalReceitasInseridas} receitas reais na tua Base de Dados.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
