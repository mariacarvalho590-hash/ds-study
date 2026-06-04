import { CheckCircle2, Clock3, FileClock, GraduationCap } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import type { DashboardStats } from '@/types';

interface InfoCardsProps {
  stats: DashboardStats;
}

const items = [
  {
    key: 'pendingTasks',
    label: 'Tarefas Pendentes',
    icon: FileClock,
    color: 'text-amber-500',
  },
  {
    key: 'completedTasks',
    label: 'Tarefas Concluídas',
    icon: CheckCircle2,
    color: 'text-emerald-500',
  },
  {
    key: 'totalStudyHours',
    label: 'Tempo de Estudo',
    icon: Clock3,
    color: 'text-blue-500',
  },
  {
    key: 'upcomingExams',
    label: 'Próximas Provas',
    icon: GraduationCap,
    color: 'text-violet-500',
  },
] as const;

export function InfoCards({ stats }: InfoCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(({ key, label, icon: Icon, color }) => (
        <Card key={key} className="transition-transform duration-200 hover:-translate-y-1">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-2 text-3xl font-bold">
                {key === 'totalStudyHours' ? `${stats[key].toFixed(1)}h` : stats[key]}
              </p>
            </div>
            <div className="rounded-2xl bg-muted p-3">
              <Icon className={`h-6 w-6 ${color}`} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
