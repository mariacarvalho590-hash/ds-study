import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Task } from '@/types';
import { cn } from '@/lib/utils';

interface TaskCalendarProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
}

export function TaskCalendar({ tasks, onEdit }: TaskCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR })}</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={() => setCurrentMonth((value) => subMonths(value, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => setCurrentMonth((value) => addMonths(value, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <div className="grid min-w-[760px] grid-cols-7 gap-2">
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
            <div key={day} className="px-2 py-3 text-center text-sm font-semibold text-muted-foreground">
              {day}
            </div>
          ))}

          {calendarDays.map((day) => {
            const tasksOfDay = tasks.filter((task) => task.due_date && isSameDay(parseISO(task.due_date), day));

            return (
              <div
                key={day.toISOString()}
                className={cn(
                  'min-h-[150px] rounded-2xl border bg-background p-3',
                  !isSameMonth(day, currentMonth) && 'bg-muted/50 text-muted-foreground',
                )}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium">{format(day, 'd')}</span>
                  {tasksOfDay.length > 0 && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{tasksOfDay.length}</span>}
                </div>

                <div className="space-y-2">
                  {tasksOfDay.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onEdit(task)}
                      className="w-full rounded-xl border p-2 text-left text-xs transition-colors hover:bg-accent"
                    >
                      <p className="font-medium">{task.title}</p>
                      <p className="truncate text-muted-foreground">{task.subject?.name || 'Sem matéria'}</p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
