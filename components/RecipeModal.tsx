'use client'

import Image from 'next/image'
import { useEffect } from 'react'
import { AREA_FLAG_MAP, Recipe } from '../lib/mockData'
import RecipeExternalLinks from './RecipeExternalLinks'

interface RecipeModalProps {
  recipe: Recipe
  onClose: () => void
}

function StarRating({ value }: { value: number }) {
  const labels = ['', 'Very Easy', 'Easy', 'Medium', 'Hard', 'Pro Chef']
  return (
    <div className="star-rating" title={labels[value]}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= value ? 'star star--filled' : 'star star--empty'}>
          ★
        </span>
      ))}
      <span className="star-label">{labels[value]}</span>
      <style jsx>{`
        .star-rating { display: flex; align-items: center; gap: 2px; }
        .star { font-size: 1rem; line-height: 1; }
        .star--filled { color: #c5572a; }
        .star--empty  { color: #e5e5e5; }
        .star-label   { margin-left: 8px; font-size: 0.85rem; color: #5c4b41; font-weight: 500; }
      `}</style>
    </div>
  )
}

export default function RecipeModal({ recipe, onClose }: RecipeModalProps) {
  const missingCount = recipe.missedIngredients.length
  const flag = recipe.strArea ? (AREA_FLAG_MAP[recipe.strArea] ?? null) : null

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = 'unset' }
  }, [])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-container" 
        onClick={(e) => e.stopPropagation()} 
      >
        <button className="close-btn" onClick={onClose} aria-label="Close modal">
          ✕
        </button>

        <div className="modal-hero">
          <Image
            src={recipe.image}
            alt={recipe.title}
            fill
            className="modal-image"
            style={{ objectFit: 'cover' }}
            priority
          />
          {missingCount > 0 && (
            <div className="badge-missing">
              Missing {missingCount}
            </div>
          )}
        </div>

        <div className="modal-content">
          <div className="modal-header">
            <h2 className="modal-title">{recipe.title}</h2>
            {flag && (
              <div className="modal-flag">
                <span className="flag-emoji">{flag}</span>
                <span className="flag-text">{recipe.strArea}</span>
              </div>
            )}
          </div>

          <div className="modal-meta">
            <div className="meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
              <span>{recipe.readyInMinutes} min</span>
            </div>
            <div className="meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              <span>{recipe.servings} servings</span>
            </div>
            <StarRating value={recipe.difficulty} />
          </div>

          <div className="divider" />

          <section className="section">
            <h3 className="section-title">Ingredients</h3>
            <div className="pills-container">
              {recipe.usedIngredients.map((ing, i) => (
                <span key={`used-${i}`} className="pill pill--used">
                  <span className="pill-dot" /> {ing}
                </span>
              ))}
              {recipe.missedIngredients.map((ing, i) => (
                <span key={`missed-${i}`} className="pill pill--missed">
                  <span className="pill-dot" /> {ing} <span className="pill-status">MISSING</span>
                </span>
              ))}
            </div>
          </section>

          <section className="section">
            <h3 className="section-title">Instructions</h3>
            <div className="instructions-card">
              {recipe.strInstructions ? (
                recipe.strInstructions.split('\n').filter(step => step.trim()).map((step, i) => (
                  <p key={i} className="step-text">{step}</p>
                ))
              ) : (
                <p>No instructions available for this recipe.</p>
              )}
            </div>
          </section>

          {/* ── External links: YouTube search + original source ── */}
          <RecipeExternalLinks
            title={recipe.title}
            strSource={recipe.strSource}
          />

        </div>
      </div>

      <style jsx>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(4px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          animation: fadeIn 0.2s ease-out;
        }
        .modal-container {
          background: #faf7f2;
          width: 100%;
          max-width: 700px;
          max-height: 90vh;
          border-radius: 24px;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 24px 48px rgba(0,0,0,0.2);
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .close-btn {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          background: white;
          border: 1px solid #e5e5e5;
          color: #333;
          cursor: pointer;
          z-index: 50;
          transition: all 0.2s;
        }
        .close-btn:hover {
          background: #f0f0f0;
          transform: scale(1.1);
        }
        .modal-hero {
          position: relative;
          height: 300px;
          width: 100%;
          background: #ddd;
        }
        .badge-missing {
          position: absolute;
          bottom: -14px;
          right: 24px;
          padding: 6px 16px;
          border-radius: 99px;
          background: #c5572a;
          font-size: 0.85rem;
          font-weight: 700;
          color: white;
          z-index: 10;
          box-shadow: 0 4px 12px rgba(197, 87, 42, 0.3);
        }
        .modal-content {
          padding: 32px;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 16px;
        }
        .modal-title {
          font-family: var(--font-display, serif);
          font-size: 1.8rem;
          font-weight: 700;
          color: #2a4a1e;
          line-height: 1.2;
        }
        .modal-flag {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .flag-emoji { font-size: 1.8rem; line-height: 1; }
        .flag-text { font-size: 0.8rem; color: #a39184; font-weight: 500; }
        .modal-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 24px;
          color: #5c4b41;
          font-size: 0.95rem;
          margin-bottom: 24px;
        }
        .meta-item { display: flex; align-items: center; gap: 6px; }
        .divider { height: 1px; background: #e5e5e5; margin: 32px 0; }
        .section { margin-bottom: 40px; }
        .section-title {
          font-family: var(--font-display, serif);
          font-size: 1.25rem;
          color: #2a4a1e;
          margin-bottom: 16px;
          font-weight: 600;
        }
        .pills-container {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 99px;
          font-size: 0.9rem;
          font-weight: 500;
        }
        .pill-dot { width: 8px; height: 8px; border-radius: 50%; }
        .pill--used { background: #eef2eb; color: #2a4a1e; }
        .pill--used .pill-dot { background: #4a7c36; }
        .pill--missed { background: #faece6; color: #a8451c; }
        .pill--missed .pill-dot { background: #c5572a; }
        .pill-status { font-size: 0.65rem; font-weight: 700; opacity: 0.7; letter-spacing: 0.05em; }
        
        .instructions-card {
          background: white;
          border-radius: 16px;
          padding: 24px;
          border: 1px solid #e5e5e5;
        }
        .step-text {
          color: #333;
          line-height: 1.6;
          font-size: 1rem;
          margin-bottom: 16px;
        }
        .step-text:last-child {
          margin-bottom: 0;
        }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { 
          from { opacity: 0; transform: translateY(20px) scale(0.98); } 
          to { opacity: 1; transform: translateY(0) scale(1); } 
        }
        @media (max-width: 600px) {
          .modal-overlay { padding: 0; align-items: flex-end; }
          .modal-container { max-height: 95vh; border-radius: 24px 24px 0 0; }
          .modal-content { padding: 24px 16px; }
          .modal-meta { gap: 16px; }
        }
      `}</style>
    </div>
  )
}
