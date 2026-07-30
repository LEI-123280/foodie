'use client'

import Image from 'next/image'

interface RecipeCardProps {
  recipe: any // Tipo da receita com usedIngredients e missedIngredients adicionados
  style?: React.CSSProperties
}

function StarRating({ value }: { value: number }) {
  const labels = ['', 'Very Easy', 'Easy', 'Medium', 'Hard', 'Chef Pro']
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

export default function RecipeCard({ recipe, style }: RecipeCardProps) {
  const missingCount = recipe.missedIngredients?.length || 0
  const hasAll = missingCount === 0

  return (
    <article className="recipe-card" style={style}>
      <div className="recipe-card__image-wrap">
        <Image
          src={recipe.image}
          alt={recipe.title}
          width={400}
          height={240}
          className="recipe-card__image"
          style={{ objectFit: 'cover' }}
        />
        <span className={`badge badge--missing${hasAll ? ' badge--complete' : ''}`}>
          {hasAll ? '✓ Have it all!' : `Missing ${missingCount}`}
        </span>
      </div>

      <div className="recipe-card__body">
        <h3 className="recipe-card__title">{recipe.title}</h3>

        <div className="recipe-card__tags">
          {recipe.tags?.slice(0, 2).map((tag: string) => (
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
          
          {/* Show ingredients the user HAS */}
          {recipe.usedIngredients && recipe.usedIngredients.length > 0 && (
            <div className="ingredients-used">
              <span className="ingredients-label">You have:</span>
              <div className="ingredient-list">
                {/* Substitui o bloco do usedIngredients atual por este: */}
                {recipe.usedIngredients.map((ing: string, index: number) => (
                  <span key={`${ing}-${index}`} className="ingredient-chip ingredient-chip--have">
                    ✓ {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Show ingredients that are MISSING */}
          {recipe.missedIngredients && recipe.missedIngredients.length > 0 && (
            <div className="ingredients-missing">
              <span className="ingredients-label">Missing:</span>
              <div className="ingredient-list">
                {recipe.missedIngredients.map((ing: string, index: number) => (
                    <span key={`${ing}-${index}`} className="ingredient-chip ingredient-chip--missing">
                      + {ing}
                    </span>
                  ))}
              </div>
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
          bottom: 10px;
          right: 10px;
          background: rgba(197,87,42,0.9);
          color: white;
        }
        .badge--complete { background: rgba(42,74,30,0.9); }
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
        .recipe-card__footer { display: flex; flex-direction: column; gap: 8px; }
        
        .ingredients-used,
        .ingredients-missing {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        
        .ingredients-label {
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          color: var(--brown);
          letter-spacing: 0.02em;
        }
        
        .ingredient-list {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
        }
        
        .ingredient-chip {
          padding: 3px 7px;
          border-radius: 4px;
          font-size: 0.65rem;
          font-weight: 500;
        }
        
        .ingredient-chip--have {
          background: var(--green-light);
          color: var(--green);
        }
        
        .ingredient-chip--missing {
          background: var(--terra-light);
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
