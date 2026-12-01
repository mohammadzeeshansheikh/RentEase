import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'rentease_wishlist_ids';

const WishlistContext = createContext(null);

function normalizePropertyId(propertyOrId) {
  if (!propertyOrId) return '';
  if (typeof propertyOrId === 'string' || typeof propertyOrId === 'number') {
    return String(propertyOrId);
  }
  if (typeof propertyOrId === 'object' && propertyOrId.id) {
    return String(propertyOrId.id);
  }
  return '';
}

function readStoredWishlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.map((item) => String(item)).filter(Boolean)));
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [savedIds, setSavedIds] = useState(readStoredWishlist);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota / private mode failures; local React state stays active
    }
  }, [savedIds]);

  const savedIdSet = useMemo(() => new Set(savedIds), [savedIds]);

  const isSaved = useCallback(
    (propertyOrId) => {
      const id = normalizePropertyId(propertyOrId);
      return Boolean(id && savedIdSet.has(id));
    },
    [savedIdSet]
  );

  const addToWishlist = useCallback((propertyOrId) => {
    const id = normalizePropertyId(propertyOrId);
    if (!id) return;
    setSavedIds((prev) => (prev.includes(id) ? prev : [id, ...prev]));
  }, []);

  const removeFromWishlist = useCallback((propertyOrId) => {
    const id = normalizePropertyId(propertyOrId);
    if (!id) return;
    setSavedIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const toggleWishlist = useCallback((propertyOrId) => {
    const id = normalizePropertyId(propertyOrId);
    if (!id) return false;
    let added = false;
    setSavedIds((prev) => {
      if (prev.includes(id)) {
        added = false;
        return prev.filter((item) => item !== id);
      }
      added = true;
      return [id, ...prev];
    });
    return added;
  }, []);

  const clearWishlist = useCallback(() => {
    setSavedIds([]);
  }, []);

  const value = useMemo(
    () => ({
      savedIds,
      savedCount: savedIds.length,
      isSaved,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      clearWishlist,
    }),
    [savedIds, isSaved, addToWishlist, removeFromWishlist, toggleWishlist, clearWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return ctx;
}
