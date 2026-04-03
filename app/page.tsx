'use client'

import EmptyState from '@/components/EmptyState'
import FilterBar, { Filters } from '@/components/FilterBar'
import IngredientInput from '@/components/IngredientInput'
import RecipeCard from '@/components/RecipeCard'
import { fetchRecipesByIngredients } from '@/lib/api'; // A tua nova Server Action
import { Recipe } from '@/lib/mockData'; // Importamos apenas o tipo agora
import { useEffect, useMemo, useRef, useState } from 'react'

const DEFAULT_FILTERS: Filters = {
  maxMissing: null,
  maxTime: null,
  maxDifficulty: null,
  mode: 'all',
}

const EMOJI_POOL = [
  '🍇', '🍈', '🍉', '🍊', '🍋', '🍌', '🍍', '🥭', '🍎', '🍏', '🍐', '🍑', '🍒', '🍓', '🫐', '🥝',
  '🍅', '🫒', '🥥', '🥑', '🍆', '🥔', '🥕', '🌽', '🫑', '🥒', '🥬', '🥦', '🧄', '🧅', '🍄',
  '🥜', '🫘', '🌰', '🫚', '🫛', '🌶️', '🌿', '🍠',
  '🥚', '🧀', '🧈', '🍯', '🧂', '🥛',
  '🍖', '🍗', '🥩', '🥓', '🦪',
]

