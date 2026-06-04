import { addHours, isAfter, parseISO } from 'date-fns';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';
import type { Exam, Task } from '@/types';

function reminderKey(prefix: string, id: string) {
  return `ds-study-reminder:${prefix}:${id}`;
}

export function useStudyNotifications() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.notifications_enabled || typeof window === 'undefined' || !('Notification' in window)) {
      return;
    }

    const requestPermission = async () => {
      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    };

    const notify = (key: string, title: string, body: string) => {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, new Date().toISOString());

      toast.info(title, { description: body });

      if (Notification.permission === 'granted') {
        new Notification(title, { body });
      }
    };

    const runCheck = async () => {
      const now = new Date();
      const next24h = addHours(now, 24);
      const next48h = addHours(now, 48);

      const { data: tasks } = await supabase
        .from('tasks')
        .select('id, title, due_date, status')
        .eq('status', 'pending')
        .not('due_date', 'is', null);

      ((tasks ?? []) as Pick<Task, 'id' | 'title' | 'due_date' | 'status'>[]).forEach((task) => {
        if (!task.due_date) return;
        const dueDate = parseISO(task.due_date);
        if (isAfter(dueDate, now) && isAfter(next24h, dueDate)) {
          notify(
            reminderKey('task', task.id),
            'Lembrete de tarefa',
            `A tarefa "${task.title}" vence nas próximas 24 horas.`,
          );
        }
      });

      const { data: exams } = await supabase
        .from('exams')
        .select('id, title, date, time, status')
        .eq('status', 'scheduled');

      ((exams ?? []) as Pick<Exam, 'id' | 'title' | 'date' | 'time' | 'status'>[]).forEach((exam) => {
        const examDateTime = parseISO(`${exam.date}T${exam.time || '08:00'}`);
        if (isAfter(examDateTime, now) && isAfter(next48h, examDateTime)) {
          notify(
            reminderKey('exam', exam.id),
            'Prova próxima',
            `A prova "${exam.title}" acontece nas próximas 48 horas.`,
          );
        }
      });
    };

    void requestPermission();
    void runCheck();
    const interval = window.setInterval(runCheck, 1000 * 60 * 20);

    return () => window.clearInterval(interval);
  }, [user?.id, user?.notifications_enabled]);
}
