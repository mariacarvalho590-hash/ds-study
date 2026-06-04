import { endOfDay, parseISO, startOfDay, subDays } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';

import { Charts } from '@/components/dashboard/Charts';
import { Filters } from '@/components/dashboard/Filters';
import { Greeting } from '@/components/dashboard/Greeting';
import { InfoCards } from '@/components/dashboard/InfoCards';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useExams } from '@/hooks/useExams';
import { useSubjects } from '@/hooks/useSubjects';
import { useTasks } from '@/hooks/useTasks';
import { supabase } from '@/lib/supabaseClient';
import type { FilterPeriod, StudySession } from '@/types';
import { formatDate } from '@/lib/utils';

const periodDays: Record<FilterPeriod, number> = {
  weekly: 7,
  monthly: 30,
  semesterly: 180,
};

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks } = useTasks();
  const { exams } = useExams();
  const { subjects } = useSubjects();
  const [period, setPeriod] = useState<FilterPeriod>('weekly');
  const [sessions, setSessions] = useState<StudySession[]>([]);

  useEffect(() => {
    const fetchSessions = async () => {
      const { data } = await supabase.from('study_sessions').select('*, subject:subjects(*)').order('date', { ascending: false });
      setSessions((data ?? []) as StudySession[]);
    };

    void fetchSessions();
  }, [user?.id]);

  const startRange = useMemo(() => startOfDay(subDays(new Date(), periodDays[period])), [period]);
  const endRange = useMemo(() => endOfDay(new Date()), []);

  const filteredTasks = useMemo(
    () => tasks.filter((task) => new Date(task.created_at) >= startRange || (task.due_date ? parseISO(task.due_date) >= startRange : false)),
    [startRange, tasks],
  );

  const filteredSessions = useMemo(
    () => sessions.filter((session) => parseISO(`${session.date}T00:00:00`) >= startRange),
    [sessions, startRange],
  );

  const stats = useMemo(
    () => ({
      pendingTasks: tasks.filter((task) => task.status !== 'completed').length,
      completedTasks: filteredTasks.filter((task) => task.status === 'completed').length,
      totalStudyHours: filteredSessions.reduce((sum, session) => sum + Number(session.hours_studied || 0), 0),
      upcomingExams: exams.filter((exam) => exam.status === 'scheduled' && parseISO(`${exam.date}T${exam.time || '08:00'}`) >= new Date()).length,
    }),
    [exams, filteredSessions, filteredTasks, tasks],
  );

  const hoursBySubject = useMemo(() => {
    // Agrupamento para gráfico: soma horas por matéria dentro do período selecionado.
    const grouped = new Map<string, { name: string; hours: number; color: string }>();

    filteredSessions.forEach((session) => {
      const subject = subjects.find((item) => item.id === session.subject_id);
      const key = subject?.id ?? 'none';
      const current = grouped.get(key) ?? {
        name: subject?.name ?? 'Sem matéria',
        hours: 0,
        color: subject?.color ?? '#64748b',
      };

      current.hours += Number(session.hours_studied || 0);
      grouped.set(key, current);
    });

    return Array.from(grouped.values());
  }, [filteredSessions, subjects]);

  const tasksBySubject = useMemo(() => {
    const grouped = new Map<string, { name: string; total: number; completed: number; color: string }>();

    filteredTasks.forEach((task) => {
      const subject = subjects.find((item) => item.id === task.subject_id);
      const key = subject?.id ?? 'none';
      const current = grouped.get(key) ?? {
        name: subject?.name ?? 'Sem matéria',
        total: 0,
        completed: 0,
        color: subject?.color ?? '#94a3b8',
      };

      current.total += 1;
      if (task.status === 'completed') current.completed += 1;
      grouped.set(key, current);
    });

    return Array.from(grouped.values());
  }, [filteredTasks, subjects]);

  const upcomingTasks = tasks
    .filter((task) => task.status !== 'completed' && task.due_date)
    .sort((a, b) => new Date(a.due_date || '').getTime() - new Date(b.due_date || '').getTime())
    .slice(0, 5);

  const nextExams = exams
    .filter((exam) => exam.status === 'scheduled')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <Greeting name={user?.full_name || user?.email || 'Estudante'} />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Visão geral</h2>
          <p className="text-sm text-muted-foreground">Resumo da sua rotina de estudos entre {formatDate(startRange)} e {formatDate(endRange)}.</p>
        </div>
        <Filters value={period} onChange={setPeriod} />
      </div>

      <InfoCards stats={stats} />
      <Charts hoursBySubject={hoursBySubject} tasksBySubject={tasksBySubject} />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Próximas tarefas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingTasks.map((task) => (
              <div key={task.id} className="rounded-2xl border p-4">
                <p className="font-medium">{task.title}</p>
                <p className="text-sm text-muted-foreground">{task.subject?.name || 'Sem matéria'} · prazo {formatDate(task.due_date)}</p>
              </div>
            ))}
            {!upcomingTasks.length && <p className="text-sm text-muted-foreground">Nenhuma tarefa com prazo próximo.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Próximas provas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {nextExams.map((exam) => (
              <div key={exam.id} className="rounded-2xl border p-4">
                <p className="font-medium">{exam.title}</p>
                <p className="text-sm text-muted-foreground">{exam.subject?.name || 'Sem matéria'} · {formatDate(exam.date)}</p>
              </div>
            ))}
            {!nextExams.length && <p className="text-sm text-muted-foreground">Nenhuma prova agendada.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
