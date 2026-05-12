import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Project } from '@/types/project';

interface ProjectFormValues {
  name: string;
  description: string;
  category: string;
}

interface ProjectFormProps {
  initialValues?: ProjectFormValues;
  submitLabel: string;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  project?: Project;
}

interface Errors {
  name?: string;
  description?: string;
  category?: string;
}

const defaultValues: ProjectFormValues = {
  name: '',
  description: '',
  category: '',
};

export const ProjectForm = ({ initialValues = defaultValues, submitLabel, onSubmit, project }: ProjectFormProps) => {
  const [values, setValues] = useState<ProjectFormValues>(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title = useMemo(() => (project ? 'Update project details' : 'Create a new project'), [project]);

  const validate = (): Errors => {
    const nextErrors: Errors = {};

    if (values.name.trim().length < 3) {
      nextErrors.name = 'Project name must be at least 3 characters.';
    }

    if (values.description.trim().length < 12) {
      nextErrors.description = 'Add a meaningful description with at least 12 characters.';
    }

    if (values.category.trim().length < 2) {
      nextErrors.category = 'Category must be at least 2 characters.';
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
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category.trim(),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-border bg-card p-8 shadow-sm">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">
          Capture the goal, category, and scope so your team stays aligned from kickoff through delivery.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="project-name">Project name</Label>
          <Input
            id="project-name"
            value={values.name}
            onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
            placeholder="Website redesign"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? <p className="text-sm text-destructive">{errors.name}</p> : null}
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="project-description">Description</Label>
          <Textarea
            id="project-description"
            value={values.description}
            onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
            placeholder="Outline the project objective, scope, and expected outcome."
            rows={5}
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description ? <p className="text-sm text-destructive">{errors.description}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="project-category">Category</Label>
          <Input
            id="project-category"
            value={values.category}
            onChange={(event) => setValues((current) => ({ ...current, category: event.target.value }))}
            placeholder="Product"
            aria-invalid={Boolean(errors.category)}
          />
          {errors.category ? <p className="text-sm text-destructive">{errors.category}</p> : null}
        </div>
        <div className="flex items-end justify-end">
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
};
