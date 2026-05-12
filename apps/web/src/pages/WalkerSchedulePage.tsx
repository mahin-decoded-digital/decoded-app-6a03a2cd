import { useState, useMemo, FormEvent, useEffect } from 'react'
import { Plus, Trash, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/stores/authStore';
import { useWalkerStore } from '@/stores/walkerStore';
import { useBookingStore } from '@/stores/bookingStore';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function WalkerSchedulePage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchWalkerProfiles = useWalkerStore((s) => s.fetchWalkerProfiles);
  useEffect(() => {
    fetchWalkerProfiles();
  }, [fetchWalkerProfiles]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const availabilitySlots = useWalkerStore(s => s.availabilitySlots);
  const addAvailabilitySlot = useWalkerStore(s => s.addAvailabilitySlot);
  const removeAvailabilitySlot = useWalkerStore(s => s.removeAvailabilitySlot);
  const bookings = useBookingStore(s => s.bookings);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');

  const mySlots = useMemo(() => {
    if (!currentUser) return [];
    return availabilitySlots
      .filter(s => s.walkerId === currentUser.id)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [availabilitySlots, currentUser]);

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    return bookings.filter(b => b.walkerId === currentUser.id && ['confirmed', 'active'].includes(b.status));
  }, [bookings, currentUser]);

  // Group slots by date
  const slotsByDate = useMemo(() => {
    const grouped: Record<string, typeof mySlots> = {};
    mySlots.forEach(slot => {
      if (!grouped[slot.date]) grouped[slot.date] = [];
      grouped[slot.date].push(slot);
    });
    return grouped;
  }, [mySlots]);

  if (!currentUser) return null;

  function handleAddSlot(e: FormEvent) {
    e.preventDefault();
    if (!date) { toast.error('Please select a date'); return; }
    if (!timeSlot.trim()) { toast.error('Please enter a time slot'); return; }

    const alreadyExists = mySlots.some(s => s.date === date && s.timeSlot === timeSlot.trim());
    if (alreadyExists) { toast.error('This slot already exists'); return; }

    addAvailabilitySlot({
      walkerId: currentUser!.id,
      date,
      timeSlot: timeSlot.trim(),
      isBooked: false,
    });
    toast.success('Availability added');
    setOpen(false);
    setDate('');
    setTimeSlot('');
  }

  function handleRemoveSlot(slotId: string) {
    removeAvailabilitySlot(slotId);
    toast.success('Slot removed');
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              My Schedule
            </h1>
            <p className="text-sm text-muted-foreground">{mySlots.length} availability slot{mySlots.length !== 1 ? 's' : ''}</p>
          </div>
          <Button onClick={() => setOpen(true)} size="sm" className="gap-1.5 rounded-xl">
            <Plus className="w-4 h-4" />
            Add Slot
          </Button>
        </div>

        {/* Upcoming bookings */}
        {myBookings.length > 0 && (
          <div className="mb-5">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">Confirmed Walks</h2>
            <div className="space-y-2">
              {myBookings.map(b => (
                <div key={b.id} className="flex items-center gap-3 p-3 bg-background rounded-xl border border-border">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'var(--paw-orange-light)' }}>
                    <Calendar className="w-5 h-5" style={{ color: 'var(--paw-orange)' }} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-foreground">{b.dogName}</p>
                    <p className="text-xs text-muted-foreground">{b.date} · {b.startTime} · {b.durationHours}h</p>
                  </div>
                  <Badge variant={b.status === 'active' ? 'default' : 'secondary'}>
                    {b.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Availability slots */}
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">Available Times</h2>
        {mySlots.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-3" style={{ background: 'var(--paw-orange-light)' }}>
              <Calendar className="w-8 h-8" style={{ color: 'var(--paw-orange)' }} />
            </div>
            <h3 className="font-bold text-foreground mb-1">No availability set</h3>
            <p className="text-muted-foreground text-sm mb-4 max-w-xs">
              Add your available time slots so owners know when they can book you.
            </p>
            <Button onClick={() => setOpen(true)} size="sm" className="rounded-xl gap-2">
              <Plus className="w-4 h-4" />
              Add Availability
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(slotsByDate).map(([date, slots]) => {
              const isPast = date < today;
              return (
                <div key={date} className={cn('bg-background rounded-2xl border border-border p-4', isPast && 'opacity-50')}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm text-foreground">
                      {new Date(date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                    </p>
                    {isPast && <span className="text-xs text-muted-foreground">Past</span>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {slots.map(slot => (
                      <div key={slot.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-muted/50 text-sm">
                        <span className={slot.isBooked ? 'text-muted-foreground line-through' : 'text-foreground'}>
                          {slot.timeSlot}
                        </span>
                        {slot.isBooked ? (
                          <Badge variant="secondary" className="text-xs">Booked</Badge>
                        ) : (
                          <button
                            onClick={() => handleRemoveSlot(slot.id)}
                            className="text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Availability</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSlot} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                min={today}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Time slot</Label>
              <Input
                placeholder="e.g. 8:00–10:00 AM"
                value={timeSlot}
                onChange={e => setTimeSlot(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Enter as free text, e.g. "9am–11am" or "Afternoon"</p>
            </div>
            <DialogFooter className="gap-2">
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Add Slot</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}