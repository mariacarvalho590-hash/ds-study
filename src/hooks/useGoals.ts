import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';
import type { Goal } from '@/types';

interface GoalInput {
  type: Goal['type'];
  target_value: number;
  current_value?: number;
  subject_id?: string | null;
  deadline?: string | null;
}

export function useGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const calculateGoalValue = useCallback(
    async (goal: Goal) => {
      if (!user) return 0;

      if (goal.type === 'study_hours') {
        let query = supabase.from('study_sessions').select('hours_studied').eq('user_id', user.id);
        if (goal.subject_id) query = query.eq('subject_id', goal.subject_id);
        const { data } = await query;
        return Number((data ?? []).reduce((sum, item) => sum + Number(item.hours_studied || 0), 0).toFixed(2));
      }

      if (goal.type === 'tasks_completed') {
        let query = supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'completed');
        if (goal.subject_id) query = query.eq('subject_id', goal.subject_id);
        const { count } = await query;
        return count ?? 0;
      }

      if (goal.type === 'exams_completed') {
        let query = supabase.from('exams').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'completed');
        if (goal.subject_id) query = query.eq('subject_id', goal.subject_id);
        const { count } = await query;
        return count ?? 0;
      }

      if (goal.type === 'subject_progress') {
        if (!goal.subject_id) return 0;
        const { data } = await supabase
          .from('tasks')
          .select('status')
          .eq('user_id', user.id)
          .eq('subject_id', goal.subject_id);

        const items = data ?? [];
        if (!items.length) return 0;

        const completed = items.filter((item) => item.status === 'completed').length;
        return Number(((completed / items.length) * 100).toFixed(2));
      }

      return 0;
    },
    [user],
  );

  const syncProgress = useCallback(async () => {
    if (!user) {
      setGoals([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('goals')
      .select('*, subject:subjects(*)')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
      setGoals([]);
      setLoading(false);
      return;
    }

    const resolvedGoals = await Promise.all(
      ((data ?? []) as Goal[]).map(async (goal) => {
        const currentValue = await calculateGoalValue(goal);

        if (Number(goal.current_value) !== Number(currentValue)) {
          await supabase.from('goals').update({ current_value: currentValue }).eq('id', goal.id);
        }

        return { ...goal, current_value: currentValue };
      }),
    );

    setError(null);
    setGoals(resolvedGoals);
    setLoading(false);
  }, [calculateGoalValue, user]);

  useEffect(() => {
    void syncProgress();
  }, [syncProgress]);

  const createGoal = useCallback(
    async (payload: GoalInput) => {
      if (!user) throw new Error('Usuário não autenticado.');

      const { error } = await supabase.from('goals').insert({
        ...payload,
        current_value: payload.current_value ?? 0,
        user_id: user.id,
      });

      if (error) throw error;
      await syncProgress();
    },
    [syncProgress, user],
  );

  const updateGoal = useCallback(
    async (id: string, payload: Partial<GoalInput>) => {
      const { error } = await supabase.from('goals').update(payload).eq('id', id);
      if (error) throw error;
      await syncProgress();
    },
    [syncProgress],
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      const { error } = await supabase.from('goals').delete().eq('id', id);
      if (error) throw error;
      setGoals((current) => current.filter((goal) => goal.id !== id));
    },
    [],
  );

  return {
    goals,
    loading,
    error,
    syncProgress,
    createGoal,
    updateGoal,
    deleteGoal,
  };
}
