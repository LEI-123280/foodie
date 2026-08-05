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
      <span className="star-label font-mono">{labels[value]}</span>
      <style jsx>{`
        .star-rating { display: flex; align-items: center; gap: 2px; }
        .star { font-size: 0.95rem; line-height: 1; }
        .star--filled { color: #D4943A; }
        .star--empty  { color: #3A3A3A; }
        .star-label   { margin-left: 8px; font-size: 0.75rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase; }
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
            <div className="badge-missing font-mono">
              MISSING {missingCount} INGREDIENTS
            </div>
          )}
        </div>

        <div className="modal-content">
          <div className="modal-header">
            <h2 className="modal-title font-display">{recipe.title}</h2>
            {flag && (
              <div className="modal-flag font-mono">
                <span className="flag-emoji">{flag}</span>
                <span className="flag-text">{recipe.strArea}</span>
              </div>
            )}
          </div>

          <div className="modal-meta">
            <div className="meta-item font-mono">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
              <span>{recipe.readyInMinutes} MIN</span>
            </div>
            <div className="meta-item font-mono">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 1 0 7.75"/>
              </svg>
              <span>{recipe.servings} SERVINGS</span>
            </div>
            <StarRating value={recipe.difficulty} />
          </div>

          <div className="divider" />

          <section className="section">
            <h3 className="section-title font-display">Ingredients</h3>
            <div className="pills-container">
              {recipe.usedIngredients.map((ing, i) => (
                <span key={`used-${i}`} className="pill pill--used font-mono">
                  <span className="pill-dot" /> {ing}
                </span>
              ))}
              {recipe.missedIngredients.map((ing, i) => (
                <span key={`missed-${i}`} className="pill pill--missed font-mono">
                  <span className="pill-dot" /> {ing} <span className="pill-status">MISSING</span>
                </span>
              ))}
            </div>
          </section>

          <section className="section">
            <h3 className="section-title font-display">Preparation Instructions</h3>
            <div className="instructions-card">
              {recipe.strInstructions ? (
                recipe.strInstructions.split('\n').filter(step => step.trim()).map((step, i) => (
                  <p key={i} className="step-text font-mono">{step}</p>
                ))
              ) : (
                <p className="font-mono">No instructions available for this recipe.</p>
              )}
            </div>
          </section>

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
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(8px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          animation: fadeIn 0.2s ease-out;
        }
        .modal-container {
          background: #141414;
          width: 100%;
          max-width: 720px;
          max-height: 90vh;
          border-radius: var(--radius-xl);
          overflow-y: auto;
          position: relative;
          box-shadow: var(--shadow-lg);
          border: 1px solid #3A3A3A;
          color: #F5F0E8;
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .close-btn {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          background: #252525;
          border: 1px solid #3A3A3A;
          color: #F5F0E8;
          cursor: pointer;
          z-index: 50;
          transition: all 0.2s;
          box-shadow: var(--shadow-sm);
        }
        .close-btn:hover {
          background: #333333;
          transform: scale(1.08);
        }
        .modal-hero {
          position: relative;
          height: 320px;
          width: 100%;
          background: #1E1E1E;
        }
        .badge-missing {
          position: absolute;
          bottom: 16px;
          right: 20px;
          padding: 6px 16px;
          border-radius: 99px;
          background: #E07A5F;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: #141414;
          z-index: 10;
          box-shadow: var(--shadow-md);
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
          font-size: 2rem;
          font-weight: 700;
          color: #F5F0E8;
          line-height: 1.2;
        }
        .modal-flag {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .flag-emoji { font-size: 1.8rem; line-height: 1; }
        .flag-text { font-size: 0.72rem; color: #9A9080; font-weight: 700; text-transform: uppercase; }
        .modal-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 24px;
          color: #9A9080;
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          margin-bottom: 24px;
        }
        .meta-item { display: flex; align-items: center; gap: 6px; }
        .divider { height: 1px; background: #3A3A3A; margin: 28px 0; }
        .section { margin-bottom: 36px; }
        .section-title {
          font-size: 1.4rem;
          color: #F5F0E8;
          margin-bottom: 16px;
          font-weight: 700;
        }
        .pills-container {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 16px;
          border-radius: 99px;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.04em;
        }
        .pill-dot { width: 8px; height: 8px; border-radius: 50%; }
        .pill--used { background: #252525; border: 1px solid #3A3A3A; color: #A3B59D; }
        .pill--used .pill-dot { background: #4A7C36; }
        .pill--missed { background: #2A1F1C; border: 1px solid #4A2820; color: #E07A5F; }
        .pill--missed .pill-dot { background: #E07A5F; }
        .pill-status { font-size: 0.65rem; font-weight: 700; opacity: 0.8; letter-spacing: 0.05em; }
        
        .instructions-card {
          background: #1E1E1E;
          border-radius: var(--radius-md);
          padding: 24px;
          border: 1px solid #3A3A3A;
        }
        .step-text {
          color: #F5F0E8;
          line-height: 1.7;
          font-size: 0.88rem;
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
          .modal-content { padding: 24px 18px; }
          .modal-meta { gap: 16px; }
        }
      `}</style>
    </div>
  )
}
