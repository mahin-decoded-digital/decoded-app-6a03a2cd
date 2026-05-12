import { ArrowRight, Calendar, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate, formatRelativeProgress } from '@/lib/format';
import type { Project } from '@/types/project';

interface ProjectCardProps {
  project: Project;
  onDelete: (projectId: string) => void;
}

export const ProjectCard = ({ project, onDelete }: ProjectCardProps) => {
  return (
    <Card className="rounded-2xl border-border bg-card shadow-sm">
      <CardHeader className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <Badge variant="secondary">{project.category}</Badge>
            <CardTitle className="text-xl">{project.name}</CardTitle>
          </div>
          <Badge variant={project.progress === 100 ? 'default' : 'outline'}>{formatRelativeProgress(project.progress)}</Badge>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">{project.description}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between text-sm text-muted-foreground">
            <span>Progress</span>
            <span>{project.progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-secondary">
            <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${project.progress}%` }} />
          </div>
        </div>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{project.tasks.length} tasks</span>
          <span className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Updated {formatDate(project.updatedAt)}
          </span>
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-3">
        <Button variant="outline" onClick={() => onDelete(project.id)}>
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
        <Button asChild>
          <Link to={`/projects/${project.id}`}>
            View project
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};
