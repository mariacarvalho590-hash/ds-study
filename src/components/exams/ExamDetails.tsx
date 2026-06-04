import { CalendarDays, MapPin, NotebookPen, TimerReset } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Exam } from '@/types';
import { formatDate } from '@/lib/utils';

interface ExamDetailsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exam: Exam | null;
  onComplete: (exam: Exam) => void;
}

export function ExamDetails({ open, onOpenChange, exam, onComplete }: ExamDetailsProps) {
  if (!exam) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{exam.title}</DialogTitle>
          <DialogDescription>{exam.subject?.name || 'Sem matéria vinculada'}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border p-4">
              <div className="mb-2 inline-flex rounded-full bg-muted p-2">
                <CalendarDays className="h-4 w-4" />
              </div>
              <p className="text-sm text-muted-foreground">Data e hora</p>
              <p className="font-semibold">{formatDate(exam.date)} {exam.time ? `às ${exam.time.slice(0, 5)}` : ''}</p>
            </div>
            <div className="rounded-2xl border p-4">
              <div className="mb-2 inline-flex rounded-full bg-muted p-2">
                <MapPin className="h-4 w-4" />
              </div>
              <p className="text-sm text-muted-foreground">Local</p>
              <p className="font-semibold">{exam.location || 'Não informado'}</p>
            </div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="mb-2 inline-flex rounded-full bg-muted p-2">
              <NotebookPen className="h-4 w-4" />
            </div>
            <p className="text-sm text-muted-foreground">Conteúdo</p>
            <p className="mt-1">{exam.content || 'Conteúdo ainda não informado.'}</p>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="mb-2 inline-flex rounded-full bg-muted p-2">
              <TimerReset className="h-4 w-4" />
            </div>
            <p className="text-sm text-muted-foreground">Importância</p>
            <p className="font-semibold">{exam.importance}/5</p>
          </div>

          {exam.status !== 'completed' && (
            <Button className="w-full" onClick={() => onComplete(exam)}>
              Marcar como realizada
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
