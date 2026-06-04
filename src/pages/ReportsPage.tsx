import { parseISO, subDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useExams } from '@/hooks/useExams';
import { useGoals } from '@/hooks/useGoals';
import { useSubjects } from '@/hooks/useSubjects';
import { useTasks } from '@/hooks/useTasks';
import { supabase } from '@/lib/supabaseClient';
import type { StudySession } from '@/types';

export default function ReportsPage() {
  const { tasks } = useTasks();
  const { exams } = useExams();
  const { subjects } = useSubjects();
  const { goals } = useGoals();
  const [sessions, setSessions] = useState<StudySession[]>([]);

  useEffect(() => {
    const fetchSessions = async () => {
      const { data } = await supabase.from('study_sessions').select('*');
      setSessions((data ?? []) as StudySession[]);
    };

    void fetchSessions();
  }, []);

  const productivityByDay = useMemo(() => {
    return Array.from({ length: 7 }).map((_, index) => {
      const date = subDays(new Date(), 6 - index);
      const key = format(date, 'yyyy-MM-dd');
      const hours = sessions
        .filter((session) => session.date === key)
        .reduce((sum, session) => sum + Number(session.hours_studied || 0), 0);
      const completedTasks = tasks.filter((task) => task.status === 'completed' && task.created_at.slice(0, 10) === key).length;

      return {
        day: format(date, 'EEE', { locale: ptBR }),
        hours,
        completedTasks,
      };
    });
  }, [sessions, tasks]);

  const subjectPerformance = useMemo(() => {
    return subjects.map((subject) => {
      const subjectTasks = tasks.filter((task) => task.subject_id === subject.id);
      const completed = subjectTasks.filter((task) => task.status === 'completed').length;
      const studyHours = sessions
        .filter((session) => session.subject_id === subject.id)
        .reduce((sum, session) => sum + Number(session.hours_studied || 0), 0);

      return {
        name: subject.name,
        completionRate: subjectTasks.length ? Math.round((completed / subjectTasks.length) * 100) : 0,
        studyHours,
      };
    });
  }, [sessions, subjects, tasks]);

  const bestPerformance = [...subjectPerformance].sort((a, b) => b.completionRate - a.completionRate)[0];
  const worstPerformance = [...subjectPerformance].sort((a, b) => a.completionRate - b.completionRate)[0];
  const completedExams = exams.filter((exam) => exam.status === 'completed').length;
  const goalsOnTrack = goals.filter((goal) => Number(goal.current_value) >= Number(goal.target_value) * 0.7).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Relatórios</h1>
        <p className="text-sm text-muted-foreground">Acompanhe produtividade, tendências e desempenho por matéria.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Sessões registradas" value={sessions.length.toString()} />
        <StatCard label="Horas estudadas" value={`${sessions.reduce((sum, session) => sum + Number(session.hours_studied || 0), 0).toFixed(1)}h`} />
        <StatCard label="Provas realizadas" value={completedExams.toString()} />
        <StatCard label="Metas em ritmo forte" value={goalsOnTrack.toString()} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tendência dos últimos 7 dias</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={productivityByDay}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="hours" stroke="#4f46e5" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Desempenho por matéria</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerformance}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="completionRate" fill="#22c55e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <InsightCard
          title="Melhor desempenho"
          value={bestPerformance ? bestPerformance.name : 'Sem dados'}
          description={bestPerformance ? `${bestPerformance.completionRate}% de conclusão` : 'Cadastre tarefas para gerar insights.'}
        />
        <InsightCard
          title="Pior desempenho"
          value={worstPerformance ? worstPerformance.name : 'Sem dados'}
          description={worstPerformance ? `${worstPerformance.completionRate}% de conclusão` : 'Cadastre tarefas para gerar insights.'}
        />
        <InsightCard
          title="Tendência geral"
          value={sessions.some((session) => parseISO(`${session.date}T00:00:00`) > subDays(new Date(), 7)) ? 'Ativa' : 'Baixa'}
          description="Use as metas e lembretes para manter a consistência ao longo da semana."
        />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

function InsightCard({ title, value, description }: { title: string; value: string; description: string }) {
  return (
    <Card>
      <CardContent className="space-y-3 p-6">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
