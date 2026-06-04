import { CalendarClock, SquarePen, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { GoalProgress } from '@/components/goals/GoalProgress';
import type { Goal } from '@/types';
import { formatDate, percentage } from '@/lib/utils';

interface GoalCardProps {
  goal: Goal;
  onEdit: () => void;
  onDelete: () => void;
}

const labelByType = {
  study_hours: 'Horas de estudo',
  tasks_completed: 'Tarefas concluídas',
  subject_progress: 'Progresso da matéria',
  exams_completed: 'Provas realizadas',
};

export function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  const progress = percentage(Number(goal.current_value), Number(goal.target_value));

  return (
    <Card className="transition-all hover:-translate-y-1 hover:shadow-lg">
      <CardContent className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{labelByType[goal.type]}</p>
            <h3 className="text-xl font-semibold">
              {goal.subject?.name ? `${labelByType[goal.type]} · ${goal.subject.name}` : labelByType[goal.type]}
            </h3>
          </div>
          <div className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
            {goal.current_value}/{goal.target_value}
          </div>
        </div>

        <GoalProgress value={progress} />

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarClock className="h-4 w-4" />
          Prazo: {formatDate(goal.deadline)}
        </div>

        <div className="flex gap-2">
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
