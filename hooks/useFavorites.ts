'use client'

import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'foodie:favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>([])
  const [mounted, setMounted] = useState(false)

  // Hydration guard: only read localStorage after mount on client
  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setFavorites(JSON.parse(stored))
    } catch {
      // localStorage unavailable or corrupt — start fresh
    }
  }, [])

  const persist = useCallback((ids: number[]) => {
    setFavorites(ids)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
    } catch {
      // Storage quota exceeded or private browsing — silently fail
    }
  }, [])

  const toggleFavorite = useCallback(
    (id: number) => {
      setFavorites((prev) => {
        const next = prev.includes(id)
          ? prev.filter((f) => f !== id)
          : [...prev, id]
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        } catch {}
        return next
      })
    },
    []
  )

  const isFavorite = useCallback(
    (id: number) => mounted && favorites.includes(id),
    [favorites, mounted]
  )

  return { favorites, toggleFavorite, isFavorite, mounted }
}