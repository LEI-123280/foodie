'use client'

import Image from 'next/image'
import { useFavorites } from '../hooks/useFavorites'
import { Recipe } from '../lib/mockData'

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
        .star--filled { color: var(--accent); }
        .star--empty  { color: var(--border-light); }
        .star-label   { margin-left: 5px; font-size: 0.7rem; color: var(--text-muted); font-weight: 500; }
      `}</style>
    </div>
  )
}

export default function RecipeCard({ recipe, style, onClick }: RecipeCardProps) {
  const { isFavorite, toggleFavorite, mounted } = useFavorites()
  const missingCount = recipe.missedIngredients.length
  const hasAll = missingCount === 0
  const recipeId = recipe.id
  const favorited = isFavorite(recipeId)

  return (
    <article className="recipe-card" style={style} onClick={onClick}>
      <div className="recipe-card__image-wrap">
        <Image
          src={recipe.image}
          alt={recipe.title}
          width={400}
          height={240}
          className="recipe-card__image"
          style={{ objectFit: 'cover' }}
        />

        {/* Heart button — sits in the top-right corner of the image */}
        {mounted && (
          <button
            className={`heart-btn${favorited ? ' heart-btn--active' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              toggleFavorite(recipeId)
            }}
            aria-label={favorited ? `Remove ${recipe.title} from favorites` : `Add ${recipe.title} to favorites`}
            aria-pressed={favorited}
          >
            <HeartIcon filled={favorited} />
          </button>
        )}

        {recipe.isCreative && (
          <span className="badge badge--creative">✨ Creative Chef</span>
        )}
        <span className={`badge badge--missing${hasAll ? ' badge--complete' : ''}`}>
          {hasAll ? '✓ Have everything!' : `${missingCount} missing`}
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
          <StarRating value={recipe.difficulty} />
          {missingCount > 0 && (
            <div className="missing-list">
              <span className="missing-list__label">Missing: </span>
              {recipe.missedIngredients.map((ing, i) => (
                <span key={ing}>
                  <span className="missing-list__item">{ing}</span>
                  {i < recipe.missedIngredients.length - 1 && ', '}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="recipe-card__cta">
        <button className="recipe-card__btn">View Recipe</button>
      </div>

      <style jsx>{`
        .recipe-card {
          position: relative;
          background: var(--bg-raised);
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: var(--shadow-card);
          border: 1.5px solid var(--border);
          transition: transform 0.25s var(--ease-spring), box-shadow 0.25s, border-color 0.25s;
          cursor: pointer;
          display: flex;
          flex-direction: column;
        }
        .recipe-card:hover {
          transform: translateY(-4px);
          border-color: var(--border-light);
          box-shadow: var(--shadow-glow);
        }
        .recipe-card__image-wrap {
          position: relative;
          height: 260px;
          overflow: hidden;
          background: var(--bg-subtle);
          flex-shrink: 0;
        }
        .recipe-card__image-wrap::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%);
          pointer-events: none;
        }
        .recipe-card__image {
          width: 100% !important;
          height: 100% !important;
          transition: transform 0.4s var(--ease-out);
        }
        .recipe-card:hover .recipe-card__image {
          transform: scale(1.04);
        }

        .heart-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: rgba(0,0,0,0.5);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
          transition: transform 0.2s var(--ease-spring), background 0.15s;
          opacity: 0;
          transform: scale(0.85);
        }
        .recipe-card:hover .heart-btn {
          opacity: 1;
          transform: scale(1);
        }
        .heart-btn--active {
          opacity: 1 !important;
          transform: scale(1) !important;
          background: rgba(0,0,0,0.7) !important;
        }
        .heart-btn:hover {
          transform: scale(1.15) !important;
          background: rgba(0,0,0,0.8);
        }
        .heart-btn:active {
          transform: scale(0.92) !important;
        }

        .badge {
          position: absolute;
          padding: 4px 10px;
          border-radius: 99px;
          font-size: 0.72rem;
          font-weight: 600;
          font-family: var(--font-body, sans-serif);
          backdrop-filter: blur(8px);
          z-index: 1;
        }
        .badge--missing {
          bottom: 10px;
          right: 10px;
          background: rgba(212,148,58,0.85);
          color: white;
        }
        .badge--complete { background: rgba(44,62,46,0.85); }
        .badge--creative {
          top: 10px;
          left: 10px;
          background: rgba(0,0,0,0.7);
          color: var(--accent);
          border: 1px solid rgba(212,148,58,0.3);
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
          color: var(--text);
          line-height: 1.3;
        }
        .recipe-card__tags { display: flex; gap: 5px; flex-wrap: wrap; }
        .recipe-tag {
          padding: 2px 9px;
          background: var(--accent-dim);
          border-radius: 99px;
          font-size: 0.7rem;
          color: var(--accent);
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
          color: var(--text-muted);
        }
        .recipe-card__divider { height: 1px; background: var(--border); }
        .recipe-card__footer { display: flex; flex-direction: column; gap: 7px; }
        .missing-list { font-size: 0.75rem; color: var(--text-muted); }
        .missing-list__label { font-weight: 600; color: var(--accent); }
        .missing-list__item {
          text-decoration: underline;
          text-decoration-style: dotted;
          text-decoration-color: var(--accent);
          color: var(--accent);
        }
        .recipe-card__cta {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transform: translateY(4px);
          transition: opacity 0.2s, transform 0.2s;
          pointer-events: none;
          z-index: 2;
        }
        .recipe-card:hover .recipe-card__cta {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }
        .recipe-card__btn {
          padding: 10px 24px;
          background: var(--accent);
          color: #141414;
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
        .recipe-card__btn:hover { background: var(--accent-hover); }
      `}</style>
    </article>
  )
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill={filled ? '#D4943A' : 'none'}
      stroke={filled ? '#D4943A' : '#9A9080'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transition: 'fill 0.2s, stroke 0.2s, transform 0.2s',
        transform: filled ? 'scale(1.1)' : 'scale(1)',
      }}
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  )
}