import { create } from 'zustand';
import { apiUrl } from '@/lib/api';
import { toast } from 'sonner';
import type { ContactMessage, Project, Task, TaskPriority, TaskStatus } from '@/types/project';

interface CreateProjectInput {
  name: string;
  description: string;
  category: string;
}

interface UpdateProjectInput {
  name: string;
  description: string;
  category: string;
}

interface CreateTaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

interface UpdateTaskInput extends CreateTaskInput {
  completed: boolean;
}

interface CreateMessageInput {
  name: string;
  email: string;
  company: string;
  message: string;
}

interface ProjectState {
  projects: Project[];
  messages: ContactMessage[];
  initialized: boolean;
  loading: boolean;
  error: string | null;
  loaded: boolean;
  initialize: () => void;
  fetchProjects: () => Promise<void>;
  addProject: (input: CreateProjectInput) => Promise<string>;
  updateProject: (projectId: string, input: UpdateProjectInput) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  addTask: (projectId: string, input: CreateTaskInput) => void;
  updateTask: (projectId: string, taskId: string, input: UpdateTaskInput) => void;
  deleteTask: (projectId: string, taskId: string) => void;
  toggleTaskCompletion: (projectId: string, taskId: string) => void;
  addMessage: (input: CreateMessageInput) => Promise<void>;
  getProjectById: (projectId: string) => Project | undefined;
}

const now = () => new Date().toISOString();

const calculateProgress = (tasks: Task[]): number => {
  if (tasks.length === 0) {
    return 0;
  }

  const completedCount = tasks.filter((task) => task.completed).length;
  return Math.round((completedCount / tasks.length) * 100);
};

export const useProjectStore = create<ProjectState>()(
  (set, get) => ({
    projects: [],
    messages: [],
    initialized: false,
    loading: false,
    error: null,
    loaded: false,
    initialize: () => {
      set({ initialized: true });
    },
    fetchProjects: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/projects'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const projects = await res.json();
        set({ projects, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load projects';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },
    addProject: async (input) => {
      try {
        const res = await fetch(apiUrl('/api/projects'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const project: Project = await res.json();
        set((state) => ({
          projects: [project, ...state.projects],
        }));
        return project.id;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create project';
        set({ error: message });
        toast.error(message);
        return '';
      }
    },
    updateProject: async (projectId, input) => {
      const previous = get().projects;
      set((state) => ({
        projects: state.projects.map((project) =>
          project.id === projectId
            ? { ...project, ...input, updatedAt: now() }
            : project,
        ),
      }));
      try {
        const res = await fetch(apiUrl(`/api/projects/${projectId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: Project = await res.json();
        set((state) => ({
          projects: state.projects.map((project) =>
            project.id === projectId ? updated : project,
          ),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update project';
        set({ projects: previous, error: message });
        toast.error(message);
      }
    },
    deleteProject: async (projectId) => {
      const previous = get().projects;
      set((state) => ({
        projects: state.projects.filter((project) => project.id !== projectId),
      }));
      try {
        const res = await fetch(apiUrl(`/api/projects/${projectId}`), {
          method: 'DELETE',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete project';
        set({ projects: previous, error: message });
        toast.error(`Could not delete the project — restoring it`);
      }
    },
    addTask: (projectId, input) => {
      set((state) => ({
        projects: state.projects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          const newTask: Task = {
            id: `task-${Math.random().toString(36).slice(2, 10)}`,
            ...input,
            completed: input.status === 'completed',
            createdAt: now(),
          };
          const tasks = [newTask, ...project.tasks];

          return {
            ...project,
            tasks,
            progress: calculateProgress(tasks),
            updatedAt: now(),
          };
        }),
      }));
    },
    updateTask: (projectId, taskId, input) => {
      set((state) => ({
        projects: state.projects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          const tasks = project.tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  ...input,
                  completed: input.completed || input.status === 'completed',
                }
              : task,
          );

          return {
            ...project,
            tasks,
            progress: calculateProgress(tasks),
            updatedAt: now(),
          };
        }),
      }));
    },
    deleteTask: (projectId, taskId) => {
      set((state) => ({
        projects: state.projects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          const tasks = project.tasks.filter((task) => task.id !== taskId);
          return {
            ...project,
            tasks,
            progress: calculateProgress(tasks),
            updatedAt: now(),
          };
        }),
      }));
    },
    toggleTaskCompletion: (projectId, taskId) => {
      set((state) => ({
        projects: state.projects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          const tasks = project.tasks.map((task) => {
            if (task.id !== taskId) {
              return task;
            }

            const completed = !task.completed;
            return {
              ...task,
              completed,
              status: completed ? 'completed' : 'in-progress',
            };
          });

          return {
            ...project,
            tasks,
            progress: calculateProgress(tasks),
            updatedAt: now(),
          };
        }),
      }));
    },
    addMessage: async (input) => {
      try {
        const res = await fetch(apiUrl('/api/contactmessages'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const message: ContactMessage = await res.json();
        set((state) => ({
          messages: [message, ...state.messages],
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to send message';
        set({ error: message });
        toast.error(message);
      }
    },
    getProjectById: (projectId) => get().projects.find((project) => project.id === projectId),
  }),
);