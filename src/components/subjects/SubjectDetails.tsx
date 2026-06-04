import { BookOpenText, Clock3, GraduationCap, ListTodo } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import type { Subject, Task, Exam } from '@/types';

interface SubjectDetailsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject: Subject | null;
  tasks: Task[];
  exams: Exam[];
  studyHours: number;
}

export function SubjectDetails({ open, onOpenChange, subject, tasks, exams, studyHours }: SubjectDetailsProps) {
  if (!subject) return null;

  const completedTasks = tasks.filter((task) => task.status === 'completed').length;
  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: subject.color }} />
            {subject.name}
          </DialogTitle>
          <DialogDescription>{subject.description || 'Sem descrição cadastrada.'}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border p-4">
            <div className="mb-2 inline-flex rounded-full bg-muted p-2">
              <ListTodo className="h-4 w-4" />
            </div>
            <p className="text-sm text-muted-foreground">Tarefas</p>
            <p className="text-2xl font-bold">{tasks.length}</p>
          </div>
          <div className="rounded-2xl border p-4">
            <div className="mb-2 inline-flex rounded-full bg-muted p-2">
              <GraduationCap className="h-4 w-4" />
            </div>
            <p className="text-sm text-muted-foreground">Provas</p>
            <p className="text-2xl font-bold">{exams.length}</p>
          </div>
          <div className="rounded-2xl border p-4">
            <div className="mb-2 inline-flex rounded-full bg-muted p-2">
              <Clock3 className="h-4 w-4" />
            </div>
            <p className="text-sm text-muted-foreground">Horas estudadas</p>
            <p className="text-2xl font-bold">{studyHours.toFixed(1)}h</p>
          </div>
        </div>

        <div className="rounded-2xl border p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <BookOpenText className="h-4 w-4" />
              Progresso geral
            </div>
            <span className="font-semibold">{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border p-4">
            <h3 className="mb-3 font-semibold">Tarefas recentes</h3>
            <div className="space-y-2 text-sm">
              {tasks.slice(0, 5).map((task) => (
                <div key={task.id} className="rounded-xl bg-muted p-3">
                  <p className="font-medium">{task.title}</p>
                  <p className="text-muted-foreground">{task.status === 'completed' ? 'Concluída' : 'Em aberto'}</p>
                </div>
              ))}
              {!tasks.length && <p className="text-muted-foreground">Nenhuma tarefa vinculada.</p>}
            </div>
          </div>

          <div className="rounded-2xl border p-4">
            <h3 className="mb-3 font-semibold">Próximas provas</h3>
            <div className="space-y-2 text-sm">
              {exams.slice(0, 5).map((exam) => (
                <div key={exam.id} className="rounded-xl bg-muted p-3">
                  <p className="font-medium">{exam.title}</p>
                  <p className="text-muted-foreground">{exam.date}</p>
                </div>
              ))}
              {!exams.length && <p className="text-muted-foreground">Nenhuma prova cadastrada.</p>}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
