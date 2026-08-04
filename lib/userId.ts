/** Returns a stable UUID for this browser — created once, lives in localStorage. */
export function getUserId(): string {
  if (typeof window === 'undefined') return 'ssr'
  return localStorage.getItem('foodie:uid') ?? (() => {
    const id = crypto.randomUUID()
    localStorage.setItem('foodie:uid', id)
    return id
  })()
}
