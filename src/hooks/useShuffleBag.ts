import { useCallback } from 'react';
import { getQuotesByCategory } from '../data/quotes';
import type { QuoteItem, TaskStatus } from '../types';

function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface UseShuffleBagOptions {
  bags: Record<string, string[]>;
  onUpdateBags: (next: Record<string, string[]>) => void;
}

/**
 * Non-repeating random ("Shuffle Bag") hook.
 * Every quote in a category pool is shown once before the bag refills and reshuffles.
 * Bag state is persisted via the storage layer so refreshes never repeat immediately.
 */
export function useShuffleBag({ bags, onUpdateBags }: UseShuffleBagOptions) {
  const drawQuote = useCallback(
    (category: TaskStatus, avoidId?: string): QuoteItem => {
      const pool = getQuotesByCategory(category);
      const validIds = new Set(pool.map((q) => q.id));

      let currentBag = (bags[category] ?? []).filter((id) => validIds.has(id));
      if (currentBag.length === 0) {
        currentBag = fisherYatesShuffle(pool.map((q) => q.id));
        // Avoid immediate duplicate across refill boundary if pool has > 1 item.
        if (avoidId && currentBag.length > 1 && currentBag[0] === avoidId) {
          const swapIndex = 1 + Math.floor(Math.random() * (currentBag.length - 1));
          [currentBag[0], currentBag[swapIndex]] = [currentBag[swapIndex], currentBag[0]];
        }
      }

      const [nextId, ...rest] = currentBag;
      const nextBags = {
        ...bags,
        [category]: rest,
      };
      onUpdateBags(nextBags);

      return pool.find((q) => q.id === nextId) ?? pool[0];
    },
    [bags, onUpdateBags]
  );

  const getRemainingCount = useCallback(
    (category: TaskStatus) => {
      const pool = getQuotesByCategory(category);
      const validIds = new Set(pool.map((q) => q.id));
      const remaining = (bags[category] ?? []).filter((id) => validIds.has(id)).length;
      return { remaining: remaining === 0 ? pool.length : remaining, total: pool.length };
    },
    [bags]
  );

  return { drawQuote, getRemainingCount };
}
