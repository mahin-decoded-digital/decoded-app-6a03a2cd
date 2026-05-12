import { useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import {Calendar, MessageCircle, Star, DollarSign, Train, TrendingUp} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookingCard } from '@/components/BookingCard';
import { useAuthStore } from '@/stores/authStore';
import { useBookingStore } from '@/stores/bookingStore';
import { useWalkerStore } from '@/stores/walkerStore';
import { useChatStore } from '@/stores/chatStore';

export default function WalkerDashboard() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchWalkerProfiles = useWalkerStore((s) => s.fetchWalkerProfiles);
  useEffect(() => {
    fetchWalkerProfiles();
  }, [fetchWalkerProfiles]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const bookings = useBookingStore(s => s.bookings);
  const profiles = useWalkerStore(s => s.profiles);
  const conversations = useChatStore(s => s.conversations);
  const navigate = useNavigate();

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    return bookings.filter(b => b.walkerId === currentUser.id);
  }, [bookings, currentUser]);

  const activeBookings = useMemo(() =>
    myBookings.filter(b => ['pending', 'confirmed', 'active'].includes(b.status)),
    [myBookings]
  );

  const myProfile = useMemo(() => {
    if (!currentUser) return null;
    return profiles.find(p => p.walkerId === currentUser.id);
  }, [profiles, currentUser]);

  const myConvs = useMemo(() => {
    if (!currentUser) return [];
    return conversations.filter(c => c.walkerId === currentUser.id);
  }, [conversations, currentUser]);

  const totalEarned = useMemo(() =>
    myBookings
      .filter(b => b.paymentStatus === 'released')
      .reduce((sum, b) => sum + b.totalAmount, 0),
    [myBookings]
  );

  const pendingEarned = useMemo(() =>
    myBookings
      .filter(b => b.paymentStatus === 'held_in_escrow' && b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.totalAmount, 0),
    [myBookings]
  );

  if (!currentUser) return null;

  const statCards = [
    { label: 'Active Walks', value: activeBookings.length, icon: Train, color: 'var(--paw-orange)', bg: 'var(--paw-orange-light)' },
    { label: 'Messages', value: myConvs.length, icon: MessageCircle, color: '#3b82f6', bg: '#eff6ff' },
    { label: 'Earned', value: `$${totalEarned}`, icon: DollarSign, color: 'var(--paw-green)', bg: 'var(--paw-green-light)' },
    { label: 'In Escrow', value: `$${pendingEarned}`, icon: TrendingUp, color: '#8b5cf6', bg: '#f5f3ff' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Greeting */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
            Hey, {currentUser.name.split(' ')[0]}! 👋
          </h1>
          <p className="text-muted-foreground text-sm">
            {activeBookings.length > 0
              ? `You have ${activeBookings.length} active booking${activeBookings.length !== 1 ? 's' : ''}.`
              : 'No active bookings — keep your profile fresh to attract owners!'}
          </p>
        </div>

        {/* Profile incomplete banner */}
        {myProfile && !myProfile.bio && (
          <div
            className="mb-5 p-4 rounded-2xl flex items-center justify-between"
            style={{ background: 'var(--paw-orange-light)', border: '1.5px solid var(--paw-orange-mid)' }}
          >
            <div>
              <p className="font-semibold text-sm text-foreground">Complete your profile</p>
              <p className="text-xs text-muted-foreground">Add a bio and photo to get discovered faster.</p>
            </div>
            <Button size="sm" onClick={() => navigate('/walker/profile')} className="rounded-xl shrink-0">
              Edit Profile
            </Button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {statCards.map(stat => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-background rounded-2xl border border-border p-4"
                style={{ boxShadow: 'var(--paw-card-shadow)' }}
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style={{ background: stat.bg }}>
                  <Icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
                <p className="text-xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Rating */}
        {myProfile && myProfile.reviewCount > 0 && (
          <div className="flex items-center gap-2 mb-5 p-3 bg-background rounded-2xl border border-border">
            <Star className="w-5 h-5" style={{ color: 'var(--paw-orange)' }} />
            <span className="font-bold text-foreground">{myProfile.rating}</span>
            <span className="text-sm text-muted-foreground">
              ({myProfile.reviewCount} review{myProfile.reviewCount !== 1 ? 's' : ''})
            </span>
          </div>
        )}

        {/* Active bookings */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-foreground">Active Bookings</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/walker/bookings')}>See all</Button>
          </div>
          {activeBookings.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground rounded-2xl border border-dashed border-border">
              No active bookings right now.
            </div>
          ) : (
            <div className="space-y-2">
              {activeBookings.slice(0, 3).map(booking => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  viewAs="walker"
                  onClick={() => navigate(`/bookings/${booking.id}`)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => navigate('/messages')}
            className="flex flex-col items-center gap-1.5 p-4 bg-background rounded-2xl border border-border hover:shadow-md transition-all"
          >
            <MessageCircle className="w-6 h-6" style={{ color: '#3b82f6' }} />
            <span className="text-xs font-medium text-foreground">Messages</span>
          </button>
          <button
            onClick={() => navigate('/walker/schedule')}
            className="flex flex-col items-center gap-1.5 p-4 bg-background rounded-2xl border border-border hover:shadow-md transition-all"
          >
            <Calendar className="w-6 h-6" style={{ color: 'var(--paw-green)' }} />
            <span className="text-xs font-medium text-foreground">Schedule</span>
          </button>
          <button
            onClick={() => navigate('/walker/profile')}
            className="flex flex-col items-center gap-1.5 p-4 bg-background rounded-2xl border border-border hover:shadow-md transition-all"
          >
            <Star className="w-6 h-6" style={{ color: 'var(--paw-orange)' }} />
            <span className="text-xs font-medium text-foreground">Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
}