import { create } from 'zustand';
import { toast } from 'sonner';
import { apiUrl } from '@/lib/api';
import type { Notification } from '@/types';

interface NotificationState {
  notifications: Notification[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchNotifications: () => Promise<void>;
  addNotification: (notif: Omit<Notification, 'id' | 'createdAt' | 'read'>) => Promise<void>;
  markRead: (notifId: string) => Promise<void>;
  markAllRead: (userId: string) => Promise<void>;
  getForUser: (userId: string) => Notification[];
  getUnreadCount: (userId: string) => number;
}

export const useNotificationStore = create<NotificationState>()(
  (set, get) => ({
    notifications: [],
    loading: false,
    error: null,
    loaded: false,

    fetchNotifications: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/notifications'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const notifications = await res.json();
        set({ notifications, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load notifications';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    addNotification: async (notif) => {
      try {
        const res = await fetch(apiUrl('/api/notifications'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(notif),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newNotif: Notification = await res.json();
        set(s => ({ notifications: [newNotif, ...s.notifications] }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add notification';
        set({ error: message });
        toast.error(message);
      }
    },

    markRead: async (notifId) => {
      const previous = get().notifications;
      set(s => ({
        notifications: s.notifications.map(n =>
          n.id === notifId ? { ...n, read: true } : n
        ),
      }));
      try {
        const res = await fetch(apiUrl(`/api/notifications/${notifId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ read: true }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: Notification = await res.json();
        set(s => ({
          notifications: s.notifications.map(n => n.id === updated.id ? updated : n),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to mark notification as read';
        set({ notifications: previous, error: message });
        toast.error(message);
      }
    },

    markAllRead: async (userId) => {
      const previous = get().notifications;
      set(s => ({
        notifications: s.notifications.map(n =>
          n.userId === userId ? { ...n, read: true } : n
        ),
      }));
      try {
        const userNotifications = previous.filter(n => n.userId === userId && !n.read);
        const results = await Promise.all(
          userNotifications.map(n =>
            fetch(apiUrl(`/api/notifications/${n.id}`), {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ read: true }),
            }).then(async res => {
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              return res.json() as Promise<Notification>;
            })
          )
        );
        set(s => {
          const updatedMap = new Map(results.map(n => [n.id, n]));
          return {
            notifications: s.notifications.map(n => updatedMap.has(n.id) ? updatedMap.get(n.id)! : n),
          };
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to mark all notifications as read';
        set({ notifications: previous, error: message });
        toast.error(message);
      }
    },

    getForUser: (userId) => {
      return get().notifications.filter(n => n.userId === userId);
    },

    getUnreadCount: (userId) => {
      return get().notifications.filter(n => n.userId === userId && !n.read).length;
    },
  })
);