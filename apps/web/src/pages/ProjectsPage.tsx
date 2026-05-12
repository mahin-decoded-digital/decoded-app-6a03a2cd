import { useMemo, useState, useEffect } from 'react'
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProjectCard } from '@/components/ProjectCard';
import { useProjectStore } from '@/stores/projectStore';

export default function ProjectsPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchProjects = useProjectStore((s) => s.fetchProjects);
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);
  // === end auto fetch-on-mount ===

  const projects = useProjectStore((state) => state.projects);
  const initialized = useProjectStore((state) => state.initialized);
  const initialize = useProjectStore((state) => state.initialize);
  const deleteProject = useProjectStore((state) => state.deleteProject);
  const [query, setQuery] = useState('');
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);

  if (!initialized) {
    initialize();
  }

  const filteredProjects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return projects;
    }

    return projects.filter((project) => {
      const haystack = `${project.name} ${project.description} ${project.category}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [projects, query]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-border bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">Projects</p>
            <h1 className="text-3xl font-bold tracking-tight">Manage every initiative in one place</h1>
            <p className="max-w-2xl text-muted-foreground">
              Search active workstreams, review progress, and open detailed project pages to manage tasks end to end.
            </p>
          </div>
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Search projects by name, category, or description" />
          </div>
        </div>
      </section>

      {projects.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-border bg-card p-10 text-center shadow-sm">
          <h2 className="text-2xl font-semibold">No projects yet</h2>
          <p className="mt-3 text-muted-foreground">Create your first project to start building a simple, trackable delivery pipeline.</p>
          <Button asChild className="mt-6">
            <Link to="/projects/new">Create project</Link>
          </Button>
        </section>
      ) : filteredProjects.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-border bg-card p-10 text-center shadow-sm">
          <h2 className="text-2xl font-semibold">No matching projects</h2>
          <p className="mt-3 text-muted-foreground">Try a different search term or browse all projects to find the workspace you need.</p>
          <Button variant="outline" className="mt-6" onClick={() => setQuery('')}>Clear search</Button>
        </section>
      ) : (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} onDelete={setProjectToDelete} />
          ))}
        </section>
      )}

      <Dialog open={Boolean(projectToDelete)} onOpenChange={(open) => setProjectToDelete(open ? projectToDelete : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete project?</DialogTitle>
            <DialogDescription>
              This removes the project and all associated tasks from your workspace. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                variant="destructive"
                onClick={() => {
                  if (projectToDelete) {
                    deleteProject(projectToDelete);
                    setProjectToDelete(null);
                  }
                }}
              >
                Delete project
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}