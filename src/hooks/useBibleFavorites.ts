import {useCallback, useEffect, useState} from 'react';
import type {BibleFavoriteVerse} from '../types/bible';

const FAVORITES_KEY = 'reino-ia:bible-favorites:v1';
const POSITION_KEY = 'reino-ia:bible-position:v1';

export interface BibleReadingPosition {
  bookId: string;
  chapter: number;
}

function loadFavorites(): BibleFavoriteVerse[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is BibleFavoriteVerse =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as BibleFavoriteVerse).key === 'string' &&
          typeof (item as BibleFavoriteVerse).text === 'string',
      )
      .sort((a, b) => b.savedAt - a.savedAt);
  } catch {
    return [];
  }
}

function loadPosition(): BibleReadingPosition {
  try {
    const raw = window.localStorage.getItem(POSITION_KEY);
    if (!raw) return {bookId: 'GEN', chapter: 1};
    const parsed = JSON.parse(raw) as Partial<BibleReadingPosition>;
    if (
      parsed &&
      typeof parsed.bookId === 'string' &&
      typeof parsed.chapter === 'number' &&
      parsed.chapter >= 1
    ) {
      return {bookId: parsed.bookId, chapter: parsed.chapter};
    }
  } catch {
    // Ignore storage read issues
  }
  return {bookId: 'GEN', chapter: 1};
}

export function makeVerseKey(bookId: string, chapter: number, verse: number): string {
  return `${bookId.toUpperCase()}:${chapter}:${verse}`;
}

export function useBibleStorage() {
  const [favorites, setFavorites] = useState<BibleFavoriteVerse[]>(() => loadFavorites());
  const [position, setPositionState] = useState<BibleReadingPosition>(() => loadPosition());

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota issues
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(POSITION_KEY, JSON.stringify(position));
    } catch {
      // Ignore storage quota issues
    }
  }, [position]);

  const setPosition = useCallback((bookId: string, chapter: number) => {
    setPositionState({bookId: bookId.toUpperCase(), chapter});
  }, []);

  const isFavorite = useCallback(
    (bookId: string, chapter: number, verse: number) => {
      const key = makeVerseKey(bookId, chapter, verse);
      return favorites.some((f) => f.key === key);
    },
    [favorites],
  );

  const toggleFavorite = useCallback(
    (item: Omit<BibleFavoriteVerse, 'key' | 'savedAt'>) => {
      const key = makeVerseKey(item.bookId, item.chapter, item.verse);
      setFavorites((prev) => {
        const exists = prev.some((f) => f.key === key);
        if (exists) {
          return prev.filter((f) => f.key !== key);
        }
        return [
          {
            ...item,
            key,
            savedAt: Date.now(),
          },
          ...prev,
        ];
      });
    },
    [],
  );

  return {
    favorites,
    position,
    setPosition,
    isFavorite,
    toggleFavorite,
  };
}
