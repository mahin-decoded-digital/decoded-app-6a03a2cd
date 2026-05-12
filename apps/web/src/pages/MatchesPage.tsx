import { useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import {MessageCircle, Train, Lock, Unlock} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/stores/authStore';
import { useSwipeStore } from '@/stores/swipeStore';
import { useChatStore } from '@/stores/chatStore';
import { useWalkerStore } from '@/stores/walkerStore';

export default function MatchesPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchWalkerProfiles = useWalkerStore((s) => s.fetchWalkerProfiles);
  useEffect(() => {
    fetchWalkerProfiles();
  }, [fetchWalkerProfiles]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const swipes = useSwipeStore(s => s.swipes);
  const conversations = useChatStore(s => s.conversations);
  const profiles = useWalkerStore(s => s.profiles);
  const navigate = useNavigate();

  const matches = useMemo(() => {
    if (!currentUser) return [];
    return swipes.filter(s => s.ownerId === currentUser.id && s.isMatch);
  }, [swipes, currentUser]);

  const enrichedMatches = useMemo(() => {
    return matches.map(match => {
      const profile = profiles.find(p => p.walkerId === match.walkerId);
      const conv = conversations.find(c => c.ownerId === match.ownerId && c.walkerId === match.walkerId);
      return { match, profile, conv };
    });
  }, [matches, profiles, conversations]);

  if (!currentUser) return null;

  function getWalkerDisplayName(walkerId: string) {
    return `Walker in ${profiles.find(p => p.walkerId === walkerId)?.neighborhood ?? 'your area'}`;
  }

  function handleOpenChat(conv: typeof enrichedMatches[0]['conv'], match: typeof enrichedMatches[0]['match']) {
    if (conv) {
      navigate(`/messages/${conv.id}`);
    } else {
      navigate('/messages');
    }
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
            Your Matches
          </h1>
          <p className="text-sm text-muted-foreground">{enrichedMatches.length} walkers matched with you</p>
        </div>

        {enrichedMatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--paw-orange-light)' }}>
              <Train className="w-10 h-10" style={{ color: 'var(--paw-orange)' }} />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2" style={{ fontFamily: 'var(--paw-font-display)' }}>
              No matches yet
            </h2>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs">
              Head to Discover to start swiping on walkers near you. When you both like each other — it's a match!
            </p>
            <Button onClick={() => navigate('/discover')} className="rounded-xl">
              Start Discovering
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {enrichedMatches.map(({ match, profile, conv }) => {
              const isUnlocked = conv?.bookingUnlocked ?? false;
              const msgCount = conv?.messageCount ?? 0;
              const remaining = Math.max(0, 3 - msgCount);

              return (
                <div
                  key={match.id}
                  className="bg-background rounded-2xl border border-border p-4 flex items-center gap-4"
                  style={{ boxShadow: 'var(--paw-card-shadow)' }}
                >
                  <Avatar
                    src={profile?.photoUrl}
                    fallback={getWalkerDisplayName(match.walkerId)}
                    size="lg"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-semibold text-foreground truncate">
                        {getWalkerDisplayName(match.walkerId)}
                      </p>
                      {profile?.isVerifiedLocal && (
                        <Badge variant="secondary" className="text-xs shrink-0">✓ Local</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">
                      {profile?.neighborhood} · ${profile?.hourlyRate}/hr
                    </p>
                    {isUnlocked ? (
                      <span className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--paw-green)' }}>
                        <Unlock className="w-3.5 h-3.5" />
                        Booking unlocked!
                      </span>
                    ) : msgCount === 0 ? (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Lock className="w-3.5 h-3.5" />
                        Chat to unlock booking ({remaining} msgs needed)
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Lock className="w-3.5 h-3.5" />
                        {remaining} more message{remaining !== 1 ? 's' : ''} to unlock booking
                      </span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant={conv ? 'default' : 'outline'}
                    className="rounded-xl gap-1.5 shrink-0"
                    onClick={() => handleOpenChat(conv, match)}
                  >
                    <MessageCircle className="w-4 h-4" />
                    {conv ? 'Chat' : 'Start chat'}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}