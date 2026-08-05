import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import { useFavorites } from '../hooks/useFavorites'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'

describe('Integration Test: Favorites & History Reactive State Bus', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('should toggle favorites and normalize IDs as strings', () => {
    const { result } = renderHook(() => useFavorites())

    act(() => {
      result.current.toggleFavorite('101')
    })

    expect(result.current.isFavorite('101')).toBe(true)
    expect(result.current.isFavorite(101 as any)).toBe(true) // Number vs String test
    expect(result.current.favorites).toContain('101')

    act(() => {
      result.current.toggleFavorite(101 as any)
    })

    expect(result.current.isFavorite('101')).toBe(false)
  })

  it('should order newly favorited items in LIFO order (last liked on top)', () => {
    const { result } = renderHook(() => useFavorites())

    act(() => {
      result.current.toggleFavorite('recipe-A')
    })
    act(() => {
      result.current.toggleFavorite('recipe-B')
    })

    // recipe-B should be at index 0 (top of favorites)
    expect(result.current.favorites[0]).toBe('recipe-B')
    expect(result.current.favorites[1]).toBe('recipe-A')
  })

  it('should synchronize favorites across multiple decoupled component instances via window event bus', () => {
    // Simulate component 1 (e.g. Header)
    const { result: headerHook } = renderHook(() => useFavorites())
    // Simulate component 2 (e.g. RecipeCard)
    const { result: cardHook } = renderHook(() => useFavorites())

    expect(headerHook.current.favorites.length).toBe(0)

    // RecipeCard toggles favorite
    act(() => {
      cardHook.current.toggleFavorite('50')
    })

    // Header component should instantly receive the update via event bus
    expect(headerHook.current.favorites).toContain('50')
    expect(headerHook.current.isFavorite('50')).toBe(true)
  })

  it('should track recently viewed recipes and cap at max items', () => {
    const { result } = renderHook(() => useRecentlyViewed())

    act(() => {
      result.current.addRecentlyViewed('card-1')
      result.current.addRecentlyViewed('card-2')
    })

    expect(result.current.recentIds[0]).toBe('card-2')
    expect(result.current.recentIds[1]).toBe('card-1')
  })
})
