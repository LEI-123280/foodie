'use client'

import EmptyState from '@/components/EmptyState'
import FilterBar, { Filters } from '@/components/FilterBar'
import IngredientInput from '@/components/IngredientInput'
import RecipeCard from '@/components/RecipeCard'
import RecipeModal from '@/components/RecipeModal'
import RecipesPanel from '@/components/RecipesPanel'
import { buscarReceitasPorIngredientes } from '@/lib/api'
import { Recipe } from '@/lib/mockData'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useFavorites } from '../hooks/useFavorites'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'

const DEFAULT_FILTERS: Filters = {
  maxMissing: null,
  maxTime: null,
  maxDifficulty: null,
  mode: 'all',
  area: null,
  strictMatch: false,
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
  const [emailInput, setEmailInput] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const { favorites, toggleFavorite, mounted: favMounted } = useFavorites()
  const { recentIds, addRecentlyViewed, mounted: recentMounted } = useRecentlyViewed()

  /* ── Scroll-aware navbar ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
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

  /* ── Recipe Fetching ── */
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
    }, 100)

    return () => clearTimeout(timeoutId)
  }, [ingredients])

  /* ── Recipe filtering ── */
  const filteredRecipes = useMemo(() => {
    let results = recipes

    // Strict match: recipe must contain EVERY searched ingredient
    if (filters.strictMatch) {
      results = results.filter((r) =>
        ingredients.every(searchedIng =>
          r.usedIngredients.some(recipeIng =>
            recipeIng.toLowerCase().includes(searchedIng.toLowerCase()) ||
            searchedIng.toLowerCase().includes(recipeIng.toLowerCase())
          )
        )
      )
    }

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
  }, [recipes, filters, ingredients])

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

      {/* ── NAVBAR (Perfectly Centered Brand Logo) ── */}
      <header className={`header${scrolled ? ' header--scrolled' : ''}`}>
        <div className="header__inner">
          <div className="header__left font-mono">
            <span>MENU</span>
          </div>

          {/* Centered Brand Logo */}
          <div className="header__brand">
            <span className="brand-title">foodie</span>
            <span className="brand-sub font-mono">RECIPE FINDER</span>
          </div>

          <nav className="header__right font-mono">
            {favMounted && (
              <button
                className="nav-btn"
                onClick={() => { setPanelTab('favorites'); setPanelOpen(true) }}
              >
                FAVORITES <span className="badge-count">({favorites.length})</span>
              </button>
            )}

            {recentMounted && (
              <button
                className="nav-btn"
                onClick={() => { setPanelTab('history'); setPanelOpen(true) }}
              >
                HISTORY <span className="badge-count">({recentIds.length})</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      <main>
        {/* ── FULL-BLEED HERO VIDEO SECTION ── */}
        <section className="hero-section">
          <div className="hero-banner">
            <div className="hero-video-wrap">
              {VIDEOS.map((src, i) => (
                <video
                  key={src}
                  className={`hero-video${activeVideo === i ? ' hero-video--active' : ''}`}
                  src={src}
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ))}
              <div className="hero-overlay" />
            </div>

            <div className="hero-content">
              <div className="hero-bottom-bar">
                <h1 className="hero-heading font-display">
                  100% NATURAL RECIPES SENT DIRECTLY TO YOUR KITCHEN
                </h1>
              </div>
            </div>
          </div>
        </section>

        {/* ── INGREDIENT SEARCH SECTION ── */}
        <section id="search-box" className="search-section">
          <div className="search-inner">
            <span className="search-eyebrow font-mono">WHAT DO YOU HAVE IN YOUR FRIDGE?</span>
            <h2 className="search-title font-display">Select your ingredients to find instant recipes</h2>
            <IngredientInput ingredients={ingredients} onChange={setIngredients} />
          </div>
        </section>

        {/* ── VALUE STATEMENT (Fades out when searching ingredients) ── */}
        <section className={`statement-section${showResults ? ' statement-section--hidden' : ''}`}>
          <h2 className="statement-heading font-display reveal">
            You Should Be Cooking With Fresh Ingredients Every Day.
          </h2>
          <p className="statement-sub font-mono reveal">
            Foodie helps you transform everyday items in your kitchen into healthy, delicious chef-approved meals.
          </p>
        </section>

        {/* ── RESULTS SECTION ── */}
        {showResults && (
          <section className="results-section">
            <div className="results-inner">
              <h2 className="section-title font-display reveal">Recipes You Can Make Right Now</h2>
              <FilterBar
                filters={filters}
                onChange={setFilters}
                totalResults={filteredRecipes.length}
              />
              <div className="recipe-grid">
                {isLoading ? (
                  <div className="loading-state font-mono">
                    <span className="loading-spinner">🍳</span> 
                    CALCULATING INGREDIENT MATCHES...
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

        {/* ── INTERACTIVE FAQ / HOW IT WORKS SECTION ── */}
        <section id="how" className="feature-faq-section">
          <div className="feature-faq-inner">
            {/* Sticky Video Column */}
            <div className="feature-sticky-col reveal">
              <div className="sticky-media-card">
                <video
                  src="/media/lettuce-video.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="sticky-video"
                />
                <div className="sticky-media-overlay" />
                <div className="sticky-media-caption font-display">
                  Your New Everyday Recipe Assistant.
                </div>
              </div>
            </div>

            {/* Right Column: Numbered List */}
            <div className="feature-list-col">
              {[
                {
                  num: '01',
                  q: 'Why do we use Foodie?',
                  a: 'Foodie is made for everyday home cooking. Its intelligent ingredient matching algorithm ensures zero waste from your fridge while creating delicious, healthy meals with items you already own.'
                },
                {
                  num: '02',
                  q: 'How do we find your recipes?',
                  a: 'Simply type or click the ingredients sitting in your fridge or pantry. We search through hundreds of chef-crafted recipes to show you immediate matches and items missing just 1-2 ingredients.'
                },
                {
                  num: '03',
                  q: 'Will it change how I cook?',
                  a: 'Nope! It provides clear step-by-step instructions, prep times, and difficulty ratings so you can use exact measurements without stress or last-minute grocery runs.'
                },
                {
                  num: '04',
                  q: 'What about basic pantry staples?',
                  a: 'Basic kitchen staples like olive oil, salt, pepper, and water are assumed to be in your pantry. We focus on finding recipes for your fresh vegetables, meats, and dairy.'
                }
              ].map((item, idx) => (
                <div key={item.num} className="faq-item reveal" style={{ transitionDelay: `${idx * 0.1}s` }}>
                  <span className="faq-num font-mono">{item.num}</span>
                  <h3 className="faq-question font-display">{item.q}</h3>
                  <p className="faq-answer font-mono">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ARTICLES & GUIDES ROW ── */}
        <section className="guides-section">
          <div className="guides-grid">
            {[
              { title: 'ZERO WASTE COOKING 101', desc: 'Everything you need to know about extending fresh produce lifespan.' },
              { title: 'SEASONAL VEGETABLES GUIDE', desc: 'Discover which ingredients bring maximum flavor this season.' },
              { title: 'CHEF TRICKS & TIPS', desc: 'Simple kitchen techniques to sear, roast, and drizzle like a pro.' },
              { title: 'THE SCIENCE OF FLAVOR', desc: 'Understanding why certain ingredient combinations work so well together.' }
            ].map((g, i) => (
              <div key={i} className="guide-card reveal" style={{ transitionDelay: `${i * 0.08}s` }}>
                <h4 className="guide-title font-mono">{g.title}</h4>
                <p className="guide-desc font-mono">{g.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── DISHES GALLERY CAROUSEL ── */}
        <section className="gallery-section">
          <div className="gallery-track">
            {[
              { src: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=400&fit=crop', alt: 'Fresh salad' },
              { src: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop', alt: 'Healthy bowl' },
              { src: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=400&fit=crop', alt: 'Fresh pizza' },
              { src: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=400&fit=crop', alt: 'Delicious cake' },
              { src: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop', alt: 'Veggie bowl' },
              { src: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop', alt: 'Grilled feast' },
            ].map((img, idx) => (
              <div key={idx} className="gallery-item">
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={300}
                  height={300}
                  className="gallery-img"
                />
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="footer-dark">
        <div className="footer-inner">
          <div className="footer-top">
            {/* Newsletter */}
            <div className="footer-newsletter">
              <p className="newsletter-title font-display">Add yourself to Foodie&apos;s Guest List.</p>
              <p className="newsletter-sub font-mono">
                You&apos;ll also receive curated recipes, kitchen tips around the world, and ideas on how to cook waste-free.
              </p>
              
              {subscribed ? (
                <div className="subscribed-msg font-mono">✓ Thank you for joining our Guest List!</div>
              ) : (
                <form className="newsletter-form" onSubmit={(e) => { e.preventDefault(); if (emailInput) setSubscribed(true); }}>
                  <input
                    type="email"
                    required
                    placeholder="Email address"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="newsletter-input font-mono"
                  />
                  <button type="submit" className="newsletter-btn font-mono">SUBSCRIBE</button>
                </form>
              )}
            </div>

            {/* Links Columns */}
            <div className="footer-links-grid font-mono">
              <div className="footer-col">
                <span className="col-title">SITE</span>
                <a href="#">Home</a>
                <a href="#how">How it Works</a>
                <a href="#how">Recipe Finder</a>
              </div>
              <div className="footer-col">
                <span className="col-title">SUPPORT</span>
                <a href="#">FAQ & Help</a>
                <a href="#">Terms of Service</a>
                <a href="#">Privacy Policy</a>
              </div>
              <div className="footer-col">
                <span className="col-title">CONTACT</span>
                <a href="https://github.com/LEI-123280" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                <a href="https://www.linkedin.com/in/rodrigo-santos-35b72a2a6" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom font-mono">
            <span>© 2026 FOODIE RECIPE FINDER</span>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        .page { min-height: 100vh; background: #141414; color: #F5F0E8; width: 100%; overflow-x: hidden; }

        /* Navbar: Floating Transparent -> Dark Charcoal Glass Blur on Scroll */
        .header {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          background: transparent;
          color: #F5F0E8;
          transition: background 0.35s ease, color 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .header--scrolled {
          background: rgba(20,20,20,0.92);
          backdrop-filter: blur(12px);
          color: #F5F0E8;
          border-bottom: 1px solid #2A2A2A;
          box-shadow: 0 4px 20px rgba(0,0,0,0.6);
        }
        .header__inner {
          max-width: 1360px;
          margin: 0 auto;
          padding: 18px 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
        }
        .header__left {
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: inherit;
          cursor: pointer;
        }
        
        /* Perfectly Centered Brand Logo */
        .header__brand {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          line-height: 1;
        }
        .brand-title {
          font-family: var(--font-display, serif);
          font-size: 1.9rem;
          font-weight: 800;
          font-style: italic;
          color: #D4943A;
          letter-spacing: -0.04em;
        }
        .brand-sub {
          font-size: 0.6rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          opacity: 0.75;
          margin-top: 2px;
          color: #9A9080;
        }
        .header__right { display: flex; align-items: center; gap: 24px; }
        .nav-btn {
          background: none;
          border: none;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: inherit;
          cursor: pointer;
          transition: color 0.15s;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .nav-btn:hover { color: #D4943A; }
        .badge-count { color: #D4943A; }

        /* Full-Bleed Edge-to-Edge Hero Video Section */
        .hero-section {
          width: 100vw;
          position: relative;
          left: 50%; right: 50%;
          margin-left: -50vw; margin-right: -50vw;
          padding: 0;
          overflow: hidden;
        }
        .hero-banner {
          position: relative;
          width: 100%;
          height: 88vh;
          min-height: 560px;
          display: flex;
          align-items: flex-end;
          padding: 0 48px 48px;
        }
        .hero-video-wrap {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;
        }
        .hero-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0;
          transition: opacity 1.5s ease;
        }
        .hero-video--active { opacity: 1; }
        .hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(20,20,20,0.9) 0%,
            rgba(20,20,20,0.4) 50%,
            rgba(20,20,20,0.5) 100%
          );
        }
        .hero-content {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 1360px;
          margin: 0 auto;
        }
        .hero-bottom-bar {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 32px;
          width: 100%;
        }
        .hero-heading {
          font-size: clamp(2.2rem, 5.5vw, 4.2rem);
          font-weight: 700;
          color: #F5F0E8;
          line-height: 1.05;
          letter-spacing: -0.02em;
          max-width: 860px;
          text-shadow: 0 2px 12px rgba(0,0,0,0.6);
        }
        .hero-cta-btn {
          flex-shrink: 0;
          padding: 14px 28px;
          background: #2A4A1E;
          color: #FFFFFF;
          border: 1px solid #4A6246;
          border-radius: 4px;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-decoration: none;
          cursor: pointer;
          transition: transform 0.2s, background 0.2s;
          box-shadow: 0 4px 16px rgba(42,74,30,0.3);
          margin-bottom: 8px;
        }
        .hero-cta-btn:hover {
          background: #3A523D;
          transform: translateY(-2px);
        }

        /* Search Section */
        .search-section {
          padding: 72px 24px 32px;
          max-width: 960px;
          margin: 0 auto;
        }
        .search-inner {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .search-eyebrow {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #D4943A;
        }
        .search-title {
          font-size: clamp(1.8rem, 3.5vw, 2.5rem);
          font-weight: 700;
          color: #F5F0E8;
          line-height: 1.2;
          margin-bottom: 8px;
        }

        /* Statement Section (Fades Out on Search) */
        .statement-section {
          padding: 64px 24px 40px;
          text-align: center;
          max-width: 920px;
          margin: 0 auto;
          opacity: 1;
          max-height: 400px;
          transition: opacity 0.4s ease, max-height 0.4s ease, padding 0.4s ease;
          overflow: hidden;
        }
        .statement-section--hidden {
          opacity: 0;
          max-height: 0px;
          padding: 0 24px;
          pointer-events: none;
        }
        .statement-heading {
          font-size: clamp(2rem, 4vw, 3rem);
          font-weight: 600;
          color: #F5F0E8;
          line-height: 1.2;
          margin-bottom: 16px;
        }
        .statement-sub {
          font-size: 0.88rem;
          color: #9A9080;
          line-height: 1.7;
          max-width: 640px;
          margin: 0 auto;
        }

        /* Results Section */
        .results-section {
          padding: 24px 24px 80px;
          max-width: 1280px;
          margin: 0 auto;
        }
        .section-title {
          font-size: 2rem;
          font-weight: 700;
          color: #F5F0E8;
          margin-bottom: 24px;
        }
        .recipe-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 28px;
          margin-top: 16px;
        }
        .loading-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
          font-size: 0.9rem;
          color: #9A9080;
          letter-spacing: 0.08em;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .loading-spinner {
          font-size: 2.5rem;
          animation: bounceSlow 1.5s infinite cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        /* Feature FAQ Section */
        .feature-faq-section {
          padding: 96px 24px;
          background: #141414;
          border-top: 1px solid #2A2A2A;
        }
        .feature-faq-inner {
          max-width: 1280px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 64px;
          align-items: start;
        }
        .feature-sticky-col {
          position: sticky;
          top: 100px;
        }
        .sticky-media-card {
          position: relative;
          border-radius: 20px;
          overflow: hidden;
          height: 560px;
          box-shadow: 0 16px 40px rgba(0,0,0,0.7);
          border: 1px solid #2A2A2A;
        }
        .sticky-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .sticky-media-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(12,12,12,0.85) 0%, transparent 60%);
        }
        .sticky-media-caption {
          position: absolute;
          bottom: 28px;
          left: 28px;
          right: 28px;
          font-size: 2rem;
          font-weight: 700;
          color: #F5F0E8;
          line-height: 1.2;
        }
        .feature-list-col {
          display: flex;
          flex-direction: column;
          gap: 48px;
        }
        .faq-item {
          border-bottom: 1px solid #2A2A2A;
          padding-bottom: 32px;
        }
        .faq-num {
          font-size: 1.8rem;
          color: #D4943A;
          font-weight: 700;
          display: block;
          margin-bottom: 8px;
        }
        .faq-question {
          font-size: 1.8rem;
          font-weight: 600;
          color: #F5F0E8;
          margin-bottom: 16px;
        }
        .faq-answer {
          font-size: 0.85rem;
          color: #9A9080;
          line-height: 1.7;
        }

        /* Guides Section */
        .guides-section {
          border-top: 1px solid #2A2A2A;
          padding: 48px 24px;
          max-width: 1280px;
          margin: 0 auto;
        }
        .guides-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        .guide-card {
          padding: 24px;
          border-right: 1px solid #2A2A2A;
        }
        .guide-card:last-child { border-right: none; }
        .guide-title {
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #D4943A;
          margin-bottom: 10px;
        }
        .guide-desc {
          font-size: 0.78rem;
          color: #9A9080;
          line-height: 1.6;
        }

        /* Gallery Track */
        .gallery-section {
          overflow: hidden;
          padding: 20px 0 60px;
        }
        .gallery-track {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          padding: 0 24px;
          scrollbar-width: none;
        }
        .gallery-track::-webkit-scrollbar { display: none; }
        .gallery-item {
          flex-shrink: 0;
          width: 240px;
          height: 240px;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #2A2A2A;
        }
        .gallery-img {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .gallery-item:hover .gallery-img { transform: scale(1.06); }

        /* Dark Footer */
        .footer-dark {
          background: #0C0C0C;
          color: #F5F0E8;
          padding: 80px 24px 40px;
          border-top: 1px solid #2A2A2A;
        }
        .footer-inner {
          max-width: 1280px;
          margin: 0 auto;
        }
        .footer-top {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 60px;
          margin-bottom: 80px;
        }
        .newsletter-title {
          font-size: 1.8rem;
          font-weight: 600;
          margin-bottom: 12px;
          color: #F5F0E8;
        }
        .newsletter-sub {
          font-size: 0.8rem;
          color: #9A9080;
          line-height: 1.6;
          margin-bottom: 24px;
          max-width: 480px;
        }
        .newsletter-form {
          display: flex;
          max-width: 460px;
          border: 1px solid #3A3A3A;
          border-radius: 6px;
          overflow: hidden;
          background: #1E1E1E;
        }
        .newsletter-input {
          flex: 1;
          background: transparent;
          border: none;
          padding: 14px 18px;
          color: #F5F0E8;
          font-size: 0.85rem;
          outline: none;
        }
        .newsletter-input::placeholder { color: #666666; }
        .newsletter-btn {
          padding: 14px 24px;
          background: #2A4A1E;
          color: #FFFFFF;
          border: none;
          font-weight: 700;
          font-size: 0.78rem;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: background 0.15s;
        }
        .newsletter-btn:hover { background: #3A523D; }
        .subscribed-msg {
          color: #D4943A;
          font-size: 0.85rem;
          font-weight: 700;
        }
        .footer-links-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 40px;
        }
        .footer-col {
          display: flex;
          flex-direction: column;
          gap: 12px;
          font-size: 0.78rem;
        }
        .col-title {
          color: #F5F0E8;
          font-weight: 700;
          letter-spacing: 0.1em;
          margin-bottom: 4px;
        }
        .footer-col a {
          color: #9A9080;
          text-decoration: none;
          transition: color 0.15s;
        }
        .footer-col a:hover { color: #D4943A; }
        .footer-bottom {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid #2A2A2A;
          padding-top: 32px;
          font-size: 0.75rem;
          color: #666666;
          letter-spacing: 0.08em;
        }

        /* Responsive */
        @media (max-width: 900px) {
          .hero-bottom-bar { flex-direction: column; align-items: flex-start; gap: 20px; }
          .feature-faq-inner { grid-template-columns: 1fr; }
          .feature-sticky-col { position: relative; top: 0; }
          .sticky-media-card { height: 360px; }
          .guides-grid { grid-template-columns: 1fr 1fr; }
          .footer-top { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .header__inner { padding: 14px 18px; }
          .hero-banner { height: 75vh; min-height: 440px; padding: 0 20px 32px; }
          .guides-grid { grid-template-columns: 1fr; }
          .guide-card { border-right: none; border-bottom: 1px solid #2A2A2A; }
        }
      `}</style>
    </div>
  )
}
