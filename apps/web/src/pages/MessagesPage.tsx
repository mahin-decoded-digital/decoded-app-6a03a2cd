import { useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Lock, Unlock } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';

export default function MessagesPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchConversations = useChatStore((s) => s.fetchConversations);
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const conversations = useChatStore(s => s.conversations);
  const navigate = useNavigate();

  const myConvs = useMemo(() => {
    if (!currentUser) return [];
    return conversations
      .filter(c => c.ownerId === currentUser.id || c.walkerId === currentUser.id)
      .sort((a, b) => {
        const aLast = a.messages[a.messages.length - 1]?.createdAt;
        const bLast = b.messages[b.messages.length - 1]?.createdAt;
        if (!aLast && !bLast) return 0;
        if (!aLast) return 1;
        if (!bLast) return -1;
        return new Date(bLast).getTime() - new Date(aLast).getTime();
      });
  }, [conversations, currentUser]);

  if (!currentUser) return null;

  function getOtherName(conv: typeof myConvs[0]) {
    return currentUser?.role === 'owner' ? conv.walkerName || `Walker` : conv.ownerName;
  }

  function getOtherAvatar(conv: typeof myConvs[0]) {
    return currentUser?.role === 'owner' ? conv.walkerAvatar : conv.ownerAvatar;
  }

  function getLastMessage(conv: typeof myConvs[0]) {
    const last = conv.messages[conv.messages.length - 1];
    if (!last) return 'No messages yet — say hi!';
    const isMe = last.senderId === currentUser?.id;
    return `${isMe ? 'You: ' : ''}${last.text}`;
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
            Messages
          </h1>
          <p className="text-sm text-muted-foreground">{myConvs.length} conversation{myConvs.length !== 1 ? 's' : ''}</p>
        </div>

        {myConvs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--paw-orange-light)' }}>
              <MessageCircle className="w-10 h-10" style={{ color: 'var(--paw-orange)' }} />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2" style={{ fontFamily: 'var(--paw-font-display)' }}>
              No conversations yet
            </h2>
            <p className="text-muted-foreground text-sm max-w-xs">
              {currentUser.role === 'owner'
                ? 'Match with a walker to start chatting and unlock booking.'
                : 'When owners match with you, conversations will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {myConvs.map(conv => {
              const otherName = getOtherName(conv);
              const otherAvatar = getOtherAvatar(conv);
              const lastMsg = getLastMessage(conv);
              const msgCount = conv.messageCount;
              const remaining = Math.max(0, 3 - msgCount);

              return (
                <div
                  key={conv.id}
                  onClick={() => navigate(`/messages/${conv.id}`)}
                  className="flex items-center gap-3 p-4 bg-background rounded-2xl border border-border cursor-pointer hover:shadow-md transition-all"
                  style={{ boxShadow: 'var(--paw-card-shadow)' }}
                >
                  <Avatar src={otherAvatar} fallback={otherName} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="font-semibold text-foreground truncate">{otherName}</p>
                      {conv.messages.length > 0 && (
                        <span className="text-xs text-muted-foreground shrink-0 ml-2">
                          {new Date(conv.messages[conv.messages.length - 1].createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{lastMsg}</p>
                  </div>
                  <div className="shrink-0">
                    {conv.bookingUnlocked ? (
                      <Unlock className="w-4 h-4" style={{ color: 'var(--paw-green)' }} />
                    ) : (
                      <Lock className="w-4 h-4 text-muted-foreground/50" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}