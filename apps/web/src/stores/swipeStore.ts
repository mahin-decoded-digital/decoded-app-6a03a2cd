import { create } from 'zustand';
import { toast } from 'sonner';
import { apiUrl } from '@/lib/api';
import type { SwipeRecord, SwipeDecision } from '@/types';

interface SwipeState {
  swipes: SwipeRecord[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchSwipes: () => Promise<void>;
  recordOwnerSwipe: (ownerId: string, walkerId: string, decision: SwipeDecision) => Promise<boolean>;
  recordWalkerDecision: (ownerId: string, walkerId: string, decision: SwipeDecision) => Promise<void>;
  getMatchesForOwner: (ownerId: string) => SwipeRecord[];
  getMatchesForWalker: (walkerId: string) => SwipeRecord[];
  hasOwnerSwiped: (ownerId: string, walkerId: string) => boolean;
}

export const useSwipeStore = create<SwipeState>()(
  (set, get) => ({
    swipes: [],
    loading: false,
    error: null,
    loaded: false,

    fetchSwipes: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/swipes'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const swipes = await res.json();
        set({ swipes, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load swipes';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    recordOwnerSwipe: async (ownerId, walkerId, decision) => {
      const existing = get().swipes.find(
        s => s.ownerId === ownerId && s.walkerId === walkerId
      );
      if (existing) return false;

      try {
        const res = await fetch(apiUrl('/api/swipes'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ownerId, walkerId, ownerDecision: decision }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newSwipe: SwipeRecord = await res.json();
        set(s => ({ swipes: [...s.swipes, newSwipe] }));
        return newSwipe.isMatch;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to record swipe';
        set({ error: message });
        toast.error(message);
        return false;
      }
    },

    recordWalkerDecision: async (ownerId, walkerId, decision) => {
      const existing = get().swipes.find(
        s => s.ownerId === ownerId && s.walkerId === walkerId
      );
      if (!existing) return;

      const previous = get().swipes;
      set(s => ({
        swipes: s.swipes.map(sw => {
          if (sw.ownerId === ownerId && sw.walkerId === walkerId) {
            return {
              ...sw,
              walkerDecision: decision,
              isMatch: sw.ownerDecision === 'like' && decision === 'like',
            };
          }
          return sw;
        }),
      }));

      try {
        const res = await fetch(apiUrl(`/api/swipes/${existing.id}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ walkerDecision: decision }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: SwipeRecord = await res.json();
        set(s => ({
          swipes: s.swipes.map(sw => sw.id === updated.id ? updated : sw),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to record walker decision';
        set({ swipes: previous, error: message });
        toast.error(message);
      }
    },

    getMatchesForOwner: (ownerId) => {
      return get().swipes.filter(s => s.ownerId === ownerId && s.isMatch);
    },

    getMatchesForWalker: (walkerId) => {
      return get().swipes.filter(s => s.walkerId === walkerId && s.isMatch);
    },

    hasOwnerSwiped: (ownerId, walkerId) => {
      return get().swipes.some(s => s.ownerId === ownerId && s.walkerId === walkerId);
    },
  })
);