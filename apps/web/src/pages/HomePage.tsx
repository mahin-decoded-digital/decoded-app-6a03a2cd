import {ArrowRight, CheckCircle2, Ban, LineChart, Mail, Sparkles} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useProjectStore } from '@/stores/projectStore';

import { useEffect } from 'react'
export default function HomePage() {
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

  const totalTasks = projects.reduce((count, project) => count + project.tasks.length, 0);
  const completedTasks = projects.reduce(
    (count, project) => count + project.tasks.filter((task) => task.completed).length,
    0,
  );

  return (
    <div className="space-y-10">
      <section className="grid gap-8 rounded-3xl border border-border bg-white p-8 shadow-sm lg:grid-cols-[1.2fr_0.8fr] lg:p-12">
        <div className="space-y-6">
          <Badge variant="secondary" className="w-fit">Studio workflow planner</Badge>
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight text-foreground lg:text-5xl">
              Organize projects, tasks, and client requests in one bright workspace.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              BrightPlan Studio gives creative and product teams a simple way to launch projects, track progress,
              and turn incoming requests into structured delivery plans.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/projects/new">
                Start a new project
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/projects">Browse active projects</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="rounded-2xl border-border bg-card">
              <CardHeader>
                <CardTitle className="text-3xl font-bold">{projects.length}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Active project spaces</CardContent>
            </Card>
            <Card className="rounded-2xl border-border bg-card">
              <CardHeader>
                <CardTitle className="text-3xl font-bold">{totalTasks}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Tracked tasks and milestones</CardContent>
            </Card>
            <Card className="rounded-2xl border-border bg-card">
              <CardHeader>
                <CardTitle className="text-3xl font-bold">{completedTasks}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Completed actions this cycle</CardContent>
            </Card>
          </div>
        </div>
        <div className="grid gap-4 rounded-3xl bg-secondary p-6">
          {[
            {
              icon: Ban,
              title: 'Project clarity',
              description: 'Capture goals, categories, and status with a polished portfolio-style layout.',
            },
            {
              icon: CheckCircle2,
              title: 'Task execution',
              description: 'Add tasks, update priorities, and keep every deliverable visible to the team.',
            },
            {
              icon: LineChart,
              title: 'Useful insights',
              description: 'See progress trends, completion rates, and categories that need attention.',
            },
            {
              icon: Mail,
              title: 'Client intake',
              description: 'Collect project inquiries with validation and save them right in the app.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl bg-white p-5 shadow-sm">
                <Icon className="mb-3 h-8 w-8 text-primary" />
                <h2 className="text-lg font-semibold">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="rounded-3xl border-border bg-card p-2 shadow-sm">
          <CardHeader className="space-y-3">
            <Badge variant="outline" className="w-fit">Why teams choose it</Badge>
            <CardTitle className="text-2xl">A clean light workspace designed for momentum</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
            <p>
              Built for teams that want less clutter and more action, BrightPlan focuses on the essentials: create a project,
              break it into tasks, and review delivery health at a glance.
            </p>
            <p>
              The interface uses spacious white cards, calm borders, and clear typography so every workflow feels focused and approachable.
            </p>
          </CardContent>
        </Card>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            'Launch campaign roadmaps with categories and descriptions.',
            'Track progress automatically based on completed tasks.',
            'Update task status, priorities, and due dates without friction.',
            'Review incoming contact requests from potential clients and partners.',
          ].map((benefit) => (
            <Card key={benefit} className="rounded-2xl border-border bg-card shadow-sm">
              <CardContent className="flex items-start gap-3 p-6">
                <Sparkles className="mt-1 h-5 w-5 text-primary" />
                <p className="text-sm leading-6 text-muted-foreground">{benefit}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}