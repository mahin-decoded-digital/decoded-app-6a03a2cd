import { useState, useEffect, useRef, useMemo, FormEvent } from 'react';
import { useParams, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Unlock, Send, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function ChatPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);
  // === end auto fetch-on-mount ===

  const { id } = useParams<{ id: string }>();
  const currentUser = useAuthStore(s => s.currentUser);
  const conversations = useChatStore(s => s.conversations);
  const sendMessage = useChatStore(s => s.sendMessage);
  const addNotification = useNotificationStore(s => s.addNotification);
  const navigate = useNavigate();

  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const conv = useMemo(() => {
    if (!id) return undefined;
    return conversations.find(c => c.id === id);
  }, [conversations, id]);

  const msgCount = conv?.messages.length ?? 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgCount]);

  if (!id) return <Navigate to="/messages" replace />;
  if (!currentUser || !conv) return <Navigate to="/messages" replace />;

  const isOwner = currentUser.id === conv.ownerId;
  const otherName = isOwner ? conv.walkerName || 'Walker' : conv.ownerName;
  const otherAvatar = isOwner ? conv.walkerAvatar : conv.ownerAvatar;
  const remaining = Math.max(0, 3 - conv.messageCount);

  function handleSend(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !id || !currentUser) return;

    const wasUnlocked = conv?.bookingUnlocked ?? false;
    sendMessage(id, currentUser.id, currentUser.role as 'owner' | 'walker', trimmed);
    setText('');

    const otherId = isOwner ? conv!.walkerId : conv!.ownerId;
    addNotification({
      userId: otherId,
      type: 'message',
      title: `New message from ${currentUser.name}`,
      body: trimmed.length > 60 ? trimmed.slice(0, 60) + '\u2026' : trimmed,
    });

    // Check if booking just unlocked
    const updated = useChatStore.getState().conversations.find(c => c.id === id);
    if (updated?.bookingUnlocked && !wasUnlocked) {
      toast.success('Booking unlocked! You can now request a walk \uD83C\uDF89');
    }
  }

  function handleBooking() {
    navigate('/bookings/new', {
      state: {
        conversationId: conv!.id,
        walkerId: conv!.walkerId,
        walkerName: conv!.walkerName || 'Walker',
      },
    });
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--paw-canvas)' }}>
      {/* Header */}
      <div className="sticky top-14 z-30 bg-background border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate('/messages')} className="p-1.5 rounded-full hover:bg-muted transition-colors">
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <Avatar src={otherAvatar} fallback={otherName} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-foreground truncate">{otherName}</p>
          <p className="text-xs text-muted-foreground">
            {conv.bookingUnlocked
              ? '\u2713 Booking enabled'
              : `${remaining} msg${remaining !== 1 ? 's' : ''} to unlock booking`}
          </p>
        </div>
        {conv.bookingUnlocked && isOwner && (
          <Button size="sm" className="gap-1.5 rounded-xl text-xs" onClick={handleBooking}>
            <Calendar className="w-3.5 h-3.5" />
            Book Now
          </Button>
        )}
      </div>

      {/* Booking unlock banner */}
      {!conv.bookingUnlocked && (
        <div className="mx-4 mt-3 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm escrow-badge">
          <Lock className="w-4 h-4" style={{ color: 'var(--paw-orange)' }} />
          <span className="text-foreground">
            Exchange <strong>{remaining} more message{remaining !== 1 ? 's' : ''}</strong> to unlock booking functionality.
          </span>
        </div>
      )}
      {conv.bookingUnlocked && (
        <div
          className="mx-4 mt-3 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm"
          style={{ background: 'var(--paw-green-light)', border: '1.5px solid var(--paw-green)' }}
        >
          <Unlock className="w-4 h-4" style={{ color: 'var(--paw-green)' }} />
          <span className="text-foreground">
            Booking is <strong>unlocked!</strong>{' '}
            {isOwner ? 'You can now request a walk.' : 'The owner can now book a walk with you.'}
          </span>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {conv.messages.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            Say hello! \uD83D\uDC4B Chat a bit before booking opens.
          </div>
        )}
        {conv.messages.map(msg => {
          const isMe = msg.senderId === currentUser.id;
          return (
            <div key={msg.id} className={cn('flex', isMe ? 'justify-end' : 'justify-start')}>
              {!isMe && (
                <Avatar src={otherAvatar} fallback={otherName} size="sm" className="mr-2 mt-1 shrink-0" />
              )}
              <div
                className={cn(
                  'max-w-[72%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                  isMe ? 'text-primary-foreground rounded-br-sm' : 'bg-muted text-foreground rounded-bl-sm'
                )}
                style={isMe ? { background: 'var(--paw-orange)' } : {}}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="sticky bottom-0 bg-background border-t border-border px-4 py-3">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Type a message\u2026"
            className="flex-1 rounded-xl"
          />
          <Button type="submit" size="icon" className="rounded-xl shrink-0" disabled={!text.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}