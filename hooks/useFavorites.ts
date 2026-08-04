'use client'

import { getUserId } from '@/lib/userId'
import { useCallback, useEffect, useState } from 'react'

const key = () => `foodie:favorites:${getUserId()}`

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem(key())
      if (stored) setFavorites(JSON.parse(stored))
    } catch {}
  }, [])

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
      try { localStorage.setItem(key(), JSON.stringify(next)) } catch {}
      return next
    })
  }, [])

  const isFavorite = useCallback(
    (id: string) => mounted && favorites.includes(id),
    [favorites, mounted]
  )

  return { favorites, toggleFavorite, isFavorite, mounted }
}