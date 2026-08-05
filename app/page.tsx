'use client'

import EmptyState from '@/components/EmptyState'
import FilterBar, { Filters } from '@/components/FilterBar'
import IngredientInput from '@/components/IngredientInput'
import RecipeCard from '@/components/RecipeCard'
import RecipeModal from '@/components/RecipeModal'
import RecipesPanel from '@/components/RecipesPanel'
import { buscarReceitasPorIngredientes } from '@/lib/api'
import { Recipe } from '@/lib/mockData'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useFavorites } from '../hooks/useFavorites'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'

const DEFAULT_FILTERS: Filters = {
  maxMissing: null,
  maxTime: null,
  maxDifficulty: null,
  mode: 'all',
  area: null,
}

const VIDEOS = ['/media/lettuce-video.mp4', '/media/tomato-cutting-video.mp4']

export default function Home() {
  const [ingredients, setIngredients] = useState<string[]>([])
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
  
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const [panelOpen, setPanelOpen] = useState(false)
  const [panelTab, setPanelTab] = useState<'favorites' | 'history'>('favorites')

  const [scrolled, setScrolled] = useState(false)
  const [activeVideo, setActiveVideo] = useState(0)

  const { favorites, toggleFavorite, mounted: favMounted } = useFavorites()
  const { recentIds, addRecentlyViewed, mounted: recentMounted } = useRecentlyViewed()

  /* ── Scroll-aware navbar ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── Video crossfade ── */
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveVideo(v => (v + 1) % VIDEOS.length)
    }, 9000)
    return () => clearInterval(interval)
  }, [])

  /* ── Scroll reveal ── */
  const revealRef = useCallback((node: HTMLElement | null) => {
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('revealed')
            observer.unobserve(e.target)
          }
        })
      },
      { threshold: 0.15 }
    )
    node.querySelectorAll('.reveal').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  /* ── Recipe Fetching from Prisma ── */
  useEffect(() => {
    async function loadRecipes() {
      if (ingredients.length === 0) {
        setRecipes([])
        return
      }

      setIsLoading(true)
      try {
        const data = await buscarReceitasPorIngredientes(ingredients)
        setRecipes(data as Recipe[])
      } catch (error) {
        console.error("Failed to fetch recipes:", error)
      } finally {
        setIsLoading(false)
      }
    }

    const timeoutId = setTimeout(() => {
      loadRecipes()
    }, 400)

    return () => clearTimeout(timeoutId)
  }, [ingredients])

  /* ── Recipe filtering ── */
  const filteredRecipes = useMemo(() => {
    let results = recipes

    if (filters.maxMissing !== null)
      results = results.filter((r) => r.missedIngredients.length <= filters.maxMissing!)
    if (filters.maxTime !== null)
      results = results.filter((r) => r.readyInMinutes <= filters.maxTime!)
    if (filters.maxDifficulty !== null)
      results = results.filter((r) => r.difficulty <= filters.maxDifficulty!)
    if (filters.mode === 'creative')
      results = results.filter((r) => r.isCreative)
    if (filters.area !== null)
      results = results.filter((r) => r.strArea === filters.area)

    return [...results].sort((a, b) => {
      if (a.missedIngredients.length !== b.missedIngredients.length)
        return a.missedIngredients.length - b.missedIngredients.length
      return a.readyInMinutes - b.readyInMinutes
    })
  }, [recipes, filters])

  const showResults =
    ingredients.length > 0 || filters.maxMissing !== null || filters.maxTime !== null || filters.area !== null

  return (
    <div className="page" ref={revealRef}>
      {selectedRecipe && (
        <RecipeModal
          recipe={selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
        />
      )}

      <RecipesPanel
        open={panelOpen}
        initialTab={panelTab}
        favoriteIds={favMounted ? favorites : []}
        historyIds={recentMounted ? recentIds : []}
        onClose={() => setPanelOpen(false)}
        onOpenRecipe={(recipe) => {
          setSelectedRecipe(recipe)
          addRecentlyViewed(recipe.id)
        }}
        onToggleFavorite={(id) => toggleFavorite(id)}
      />

      {/* ── HEADER ── */}
      <header className={`header${scrolled ? ' header--scrolled' : ''}`}>
        <div className="header__inner">
          <div className="header__logo">foodie</div>
          <nav className="header__nav">
            <a className="header__nav-link" href="#how">How it works</a>
            <a className="header__nav-link" href="#how">Creative Chef ✨</a>
            
            {favMounted && favorites.length > 0 && (
              <button
                className="header__nav-btn"
                onClick={() => { setPanelTab('favorites'); setPanelOpen(true) }}
              >
                Favorites
                <span className="nav-badge">{favorites.length}</span>
              </button>
            )}

            {recentMounted && recentIds.length > 0 && (
              <button
                className="header__nav-btn"
                onClick={() => { setPanelTab('history'); setPanelOpen(true) }}
              >
                History
                {recentIds.length > 0 && (
                  <span className="nav-badge">{recentIds.length}</span>
                )}
              </button>
            )}
          </nav>
        </div>
      </header>

      <main>
        {/* ── HERO with video background ── */}
        <section className="hero">
          {/* Video layers */}
          <div className="hero__video-container">
            {VIDEOS.map((src, i) => (
              <video
                key={src}
                className={`hero__video${activeVideo === i ? ' hero__video--active' : ''}`}
                src={src}
                autoPlay
                muted
                loop
                playsInline
              />
            ))}
            <div className="hero__overlay" />
          </div>

          <div className="hero__inner">
            <div className="hero__eyebrow animate-fade-up">
              <span className="hero__eyebrow-dot" />
              Zero food waste
            </div>

            <h1 className="hero__title animate-fade-up animate-fade-up-delay-1">
              What&apos;s in<br />
              <em>your fridge?</em>
            </h1>

            <p className="hero__subtitle animate-fade-up animate-fade-up-delay-2">
              Add the ingredients you have at home.<br />
              We&apos;ll find what you can cook next.
            </p>

            <div className="hero__input animate-fade-up animate-fade-up-delay-3">
              <IngredientInput ingredients={ingredients} onChange={setIngredients} />
            </div>
          </div>
        </section>

        {/* ── RESULTS ── */}
        {showResults && (
          <section className="results">
            <div className="results__inner">
              <FilterBar
                filters={filters}
                onChange={setFilters}
                totalResults={filteredRecipes.length}
              />
              <div className="recipe-grid">
                {isLoading ? (
                  <div className="loading-state">
                    <span className="loading-spinner">🍳</span> 
                    Finding recipes...
                  </div>
                ) : filteredRecipes.length === 0 ? (
                  <EmptyState hasIngredients={ingredients.length > 0} />
                ) : (
                  filteredRecipes.map((recipe, i) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      style={{ animationDelay: `${i * 0.06}s` }}
                      onClick={() => {
                        setSelectedRecipe(recipe)
                        addRecentlyViewed(recipe.id)
                      }}
                    />
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── HOW IT WORKS ── */}
        {ingredients.length === 0 && (
          <section id="how" className="how-it-works">
            <div className="how-it-works__inner">
              <h2 className="how-it-works__title reveal">How it works</h2>
              <div className="steps">
                {[
                  { icon: '🥦', step: '01', title: 'Add ingredients', desc: 'Type what you have at home — carrots, garlic, eggs…' },
                  { icon: '🔍', step: '02', title: 'We find recipes', desc: 'We show you what you can make now and what\'s missing only 1–2 ingredients.' },
                  { icon: '👨‍🍳', step: '03', title: 'Cook & enjoy', desc: 'Clear step-by-step, prep time, and real difficulty.' },
                ].map((s, i) => (
                  <div key={s.step} className="step reveal" style={{ transitionDelay: `${i * 0.12}s` }}>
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
        .page { min-height: 100vh; display: flex; flex-direction: column; }

        /* ── Header ── */
        .header {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          background: transparent;
          transition: background 0.4s ease, border-color 0.4s ease, backdrop-filter 0.4s ease;
          border-bottom: 1px solid transparent;
        }
        .header--scrolled {
          background: rgba(20,20,20,0.85);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom-color: var(--border);
        }
        .header__inner {
          max-width: 1100px;
          margin: 0 auto;
          padding: 18px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .header__logo {
          font-family: var(--font-display, serif);
          font-size: 1.75rem;
          font-weight: 700;
          font-style: italic;
          color: var(--accent);
          letter-spacing: -0.04em;
        }
        .header__nav { display: flex; align-items: center; gap: 24px; }
        .header__nav-link {
          font-size: 0.85rem;
          color: rgba(245,240,232,0.7);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
          letter-spacing: 0.01em;
        }
        .header__nav-link:hover { color: var(--accent); }

        .header__nav-btn {
          background: none;
          border: none;
          font-size: 0.85rem;
          color: rgba(245,240,232,0.7);
          font-family: var(--font-body, sans-serif);
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 0;
          transition: color 0.2s;
        }
        .header__nav-btn:hover { 
          color: var(--accent); 
        }
        .nav-badge {
          background: var(--accent-dim);
          color: var(--accent);
          padding: 2px 7px;
          border-radius: 99px;
          font-size: 0.7rem;
          font-weight: 700;
        }

        /* ── Hero ── */
        .hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          overflow: hidden;
        }
        .hero__video-container {
          position: absolute;
          inset: 0;
          z-index: 0;
        }
        .hero__video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0;
          transition: opacity 1.5s ease;
        }
        .hero__video--active { opacity: 1; }
        .hero__overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to bottom,
            rgba(0,0,0,0.45) 0%,
            rgba(0,0,0,0.55) 50%,
            rgba(20,20,20,0.9) 100%
          );
        }
        .hero__inner {
          position: relative;
          z-index: 1;
          max-width: 700px;
          padding: 0 24px;
        }
        .hero__eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          background: rgba(212,148,58,0.15);
          border: 1px solid rgba(212,148,58,0.25);
          border-radius: 99px;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--accent);
          margin-bottom: 24px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .hero__eyebrow-dot {
          width: 6px; height: 6px;
          background: var(--accent);
          border-radius: 50%;
          animation: pulse 2s infinite;
        }
        .hero__title {
          font-family: var(--font-display, serif);
          font-size: clamp(2.8rem, 7vw, 4.5rem);
          font-weight: 700;
          color: var(--text);
          line-height: 1.08;
          letter-spacing: -0.02em;
          margin-bottom: 20px;
        }
        .hero__title em {
          font-style: italic;
          color: var(--accent);
          font-weight: 400;
        }
        .hero__subtitle {
          font-size: 1.05rem;
          color: rgba(245,240,232,0.65);
          line-height: 1.7;
          margin-bottom: 44px;
        }
        .hero__input { text-align: left; }

        /* ── Results ── */
        .results {
          flex: 1;
          padding: 8px 24px 64px;
          position: relative;
          z-index: 1;
        }
        .results__inner { max-width: 1100px; margin: 0 auto; }
        .recipe-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 24px;
          margin-top: 8px;
        }
        .loading-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
          font-size: 1.1rem;
          color: var(--text-muted);
          font-family: var(--font-body, sans-serif);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .loading-spinner {
          font-size: 2.5rem;
          animation: bounce 1.5s infinite var(--ease-spring);
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        /* ── How it works ── */
        .how-it-works {
          padding: 80px 24px;
          border-top: 1px solid var(--border);
          position: relative; z-index: 1;
        }
        .how-it-works__inner {
          max-width: 960px;
          margin: 0 auto;
          text-align: center;
        }
        .how-it-works__title {
          font-family: var(--font-display, serif);
          font-size: 2rem;
          font-weight: 700;
          color: var(--text);
          margin-bottom: 48px;
          letter-spacing: -0.02em;
        }
        .steps {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px;
        }
        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 32px 24px;
          background: var(--bg-raised);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border);
          transition: border-color 0.3s, box-shadow 0.3s, transform 0.3s var(--ease-spring);
          cursor: default;
        }
        .step:hover {
          border-color: var(--border-light);
          box-shadow: var(--shadow-glow);
          transform: translateY(-4px);
        }
        .step:hover .step__icon {
          transform: scale(1.15);
          transition: transform 0.3s var(--ease-spring);
        }
        .step__icon { font-size: 2.2rem; }
        .step__num {
          font-family: var(--font-display, serif);
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--accent);
          letter-spacing: 0.05em;
        }
        .step__title {
          font-family: var(--font-display, serif);
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--text);
        }
        .step__desc {
          font-size: 0.85rem;
          color: var(--text-muted);
          text-align: center;
          line-height: 1.6;
        }

        /* ── Responsive ── */
        @media (max-width: 600px) {
          .header__nav { display: none; }
          .hero { min-height: 100svh; }
          .hero__title { font-size: clamp(2rem, 8vw, 3rem); }
          .recipe-grid { grid-template-columns: 1fr; }
          .steps { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  )
}
