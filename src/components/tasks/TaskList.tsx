import { CalendarDays, Pin, PinOff, SquarePen, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Task } from '@/types';
import { formatDate, minutesToHoursLabel } from '@/lib/utils';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onTogglePin: (task: Task) => void;
  onComplete: (task: Task) => void;
}

const priorityLabel = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
};

const statusLabel = {
  pending: 'Pendente',
  in_progress: 'Em andamento',
  completed: 'Concluída',
};

export function TaskList({ tasks, onEdit, onDelete, onTogglePin, onComplete }: TaskListProps) {
  if (!tasks.length) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          Nenhuma tarefa encontrada com os filtros atuais.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <Card key={task.id} className="transition-all duration-200 hover:shadow-md">
          <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold">{task.title}</h3>
                {task.is_pinned && <Badge variant="secondary">Fixada</Badge>}
                <Badge variant={task.priority === 'high' ? 'destructive' : 'outline'}>{priorityLabel[task.priority]}</Badge>
                <Badge variant={task.status === 'completed' ? 'default' : 'secondary'}>{statusLabel[task.status]}</Badge>
              </div>
              <p className="max-w-3xl text-sm text-muted-foreground">{task.description || 'Sem descrição.'}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="rounded-full border px-3 py-1">{task.subject?.name || 'Sem matéria'}</span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" />
                  {formatDate(task.due_date)}
                </span>
                <span>{minutesToHoursLabel(task.estimated_time)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => onTogglePin(task)}>
                {task.is_pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
              </Button>
              {task.status !== 'completed' && (
                <Button variant="secondary" onClick={() => onComplete(task)}>
                  Concluir
                </Button>
              )}
              <Button variant="outline" size="icon" onClick={() => onEdit(task)}>
                <SquarePen className="h-4 w-4" />
              </Button>
              <Button variant="destructive" size="icon" onClick={() => onDelete(task)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
