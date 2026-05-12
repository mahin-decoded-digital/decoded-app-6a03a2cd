import { useMemo, useState, useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProjectForm } from '@/components/ProjectForm';
import { TaskForm } from '@/components/TaskForm';
import { TaskItem } from '@/components/TaskItem';
import { formatDate } from '@/lib/format';
import { useProjectStore } from '@/stores/projectStore';
import type { Task } from '@/types/project';

export default function ProjectDetailPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchProjects = useProjectStore((s) => s.fetchProjects);
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);
  // === end auto fetch-on-mount ===

  const { id } = useParams();
  const navigate = useNavigate();
  const initialized = useProjectStore((state) => state.initialized);
  const initialize = useProjectStore((state) => state.initialize);
  const project = useProjectStore((state) => (id ? state.getProjectById(id) : undefined));
  const updateProject = useProjectStore((state) => state.updateProject);
  const deleteProject = useProjectStore((state) => state.deleteProject);
  const addTask = useProjectStore((state) => state.addTask);
  const updateTask = useProjectStore((state) => state.updateTask);
  const deleteTask = useProjectStore((state) => state.deleteTask);
  const toggleTaskCompletion = useProjectStore((state) => state.toggleTaskCompletion);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [showProjectDelete, setShowProjectDelete] = useState(false);

  if (!initialized) {
    initialize();
  }

  if (!id) {
    return <Navigate to="/projects" replace />;
  }

  if (!project) {
    return (
      <div className="space-y-6 rounded-3xl border border-dashed border-border bg-card p-10 text-center shadow-sm">
        <h1 className="text-3xl font-bold">Project not found</h1>
        <p className="text-muted-foreground">The project you are looking for does not exist or has already been removed.</p>
        <div>
          <Button onClick={() => navigate('/projects')}>Back to projects</Button>
        </div>
      </div>
    );
  }

  const editingTask = useMemo<Task | undefined>(
    () => project.tasks.find((task) => task.id === editingTaskId),
    [editingTaskId, project.tasks],
  );

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-border bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <Badge variant="secondary">{project.category}</Badge>
            <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
            <p className="max-w-3xl leading-7 text-muted-foreground">{project.description}</p>
          </div>
          <div className="min-w-[240px] rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Current progress</p>
            <p className="mt-2 text-4xl font-bold text-foreground">{project.progress}%</p>
            <p className="mt-2 text-sm text-muted-foreground">Updated {formatDate(project.updatedAt)}</p>
            <div className="mt-4 h-2 rounded-full bg-secondary">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${project.progress}%` }} />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <ProjectForm
            project={project}
            initialValues={{
              name: project.name,
              description: project.description,
              category: project.category,
            }}
            submitLabel="Save project changes"
            onSubmit={async (values) => {
              updateProject(project.id, values);
            }}
          />

          <Card className="rounded-3xl border-border bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="text-2xl">Task board</CardTitle>
                <p className="mt-2 text-sm text-muted-foreground">Track work, update completion, and keep upcoming deadlines visible.</p>
              </div>
              <Button variant="destructive" onClick={() => setShowProjectDelete(true)}>Delete project</Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {project.tasks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                  <h3 className="text-lg font-semibold">No tasks yet</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Add a first task to break the project into clear next steps.</p>
                </div>
              ) : (
                project.tasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={(taskId) => toggleTaskCompletion(project.id, taskId)}
                    onEdit={setEditingTaskId}
                    onDelete={setTaskToDelete}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <TaskForm
            submitLabel="Add task"
            onSubmit={async (values) => {
              addTask(project.id, values);
            }}
          />
          {editingTask ? (
            <TaskForm
              task={editingTask}
              initialValues={{
                title: editingTask.title,
                description: editingTask.description,
                status: editingTask.status,
                priority: editingTask.priority,
                dueDate: editingTask.dueDate,
              }}
              submitLabel="Save task changes"
              onSubmit={async (values) => {
                updateTask(project.id, editingTask.id, {
                  ...values,
                  completed: values.status === 'completed' || editingTask.completed,
                });
                setEditingTaskId(null);
              }}
            />
          ) : (
            <Card className="rounded-2xl border-border bg-card shadow-sm">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold">Edit task details</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Choose any task from the board to update its description, due date, status, or priority.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <Dialog open={Boolean(taskToDelete)} onOpenChange={(open) => setTaskToDelete(open ? taskToDelete : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete task?</DialogTitle>
            <DialogDescription>This removes the selected task from the project board.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                variant="destructive"
                onClick={() => {
                  if (taskToDelete) {
                    deleteTask(project.id, taskToDelete);
                    setTaskToDelete(null);
                  }
                }}
              >
                Delete task
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showProjectDelete} onOpenChange={setShowProjectDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this project?</DialogTitle>
            <DialogDescription>
              Removing the project will permanently delete its task list and progress history.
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
                  deleteProject(project.id);
                  navigate('/projects');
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