import type { RolUsuario } from '../types/auth';

const REVIEWS_STORAGE_KEY = 'gamevault_reviews_v1';
const WISHLIST_STORAGE_KEY = 'gamevault_wishlist_guest_v1';

export function canUseWishlist(role?: RolUsuario | string | null): boolean {
  return role !== 'admin';
}

export function getStoredReviews(): Record<number, string> {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    const normalized: Record<number, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const id = Number(key);
      if (Number.isFinite(id) && typeof value === 'string') {
        normalized[id] = value;
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

export function getGameReview(gameId: number): string {
  const reviews = getStoredReviews();
  return reviews[gameId] ?? '';
}

export function saveGameReview(gameId: number, review: string): void {
  const reviews = getStoredReviews();
  const trimmed = review.trim();
  if (trimmed) {
    reviews[gameId] = trimmed;
  } else {
    delete reviews[gameId];
  }
  localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
}

export function getWishlistIds(): number[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => Number(item))
      .filter((id) => Number.isFinite(id) && id > 0);
  } catch {
    return [];
  }
}

export function toggleWishlistId(gameId: number): number[] {
  const current = getWishlistIds();
  const exists = current.includes(gameId);
  const next = exists
    ? current.filter((id) => id !== gameId)
    : [...current, gameId];
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
  return next;
}