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
      <span className="star-label font-mono">{labels[value]}</span>
      <style jsx>{`
        .star-rating { display: flex; align-items: center; gap: 2px; }
        .star { font-size: 0.85rem; line-height: 1; }
        .star--filled { color: #D4943A; }
        .star--empty  { color: #333333; }
        .star-label   { margin-left: 6px; font-size: 0.7rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
      `}</style>
    </div>
  )
}

export default function RecipeCard({ recipe, style, onClick }: RecipeCardProps) {
  const { isFavorite, toggleFavorite, mounted } = useFavorites()
  const missingCount = recipe.missedIngredients.length
  const hasAll = missingCount === 0
  const recipeId = String(recipe.id).trim()
  const favorited = isFavorite(recipeId)

  return (
    <article className="recipe-card" style={style} onClick={onClick}>
      <div className="recipe-card__image-wrap">
        <Image
          src={recipe.image}
          alt={recipe.title}
          width={400}
          height={260}
          className="recipe-card__image"
          style={{ objectFit: 'cover' }}
        />

        {/* Heart button */}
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
          <span className="badge badge--creative font-mono">✨ CREATIVE CHEF</span>
        )}
        <span className={`badge badge--missing font-mono ${hasAll ? 'badge--complete' : ''}`}>
          {hasAll ? '✓ READY TO COOK' : `${missingCount} MISSING`}
        </span>
      </div>

      <div className="recipe-card__body">
        <h3 className="recipe-card__title font-display">{recipe.title}</h3>

        <div className="recipe-card__tags">
          {recipe.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="recipe-tag font-mono">{tag}</span>
          ))}
        </div>

        <div className="recipe-card__meta">
          <div className="recipe-card__meta-item font-mono">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12,6 12,12 16,14"/>
            </svg>
            <span>{recipe.readyInMinutes} MIN</span>
          </div>
          <div className="recipe-card__meta-item font-mono">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 1 0 7.75"/>
            </svg>
            <span>{recipe.servings} SERVINGS</span>
          </div>
        </div>

        <div className="recipe-card__divider" />

        <div className="recipe-card__footer">
          <StarRating value={recipe.difficulty} />
          {missingCount > 0 && (
            <div className="missing-list font-mono">
              <span className="missing-list__label">MISSING: </span>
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
        <button className="recipe-card__btn font-mono">VIEW RECIPE →</button>
      </div>

      <style jsx>{`
        .recipe-card {
          position: relative;
          background: #1E1E1E;
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: var(--shadow-card);
          border: 1px solid #3A3A3A;
          transition: transform 0.3s var(--ease-spring), box-shadow 0.3s, border-color 0.3s;
          cursor: pointer;
          display: flex;
          flex-direction: column;
        }
        .recipe-card:hover {
          transform: translateY(-6px);
          border-color: #4A6246;
          box-shadow: 0 0 20px rgba(42,74,30,0.3);
        }
        .recipe-card__image-wrap {
          position: relative;
          height: 240px;
          overflow: hidden;
          background: #252525;
          flex-shrink: 0;
        }
        .recipe-card__image-wrap::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(20,20,20,0.85) 0%, transparent 60%);
          pointer-events: none;
        }
        .recipe-card__image {
          width: 100% !important;
          height: 100% !important;
          transition: transform 0.5s var(--ease-out);
        }
        .recipe-card:hover .recipe-card__image {
          transform: scale(1.05);
        }

        .heart-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid #3A3A3A;
          background: rgba(20,20,20,0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
          transition: transform 0.2s var(--ease-spring), background 0.15s, border-color 0.15s;
        }
        .heart-btn--active {
          background: rgba(30,30,30,0.95) !important;
          border-color: #D4943A !important;
          box-shadow: 0 0 12px rgba(212,148,58,0.4);
        }
        .heart-btn:hover {
          transform: scale(1.12);
          background: rgba(45,45,45,0.95);
        }

        .badge {
          position: absolute;
          padding: 5px 12px;
          border-radius: 99px;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          backdrop-filter: blur(8px);
          z-index: 1;
        }
        .badge--missing {
          bottom: 12px;
          right: 12px;
          background: rgba(30,30,30,0.85);
          color: #F5F0E8;
          border: 1px solid #3A3A3A;
        }
        .badge--complete { 
          background: #2A4A1E; 
          color: #FFFFFF;
          border: 1px solid #4A6246;
        }
        .badge--creative {
          top: 12px;
          left: 12px;
          background: rgba(20,20,20,0.85);
          color: #D4943A;
          border: 1px solid rgba(212,148,58,0.3);
        }
        .recipe-card__body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          flex: 1;
        }
        .recipe-card__title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #F5F0E8;
          line-height: 1.25;
        }
        .recipe-card__tags { display: flex; gap: 6px; flex-wrap: wrap; }
        .recipe-tag {
          padding: 3px 10px;
          background: rgba(42,74,30,0.3);
          border-radius: 99px;
          font-size: 0.68rem;
          color: #A3B59D;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .recipe-card__meta { display: flex; gap: 16px; }
        .recipe-card__meta-item {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.72rem;
          color: #9A9080;
          font-weight: 700;
          letter-spacing: 0.04em;
        }
        .recipe-card__divider { height: 1px; background: #3A3A3A; }
        .recipe-card__footer { display: flex; flex-direction: column; gap: 8px; }
        .missing-list { font-size: 0.72rem; color: #9A9080; letter-spacing: 0.04em; }
        .missing-list__label { font-weight: 700; color: #E07A5F; }
        .missing-list__item {
          text-decoration: underline;
          text-decoration-style: dotted;
          color: #F5F0E8;
        }
        .recipe-card__cta {
          padding: 0 20px 20px;
        }
        .recipe-card__btn {
          width: 100%;
          padding: 12px 20px;
          background: #2A4A1E;
          color: #FFFFFF;
          border: 1px solid #4A6246;
          border-radius: 99px;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s var(--ease-spring);
        }
        .recipe-card:hover .recipe-card__btn {
          background: #3A523D;
        }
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
      stroke={filled ? '#D4943A' : '#F5F0E8'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transition: 'fill 0.2s, stroke 0.2s, transform 0.2s',
        transform: filled ? 'scale(1.15)' : 'scale(1)',
      }}
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  )
}