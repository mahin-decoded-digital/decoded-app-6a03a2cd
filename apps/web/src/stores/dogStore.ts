import { create } from 'zustand';
import { apiUrl } from '@/lib/api';
import { toast } from 'sonner';
import type { DogProfile } from '@/types';

interface DogState {
  dogs: DogProfile[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchDogs: () => Promise<void>;
  addDog: (dog: Omit<DogProfile, 'id' | 'createdAt'>) => Promise<DogProfile | undefined>;
  updateDog: (dogId: string, updates: Partial<DogProfile>) => Promise<void>;
  removeDog: (dogId: string) => Promise<void>;
  getDogsByOwner: (ownerId: string) => DogProfile[];
}

export const useDogStore = create<DogState>()(
  (set, get) => ({
    dogs: [],
    loading: false,
    error: null,
    loaded: false,

    fetchDogs: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/dogs'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const dogs = await res.json();
        set({ dogs, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load dogs';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    addDog: async (dog) => {
      try {
        const res = await fetch(apiUrl('/api/dogs'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dog),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newDog: DogProfile = await res.json();
        set(s => ({ dogs: [...s.dogs, newDog] }));
        return newDog;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add dog';
        set({ error: message });
        toast.error(message);
        return undefined;
      }
    },

    updateDog: async (dogId, updates) => {
      const previous = get().dogs;
      set(s => ({
        dogs: s.dogs.map(d => (d.id === dogId ? { ...d, ...updates } : d)),
      }));
      try {
        const res = await fetch(apiUrl(`/api/dogs/${dogId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updatedDog: DogProfile = await res.json();
        set(s => ({
          dogs: s.dogs.map(d => (d.id === dogId ? updatedDog : d)),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update dog';
        set({ dogs: previous, error: message });
        toast.error(message);
      }
    },

    removeDog: async (dogId) => {
      const previous = get().dogs;
      set(s => ({ dogs: s.dogs.filter(d => d.id !== dogId) }));
      try {
        const res = await fetch(apiUrl(`/api/dogs/${dogId}`), {
          method: 'DELETE',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not delete the dog — restoring it';
        set({ dogs: previous, error: message });
        toast.error('Could not delete the dog — restoring it');
      }
    },

    getDogsByOwner: (ownerId) => {
      return get().dogs.filter(d => d.ownerId === ownerId);
    },
  })
);