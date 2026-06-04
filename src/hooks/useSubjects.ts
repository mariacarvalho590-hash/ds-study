import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabaseClient';
import type { Subject } from '@/types';
import { useAuth } from '@/hooks/useAuth';

interface SubjectInput {
  name: string;
  color: string;
  description?: string | null;
}

export function useSubjects() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubjects = useCallback(async () => {
    if (!user) {
      setSubjects([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.from('subjects').select('*').order('name');

    if (error) {
      setError(error.message);
      setSubjects([]);
    } else {
      setError(null);
      setSubjects((data ?? []) as Subject[]);
    }

    setLoading(false);
  }, [user]);

  useEffect(() => {
    void fetchSubjects();
  }, [fetchSubjects]);

  const createSubject = useCallback(
    async (payload: SubjectInput) => {
      if (!user) throw new Error('Usuário não autenticado.');

      const { data, error } = await supabase
        .from('subjects')
        .insert({ ...payload, user_id: user.id })
        .select('*')
        .single();

      if (error) throw error;

      setSubjects((current) => [...current, data as Subject].sort((a, b) => a.name.localeCompare(b.name)));
      return data as Subject;
    },
    [user],
  );

  const updateSubject = useCallback(async (id: string, payload: SubjectInput) => {
    const { data, error } = await supabase.from('subjects').update(payload).eq('id', id).select('*').single();

    if (error) throw error;

    setSubjects((current) =>
      current
        .map((subject) => (subject.id === id ? (data as Subject) : subject))
        .sort((a, b) => a.name.localeCompare(b.name)),
    );

    return data as Subject;
  }, []);

  const deleteSubject = useCallback(async (id: string) => {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (error) throw error;
    setSubjects((current) => current.filter((subject) => subject.id !== id));
  }, []);

  return {
    subjects,
    loading,
    error,
    fetchSubjects,
    createSubject,
    updateSubject,
    deleteSubject,
  };
}
