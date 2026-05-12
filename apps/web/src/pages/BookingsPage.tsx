import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import {Train, Plus} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { BookingCard } from '@/components/BookingCard';
import { useAuthStore } from '@/stores/authStore';
import { useBookingStore } from '@/stores/bookingStore';
import type { Booking } from '@/types';

export default function BookingsPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchBookings = useBookingStore((s) => s.fetchBookings);
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const bookings = useBookingStore(s => s.bookings);
  const navigate = useNavigate();
  const [tab, setTab] = useState('active');

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    return bookings.filter(b => b.ownerId === currentUser.id || b.walkerId === currentUser.id);
  }, [bookings, currentUser]);

  const filtered = useMemo(() => {
    return myBookings.filter(b => {
      if (tab === 'active') return ['pending', 'confirmed', 'active'].includes(b.status);
      return ['completed', 'cancelled'].includes(b.status);
    });
  }, [myBookings, tab]);

  if (!currentUser) return null;
  const isOwner = currentUser.role === 'owner';

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              {isOwner ? 'My Bookings' : 'My Walks'}
            </h1>
            <p className="text-sm text-muted-foreground">{myBookings.length} total booking{myBookings.length !== 1 ? 's' : ''}</p>
          </div>
          {isOwner && (
            <Button onClick={() => navigate('/matches')} size="sm" className="gap-1.5 rounded-xl">
              <Plus className="w-4 h-4" />
              Book a Walk
            </Button>
          )}
        </div>

        <Tabs value={tab} onValueChange={setTab} className="mb-4">
          <TabsList>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
          </TabsList>
          <TabsContent value="active">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-3" style={{ background: 'var(--paw-orange-light)' }}>
                  <Train className="w-8 h-8" style={{ color: 'var(--paw-orange)' }} />
                </div>
                <h3 className="font-bold text-foreground mb-1">No active bookings</h3>
                <p className="text-muted-foreground text-sm mb-4 max-w-xs">
                  {isOwner
                    ? 'Chat with a matched walker and book your first walk!'
                    : 'No active walks scheduled. Check your messages for incoming requests.'}
                </p>
                {isOwner && (
                  <Button onClick={() => navigate('/discover')} size="sm" className="rounded-xl">
                    Find a Walker
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(booking => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    viewAs={currentUser.role}
                    onClick={() => navigate(`/bookings/${booking.id}`)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="past">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground text-sm">
                No past bookings yet.
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(booking => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    viewAs={currentUser.role}
                    onClick={() => navigate(`/bookings/${booking.id}`)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}