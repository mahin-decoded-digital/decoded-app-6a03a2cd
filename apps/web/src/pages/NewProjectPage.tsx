import { CheckCircle2, Layers3, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { ProjectForm } from '@/components/ProjectForm';
import { useProjectStore } from '@/stores/projectStore';

import { useEffect } from 'react'
export default function NewProjectPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchProjects = useProjectStore((s) => s.fetchProjects);
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);
  // === end auto fetch-on-mount ===

  const navigate = useNavigate();
  const addProject = useProjectStore((state) => state.addProject);

  const handleSubmit = async (values: { name: string; description: string; category: string }) => {
    const projectId = addProject(values);
    navigate(`/projects/${projectId}`);
  };

  return (
    <div className="space-y-8">
      <section className="grid gap-6 rounded-3xl border border-border bg-white p-8 shadow-sm lg:grid-cols-[1fr_0.9fr]">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">New project</p>
          <h1 className="text-3xl font-bold tracking-tight">Set up a polished project workspace</h1>
          <p className="max-w-2xl leading-7 text-muted-foreground">
            Start with the project basics, then add task details, deadlines, and completion tracking in the next step.
          </p>
        </div>
        <div className="grid gap-4">
          {[
            {
              icon: Target,
              title: 'Define the objective',
              description: 'Name the initiative clearly and summarize the outcome you want to achieve.',
            },
            {
              icon: Layers3,
              title: 'Choose a category',
              description: 'Group similar work so your portfolio insights stay useful over time.',
            },
            {
              icon: CheckCircle2,
              title: 'Build the task list next',
              description: 'After creation, add milestones, assign priorities, and keep progress moving.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="rounded-2xl border-border bg-card shadow-sm">
                <CardContent className="flex gap-4 p-5">
                  <div className="rounded-full bg-secondary p-3">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-foreground">{item.title}</h2>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.description}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
      <ProjectForm submitLabel="Create project" onSubmit={handleSubmit} />
    </div>
  );
}