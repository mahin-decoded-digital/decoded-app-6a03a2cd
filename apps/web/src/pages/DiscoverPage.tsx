import { useState, useMemo, useEffect, useRef } from 'react';
import {Train, RefreshCw} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WalkerCard } from '@/components/WalkerCard';
import { MatchPopup } from '@/components/MatchPopup';
import { useAuthStore } from '@/stores/authStore';
import { useWalkerStore } from '@/stores/walkerStore';
import { useSwipeStore } from '@/stores/swipeStore';
import { useChatStore } from '@/stores/chatStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { SEED_WALKERS } from '@/lib/seedWalkers';
import { toast } from 'sonner';
import type { WalkerProfile } from '@/types';

interface MatchState {
  walkerName: string;
  walkerPhoto: string;
  matchId: string;
  conversationId: string;
}

export default function DiscoverPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchWalkerProfiles = useWalkerStore((s) => s.fetchWalkerProfiles);
  useEffect(() => {
    fetchWalkerProfiles();
  }, [fetchWalkerProfiles]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const allProfiles = useWalkerStore(s => s.profiles);
  const upsertProfile = useWalkerStore(s => s.upsertProfile);
  const swipes = useSwipeStore(s => s.swipes);
  const recordOwnerSwipe = useSwipeStore(s => s.recordOwnerSwipe);
  const createConversation = useChatStore(s => s.createConversation);
  const addNotification = useNotificationStore(s => s.addNotification);

  const [swipeAnim, setSwipeAnim] = useState<'left' | 'right' | null>(null);
  const [matchState, setMatchState] = useState<MatchState | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [overlayMode, setOverlayMode] = useState<'like' | 'pass' | null>(null);

  // Seed walkers once on mount — use ref to avoid re-running
  const seeded = useRef(false);
  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    const currentProfiles = useWalkerStore.getState().profiles;
    SEED_WALKERS.forEach(sw => {
      const exists = currentProfiles.find(p => p.walkerId === sw.userId);
      if (!exists) upsertProfile(sw.profile);
    });
  }, [upsertProfile]);

  const swipedWalkerIds = useMemo(() => {
    if (!currentUser) return new Set<string>();
    return new Set(swipes.filter(s => s.ownerId === currentUser.id).map(s => s.walkerId));
  }, [swipes, currentUser]);

  const queue = useMemo(() => {
    return allProfiles.filter(
      p => p.walkerId !== currentUser?.id && !swipedWalkerIds.has(p.walkerId) && !dismissed.includes(p.walkerId)
    );
  }, [allProfiles, swipedWalkerIds, dismissed, currentUser]);

  function handleSwipe(direction: 'like' | 'pass', profile: WalkerProfile) {
    if (!currentUser) return;
    setOverlayMode(direction);
    setSwipeAnim(direction === 'like' ? 'right' : 'left');

    setTimeout(() => {
      const isMatch = recordOwnerSwipe(currentUser.id, profile.walkerId, direction);
      setDismissed(d => [...d, profile.walkerId]);
      setSwipeAnim(null);
      setOverlayMode(null);

      if (direction === 'like') {
        if (isMatch) {
          const walkerNeighborhood = profile.neighborhood;
          const conv = createConversation(
            `${currentUser.id}-${profile.walkerId}`,
            currentUser.id,
            profile.walkerId,
            currentUser.name,
            `Walker in ${walkerNeighborhood}`,
            currentUser.avatar,
            profile.photoUrl
          );
          addNotification({
            userId: currentUser.id,
            type: 'match',
            title: "It's a match!",
            body: `You matched with a walker near ${walkerNeighborhood}. Start chatting to unlock booking!`,
          });
          setMatchState({
            walkerName: `Walker in ${walkerNeighborhood}`,
            walkerPhoto: profile.photoUrl,
            matchId: conv.matchId,
            conversationId: conv.id,
          });
        } else {
          toast.success('Liked! Waiting for them to match back 🐾');
        }
      }
    }, 350);
  }

  function handleReset() {
    setDismissed([]);
  }

  if (!currentUser) return null;

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              Discover
            </h1>
            <p className="text-sm text-muted-foreground">Walkers near {currentUser.location || 'you'}</p>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Train className="w-4 h-4" style={{ color: 'var(--paw-orange)' }} />
            {queue.length} nearby
          </div>
        </div>

        {/* Card stack */}
        {queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--paw-orange-light)' }}>
              <Train className="w-10 h-10" style={{ color: 'var(--paw-orange)' }} />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2" style={{ fontFamily: 'var(--paw-font-display)' }}>
              You've seen everyone nearby!
            </h2>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs">
              You've swiped through all the walkers in your area. Check your matches or refresh the queue.
            </p>
            <Button onClick={handleReset} className="gap-2 rounded-xl">
              <RefreshCw className="w-4 h-4" />
              Refresh Queue
            </Button>
          </div>
        ) : (
          <div className="relative" style={{ height: '580px' }}>
            {queue.slice(0, 3).reverse().map((profile, i, arr) => {
              const isTop = i === arr.length - 1;
              const offset = (arr.length - 1 - i) * 6;
              return (
                <div
                  key={profile.id}
                  className={`absolute inset-0 ${isTop && swipeAnim === 'right' ? 'animate-swipe-right' : ''} ${isTop && swipeAnim === 'left' ? 'animate-swipe-left' : ''}`}
                  style={{
                    transform: `scale(${1 - offset * 0.01}) translateY(${offset}px)`,
                    zIndex: i + 1,
                  }}
                >
                  <WalkerCard
                    profile={profile}
                    walkerName={`Walker #${profile.walkerId.slice(-4)}`}
                    className="w-full h-full"
                    overlayMode={isTop ? overlayMode : null}
                    onLike={() => handleSwipe('like', profile)}
                    onPass={() => handleSwipe('pass', profile)}
                    isTop={isTop}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Hint */}
        {queue.length > 0 && (
          <p className="text-center text-xs text-muted-foreground mt-4">
            Tap <strong>Woof! 🐾</strong> to like or <strong>Pass</strong> to skip
          </p>
        )}
      </div>

      {matchState && currentUser && (
        <MatchPopup
          walkerName={matchState.walkerName}
          walkerPhoto={matchState.walkerPhoto}
          ownerName={currentUser.name}
          matchId={matchState.matchId}
          conversationId={matchState.conversationId}
          onClose={() => setMatchState(null)}
        />
      )}
    </div>
  );
}