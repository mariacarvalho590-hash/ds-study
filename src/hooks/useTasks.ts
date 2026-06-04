import { useCallback, useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';

import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';
import type { Task, TaskStatus } from '@/types';

interface TaskInput {
  title: string;
  description?: string | null;
  subject_id?: string | null;
  priority: Task['priority'];
  status: Task['status'];
  due_date?: string | null;
  estimated_time: number;
  is_pinned?: boolean;
}

function sortTasks(items: Task[]) {
  return [...items].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return Number(b.is_pinned) - Number(a.is_pinned);

    const aDate = a.due_date ? new Date(a.due_date).getTime() : Number.MAX_SAFE_INTEGER;
    const bDate = b.due_date ? new Date(b.due_date).getTime() : Number.MAX_SAFE_INTEGER;
    return aDate - bDate;
  });
}

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*, subject:subjects(*)')
      .order('is_pinned', { ascending: false })
      .order('due_date', { ascending: true });

    if (error) {
      setError(error.message);
      setTasks([]);
    } else {
      setError(null);
      setTasks(sortTasks((data ?? []) as Task[]));
    }

    setLoading(false);
  }, [user]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  const registerStudySession = useCallback(
    async (task: Task, nextStatus: TaskStatus) => {
      if (!user || nextStatus !== 'completed' || task.status === 'completed') return;
      if (!task.subject_id || !task.estimated_time) return;

      // Ao concluir uma tarefa, registramos automaticamente uma sessão de estudo
      // com base no tempo estimado. Isso alimenta os gráficos do dashboard.
      await supabase.from('study_sessions').insert({
        user_id: user.id,
        subject_id: task.subject_id,
        hours_studied: Number((task.estimated_time / 60).toFixed(2)),
        date: format(new Date(), 'yyyy-MM-dd'),
      });
    },
    [user],
  );

  const createTask = useCallback(
    async (payload: TaskInput) => {
      if (!user) throw new Error('Usuário não autenticado.');

      const { data, error } = await supabase
        .from('tasks')
        .insert({ ...payload, user_id: user.id })
        .select('*, subject:subjects(*)')
        .single();

      if (error) throw error;

      setTasks((current) => sortTasks([data as Task, ...current]));
      return data as Task;
    },
    [user],
  );

  const updateTask = useCallback(
    async (id: string, payload: Partial<TaskInput>) => {
      const currentTask = tasks.find((task) => task.id === id);
      if (!currentTask) throw new Error('Tarefa não encontrada.');

      await registerStudySession(currentTask, payload.status ?? currentTask.status);

      const { data, error } = await supabase
        .from('tasks')
        .update(payload)
        .eq('id', id)
        .select('*, subject:subjects(*)')
        .single();

      if (error) throw error;

      setTasks((current) => sortTasks(current.map((task) => (task.id === id ? (data as Task) : task))));
      return data as Task;
    },
    [registerStudySession, tasks],
  );

  const deleteTask = useCallback(async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) throw error;
    setTasks((current) => current.filter((task) => task.id !== id));
  }, []);

  const togglePinned = useCallback(
    async (task: Task) => {
      return updateTask(task.id, { is_pinned: !task.is_pinned });
    },
    [updateTask],
  );

  const markCompleted = useCallback(
    async (task: Task) => {
      return updateTask(task.id, { status: 'completed' });
    },
    [updateTask],
  );

  const pendingTasks = useMemo(() => tasks.filter((task) => task.status !== 'completed'), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((task) => task.status === 'completed'), [tasks]);

  return {
    tasks,
    pendingTasks,
    completedTasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    togglePinned,
    markCompleted,
  };
}
