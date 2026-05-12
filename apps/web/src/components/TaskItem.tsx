import { Edit, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import type { Task } from '@/types/project';

interface TaskItemProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onEdit: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

const priorityVariant = {
  low: 'secondary',
  medium: 'outline',
  high: 'destructive',
} as const;

export const TaskItem = ({ task, onToggle, onEdit, onDelete }: TaskItemProps) => {
  return (
    <div className="rounded-2xl border border-border bg-background p-5 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggle(task.id)}
              className="rounded-full border border-border px-3 py-1 text-sm font-medium transition hover:border-primary hover:text-primary"
            >
              {task.completed ? 'Completed' : 'Mark complete'}
            </button>
            <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
            <Badge variant="outline">{task.status}</Badge>
          </div>
          <div>
            <h4 className="text-lg font-semibold text-foreground">{task.title}</h4>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{task.description}</p>
          </div>
          <p className="text-sm text-muted-foreground">Due {formatDate(task.dueDate)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onEdit(task.id)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button variant="destructive" size="sm" onClick={() => onDelete(task.id)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
};
