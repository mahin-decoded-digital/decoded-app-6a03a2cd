import { useMemo, useEffect } from 'react'
import {Bell, Check, Train, MessageCircle, Calendar, CheckCircle, DollarSign} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { cn } from '@/lib/utils';
import type { Notification } from '@/types';

const typeIcons: Record<Notification['type'], React.ElementType> = {
  match: Train,
  message: MessageCircle,
  booking: Calendar,
  checklist: CheckCircle,
  payment: DollarSign,
};

const typeColors: Record<Notification['type'], string> = {
  match: 'var(--paw-orange)',
  message: '#3b82f6',
  booking: 'var(--paw-green)',
  checklist: 'var(--paw-green)',
  payment: '#8b5cf6',
};

export default function NotificationsPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const notifications = useNotificationStore(s => s.notifications);
  const markAllRead = useNotificationStore(s => s.markAllRead);
  const markRead = useNotificationStore(s => s.markRead);

  const myNotifs = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter(n => n.userId === currentUser.id);
  }, [notifications, currentUser]);

  const unreadCount = useMemo(() => myNotifs.filter(n => !n.read).length, [myNotifs]);

  if (!currentUser) return null;

  function formatTime(date: Date | string) {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return d.toLocaleDateString();
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              Notifications
            </h1>
            <p className="text-sm text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllRead(currentUser.id)}
              className="gap-1.5 rounded-xl"
            >
              <Check className="w-3.5 h-3.5" />
              Mark all read
            </Button>
          )}
        </div>

        {myNotifs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--paw-orange-light)' }}>
              <Bell className="w-10 h-10" style={{ color: 'var(--paw-orange)' }} />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2" style={{ fontFamily: 'var(--paw-font-display)' }}>
              All quiet here
            </h2>
            <p className="text-muted-foreground text-sm max-w-xs">
              {"You'll get notified about new matches, messages, and booking updates."}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {myNotifs.map(notif => {
              const Icon = typeIcons[notif.type];
              const color = typeColors[notif.type];
              return (
                <div
                  key={notif.id}
                  onClick={() => markRead(notif.id)}
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all',
                    notif.read ? 'bg-background border-border' : 'bg-background border-border shadow-sm'
                  )}
                  style={!notif.read ? { borderLeftWidth: '3px', borderLeftColor: color } : {}}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${color}18` }}
                  >
                    <Icon className="w-5 h-5" style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={cn('text-sm font-semibold', notif.read ? 'text-muted-foreground' : 'text-foreground')}>
                        {notif.title}
                      </p>
                      <span className="text-xs text-muted-foreground shrink-0">{formatTime(notif.createdAt)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{notif.body}</p>
                  </div>
                  {!notif.read && (
                    <div className="w-2 h-2 rounded-full shrink-0 mt-2" style={{ background: color }} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}