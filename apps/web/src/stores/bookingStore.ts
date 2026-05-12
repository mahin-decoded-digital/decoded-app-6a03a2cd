import { create } from 'zustand';
import { toast } from 'sonner';
import { apiUrl } from '@/lib/api';
import type { Booking, BookingStatus, CareChecklistItem } from '@/types';

interface BookingState {
  bookings: Booking[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchBookings: () => Promise<void>;
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'checklist' | 'status' | 'paymentStatus'>) => Promise<Booking | undefined>;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => Promise<void>;
  completeChecklistItem: (bookingId: string, task: CareChecklistItem['task']) => void;
  finalizeBooking: (bookingId: string) => Promise<void>;
  cancelBooking: (bookingId: string) => Promise<void>;
  getBookingsForOwner: (ownerId: string) => Booking[];
  getBookingsForWalker: (walkerId: string) => Booking[];
  getBookingById: (bookingId: string) => Promise<Booking | undefined>;
}

export const useBookingStore = create<BookingState>()(
  (set, get) => ({
    bookings: [],
    loading: false,
    error: null,
    loaded: false,

    fetchBookings: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/bookings'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const bookings = await res.json();
        set({ bookings, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load bookings';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    createBooking: async (booking) => {
      try {
        const res = await fetch(apiUrl('/api/bookings'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(booking),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newBooking: Booking = await res.json();
        set(s => ({ bookings: [...s.bookings, newBooking] }));
        return newBooking;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create booking';
        set({ error: message });
        toast.error(message);
        return undefined;
      }
    },

    updateBookingStatus: async (bookingId, status) => {
      const previous = get().bookings;
      set(s => ({
        bookings: s.bookings.map(b => (b.id === bookingId ? { ...b, status } : b)),
      }));
      try {
        const res = await fetch(apiUrl(`/api/bookings/${bookingId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: Booking = await res.json();
        set(s => ({
          bookings: s.bookings.map(b => (b.id === bookingId ? updated : b)),
        }));
      } catch (err) {
        set({ bookings: previous });
        const message = err instanceof Error ? err.message : 'Failed to update booking status';
        set({ error: message });
        toast.error(message);
      }
    },

    completeChecklistItem: (bookingId, task) => {
      set(s => ({
        bookings: s.bookings.map(b => {
          if (b.id !== bookingId) return b;
          return {
            ...b,
            checklist: b.checklist.map(item =>
              item.task === task
                ? { ...item, completed: true, completedAt: new Date() }
                : item
            ),
          };
        }),
      }));
    },

    finalizeBooking: async (bookingId) => {
      const previous = get().bookings;
      const booking = previous.find(b => b.id === bookingId);
      if (!booking) return;
      const allDone = booking.checklist.every(item => item.completed);
      if (!allDone) return;
      set(s => ({
        bookings: s.bookings.map(b =>
          b.id === bookingId
            ? { ...b, status: 'completed', paymentStatus: 'released' }
            : b
        ),
      }));
      try {
        const res = await fetch(apiUrl(`/api/bookings/${bookingId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'completed', paymentStatus: 'released' }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: Booking = await res.json();
        set(s => ({
          bookings: s.bookings.map(b => (b.id === bookingId ? updated : b)),
        }));
      } catch (err) {
        set({ bookings: previous });
        const message = err instanceof Error ? err.message : 'Failed to finalize booking';
        set({ error: message });
        toast.error(message);
      }
    },

    cancelBooking: async (bookingId) => {
      const previous = get().bookings;
      set(s => ({
        bookings: s.bookings.map(b =>
          b.id === bookingId
            ? { ...b, status: 'cancelled', paymentStatus: 'refunded' }
            : b
        ),
      }));
      try {
        const res = await fetch(apiUrl(`/api/bookings/${bookingId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'cancelled', paymentStatus: 'refunded' }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: Booking = await res.json();
        set(s => ({
          bookings: s.bookings.map(b => (b.id === bookingId ? updated : b)),
        }));
      } catch (err) {
        set({ bookings: previous });
        const message = err instanceof Error ? err.message : 'Could not cancel the booking — restoring it';
        set({ error: message });
        toast.error(message);
      }
    },

    getBookingsForOwner: (ownerId) => {
      return get().bookings.filter(b => b.ownerId === ownerId);
    },

    getBookingsForWalker: (walkerId) => {
      return get().bookings.filter(b => b.walkerId === walkerId);
    },

    getBookingById: async (bookingId) => {
      try {
        const res = await fetch(apiUrl(`/api/bookings/${bookingId}`));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const booking: Booking = await res.json();
        set(s => ({
          bookings: s.bookings.some(b => b.id === bookingId)
            ? s.bookings.map(b => (b.id === bookingId ? booking : b))
            : [...s.bookings, booking],
        }));
        return booking;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to get booking';
        set({ error: message });
        toast.error(message);
        return undefined;
      }
    },
  })
);