import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';
import type { Exam } from '@/types';

interface ExamInput {
  title: string;
  subject_id?: string | null;
  date: string;
  time?: string | null;
  location?: string | null;
  content?: string | null;
  importance: number;
  status: Exam['status'];
}

export function useExams() {
  const { user } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExams = useCallback(async () => {
    if (!user) {
      setExams([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('exams')
      .select('*, subject:subjects(*)')
      .order('date', { ascending: true })
      .order('time', { ascending: true });

    if (error) {
      setError(error.message);
      setExams([]);
    } else {
      setError(null);
      setExams((data ?? []) as Exam[]);
    }

    setLoading(false);
  }, [user]);

  useEffect(() => {
    void fetchExams();
  }, [fetchExams]);

  const createExam = useCallback(
    async (payload: ExamInput) => {
      if (!user) throw new Error('Usuário não autenticado.');

      const { data, error } = await supabase
        .from('exams')
        .insert({ ...payload, user_id: user.id })
        .select('*, subject:subjects(*)')
        .single();

      if (error) throw error;
      setExams((current) => [...current, data as Exam].sort((a, b) => a.date.localeCompare(b.date)));
      return data as Exam;
    },
    [user],
  );

  const updateExam = useCallback(async (id: string, payload: Partial<ExamInput>) => {
    const { data, error } = await supabase
      .from('exams')
      .update(payload)
      .eq('id', id)
      .select('*, subject:subjects(*)')
      .single();

    if (error) throw error;

    setExams((current) =>
      current
        .map((exam) => (exam.id === id ? (data as Exam) : exam))
        .sort((a, b) => a.date.localeCompare(b.date)),
    );

    return data as Exam;
  }, []);

  const deleteExam = useCallback(async (id: string) => {
    const { error } = await supabase.from('exams').delete().eq('id', id);
    if (error) throw error;
    setExams((current) => current.filter((exam) => exam.id !== id));
  }, []);

  const markAsCompleted = useCallback(
    async (exam: Exam) => updateExam(exam.id, { status: 'completed' }),
    [updateExam],
  );

  return {
    exams,
    loading,
    error,
    fetchExams,
    createExam,
    updateExam,
    deleteExam,
    markAsCompleted,
  };
}
