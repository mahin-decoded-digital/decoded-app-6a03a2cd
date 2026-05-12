import { useState, FormEvent, useMemo, useEffect } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { ArrowLeft, DollarSign, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuthStore } from '@/stores/authStore';
import { useBookingStore } from '@/stores/bookingStore';
import { useDogStore } from '@/stores/dogStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { useChatStore } from '@/stores/chatStore';
import { toast } from 'sonner';
import { Select, SelectItem } from '@/components/ui/select';

interface LocationState {
  conversationId?: string;
  walkerId?: string;
  walkerName?: string;
}

const HOURLY_RATE = 25;

export default function NewBookingPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);
  // === end auto fetch-on-mount ===

  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;

  const currentUser = useAuthStore(s => s.currentUser);
  const dogs = useDogStore(s => s.dogs);
  const createBooking = useBookingStore(s => s.createBooking);
  const addNotification = useNotificationStore(s => s.addNotification);
  const conversations = useChatStore(s => s.conversations);

  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('1');
  const [dogId, setDogId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const walkerId = state.walkerId;
  const walkerName = state.walkerName ?? 'Walker';
  const convId = state.conversationId;

  const conv = useMemo(() => {
    if (!convId) return undefined;
    return conversations.find(c => c.id === convId);
  }, [conversations, convId]);

  const myDogs = useMemo(() => {
    if (!currentUser) return [];
    return dogs.filter(d => d.ownerId === currentUser.id);
  }, [dogs, currentUser]);

  const durationNum = parseFloat(duration) || 1;
  const subtotal = HOURLY_RATE * durationNum;
  const fee = subtotal * 0.15;
  const total = subtotal + fee;

  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== 'owner') return <Navigate to="/walker/dashboard" replace />;
  if (!walkerId) return <Navigate to="/bookings" replace />;

  if (!conv?.bookingUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--paw-canvas)' }}>
        <div className="text-center p-8 max-w-sm">
          <Lock className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--paw-orange)' }} />
          <h2 className="text-xl font-bold text-foreground mb-2">Booking is locked</h2>
          <p className="text-muted-foreground text-sm mb-4">
            Chat with this walker first. Exchange a few messages to unlock booking.
          </p>
          <Button onClick={() => navigate('/messages')} className="rounded-xl">
            Go to Messages
          </Button>
        </div>
      </div>
    );
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!date) { toast.error('Please select a date'); return; }
    if (!startTime) { toast.error('Please select a start time'); return; }
    if (!dogId && myDogs.length > 0) { toast.error('Please select a dog'); return; }

    const selectedDog = myDogs.find(d => d.id === dogId);

    setLoading(true);
    setTimeout(() => {
      const booking = createBooking({
        ownerId: currentUser!.id,
        walkerId: walkerId!,
        ownerName: currentUser!.name,
        walkerName,
        dogName: selectedDog?.name ?? 'Your dog',
        date,
        startTime,
        durationHours: durationNum,
        totalAmount: Math.round(total * 100) / 100,
        notes,
      });

      addNotification({
        userId: walkerId!,
        type: 'booking',
        title: 'New booking request!',
        body: `${currentUser!.name} wants to book a ${durationNum}h walk on ${date}`,
      });

      setLoading(false);
      toast.success('Booking request sent! Payment held in escrow.');
      navigate(`/bookings/${booking.id}`);
    }, 500);
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-lg mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              Book a Walk
            </h1>
            <p className="text-sm text-muted-foreground">with {walkerName}</p>
          </div>
        </div>

        {/* Escrow notice */}
        <div className="escrow-badge rounded-xl p-4 mb-6 flex items-start gap-3">
          <Lock className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--paw-orange)' }} />
          <div>
            <p className="font-semibold text-sm text-foreground">Secure Escrow Payment</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Full payment is charged upfront and held securely. It is released to the walker only after the care checklist is complete.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-background rounded-2xl border border-border p-4 space-y-4">
            <h3 className="font-semibold text-sm text-foreground">Walk Details</h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Start Time</Label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={e => setStartTime(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Duration</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectItem value="0.5">30 minutes</SelectItem>
                <SelectItem value="1">1 hour</SelectItem>
                <SelectItem value="1.5">1.5 hours</SelectItem>
                <SelectItem value="2">2 hours</SelectItem>
                <SelectItem value="3">3 hours</SelectItem>
              </Select>
            </div>

            {myDogs.length > 0 && (
              <div className="space-y-1.5">
                <Label>Dog</Label>
                <Select value={dogId} onValueChange={setDogId} placeholder="Select your dog">
                  {myDogs.map(dog => (
                    <SelectItem key={dog.id} value={dog.id}>
                      {dog.name} \u2014 {dog.breed}
                    </SelectItem>
                  ))}
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <Label>Notes for the walker</Label>
              <Textarea
                placeholder="Any special instructions, gate codes, feeding notes..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          {/* Price summary */}
          <div className="bg-background rounded-2xl border border-border p-4">
            <h3 className="font-semibold text-sm text-foreground mb-3">Price Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>${HOURLY_RATE}/hr \u00D7 {durationNum} hr{durationNum !== 1 ? 's' : ''}</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Platform fee (15%)</span>
                <span>${fee.toFixed(2)}</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground">
                <span>Total (held in escrow)</span>
                <span className="flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5" />
                  {total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <Button type="submit" className="w-full h-11 rounded-xl font-bold" disabled={loading}>
            {loading ? 'Processing\u2026' : 'Confirm & Pay'}
          </Button>
        </form>
      </div>
    </div>
  );
}