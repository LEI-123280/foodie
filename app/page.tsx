'use client'

import { useMemo, useState } from 'react'
import EmptyState from '../components/EmptyState'
import FilterBar, { Filters } from '../components/FilterBar'
import IngredientInput from '../components/IngredientInput'
import RecipeCard from '../components/RecipeCard'
import { MOCK_RECIPES } from '../lib/mockData'

const DEFAULT_FILTERS: Filters = {
  maxMissing: null,
  maxTime: null,
  maxDifficulty: null,
  mode: 'all',
}

export default function Home() {
  const [ingredients, setIngredients] = useState<string[]>([])
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)

  /* Filter & sort recipes based on input */
  const filteredRecipes = useMemo(() => {
    let results = MOCK_RECIPES

    // Filter by which user ingredients are used
    if (ingredients.length > 0) {
      results = results.map(r => ({
        ...r,
        usedIngredients: r.usedIngredients.filter(i => ingredients.includes(i)),
      }))
      // Only show recipes that use at least 1 user ingredient
      results = results.filter(r => r.usedIngredients.length > 0)
    }

    if (filters.maxMissing !== null) {
      results = results.filter(r => r.missedIngredients.length <= filters.maxMissing!)
    }

    if (filters.maxTime !== null) {
      results = results.filter(r => r.readyInMinutes <= filters.maxTime!)
    }

    if (filters.maxDifficulty !== null) {
      results = results.filter(r => r.difficulty <= filters.maxDifficulty!)
    }

    if (filters.mode === 'creative') {
      results = results.filter(r => r.isCreative)
    }

    // Sort: fewer missing ingredients first, then faster
    results.sort((a, b) => {
      if (a.missedIngredients.length !== b.missedIngredients.length)
        return a.missedIngredients.length - b.missedIngredients.length
      return a.readyInMinutes - b.readyInMinutes
    })

    return results
  }, [ingredients, filters])

  return (
    <div className="page">
      {/* ── HEADER ── */}
      <header className="header">
        <div className="header__inner">
          <div className="header__logo">
            <span className="header__logo-icon">🍳</span>
            <span className="header__logo-text">Chef do Frigorífico</span>
          </div>
          <nav className="header__nav">
            <a className="header__nav-link" href="#">Como funciona</a>
            <a className="header__nav-link" href="#">Chef Criativo ✨</a>
          </nav>
        </div>
      </header>

      <main>
        {/* ── HERO ── */}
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
              Nós encontramos o que cozinhares a seguir.
            </p>

            {/* Input */}
            <div className="hero__input animate-fade-up animate-fade-up-delay-3">
              <IngredientInput
                ingredients={ingredients}
                onChange={setIngredients}
              />
            </div>
          </div>

          {/* Decorative elements */}
          <div className="hero__deco hero__deco--1" aria-hidden>🥕</div>
          <div className="hero__deco hero__deco--2" aria-hidden>🧄</div>
          <div className="hero__deco hero__deco--3" aria-hidden>🌿</div>
        </section>

        {/* ── RESULTS ── */}
        {(ingredients.length > 0 || filters.maxMissing !== null || filters.maxTime !== null) && (
          <section className="results">
            <div className="results__inner">
              {/* Filter bar */}
              <FilterBar
                filters={filters}
                onChange={setFilters}
                totalResults={filteredRecipes.length}
              />

              {/* Recipe grid */}
              <div className="recipe-grid">
                {filteredRecipes.length === 0 ? (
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
          </section>
        )}

        {/* ── HOW IT WORKS ── */}
        {ingredients.length === 0 && (
          <section className="how-it-works">
            <div className="how-it-works__inner">
              <h2 className="how-it-works__title">Como funciona</h2>
              <div className="steps">
                {[
                  { icon: '🥦', step: '1', title: 'Adiciona ingredientes', desc: 'Escreve o que tens em casa — cenoura, alho, ovos…' },
                  { icon: '🔍', step: '2', title: 'Encontramos receitas', desc: 'Mostramos o que podes fazer agora e o que só falta 1–2 ingredientes.' },
                  { icon: '👨‍🍳', step: '3', title: 'Cozinha e aproveita', desc: 'Passo a passo claro, tempo de preparação e dificuldade real.' },
                ].map(s => (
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

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer__inner">
          <span>🍳 Chef do Frigorífico — sem anúncios, sem perfis, só receitas.</span>
        </div>
      </footer>

      <style jsx>{`
        .page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* ── Header ── */
        .header {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(250,247,242,0.88);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
        }

        .header__inner {
          max-width: 1100px;
          margin: 0 auto;
          padding: 14px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .header__logo {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
        }

        .header__logo-icon { font-size: 1.3rem; }

        .header__logo-text {
          font-family: var(--font-display);
          font-size: 1rem;
          font-weight: 700;
          color: var(--green);
          letter-spacing: -0.01em;
        }

        .header__nav {
          display: flex;
          gap: 24px;
        }

        .header__nav-link {
          font-size: 0.875rem;
          color: var(--brown);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.15s;
        }

        .header__nav-link:hover { color: var(--green); }

        /* ── Hero ── */
        .hero {
          position: relative;
          overflow: hidden;
          padding: 80px 24px 64px;
          text-align: center;
        }

        .hero__inner {
          max-width: 680px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .hero__eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 14px;
          background: var(--green-light);
          border-radius: 99px;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--green-mid);
          margin-bottom: 20px;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }

        .hero__eyebrow-dot {
          width: 6px;
          height: 6px;
          background: var(--green-mid);
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        .hero__title {
          font-family: var(--font-display);
          font-size: clamp(2.5rem, 6vw, 4rem);
          font-weight: 700;
          color: var(--green);
          line-height: 1.1;
          letter-spacing: -0.02em;
          margin-bottom: 16px;
        }

        .hero__title em {
          font-style: italic;
          color: var(--terra);
          font-weight: 300;
        }

        .hero__subtitle {
          font-size: 1rem;
          color: var(--brown);
          line-height: 1.7;
          margin-bottom: 40px;
        }

        .hero__input {
          text-align: left;
        }

        /* Decorative floating emojis */
        .hero__deco {
          position: absolute;
          font-size: 2.5rem;
          opacity: 0.12;
          pointer-events: none;
          user-select: none;
        }

        .hero__deco--1 { top: 15%; left: 5%; transform: rotate(-20deg); font-size: 3rem; }
        .hero__deco--2 { top: 60%; left: 2%; transform: rotate(15deg); }
        .hero__deco--3 { top: 20%; right: 4%; transform: rotate(10deg); font-size: 2rem; }

        /* ── Results ── */
        .results {
          flex: 1;
          padding: 8px 24px 64px;
        }

        .results__inner {
          max-width: 1100px;
          margin: 0 auto;
        }

        .recipe-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
          margin-top: 4px;
        }

        .recipe-grid > :global(.recipe-card) {
          animation: fadeUp 0.4s var(--ease-out) both;
        }

        /* ── How it works ── */
        .how-it-works {
          padding: 64px 24px;
          border-top: 1px solid var(--border);
        }

        .how-it-works__inner {
          max-width: 900px;
          margin: 0 auto;
          text-align: center;
        }

        .how-it-works__title {
          font-family: var(--font-display);
          font-size: 1.75rem;
          font-weight: 600;
          color: var(--green);
          margin-bottom: 40px;
        }

        .steps {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 32px;
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 28px 20px;
          background: var(--white);
          border-radius: var(--radius-lg);
          border: 1.5px solid var(--border);
          box-shadow: var(--shadow-sm);
        }

        .step__icon { font-size: 2rem; }

        .step__num {
          width: 26px;
          height: 26px;
          background: var(--green);
          color: white;
          border-radius: 50%;
          font-size: 0.75rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .step__title {
          font-family: var(--font-display);
          font-size: 1rem;
          font-weight: 600;
          color: var(--green);
        }

        .step__desc {
          font-size: 0.85rem;
          color: var(--brown);
          text-align: center;
          line-height: 1.6;
        }

        /* ── Footer ── */
        .footer {
          border-top: 1px solid var(--border);
          padding: 20px 24px;
        }

        .footer__inner {
          max-width: 1100px;
          margin: 0 auto;
          font-size: 0.8rem;
          color: var(--brown-light);
          text-align: center;
        }

        /* ── Responsive ── */
        @media (max-width: 600px) {
          .header__nav { display: none; }
          .hero { padding: 48px 16px 48px; }
          .recipe-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
