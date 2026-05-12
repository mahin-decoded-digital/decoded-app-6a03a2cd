import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Task, TaskPriority, TaskStatus } from '@/types/project';

interface TaskFormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

interface TaskFormProps {
  initialValues?: TaskFormValues;
  submitLabel: string;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  task?: Task;
}

interface TaskFormErrors {
  title?: string;
  description?: string;
  dueDate?: string;
}

const defaultValues: TaskFormValues = {
  title: '',
  description: '',
  status: 'planned',
  priority: 'medium',
  dueDate: '',
};

export const TaskForm = ({ initialValues = defaultValues, submitLabel, onSubmit, task }: TaskFormProps) => {
  const [values, setValues] = useState<TaskFormValues>(initialValues);
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): TaskFormErrors => {
    const nextErrors: TaskFormErrors = {};

    if (values.title.trim().length < 3) {
      nextErrors.title = 'Task title must be at least 3 characters.';
    }

    if (values.description.trim().length < 8) {
      nextErrors.description = 'Task description must be at least 8 characters.';
    }

    if (!values.dueDate) {
      nextErrors.dueDate = 'Choose a due date.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        status: values.status,
        priority: values.priority,
        dueDate: values.dueDate,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="space-y-1">
        <h3 className="text-xl font-semibold text-foreground">{task ? 'Edit task' : 'Add a task'}</h3>
        <p className="text-sm text-muted-foreground">Keep task information clear so priorities and deadlines are easy to manage.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="task-title">Task title</Label>
          <Input
            id="task-title"
            value={values.title}
            onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
            placeholder="Draft launch checklist"
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title ? <p className="text-sm text-destructive">{errors.title}</p> : null}
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="task-description">Description</Label>
          <Textarea
            id="task-description"
            value={values.description}
            onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
            placeholder="Summarize the action, owner, and what done looks like."
            rows={4}
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description ? <p className="text-sm text-destructive">{errors.description}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="task-status">Status</Label>
          <select
            id="task-status"
            value={values.status}
            onChange={(event) => setValues((current) => ({ ...current, status: event.target.value as TaskStatus }))}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="planned">Planned</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="task-priority">Priority</Label>
          <select
            id="task-priority"
            value={values.priority}
            onChange={(event) => setValues((current) => ({ ...current, priority: event.target.value as TaskPriority }))}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="task-dueDate">Due date</Label>
          <Input
            id="task-dueDate"
            type="date"
            value={values.dueDate}
            onChange={(event) => setValues((current) => ({ ...current, dueDate: event.target.value }))}
            aria-invalid={Boolean(errors.dueDate)}
          />
          {errors.dueDate ? <p className="text-sm text-destructive">{errors.dueDate}</p> : null}
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
};
