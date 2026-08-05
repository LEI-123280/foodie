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
        padding: '12px 14px', background: '#1E1E1E',
        borderRadius: 'var(--radius-md)', border: '1px solid #3A3A3A',
        cursor: 'pointer', transition: 'border-color 0.15s, transform 0.2s',
        position: 'relative', boxShadow: 'var(--shadow-sm)'
      }}
      onClick={onOpen}
      onMouseEnter={e => (e.currentTarget.style.transform = 'translateX(4px)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'translateX(0)')}
    >
      <div style={{ width: 64, height: 64, borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0, background: '#252525' }}>
        <Image src={recipe.image} alt={recipe.title} width={64} height={64} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <p style={{ fontFamily: 'var(--font-display,serif)', fontSize: '0.92rem', fontWeight: 700, color: '#F5F0E8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {recipe.title}
        </p>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', color: '#9A9080', fontFamily: 'var(--font-mono, monospace)', fontWeight: 600 }}>⏱ {recipe.readyInMinutes} MIN</span>
          {recipe.strArea && (
            <span style={{ fontSize: '0.68rem', background: 'rgba(42,74,30,0.3)', color: '#A3B59D', padding: '1px 8px', borderRadius: 99, fontWeight: 700, fontFamily: 'var(--font-mono, monospace)' }}>
              {recipe.strArea}
            </span>
          )}
        </div>
      </div>

      <button
        style={{
          flexShrink: 0, width: 32, height: 32, borderRadius: '50%', border: '1px solid #3A3A3A',
          background: isFav ? 'rgba(212,148,58,0.2)' : '#252525',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'background 0.15s',
        }}
        onClick={e => { e.stopPropagation(); onToggleFav() }}
        aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
      >
        <svg width="15" height="15" viewBox="0 0 24 24"
          fill={isFav ? '#D4943A' : 'none'}
          stroke={isFav ? '#D4943A' : '#F5F0E8'}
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

  useEffect(() => { if (open) setActiveTab(initialTab) }, [open, initialTab])

  useEffect(() => {
    const ids = activeTab === 'favorites' ? favoriteIds : historyIds
    if (!open || ids.length === 0) { setRecipes([]); return }
    setLoading(true)
    getRecipesByIds(ids)
      .then(r => setRecipes(r as Recipe[]))
      .catch(() => setRecipes([]))
      .finally(() => setLoading(false))
  }, [open, activeTab, favoriteIds, historyIds])

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  const currentIds = activeTab === 'favorites' ? favoriteIds : historyIds
  const EMPTY = {
    favorites: { icon: '♡', title: 'No favorites yet', sub: 'Heart a recipe to save it to your personal list.' },
    history:   { icon: '🕐', title: 'No history yet',   sub: 'Open a recipe card and it will appear here.' },
  }

  const pillLeft = activeTab === 'history' ? 'calc(50% + 2px)' : '3px'

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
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
          width: 'min(440px, 95vw)',
          background: '#141414',
          color: '#F5F0E8',
          zIndex: 201,
          display: 'flex', flexDirection: 'column',
          boxShadow: '-8px 0 40px rgba(0,0,0,0.8)',
          borderLeft: '1px solid #3A3A3A',
          overflow: 'hidden',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.35s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 24px 0', flexShrink: 0, gap: 12 }}>

          {/* Tab switcher (Robust Grid Layout — zero overflow) */}
          <div style={{ 
            position: 'relative', 
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            background: '#252525', 
            padding: 3, 
            borderRadius: '99px', 
            flex: 1,
            maxWidth: '320px', 
            border: '1px solid #3A3A3A',
            overflow: 'hidden'
          }}>
            {/* Sliding Pill */}
            <span style={{
              position: 'absolute', top: 3, bottom: 3,
              left: pillLeft,
              width: 'calc(50% - 5px)',
              background: '#D4943A',
              borderRadius: '99px',
              boxShadow: '0 2px 8px rgba(212,148,58,0.3)',
              transition: 'left 0.25s cubic-bezier(0.16,1,0.3,1)',
              pointerEvents: 'none',
            }} />

            {(['favorites', 'history'] as Tab[]).map(tab => {
              const count = (tab === 'favorites' ? favoriteIds : historyIds).length
              const isActive = activeTab === tab
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    position: 'relative', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    gap: 6,
                    padding: '8px 12px', 
                    border: 'none', 
                    background: 'none',
                    fontFamily: 'var(--font-mono, monospace)', 
                    fontSize: '0.72rem', 
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: isActive ? '#141414' : '#9A9080',
                    cursor: 'pointer', 
                    whiteSpace: 'nowrap',
                    transition: 'color 0.2s',
                    zIndex: 2,
                  }}
                >
                  <span>{tab === 'favorites' ? '♥ FAVORITES' : '🕐 HISTORY'}</span>
                  {count > 0 && (
                    <span style={{
                      background: isActive ? '#141414' : '#3A3A3A',
                      color: isActive ? '#D4943A' : '#F5F0E8',
                      padding: '1px 6px', 
                      borderRadius: 99, 
                      fontSize: '0.65rem', 
                      fontWeight: 700,
                      flexShrink: 0
                    }}>
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 36, height: 36, borderRadius: '50%', border: '1px solid #3A3A3A',
              background: '#252525', color: '#F5F0E8',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', flexShrink: 0,
              transition: 'all 0.15s',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: '#3A3A3A', margin: '20px 24px 0', flexShrink: 0 }} />

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px 28px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, paddingTop: 60, color: '#9A9080', fontSize: '0.85rem' }} className="font-mono">
              <span style={{ fontSize: '2.4rem' }}>🍳</span>
              <span>LOADING RECIPES...</span>
            </div>
          ) : currentIds.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12, paddingTop: 64 }}>
              <span style={{ fontSize: '2.6rem', opacity: 0.35 }}>{EMPTY[activeTab].icon}</span>
              <p style={{ fontFamily: 'var(--font-display,serif)', fontSize: '1.1rem', fontWeight: 700, color: '#F5F0E8' }}>{EMPTY[activeTab].title}</p>
              <p style={{ fontSize: '0.82rem', lineHeight: 1.6, maxWidth: 240, color: '#9A9080' }} className="font-mono">{EMPTY[activeTab].sub}</p>
            </div>
          ) : recipes.length === 0 && !loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, paddingTop: 60, color: '#9A9080', fontSize: '0.85rem' }} className="font-mono">
              <span style={{ fontSize: '2.4rem' }}>🍳</span>
              <span>LOADING...</span>
            </div>
          ) : (
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recipes.map(recipe => (
                <li key={recipe.id}>
                  <MiniCard
                    recipe={recipe}
                    isFav={favoriteIds.some(f => String(f).trim() === String(recipe.id).trim())}
                    onOpen={() => { onOpenRecipe(recipe); onClose() }}
                    onToggleFav={() => onToggleFavorite(String(recipe.id))}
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
