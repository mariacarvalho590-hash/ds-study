import { CalendarDays, MapPin, SquarePen, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Exam } from '@/types';
import { formatDate } from '@/lib/utils';

interface ExamListProps {
  exams: Exam[];
  onView: (exam: Exam) => void;
  onEdit: (exam: Exam) => void;
  onDelete: (exam: Exam) => void;
  onComplete: (exam: Exam) => void;
}

export function ExamList({ exams, onView, onEdit, onDelete, onComplete }: ExamListProps) {
  if (!exams.length) {
    return <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">Nenhuma prova cadastrada.</div>;
  }

  return (
    <div className="space-y-3">
      {exams.map((exam) => (
        <Card key={exam.id} className="transition-all hover:shadow-md">
          <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold">{exam.title}</h3>
                <Badge variant={exam.status === 'completed' ? 'default' : 'secondary'}>
                  {exam.status === 'completed' ? 'Realizada' : exam.status === 'missed' ? 'Perdida' : 'Agendada'}
                </Badge>
                <Badge variant={exam.importance >= 4 ? 'destructive' : 'outline'}>Importância {exam.importance}/5</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="rounded-full border px-3 py-1">{exam.subject?.name || 'Sem matéria'}</span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" />
                  {formatDate(exam.date)} {exam.time ? `às ${exam.time.slice(0, 5)}` : ''}
                </span>
                {exam.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {exam.location}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => onView(exam)}>
                Detalhes
              </Button>
              {exam.status !== 'completed' && (
                <Button variant="outline" onClick={() => onComplete(exam)}>
                  Marcar realizada
                </Button>
              )}
              <Button variant="outline" size="icon" onClick={() => onEdit(exam)}>
                <SquarePen className="h-4 w-4" />
              </Button>
              <Button variant="destructive" size="icon" onClick={() => onDelete(exam)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
