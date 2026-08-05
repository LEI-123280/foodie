'use client'

import { getUserId } from '@/lib/userId'
import { useCallback, useEffect, useState } from 'react'

const EVENT_NAME = 'foodie:favorites-updated'

function getStorageKey() {
  return `foodie:favorites:${getUserId()}`
}

function getStoredFavorites(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(getStorageKey())
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed)) {
        return parsed.map(id => String(id).trim())
      }
    }
  } catch (e) {
    console.error('Failed to parse stored favorites', e)
  }
  return []
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  const syncFavorites = useCallback(() => {
    setFavorites(getStoredFavorites())
  }, [])

  useEffect(() => {
    setMounted(true)
    syncFavorites()

    const handleUpdate = () => syncFavorites()
    window.addEventListener(EVENT_NAME, handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener(EVENT_NAME, handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [syncFavorites])

  const toggleFavorite = useCallback((id: string | number) => {
    const targetId = String(id).trim()
    if (!targetId) return

    const current = getStoredFavorites()
    const exists = current.some(f => String(f).trim() === targetId)

    // Prepend targetId to top of favorites when liked (LIFO order like history)
    const next = exists
      ? current.filter(f => String(f).trim() !== targetId)
      : [targetId, ...current.filter(f => String(f).trim() !== targetId)]

    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(next))
      window.dispatchEvent(new Event(EVENT_NAME))
    } catch (e) {
      console.error('Failed to save favorites to localStorage', e)
    }
  }, [])

  const isFavorite = useCallback(
    (id: string | number) => {
      if (!mounted) return false
      const targetId = String(id).trim()
      return favorites.some(f => String(f).trim() === targetId)
    },
    [favorites, mounted]
  )

  return { favorites, toggleFavorite, isFavorite, mounted }
}