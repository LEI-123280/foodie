'use client'

import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { SUGGESTED_INGREDIENTS } from '../lib/mockData'

const FOOD_EMOJIS = ['🥬', '🥕', '🥑', '🥦', '🍅', '🧄', '🧅', '🌽', '🍋', '🌶️', '🍄', '🍳', '🥗', '🍲']

interface IngredientInputProps {
  ingredients: string[]
  onChange: (ingredients: string[]) => void
}

export default function IngredientInput({ ingredients, onChange }: IngredientInputProps) {
  const [input, setInput] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [icon, setIcon] = useState('🥬')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const randomEmoji = FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)]
    setIcon(randomEmoji)
  }, [])

  const addIngredient = (value: string) => {
    const trimmed = value.trim().toLowerCase()
    if (trimmed && !ingredients.includes(trimmed)) {
      onChange([...ingredients, trimmed])
    }
    setInput('')
    setSuggestions([])
    inputRef.current?.focus()
  }

  const removeIngredient = (ingredient: string) => {
    onChange(ingredients.filter((i) => i !== ingredient))
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (suggestions.length > 0) addIngredient(suggestions[0])
      else if (input.trim()) addIngredient(input)
    }
    if (e.key === 'Backspace' && !input && ingredients.length > 0) {
      removeIngredient(ingredients[ingredients.length - 1])
    }
    if (e.key === 'Escape') {
      setSuggestions([])
      setInput('')
    }
  }

  const handleInputChange = (value: string) => {
    const clean = value.replace(',', '')
    setInput(clean)
    if (clean.length >= 2) {
      const filtered = SUGGESTED_INGREDIENTS.filter(
        (s) => s.startsWith(clean.toLowerCase()) && !ingredients.includes(s)
      )
      setSuggestions(filtered.slice(0, 5))
    } else {
      setSuggestions([])
    }
  }

  return (
    <div className="ingredient-input-wrapper">
      <div
        className="ingredient-box"
        onClick={() => inputRef.current?.focus()}
      >
        <span className="ingredient-box__icon">{icon}</span>

        {ingredients.map((ing) => (
          <span key={ing} className="ingredient-tag font-mono">
            {ing}
            <button
              className="ingredient-tag__remove"
              onClick={(e) => {
                e.stopPropagation()
                removeIngredient(ing)
              }}
              aria-label={`Remove ${ing}`}
            >
              ×
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          className="ingredient-box__input font-mono"
          value={input}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            ingredients.length === 0
              ? 'What ingredients do you have? e.g. carrot, garlic, chicken…'
              : 'Add more ingredients…'
          }
          aria-label="Add ingredient"
          autoComplete="off"
        />

        {ingredients.length > 0 && (
          <button className="ingredient-box__search-btn font-mono" type="button">
            FIND RECIPES →
          </button>
        )}
      </div>

      {suggestions.length > 0 && (
        <div className="suggestions-dropdown">
          {suggestions.map((s) => (
            <button
              key={s}
              className="suggestions-dropdown__item font-mono"
              onClick={() => addIngredient(s)}
            >
              <span className="suggestions-dropdown__bullet">+</span>
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="quick-add">
        <span className="quick-add__label font-mono">POPULAR INGREDIENTS:</span>
        <div className="quick-add__chips">
          {SUGGESTED_INGREDIENTS.slice(0, 8).map((s) => {
            const isActive = ingredients.includes(s);
            return (
              <button
                key={s}
                className={`quick-add__chip font-mono ${isActive ? 'quick-add__chip--active' : ''}`}
                onClick={() => !isActive && addIngredient(s)}
                disabled={isActive}
              >
                {isActive ? `✓ ${s}` : `+ ${s}`}
              </button>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .ingredient-input-wrapper {
          position: relative;
          width: 100%;
        }
        .ingredient-box {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          padding: 14px 18px;
          background: #252525;
          border: 1px solid #3A3A3A;
          border-radius: var(--radius-xl);
          cursor: text;
          min-height: 64px;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 16px rgba(0,0,0,0.4);
        }
        .ingredient-box:focus-within {
          border-color: #D4943A;
          box-shadow: 0 0 0 4px rgba(212,148,58,0.15), 0 4px 16px rgba(0,0,0,0.5);
        }
        .ingredient-box__icon {
          font-size: 1.3rem;
          flex-shrink: 0;
        }
        .ingredient-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          background: rgba(212,148,58,0.18);
          color: #D4943A;
          border: 1px solid rgba(212,148,58,0.3);
          border-radius: 99px;
          font-size: 0.8rem;
          font-weight: 700;
          white-space: nowrap;
        }
        .ingredient-tag__remove {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          background: rgba(212,148,58,0.25);
          border: none;
          border-radius: 50%;
          cursor: pointer;
          font-size: 0.95rem;
          line-height: 1;
          color: #D4943A;
          padding: 0;
          transition: background 0.15s;
        }
        .ingredient-tag__remove:hover {
          background: rgba(212,148,58,0.45);
        }
        .ingredient-box__input {
          flex: 1;
          min-width: 200px;
          border: none;
          outline: none;
          background: transparent;
          font-size: 0.85rem;
          color: #F5F0E8;
        }
        .ingredient-box__input::placeholder {
          color: #9A9080;
        }
        .ingredient-box__search-btn {
          margin-left: auto;
          flex-shrink: 0;
          padding: 10px 22px;
          background: #2A4A1E;
          color: #FFFFFF;
          border: 1px solid #4A6246;
          border-radius: 99px;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s var(--ease-spring);
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(42,74,30,0.3);
        }
        .ingredient-box__search-btn:hover {
          background: #3A523D;
          transform: scale(1.02);
        }
        .suggestions-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          right: 0;
          background: #1E1E1E;
          border: 1px solid #3A3A3A;
          border-radius: var(--radius-md);
          box-shadow: 0 12px 32px rgba(0,0,0,0.7);
          overflow: hidden;
          z-index: 50;
        }
        .suggestions-dropdown__item {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 12px 18px;
          background: none;
          border: none;
          text-align: left;
          font-size: 0.85rem;
          color: #F5F0E8;
          cursor: pointer;
          transition: background 0.12s;
        }
        .suggestions-dropdown__item:hover {
          background: rgba(212,148,58,0.15);
        }
        .suggestions-dropdown__bullet {
          width: 20px;
          height: 20px;
          background: rgba(212,148,58,0.2);
          color: #D4943A;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.85rem;
          flex-shrink: 0;
        }
        .quick-add {
          margin-top: 16px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }
        .quick-add__label {
          font-size: 0.72rem;
          color: #9A9080;
          font-weight: 700;
          letter-spacing: 0.08em;
          white-space: nowrap;
        }
        .quick-add__chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .quick-add__chip {
          padding: 5px 14px;
          background: #252525;
          border: 1px solid #3A3A3A;
          border-radius: 99px;
          font-size: 0.75rem;
          color: #F5F0E8;
          cursor: pointer;
          transition: all 0.15s;
        }
        .quick-add__chip:hover {
          background: #2E2E2E;
          border-color: #D4943A;
          color: #D4943A;
        }
        .quick-add__chip--active {
          background: rgba(42,74,30,0.3) !important;
          border-color: #4A6246 !important;
          color: #A3B59D !important;
          opacity: 0.8;
          cursor: default;
        }
      `}</style>
    </div>
  )
}
