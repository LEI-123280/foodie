'use client'

import { getUserId } from '@/lib/userId'
import { useCallback, useEffect, useState } from 'react'

const MAX_ITEMS = 10
const key = () => `foodie:history:${getUserId()}`

export function useRecentlyViewed() {
  const [recentIds, setRecentIds] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem(key())
      if (stored) setRecentIds(JSON.parse(stored))
    } catch {}
  }, [])

  const addRecentlyViewed = useCallback((id: string) => {
    setRecentIds(prev => {
      const next = [id, ...prev.filter(r => r !== id)].slice(0, MAX_ITEMS)
      try { localStorage.setItem(key(), JSON.stringify(next)) } catch {}
      return next
    })
  }, [])

  const clearRecentlyViewed = useCallback(() => {
    setRecentIds([])
    try { localStorage.removeItem(key()) } catch {}
  }, [])

  return { recentIds, addRecentlyViewed, clearRecentlyViewed, mounted }
}