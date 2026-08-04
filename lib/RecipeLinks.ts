// lib/recipeLinks.ts
export function getYouTubeSearchUrl(title: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' receita')}`;
}

export function isValidUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try { new URL(url); return true; }
  catch { return false; }
}