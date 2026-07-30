/**
 * Busca receitas na TheMealDB contornando o limite de 1 ingrediente.
 * Retorna os dados já formatados para encaixar no teu componente RecipeCard.
 */
export async function buscarReceitasPorIngredientes(ingredientes: string[]) {
  // Se não houver ingredientes, não faz chamadas à API
  if (!ingredientes || ingredientes.length === 0) return []

  // Normalizar array para minúsculas e sem espaços extra
  const listaLimpa = ingredientes.map(i => i.trim().toLowerCase())
  const primeiroIngrediente = listaLimpa[0]

  try {
    // 1. Pesquisa inicial pelo primeiro ingrediente
    const filterRes = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${primeiroIngrediente}`)
    
    // Tratamento básico de erro da requisição
    if (!filterRes.ok) throw new Error('Falha na resposta da API')
    const filterData = await filterRes.json()

    // Se o ingrediente não devolver nada, saímos cedo
    if (!filterData.meals) return []

    // 2. Limitar às primeiras 10 receitas para evitar sobrecarga de rede
    const receitasIniciais = filterData.meals.slice(0, 10)

    // 3. Obter detalhes com Promise.all no endpoint de lookup
    const promessasDetalhes = receitasIniciais.map(async (item: any) => {
      const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${item.idMeal}`)
      const data = await res.json()
      return data.meals ? data.meals[0] : null
    })

    const receitasDetalhadas = await Promise.all(promessasDetalhes)

    // 4. Filtragem local em JS
    const receitasValidas = receitasDetalhadas.filter((prato: any) => {
      if (!prato) return false

      // Excluir sobremesas
      if (prato.strCategory === 'Dessert') return false

      // Extrair ingredientes presentes na receita
      const ingredientesDaReceita: string[] = []
      for (let i = 1; i <= 20; i++) {
        const ing = prato[`strIngredient${i}`]
        if (ing && ing.trim() !== '') {
          ingredientesDaReceita.push(ing.trim().toLowerCase())
        }
      }

      // Garantir que TODOS os ingredientes do utilizador estão nesta receita
      return listaLimpa.every(ingBuscado =>
        ingredientesDaReceita.some(ingPrato => ingPrato.includes(ingBuscado))
      )
    })

    // 5. Retorno limpo e adaptado para o formato do teu RecipeCard
    return receitasValidas.map((prato: any) => {
      // Mapear todos os ingredientes desta receita
      const todosIngredientesReceita: string[] = []
      for (let i = 1; i <= 20; i++) {
        const ing = prato[`strIngredient${i}`]
        if (ing && ing.trim()) todosIngredientesReceita.push(ing.trim().toLowerCase())
      }

      // Separar o que o utilizador TEM do que lhe FALTA para alimentar os badges coloridos
      const usedIngredients = todosIngredientesReceita.filter(ing => 
        listaLimpa.some(userIng => ing.includes(userIng))
      )
      const missedIngredients = todosIngredientesReceita.filter(ing => 
        !listaLimpa.some(userIng => ing.includes(userIng))
      )

      return {
        id: prato.idMeal,
        title: prato.strMeal,
        image: prato.strMealThumb,
        category: prato.strCategory,
        tags: prato.strTags ? prato.strTags.split(',') : [prato.strCategory],
        // TheMealDB não fornece tempos nem dificuldade. Mock values para a UI não quebrar:
        readyInMinutes: Math.floor(Math.random() * 40) + 15,
        servings: 2,
        difficulty: Math.floor(Math.random() * 3) + 2, 
        usedIngredients,
        missedIngredients
      }
    })

  } catch (erro) {
    console.error("Erro ao procurar receitas na TheMealDB:", erro)
    return []
  }
}
