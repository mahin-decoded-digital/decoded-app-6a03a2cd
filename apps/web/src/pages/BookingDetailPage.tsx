import { useMemo, useEffect } from 'react'
import { useParams, Navigate, useNavigate } from 'react-router-dom';
import {ArrowLeft, Calendar, Clock, DollarSign, Cog, CheckCircle, MessageCircle} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CareChecklist } from '@/components/CareChecklist';
import { useAuthStore } from '@/stores/authStore';
import { useBookingStore } from '@/stores/bookingStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { toast } from 'sonner';
import type { CareChecklistItem } from '@/types';

export default function BookingDetailPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);
  // === end auto fetch-on-mount ===

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = useAuthStore(s => s.currentUser);
  const bookings = useBookingStore(s => s.bookings);
  const updateBookingStatus = useBookingStore(s => s.updateBookingStatus);
  const completeChecklistItem = useBookingStore(s => s.completeChecklistItem);
  const finalizeBooking = useBookingStore(s => s.finalizeBooking);
  const cancelBooking = useBookingStore(s => s.cancelBooking);
  const addNotification = useNotificationStore(s => s.addNotification);

  const booking = useMemo(() => {
    if (!id) return undefined;
    return bookings.find(b => b.id === id);
  }, [bookings, id]);

  if (!id) return <Navigate to="/bookings" replace />;
  if (!currentUser || !booking) return <Navigate to="/bookings" replace />;

  const isWalker = currentUser.role === 'walker';
  const isOwner = currentUser.role === 'owner';
  const allChecklistDone = booking.checklist.every(item => item.completed);

  function handleAccept() {
    updateBookingStatus(id!, 'confirmed');
    addNotification({
      userId: booking!.ownerId,
      type: 'booking',
      title: 'Booking confirmed!',
      body: `${booking!.walkerName} accepted your booking for ${booking!.date}`,
    });
    toast.success('Booking confirmed!');
  }

  function handleStart() {
    updateBookingStatus(id!, 'active');
    toast.success('Walk started — update the care checklist as you go!');
  }

  function handleChecklistItem(task: CareChecklistItem['task']) {
    completeChecklistItem(id!, task);
    toast.success(`Marked "${task}" as done \u2713`);
  }

  function handleFinalize() {
    if (!allChecklistDone) {
      toast.error('Complete all checklist items before finalizing');
      return;
    }
    finalizeBooking(id!);
    addNotification({
      userId: booking!.ownerId,
      type: 'payment',
      title: 'Walk completed!',
      body: `${booking!.walkerName} finished the walk. Payment released from escrow.`,
    });
    toast.success('Walk finalized! Payment released to walker \uD83D\uDCB8');
  }

  function handleCancel() {
    cancelBooking(id!);
    toast.success('Booking cancelled. Payment refunded.');
  }

  const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    confirmed: 'default',
    active: 'default',
    completed: 'outline',
    cancelled: 'destructive',
  };

  const paymentLabel: Record<string, string> = {
    held_in_escrow: '\uD83D\uDD12 Held in Escrow',
    released: '\u2705 Released to Walker',
    refunded: '\u21A9\uFE0F Refunded',
  };

  const paymentColor: Record<string, string> = {
    held_in_escrow: 'var(--paw-orange)',
    released: 'var(--paw-green)',
    refunded: 'var(--paw-red)',
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              Booking Details
            </h1>
          </div>
          <Badge variant={statusVariants[booking.status] ?? 'secondary'}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </Badge>
        </div>

        {/* Overview card */}
        <div className="bg-background rounded-2xl border border-border p-4 mb-4" style={{ boxShadow: 'var(--paw-card-shadow)' }}>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4 shrink-0" />
              <span>{booking.date}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4 shrink-0" />
              <span>{booking.startTime} \u00B7 {booking.durationHours}h</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Cog className="w-4 h-4 shrink-0" />
              <span>{booking.dogName}</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 shrink-0 text-muted-foreground" />
              <span className="font-semibold text-foreground">${booking.totalAmount}</span>
            </div>
          </div>

          {/* Payment status */}
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs font-medium text-muted-foreground mb-1">Payment Status</p>
            <p className="text-sm font-semibold" style={{ color: paymentColor[booking.paymentStatus] ?? 'inherit' }}>
              {paymentLabel[booking.paymentStatus] ?? booking.paymentStatus}
            </p>
          </div>

          {booking.notes ? (
            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
              <p className="text-sm text-foreground">{booking.notes}</p>
            </div>
          ) : null}
        </div>

        {/* Checklist */}
        {['active', 'completed'].includes(booking.status) && (
          <div className="bg-background rounded-2xl border border-border p-4 mb-4" style={{ boxShadow: 'var(--paw-card-shadow)' }}>
            <CareChecklist
              items={booking.checklist}
              canComplete={isWalker && booking.status === 'active'}
              onComplete={handleChecklistItem}
            />
          </div>
        )}

        {/* Participants */}
        <div className="bg-background rounded-2xl border border-border p-4 mb-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Booking Parties</p>
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground">Owner: <strong>{booking.ownerName}</strong></span>
            <span className="text-foreground">Walker: <strong>{booking.walkerName}</strong></span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          {isWalker && booking.status === 'pending' && (
            <Button className="w-full h-11 rounded-xl font-bold" onClick={handleAccept}>
              Accept Booking
            </Button>
          )}
          {isWalker && booking.status === 'confirmed' && (
            <Button className="w-full h-11 rounded-xl font-bold" onClick={handleStart}>
              Start Walk
            </Button>
          )}
          {isWalker && booking.status === 'active' && allChecklistDone && (
            <Button className="w-full h-11 rounded-xl font-bold gap-2" onClick={handleFinalize}>
              <CheckCircle className="w-4 h-4" />
              Finalize Walk & Release Payment
            </Button>
          )}

          {isOwner && ['pending', 'confirmed'].includes(booking.status) && (
            <Button variant="destructive" className="w-full h-11 rounded-xl font-bold" onClick={handleCancel}>
              Cancel Booking
            </Button>
          )}

          <Button
            variant="outline"
            className="w-full h-10 rounded-xl gap-2"
            onClick={() => navigate('/messages')}
          >
            <MessageCircle className="w-4 h-4" />
            Open Chat
          </Button>
        </div>
      </div>
    </div>
  );
}