import { create } from 'zustand';
import { apiUrl } from '@/lib/api';
import { toast } from 'sonner';
import type { WalkerProfile, Review, AvailabilitySlot } from '@/types';

interface WalkerState {
  profiles: WalkerProfile[];
  reviews: Review[];
  availabilitySlots: AvailabilitySlot[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchWalkerProfiles: () => Promise<void>;
  upsertProfile: (profile: Omit<WalkerProfile, 'id' | 'createdAt'> & { id?: string }) => Promise<void>;
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => Promise<void>;
  addAvailabilitySlot: (slot: Omit<AvailabilitySlot, 'id' | 'createdAt'>) => Promise<void>;
  removeAvailabilitySlot: (slotId: string) => Promise<void>;
  markSlotBooked: (slotId: string) => Promise<void>;
  getProfileByWalkerId: (walkerId: string) => WalkerProfile | undefined;
  getReviewsByWalkerId: (walkerId: string) => Review[];
  getSlotsByWalkerId: (walkerId: string) => AvailabilitySlot[];
}

export const useWalkerStore = create<WalkerState>()(
  (set, get) => ({
    profiles: [],
    reviews: [],
    availabilitySlots: [],
    loading: false,
    error: null,
    loaded: false,

    fetchWalkerProfiles: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/walkerprofiles'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const profiles = await res.json();
        set({ profiles, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load walker profiles';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    upsertProfile: async (profile) => {
      try {
        const res = await fetch(apiUrl('/api/walkerprofiles'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profile),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const savedProfile: WalkerProfile = await res.json();
        set((s) => {
          const existing = s.profiles.find((p) => p.walkerId === savedProfile.walkerId);
          if (existing) {
            return {
              profiles: s.profiles.map((p) =>
                p.walkerId === savedProfile.walkerId ? savedProfile : p
              ),
            };
          } else {
            return { profiles: [...s.profiles, savedProfile] };
          }
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to save walker profile';
        set({ error: message });
        toast.error(message);
      }
    },

    addReview: async (review) => {
      try {
        const res = await fetch(apiUrl('/api/reviews'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(review),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const savedReview: Review = await res.json();
        set((s) => ({ reviews: [...s.reviews, savedReview] }));
        // Recalculate walker rating
        const allReviews = [...get().reviews].filter((r) => r.walkerId === review.walkerId);
        const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
        set((s) => ({
          profiles: s.profiles.map((p) =>
            p.walkerId === review.walkerId
              ? { ...p, rating: Math.round(avg * 10) / 10, reviewCount: allReviews.length }
              : p
          ),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add review';
        set({ error: message });
        toast.error(message);
      }
    },

    addAvailabilitySlot: async (slot) => {
      try {
        const res = await fetch(apiUrl('/api/availabilityslots'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(slot),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const savedSlot: AvailabilitySlot = await res.json();
        set((s) => ({ availabilitySlots: [...s.availabilitySlots, savedSlot] }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add availability slot';
        set({ error: message });
        toast.error(message);
      }
    },

    removeAvailabilitySlot: async (slotId) => {
      const previous = get().availabilitySlots;
      set((s) => ({ availabilitySlots: s.availabilitySlots.filter((sl) => sl.id !== slotId) }));
      try {
        const res = await fetch(apiUrl(`/api/availabilityslots/${slotId}`), {
          method: 'DELETE',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not remove availability slot — restoring it';
        set({ availabilitySlots: previous, error: message });
        toast.error('Could not remove availability slot — restoring it');
      }
    },

    markSlotBooked: async (slotId) => {
      const previous = get().availabilitySlots;
      set((s) => ({
        availabilitySlots: s.availabilitySlots.map((sl) =>
          sl.id === slotId ? { ...sl, isBooked: true } : sl
        ),
      }));
      try {
        const res = await fetch(apiUrl(`/api/availabilityslots/${slotId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isBooked: true }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updatedSlot: AvailabilitySlot = await res.json();
        set((s) => ({
          availabilitySlots: s.availabilitySlots.map((sl) =>
            sl.id === slotId ? updatedSlot : sl
          ),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not mark slot as booked — reverting';
        set({ availabilitySlots: previous, error: message });
        toast.error('Could not mark slot as booked — reverting');
      }
    },

    getProfileByWalkerId: (walkerId) => {
      return get().profiles.find((p) => p.walkerId === walkerId);
    },

    getReviewsByWalkerId: (walkerId) => {
      return get().reviews.filter((r) => r.walkerId === walkerId);
    },

    getSlotsByWalkerId: (walkerId) => {
      return get().availabilitySlots.filter((s) => s.walkerId === walkerId);
    },
  })
);