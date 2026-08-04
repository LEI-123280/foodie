'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { getRecipesByIds } from '../lib/api'
import { Recipe } from '../lib/mockData'

type Tab = 'favorites' | 'history'

interface Props {
  open: boolean
  initialTab: Tab
  favoriteIds: string[]
  historyIds: string[]
  onClose: () => void
  onOpenRecipe: (recipe: Recipe) => void
  onToggleFavorite: (id: string) => void
}

/* ── Mini recipe row ─────────────────────────────────────── */
function MiniCard({ recipe, isFav, onOpen, onToggleFav }: {
  recipe: Recipe; isFav: boolean
  onOpen: () => void; onToggleFav: () => void
}) {
  return (
    <article
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 12px', background: 'var(--white)',
        borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border)',
        cursor: 'pointer', transition: 'border-color 0.15s, transform 0.2s',
        position: 'relative',
      }}
      onClick={onOpen}
      onMouseEnter={e => (e.currentTarget.style.transform = 'translateX(3px)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'translateX(0)')}
    >
      <div style={{ width: 64, height: 64, borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0, background: 'var(--cream-dark)' }}>
        <Image src={recipe.image} alt={recipe.title} width={64} height={64} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <p style={{ fontFamily: 'var(--font-display,serif)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--green)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {recipe.title}
        </p>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--brown)' }}>⏱ {recipe.readyInMinutes} min</span>
          {recipe.strArea && (
            <span style={{ fontSize: '0.68rem', background: 'var(--green-light)', color: 'var(--green-mid)', padding: '1px 7px', borderRadius: 99, fontWeight: 600 }}>
              {recipe.strArea}
            </span>
          )}
        </div>
      </div>

      <button
        style={{
          flexShrink: 0, width: 30, height: 30, borderRadius: '50%', border: 'none',
          background: isFav ? 'var(--terra-light)' : 'var(--cream-dark)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'background 0.15s',
        }}
        onClick={e => { e.stopPropagation(); onToggleFav() }}
        aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
      >
        <svg width="15" height="15" viewBox="0 0 24 24"
          fill={isFav ? '#c5572a' : 'none'}
          stroke={isFav ? '#c5572a' : '#7A6248'}
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </button>
    </article>
  )
}

/* ── Panel ───────────────────────────────────────────────── */
export default function RecipesPanel({ open, initialTab, favoriteIds, historyIds, onClose, onOpenRecipe, onToggleFavorite }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>(initialTab)
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(false)

  // Sync tab when the trigger button specifies which tab to open
  useEffect(() => { if (open) setActiveTab(initialTab) }, [open, initialTab])

  // Fetch whenever the active tab or its IDs change (and panel is open)
  useEffect(() => {
    const ids = activeTab === 'favorites' ? favoriteIds : historyIds
    if (!open || ids.length === 0) { setRecipes([]); return }
    setLoading(true)
    getRecipesByIds(ids)
      .then(r => setRecipes(r as Recipe[]))
      .catch(() => setRecipes([]))
      .finally(() => setLoading(false))
  }, [open, activeTab, favoriteIds, historyIds])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  const currentIds = activeTab === 'favorites' ? favoriteIds : historyIds
  const EMPTY = {
    favorites: { icon: '♡', title: 'No favorites yet', sub: 'Heart a recipe to save it here.' },
    history:   { icon: '🕐', title: 'No history yet',   sub: 'Open a recipe and it will appear here.' },
  }

  /* ── Pill: animate LEFT property (no translateX %) ── */
  const pillLeft = activeTab === 'history' ? 'calc(50%)' : '4px'

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(42,74,30,0.22)',
          backdropFilter: 'blur(2px)',
          zIndex: 200,
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed', top: 0, right: 0,
          height: '100dvh',
          width: 'min(420px, 95vw)',
          background: 'var(--cream)',
          zIndex: 201,
          display: 'flex', flexDirection: 'column',
          boxShadow: '-8px 0 40px rgba(42,74,30,0.15)',
          borderLeft: '1.5px solid var(--border)',
          overflow: 'hidden',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.35s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 20px 0', flexShrink: 0 }}>

          {/* Tab switcher with sliding pill */}
          <div style={{ position: 'relative', display: 'flex', background: 'var(--cream-dark)', padding: 4, borderRadius: 'var(--radius-md)' }}>
            {/* The pill — moves via `left` transition, no percentage confusion */}
            <span style={{
              position: 'absolute', top: 4, bottom: 4,
              left: pillLeft,
              width: 'calc(50% - 4px)',
              background: 'var(--white)',
              borderRadius: 'calc(var(--radius-md) - 3px)',
              boxShadow: 'var(--shadow-sm)',
              transition: 'left 0.25s cubic-bezier(0.16,1,0.3,1)',
              pointerEvents: 'none',
            }} />
            {(['favorites', 'history'] as Tab[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  position: 'relative', display: 'flex', alignItems: 'center', gap: 5,
                  padding: '8px 16px', border: 'none', background: 'none',
                  fontFamily: 'var(--font-body,sans-serif)', fontSize: '0.82rem', fontWeight: 600,
                  color: activeTab === tab ? 'var(--green)' : 'var(--brown)',
                  cursor: 'pointer', whiteSpace: 'nowrap',
                  transition: 'color 0.2s',
                  flex: 1, justifyContent: 'center',
                }}
              >
                {tab === 'favorites' ? '♥ Favorites' : '🕐 History'}
                {(tab === 'favorites' ? favoriteIds : historyIds).length > 0 && (
                  <span style={{
                    background: activeTab === tab ? 'var(--terra)' : 'var(--terra-light)',
                    color: activeTab === tab ? 'white' : 'var(--terra)',
                    padding: '1px 6px', borderRadius: 99, fontSize: '0.68rem', fontWeight: 700,
                  }}>
                    {(tab === 'favorites' ? favoriteIds : historyIds).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Close */}
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 34, height: 34, borderRadius: '50%', border: 'none',
              background: 'var(--cream-dark)', color: 'var(--brown)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', flexShrink: 0, marginLeft: 12,
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--terra-light)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'var(--cream-dark)')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'var(--border)', margin: '16px 20px 0', flexShrink: 0 }} />

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px 24px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingTop: 60, color: 'var(--brown)', fontSize: '0.9rem' }}>
              <span style={{ fontSize: '2rem' }}>🍳</span>
              <span>Loading...</span>
            </div>
          ) : currentIds.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, paddingTop: 64, color: 'var(--brown)' }}>
              <span style={{ fontSize: '2.6rem', opacity: 0.35 }}>{EMPTY[activeTab].icon}</span>
              <p style={{ fontFamily: 'var(--font-display,serif)', fontSize: '1rem', fontWeight: 600, color: 'var(--green)' }}>{EMPTY[activeTab].title}</p>
              <p style={{ fontSize: '0.82rem', lineHeight: 1.5, maxWidth: 220 }}>{EMPTY[activeTab].sub}</p>
            </div>
          ) : recipes.length === 0 && !loading ? (
            /* IDs exist but recipes haven't loaded yet or returned nothing */
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingTop: 60, color: 'var(--brown)', fontSize: '0.9rem' }}>
              <span style={{ fontSize: '2rem' }}>🍳</span>
              <span>Loading...</span>
            </div>
          ) : (
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recipes.map(recipe => (
                <li key={recipe.id}>
                  <MiniCard
                    recipe={recipe}
                    isFav={favoriteIds.includes(recipe.id)}
                    onOpen={() => { onOpenRecipe(recipe); onClose() }}
                    onToggleFav={() => onToggleFavorite(recipe.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  )
}
