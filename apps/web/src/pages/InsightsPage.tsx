import {Activity, Ban, ListChecks, TrendingUp} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useProjectStore } from '@/stores/projectStore';

import { useEffect } from 'react'
export default function InsightsPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchProjects = useProjectStore((s) => s.fetchProjects);
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);
  // === end auto fetch-on-mount ===

  const projects = useProjectStore((state) => state.projects);
  const initialized = useProjectStore((state) => state.initialized);
  const initialize = useProjectStore((state) => state.initialize);

  if (!initialized) {
    initialize();
  }

  const totalProjects = projects.length;
  const totalTasks = projects.reduce((count, project) => count + project.tasks.length, 0);
  const completedTasks = projects.reduce((count, project) => count + project.tasks.filter((task) => task.completed).length, 0);
  const avgProgress = totalProjects === 0 ? 0 : Math.round(projects.reduce((sum, project) => sum + project.progress, 0) / totalProjects);
  const categories = Array.from(new Set(projects.map((project) => project.category)));

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-border bg-white p-8 shadow-sm">
        <Badge variant="secondary">Insights</Badge>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Track momentum across your portfolio</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Review high-level progress, understand delivery health, and identify which project categories are most active.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Projects', value: totalProjects, icon: Ban },
          { label: 'Tasks', value: totalTasks, icon: ListChecks },
          { label: 'Completed', value: completedTasks, icon: Activity },
          { label: 'Average progress', value: `${avgProgress}%`, icon: TrendingUp },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} className="rounded-2xl border-border bg-card shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium text-muted-foreground">{metric.label}</CardTitle>
                <Icon className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{metric.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-3xl border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Project completion snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {projects.length === 0 ? (
              <p className="text-sm text-muted-foreground">Create projects to see progress insights here.</p>
            ) : (
              projects.map((project) => (
                <div key={project.id} className="space-y-2 rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-foreground">{project.name}</p>
                      <p className="text-sm text-muted-foreground">{project.category}</p>
                    </div>
                    <span className="text-sm font-semibold text-foreground">{project.progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary">
                    <div className="h-2 rounded-full bg-primary" style={{ width: `${project.progress}%` }} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Active categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">Categories will appear after you create your first project.</p>
            ) : (
              categories.map((category) => {
                const count = projects.filter((project) => project.category === category).length;
                return (
                  <div key={category} className="flex items-center justify-between rounded-2xl border border-border p-4">
                    <div>
                      <p className="font-medium">{category}</p>
                      <p className="text-sm text-muted-foreground">{count} active project{count === 1 ? '' : 's'}</p>
                    </div>
                    <Badge variant="outline">{Math.round((count / Math.max(totalProjects, 1)) * 100)}%</Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}