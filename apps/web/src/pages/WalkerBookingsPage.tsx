import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import {Train} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { BookingCard } from '@/components/BookingCard';
import { useAuthStore } from '@/stores/authStore';
import { useBookingStore } from '@/stores/bookingStore';

export default function WalkerBookingsPage() {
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
    return bookings.filter(b => b.walkerId === currentUser.id);
  }, [bookings, currentUser]);

  const filtered = useMemo(() => {
    return myBookings.filter(b => {
      if (tab === 'active') return ['pending', 'confirmed', 'active'].includes(b.status);
      return ['completed', 'cancelled'].includes(b.status);
    });
  }, [myBookings, tab]);

  if (!currentUser) return null;

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-5">
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
            My Walks
          </h1>
          <p className="text-sm text-muted-foreground">{myBookings.length} total walk{myBookings.length !== 1 ? 's' : ''}</p>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="past">Completed</TabsTrigger>
          </TabsList>
          <TabsContent value="active">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-3" style={{ background: 'var(--paw-orange-light)' }}>
                  <Train className="w-8 h-8" style={{ color: 'var(--paw-orange)' }} />
                </div>
                <h3 className="font-bold text-foreground mb-1">No active walks</h3>
                <p className="text-muted-foreground text-sm max-w-xs">
                  When owners book you, their requests will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(b => (
                  <BookingCard
                    key={b.id}
                    booking={b}
                    viewAs="walker"
                    onClick={() => navigate(`/bookings/${b.id}`)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="past">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground text-sm">
                No completed walks yet.
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(b => (
                  <BookingCard
                    key={b.id}
                    booking={b}
                    viewAs="walker"
                    onClick={() => navigate(`/bookings/${b.id}`)}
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