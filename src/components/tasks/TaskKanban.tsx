import { ArrowRight, Pin, SquarePen, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Task, TaskStatus } from '@/types';
import { formatDate } from '@/lib/utils';

interface TaskKanbanProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onTogglePin: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}

const columns: Array<{ key: TaskStatus; label: string }> = [
  { key: 'pending', label: 'Pendente' },
  { key: 'in_progress', label: 'Em andamento' },
  { key: 'completed', label: 'Concluído' },
];

const nextStatus: Record<TaskStatus, TaskStatus | null> = {
  pending: 'in_progress',
  in_progress: 'completed',
  completed: null,
};

export function TaskKanban({ tasks, onEdit, onDelete, onTogglePin, onStatusChange }: TaskKanbanProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.key);

        return (
          <Card key={column.key} className="min-h-[420px]">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                {column.label}
                <Badge variant="secondary">{columnTasks.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {columnTasks.length === 0 && (
                <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                  Sem tarefas nesta coluna.
                </div>
              )}

              {columnTasks.map((task) => (
                <div key={task.id} className="rounded-2xl border bg-background p-4 shadow-sm">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{task.title}</h3>
                        {task.is_pinned && <Pin className="h-4 w-4 text-amber-500" />}
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{task.subject?.name || 'Sem matéria'}</p>
                    </div>
                    <Badge variant={task.priority === 'high' ? 'destructive' : 'outline'}>
                      {task.priority === 'low' ? 'Baixa' : task.priority === 'medium' ? 'Média' : 'Alta'}
                    </Badge>
                  </div>

                  <p className="mb-3 text-sm text-muted-foreground">{task.description || 'Sem descrição.'}</p>
                  <p className="mb-4 text-xs text-muted-foreground">Prazo: {formatDate(task.due_date)}</p>

                  <div className="flex flex-wrap gap-2">
                    <Button variant="ghost" size="icon" onClick={() => onTogglePin(task)}>
                      <Pin className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => onEdit(task)}>
                      <SquarePen className="h-4 w-4" />
                    </Button>
                    <Button variant="destructive" size="icon" onClick={() => onDelete(task)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    {nextStatus[task.status] && (
                      <Button variant="secondary" className="ml-auto" onClick={() => onStatusChange(task, nextStatus[task.status] as TaskStatus)}>
                        Avançar
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
