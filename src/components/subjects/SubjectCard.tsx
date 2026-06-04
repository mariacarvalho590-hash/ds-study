import { BookMarked, Clock3, GraduationCap, SquarePen, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Subject } from '@/types';

interface SubjectCardProps {
  subject: Subject;
  pendingTasks: number;
  examsCount: number;
  studyHours: number;
  progress: number;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function SubjectCard({
  subject,
  pendingTasks,
  examsCount,
  studyHours,
  progress,
  onView,
  onEdit,
  onDelete,
}: SubjectCardProps) {
  return (
    <Card className="overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="h-2" style={{ backgroundColor: subject.color }} />
      <CardContent className="space-y-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: subject.color }} />
              <h3 className="text-lg font-semibold">{subject.name}</h3>
            </div>
            <p className="line-clamp-2 text-sm text-muted-foreground">{subject.description || 'Sem descrição cadastrada.'}</p>
          </div>
          <BookMarked className="h-5 w-5 text-muted-foreground" />
        </div>

        <div className="grid grid-cols-3 gap-3 text-center text-sm">
          <div className="rounded-2xl bg-muted p-3">
            <p className="font-semibold">{pendingTasks}</p>
            <p className="mt-1 text-xs text-muted-foreground">Pendentes</p>
          </div>
          <div className="rounded-2xl bg-muted p-3">
            <p className="font-semibold">{examsCount}</p>
            <p className="mt-1 text-xs text-muted-foreground">Provas</p>
          </div>
          <div className="rounded-2xl bg-muted p-3">
            <p className="font-semibold">{studyHours.toFixed(1)}h</p>
            <p className="mt-1 text-xs text-muted-foreground">Estudo</p>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Clock3 className="h-4 w-4" />
              Progresso da matéria
            </span>
            <span className="font-semibold">{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onView}>
            <GraduationCap className="h-4 w-4" />
            Detalhes
          </Button>
          <Button variant="outline" size="icon" onClick={onEdit}>
            <SquarePen className="h-4 w-4" />
          </Button>
          <Button variant="destructive" size="icon" onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
