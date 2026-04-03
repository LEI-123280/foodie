'use client'

import { KeyboardEvent, useRef, useState } from 'react'
import { SUGGESTED_INGREDIENTS } from '../lib/mockData'

interface IngredientInputProps {
  ingredients: string[]
  onChange: (ingredients: string[]) => void
}

export default function IngredientInput({ ingredients, onChange }: IngredientInputProps) {
  const [input, setInput] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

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

  const unusedSuggestions = SUGGESTED_INGREDIENTS.filter(
    (s) => !ingredients.includes(s)
  ).slice(0, 8)

  return (
    <div className="ingredient-input-wrapper">
      <div
        className="ingredient-box"
        onClick={() => inputRef.current?.focus()}
      >
        <span className="ingredient-box__icon">🥕</span>

        {ingredients.map((ing) => (
          <span key={ing} className="ingredient-tag">
            {ing}
            <button
              className="ingredient-tag__remove"
              onClick={(e) => {
                e.stopPropagation()
                removeIngredient(ing)
              }}
              aria-label={`Remover ${ing}`}
            >
              ×
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          className="ingredient-box__input"
          value={input}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            ingredients.length === 0
              ? 'O que tens no frigorífico? Ex: cenoura, alho…'
              : 'Adicionar mais…'
          }
          aria-label="Adicionar ingrediente"
          autoComplete="off"
        />

        {ingredients.length > 0 && (
          <button className="ingredient-box__search-btn" type="button">
            Encontrar Receitas →
          </button>
        )}
      </div>

      {suggestions.length > 0 && (
        <div className="suggestions-dropdown">
          {suggestions.map((s) => (
            <button
              key={s}
              className="suggestions-dropdown__item"
              onClick={() => addIngredient(s)}
            >
              <span className="suggestions-dropdown__bullet">+</span>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Removemos a condição de length === 0 para que apareça sempre */}
      <div className="quick-add">
        <span className="quick-add__label">Sugestões rápidas:</span>
        <div className="quick-add__chips">
          {/* Usamos a lista completa (ou os primeiros 8) em vez de apenas os "unused" */}
          {SUGGESTED_INGREDIENTS.slice(0, 8).map((s) => {
            const isActive = ingredients.includes(s);
            return (
              <button
                key={s}
                className={`quick-add__chip ${isActive ? 'quick-add__chip--active' : ''}`}
                onClick={() => !isActive && addIngredient(s)}
                disabled={isActive}
              >
                {isActive ? `✓ ${s}` : s}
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
          gap: 8px;
          padding: 12px 16px;
          background: var(--white);
          border: 2px solid var(--border);
          border-radius: var(--radius-xl);
          cursor: text;
          min-height: 60px;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-shadow: var(--shadow-sm);
        }
          .quick-add__chip--active {
          background: var(--green-light) !important;
          border-color: var(--green-mid) !important;
          color: var(--green-mid) !important;
          opacity: 0.7;
          cursor: default;
        }
        .ingredient-box:focus-within {
          border-color: var(--green-mid);
          box-shadow: 0 0 0 4px rgba(61,107,44,0.10), var(--shadow-sm);
        }
        .ingredient-box__icon {
          font-size: 1.25rem;
          flex-shrink: 0;
        }
        .ingredient-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px 4px 12px;
          background: var(--green-light);
          color: var(--green);
          border-radius: 99px;
          font-size: 0.875rem;
          font-weight: 500;
          font-family: var(--font-body, sans-serif);
          animation: tagPop 0.25s var(--ease-spring) both;
          white-space: nowrap;
        }
        .ingredient-tag__remove {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          background: rgba(42,74,30,0.15);
          border: none;
          border-radius: 50%;
          cursor: pointer;
          font-size: 1rem;
          line-height: 1;
          color: var(--green);
          padding: 0;
          transition: background 0.15s;
        }
        .ingredient-tag__remove:hover {
          background: rgba(197,87,42,0.25);
          color: var(--terra);
        }
        .ingredient-box__input {
          flex: 1;
          min-width: 180px;
          border: none;
          outline: none;
          background: transparent;
          font-family: var(--font-body, sans-serif);
          font-size: 0.9375rem;
          color: var(--green);
        }
        .ingredient-box__input::placeholder {
          color: var(--brown-light);
        }
        .ingredient-box__search-btn {
          margin-left: auto;
          flex-shrink: 0;
          padding: 7px 18px;
          background: var(--green);
          color: var(--white);
          border: none;
          border-radius: 99px;
          font-family: var(--font-body, sans-serif);
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s var(--ease-spring);
          white-space: nowrap;
        }
        .ingredient-box__search-btn:hover {
          background: var(--green-mid);
          transform: scale(1.03);
        }
        .suggestions-dropdown {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          background: var(--white);
          border: 1.5px solid var(--border);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-md);
          overflow: hidden;
          z-index: 50;
          animation: fadeUp 0.15s var(--ease-out) both;
        }
        .suggestions-dropdown__item {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 10px 16px;
          background: none;
          border: none;
          text-align: left;
          font-family: var(--font-body, sans-serif);
          font-size: 0.9rem;
          color: var(--green);
          cursor: pointer;
          transition: background 0.12s;
        }
        .suggestions-dropdown__item:hover {
          background: var(--green-light);
        }
        .suggestions-dropdown__bullet {
          width: 20px;
          height: 20px;
          background: var(--green-light);
          color: var(--green-mid);
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.85rem;
          flex-shrink: 0;
        }
        .quick-add {
          margin-top: 14px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
        }
        .quick-add__label {
          font-size: 0.8rem;
          color: var(--brown);
          font-weight: 500;
          white-space: nowrap;
        }
        .quick-add__chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .quick-add__chip {
          padding: 4px 12px;
          background: var(--cream-dark);
          border: 1.5px solid var(--border);
          border-radius: 99px;
          font-family: var(--font-body, sans-serif);
          font-size: 0.8rem;
          color: var(--brown);
          cursor: pointer;
          transition: all 0.15s;
        }
        .quick-add__chip:hover {
          background: var(--green-light);
          border-color: var(--green-mid);
          color: var(--green);
        }
      `}</style>
    </div>
  )
}
