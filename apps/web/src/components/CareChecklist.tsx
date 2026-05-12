import { Droplets, Footprints, UtensilsCrossed, CheckCircle, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CareChecklistItem } from '@/types';

const taskIcons = {
  fed: UtensilsCrossed,
  watered: Droplets,
  walked: Footprints,
};

const taskColors = {
  fed: 'var(--paw-orange)',
  watered: '#3b82f6',
  walked: 'var(--paw-green)',
};

interface CareChecklistProps {
  items: CareChecklistItem[];
  canComplete?: boolean;
  onComplete?: (task: CareChecklistItem['task']) => void;
}

export function CareChecklist({ items, canComplete = false, onComplete }: CareChecklistProps) {
  const completedCount = items.filter(i => i.completed).length;
  const allDone = completedCount === items.length;
  const progressPct = items.length > 0 ? (completedCount / items.length) * 100 : 0;
  const barColor = allDone ? 'var(--paw-green)' : 'var(--primary)';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="font-semibold text-foreground">Care Checklist</span>
        <span className="text-muted-foreground">{completedCount}/{items.length} done</span>
      </div>

      {/* Progress bar */}
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${progressPct}%`, background: barColor }}
        />
      </div>

      <div className="space-y-2 mt-3">
        {items.map(item => {
          const Icon = taskIcons[item.task];
          const color = taskColors[item.task];
          return (
            <div
              key={item.id}
              className={cn(
                'flex items-center gap-3 p-3 rounded-xl border transition-all',
                item.completed ? 'checklist-item-done' : 'checklist-item-pending'
              )}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: `${color}18` }}
              >
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <div className="flex-1">
                <p className={cn(
                  'font-medium text-sm',
                  item.completed ? 'line-through text-muted-foreground' : 'text-foreground'
                )}>
                  {item.label}
                </p>
                {item.completed && item.completedAt && (
                  <p className="text-xs text-muted-foreground">
                    {new Date(item.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
              </div>
              {canComplete && !item.completed && onComplete ? (
                <button
                  onClick={() => onComplete(item.task)}
                  className="h-7 px-3 rounded-lg text-xs font-semibold text-primary-foreground transition-all active:scale-95"
                  style={{ background: color }}
                >
                  Mark Done
                </button>
              ) : (
                item.completed
                  ? <CheckCircle className="w-5 h-5" style={{ color: 'var(--paw-green)' }} />
                  : <Circle className="w-5 h-5 text-muted-foreground/40" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