export default function Home() {
  const [ingredients, setIngredients] = useState<string[]>([])
  const [apiRecipes, setApiRecipes] = useState<Recipe[]>([]) // Estado para receitas da API
  const [isLoading, setIsLoading] = useState(false) // Feedback de carregamento
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const emojiContainerRef = useRef<HTMLDivElement>(null)

  /* ── Emoji spawner ── */
  useEffect(() => {
    const container = emojiContainerRef.current
    if (!container) return

    const spawnEmoji = () => {
      const el = document.createElement('span')
      const emoji    = EMOJI_POOL[Math.floor(Math.random() * EMOJI_POOL.length)]
      const y        = 3 + Math.random() * 90          
      const duration = (28 + Math.random() * 20) * 1000 
      const size     = 1.0 + Math.random() * 1.4        
      const opacity  = 0.05 + Math.random() * 0.10      
      const rotation = -35 + Math.random() * 70         

      el.textContent = emoji
      el.style.cssText = `
        position: absolute;
        left: -70px;
        top: ${y}%;
        font-size: ${size}rem;
        opacity: ${opacity};
        pointer-events: none;
        will-change: transform;
      `
      container.appendChild(el)

      const anim = el.animate(
        [
          { transform: `translateX(0px) rotate(${rotation}deg)` },
          { transform: `translateX(calc(100vw + 140px)) rotate(${rotation}deg)` },
        ],
        { duration, easing: 'linear', fill: 'forwards' }
      )
      anim.onfinish = () => el.remove()
    }

    for (let i = 0; i < 10; i++) {
      setTimeout(spawnEmoji, i * 380)
    }

    let tid: ReturnType<typeof setTimeout>
    const scheduleNext = () => {
      const cooldown = 900 + Math.random() * 1800 
      tid = setTimeout(() => { spawnEmoji(); scheduleNext() }, cooldown)
    }
    scheduleNext()

    return () => clearTimeout(tid)
  }, [])

  /* ── API Search Effect ── */
  useEffect(() => {
    const getRecipes = async () => {
      if (ingredients.length > 0) {
        setIsLoading(true)
        try {
          const data = await fetchRecipesByIngredients(ingredients)
          setApiRecipes(data)
        } catch (error) {
          console.error("Erro ao procurar receitas:", error)
        } finally {
          setIsLoading(false)
        }
      } else {
        setApiRecipes([])
      }
    }
    
    // Pequeno debounce para evitar chamadas excessivas enquanto o utilizador escreve
    const timeoutId = setTimeout(getRecipes, 400)
    return () => clearTimeout(timeoutId)
  }, [ingredients])

  /* ── Recipe filtering ── */
  const filteredRecipes = useMemo(() => {
    // Agora filtramos sobre os resultados que vieram da API
    let results = [...apiRecipes]

    if (filters.maxMissing !== null)
      results = results.filter((r) => r.missedIngredients.length <= filters.maxMissing!)
    if (filters.maxTime !== null)
      results = results.filter((r) => r.readyInMinutes <= filters.maxTime!)
    if (filters.maxDifficulty !== null)
      results = results.filter((r) => r.difficulty <= filters.maxDifficulty!)
    if (filters.mode === 'creative')
      results = results.filter((r) => r.isCreative)

    return results.sort((a, b) => {
      if (a.missedIngredients.length !== b.missedIngredients.length)
        return a.missedIngredients.length - b.missedIngredients.length
      return a.readyInMinutes - b.readyInMinutes
    })
  }, [apiRecipes, filters])

  const showResults =
    ingredients.length > 0 || filters.maxMissing !== null || filters.maxTime !== null

  return (
    <div className="page">
      <div ref={emojiContainerRef} className="bg-emojis" aria-hidden="true" />

      <header className="header">
        <div className="header__inner">
          <div className="header__logo">
            {'foodie'.split('').map((letter, i) => (
              <span
                key={i}
                className="logo-letter"
                style={{ animationDelay: `${i * 0.14}s` }}
              >
                {letter}
              </span>
            ))}
          </div>
          <nav className="header__nav">
            <a className="header__nav-link" href="#">Como funciona</a>
            <a className="header__nav-link" href="#">Chef Criativo ✨</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__inner">
            <div className="hero__eyebrow animate-fade-up">
              <span className="hero__eyebrow-dot" />
              Sem desperdício alimentar
            </div>

            <h1 className="hero__title animate-fade-up animate-fade-up-delay-1">
              O que tens<br />
              <em>no frigorífico?</em>
            </h1>

            <p className="hero__subtitle animate-fade-up animate-fade-up-delay-2">
              Adiciona os ingredientes que tens em casa.<br />
              Nós encontramos o que podes cozinhar a seguir.
            </p>

            <div className="hero__input animate-fade-up animate-fade-up-delay-3">
              <IngredientInput ingredients={ingredients} onChange={setIngredients} />
            </div>
          </div>
        </section>

        {showResults && (
          <section className="results">
            <div className="results__inner">
              <FilterBar
                filters={filters}
                onChange={setFilters}
                totalResults={filteredRecipes.length}
              />
              
              {/* Overlay de carregamento simples */}
              <div style={{ opacity: isLoading ? 0.5 : 1, transition: 'opacity 0.2s' }}>
                <div className="recipe-grid">
                  {filteredRecipes.length === 0 && !isLoading ? (
                    <EmptyState hasIngredients={ingredients.length > 0} />
                  ) : (
                    filteredRecipes.map((recipe, i) => (
                      <RecipeCard
                        key={recipe.id}
                        recipe={recipe}
                        style={{ animationDelay: `${i * 0.06}s` }}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {ingredients.length === 0 && (
          <section className="how-it-works">
            <div className="how-it-works__inner">
              <h2 className="how-it-works__title">Como funciona</h2>
              <div className="steps">
                {[
                  { icon: '🥦', step: '1', title: 'Adiciona ingredientes', desc: 'Escreve o que tens em casa — cenoura, alho, ovos…' },
                  { icon: '🔍', step: '2', title: 'Encontramos receitas', desc: 'Mostramos o que podes fazer agora e o que falta apenas 1–2 ingredientes.' },
                  { icon: '👨‍🍳', step: '3', title: 'Cozinha e aproveita', desc: 'Passo a passo claro, tempo de preparação e dificuldade real.' },
                ].map((s) => (
                  <div key={s.step} className="step">
                    <div className="step__icon">{s.icon}</div>
                    <div className="step__num">{s.step}</div>
                    <h3 className="step__title">{s.title}</h3>
                    <p className="step__desc">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <style jsx>{`
        /* Mantém todo o teu CSS anterior aqui tal como estava */
        .page { min-height: 100vh; display: flex; flex-direction: column; position: relative; }
        .bg-emojis { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
        .header__logo { display: flex; align-items: baseline; padding-top: 14px; overflow: visible; }
        .logo-letter {
          display: inline-block;
          font-family: var(--font-display, serif);
          font-size: 2rem;
          font-weight: 700;
          font-style: italic;
          color: var(--green);
          letter-spacing: -0.10em;
          font-variation-settings: "SOFT" 100, "WONK" 1;
          padding: 0 8px; 
          margin-left: -10px;
          overflow: visible;
          animation: letterWave 5s ease-in-out infinite;
        }
        .logo-letter:first-child { margin-left: 0; }
        @keyframes letterWave {
          0%   { transform: translateY(0);     }
          6%   { transform: translateY(-11px); }
          12%  { transform: translateY(0);     }
          100% { transform: translateY(0);     }
        }
        .header { position: sticky; top: 0; z-index: 100; background: rgba(250,247,242,0.88); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
        .header__inner { max-width: 1100px; margin: 0 auto; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; }
        .header__nav { display: flex; gap: 24px; }
        .header__nav-link { font-size: 0.875rem; color: var(--brown); text-decoration: none; font-weight: 500; transition: color 0.15s; }
        .header__nav-link:hover { color: var(--green); }
        .hero { position: relative; padding: 80px 24px 64px; text-align: center; z-index: 1; }
        .hero__inner { max-width: 680px; margin: 0 auto; }
        .hero__eyebrow { display: inline-flex; align-items: center; gap: 7px; padding: 5px 14px; background: var(--green-light); border-radius: 99px; font-size: 0.8rem; font-weight: 600; color: var(--green-mid); margin-bottom: 20px; letter-spacing: 0.02em; text-transform: uppercase; }
        .hero__eyebrow-dot { width: 6px; height: 6px; background: var(--green-mid); border-radius: 50%; animation: pulse 2s infinite; }
        .hero__title { font-family: var(--font-display, serif); font-size: clamp(2.5rem, 6vw, 4rem); font-weight: 700; color: var(--green); line-height: 1.1; letter-spacing: -0.02em; margin-bottom: 16px; }
        .hero__title em { font-style: italic; color: var(--terra); font-weight: 300; }
        .hero__subtitle { font-size: 1rem; color: var(--brown); line-height: 1.7; margin-bottom: 40px; }
        .hero__input { text-align: left; }
        .results { flex: 1; padding: 8px 24px 64px; position: relative; z-index: 1; }
        .results__inner { max-width: 1100px; margin: 0 auto; }
        .recipe-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; margin-top: 4px; }
        .how-it-works { padding: 64px 24px; border-top: 1px solid var(--border); position: relative; z-index: 1; }
        .how-it-works__inner { max-width: 900px; margin: 0 auto; text-align: center; }
        .how-it-works__title { font-family: var(--font-display, serif); font-size: 1.75rem; font-weight: 600; color: var(--green); margin-bottom: 40px; }
        .steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 32px; }
        .step { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 28px 20px; background: var(--white); border-radius: var(--radius-lg); border: 1.5px solid var(--border); box-shadow: var(--shadow-sm); transition: all 0.4s var(--ease-spring); cursor: pointer; }
        .step:hover { transform: translateY(-8px) scale(1.03); border-color: var(--green-mid); box-shadow: var(--shadow-lg); }
        .step:hover .step__icon { transform: scale(1.2); transition: transform 0.3s var(--ease-spring); }
        .step__icon { font-size: 2rem; }
        .step__num { width: 26px; height: 26px; background: var(--green); color: white; border-radius: 50%; font-size: 0.75rem; font-weight: 700; display: flex; align-items: center; justify-content: center; }
        .step__title { font-family: var(--font-display, serif); font-size: 1rem; font-weight: 600; color: var(--green); }
        .step__desc { font-size: 0.85rem; color: var(--brown); text-align: center; line-height: 1.6; }
        @media (max-width: 600px) { .header__nav { display: none; } .hero { padding: 48px 16px 48px; } .recipe-grid { grid-template-columns: 1fr; } .logo-letter { font-size: 1.6rem; } }
      `}</style>
    </div>
  )
}