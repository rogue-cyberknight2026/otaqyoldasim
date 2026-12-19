import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'otaqyoldasim_saved_ids_v1';

function readStoredIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function useSavedListings() {
  const [savedIds, setSavedIds] = useState<string[]>(() => readStoredIds());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // storage full or unavailable
    }
  }, [savedIds]);

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds],
  );

  const toggleSaved = useCallback((id: string): boolean => {
    let added = false;
    setSavedIds((prev) => {
      if (prev.includes(id)) {
        added = false;
        return prev.filter((item) => item !== id);
      }
      added = true;
      return [...prev, id];
    });
    return added;
  }, []);

  const clearSaved = useCallback(() => {
    setSavedIds([]);
  }, []);

  return { savedIds, isSaved, toggleSaved, clearSaved };
}
