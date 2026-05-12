import {Calendar, Clock, DollarSign, Cog} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Booking } from '@/types';

const statusConfig: Record<Booking['status'], { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; activeStyle?: React.CSSProperties }> = {
  pending: { label: 'Pending', variant: 'secondary' },
  confirmed: { label: 'Confirmed', variant: 'default' },
  active: { label: 'In Progress', variant: 'default', activeStyle: { background: 'var(--paw-green)', color: 'var(--background)' } },
  completed: { label: 'Completed', variant: 'outline' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
};

const paymentConfig: Record<Booking['paymentStatus'], { label: string; color: string }> = {
  held_in_escrow: { label: 'In Escrow', color: 'var(--paw-orange)' },
  released: { label: 'Released', color: 'var(--paw-green)' },
  refunded: { label: 'Refunded', color: 'var(--paw-red)' },
};

interface BookingCardProps {
  booking: Booking;
  viewAs: 'owner' | 'walker';
  onClick?: () => void;
  className?: string;
}

export function BookingCard({ booking, viewAs, onClick, className }: BookingCardProps) {
  const status = statusConfig[booking.status];
  const payment = paymentConfig[booking.paymentStatus];
  const counterpartName = viewAs === 'owner' ? booking.walkerName : booking.ownerName;

  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-background rounded-2xl border border-border p-4 cursor-pointer hover:shadow-md transition-all',
        className
      )}
      style={{ boxShadow: 'var(--paw-card-shadow)' }}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold text-foreground">
            {viewAs === 'owner' ? `Walk with ${counterpartName}` : `${booking.dogName}'s Walk`}
          </p>
          <p className="text-sm text-muted-foreground">{counterpartName}</p>
        </div>
        <Badge
          variant={status.variant}
          style={status.activeStyle}
        >
          {status.label}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {booking.date}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          {booking.startTime} \u00B7 {booking.durationHours}h
        </span>
        <span className="flex items-center gap-1.5">
          <Cog className="w-3.5 h-3.5" />
          {booking.dogName}
        </span>
        <span className="flex items-center gap-1.5">
          <DollarSign className="w-3.5 h-3.5" />
          <span className="font-medium" style={{ color: payment.color }}>
            ${booking.totalAmount} \u00B7 {payment.label}
          </span>
        </span>
      </div>

      {booking.status === 'active' && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center gap-2 text-xs">
            {booking.checklist.map(item => (
              <span
                key={item.id}
                className="px-2 py-0.5 rounded-full font-medium"
                style={
                  item.completed
                    ? { background: 'var(--paw-green-light)', color: 'var(--paw-green)' }
                    : { background: 'var(--muted)', color: 'var(--muted-foreground)' }
                }
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
