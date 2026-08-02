'use client'

import Image from 'next/image'
import { AREA_FLAG_MAP, Recipe } from '../lib/mockData'

interface RecipeCardProps {
  recipe: Recipe
  style?: React.CSSProperties
  onClick?: () => void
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
        .star-rating { display: flex; align-items: center; gap: 1px; }
        .star { font-size: 0.8rem; line-height: 1; }
        .star--filled { color: var(--terra); }
        .star--empty  { color: var(--border); }
        .star-label   { margin-left: 5px; font-size: 0.7rem; color: var(--brown); font-weight: 500; }
      `}</style>
    </div>
  )
}

export default function RecipeCard({ recipe, style, onClick }: RecipeCardProps) {
  const missingCount = recipe.missedIngredients.length
  const hasAll = missingCount === 0
  const flag = recipe.strArea ? (AREA_FLAG_MAP[recipe.strArea] ?? null) : null

  return (
    <article className="recipe-card" style={style} onClick={onClick} tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick?.() }}
      role="button"
      aria-label={`View recipe: ${recipe.title}`}
    >
      <div className="recipe-card__image-wrap">
        <Image
          src={recipe.image}
          alt={recipe.title}
          width={400}
          height={240}
          className="recipe-card__image"
          style={{ objectFit: 'cover' }}
        />
        {recipe.isCreative && (
          <span className="badge badge--creative">✨ Creative Chef</span>
        )}
        <span className={`badge badge--missing${hasAll ? ' badge--complete' : ''}`}>
          {hasAll ? '✓ You have it all!' : `Missing ${missingCount}`}
        </span>
      </div>

      <div className="recipe-card__body">
        <h3 className="recipe-card__title">{recipe.title}</h3>

        <div className="recipe-card__tags">
          {recipe.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="recipe-tag">{tag}</span>
          ))}
        </div>

        <div className="recipe-card__meta">
          <div className="recipe-card__time">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12,6 12,12 16,14"/>
            </svg>
            <span>{recipe.readyInMinutes} min</span>
          </div>
          <div className="recipe-card__servings">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            <span>{recipe.servings} servings</span>
          </div>
        </div>

        <div className="recipe-card__divider" />

        <div className="recipe-card__footer">
          {/* Stars + flag on the same line */}
          <div className="recipe-card__footer-row">
            <StarRating value={recipe.difficulty} />
            {flag && (
              <span className="recipe-card__flag" title={recipe.strArea}>
                {flag}
              </span>
            )}
          </div>

          {missingCount > 0 && (
            <div className="missing-list">
              <span className="missing-list__label">Missing: </span>
              {recipe.missedIngredients.map((ing, i) => (
                <span key={`${ing}-${i}`}>
                  <span className="missing-list__item">{ing}</span>
                  {i < recipe.missedIngredients.length - 1 && ', '}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="recipe-card__cta">
        <button className="recipe-card__btn" tabIndex={-1}>View Recipe</button>
      </div>

      <style jsx>{`
        .recipe-card {
          position: relative;
          background: var(--white);
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: var(--shadow-card);
          border: 1.5px solid var(--border);
          transition: transform 0.25s var(--ease-spring), box-shadow 0.25s;
          cursor: pointer;
          display: flex;
          flex-direction: column;
        }
        .recipe-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-lg);
        }
        .recipe-card:focus-visible {
          outline: 2px solid var(--terra);
          outline-offset: 3px;
        }
        .recipe-card__image-wrap {
          position: relative;
          height: 200px;
          overflow: hidden;
          background: var(--cream-dark);
          flex-shrink: 0;
        }
        .recipe-card__image {
          width: 100% !important;
          height: 100% !important;
          transition: transform 0.4s var(--ease-out);
        }
        .recipe-card:hover .recipe-card__image {
          transform: scale(1.04);
        }
        .badge {
          position: absolute;
          padding: 4px 10px;
          border-radius: 99px;
          font-size: 0.72rem;
          font-weight: 600;
          font-family: var(--font-body, sans-serif);
          backdrop-filter: blur(8px);
        }
        .badge--missing {
          bottom: 10px;
          right: 10px;
          background: rgba(197,87,42,0.9);
          color: white;
        }
        .badge--complete { background: rgba(42,74,30,0.9); }
        .badge--creative {
          top: 10px;
          left: 10px;
          background: rgba(255,255,255,0.92);
          color: var(--terra);
          border: 1px solid rgba(197,87,42,0.2);
        }
        .recipe-card__body {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
        }
        .recipe-card__title {
          font-family: var(--font-display, serif);
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--green);
          line-height: 1.3;
        }
        .recipe-card__tags { display: flex; gap: 5px; flex-wrap: wrap; }
        .recipe-tag {
          padding: 2px 9px;
          background: var(--cream-dark);
          border-radius: 99px;
          font-size: 0.7rem;
          color: var(--brown);
          font-weight: 500;
          text-transform: capitalize;
        }
        .recipe-card__meta { display: flex; gap: 14px; }
        .recipe-card__time,
        .recipe-card__servings {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.8rem;
          color: var(--brown);
        }
        .recipe-card__divider { height: 1px; background: var(--border); }
        .recipe-card__footer { display: flex; flex-direction: column; gap: 7px; }
        .recipe-card__footer-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .recipe-card__flag {
          font-size: 1.35rem;
          line-height: 1;
          flex-shrink: 0;
          filter: drop-shadow(0 1px 2px rgba(0,0,0,0.12));
          transition: transform 0.2s var(--ease-spring);
        }
        .recipe-card:hover .recipe-card__flag {
          transform: scale(1.15) rotate(-5deg);
        }
        .missing-list { font-size: 0.75rem; color: var(--brown); }
        .missing-list__label { font-weight: 600; color: var(--terra); }
        .missing-list__item {
          text-decoration: underline;
          text-decoration-style: dotted;
          color: var(--terra);
        }
        .recipe-card__cta {
          position: absolute;
          inset: 0;
          background: rgba(42,74,30,0.07);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transform: translateY(4px);
          transition: opacity 0.2s, transform 0.2s;
          pointer-events: none;
        }
        .recipe-card:hover .recipe-card__cta {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }
        .recipe-card__btn {
          padding: 10px 24px;
          background: var(--green);
          color: white;
          border: none;
          border-radius: 99px;
          font-family: var(--font-body, sans-serif);
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: var(--shadow-md);
          transform: translateY(8px);
          transition: transform 0.2s var(--ease-spring), background 0.15s;
        }
        .recipe-card:hover .recipe-card__btn { transform: translateY(0); }
        .recipe-card__btn:hover { background: var(--green-mid); }
      `}</style>
    </article>
  )
}
