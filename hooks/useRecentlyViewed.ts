'use client'

import { getUserId } from '@/lib/userId'
import { useCallback, useEffect, useState } from 'react'

const MAX_ITEMS = 10
const EVENT_NAME = 'foodie:history-updated'

function getStorageKey() {
  return `foodie:history:${getUserId()}`
}

function getStoredHistory(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(getStorageKey())
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed)) {
        return parsed.map(id => String(id).trim())
      }
    }
  } catch {}
  return []
}

export function useRecentlyViewed() {
  const [recentIds, setRecentIds] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  const syncHistory = useCallback(() => {
    setRecentIds(getStoredHistory())
  }, [])

  useEffect(() => {
    setMounted(true)
    syncHistory()

    const handleUpdate = () => syncHistory()
    window.addEventListener(EVENT_NAME, handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener(EVENT_NAME, handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [syncHistory])

  const addRecentlyViewed = useCallback((id: string | number) => {
    const targetId = String(id).trim()
    if (!targetId) return

    const current = getStoredHistory()
    const next = [targetId, ...current.filter(r => String(r).trim() !== targetId)].slice(0, MAX_ITEMS)
    
    try { 
      localStorage.setItem(getStorageKey(), JSON.stringify(next)) 
      window.dispatchEvent(new Event(EVENT_NAME))
    } catch {}
  }, [])

  const clearRecentlyViewed = useCallback(() => {
    try { 
      localStorage.removeItem(getStorageKey()) 
      window.dispatchEvent(new Event(EVENT_NAME))
    } catch {}
  }, [])

  return { recentIds, addRecentlyViewed, clearRecentlyViewed, mounted }
}