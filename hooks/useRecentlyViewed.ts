'use client'

import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'foodie:recently-viewed'
const MAX_ITEMS = 10

export function useRecentlyViewed() {
  const [recentIds, setRecentIds] = useState<number[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setRecentIds(JSON.parse(stored))
    } catch {}
  }, [])

  const addRecentlyViewed = useCallback((id: number) => {
    setRecentIds((prev) => {
      // Remove duplicate, push to front, trim to MAX_ITEMS
      const next = [id, ...prev.filter((r) => r !== id)].slice(0, MAX_ITEMS)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }, [])

  const clearRecentlyViewed = useCallback(() => {
    setRecentIds([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {}
  }, [])

  return { recentIds, addRecentlyViewed, clearRecentlyViewed, mounted }
}